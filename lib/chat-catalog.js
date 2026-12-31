import { supabaseAdmin } from "./supabase-admin";

const PRODUCT_FIELDS =
  "id, title, sku_id, category, subCategory, price, price_eur, price_aud, unit, min_order, lead_time, discription, striping, img";

function compactProduct(product) {
  return {
    id: product.id,
    title: product.title,
    sku_id: product.sku_id || null,
    category: product.category || null,
    subCategory: product.subCategory || null,
    price_usd: product.price ?? null,
    price_eur: product.price_eur ?? null,
    price_aud: product.price_aud ?? null,
    unit: product.unit || null,
    min_order: product.min_order || null,
    lead_time: product.lead_time || null,
    description: product.discription || null,
    features: product.striping || null,
    img: product.img || null,
  };
}

function asNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function matchesText(value, query) {
  return String(value ?? "")
    .toLowerCase()
    .includes(query);
}

export async function listCategories() {
  const [{ data: categories, error: categoryError }, { data: subcategories, error: subError }] =
    await Promise.all([
      supabaseAdmin.from("category_data").select("id, title, discription").order("title"),
      supabaseAdmin
        .from("subcategory")
        .select("id, title, parentcategory, category_id")
        .order("title"),
    ]);

  if (categoryError) throw new Error(categoryError.message);
  if (subError) throw new Error(subError.message);

  return {
    success: true,
    categories: (categories || []).map((category) => ({
      id: category.id,
      title: category.title,
      description: category.discription || null,
      subcategories: (subcategories || [])
        .filter(
          (item) =>
            Number(item.category_id) === Number(category.id) ||
            String(item.parentcategory ?? "").toLowerCase() ===
              String(category.title ?? "").toLowerCase(),
        )
        .map((item) => ({
          id: item.id,
          title: item.title,
        })),
    })),
  };
}

export async function searchProducts(args = {}) {
  const { data, error } = await supabaseAdmin
    .from("productcard")
    .select(PRODUCT_FIELDS)
    .order("id", { ascending: false });

  if (error) throw new Error(error.message);

  const query = String(args.query ?? args.search ?? "").trim().toLowerCase();
  const category = String(args.category ?? "").trim().toLowerCase();
  const subCategory = String(args.subCategory ?? args.subcategory ?? "")
    .trim()
    .toLowerCase();
  const unit = String(args.unit ?? "").trim().toLowerCase();
  const minPrice = asNumber(args.minPrice ?? args.min_price);
  const maxPrice = asNumber(args.maxPrice ?? args.max_price);
  const sort = String(args.sort ?? "").trim().toLowerCase();
  const limit = Math.min(20, Math.max(1, Number(args.limit) || 12));

  let products = (data || []).filter((product) => {
    const price = asNumber(product.price);

    if (category && String(product.category ?? "").toLowerCase() !== category) {
      return false;
    }

    if (
      subCategory &&
      String(product.subCategory ?? "").toLowerCase() !== subCategory
    ) {
      return false;
    }

    if (unit && String(product.unit ?? "").toLowerCase() !== unit) {
      return false;
    }

    if (minPrice != null && (price == null || price < minPrice)) {
      return false;
    }

    if (maxPrice != null && (price == null || price > maxPrice)) {
      return false;
    }

    if (!query) return true;

    return (
      matchesText(product.title, query) ||
      matchesText(product.sku_id, query) ||
      matchesText(product.category, query) ||
      matchesText(product.subCategory, query) ||
      matchesText(product.discription, query)
    );
  });

  if (sort === "price_asc") {
    products.sort((a, b) => (asNumber(a.price) ?? Infinity) - (asNumber(b.price) ?? Infinity));
  } else if (sort === "price_desc") {
    products.sort((a, b) => (asNumber(b.price) ?? -Infinity) - (asNumber(a.price) ?? -Infinity));
  }

  const total = products.length;
  products = products.slice(0, limit).map(compactProduct);

  return {
    success: true,
    count: products.length,
    total,
    filters: {
      query: query || null,
      category: args.category || null,
      subCategory: args.subCategory || args.subcategory || null,
      minPrice,
      maxPrice,
      unit: args.unit || null,
      sort: sort || null,
    },
    products,
  };
}

export async function getProductById(productId) {
  const id = Number(productId);

  if (!Number.isFinite(id)) {
    throw new Error("A valid product ID is required.");
  }

  const { data, error } = await supabaseAdmin
    .from("productcard")
    .select(PRODUCT_FIELDS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (!data) {
    return {
      success: false,
      message: "No product found with this ID.",
    };
  }

  return {
    success: true,
    product: compactProduct(data),
  };
}

export async function listCatalogProductsForChat() {
  const { data, error } = await supabaseAdmin
    .from("productcard")
    .select("id, title, price, unit, min_order, category, img")
    .order("id", { ascending: false });

  if (error) throw new Error(error.message);

  return (data || []).map((product) => ({
    id: product.id,
    title: product.title,
    price_usd: product.price ?? null,
    unit: product.unit || null,
    min_order: product.min_order || null,
    category: product.category || null,
    img: product.img || null,
  }));
}

function catalogId(value) {
  if (value == null || String(value).trim() === "") return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function productNameQuery(product) {
  const named = String(
    product.title ?? product.name ?? product.product_name ?? "",
  ).trim();
  if (named) return named;

  const rawId = product.product_id ?? product.id;
  if (rawId != null && catalogId(rawId) == null) {
    return String(rawId).trim();
  }

  return "";
}

function matchCatalogByName(catalog, name) {
  const query = String(name || "").trim().toLowerCase();
  if (!query) return [];

  const exact = catalog.filter(
    (item) => String(item.title ?? "").trim().toLowerCase() === query,
  );
  if (exact.length) return exact;

  return catalog.filter((item) =>
    String(item.title ?? "")
      .trim()
      .toLowerCase()
      .includes(query),
  );
}

export async function resolveOrderProducts(products) {
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error("At least one product is required.");
  }

  const { data, error } = await supabaseAdmin
    .from("productcard")
    .select("id, title, unit, min_order, price");

  if (error) throw new Error(error.message);

  const catalog = data || [];

  return products.map((product) => {
    const quantity = Number(product.quantity);
    const requestedId = catalogId(product.product_id ?? product.id);
    const requestedName = productNameQuery(product);
    let catalogProduct = requestedId
      ? catalog.find((item) => Number(item.id) === requestedId)
      : null;

    if (!catalogProduct && requestedName) {
      const matches = matchCatalogByName(catalog, requestedName);

      if (matches.length > 1) {
        throw new Error(
          `Several products match "${requestedName}". Please use the product ID: ${matches
            .map((item) => `${item.title} (ID ${item.id})`)
            .join(", ")}.`,
        );
      }

      catalogProduct = matches[0] || null;
    }

    if (!catalogProduct) {
      const label = requestedId || requestedName || "unknown";
      throw new Error(`Product ${label} was not found in the catalog.`);
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new Error("Each product quantity must be greater than 0.");
    }

    const minimum = asNumber(catalogProduct.min_order);
    if (minimum != null && quantity < minimum) {
      throw new Error(
        `${catalogProduct.title} has a minimum order of ${catalogProduct.min_order}${
          catalogProduct.unit ? ` ${catalogProduct.unit}` : ""
        }.`,
      );
    }

    return {
      id: catalogProduct.id,
      title: catalogProduct.title,
      quantity,
      unit: catalogProduct.unit || null,
      price: catalogProduct.price ?? null,
    };
  });
}
