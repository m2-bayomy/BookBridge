'use client';

import Link from 'next/link';
import { FormEvent, useMemo, useState } from 'react';
import { Bookmark, Heart, MessageSquareText, Quote, Share2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { ImageLightbox } from '@/components/image-lightbox';

type FeedComment = {
  id: string;
  body: string;
  created_at: string;
  user_id: string;
  profile: {
    username: string | null;
    full_name: string | null;
  } | null;
};

export type FeedPostItem = {
  id: string;
  title: string | null;
  content: string;
  post_type: string;
  created_at: string;
  image_url: string | null;
  profile?: {
    username: string | null;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
  book?: {
    id: string;
    title: string;
    price: number;
    image_url: string | null;
  } | null;
  reaction_count: number;
  comment_count: number;
  viewer_has_liked: boolean;
  comments: FeedComment[];
};

type FeedPostProps = {
  post: FeedPostItem;
  currentUserId: string | null;
  currentUserProfile?: {
    username: string | null;
    full_name: string | null;
  } | null;
};

export function FeedPost({ post, currentUserId, currentUserProfile = null }: FeedPostProps) {
  const supabase = useMemo(() => createClient(), []);
  const [reactionCount, setReactionCount] = useState(post.reaction_count);
  const [commentCount, setCommentCount] = useState(post.comment_count);
  const [viewerHasLiked, setViewerHasLiked] = useState(post.viewer_has_liked);
  const [comments, setComments] = useState(post.comments);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isLiking, setIsLiking] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleLike() {
    if (!currentUserId || isLiking) {
      setError('Please log in to like posts.');
      return;
    }

    setIsLiking(true);
    setError(null);

    if (viewerHasLiked) {
      const { error: deleteError } = await supabase
        .from('reactions')
        .delete()
        .eq('post_id', post.id)
        .eq('user_id', currentUserId)
        .eq('reaction_type', 'like');

      if (deleteError) {
        setError(deleteError.message);
      } else {
        setViewerHasLiked(false);
        setReactionCount((count) => Math.max(0, count - 1));
      }
    } else {
      const { error: insertError } = await supabase.from('reactions').insert({
        post_id: post.id,
        user_id: currentUserId,
        reaction_type: 'like'
      });

      if (insertError) {
        setError(insertError.message);
      } else {
        setViewerHasLiked(true);
        setReactionCount((count) => count + 1);
      }
    }

    setIsLiking(false);
  }

  async function handleCommentSubmit(event: FormEvent) {
    event.preventDefault();

    if (!currentUserId) {
      setError('Please log in to comment.');
      return;
    }

    const body = newComment.trim();
    if (!body || isSubmittingComment) return;

    setIsSubmittingComment(true);
    setError(null);

    const { data, error: insertError } = await supabase
      .from('comments')
      .insert({
        post_id: post.id,
        user_id: currentUserId,
        body
      })
      .select('id, body, created_at, user_id')
      .single();

    if (insertError || !data) {
      setError(insertError?.message ?? 'Unable to add comment.');
      setIsSubmittingComment(false);
      return;
    }

    setComments((items) => [
      ...items,
      {
        ...data,
        profile: currentUserProfile
      }
    ]);
    setCommentCount((count) => count + 1);
    setNewComment('');
    setShowComments(true);
    setIsSubmittingComment(false);
  }

  return (
    <article className="paper overflow-hidden p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,#5f3f78,#8f5ca8)] text-sm font-semibold text-violet-100 shadow-lg">
          {(post.profile?.username ?? post.profile?.full_name ?? 'B').slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="font-medium text-slate-900">{post.profile?.username ?? post.profile?.full_name ?? 'Book user'}</p>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{post.post_type} post</p>
        </div>
      </div>

      <div className="relative">
        <Quote className="absolute left-0 top-0 h-5 w-5 text-violet-300/80" />
        <div className="pl-8">
          {post.title ? <h2 className="text-lg font-semibold text-slate-900">{post.title}</h2> : null}
          <p className={`whitespace-pre-wrap text-sm leading-7 text-slate-700 ${post.title ? 'mt-2' : ''}`}>{post.content}</p>
        </div>
      </div>

      {post.image_url ? (
        <ImageLightbox
          src={post.image_url}
          alt={post.title ?? 'Post image'}
          caption={post.title ?? post.profile?.username ?? post.profile?.full_name ?? 'Community post'}
          className="mt-5 rounded-[24px] shadow-[0_20px_50px_rgba(31,41,55,0.18)]"
          imageClassName="max-h-96 rounded-[24px]"
        />
      ) : null}

      {post.book ? (
        <Link href={`/books/${post.book.id}`} className="shelf mt-5 flex items-center gap-4 p-3 transition hover:-translate-y-0.5">
          <div className="h-20 w-16 overflow-hidden rounded-xl bg-slate-100 shadow-sm">
            {post.book.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.book.image_url} alt={post.book.title} className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div>
            <p className="font-medium text-slate-900">{post.book.title}</p>
            <p className="text-sm font-semibold text-violet-700">GBP {post.book.price.toFixed(2)}</p>
          </div>
        </Link>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
        <button
          type="button"
          onClick={toggleLike}
          disabled={isLiking}
          className={`btn-secondary !px-4 !py-2 ${viewerHasLiked ? 'border-rose-200 bg-rose-50 text-rose-700' : ''}`}
        >
          <Heart className="mr-2 h-4 w-4" /> {reactionCount}
        </button>
        <button
          type="button"
          onClick={() => setShowComments((value) => !value)}
          className="btn-secondary !px-4 !py-2"
        >
          <MessageSquareText className="mr-2 h-4 w-4" /> {commentCount}
        </button>
        <button type="button" className="btn-secondary !px-4 !py-2" disabled>
          <Bookmark className="mr-2 h-4 w-4" /> Save
        </button>
        <button type="button" className="btn-secondary !px-4 !py-2" disabled>
          <Share2 className="mr-2 h-4 w-4" /> Share
        </button>
      </div>

      {showComments ? (
        <div className="shelf mt-5 space-y-4 p-4">
          <form onSubmit={handleCommentSubmit} className="space-y-3">
            <textarea
              className="input min-h-24"
              placeholder={currentUserId ? 'Add a comment' : 'Log in to add a comment'}
              value={newComment}
              onChange={(event) => setNewComment(event.target.value)}
              disabled={!currentUserId || isSubmittingComment}
            />
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">Comments are saved to Supabase and shown immediately.</p>
              <button type="submit" className="btn-primary" disabled={!currentUserId || isSubmittingComment || !newComment.trim()}>
                {isSubmittingComment ? 'Posting...' : 'Post comment'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {comments.map((comment) => (
              <div key={comment.id} className="rounded-2xl bg-white/90 p-4 shadow-sm">
                <p className="text-sm font-medium text-slate-900">
                  {comment.profile?.username ?? comment.profile?.full_name ?? 'Reader'}
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-700">{comment.body}</p>
              </div>
            ))}
            {!comments.length ? <p className="text-sm text-slate-500">No comments yet.</p> : null}
          </div>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
    </article>
  );
}
