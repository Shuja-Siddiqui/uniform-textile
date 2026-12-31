import { requireAdmin } from "../../../../../lib/require-admin";
import { supabaseAdmin } from "../../../../../lib/supabase-admin";

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const { title, discription, parentCategory } = await request.json();
    const { data, error } = await supabaseAdmin
      .from("subcategory")
      .update({
        title,
        parentcategory: parentCategory,
        discription,
      })
      .eq("id", id)
      .select();

    if (error) {
      return Response.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Admin update subcategory error:", error);
    return Response.json(
      { success: false, message: "Failed to update subcategory." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const { data, error } = await supabaseAdmin
      .from("subcategory")
      .delete()
      .eq("id", id)
      .select();

    if (error) {
      return Response.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Admin delete subcategory error:", error);
    return Response.json(
      { success: false, message: "Failed to delete subcategory." },
      { status: 500 },
    );
  }
}
