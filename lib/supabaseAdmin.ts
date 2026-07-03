/**
 * lib/supabaseAdmin.ts
 *
 * Admin Supabase client using the SERVICE ROLE KEY.
 *
 * ⚠️  IMPORTANT:
 *   - This client BYPASSES Row Level Security (RLS).
 *   - ONLY import this file in server-side API routes (e.g. /api/webhook).
 *   - NEVER use NEXT_PUBLIC_ prefix for SUPABASE_SERVICE_ROLE_KEY.
 *   - NEVER import this in "use client" components or lib/supabaseClient.ts.
 *
 * Used by the Cashfree webhook handler to insert payment rows
 * without needing an authenticated user session.
 */

import { createClient } from "@supabase/supabase-js";

/**
 * Singleton admin client — safe to reuse across requests since it
 * uses a static service key (not per-user session cookies).
 */
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      // Disable auto-refresh and session persistence — not needed for server-side admin use
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);
