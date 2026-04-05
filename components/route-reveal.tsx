'use client';

import { usePathname } from 'next/navigation';

type RouteRevealProps = {
  children: React.ReactNode;
};

export function RouteReveal({ children }: RouteRevealProps) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="route-reveal">
      {children}
    </div>
  );
}
