import { supabaseAdmin } from "./supabase-admin";

async function getConversationMessages(conversationId) {
  const { data, error } = await supabaseAdmin
    .from("chat_messages")
    .select("id, role, content, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`History fetching failed: ${error.message}`);
  }

  return data || [];
}

const STATE_ROLE = "state";

export function emptyChatState() {
  return {
    customer: {
      name: null,
      email: null,
      phone_number: null,
      command: null,
      address: null,
      delivery_request: null,
    },
    draft_products: [],
    last_catalog: [],
    confirmation_status: "none",
    order_code: null,
    last_order: null,
  };
}

function latestStateRow(messages) {
  const rows = (messages || []).filter((item) => item.role === STATE_ROLE);
  return rows.length ? rows[rows.length - 1] : null;
}

export function parseChatState(raw) {
  if (!raw) return emptyChatState();

  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return {
      ...emptyChatState(),
      ...parsed,
      customer: {
        ...emptyChatState().customer,
        ...(parsed.customer || {}),
      },
      draft_products: Array.isArray(parsed.draft_products)
        ? parsed.draft_products
        : [],
      last_catalog: Array.isArray(parsed.last_catalog) ? parsed.last_catalog : [],
    };
  } catch {
    return emptyChatState();
  }
}

export async function loadChatState(conversationId) {
  const messages = await getConversationMessages(conversationId);
  return parseChatState(latestStateRow(messages)?.content);
}

export async function saveChatState(conversationId, state) {
  const messages = await getConversationMessages(conversationId);
  const existing = latestStateRow(messages);
  const content = JSON.stringify(state);

  if (existing?.id) {
    const { error } = await supabaseAdmin
      .from("chat_messages")
      .update({ content })
      .eq("id", existing.id);

    if (error) {
      throw new Error(`Conversation state update failed: ${error.message}`);
    }

    return;
  }

  const { error } = await supabaseAdmin.from("chat_messages").insert({
    conversation_id: conversationId,
    role: STATE_ROLE,
    content,
  });

  if (error) {
    throw new Error(`Conversation state saving failed: ${error.message}`);
  }
}

function compactCatalogProduct(product) {
  if (!product?.id) return null;

  return {
    id: product.id,
    title: product.title || null,
    price_usd: product.price_usd ?? product.price ?? null,
    price_eur: product.price_eur ?? null,
    price_aud: product.price_aud ?? null,
    unit: product.unit || null,
    min_order: product.min_order || null,
    category: product.category || null,
    img: product.img || null,
  };
}

function mergeCatalog(existing, products) {
  const byId = new Map(
    (existing || []).map((product) => [String(product.id), product]),
  );

  (products || []).forEach((product) => {
    const compact = compactCatalogProduct(product);
    if (compact) byId.set(String(compact.id), compact);
  });

  return Array.from(byId.values()).slice(-20);
}

function extractEmail(text) {
  const match = String(text || "").match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0] : null;
}

function extractPhone(text) {
  const match = String(text || "").match(/(?:\+?\d[\d\s-]{7,}\d)/);
  return match ? match[0].replace(/\s+/g, " ").trim() : null;
}

function extractName(text) {
  const match = String(text || "").match(
    /(?:my name is|name\s*[:\-]?)\s*([A-Za-z][A-Za-z .'-]{1,60}?)(?=\s*(?:,|email|phone|$))/i,
  );
  return match ? match[1].trim() : null;
}

function looksLikeConfirmation(text) {
  return /\b(yes|confirm|confirmed|place (the |this )?order|go ahead|proceed)\b/i.test(
    String(text || ""),
  );
}

export function applyUserMessageToState(state, message) {
  const next = parseChatState(state);
  const email = extractEmail(message);
  const phone = extractPhone(message);
  const name = extractName(message);

  if (name) next.customer.name = name;
  if (email) next.customer.email = email;
  if (phone) next.customer.phone_number = phone;

  if (
    next.confirmation_status === "awaiting_confirmation" &&
    looksLikeConfirmation(message)
  ) {
    next.confirmation_status = "customer_confirmed";
  }

  return next;
}

export function applyToolResultToState(state, toolName, args, result) {
  const next = parseChatState(state);

  if (!result || result.success === false) {
    return next;
  }

  if (toolName === "searchProducts" || toolName === "allProductData") {
    next.last_catalog = mergeCatalog(next.last_catalog, result.products);
  }

  if (toolName === "getProductById" && result.product) {
    next.last_catalog = mergeCatalog(next.last_catalog, [result.product]);
  }

  if (toolName === "CreateOrder" && result.order) {
    next.customer = {
      name: result.customer?.Full_Name || args?.name || next.customer.name,
      email: result.customer?.Email || args?.email || next.customer.email,
      phone_number:
        result.customer?.Phone_number ||
        args?.phone_number ||
        next.customer.phone_number,
      command: result.customer?.Command || args?.Command || next.customer.command,
      address: result.customer?.address || args?.address || next.customer.address,
      delivery_request:
        result.customer?.DeliveryRequest ||
        args?.DeliveryRequest ||
        next.customer.delivery_request,
    };
    next.draft_products = (result.products || []).map((product) => ({
      product_id: product.id,
      title: product.title,
      quantity: product.quantity,
      unit: product.unit || null,
      price_usd: product.price ?? null,
    }));
    next.confirmation_status = "placed";
    next.order_code = result.order.order_code || next.order_code;
    next.last_order = {
      order_code: result.order.order_code,
      order_id: result.order.order_id,
      products: next.draft_products,
    };
  }

  if (toolName === "getOrderByCode" && result.order) {
    next.order_code = result.order.order_code || next.order_code;
    next.last_order = result.order;
  }

  return next;
}

export function applyReplyHintsToState(state, reply) {
  const next = parseChatState(state);
  const text = String(reply || "");

  if (
    next.confirmation_status !== "placed" &&
    /confirm/i.test(text) &&
    /(order summary|please confirm|quantity)/i.test(text)
  ) {
    next.confirmation_status = "awaiting_confirmation";
  }

  return next;
}

export function formatChatStateForModel(state) {
  return `Verified conversation state. Prefer this over memory or the summary when facts conflict:\n${JSON.stringify(
    parseChatState(state),
    null,
    2,
  )}`;
}
