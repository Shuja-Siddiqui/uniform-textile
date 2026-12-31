import { supabase } from "../supabase";
import { adminRequest } from "../admin-request";

export async function createSubCategory(
  title,
  parentCategory,
  discription,
  id,
) {
  const result = await adminRequest("/api/admin/subcategories", {
    method: "POST",
    body: JSON.stringify({
      title,
      parentCategory,
      discription,
      categoryId: id,
    }),
  });

  return result.data;
}

export async function deleteSubCategory(id) {
  const result = await adminRequest(`/api/admin/subcategories/${id}`, {
    method: "DELETE",
  });

  return result.data;
}

export async function editSubCategory(id, title, discription, parentCategory) {
  const result = await adminRequest(`/api/admin/subcategories/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ title, discription, parentCategory }),
  });

  return result.data;
}

export async function getSubCategory() {
  const { data, error } = await supabase
    .from("subcategory")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    console.error("Fetch subcategory error:", error);
    throw error;
  }

  return data;
}
