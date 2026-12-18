import "server-only";
import { createClient } from "@supabase/supabase-js";

// Secret-key client that bypasses RLS. Only used for public share pages, which
// read a single user's list and never select personal notes.
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
