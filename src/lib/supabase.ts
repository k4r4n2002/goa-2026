import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(url, anon, {
  realtime: { params: { eventsPerSecond: 10 } },
});

export type PackingItem = {
  id: string;
  name: string;
  category: string;
  assigned_to: string | null;
  checked: boolean;
  created_by: string;
  created_at: string;
};

export type Booking = {
  id: string;
  title: string;
  type: string;
  confirmation: string | null;
  url: string | null;
  notes: string | null;
  date: string | null;
  created_by: string;
  created_at: string;
};

export type WishlistItem = {
  id: string;
  title: string;
  category: string;
  url: string | null;
  notes: string | null;
  votes: string[];
  created_by: string;
  created_at: string;
};

export type StopRow = {
  id: string;
  day: number;
  name: string;
  type: string;
  lat: number;
  lng: number;
  time: string;
  note: string | null;
  who: string;
  order_index: number;
  created_by: string | null;
  created_at: string;
};
