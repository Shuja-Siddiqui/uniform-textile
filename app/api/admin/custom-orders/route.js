import { requireAdmin } from "../../../../lib/require-admin";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const { data: orders, error } = await supabaseAdmin
    .from("custom_user_form")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json(
      { success: false, message: error.message },
      { status: 400 },
    );
  }

  if (!orders || orders.length === 0) {
    return Response.json({ success: true, data: [] });
  }

  const ribbonIds = [
    ...new Set(
      orders.flatMap((order) =>
        Array.isArray(order.custom_ribbon_id)
          ? order.custom_ribbon_id.map(Number)
          : [],
      ),
    ),
  ];

  let ribbons = [];
  if (ribbonIds.length > 0) {
    const { data, error: ribbonError } = await supabaseAdmin
      .from("custom_military_ribbon")
      .select("*")
      .in("id", ribbonIds);

    if (ribbonError) {
      return Response.json(
        { success: false, message: ribbonError.message },
        { status: 400 },
      );
    }

    ribbons = data || [];
  }

  const data = orders.map((order) => ({
    ...order,
    ribbons: ribbons.filter((ribbon) =>
      order.custom_ribbon_id?.includes(ribbon.id),
    ),
  }));

  return Response.json({ success: true, data });
}
