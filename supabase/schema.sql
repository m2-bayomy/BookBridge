-- BookBridge schema for Supabase Postgres
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  username text unique,
  avatar_url text,
  city text,
  bio text,
  rating numeric(3,2) not null default 0,
  successful_transactions integer not null default 0,
  strike_count integer not null default 0,
  banned_until timestamptz,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  author text not null,
  isbn text,
  genre text,
  language text,
  edition text,
  condition text not null check (condition in ('new', 'like_new', 'good', 'fair')),
  description text,
  price numeric(10,2) not null check (price >= 0),
  location_text text,
  image_url text,
  status text not null default 'listed' check (status in ('listed', 'reserved', 'sold', 'hidden')),
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid references public.books(id) on delete set null,
  title text,
  content text not null,
  image_url text,
  post_type text not null check (post_type in ('discussion', 'review', 'selling', 'request')),
  created_at timestamptz not null default now()
);

alter table public.posts add column if not exists title text;

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type text not null check (reaction_type in ('like', 'want_to_read', 'love')),
  created_at timestamptz not null default now(),
  unique (post_id, user_id, reaction_type)
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (book_id, buyer_id, seller_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  meetup_location text,
  meetup_time timestamptz,
  status text not null default 'reserved' check (status in ('reserved', 'meetup_set', 'handover_pending', 'completed', 'disputed', 'cancelled')),
  buyer_confirmed boolean not null default false,
  seller_confirmed boolean not null default false,
  proof_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, username, city)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'username',
    new.raw_user_meta_data ->> 'city'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_transactions_updated_at on public.transactions;
create trigger set_transactions_updated_at
before update on public.transactions
for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;
alter table public.transactions enable row level security;

create policy "profiles are viewable by everyone" on public.profiles for select using (true);
create policy "users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "books are viewable by everyone" on public.books for select using (true);
create policy "users can insert own books" on public.books for insert with check (auth.uid() = seller_id);
create policy "users can update own books" on public.books for update using (auth.uid() = seller_id);
create policy "users can delete own books" on public.books for delete using (auth.uid() = seller_id);

create policy "posts are viewable by everyone" on public.posts for select using (true);
create policy "users can insert own posts" on public.posts for insert with check (auth.uid() = user_id);
create policy "users can update own posts" on public.posts for update using (auth.uid() = user_id);
create policy "users can delete own posts" on public.posts for delete using (auth.uid() = user_id);

create policy "comments are viewable by everyone" on public.comments for select using (true);
create policy "users can comment as themselves" on public.comments for insert with check (auth.uid() = user_id);
create policy "users can delete own comments" on public.comments for delete using (auth.uid() = user_id);

create policy "reactions are viewable by everyone" on public.reactions for select using (true);
create policy "users can react as themselves" on public.reactions for insert with check (auth.uid() = user_id);
create policy "users can remove own reactions" on public.reactions for delete using (auth.uid() = user_id);

create policy "chat members can view chats" on public.chats for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "chat members can create chats" on public.chats for insert with check (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "chat members can update chats" on public.chats for update using (auth.uid() = buyer_id or auth.uid() = seller_id);

create policy "chat members can view messages" on public.messages for select using (
  exists (
    select 1 from public.chats c
    where c.id = messages.chat_id and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
  )
);
create policy "chat members can send messages" on public.messages for insert with check (
  auth.uid() = sender_id and exists (
    select 1 from public.chats c
    where c.id = messages.chat_id and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
  )
);

create policy "participants can view transactions" on public.transactions for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "participants can create transactions" on public.transactions for insert with check (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "participants can update transactions" on public.transactions for update using (auth.uid() = buyer_id or auth.uid() = seller_id);

create index if not exists books_created_at_idx on public.books(created_at desc);
create index if not exists books_title_idx on public.books(title);
create index if not exists posts_created_at_idx on public.posts(created_at desc);
create index if not exists messages_chat_id_idx on public.messages(chat_id, created_at);
create index if not exists transactions_updated_at_idx on public.transactions(updated_at desc);
