import { isAllowedOrderStatus } from "../../../../../lib/order-status";
import { requireAdmin } from "../../../../../lib/require-admin";
import { supabaseAdmin } from "../../../../../lib/supabase-admin";

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const { status } = await request.json();

    if (!isAllowedOrderStatus(status)) {
      return Response.json(
        { success: false, message: "Invalid order status." },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("customized_reference_image_table")
      .update({ status })
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) {
      return Response.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    if (!data) {
      return Response.json(
        { success: false, message: "Order not found." },
        { status: 404 },
      );
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Admin reference status error:", error);
    return Response.json(
      { success: false, message: "Failed to update order status." },
      { status: 500 },
    );
  }
}
