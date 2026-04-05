import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { currency } from '@/lib/utils';
import { Database } from '@/types/database';

type Book = Database['public']['Tables']['books']['Row'];

export function ListingCard({ book }: { book: Book }) {
  return (
    <Link href={`/books/${book.id}`} className="paper theme-card group overflow-hidden transition duration-300 hover:-translate-y-1">
      <div className="relative aspect-[3/4] bg-[linear-gradient(160deg,rgba(251,191,36,0.22),rgba(14,165,233,0.18) 52%,rgba(15,118,110,0.24))]">
        {book.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={book.image_url} alt={book.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">No image</div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/50 via-slate-900/10 to-transparent" />
        <div className="absolute left-3 top-3 rounded-full bg-white/82 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-violet-800 shadow-sm">
          {book.genre ?? 'Featured'}
        </div>
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="line-clamp-2 font-semibold text-slate-900">{book.title}</h3>
            <p className="text-sm text-slate-600">{book.author}</p>
          </div>
          <span className="rounded-full bg-[linear-gradient(135deg,rgba(255,255,255,0.9),rgba(255,247,237,0.86))] px-3 py-1 text-xs capitalize text-slate-700 shadow-sm">
            {book.condition.replace('_', ' ')}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
          <span className="text-lg font-semibold text-violet-700">{currency(book.price)}</span>
          <span className="text-xs text-slate-500">{book.language ?? 'English'}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3 w-3" />
          {book.location_text ?? 'Location flexible'}
        </div>
      </div>
    </Link>
  );
}
