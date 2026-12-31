import {
  jsonError,
  optionalText,
  requireEmail,
  requirePositiveNumber,
  requireText,
} from "../../../lib/request-fields";
import { saveRibbonSvg } from "../../../lib/save-ribbon-svg";
import { supabaseAdmin } from "../../../lib/supabase-admin";

function normalizeRibbonIds(value) {
  const rawIds = Array.isArray(value) ? value : [value];
  const ids = [
    ...new Set(
      rawIds
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0),
    ),
  ];

  if (ids.length === 0) {
    throw new Error("Customized ribbon ID is missing.");
  }

  return ids;
}

function quantityForRibbon(ribbonId, ribbons) {
  if (!Array.isArray(ribbons)) return null;
  const match = ribbons.find((item) => Number(item?.id) === ribbonId);
  if (!match) return null;
  return requirePositiveNumber(match.quantity, "Quantity");
}

async function ribbonAlreadyOrdered(ribbonIds) {
  const { data, error } = await supabaseAdmin
    .from("custom_user_form")
    .select("custom_ribbon_id");

  if (error) {
    throw new Error("Failed to verify custom ribbons.");
  }

  const usedIds = new Set(
    (data || []).flatMap((order) =>
      Array.isArray(order.custom_ribbon_id)
        ? order.custom_ribbon_id.map(Number)
        : [],
    ),
  );

  return ribbonIds.some((id) => usedIds.has(id));
}

export async function POST(request) {
  try {
    const body = await request.json();
    const ribbonIds = normalizeRibbonIds(body.custom_ribbon_id);

    const customer = {
      Full_Name: requireText(body.Full_Name, "Full name"),
      Email: requireEmail(body.Email),
      Phone_number: requireText(body.Phone_number, "Phone number"),
      Command: optionalText(body.Command),
      address: optionalText(body.address),
      DeliveryRequest: optionalText(body.DeliveryRequest),
    };

    const { data: ribbons, error: ribbonError } = await supabaseAdmin
      .from("custom_military_ribbon")
      .select("*")
      .in("id", ribbonIds);

    if (ribbonError) {
      return jsonError("Failed to load custom ribbons.");
    }

    if (!ribbons || ribbons.length !== ribbonIds.length) {
      return jsonError("One or more custom ribbons were not found.");
    }

    if (await ribbonAlreadyOrdered(ribbonIds)) {
      return jsonError("This custom ribbon has already been submitted.");
    }

    const savedRibbons = [];
    for (const ribbon of ribbons) {
      const nextQuantity = quantityForRibbon(ribbon.id, body.ribbons);
      let current = ribbon;

      if (nextQuantity != null) {
        const { data: updatedRibbon, error: quantityError } = await supabaseAdmin
          .from("custom_military_ribbon")
          .update({ quantity: nextQuantity })
          .eq("id", ribbon.id)
          .select()
          .single();

        if (quantityError || !updatedRibbon) {
          return jsonError("Failed to update ribbon quantity.");
        }

        current = updatedRibbon;
      }

      try {
        current = await saveRibbonSvg(current);
      } catch (svgError) {
        console.error("Custom order SVG error:", svgError);
        return jsonError("Failed to save custom ribbon preview.");
      }

      savedRibbons.push(current);
    }

    const ribbonsById = new Map(
      savedRibbons.map((ribbon) => [Number(ribbon.id), ribbon]),
    );
    const svgUrls = ribbonIds
      .map((id) => ribbonsById.get(id)?.svg_url)
      .filter((url) => typeof url === "string" && url.trim());

    if (svgUrls.length !== ribbonIds.length) {
      return jsonError("Failed to save custom ribbon preview.");
    }

    const { data, error } = await supabaseAdmin
      .from("custom_user_form")
      .insert({
        ...customer,
        custom_ribbon_id: ribbonIds,
        svg_urls: svgUrls,
        status: "pending review",
      })
      .select()
      .single();

    if (error) {
      return jsonError("Failed to save custom order.");
    }

    return Response.json(data);
  } catch (error) {
    console.error("Create custom order error:", error);
    return jsonError(error.message || "Failed to save custom order.");
  }
}
