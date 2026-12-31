function parseMm(value, fallback) {
  const amount = parseFloat(String(value ?? ""));
  return Number.isFinite(amount) && amount > 0 ? amount : fallback;
}

function sanitizeColor(color) {
  const text = String(color || "").trim();
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(text)
    ? text
    : "#111111";
}

function stripeShare(stripe, ribbonWidthMm) {
  const raw = String(stripe?.width ?? "");
  const amount = parseFloat(raw);
  if (!Number.isFinite(amount) || amount <= 0) return 0;

  if (/mm/i.test(raw) && ribbonWidthMm > 0) {
    return (amount / ribbonWidthMm) * 100;
  }

  return amount;
}

export function buildRibbonSvg(ribbon) {
  const widthMm = parseMm(ribbon?.width, 32);
  const lengthMm = parseMm(ribbon?.ribbon_length ?? ribbon?.length, 100);
  const pattern = String(ribbon?.pattern || "vertical").toLowerCase();
  const horizontal = pattern === "horizontal";
  const stripes = Array.isArray(ribbon?.stripes) ? ribbon.stripes : [];
  const viewWidth = widthMm;
  const viewHeight = lengthMm;

  let offset = 0;
  const rectangles = stripes
    .map((stripe) => {
      const share = Math.max(0, stripeShare(stripe, widthMm));
      const size = horizontal
        ? (share / 100) * viewHeight
        : (share / 100) * viewWidth;
      const color = sanitizeColor(stripe?.color);
      const rect = horizontal
        ? `<rect x="0" y="${offset}" width="${viewWidth}" height="${size}" fill="${color}" />`
        : `<rect x="${offset}" y="0" width="${size}" height="${viewHeight}" fill="${color}" />`;
      offset += size;
      return rect;
    })
    .join("\n  ");

  const diagonalOverlay =
    pattern === "diagonal"
      ? `
  <defs>
    <pattern id="ribbon-diagonal" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="7" height="7" fill="transparent" />
      <rect x="5" width="2" height="7" fill="rgba(0,0,0,0.12)" />
    </pattern>
  </defs>
  <rect x="0" y="0" width="${viewWidth}" height="${viewHeight}" fill="url(#ribbon-diagonal)" />`
      : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${lengthMm}mm" viewBox="0 0 ${viewWidth} ${viewHeight}" role="img" aria-label="Custom ribbon preview">
  ${rectangles}${diagonalOverlay}
</svg>
`;
}
