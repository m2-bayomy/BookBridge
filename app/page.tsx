import Link from 'next/link';
import { BookHeart, Compass, MessageCircle, Store } from 'lucide-react';
import { HomeStoryBook } from '@/components/home-story-book';

export default async function HomePage() {
	return (
		<div className="page-shell">
			<div className="container-app py-10 sm:py-14">
				<section className="theme-card card overflow-hidden p-7 sm:p-10">
					<div className="pointer-events-none absolute right-6 top-6 h-28 w-28 rounded-full bg-violet-300/30 blur-3xl" />
					<div className="pointer-events-none absolute bottom-4 left-10 h-24 w-36 rounded-full bg-amber-100/80 blur-3xl" />

					<div className="relative grid gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
						<div>
							<div className="eyebrow">Welcome back to BookBridge</div>
							<h1 className="mt-4 max-w-[16ch] text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
								Friendly book trading, community-first.
							</h1>
							<p className="mt-4 max-w-2xl text-base leading-7 text-slate-700 sm:text-lg">
								Discover readers, list books in minutes, and keep conversations in one place. Every core feature remains available, now with a softer and more welcoming theme.
							</p>

							<div className="mt-6 flex flex-wrap gap-3">
								<Link href="/discover" className="btn-primary">Explore Books</Link>
								<Link href="/feed" className="btn-secondary">Open Community Feed</Link>
								<Link href="/signup" className="btn-secondary">Create Account</Link>
							</div>
						</div>

						<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
							<Link href="/discover" className="shelf p-4 transition hover:-translate-y-0.5">
								<p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
									<Compass className="h-4 w-4" /> Discover
								</p>
								<p className="mt-2 text-sm text-slate-700">Search and filter listings quickly with book-friendly browsing.</p>
							</Link>

							<Link href="/sell" className="shelf p-4 transition hover:-translate-y-0.5">
								<p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
									<Store className="h-4 w-4" /> Sell
								</p>
								<p className="mt-2 text-sm text-slate-700">Post your books and reach nearby readers looking to buy.</p>
							</Link>

							<Link href="/chats" className="shelf p-4 transition hover:-translate-y-0.5">
								<p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
									<MessageCircle className="h-4 w-4" /> Chats
								</p>
								<p className="mt-2 text-sm text-slate-700">Keep deal conversations organized and easy to continue.</p>
							</Link>

							<Link href="/transactions" className="shelf p-4 transition hover:-translate-y-0.5">
								<p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
									<BookHeart className="h-4 w-4" /> Deals
								</p>
								<p className="mt-2 text-sm text-slate-700">Track handovers and confirmations in one clear flow.</p>
							</Link>
						</div>
					</div>
				</section>

				<HomeStoryBook />
			</div>
		</div>
	);
}
