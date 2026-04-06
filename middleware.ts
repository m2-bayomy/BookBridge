import { type NextRequest } from 'next/server';
import { updateSession } from './lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ['/admin/:path*', '/profile/:path*', '/sell/:path*', '/chats/:path*', '/transactions/:path*']
};
