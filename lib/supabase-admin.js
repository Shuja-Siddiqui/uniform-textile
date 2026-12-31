import { createClient } from "@supabase/supabase-js";

if (typeof window !== "undefined") {
  throw new Error("The admin database client can only be used on the server.");
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecret =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseSecret) {
  throw new Error("Server database credentials are not configured.");
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseSecret, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
