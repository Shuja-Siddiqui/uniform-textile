import { supabase } from "../supabase";
import { adminRequest } from "../admin-request";

export async function createProduct(
  title,
  skuCode,
  category,
  subCategory,
  unit,
  priceUSD,
  priceEUR,
  priceAUD,
  wholesaleMin,
  leadTime,
  description,
  feature,
  imageUrl,
) {
  const result = await adminRequest("/api/admin/products", {
    method: "POST",
    body: JSON.stringify({
      title,
      skuCode,
      category,
      subCategory,
      unit,
      priceUSD,
      priceEUR,
      priceAUD,
      wholesaleMin,
      leadTime,
      description,
      feature,
      imageUrl,
    }),
  });

  return result.data;
}

export async function getProducts(args = {}, paginationProduct) {
  const {
    category = null,
    page = paginationProduct,
    pageSize = 10,
  } = args && typeof args === "object" ? args : {};

  // Validate pagination
  const currentPage = Math.max(1, Number(page) || 1);
  const limit = Math.min(50, Math.max(1, Number(pageSize) || 5));

  // Calculate pagination range
  const from = (currentPage - 1) * limit;
  const to = from + limit - 1;

  // Build Supabase query
  let query = supabase.from("productcard").select("*", { count: "exact" });

  if (category && typeof category === "string" && category.trim()) {
    query = query.ilike("category", `%${category.trim()}%`);
  }

  const { data, count, error } = await query
    .order("id", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("GetProducts Error:", error.message);
    throw new Error(error.message);
  }

  // Return products and pagination information
  return {
    success: true,
    products: data || [],
    totalProducts: count || 0,
    currentPage,
    pageSize: limit,
    totalPages: Math.ceil((count || 0) / limit),
  };
}

export async function editProduct(
  id,
  title,
  skuCode,
  category,
  subCategory,
  unit,
  priceUSD,
  wholesaleMin,
  leadTime,
  description,
  feature,
  imageUrl,
  priceEUR,
  priceAUD,
) {
  const result = await adminRequest(`/api/admin/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      title,
      skuCode,
      category,
      subCategory,
      unit,
      priceUSD,
      wholesaleMin,
      leadTime,
      description,
      feature,
      imageUrl,
      priceEUR,
      priceAUD,
    }),
  });

  return result.data;
}

export async function deleteProduct(id) {
  const result = await adminRequest(`/api/admin/products/${id}`, {
    method: "DELETE",
  });

  return result.data;
}

export async function allProductData() {
  const { data, error } = await supabase
    .from("productcard")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    console.error("Fetch products error:", error);
    throw error;
  }

  return data;
}
