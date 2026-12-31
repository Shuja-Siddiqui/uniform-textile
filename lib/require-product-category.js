export async function resolveProductCategory(supabaseAdmin, category) {
  const title = String(category ?? "").trim();

  if (!title) {
    return { error: "A category is required." };
  }

  const { data, error } = await supabaseAdmin
    .from("category_data")
    .select("id, title")
    .eq("title", title)
    .maybeSingle();

  if (error || !data) {
    return { error: "Select a category created in the admin dashboard." };
  }

  return { title: data.title };
}
