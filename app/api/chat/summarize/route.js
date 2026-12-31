import { isConversationId, summarizeConversation } from "../../../../lib/chat-memory";

export const maxDuration = 60;

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Request body must be valid JSON." },
        { status: 400 },
      );
    }

    const conversationId = body?.conversationId;

    if (!conversationId) {
      return Response.json(
        { error: "Conversation ID is required." },
        { status: 400 },
      );
    }

    if (!isConversationId(conversationId)) {
      return Response.json(
        { error: "Conversation ID is invalid." },
        { status: 400 },
      );
    }

    const result = await summarizeConversation(conversationId, {
      force: body?.force === true,
    });
    return Response.json(result);
  } catch (error) {
    console.error("Chat summarize error:", error);

    const message = error.message || "Chat summary failed.";
    const status = message === "Conversation not found." ? 400 : 500;

    return Response.json({ error: message }, { status });
  }
}
