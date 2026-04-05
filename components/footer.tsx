export function Footer() {
  return (
    <footer className="border-t border-white/30 bg-[linear-gradient(90deg,rgba(255,249,244,0.9),rgba(243,232,248,0.78),rgba(255,248,233,0.84))]">
      <div className="container-app grid gap-6 py-10 text-sm text-[var(--muted)] md:grid-cols-[1.3fr_0.7fr] md:items-center">
        <div>
          <p className="text-base font-semibold text-slate-900">BookBridge</p>
          <p className="mt-2 max-w-xl">
            A modern peer-to-peer book marketplace with a social reading layer, direct chat, and safer handover flows.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <span className="stat-chip">Marketplace</span>
          <span className="stat-chip">Community feed</span>
          <span className="stat-chip">Meetup-safe deals</span>
        </div>
      </div>
    </footer>
  );
}
