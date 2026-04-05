'use client';

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ImageLightbox } from '@/components/image-lightbox';
import { Database } from '@/types/database';

type BookInsert = Database['public']['Tables']['books']['Insert'];
type BookRow = Database['public']['Tables']['books']['Row'];
type PostInsert = Database['public']['Tables']['posts']['Insert'];

type ComposerMode = 'field_post' | 'sell_book';

export default function SellPage() {
  const supabase = createClient();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [form, setForm] = useState({
    mode: 'field_post' as ComposerMode,
    post_title: '',
    post_description: '',
    title: '',
    author: '',
    isbn: '',
    genre: '',
    language: 'English',
    edition: '',
    condition: 'good',
    description: '',
    price: '',
    location_text: '',
    share_to_feed: true
  });
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, [supabase]);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOpen]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }

  async function fileToDataUrl(file: File) {
    return await new Promise<string>((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 1600;
        const scale = image.width > maxWidth ? maxWidth / image.width : 1;

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext('2d');
        if (!context) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Could not process the selected image.'));
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(objectUrl);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };

      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not read the selected image.'));
      };

      image.src = objectUrl;
    });
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const nextImage = await fileToDataUrl(file);
      setImageDataUrl(nextImage);
      setImageName(file.name);
      setError(null);
      stopCamera();
    } catch (fileError) {
      setError(fileError instanceof Error ? fileError.message : 'Could not use this image.');
    }
  }

  async function openCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera access is not supported in this browser.');
      return;
    }

    try {
      setError(null);
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });

      streamRef.current = stream;
      setCameraOpen(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setError('Camera access was denied or is unavailable.');
    }
  }

  function capturePhoto() {
    if (!videoRef.current || !canvasRef.current) {
      setError('Camera preview is not ready yet.');
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) {
      setError('Could not capture the photo.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setImageDataUrl(canvas.toDataURL('image/jpeg', 0.92));
    setImageName('camera-photo.jpg');
    setError(null);
    stopCamera();
  }

  function clearImage() {
    setImageDataUrl(null);
    setImageName(null);
    setError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function insertPostWithLegacyFallback(payload: PostInsert) {
    const { error } = await supabase.from('posts').insert(payload);

    if (!error) {
      return { error: null };
    }

    const missingTitleColumn =
      error.message.includes("Could not find the 'title' column of 'posts'") ||
      error.message.includes("column \"title\" of relation \"posts\" does not exist");

    if (!missingTitleColumn) {
      return { error };
    }

    const fallbackContent = payload.title?.trim()
      ? `${payload.title.trim()}\n\n${payload.content}`
      : payload.content;

    const legacyPayload = {
      user_id: payload.user_id,
      book_id: payload.book_id ?? null,
      content: fallbackContent,
      image_url: payload.image_url ?? null,
      post_type: payload.post_type
    };

    const { error: legacyError } = await supabase.from('posts').insert(legacyPayload);
    return { error: legacyError ?? null };
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!userId) {
      setError('Please log in first.');
      return;
    }

    setLoading(true);
    setError(null);

    if (!imageDataUrl) {
      setLoading(false);
      setError('Please upload a photo for your post.');
      return;
    }

    if (form.mode === 'field_post') {
      const postPayload: PostInsert = {
        user_id: userId,
        title: form.post_title.trim(),
        content: form.post_description.trim(),
        image_url: imageDataUrl,
        post_type: 'discussion'
      };

      const { error: postError } = await insertPostWithLegacyFallback(postPayload);

      if (postError) {
        setLoading(false);
        setError(postError.message);
        return;
      }

      setLoading(false);
      router.push('/feed');
      router.refresh();
      return;
    }

    const payload: BookInsert = {
      seller_id: userId,
      title: form.title,
      author: form.author,
      isbn: form.isbn || null,
      genre: form.genre || null,
      language: form.language || null,
      edition: form.edition || null,
      condition: form.condition as 'new' | 'like_new' | 'good' | 'fair',
      description: form.description || null,
      price: Number(form.price),
      location_text: form.location_text || null,
      image_url: imageDataUrl,
      status: 'listed'
    };

    const { data: bookData, error: bookError } = await supabase
      .from('books')
      .insert(payload)
      .select()
      .single();
    const book = bookData as BookRow | null;

    if (bookError) {
      setLoading(false);
      setError(bookError.message);
      return;
    }

    if (!book) {
      setLoading(false);
      setError('The listing was created, but the saved record could not be loaded.');
      return;
    }

    if (form.share_to_feed) {
      await insertPostWithLegacyFallback({
        user_id: userId,
        book_id: book.id,
        title: `${book.title} by ${book.author}`,
        content: `Selling: ${book.title} by ${book.author}. Available for local meetup.`,
        post_type: 'selling',
        image_url: book.image_url
      });
    }

    setLoading(false);
    router.push(`/books/${book.id}`);
    router.refresh();
  }

  return (
    <div className="page-shell">
      <div className="container-app py-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 section-frame shelf theme-card overflow-hidden p-7 sm:p-8">
            <h1 className="text-3xl font-semibold text-slate-900">Create listing</h1>
            <p className="mt-2 text-slate-600">Choose whether you want to publish a feed post or sell a book.</p>
          </div>

          <form onSubmit={handleSubmit} className="card theme-card space-y-6 p-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                className={`rounded-3xl border p-4 text-left transition ${form.mode === 'field_post' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-slate-50 text-slate-900'}`}
                onClick={() => setForm({ ...form, mode: 'field_post' })}
              >
                <p className="text-sm font-semibold uppercase tracking-[0.22em]">Post to feed</p>
                <p className="mt-2 text-sm opacity-80">Share a name, description, and photo without making it a sale.</p>
              </button>
              <button
                type="button"
                className={`rounded-3xl border p-4 text-left transition ${form.mode === 'sell_book' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-slate-50 text-slate-900'}`}
                onClick={() => setForm({ ...form, mode: 'sell_book' })}
              >
                <p className="text-sm font-semibold uppercase tracking-[0.22em]">Sell a book</p>
                <p className="mt-2 text-sm opacity-80">Keep the full listing format and decide if it also appears in the feed.</p>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {form.mode === 'field_post' ? (
                <>
                  <input className="input sm:col-span-2" placeholder="Post name" value={form.post_title} onChange={(e) => setForm({ ...form, post_title: e.target.value })} required />
                  <textarea className="input min-h-36 sm:col-span-2" placeholder="Description" value={form.post_description} onChange={(e) => setForm({ ...form, post_description: e.target.value })} required />
                </>
              ) : (
                <>
                  <input className="input" placeholder="Book title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                  <input className="input" placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
                  <input className="input" placeholder="ISBN (optional)" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
                  <input className="input" placeholder="Genre" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
                  <input className="input" placeholder="Language" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} />
                  <input className="input" placeholder="Edition" value={form.edition} onChange={(e) => setForm({ ...form, edition: e.target.value })} />
                  <select className="input" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                    <option value="new">New</option>
                    <option value="like_new">Like new</option>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                  </select>
                  <input className="input" type="number" min="0" step="0.01" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                  <input className="input sm:col-span-2" placeholder="Meetup location / area" value={form.location_text} onChange={(e) => setForm({ ...form, location_text: e.target.value })} />
                  <textarea className="input min-h-36 sm:col-span-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </>
              )}

              <div className="sm:col-span-2 rounded-3xl border border-slate-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.84),rgba(240,249,255,0.74),rgba(254,249,195,0.5))] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{form.mode === 'field_post' ? 'Post photo' : 'Book photo'}</p>
                    <p className="mt-1 text-sm text-slate-600">Upload an image or take one with your camera. URL links are disabled.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-white" onClick={() => fileInputRef.current?.click()}>
                      Upload image
                    </button>
                    <button type="button" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-white" onClick={openCamera}>
                      Use camera
                    </button>
                    {imageDataUrl ? (
                      <button type="button" className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50" onClick={clearImage}>
                        Remove image
                      </button>
                    ) : null}
                  </div>
                </div>

                <input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />

                {cameraOpen ? (
                  <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-slate-950">
                    <video ref={videoRef} autoPlay playsInline muted className="aspect-[4/3] w-full object-cover" />
                    <div className="flex flex-wrap gap-2 p-3">
                      <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-900" onClick={capturePhoto}>
                        Capture photo
                      </button>
                      <button type="button" className="rounded-full border border-white/30 px-4 py-2 text-sm font-medium text-white" onClick={stopCamera}>
                        Cancel camera
                      </button>
                    </div>
                  </div>
                ) : null}

                {imageDataUrl ? (
                  <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white">
                    <ImageLightbox
                      src={imageDataUrl}
                      alt={imageName ?? 'Selected image'}
                      caption={imageName ?? 'Selected image'}
                      className="rounded-b-none"
                      imageClassName="aspect-[4/3]"
                    />
                    <p className="px-4 py-3 text-sm text-slate-600">{imageName ?? 'Selected image'}</p>
                  </div>
                ) : null}

                <canvas ref={canvasRef} className="hidden" />
              </div>
            </div>

            {form.mode === 'sell_book' ? (
              <label className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 text-sm text-slate-700">
                <input type="checkbox" checked={form.share_to_feed} onChange={(e) => setForm({ ...form, share_to_feed: e.target.checked })} />
                Also share this selling post in the community feed.
              </label>
            ) : null}

            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button className="btn-primary" disabled={loading}>
              {loading ? 'Publishing...' : form.mode === 'field_post' ? 'Publish post' : 'Publish listing'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
