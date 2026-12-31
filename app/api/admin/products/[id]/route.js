import { requireAdmin } from "../../../../../lib/require-admin";
import { resolveProductCategory } from "../../../../../lib/require-product-category";
import { supabaseAdmin } from "../../../../../lib/supabase-admin";

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const body = await request.json();
    const category = await resolveProductCategory(supabaseAdmin, body.category);

    if (category.error) {
      return Response.json(
        { success: false, message: category.error },
        { status: 400 },
      );
    }

    const updates = {
      title: body.title,
      sku_id: body.skuCode,
      category: category.title,
      subCategory: body.subCategory,
      unit: body.unit,
      price: body.priceUSD,
      min_order: body.wholesaleMin,
      lead_time: body.leadTime,
      discription: body.description,
      striping: body.feature,
      img: body.imageUrl,
    };

    if (body.priceEUR !== undefined && body.priceEUR !== "") {
      updates.price_eur = body.priceEUR;
    }
    if (body.priceAUD !== undefined && body.priceAUD !== "") {
      updates.price_aud = body.priceAUD;
    }

    const { data, error } = await supabaseAdmin
      .from("productcard")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return Response.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Admin update product error:", error);
    return Response.json(
      { success: false, message: "Failed to update product." },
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
      .from("productcard")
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
    console.error("Admin delete product error:", error);
    return Response.json(
      { success: false, message: "Failed to delete product." },
      { status: 500 },
    );
  }
}
