import "server-only";
import { createClient } from "@supabase/supabase-js";

// Server-only client using the secret key. RLS is enabled with no policies,
// so the table is unreachable with the public key and only this app can read or write it.
export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
