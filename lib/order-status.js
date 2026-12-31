export const ORDER_STATUSES = [
  "pending review",
  "design approved",
  "production quote sent",
  "payment confirmed",
  "active manufacturing",
  "dispatched",
  "completed",
  "cancelled",
];

export function isAllowedOrderStatus(status) {
  return ORDER_STATUSES.includes(status);
}
