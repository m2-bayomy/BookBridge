-- Demo seed for BookBridge
-- Run this after supabase/schema.sql.
-- It creates three confirmed demo auth users, then seeds profiles, books, posts,
-- chats, messages, and a transaction so the main UI routes render data immediately.

do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pgcrypto') then
    create extension if not exists pgcrypto;
  end if;
end $$;

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-1111-1111-111111111111',
    'authenticated',
    'authenticated',
    'layla@bookbridge.dev',
    crypt('Password123!', gen_salt('bf')),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Layla Carter","username":"laylareads","city":"London"}'::jsonb,
    now(),
    now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '22222222-2222-2222-2222-222222222222',
    'authenticated',
    'authenticated',
    'omar@bookbridge.dev',
    crypt('Password123!', gen_salt('bf')),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Omar Rahman","username":"annotatedomar","city":"Manchester"}'::jsonb,
    now(),
    now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '33333333-3333-3333-3333-333333333333',
    'authenticated',
    'authenticated',
    'sara@bookbridge.dev',
    crypt('Password123!', gen_salt('bf')),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Sara Patel","username":"sara_stacks","city":"Birmingham"}'::jsonb,
    now(),
    now()
  )
on conflict (id) do update
set
  email = excluded.email,
  raw_user_meta_data = excluded.raw_user_meta_data,
  updated_at = now();

update public.profiles
set
  bio = case id
    when '11111111-1111-1111-1111-111111111111' then 'Literary fiction collector, weekend book-club host, and careful seller.'
    when '22222222-2222-2222-2222-222222222222' then 'Non-fiction reader focused on design, business, and thoughtful marginal notes.'
    when '33333333-3333-3333-3333-333333333333' then 'Fantasy reader who keeps books in excellent condition and loves local swaps.'
  end,
  rating = case id
    when '11111111-1111-1111-1111-111111111111' then 4.90
    when '22222222-2222-2222-2222-222222222222' then 4.70
    when '33333333-3333-3333-3333-333333333333' then 4.95
  end,
  successful_transactions = case id
    when '11111111-1111-1111-1111-111111111111' then 18
    when '22222222-2222-2222-2222-222222222222' then 11
    when '33333333-3333-3333-3333-333333333333' then 23
  end,
  is_admin = (id = '11111111-1111-1111-1111-111111111111')
where id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333'
);

insert into public.books (
  id,
  seller_id,
  title,
  author,
  isbn,
  genre,
  language,
  edition,
  condition,
  description,
  price,
  location_text,
  image_url,
  status,
  created_at
)
values
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    '11111111-1111-1111-1111-111111111111',
    'The Night Circus',
    'Erin Morgenstern',
    '9780099554790',
    'Fantasy',
    'English',
    'Vintage paperback',
    'like_new',
    'Minimal shelf wear. Perfect for someone building a modern fantasy shelf.',
    7.50,
    'King''s Cross',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    'listed',
    now() - interval '4 days'
  ),
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
    '22222222-2222-2222-2222-222222222222',
    'Atomic Habits',
    'James Clear',
    '9781847941831',
    'Self-help',
    'English',
    'Hardcover',
    'good',
    'Clean pages with a few pencil notes in the first chapter.',
    9.00,
    'Northern Quarter',
    'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
    'listed',
    now() - interval '2 days'
  ),
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    '33333333-3333-3333-3333-333333333333',
    'Babel',
    'R. F. Kuang',
    '9780008501815',
    'Fantasy',
    'English',
    'Special edition',
    'new',
    'Unread copy bought as a duplicate gift.',
    15.00,
    'Moseley Village',
    'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80',
    'listed',
    now() - interval '1 day'
  ),
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
    '11111111-1111-1111-1111-111111111111',
    'Normal People',
    'Sally Rooney',
    '9780571334650',
    'Literary fiction',
    'English',
    'Paperback',
    'good',
    'A readable copy with slight cover wear and no annotations.',
    5.00,
    'Camden Town',
    'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=80',
    'listed',
    now() - interval '6 hours'
  )
on conflict (id) do update
set
  title = excluded.title,
  author = excluded.author,
  price = excluded.price,
  status = excluded.status,
  image_url = excluded.image_url;

insert into public.posts (id, user_id, book_id, title, content, image_url, post_type, created_at)
values
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    'The Night Circus for sale',
    'Just listed The Night Circus. Ideal for anyone who wants atmospheric fantasy without a worn-out copy.',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    'selling',
    now() - interval '3 days'
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
    '22222222-2222-2222-2222-222222222222',
    null,
    'Looking for thoughtful nonfiction',
    'Looking for more books like The Anthropocene Reviewed. Thoughtful nonfiction with a strong voice.',
    null,
    'request',
    now() - interval '30 hours'
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3',
    '33333333-3333-3333-3333-333333333333',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    'Spare unread copy of Babel',
    'Babel is one of the best fantasy hardcovers I''ve picked up lately. Selling a spare unread copy.',
    'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80',
    'review',
    now() - interval '18 hours'
  )
on conflict (id) do update
set content = excluded.content;

insert into public.reactions (id, post_id, user_id, reaction_type, created_at)
values
  (
    'f1111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    '22222222-2222-2222-2222-222222222222',
    'like',
    now() - interval '2 days'
  ),
  (
    'f2222222-2222-2222-2222-222222222222',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
    '11111111-1111-1111-1111-111111111111',
    'like',
    now() - interval '20 hours'
  )
on conflict (id) do update
set reaction_type = excluded.reaction_type;

insert into public.comments (id, post_id, user_id, body, created_at)
values
  (
    'a1111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    '33333333-3333-3333-3333-333333333333',
    'This cover looks great. Is the copy still in near-perfect condition?',
    now() - interval '40 hours'
  ),
  (
    'a2222222-2222-2222-2222-222222222222',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
    '33333333-3333-3333-3333-333333333333',
    'Try Braiding Sweetgrass if you want thoughtful nonfiction with a strong voice.',
    now() - interval '12 hours'
  )
on conflict (id) do update
set body = excluded.body;

insert into public.chats (id, book_id, buyer_id, seller_id, last_message_at, created_at)
values (
  'cccccccc-cccc-cccc-cccc-ccccccccccc1',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  now() - interval '2 hours',
  now() - interval '1 day'
)
on conflict (book_id, buyer_id, seller_id) do update
set last_message_at = excluded.last_message_at;

insert into public.messages (id, chat_id, sender_id, body, created_at)
values
  (
    'dddddddd-dddd-dddd-dddd-ddddddddddd1',
    'cccccccc-cccc-cccc-cccc-ccccccccccc1',
    '22222222-2222-2222-2222-222222222222',
    'Hi, is Normal People still available for pickup this weekend?',
    now() - interval '4 hours'
  ),
  (
    'dddddddd-dddd-dddd-dddd-ddddddddddd2',
    'cccccccc-cccc-cccc-cccc-ccccccccccc1',
    '11111111-1111-1111-1111-111111111111',
    'Yes. Saturday afternoon near Camden works for me.',
    now() - interval '3 hours'
  ),
  (
    'dddddddd-dddd-dddd-dddd-ddddddddddd3',
    'cccccccc-cccc-cccc-cccc-ccccccccccc1',
    '22222222-2222-2222-2222-222222222222',
    'Perfect. I''ll confirm once I''m on my way.',
    now() - interval '2 hours'
  )
on conflict (id) do update
set body = excluded.body;

insert into public.transactions (
  id,
  book_id,
  buyer_id,
  seller_id,
  meetup_location,
  meetup_time,
  status,
  buyer_confirmed,
  seller_confirmed,
  created_at,
  updated_at
)
values (
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee1',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'Camden Town Station',
  now() + interval '1 day',
  'meetup_set',
  false,
  false,
  now() - interval '6 hours',
  now() - interval '2 hours'
)
on conflict (id) do update
set
  meetup_location = excluded.meetup_location,
  meetup_time = excluded.meetup_time,
  status = excluded.status,
  updated_at = excluded.updated_at;
