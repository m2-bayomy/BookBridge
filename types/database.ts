export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          username: string | null;
          avatar_url: string | null;
          city: string | null;
          bio: string | null;
          rating: number;
          successful_transactions: number;
          strike_count: number;
          banned_until: string | null;
          is_admin: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & { id: string };
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
        Relationships: [];
      };
      books: {
        Row: {
          id: string;
          seller_id: string;
          title: string;
          author: string;
          isbn: string | null;
          genre: string | null;
          language: string | null;
          edition: string | null;
          condition: 'new' | 'like_new' | 'good' | 'fair';
          description: string | null;
          price: number;
          location_text: string | null;
          image_url: string | null;
          status: 'listed' | 'reserved' | 'sold' | 'hidden';
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['books']['Row']> & {
          seller_id: string;
          title: string;
          author: string;
          condition: 'new' | 'like_new' | 'good' | 'fair';
          price: number;
        };
        Update: Partial<Database['public']['Tables']['books']['Row']>;
        Relationships: [];
      };
      posts: {
        Row: {
          id: string;
          user_id: string;
          book_id: string | null;
          title: string | null;
          content: string;
          image_url: string | null;
          post_type: 'discussion' | 'review' | 'selling' | 'request';
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['posts']['Row']> & {
          user_id: string;
          content: string;
          post_type: 'discussion' | 'review' | 'selling' | 'request';
        };
        Update: Partial<Database['public']['Tables']['posts']['Row']>;
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          body: string;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['comments']['Row']> & {
          post_id: string;
          user_id: string;
          body: string;
        };
        Update: Partial<Database['public']['Tables']['comments']['Row']>;
        Relationships: [];
      };
      reactions: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          reaction_type: 'like' | 'want_to_read' | 'love';
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['reactions']['Row']> & {
          post_id: string;
          user_id: string;
          reaction_type: 'like' | 'want_to_read' | 'love';
        };
        Update: Partial<Database['public']['Tables']['reactions']['Row']>;
        Relationships: [];
      };
      chats: {
        Row: {
          id: string;
          book_id: string;
          buyer_id: string;
          seller_id: string;
          last_message_at: string;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['chats']['Row']> & {
          book_id: string;
          buyer_id: string;
          seller_id: string;
        };
        Update: Partial<Database['public']['Tables']['chats']['Row']>;
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          chat_id: string;
          sender_id: string;
          body: string;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['messages']['Row']> & {
          chat_id: string;
          sender_id: string;
          body: string;
        };
        Update: Partial<Database['public']['Tables']['messages']['Row']>;
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          book_id: string;
          buyer_id: string;
          seller_id: string;
          meetup_location: string | null;
          meetup_time: string | null;
          status: 'reserved' | 'meetup_set' | 'handover_pending' | 'completed' | 'disputed' | 'cancelled';
          buyer_confirmed: boolean;
          seller_confirmed: boolean;
          proof_image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['transactions']['Row']> & {
          book_id: string;
          buyer_id: string;
          seller_id: string;
        };
        Update: Partial<Database['public']['Tables']['transactions']['Row']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
