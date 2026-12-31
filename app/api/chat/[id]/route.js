import { supabaseAdmin as supabase } from "../../../../lib/supabase-admin";
import { isConversationId } from "../../../../lib/chat-memory";
import { presentChatHistoryMessages } from "../../../../lib/chat-product-cards";

export const maxDuration = 60;

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return Response.json(
        { error: "Conversation ID is required." },
        { status: 400 },
      );
    }

    if (!isConversationId(id)) {
      return Response.json(
        { error: "Conversation ID is invalid." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("chat_messages")
      .select("id, role, content, created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });

    if (error) {
      throw error;
    }

    return Response.json({
      messages: await presentChatHistoryMessages(data),
    });
  } catch (error) {
    console.error("History API error:", error);

    return Response.json({ error: error.message }, { status: 500 });
  }
}
