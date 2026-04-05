import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ListingCard } from '@/components/listing-card';
import { LogoutButton } from '@/components/logout-button';
import { Database } from '@/types/database';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type BookRow = Database['public']['Tables']['books']['Row'];

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect('/login');

  const { data: profileData } = await supabase.from('profiles').select('*').eq('id', auth.user.id).single();
  const { data: booksData } = await supabase
    .from('books')
    .select('*')
    .eq('seller_id', auth.user.id)
    .order('created_at', { ascending: false });

  const profile = profileData as ProfileRow | null;
  const books = (booksData ?? []) as BookRow[];

  return (
    <div className="page-shell">
      <div className="container-app py-10">
        <div className="card theme-card overflow-hidden p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-slate-900">{profile?.full_name ?? 'Profile'}</h1>
              <p className="mt-2 text-slate-600">@{profile?.username ?? 'reader'} - {profile?.city ?? 'City not set'}</p>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">
                {profile?.bio ?? 'Reader, seller, and community member on BookBridge.'}
              </p>
              <div className="mt-6">
                <LogoutButton />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className="rounded-2xl bg-[linear-gradient(135deg,rgba(255,255,255,0.9),rgba(254,240,138,0.34))] p-4"><p className="font-semibold text-slate-900">{books.length}</p><p className="text-slate-500">Listings</p></div>
              <div className="rounded-2xl bg-[linear-gradient(135deg,rgba(255,255,255,0.9),rgba(186,230,253,0.34))] p-4"><p className="font-semibold text-slate-900">{profile?.successful_transactions ?? 0}</p><p className="text-slate-500">Deals</p></div>
              <div className="rounded-2xl bg-[linear-gradient(135deg,rgba(255,255,255,0.9),rgba(187,247,208,0.34))] p-4"><p className="font-semibold text-slate-900">{profile?.rating ?? 0}</p><p className="text-slate-500">Rating</p></div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="mb-4 text-xl font-semibold text-slate-900">My listings</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {books.map((book) => <ListingCard key={book.id} book={book} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
