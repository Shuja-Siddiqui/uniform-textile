import { listCatalogProductsForChat } from "./chat-catalog";
import { isAllowedChatImageUrl } from "./chat-image-url";

export { isAllowedChatImageUrl };

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHtml(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripChatTables(html) {
  return String(html || "")
    .replace(/<table[\s\S]*?<\/table>/gi, "")
    .replace(/<\/?(?:thead|tbody|tr|th|td)[^>]*>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function uniqueProducts(products) {
  const byId = new Map();

  (products || []).forEach((product) => {
    if (!product?.id || !product?.title) return;
    byId.set(String(product.id), product);
  });

  return Array.from(byId.values());
}

export function collectTurnCatalogProducts(toolTrace) {
  const products = [];

  (toolTrace || []).forEach((entry) => {
    if (entry?.name === "CreateOrder" || entry?.name === "getOrderByCode") return;
    const result = entry?.result;
    if (Array.isArray(result?.products)) products.push(...result.products);
    if (result?.product) products.push(result.product);
  });

  return uniqueProducts(products);
}

function hydrateProducts(products, catalog) {
  const byId = new Map((catalog || []).map((item) => [String(item.id), item]));

  return uniqueProducts(products).map((product) => {
    const catalogProduct = byId.get(String(product.id)) || {};
    return {
      id: product.id,
      title: product.title || catalogProduct.title,
      price_usd: product.price_usd ?? product.price ?? catalogProduct.price_usd ?? null,
      unit: product.unit || catalogProduct.unit || null,
      min_order: product.min_order || catalogProduct.min_order || null,
      category: product.category || catalogProduct.category || null,
      img: product.img || catalogProduct.img || null,
    };
  });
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

export function productsMentionedInReply(reply, catalog) {
  const text = stripHtml(reply).toLowerCase();
  const ids = new Set(mentionedProductIds(text).map(String));

  return (catalog || []).filter((product) => {
    if (ids.has(String(product.id))) return true;
    const title = String(product.title || "").trim().toLowerCase();
    return title.length > 2 && text.includes(title);
  });
}

function formatPrice(product) {
  if (product.price_usd == null || product.price_usd === "") return null;
  const unit = product.unit ? ` / ${product.unit}` : "";
  return `${product.price_usd} USD${unit}`;
}

export function buildProductCardsHtml(products) {
  const cards = uniqueProducts(products)
    .slice(0, 12)
    .map((product) => {
      const image = isAllowedChatImageUrl(product.img)
        ? `<img src="${escapeHtml(product.img)}" alt="${escapeHtml(product.title)}" width="56" height="56" />`
        : `<span class="chat-product-fallback"></span>`;
      const meta = [
        formatPrice(product),
        product.category,
        product.min_order ? `Min. ${product.min_order}` : null,
        `ID ${product.id}`,
      ]
        .filter(Boolean)
        .map((item) => `<span>${escapeHtml(item)}</span>`)
        .join("");

      return `<div class="chat-product">${image}<div class="chat-product-body"><strong>${escapeHtml(
        product.title,
      )}</strong>${meta}</div></div>`;
    })
    .join("");

  if (!cards) return "";
  return `<div class="chat-products">${cards}</div>`;
}

function mentionsCatalogProduct(text, products) {
  const value = String(text || "").toLowerCase();
  return (products || []).some((product) => {
    const title = String(product.title || "").trim().toLowerCase();
    return title.length > 2 && value.includes(title);
  });
}

export function stripDuplicateProductCopy(html, products) {
  if (!products?.length) return String(html || "");

  return String(html || "")
    .replace(/<(ul|ol)>[\s\S]*?<\/\1>/gi, (block) =>
      mentionsCatalogProduct(stripHtml(block), products) ? "" : block,
    )
    .replace(/<p>[\s\S]*?<\/p>/gi, (block) => {
      const text = stripHtml(block);
      if (!mentionsCatalogProduct(text, products)) return block;
      if (/\?/.test(text) && !/\d+\s*usd/i.test(text)) return block;
      return "";
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function applyCatalogCards(reply, products) {
  const cleaned = stripDuplicateProductCopy(
    stripChatTables(reply).replace(
      /<div class="chat-products">[\s\S]*$/i,
      "",
    ),
    products,
  );
  const cards = buildProductCardsHtml(products);
  return cards ? `${cleaned}${cards}` : cleaned;
}

export async function formatChatReplyWithProductCards(reply, toolTrace) {
  const turnProducts = collectTurnCatalogProducts(toolTrace);
  if (!turnProducts.length) {
    return stripChatTables(reply);
  }

  const catalog = await listCatalogProductsForChat();
  return applyCatalogCards(reply, hydrateProducts(turnProducts, catalog));
}

export async function presentChatHistoryMessages(messages) {
  const visible = (messages || []).filter(
    (item) => item.role === "user" || item.role === "model",
  );
  const needsUpgrade = visible.some((item) => {
    if (item.role !== "model") return false;
    const content = item.content || "";
    return /<table[\s\S]*?<\/table>/i.test(content) || content.includes("chat-products");
  });

  if (!needsUpgrade) return visible;

  const catalog = await listCatalogProductsForChat();

  return visible.map((item) => {
    if (item.role !== "model") return item;

    const content = item.content || "";
    const hasTable = /<table[\s\S]*?<\/table>/i.test(content);
    const hasCards = content.includes("chat-products");
    if (!hasTable && !hasCards) return item;

    const mentioned = productsMentionedInReply(content, catalog);
    return {
      ...item,
      content: applyCatalogCards(content, mentioned),
    };
  });
}
