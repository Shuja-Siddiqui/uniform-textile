import { supabase } from "../lib/supabase";
import { getSiteUrl } from "../lib/site";

export default async function sitemap() {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const routes = [
    { path: "", changeFrequency: "weekly", priority: 1 },
    { path: "/builders", changeFrequency: "monthly", priority: 0.8 },
    { path: "/builders/design", changeFrequency: "monthly", priority: 0.7 },
    { path: "/builders/upload", changeFrequency: "monthly", priority: 0.7 },
    { path: "/manufacturing", changeFrequency: "monthly", priority: 0.8 },
  ].map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  try {
    const { data, error } = await supabase.from("productcard").select("id");
    if (error) {
      throw error;
    }

    for (const product of data || []) {
      if (!product?.id) continue;
      routes.push({
        url: `${siteUrl}/product/${product.id}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  } catch (error) {
    console.error("Sitemap product lookup failed:", error);
  }

  return routes;
}
