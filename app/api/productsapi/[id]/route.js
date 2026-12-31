import { supabase } from "../../../../lib/supabase";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return Response.json({ error: "Invalid product ID" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("productcard")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      console.error("Supabase error:", error?.message);

      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    return Response.json(data);
  } catch (error) {
    console.error("API error:", error);

    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
