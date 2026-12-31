export const WHATSAPP_NUMBER = "923048846972";

function line(label, value) {
  const text = String(value ?? "").trim();
  return text ? `${label}: ${text}` : null;
}

function optionalLines(entries) {
  return entries.map(([label, value]) => line(label, value)).filter(Boolean);
}

export function whatsappUrl(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

const WHATSAPP_WINDOW = "uti-order-whatsapp";

function openBlankWhatsAppWindow() {
  try {
    return window.open("about:blank", WHATSAPP_WINDOW);
  } catch {
    return null;
  }
}

function navigateWhatsAppWindow(popup, url) {
  if (!popup || popup.closed) return false;

  try {
    popup.location.href = url;
    popup.focus?.();
    return true;
  } catch {
    return false;
  }
}

function clickWhatsAppLink(url) {
  const link = document.createElement("a");
  link.href = url;
  link.target = WHATSAPP_WINDOW;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function reserveWhatsAppWindow() {
  if (typeof window === "undefined") return null;
  return openBlankWhatsAppWindow();
}

export function openWhatsApp(text, reservedWindow = null) {
  if (typeof window === "undefined") return false;

  const url = whatsappUrl(text);

  if (navigateWhatsAppWindow(reservedWindow, url)) {
    return true;
  }

  if (reservedWindow && !reservedWindow.closed) {
    try {
      reservedWindow.close();
    } catch {
      // Ignore close errors from a leftover blank popup.
    }
  }

  if (navigateWhatsAppWindow(openBlankWhatsAppWindow(), url)) {
    return true;
  }

  clickWhatsAppLink(url);
  return true;
}

export function buildCatalogOrderWhatsAppMessage({ customer, items, order }) {
  const lines = [
    "Hello Uniform Textile,",
    "",
    "A catalog order was submitted and saved.",
    line("Order", order?.order_code || (order?.order_id ? `#${order.order_id}` : "")),
    line("Name", customer?.Full_Name),
    line("Email", customer?.Email),
    line("Phone", customer?.Phone_number),
    ...optionalLines([
      ["Command / Legion", customer?.Command],
      ["Address", customer?.address],
      ["Delivery notes", customer?.DeliveryRequest],
    ]),
    "",
    "Items:",
  ].filter((item) => item !== null);

  (items || []).forEach((item) => {
    const quantity = Number(item.quantity) || 0;
    const unit = item.unit ? ` ${item.unit}` : "";
    lines.push(`- ${item.title} x ${quantity}${unit}`);
  });

  lines.push("", "Please confirm this order.");
  return lines.join("\n");
}

export function buildCustomOrderWhatsAppMessage({ customer, items, order }) {
  const lines = [
    "Hello Uniform Textile,",
    "",
    "A custom ribbon order was submitted and saved.",
    line("Order", order?.id ? `#${order.id}` : ""),
    line("Name", customer?.Full_Name),
    line("Email", customer?.Email),
    line("Phone", customer?.Phone_number),
    ...optionalLines([
      ["Command / Legion", customer?.Command],
      ["Address", customer?.address],
      ["Delivery notes", customer?.DeliveryRequest],
    ]),
    "",
    "Custom ribbons:",
  ].filter((item) => item !== null);

  (items || []).forEach((item) => {
    const quantity = Number(item.quantity) || 0;
    const details = [
      item.type_ribbon,
      item.width && item.ribbon_length
        ? `${item.width} / ${item.ribbon_length}`
        : null,
      item.country,
      `${quantity} qty`,
    ]
      .filter(Boolean)
      .join(" · ");
    lines.push(`- ${details}`);
  });

  lines.push("", "Please confirm this order.");
  return lines.join("\n");
}

export function buildReferenceOrderWhatsAppMessage({ customer, order }) {
  const lines = [
    "Hello Uniform Textile,",
    "",
    "A reference-image order was submitted and saved.",
    line("Order", order?.id ? `#${order.id}` : ""),
    line("Name", customer?.full_name),
    line("Email", customer?.email),
    line("Phone", customer?.phone_number),
    line("Organization / Legion", customer?.organization),
    line("Address", customer?.adress),
    line("Quantity", customer?.quantity),
    line("Specifications", customer?.specification),
    line("Reference image", customer?.img || order?.img),
    "",
    "Please confirm this order.",
  ].filter((item) => item !== null);

  return lines.join("\n");
}

export function buildInquiryWhatsAppMessage({ pathname, cart, customizedCart }) {
  const lines = [
    "Hello Uniform Textile,",
    "",
    "I would like to send these details:",
    `Page: ${pathname || "/"}`,
  ];

  if (cart.length > 0) {
    lines.push("", "Catalog quote:");
    cart.forEach((item) => {
      const quantity = Number(item.quantity) || 0;
      lines.push(`- ${item.title} x ${quantity}`);
    });
  }

  if (customizedCart.length > 0) {
    lines.push("", "Custom ribbons:");
    customizedCart.forEach((item) => {
      const quantity = Number(item.quantity) || 0;
      const details = [
        item.type_ribbon,
        item.width && item.ribbon_length
          ? `${item.width} / ${item.ribbon_length}`
          : null,
        item.country,
        `${quantity} qty`,
      ]
        .filter(Boolean)
        .join(" · ");
      lines.push(`- ${details}`);
    });
  }

  lines.push("", "Name:", "Email:", "Phone:", "Message:");
  return lines.join("\n");
}
