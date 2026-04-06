'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function SignUpPage() {
  const supabase = createClient();
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    city: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          username: form.username,
          city: form.city
        }
      }
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (!data.session) {
      setSuccess('Account created. Check your email to confirm your account, then log in.');
      setForm({
        fullName: '',
        username: '',
        city: '',
        email: '',
        password: ''
      });
      return;
    }

    router.push('/discover');
    router.refresh();
  }

  return (
    <div className="container-app flex min-h-[70vh] items-center justify-center py-16">
      <form onSubmit={handleSubmit} className="card w-full max-w-lg space-y-5 p-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Create account</h1>
          <p className="mt-1 text-sm text-slate-600">Start selling, buying, and posting about books.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input className="input" placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <input className="input" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        </div>
        <input className="input" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {success ? <p className="text-sm text-green-700">{success}</p> : null}
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating account...' : 'Sign up'}</button>
        <p className="text-sm text-slate-600">Already have an account? <Link href="/login" className="text-brand">Log in</Link></p>
      </form>
    </div>
  );
}
