import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// If env vars aren't set yet, we export null and the storage shim
// in app/page.jsx falls back gracefully (see there).
export const supabase = url && key ? createClient(url, key) : null;
