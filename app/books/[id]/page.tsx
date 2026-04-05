import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { ImageLightbox } from '@/components/image-lightbox';
import { StartChatButton } from '@/components/start-chat-button';
import { Database } from '@/types/database';
import { currency } from '@/lib/utils';

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: bookData } = await supabase.from('books').select('*').eq('id', id).single();
  const book = bookData as Database['public']['Tables']['books']['Row'] | null;

  if (!book) notFound();

  const { data: sellerData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', book.seller_id)
    .single();
  const seller = sellerData as Database['public']['Tables']['profiles']['Row'] | null;

  return (
    <div className="page-shell">
      <div className="container-app py-10">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="card theme-card overflow-hidden">
            <div className="aspect-[3/4] bg-[linear-gradient(160deg,rgba(251,191,36,0.22),rgba(186,230,253,0.18),rgba(187,247,208,0.22))]">
              {book.image_url ? (
                <ImageLightbox
                  src={book.image_url}
                  alt={book.title}
                  caption={`${book.title} by ${book.author}`}
                  className="h-full"
                  imageClassName="aspect-[3/4]"
                />
              ) : null}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium capitalize text-brand-dark">{book.status}</span>
              <h1 className="mt-3 text-4xl font-semibold text-slate-900">{book.title}</h1>
              <p className="mt-2 text-lg text-slate-600">by {book.author}</p>
            </div>

            <div className="card theme-card grid gap-4 p-6 sm:grid-cols-2">
              <div>
                <p className="text-sm text-slate-500">Price</p>
                <p className="text-2xl font-semibold text-brand">{currency(book.price)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Condition</p>
                <p className="capitalize text-slate-900">{book.condition.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">ISBN</p>
                <p className="text-slate-900">{book.isbn ?? 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Location</p>
                <p className="inline-flex items-center gap-2 text-slate-900"><MapPin className="h-4 w-4" /> {book.location_text ?? 'Flexible meetup'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Edition</p>
                <p className="text-slate-900">{book.edition ?? 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Language</p>
                <p className="text-slate-900">{book.language ?? 'Not provided'}</p>
              </div>
            </div>

            <div className="card theme-card p-6">
              <h2 className="font-semibold text-slate-900">Description</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{book.description ?? 'No description yet.'}</p>
            </div>

            <div className="card theme-card p-6">
              <h2 className="font-semibold text-slate-900">Seller</h2>
              <p className="mt-3 text-slate-900">{seller?.username ?? seller?.full_name ?? 'Book seller'}</p>
              <p className="mt-1 text-sm text-slate-600">Rating: {seller?.rating ?? 0} - Successful deals: {seller?.successful_transactions ?? 0}</p>
              <div className="mt-4 flex gap-3">
                <StartChatButton bookId={book.id} sellerId={book.seller_id} />
                <Link href="/transactions" className="btn-secondary">View transaction flow</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
