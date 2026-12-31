import { supabase } from "../supabase";
import { adminRequest } from "../admin-request";

export async function createCategory(title, discription) {
  const result = await adminRequest("/api/admin/categories", {
    method: "POST",
    body: JSON.stringify({ title, discription }),
  });

  return result.data;
}

export async function deleteCategory(id) {
  const result = await adminRequest(`/api/admin/categories/${id}`, {
    method: "DELETE",
  });

  return result.data;
}

export async function editCategory(id, title, discription) {
  const result = await adminRequest(`/api/admin/categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ title, discription }),
  });

  return result.data;
}

// get category
export async function getCategory() {
  const { data, error } = await supabase
    .from("category_data")
    .select("*")
    .order("title", { ascending: true });

  if (error) {
    console.error("Supabase insert error:", error.message);
    return null;
  }
  return data;
}
