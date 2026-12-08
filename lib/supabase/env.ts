// Supabase connection settings. Accepts both naming styles, so either works in
// .env.local and on Vercel:
//   older names:            NEXT_PUBLIC_SUPABASE_ANON_KEY,        SUPABASE_SERVICE_ROLE_KEY
//   Supabase's newer names: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY
// (NEXT_PUBLIC_ values must be written out in full like this so Next.js can
// build them into the browser code.)

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string

export const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) as string

/** Server-only key that bypasses row-level security. Never send it to the browser. */
export const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
