import { requireAdmin } from "../../../../lib/require-admin";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const { data, error } = await supabaseAdmin
    .from("customized_reference_image_table")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    return Response.json(
      { success: false, message: error.message },
      { status: 400 },
    );
  }

  return Response.json({ success: true, data: data || [] });
}
