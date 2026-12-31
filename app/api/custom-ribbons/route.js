import { jsonError, requireText } from "../../../lib/request-fields";
import { saveRibbonSvg } from "../../../lib/save-ribbon-svg";
import { supabaseAdmin } from "../../../lib/supabase-admin";

function normalizeStripes(stripes) {
  if (!Array.isArray(stripes) || stripes.length === 0) {
    throw new Error("At least one stripe is required.");
  }

  return stripes.map((stripe, index) => {
    const color = requireText(stripe?.color, `Stripe ${index + 1} color`);
    const width = requireText(String(stripe?.width ?? ""), `Stripe ${index + 1} width`);
    return { color, width };
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const payload = {
      type_ribbon: requireText(body.ribbonType, "Ribbon type"),
      country: requireText(body.country, "Country"),
      width: requireText(body.width, "Width"),
      ribbon_length: requireText(body.length, "Length"),
      material: requireText(body.material, "Material"),
      finish: requireText(body.finish, "Finish"),
      pattern: requireText(body.pattern, "Pattern"),
      stripes: normalizeStripes(body.stripes),
      quantity: 1,
    };

    const { data, error } = await supabaseAdmin
      .from("custom_military_ribbon")
      .insert(payload)
      .select()
      .single();

    if (error) {
      return jsonError("Failed to save custom ribbon.");
    }

    try {
      const saved = await saveRibbonSvg(data);
      return Response.json(saved);
    } catch (svgError) {
      await supabaseAdmin.from("custom_military_ribbon").delete().eq("id", data.id);
      console.error("Create custom ribbon SVG error:", svgError);
      return jsonError("Failed to save custom ribbon preview.");
    }
  } catch (error) {
    console.error("Create custom ribbon error:", error);
    return jsonError(error.message || "Failed to save custom ribbon.");
  }
}
