/**
 * lib/supabaseServer.ts
 *
 * Server-side Supabase client for use in:
 *   - Next.js Server Components
 *   - Route Handlers (GET/POST that need auth context)
 *   - Middleware (via the middleware-specific helper)
 *
 * Uses @supabase/ssr's createServerClient which reads and writes auth tokens
 * via Next.js cookies() — required for SSR session validation.
 *
 * Import this file only in server-side code (no "use client").
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Creates a Supabase client that reads auth session from request cookies.
 * Must be called inside a Server Component or Route Handler where
 * next/headers cookies() is available.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll is called from Server Components where cookies cannot be
            // mutated — this is expected and safe to ignore.
          }
        },
      },
    }
  );
}
