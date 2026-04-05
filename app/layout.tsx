import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { RouteReveal } from '@/components/route-reveal';

export const metadata: Metadata = {
  title: 'BookBridge',
  description: 'Peer-to-peer marketplace and social feed for original books.',
  metadataBase: new URL('https://bookbridge.local')
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Navbar />
        <main className="min-h-[calc(100vh-128px)]">
          <RouteReveal>{children}</RouteReveal>
        </main>
        <Footer />
      </body>
    </html>
  );
}
