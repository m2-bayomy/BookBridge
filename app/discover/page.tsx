import { ListingCard } from '@/components/listing-card';
import { EmptyState } from '@/components/empty-state';
import { createClient } from '@/lib/supabase/server';
import { Database } from '@/types/database';
import { BookMarked, LibraryBig, Search, SlidersHorizontal } from 'lucide-react';

type BookRow = Database['public']['Tables']['books']['Row'];

export default async function DiscoverPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; sort?: string; genre?: string; condition?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  let query = supabase.from('books').select('*').eq('status', 'listed');

  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,author.ilike.%${params.q}%`);
  }
  if (params.genre) {
    query = query.eq('genre', params.genre);
  }
  if (params.condition) {
    query = query.eq('condition', params.condition as 'new' | 'like_new' | 'good' | 'fair');
  }

  switch (params.sort) {
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    default:
      query = query.order('created_at', { ascending: false });
  }

  const { data } = await query;
  const books = (data ?? []) as BookRow[];

  return (
    <div className="page-shell">
      <div className="container-app py-10">
        <div className="mb-8 grid gap-5 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="section-frame shelf theme-card overflow-hidden p-7 sm:p-8">
            <div className="pointer-events-none absolute right-0 top-0 h-36 w-36 rounded-full bg-violet-200/30 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-10 h-28 w-28 rounded-full bg-amber-100/90 blur-3xl" />
            <div className="eyebrow">Reading room</div>
            <h1 className="mt-4 text-4xl font-semibold text-slate-900">Find your next read from shelves curated by real readers.</h1>
            <p className="mt-3 max-w-2xl text-slate-600">
              Browse with the pace of a good bookshop: search by title or author, filter by condition, and sort listings like you are scanning a local shelf.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
              <span className="stat-chip inline-flex items-center gap-2"><LibraryBig className="h-3.5 w-3.5" /> Reader-led listings</span>
              <span className="stat-chip inline-flex items-center gap-2"><BookMarked className="h-3.5 w-3.5" /> Book-first details</span>
            </div>
          </div>
          <form className="paper theme-card grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-[1.15fr_0.75fr_0.75fr_auto]">
          <label className="space-y-2">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
              <Search className="h-3.5 w-3.5" /> Search the shelf
            </span>
            <input name="q" defaultValue={params.q} className="input" placeholder="Title, author, or edition" />
          </label>
          <label className="space-y-2">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Sort by
            </span>
            <select name="sort" defaultValue={params.sort ?? 'newest'} className="input">
              <option value="newest">Recently shelved</option>
              <option value="price_asc">Lowest price</option>
              <option value="price_desc">Highest price</option>
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Condition</span>
            <select name="condition" defaultValue={params.condition} className="input">
              <option value="">Any copy</option>
              <option value="new">New</option>
              <option value="like_new">Like new</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
            </select>
          </label>
          <div className="flex items-end">
            <button className="btn-primary w-full xl:w-auto">Refresh shelf</button>
          </div>
          </form>
        </div>

        {books.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {books.map((book) => (
              <ListingCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <EmptyState title="No books found" description="Try a broader search or list the first book in this category." ctaHref="/sell" ctaLabel="Create listing" />
        )}
      </div>
    </div>
  );
}
