'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type StartChatButtonProps = {
  bookId: string;
  sellerId: string;
};

export function StartChatButton({ bookId, sellerId }: StartChatButtonProps) {
  const supabase = createClient();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStartChat() {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      router.push('/login');
      router.refresh();
      return;
    }

    if (user.id === sellerId) {
      setError('You cannot start a chat with your own listing.');
      setIsSubmitting(false);
      return;
    }

    const { data: existingChat, error: existingChatError } = await supabase
      .from('chats')
      .select('id')
      .eq('book_id', bookId)
      .eq('buyer_id', user.id)
      .eq('seller_id', sellerId)
      .maybeSingle();

    if (existingChatError) {
      setError(existingChatError.message);
      setIsSubmitting(false);
      return;
    }

    if (existingChat?.id) {
      router.push(`/chats?chat=${existingChat.id}`);
      router.refresh();
      return;
    }

    const { data: chat, error: insertError } = await supabase
      .from('chats')
      .insert({
        book_id: bookId,
        buyer_id: user.id,
        seller_id: sellerId
      })
      .select('id')
      .single();

    if (insertError || !chat) {
      const { data: fallbackChat } = await supabase
        .from('chats')
        .select('id')
        .eq('book_id', bookId)
        .eq('buyer_id', user.id)
        .eq('seller_id', sellerId)
        .maybeSingle();

      if (fallbackChat?.id) {
        router.push(`/chats?chat=${fallbackChat.id}`);
        router.refresh();
        return;
      }

      setError(insertError?.message ?? 'Unable to create chat.');
      setIsSubmitting(false);
      return;
    }

    router.push(`/chats?chat=${chat.id}`);
    router.refresh();
  }

  return (
    <div>
      <button type="button" onClick={handleStartChat} className="btn-primary" disabled={isSubmitting}>
        <MessageCircle className="mr-2 h-4 w-4" />
        {isSubmitting ? 'Opening chat...' : 'Chat with seller'}
      </button>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
