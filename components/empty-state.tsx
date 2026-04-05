import Link from 'next/link';

export function EmptyState({ title, description, ctaHref, ctaLabel }: { title: string; description: string; ctaHref?: string; ctaLabel?: string }) {
  return (
    <div className="card theme-card overflow-hidden p-10 text-center">
      <div className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-[radial-gradient(circle,rgba(160,106,180,0.24),transparent_70%)] blur-2xl" />
      <div className="eyebrow mb-4">Nothing here yet</div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">{description}</p>
      {ctaHref && ctaLabel ? (
        <div className="mt-6">
          <Link href={ctaHref} className="btn-primary">{ctaLabel}</Link>
        </div>
      ) : null}
    </div>
  );
}
