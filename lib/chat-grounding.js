import { supabaseAdmin } from "./supabase-admin";

function stripHtml(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function asNumber(value) {
  const number = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(number) ? number : null;
}

function collectToolProducts(toolTrace, state) {
  const products = [...(state?.last_catalog || []), ...(state?.draft_products || [])];

  (toolTrace || []).forEach((entry) => {
    const result = entry?.result;
    if (Array.isArray(result?.products)) products.push(...result.products);
    if (result?.product) products.push(result.product);
    if (Array.isArray(result?.order?.products)) products.push(...result.order.products);
  });

  return products;
}

function mentionedOrderCodes(text) {
  return Array.from(
    new Set(String(text || "").match(/\bORD-[A-Z0-9-]+\b/gi) || []),
  );
}

function mentionedProductIds(text) {
  const ids = [];
  const pattern =
    /(?:product\s*id|id)\s*[:#]?\s*(\d{1,8})|\bproduct\s+(\d{1,8})\b/gi;
  let match = pattern.exec(text);

  while (match) {
    ids.push(Number(match[1] || match[2]));
    match = pattern.exec(text);
  }

  return Array.from(new Set(ids.filter((id) => Number.isFinite(id))));
}

function extractCurrencyPrices(text) {
  return Array.from(
    String(text || "").matchAll(/(?:\$|usd\s*)(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*usd/gi),
  )
    .map((match) => asNumber(match[1] || match[2]))
    .filter((value) => value != null);
}

function nearbyPrices(reply, title) {
  const html = String(reply || "");
  const rows = Array.from(html.matchAll(/<tr[\s\S]*?<\/tr>/gi)).map((match) =>
    stripHtml(match[0]),
  );
  const cards = Array.from(
    html.matchAll(/<div class="chat-product">[\s\S]*?<\/div>\s*<\/div>/gi),
  ).map((match) => stripHtml(match[0]));
  const titledRows = [...rows, ...cards].filter((row) =>
    row.toLowerCase().includes(String(title || "").toLowerCase()),
  );

  if (titledRows.length) {
    return titledRows.flatMap(extractCurrencyPrices);
  }

  const text = stripHtml(html);
  const index = text.toLowerCase().indexOf(String(title || "").toLowerCase());
  if (index < 0) return [];

  return extractCurrencyPrices(text.slice(index, index + title.length + 80));
}

async function loadProductsByIds(ids) {
  if (!ids.length) return [];

  const { data, error } = await supabaseAdmin
    .from("productcard")
    .select("id, title, price, price_eur, price_aud, unit, min_order")
    .in("id", ids);

  if (error) throw new Error(error.message);
  return data || [];
}

async function orderExists(orderCode) {
  const { data, error } = await supabaseAdmin
    .from("order_data")
    .select("order_code")
    .eq("order_code", orderCode)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return Boolean(data);
}

export async function findReplyConflicts({
  reply,
  state,
  toolTrace,
  submittedOrder,
}) {
  const text = stripHtml(reply);
  const conflicts = [];
  const toolProducts = collectToolProducts(toolTrace, state);
  const claimedPlaced =
    /\border (has been )?(successfully )?placed\b|\border confirmed\b/i.test(text);

  if (claimedPlaced && !submittedOrder && state?.confirmation_status !== "placed") {
    conflicts.push("The reply says an order was placed, but no order was saved.");
  }

  const orderCodes = mentionedOrderCodes(text);
  for (const orderCode of orderCodes) {
    const exists = await orderExists(orderCode);
    if (!exists) {
      conflicts.push(`Order code ${orderCode} is not in the database.`);
    }

    if (
      submittedOrder?.order?.order_code &&
      orderCode.toUpperCase() !==
        String(submittedOrder.order.order_code).toUpperCase()
    ) {
      conflicts.push("The reply used an order code that does not match the saved order.");
    }
  }

  if (
    submittedOrder?.order?.order_code &&
    !text.toUpperCase().includes(String(submittedOrder.order.order_code).toUpperCase())
  ) {
    conflicts.push("The reply omitted the saved order code.");
  }

  const productIds = mentionedProductIds(text);
  const dbProducts = await loadProductsByIds(productIds);
  productIds.forEach((id) => {
    if (!dbProducts.some((product) => Number(product.id) === Number(id))) {
      conflicts.push(`Product ID ${id} is not in the catalog.`);
    }
  });

  const titledProducts = [
    ...toolProducts,
    ...dbProducts.map((product) => ({
      id: product.id,
      title: product.title,
      price_usd: product.price,
      price_eur: product.price_eur,
      price_aud: product.price_aud,
    })),
  ];

  titledProducts.forEach((product) => {
    if (!product?.title) return;

    const prices = nearbyPrices(reply, product.title);
    if (!prices.length) return;

    const allowed = [product.price_usd, product.price, product.price_eur, product.price_aud]
      .map(asNumber)
      .filter((value) => value != null);

    if (!allowed.length) return;

    prices.forEach((price) => {
      if (!allowed.includes(price)) {
        conflicts.push(
          `${product.title} was shown with price ${price}, which does not match the catalog.`,
        );
      }
    });
  });

  return Array.from(new Set(conflicts));
}

export function buildGroundedFallback({ conflicts, state, submittedOrder }) {
  const lines = [
    "<p>I checked that reply against the catalog and order records and need to correct it.</p>",
  ];

  if (submittedOrder?.order?.order_code) {
    lines.push(
      `<p>Your order is saved. Order code: <strong>${submittedOrder.order.order_code}</strong>.</p>`,
    );
  } else if (state?.order_code) {
    lines.push(`<p>Saved order code: <strong>${state.order_code}</strong>.</p>`);
  }

  if (state?.draft_products?.length) {
    lines.push("<p>Current order items:</p><ul>");
    state.draft_products.forEach((product) => {
      lines.push(
        `<li>${product.title} (ID ${product.product_id}) x ${product.quantity}</li>`,
      );
    });
    lines.push("</ul>");
  }

  if (conflicts?.length) {
    lines.push("<p>Please ask again if you want the verified product or order details.</p>");
  }

  return lines.join("");
}

export async function groundChatReply({
  reply,
  state,
  toolTrace,
  submittedOrder,
  rewrite,
}) {
  const conflicts = await findReplyConflicts({
    reply,
    state,
    toolTrace,
    submittedOrder,
  });

  if (!conflicts.length) {
    return { reply, conflicts, rewritten: false };
  }

  if (typeof rewrite === "function") {
    const rewritten = await rewrite(conflicts);
    if (rewritten?.trim()) {
      const remaining = await findReplyConflicts({
        reply: rewritten,
        state,
        toolTrace,
        submittedOrder,
      });

      if (!remaining.length) {
        return { reply: rewritten, conflicts, rewritten: true };
      }
    }
  }

  return {
    reply: buildGroundedFallback({ conflicts, state, submittedOrder }),
    conflicts,
    rewritten: true,
  };
}
