import Link from 'next/link';
import { BookOpenText } from 'lucide-react';
import { NavLink } from '@/components/nav-link';
import { NavbarAuthActions } from '@/components/navbar-auth-actions';

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/30 bg-[linear-gradient(90deg,rgba(255,249,244,0.9),rgba(243,233,250,0.78),rgba(255,248,233,0.78))] backdrop-blur-xl">
      <div className="container-app flex min-h-20 items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-3 text-lg font-semibold text-slate-900">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#4c2d60,#8f5ca8,#f2d4b4)] text-violet-50 shadow-lg">
            <BookOpenText className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold tracking-tight">BookBridge</p>
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-[var(--muted)]">Trade. Read. Repeat.</p>
          </div>
        </Link>

        <nav className="panel hidden items-center gap-1 rounded-full px-2 py-2 md:flex">
          <NavLink href="/" label="Home" />
          <NavLink href="/feed" label="Feed" />
          <NavLink href="/discover" label="Discover" />
          <NavLink href="/sell" label="Sell" />
          <NavLink href="/chats" label="Chats" />
          <NavLink href="/transactions" label="Deals" />
        </nav>

        <NavbarAuthActions />
      </div>

      <div className="container-app pb-3 md:hidden">
        <nav className="panel flex items-center gap-1 overflow-x-auto rounded-full px-2 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <NavLink href="/" label="Home" />
          <NavLink href="/feed" label="Feed" />
          <NavLink href="/discover" label="Discover" />
          <NavLink href="/sell" label="Sell" />
          <NavLink href="/chats" label="Chats" />
          <NavLink href="/transactions" label="Deals" />
        </nav>
      </div>
    </header>
  );
}
