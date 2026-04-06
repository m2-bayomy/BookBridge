# BookBridge

BookBridge is a responsive full-stack book marketplace and community web app built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## What is included

- Email/password authentication
- Discovery page with search, filters, and sorting
- Book detail pages
- Sell flow for creating listings
- Social feed for book-related posts
- Chat inbox UI backed by database tables
- Transaction confirmation flow
- Profile page
- Admin stats page scaffold
- Supabase SQL schema with RLS policies and profile trigger

## Stack

- Frontend and server rendering: Next.js App Router
- Styling: Tailwind CSS
- Backend services: Supabase Auth + Postgres + Realtime-ready tables
- Deployment: Vercel Hobby + Supabase Free
- Optional image hosting: Cloudinary Free

## Free deployment architecture

- Deploy the Next.js app to Vercel.
- Create a free Supabase project.
- Run the SQL inside `supabase/schema.sql` in the Supabase SQL editor.
- Run `supabase/seed.sql` after the schema if you want demo users, listings, feed posts, chat messages, and a transaction to verify the app quickly.
- Add the two environment variables from `.env.example` to Vercel and local `.env.local`.
- Optional: store listing images in Cloudinary and paste the resulting URLs into the listing form.

## Quick free deployment checklist

1. Create a free Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Optional but recommended for testing: run `supabase/seed.sql`.
4. In Supabase Authentication settings:
   - Add your Vercel production URL to `Site URL` after you deploy.
   - Add `https://YOUR-PROJECT.vercel.app/auth/callback` to redirect URLs if you later enable email confirmation or OAuth.
   - For the smoothest temporary test deployment, disable email confirmation. If you leave it enabled, new users must confirm by email before logging in.
5. Push this repo to GitHub.
6. Import the repo into Vercel on the Hobby plan.
7. Add these Vercel environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
8. Redeploy after saving the env vars.

This setup keeps authentication, database reads and writes, chats, feed activity, and transactions working on free tiers.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Required environment variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## Demo seed accounts

If you run `supabase/seed.sql`, these test accounts are created:

- `layla@bookbridge.dev` / `Password123!`
- `omar@bookbridge.dev` / `Password123!`
- `sara@bookbridge.dev` / `Password123!`

## Suggested next production upgrades

1. Replace plain image URL input with a real upload widget using Cloudinary or Supabase Storage.
2. Add server actions or API routes for stricter validation on inserts and updates.
3. Add real post reactions, comments UI, and saved posts.
4. Add a "Start chat" button that creates a chat automatically from a book page.
5. Add a transaction creation action from the chat or book page.
6. Add strike automation and moderation workflows.
7. Add Stripe Connect only after the meetup-based version is stable.

## Main project tree

```text
bookbridge/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (auth)/signup/page.tsx
│   ├── admin/page.tsx
│   ├── auth/callback/route.ts
│   ├── books/[id]/page.tsx
│   ├── chats/page.tsx
│   ├── discover/page.tsx
│   ├── feed/page.tsx
│   ├── profile/page.tsx
│   ├── sell/page.tsx
│   ├── transactions/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── empty-state.tsx
│   ├── feed-post.tsx
│   ├── footer.tsx
│   ├── listing-card.tsx
│   └── navbar.tsx
├── lib/
│   ├── supabase/client.ts
│   ├── supabase/middleware.ts
│   ├── supabase/server.ts
│   └── utils.ts
├── supabase/schema.sql
├── types/database.ts
├── middleware.ts
├── next.config.ts
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

## Notes

This is a real MVP starter, not a finished unicorn-scale marketplace. It is structured to deploy quickly on free tiers, then grow safely.
