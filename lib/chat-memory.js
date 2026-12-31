import { GoogleGenAI } from "@google/genai";
import { supabaseAdmin } from "./supabase-admin";
import { formatChatStateForModel, loadChatState } from "./chat-state";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = "gemini-3.1-flash-lite";
const SUMMARY_ROLE = "summary";
export const CHAT_SUMMARY_MESSAGE_LIMIT = 12;
export const CHAT_SUMMARY_CHAR_LIMIT = 8000;
export const CHAT_RECENT_MESSAGE_LIMIT = 6;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isConversationId(value) {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export async function getConversationMessages(conversationId) {
  const { data, error } = await supabaseAdmin
    .from("chat_messages")
    .select("id, role, content, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`History fetching failed: ${error.message}`);
  }

  return data || [];
}

export function visibleChatMessages(messages) {
  return (messages || []).filter(
    (item) => item.role === "user" || item.role === "model",
  );
}

function latestSummary(messages) {
  const summaries = (messages || []).filter((item) => item.role === SUMMARY_ROLE);
  return summaries.length ? summaries[summaries.length - 1] : null;
}

function conversationSize(messages) {
  return visibleChatMessages(messages).reduce(
    (total, item) => total + String(item.content || "").length,
    0,
  );
}

export function shouldSummarizeConversation(messages) {
  const visible = visibleChatMessages(messages);
  return (
    visible.length > CHAT_SUMMARY_MESSAGE_LIMIT ||
    conversationSize(messages) > CHAT_SUMMARY_CHAR_LIMIT
  );
}

function transcriptFromMessages(messages, previousSummary) {
  const lines = [];

  if (previousSummary) {
    lines.push(`Previous summary:\n${previousSummary}`);
  }

  visibleChatMessages(messages).forEach((item) => {
    const speaker = item.role === "user" ? "Customer" : "Assistant";
    lines.push(`${speaker}: ${item.content}`);
  });

  const stateRow = (messages || []).filter((item) => item.role === "state").pop();
  if (stateRow?.content) {
    lines.push(`Verified conversation state:\n${stateRow.content}`);
  }

  return lines.join("\n\n");
}

async function saveSummary(conversationId, summary, existingId) {
  if (existingId) {
    const { error } = await supabaseAdmin
      .from("chat_messages")
      .update({ content: summary })
      .eq("id", existingId);

    if (error) {
      throw new Error(`Summary update failed: ${error.message}`);
    }

    return;
  }

  const { error } = await supabaseAdmin.from("chat_messages").insert({
    conversation_id: conversationId,
    role: SUMMARY_ROLE,
    content: summary,
  });

  if (error) {
    throw new Error(`Summary saving failed: ${error.message}`);
  }
}

export async function summarizeConversation(conversationId, { force = false } = {}) {
  if (!isConversationId(conversationId)) {
    throw new Error("Conversation ID is invalid.");
  }

  const { data: conversation, error } = await supabaseAdmin
    .from("conversations")
    .select("id")
    .eq("id", conversationId)
    .maybeSingle();

  if (error || !conversation) {
    throw new Error("Conversation not found.");
  }

  const messages = await getConversationMessages(conversationId);
  const visible = visibleChatMessages(messages);
  const existing = latestSummary(messages);

  if (visible.length === 0) {
    return {
      success: true,
      conversationId,
      summarized: false,
      summary: "",
      messageCount: 0,
    };
  }

  if (!force && !shouldSummarizeConversation(messages)) {
    return {
      success: true,
      conversationId,
      summarized: false,
      summary: existing?.content || "",
      messageCount: visible.length,
    };
  }

  const transcript = transcriptFromMessages(messages, existing?.content);

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Summarize this Uniform Textile sales chat so another assistant can continue it with fewer tokens.

Keep every fact needed to continue: customer name, email, phone, optional address or notes, products, product IDs, quantities, prices discussed, filters used, pending questions, confirmation status, and any order code.
Drop greetings, HTML tags, and repeated catalog dumps.
Write compact plain text, not Markdown or HTML.

${transcript}`,
          },
        ],
      },
    ],
  });

  const summary = String(response.text || "").trim();

  if (!summary) {
    throw new Error("Chat summary was empty.");
  }

  await saveSummary(conversationId, summary, existing?.id);

  return {
    success: true,
    conversationId,
    summarized: true,
    summary,
    messageCount: visible.length,
  };
}

export async function buildModelHistory(conversationId) {
  let messages = await getConversationMessages(conversationId);

  if (shouldSummarizeConversation(messages)) {
    await summarizeConversation(conversationId, { force: true });
    messages = await getConversationMessages(conversationId);
  }

  const summary = latestSummary(messages);
  const visible = visibleChatMessages(messages);
  const recent = summary
    ? visible.slice(-CHAT_RECENT_MESSAGE_LIMIT)
    : visible;

  const history = [];
  const state = await loadChatState(conversationId);

  history.push({
    role: "user",
    parts: [{ text: formatChatStateForModel(state) }],
  });
  history.push({
    role: "model",
    parts: [{ text: "I will use the verified conversation state and tool results." }],
  });

  if (summary?.content) {
    history.push({
      role: "user",
      parts: [
        {
          text: `Conversation summary for context. Continue from this and the recent messages:\n${summary.content}`,
        },
      ],
    });
    history.push({
      role: "model",
      parts: [{ text: "I have the earlier conversation summary and will continue from it." }],
    });
  }

  recent.forEach((item) => {
    history.push({
      role: item.role,
      parts: [{ text: item.content }],
    });
  });

  return history;
}
