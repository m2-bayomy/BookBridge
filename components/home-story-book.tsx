'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Feather, LibraryBig, Users } from 'lucide-react';

type StoryPage = {
  id: string;
  title: string;
  body: string;
  accent: string;
  Icon: typeof Feather;
};

const pages: StoryPage[] = [
  {
    id: '01',
    title: 'A Place To Belong',
    body: 'this place was built for me and you, we deserve to have a community',
    accent: 'For every reader looking for a shelf that feels shared.',
    Icon: Users
  },
  {
    id: '02',
    title: 'Why Books Last',
    body: 'Before printing presses, books were copied by hand. Every surviving manuscript carried the work of readers, scribes, and keepers who believed stories were worth preserving.',
    accent: 'Books have always moved forward through care.',
    Icon: Feather
  },
  {
    id: '03',
    title: 'Margins Matter',
    body: 'Reading has rarely been solitary for long. Book clubs, shared notes, and margin comments turn a private page into a public conversation, which is how communities often begin.',
    accent: 'A good book often opens a door to other people.',
    Icon: LibraryBig
  },
  {
    id: '04',
    title: 'Your Next Chapter',
    body: "now it's your time to find your own people",
    accent: 'Trade stories, discover readers, and build your corner of the bridge.',
    Icon: Compass
  }
];

function BookPage({ page, side }: { page: StoryPage; side: 'left' | 'right' }) {
  const Icon = page.Icon;

  return (
    <article
      className={`book-flip relative flex h-full min-h-[320px] flex-col overflow-hidden rounded-[24px] border border-[rgba(111,90,132,0.18)] bg-[linear-gradient(180deg,rgba(255,252,246,0.98),rgba(244,233,245,0.94))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_18px_40px_rgba(111,90,132,0.12)] sm:p-7 ${
        side === 'left' ? 'origin-right' : 'origin-left'
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-y-0 ${side === 'left' ? 'right-0' : 'left-0'} w-8 bg-[linear-gradient(${side === 'left' ? '90deg' : '270deg'},rgba(111,90,132,0.16),transparent)]`}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(111,90,132,0.04)_0,rgba(111,90,132,0.04)_1px,transparent_1px,transparent_26px)] opacity-60" />
      <div className="relative flex items-center justify-between gap-4">
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.32em] text-[var(--ink-soft)]">{page.id}</span>
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(160,106,180,0.2)] bg-white/70 text-[var(--brand-dark)]">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="relative mt-6 flex-1">
        <h3 className="max-w-[14ch] text-2xl font-semibold leading-tight text-slate-900 sm:text-[1.9rem]">{page.title}</h3>
        <p className="mt-5 text-base leading-8 text-slate-700 sm:text-[1.05rem]">{page.body}</p>
      </div>
      <p className="relative mt-6 border-t border-[rgba(111,90,132,0.16)] pt-4 text-sm italic leading-6 text-[var(--ink-soft)]">
        {page.accent}
      </p>
    </article>
  );
}

export function HomeStoryBook() {
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [mobilePageIndex, setMobilePageIndex] = useState(0);
  const desktopSpreads = useMemo(() => [pages.slice(0, 2), pages.slice(2, 4)], []);

  const goPrevSpread = () => setSpreadIndex((current) => Math.max(0, current - 1));
  const goNextSpread = () => setSpreadIndex((current) => Math.min(desktopSpreads.length - 1, current + 1));
  const goPrevPage = () => setMobilePageIndex((current) => Math.max(0, current - 1));
  const goNextPage = () => setMobilePageIndex((current) => Math.min(pages.length - 1, current + 1));

  return (
    <section className="section-frame mt-8 overflow-hidden rounded-[36px] border border-[rgba(111,90,132,0.16)] bg-[linear-gradient(135deg,rgba(255,251,245,0.86),rgba(243,232,248,0.92))] px-5 py-8 shadow-[0_30px_80px_rgba(111,90,132,0.16)] sm:px-8 sm:py-10 lg:px-10">
      <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-violet-300/20 blur-3xl" />
      <div className="absolute bottom-0 left-20 h-32 w-40 rounded-full bg-amber-100/80 blur-3xl" />

      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <div className="eyebrow">Interactive welcome book</div>
          <h2 className="mt-4 text-3xl font-semibold text-slate-900 sm:text-4xl">A small book with a real page-turn feel.</h2>
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
            Move through the spread and let the homepage open like a story instead of a static block.
          </p>
        </div>

        <div className="relative hidden w-full max-w-[760px] lg:block">
          <div className="relative mx-auto grid min-h-[420px] grid-cols-2 gap-3 rounded-[34px] bg-[linear-gradient(180deg,#5f3f78,#422e56)] p-4 shadow-[0_30px_80px_rgba(66,46,86,0.38)]">
            <div className="pointer-events-none absolute inset-y-4 left-1/2 z-10 w-[18px] -translate-x-1/2 rounded-full bg-[linear-gradient(180deg,rgba(47,32,63,0.96),rgba(153,115,175,0.85),rgba(47,32,63,0.96))] shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_0_25px_rgba(0,0,0,0.25)]" />
            <div className="pointer-events-none absolute inset-x-[8%] top-2 h-4 rounded-full bg-white/10 blur-md" />

            <BookPage key={`desktop-${spreadIndex}-left`} page={desktopSpreads[spreadIndex][0]} side="left" />
            <BookPage key={`desktop-${spreadIndex}-right`} page={desktopSpreads[spreadIndex][1]} side="right" />

            <button
              type="button"
              onClick={goPrevSpread}
              disabled={spreadIndex === 0}
              aria-label="Go to previous pages"
              className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNextSpread}
              disabled={spreadIndex === desktopSpreads.length - 1}
              aria-label="Go to next pages"
              className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between px-2 text-sm text-slate-600">
            <span>Spread {spreadIndex + 1} of {desktopSpreads.length}</span>
            <div className="flex items-center gap-2">
              {desktopSpreads.map((_, index) => (
                <button
                  key={`spread-${index}`}
                  type="button"
                  onClick={() => setSpreadIndex(index)}
                  aria-label={`Open spread ${index + 1}`}
                  className={`h-2.5 rounded-full transition-all ${spreadIndex === index ? 'w-8 bg-violet-600' : 'w-2.5 bg-violet-200'}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm lg:hidden">
          <div className="rounded-[30px] bg-[linear-gradient(180deg,#5f3f78,#422e56)] p-3 shadow-[0_30px_80px_rgba(66,46,86,0.34)]">
            <BookPage key={`mobile-${mobilePageIndex}`} page={pages[mobilePageIndex]} side="right" />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button type="button" onClick={goPrevPage} disabled={mobilePageIndex === 0} className="btn-secondary h-11 px-4 disabled:opacity-40">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Prev
            </button>
            <span className="text-sm text-slate-600">Page {mobilePageIndex + 1} of {pages.length}</span>
            <button
              type="button"
              onClick={goNextPage}
              disabled={mobilePageIndex === pages.length - 1}
              className="btn-secondary h-11 px-4 disabled:opacity-40"
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
