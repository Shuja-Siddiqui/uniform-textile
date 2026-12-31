import { optionalText, requireEmail, requireText } from "../request-fields";
import { supabaseAdmin } from "../supabase-admin";

function createOrderCode() {
  const uuid = globalThis.crypto?.randomUUID?.();
  if (uuid) {
    return `ORD-${uuid.toUpperCase()}`;
  }

  return `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

function normalizeProducts(products) {
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error("At least one product is required.");
  }

  return products.map((product) => {
    const quantity = Number(product.quantity);

    if (
      product.id == null ||
      !product.title?.trim() ||
      !Number.isFinite(quantity) ||
      quantity <= 0
    ) {
      throw new Error("Invalid product ID, title or quantity.");
    }

    return {
      id: product.id,
      title: product.title.trim(),
      quantity,
    };
  });
}

export async function createCatalogOrder({
  Full_Name,
  Email,
  Phone_number,
  Command,
  address,
  DeliveryRequest,
  products,
}) {
  const customer = {
    Full_Name: requireText(Full_Name, "Full name"),
    Email: requireEmail(Email),
    Phone_number: requireText(Phone_number, "Phone number"),
    Command: optionalText(Command),
    address: optionalText(address),
    DeliveryRequest: optionalText(DeliveryRequest),
  };
  const normalizedProducts = normalizeProducts(products);
  const orderCode = createOrderCode();

  const { data: order, error: orderError } = await supabaseAdmin
    .from("order_data")
    .insert({
      Full_Name: customer.Full_Name,
      Email: customer.Email,
      Phone_number: customer.Phone_number,
      Command: customer.Command,
      address: customer.address,
      Delivery_request: customer.DeliveryRequest,
      order_code: orderCode,
      status: "pending review",
    })
    .select()
    .single();

  if (orderError) throw orderError;

  const orderItems = normalizedProducts.map((product) => ({
    order_id: order.id,
    product_id: product.id,
    title: product.title,
    quantity: product.quantity,
  }));

  const { data: items, error: itemsError } = await supabaseAdmin
    .from("order_items")
    .insert(orderItems)
    .select();

  if (itemsError) {
    await supabaseAdmin.from("order_data").delete().eq("id", order.id);
    throw itemsError;
  }

  return {
    success: true,
    order_id: order.id,
    order_code: order.order_code,
    customer: order.Full_Name,
    products: items,
  };
}
