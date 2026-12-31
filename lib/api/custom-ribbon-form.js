import { publicRequest } from "../public-request";
import { adminRequest } from "../admin-request";

export async function Create_custom_ribbon_form(
  Full_Name,
  Email,
  Phone_number,
  Command,
  address,
  DeliveryRequest,
  id,
  ribbons,
) {
  if (!id) {
    throw new Error("Customized ribbon ID is missing.");
  }

  return publicRequest("/api/custom-orders", {
    method: "POST",
    body: JSON.stringify({
      Full_Name,
      Email,
      Phone_number,
      Command,
      address,
      DeliveryRequest,
      custom_ribbon_id: id,
      ribbons,
    }),
  });
}

export const get_Order_custom_form = async () => {
  const result = await adminRequest("/api/admin/custom-orders");
  return result.data;
};

export async function update_custom_form_status(id, status) {
  const result = await adminRequest(`/api/admin/custom-orders/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

  return result.data;
}
