function allowedImageHost() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "").hostname;
  } catch {
    return "";
  }
}

export function isAllowedChatImageUrl(value) {
  try {
    const url = new URL(String(value || ""));
    const host = allowedImageHost();
    return (
      Boolean(host) &&
      url.protocol === "https:" &&
      url.hostname === host &&
      url.pathname.startsWith("/storage/v1/object/public/")
    );
  } catch {
    return false;
  }
}
