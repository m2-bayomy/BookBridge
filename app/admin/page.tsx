import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', auth.user.id).single();
  if (!profile?.is_admin) redirect('/discover');

  const [{ count: users }, { count: books }, { count: posts }, { count: transactions }] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('books').select('*', { count: 'exact', head: true }),
    supabase.from('posts').select('*', { count: 'exact', head: true }),
    supabase.from('transactions').select('*', { count: 'exact', head: true })
  ]);

  return (
    <div className="container-app py-10">
      <h1 className="text-3xl font-semibold text-slate-900">Admin dashboard</h1>
      <p className="mt-2 text-slate-600">Basic moderation and platform health overview.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Users', users ?? 0],
          ['Books', books ?? 0],
          ['Posts', posts ?? 0],
          ['Transactions', transactions ?? 0]
        ].map(([label, value]) => (
          <div key={label as string} className="card p-6">
            <p className="text-sm text-slate-500">{label as string}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{value as number}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
