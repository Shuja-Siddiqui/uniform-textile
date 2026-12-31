import { requireAdmin } from "../../../../lib/require-admin";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { title, parentCategory, discription, categoryId } =
      await request.json();
    const { data, error } = await supabaseAdmin
      .from("subcategory")
      .insert([
        {
          title,
          parentcategory: parentCategory,
          discription,
          category_id: categoryId,
        },
      ])
      .select();

    if (error) {
      return Response.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Admin create subcategory error:", error);
    return Response.json(
      { success: false, message: "Failed to create subcategory." },
      { status: 500 },
    );
  }
}
