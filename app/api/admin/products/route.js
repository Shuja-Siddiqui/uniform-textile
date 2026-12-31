import { requireAdmin } from "../../../../lib/require-admin";
import { resolveProductCategory } from "../../../../lib/require-product-category";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const category = await resolveProductCategory(supabaseAdmin, body.category);

    if (category.error) {
      return Response.json(
        { success: false, message: category.error },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("productcard")
      .insert({
        title: body.title,
        sku_id: body.skuCode,
        category: category.title,
        subCategory: body.subCategory,
        unit: body.unit,
        price: body.priceUSD,
        price_eur: body.priceEUR,
        price_aud: body.priceAUD,
        min_order: body.wholesaleMin,
        lead_time: body.leadTime,
        discription: body.description,
        striping: body.feature,
        img: body.imageUrl,
      })
      .select();

    if (error) {
      return Response.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Admin create product error:", error);
    return Response.json(
      { success: false, message: "Failed to create product." },
      { status: 500 },
    );
  }
}
