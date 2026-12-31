import { requireAdmin } from "../../../../../lib/require-admin";
import { supabaseAdmin } from "../../../../../lib/supabase-admin";

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const { title, discription } = await request.json();
    const categoryTitle = String(title ?? "").trim();

    if (!categoryTitle) {
      return Response.json(
        { success: false, message: "Category name is required." },
        { status: 400 },
      );
    }

    const { data: current, error: currentError } = await supabaseAdmin
      .from("category_data")
      .select("id, title")
      .eq("id", id)
      .maybeSingle();

    if (currentError || !current) {
      return Response.json(
        { success: false, message: "Category not found." },
        { status: 404 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("category_data")
      .update({ title: categoryTitle, discription })
      .eq("id", id)
      .select();

    if (!error && current.title !== categoryTitle) {
      await supabaseAdmin
        .from("productcard")
        .update({ category: categoryTitle })
        .eq("category", current.title);

      await supabaseAdmin
        .from("subcategory")
        .update({ parentcategory: categoryTitle })
        .eq("category_id", id);
    }

    if (error) {
      return Response.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Admin update category error:", error);
    return Response.json(
      { success: false, message: "Failed to update category." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const { data: current } = await supabaseAdmin
      .from("category_data")
      .select("id, title")
      .eq("id", id)
      .maybeSingle();

    if (current?.title) {
      const { count } = await supabaseAdmin
        .from("productcard")
        .select("id", { count: "exact", head: true })
        .eq("category", current.title);

      if (count > 0) {
        return Response.json(
          {
            success: false,
            message: "Move or delete products in this category first.",
          },
          { status: 400 },
        );
      }
    }

    const { data, error } = await supabaseAdmin
      .from("category_data")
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
    console.error("Admin delete category error:", error);
    return Response.json(
      { success: false, message: "Failed to delete category." },
      { status: 500 },
    );
  }
}
