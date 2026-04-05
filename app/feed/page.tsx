import Link from 'next/link';
import { EmptyState } from '@/components/empty-state';
import { FeedPost, FeedPostItem } from '@/components/feed-post';
import { createClient } from '@/lib/supabase/server';
import { Database } from '@/types/database';
import { BookText, Feather, PenSquare } from 'lucide-react';

type ProfileSummary = {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
};

type CommentRow = {
  id: string;
  post_id: string;
  user_id: string;
  body: string;
  created_at: string;
};

type ReactionRow = {
  post_id: string;
  user_id: string;
  reaction_type: 'like' | 'want_to_read' | 'love';
};

type PostRow = Database['public']['Tables']['posts']['Row'];
type BookRow = Pick<Database['public']['Tables']['books']['Row'], 'id' | 'title' | 'price' | 'image_url'>;

export default async function FeedPage() {
  const supabase = await createClient();
  const [{ data: auth }, { data: posts }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from('posts').select('*').order('created_at', { ascending: false })
  ]);

  const postRows = (posts ?? []) as PostRow[];
  const postIds = postRows.map((post) => post.id);
  const userIds = Array.from(new Set(postRows.map((post) => post.user_id)));
  const bookIds = Array.from(new Set(postRows.map((post) => post.book_id).filter(Boolean))) as string[];

  const [{ data: comments }, { data: reactions }, { data: profiles }, { data: books }] = await Promise.all([
    postIds.length ? supabase.from('comments').select('*').in('post_id', postIds).order('created_at') : Promise.resolve({ data: [] }),
    postIds.length ? supabase.from('reactions').select('post_id, user_id, reaction_type').in('post_id', postIds) : Promise.resolve({ data: [] }),
    userIds.length ? supabase.from('profiles').select('id, username, full_name, avatar_url').in('id', userIds) : Promise.resolve({ data: [] }),
    bookIds.length ? supabase.from('books').select('id, title, price, image_url').in('id', bookIds) : Promise.resolve({ data: [] })
  ]);

  const commentUserIds = Array.from(new Set(((comments ?? []) as CommentRow[]).map((comment) => comment.user_id)));
  const missingProfileIds = commentUserIds.filter((id) => !(profiles ?? []).some((profile) => profile.id === id));
  const { data: commentProfiles } = missingProfileIds.length
    ? await supabase.from('profiles').select('id, username, full_name, avatar_url').in('id', missingProfileIds)
    : { data: [] as ProfileSummary[] };

  const allProfiles = [...((profiles ?? []) as ProfileSummary[]), ...((commentProfiles ?? []) as ProfileSummary[])];
  const profileMap = new Map(allProfiles.map((profile) => [profile.id, profile]));
  const bookMap = new Map(((books ?? []) as BookRow[]).map((book) => [book.id, book]));
  const currentUserProfile = auth.user?.id ? profileMap.get(auth.user.id) ?? null : null;

  const commentsByPost = new Map<string, FeedPostItem['comments']>();
  for (const comment of (comments ?? []) as CommentRow[]) {
    const items = commentsByPost.get(comment.post_id) ?? [];
    items.push({
      id: comment.id,
      body: comment.body,
      created_at: comment.created_at,
      user_id: comment.user_id,
      profile: profileMap.get(comment.user_id)
        ? {
            username: profileMap.get(comment.user_id)?.username ?? null,
            full_name: profileMap.get(comment.user_id)?.full_name ?? null
          }
        : null
    });
    commentsByPost.set(comment.post_id, items);
  }

  const reactionsByPost = new Map<string, ReactionRow[]>();
  for (const reaction of (reactions ?? []) as ReactionRow[]) {
    const items = reactionsByPost.get(reaction.post_id) ?? [];
    items.push(reaction);
    reactionsByPost.set(reaction.post_id, items);
  }

  const normalized: FeedPostItem[] = postRows.map((post) => {
    const postReactions = reactionsByPost.get(post.id) ?? [];
    const postComments = commentsByPost.get(post.id) ?? [];

    return {
      id: post.id,
      title: post.title,
      content: post.content,
      post_type: post.post_type,
      created_at: post.created_at,
      image_url: post.image_url,
      profile: profileMap.get(post.user_id) ?? null,
      book: post.book_id ? bookMap.get(post.book_id) ?? null : null,
      reaction_count: postReactions.filter((reaction) => reaction.reaction_type === 'like').length,
      comment_count: postComments.length,
      viewer_has_liked: postReactions.some(
        (reaction) => reaction.reaction_type === 'like' && reaction.user_id === auth.user?.id
      ),
      comments: postComments
    };
  });

  return (
    <div className="page-shell">
      <div className="container-app py-10">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="section-frame shelf theme-card overflow-hidden p-7 sm:p-8 lg:max-w-3xl">
            <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-violet-200/30 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 right-20 h-24 w-24 rounded-full bg-amber-100/90 blur-3xl" />
            <div className="eyebrow">Readers' notes</div>
            <h1 className="text-3xl font-semibold text-slate-900">Community feed</h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Posts, photos, quick reviews, and selling updates in one reading-first stream.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-600">
              <span className="stat-chip inline-flex items-center gap-2"><Feather className="h-3.5 w-3.5" /> Reader commentary</span>
              <span className="stat-chip inline-flex items-center gap-2"><BookText className="h-3.5 w-3.5" /> Book-linked posts</span>
            </div>
          </div>
          <Link href="/sell" className="btn-primary">
            <PenSquare className="mr-2 h-4 w-4" /> New listing
          </Link>
        </div>

        <div className="mx-auto max-w-3xl space-y-6">
          {normalized.length ? normalized.map((post) => (
            <FeedPost
              key={post.id}
              post={post}
              currentUserId={auth.user?.id ?? null}
              currentUserProfile={currentUserProfile}
            />
          )) : (
            <EmptyState title="No posts yet" description="Be the first reader to share a review, request, or sale post." ctaHref="/sell" ctaLabel="Create a listing" />
          )}
        </div>
      </div>
    </div>
  );
}
