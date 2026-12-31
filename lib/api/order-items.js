import { adminRequest } from "../admin-request";

export async function getOrderItem() {
  const result = await adminRequest("/api/admin/order-items");
  return result.data;
}
