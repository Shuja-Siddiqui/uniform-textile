import { createCatalogOrder } from "../../../lib/server/orders";

export async function POST(request) {
  try {
    const body = await request.json();
    const result = await createCatalogOrder(body);
    return Response.json(result);
  } catch (error) {
    console.error("Create order error:", error);
    return Response.json(
      { success: false, message: error.message || "Order creation failed." },
      { status: 400 },
    );
  }
}
