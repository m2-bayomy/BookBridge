'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogout() {
    if (isSubmitting) return;

    setIsSubmitting(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setIsSubmitting(false);
      return;
    }

    router.replace('/login');
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isSubmitting}
      className="btn-secondary inline-flex disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogOut className="mr-2 h-4 w-4" />
      {isSubmitting ? 'Logging out...' : 'Log out'}
    </button>
  );
}
