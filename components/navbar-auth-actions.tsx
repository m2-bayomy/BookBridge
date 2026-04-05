'use client';

import Link from 'next/link';
import { MessageCircle, PlusSquare, Search, UserCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function NavbarAuthActions() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setIsLoggedIn(Boolean(data.user));
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session?.user));
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <div className="flex items-center gap-2">
      <Link href="/discover" className="btn-secondary hidden sm:inline-flex">
        <Search className="mr-2 h-4 w-4" /> Browse
      </Link>
      {isLoggedIn ? (
        <>
          <Link href="/sell" className="btn-primary hidden sm:inline-flex">
            <PlusSquare className="mr-2 h-4 w-4" /> New Listing
          </Link>
          <Link href="/chats" className="btn-secondary">
            <MessageCircle className="h-4 w-4" />
          </Link>
          <Link href="/profile" className="btn-secondary">
            <UserCircle2 className="h-4 w-4" />
          </Link>
        </>
      ) : (
        <>
          <Link href="/login" className="btn-secondary">Log in</Link>
          <Link href="/signup" className="btn-primary">Sign up</Link>
        </>
      )}
    </div>
  );
}
