import {
  jsonError,
  requireEmail,
  requirePositiveNumber,
  requireText,
} from "../../../lib/request-fields";
import { supabaseAdmin } from "../../../lib/supabase-admin";

export async function POST(request) {
  try {
    const body = await request.json();
    const payload = {
      full_name: requireText(body.full_name, "Full name"),
      email: requireEmail(body.email),
      phone_number: requireText(String(body.phone_number ?? ""), "Phone number"),
      adress: requireText(body.adress, "Address"),
      quantity: String(requirePositiveNumber(body.quantity, "Quantity")),
      specification: requireText(body.specification, "Specification"),
      img: requireText(body.img, "Reference image"),
      organization: requireText(body.organization, "Organization"),
      status: "pending review",
    };

    const { data, error } = await supabaseAdmin
      .from("customized_reference_image_table")
      .insert(payload)
      .select()
      .single();

    if (error) {
      return jsonError("Failed to save reference order.");
    }

    return Response.json(data);
  } catch (error) {
    console.error("Create reference order error:", error);
    return jsonError(error.message || "Failed to save reference order.");
  }
}
