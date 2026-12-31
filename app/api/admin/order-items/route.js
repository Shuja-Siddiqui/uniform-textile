import { requireAdmin } from "../../../../lib/require-admin";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const { data, error } = await supabaseAdmin.from("order_items").select("*");

  if (error) {
    return Response.json(
      { success: false, message: error.message },
      { status: 400 },
    );
  }

  return Response.json({ success: true, data: data || [] });
}
