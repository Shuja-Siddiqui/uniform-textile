import { publicRequest } from "../public-request";
import { adminRequest } from "../admin-request";

export async function Create_refrence_image_order(
  full_name,
  email,
  phone_number,
  adress,
  quantity,
  specification,
  img,
  organization,
) {
  return publicRequest("/api/reference-orders", {
    method: "POST",
    body: JSON.stringify({
      full_name,
      email,
      phone_number,
      adress,
      quantity,
      specification,
      img,
      organization,
    }),
  });
}

export async function get_reference_data() {
  const result = await adminRequest("/api/admin/reference-orders");
  return result.data;
}

export async function update_reference_status(id, status) {
  const result = await adminRequest(`/api/admin/reference-orders/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

  return result.data;
}
