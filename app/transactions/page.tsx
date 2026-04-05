'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Database } from '@/types/database';

type TransactionRow = Database['public']['Tables']['transactions']['Row'];

export default function TransactionsPage() {
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      const id = data.user?.id ?? null;
      setUserId(id);
      if (!id) return;
      const { data: rows } = await supabase
        .from('transactions')
        .select('*')
        .or(`buyer_id.eq.${id},seller_id.eq.${id}`)
        .order('updated_at', { ascending: false });
      setTransactions((rows ?? []) as TransactionRow[]);
    });
  }, [supabase]);

  async function confirm(tx: TransactionRow) {
    if (!userId) return;
    const payload = userId === tx.buyer_id ? { buyer_confirmed: true } : { seller_confirmed: true };
    const next = { ...tx, ...payload };
    const completed = next.buyer_confirmed && next.seller_confirmed;
    await supabase.from('transactions').update({ ...payload, status: completed ? 'completed' : tx.status }).eq('id', tx.id);
    const { data } = await supabase.from('transactions').select('*').or(`buyer_id.eq.${userId},seller_id.eq.${userId}`).order('updated_at', { ascending: false });
    setTransactions((data ?? []) as TransactionRow[]);
  }

  return (
    <div className="page-shell">
      <div className="container-app py-10">
        <div className="mb-8 section-frame shelf theme-card overflow-hidden p-7 sm:p-8">
          <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-violet-200/30 blur-3xl" />
          <h1 className="text-3xl font-semibold text-slate-900">Transactions</h1>
          <p className="mt-2 text-slate-600">Track meetups, confirm handovers, and complete deals safely.</p>
        </div>

        <div className="space-y-4">
          {transactions.map((tx) => (
            <div key={tx.id} className="card theme-card p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-slate-500">Transaction #{tx.id.slice(0, 8)}</p>
                  <h2 className="mt-1 text-lg font-semibold capitalize text-slate-900">{tx.status.replace('_', ' ')}</h2>
                  <p className="mt-2 text-sm text-slate-600">Meetup: {tx.meetup_location ?? 'Not set'} - {tx.meetup_time ?? 'No time set'}</p>
                </div>
                <div className="flex flex-wrap gap-3 text-sm">
                  <span className={`rounded-full px-3 py-2 ${tx.buyer_confirmed ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>Buyer confirmed</span>
                  <span className={`rounded-full px-3 py-2 ${tx.seller_confirmed ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>Seller confirmed</span>
                  {!((userId === tx.buyer_id && tx.buyer_confirmed) || (userId === tx.seller_id && tx.seller_confirmed)) ? (
                    <button onClick={() => confirm(tx)} className="btn-primary">Confirm handover</button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
          {!transactions.length ? <div className="card theme-card p-8 text-sm text-slate-500">No transactions yet.</div> : null}
        </div>
      </div>
    </div>
  );
}
