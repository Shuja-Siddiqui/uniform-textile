import { buildRibbonSvg } from "./ribbon-svg";
import { supabaseAdmin } from "./supabase-admin";

export async function saveRibbonSvg(ribbon) {
  if (!ribbon?.id) {
    throw new Error("Custom ribbon is missing.");
  }

  if (typeof ribbon.svg_url === "string" && ribbon.svg_url.trim()) {
    return ribbon;
  }

  const svg = buildRibbonSvg(ribbon);
  const fileName = `custom-ribbons/${ribbon.id}-${Date.now()}.svg`;
  const { data, error } = await supabaseAdmin.storage
    .from("product-images")
    .upload(fileName, Buffer.from(svg, "utf8"), {
      contentType: "image/svg+xml",
      upsert: false,
    });

  if (error) {
    throw new Error("Failed to save ribbon preview.");
  }

  const { data: urlData } = supabaseAdmin.storage
    .from("product-images")
    .getPublicUrl(data.path);

  const svgUrl = urlData?.publicUrl;
  if (!svgUrl) {
    throw new Error("Failed to save ribbon preview.");
  }

  const { data: updated, error: updateError } = await supabaseAdmin
    .from("custom_military_ribbon")
    .update({ svg_url: svgUrl })
    .eq("id", ribbon.id)
    .select()
    .single();

  if (updateError || !updated) {
    throw new Error("Failed to save ribbon preview.");
  }

  return updated;
}
