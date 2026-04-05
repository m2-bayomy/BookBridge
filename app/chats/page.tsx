'use client';

import { FormEvent, Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BookOpenText, Clock3, Library, SendHorizontal } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type ChatRow = {
  id: string;
  book_id: string;
  buyer_id: string;
  seller_id: string;
  last_message_at: string;
};

type MessageRow = {
  id: string;
  chat_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

type BookSummary = {
  id: string;
  title: string;
  author: string;
  image_url: string | null;
};

function ChatsContent() {
  const supabase = useMemo(() => createClient(), []);
  const searchParams = useSearchParams();
  const requestedChatId = searchParams.get('chat');
  const [userId, setUserId] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatRow[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [booksById, setBooksById] = useState<Record<string, BookSummary>>({});
  const [newMessage, setNewMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    async function loadChats() {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      const id = user?.id ?? null;
      setUserId(id);
      if (!id) return;

      const { data: rows, error: chatsError } = await supabase
        .from('chats')
        .select('*')
        .or(`buyer_id.eq.${id},seller_id.eq.${id}`)
        .order('last_message_at', { ascending: false });

      if (chatsError) {
        setError(chatsError.message);
        return;
      }

      const nextChats = (rows as ChatRow[] | null) ?? [];
      setChats(nextChats);

      const bookIds = Array.from(new Set(nextChats.map((chat) => chat.book_id)));
      if (bookIds.length) {
        const { data: books } = await supabase.from('books').select('id, title, author, image_url').in('id', bookIds);
        const nextBooksById = Object.fromEntries(((books as BookSummary[] | null) ?? []).map((book) => [book.id, book]));
        setBooksById(nextBooksById);
      } else {
        setBooksById({});
      }

      if (requestedChatId && nextChats.some((chat) => chat.id === requestedChatId)) {
        setSelectedChat(requestedChatId);
      } else if (nextChats[0]) {
        setSelectedChat(nextChats[0].id);
      } else {
        setSelectedChat(null);
      }
    }

    loadChats();
  }, [requestedChatId, supabase]);

  useEffect(() => {
    async function loadMessages() {
      if (!selectedChat) {
        setMessages([]);
        return;
      }

      const { data, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', selectedChat)
        .order('created_at');

      if (messagesError) {
        setError(messagesError.message);
        return;
      }

      setMessages((data as MessageRow[] | null) ?? []);
    }

    loadMessages();
  }, [selectedChat, supabase]);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!selectedChat || !userId || !newMessage.trim() || isSending) return;

    const body = newMessage.trim();
    setNewMessage('');
    setIsSending(true);
    setError(null);

    const { error: insertError } = await supabase.from('messages').insert({
      chat_id: selectedChat,
      sender_id: userId,
      body
    });

    if (insertError) {
      setError(insertError.message);
      setNewMessage(body);
      setIsSending(false);
      return;
    }

    const timestamp = new Date().toISOString();
    const { error: updateError } = await supabase.from('chats').update({ last_message_at: timestamp }).eq('id', selectedChat);

    if (updateError) {
      setError(updateError.message);
    }

    const { data, error: reloadError } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', selectedChat)
      .order('created_at');

    if (reloadError) {
      setError(reloadError.message);
    } else {
      setMessages((data as MessageRow[] | null) ?? []);
      setChats((items) =>
        [...items]
          .map((chat) => (chat.id === selectedChat ? { ...chat, last_message_at: timestamp } : chat))
          .sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime())
      );
    }

    setIsSending(false);
  }

  return (
    <div className="page-shell">
      <div className="container-app py-10">
        <div className="mb-8 section-frame shelf theme-card overflow-hidden p-7 sm:p-8">
          <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-violet-200/30 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-12 h-24 w-24 rounded-full bg-cyan-200/25 blur-3xl" />
          <div className="eyebrow">Reading circle</div>
          <h1 className="text-3xl font-semibold text-slate-900">Chats</h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            Keep each exchange close to the book. Use chat to discuss condition, edition details, and a safe public meetup place and time.
          </p>
        </div>

        <div className="grid min-h-[65vh] gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="paper theme-card overflow-hidden">
            <div className="border-b border-[rgba(122,92,62,0.16)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                <Library className="h-3.5 w-3.5" /> Conversations
              </div>
              <p className="mt-2 text-sm text-slate-600">Open threads between readers and sellers.</p>
            </div>
            <div className="divide-y divide-slate-100">
              {chats.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => setSelectedChat(chat.id)}
                  className={`block w-full p-4 text-left text-sm transition ${selectedChat === chat.id ? 'bg-[rgba(180,83,9,0.09)]' : 'hover:bg-white/60'}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 h-14 w-11 overflow-hidden rounded-xl bg-[linear-gradient(180deg,#ece2d3,#d7c2a7)] shadow-sm">
                      {booksById[chat.book_id]?.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={booksById[chat.book_id].image_url ?? ''} alt={booksById[chat.book_id].title} className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate font-medium text-slate-900">
                          {booksById[chat.book_id]?.title ?? `Conversation ${chat.id.slice(0, 8)}`}
                        </p>
                        <BookOpenText className="h-4 w-4 shrink-0 text-violet-700" />
                      </div>
                      <p className="mt-1 truncate text-slate-500">{booksById[chat.book_id]?.author ?? `Book ref: ${chat.book_id.slice(0, 8)}`}</p>
                      <p className="mt-2 flex items-center gap-1 text-xs uppercase tracking-[0.18em] text-slate-400">
                        <Clock3 className="h-3 w-3" /> Active thread
                      </p>
                    </div>
                  </div>
                </button>
              ))}
              {!chats.length ? <p className="p-4 text-sm text-slate-500">No chats yet. Open a book and start one from the seller card.</p> : null}
            </div>
          </aside>

          <section className="paper theme-card flex flex-col overflow-hidden">
            <div className="border-b border-[rgba(122,92,62,0.16)] p-4">
              <p className="font-semibold text-slate-900">Message thread</p>
              <p className="mt-1 text-sm text-slate-500">Confirm details here before you meet.</p>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto bg-[linear-gradient(180deg,rgba(255,251,245,0.9),rgba(246,239,228,0.76))] p-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[75%] rounded-[22px] px-4 py-3 text-sm shadow-sm ${
                    message.sender_id === userId
                      ? 'ml-auto bg-[linear-gradient(135deg,#b45309,#d97706)] text-white'
                      : 'bg-white/90 text-slate-800'
                  }`}
                >
                  {message.body}
                </div>
              ))}
              {!messages.length ? <p className="text-sm text-slate-500">No messages in this chat yet.</p> : null}
            </div>
            <form onSubmit={sendMessage} className="border-t border-[rgba(122,92,62,0.16)] p-4">
              <div className="flex gap-3">
                <input
                  className="input"
                  placeholder={selectedChat ? 'Write a message' : 'Select a conversation first'}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  disabled={!selectedChat || !userId || isSending}
                />
                <button className="btn-primary" disabled={!selectedChat || !userId || isSending || !newMessage.trim()}>
                  <SendHorizontal className="mr-2 h-4 w-4" /> {isSending ? 'Sending...' : 'Send'}
                </button>
              </div>
              {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function ChatsPage() {
  return (
    <Suspense
      fallback={
        <div className="page-shell">
          <div className="container-app py-10">
            <div className="paper p-6 text-sm text-slate-500">Loading chats...</div>
          </div>
        </div>
      }
    >
      <ChatsContent />
    </Suspense>
  );
}
