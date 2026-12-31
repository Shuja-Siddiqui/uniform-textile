import { publicRequest } from "../public-request";
import { adminRequest } from "../admin-request";

export async function CreateOrder(order) {
  return publicRequest("/api/orders", {
    method: "POST",
    body: JSON.stringify(order),
  });
}

export async function getOrder() {
  const result = await adminRequest("/api/admin/orders");
  return result.data;
}

export async function updateOrderStatus(id, status) {
  const result = await adminRequest(`/api/admin/orders/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

  return result.data;
}
