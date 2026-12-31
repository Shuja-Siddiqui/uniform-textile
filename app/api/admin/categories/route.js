import { requireAdmin } from "../../../../lib/require-admin";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { title, discription } = await request.json();
    const categoryTitle = String(title ?? "").trim();

    if (!categoryTitle) {
      return Response.json(
        { success: false, message: "Category name is required." },
        { status: 400 },
      );
    }

    const { data: existing, error: existingError } = await supabaseAdmin
      .from("category_data")
      .select("id")
      .ilike("title", categoryTitle)
      .maybeSingle();

    if (existingError) {
      return Response.json(
        { success: false, message: existingError.message },
        { status: 400 },
      );
    }

    if (existing) {
      return Response.json(
        { success: false, message: "A category with this name already exists." },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("category_data")
      .insert({ title: categoryTitle, discription })
      .select();

    if (error) {
      return Response.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Admin create category error:", error);
    return Response.json(
      { success: false, message: "Failed to create category." },
      { status: 500 },
    );
  }
}
