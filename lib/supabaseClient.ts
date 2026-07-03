/**
 * lib/supabaseClient.ts
 *
 * Browser-side Supabase client.
 * Uses @supabase/ssr's createBrowserClient so that auth tokens are stored
 * in cookies (not localStorage), making them readable by the middleware.
 *
 * Import this file only in "use client" components.
 */

import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Returns a Supabase client suitable for use in React client components.
 * Call this inside your component or hook — do not export a singleton
 * so that each render always gets a fresh, cookie-aware instance.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
