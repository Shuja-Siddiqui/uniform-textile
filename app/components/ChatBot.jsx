
"use client";

import {
  SendHorizontal,
  Bot,
  Sparkles,
  Plus,
} from "lucide-react";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import HtmlMessage from "@/app/components/HtmlMessage";
import {
  buildCatalogOrderWhatsAppMessage,
  openWhatsApp,
  reserveWhatsAppWindow,
} from "../../lib/whatsapp";
function Chatbot() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [pendingWhatsAppOrder, setPendingWhatsAppOrder] = useState(null);

  const endRef = useRef(null);
  const inputRef = useRef(null);

  // 1. Restore conversation after refresh
  useEffect(() => {
    const savedId = localStorage.getItem("chatConversationId");

    if (!savedId) {
      inputRef.current?.focus();
      return;
    }

    async function loadHistory() {
      try {
        const response = await fetch(
          `/api/chat/${encodeURIComponent(savedId)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "History loading failed.");
        }

        setConversationId(savedId);

        setMessages(
          data.messages.map((item) => ({
            sender: item.role === "user" ? "user" : "bot",
            content: item.content,
          }))
        );

      } catch (error) {
        console.error("History error:", error);
        localStorage.removeItem("chatConversationId");
      }
    }

    loadHistory();
  }, []);

  // 2. Auto scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading, pendingWhatsAppOrder]);

  // 3. Send message
  async function handleInput() {
    const currentMessage = message.trim();

    if (!currentMessage || loading) return;

    setMessage("");

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        content: currentMessage,
      },
    ]);

    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          message: currentMessage,
          conversationId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Chat request failed."
        );
      }

      // Save conversation ID
      setConversationId(data.conversationId);

      localStorage.setItem(
        "chatConversationId",
        data.conversationId
      );

      // Display Gemini response
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          content: data.reply,
        },
      ]);

      if (data.submittedOrder) {
        setPendingWhatsAppOrder(data.submittedOrder);
      }

    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          content: error.message || "Something went wrong.",
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  // 4. Start a new conversation
  function newConversation() {
    if (loading) return;

    localStorage.removeItem("chatConversationId");

    setConversationId(null);
    setMessages([]);
    setMessage("");
    setPendingWhatsAppOrder(null);

    inputRef.current?.focus();
  }

  return (
    <div className="flex h-[min(520px,78svh)] w-full max-w-full flex-col overflow-hidden border border-border bg-card text-card-foreground shadow-2xl">

      {/* Header */}
      <div className="relative shrink-0 overflow-hidden border-b border-border bg-primary px-4 py-4 text-primary-foreground">

        <motion.div
          className="pointer-events-none absolute -right-6 -top-6 size-28 rounded-full bg-white/10"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="relative flex items-center justify-between gap-3">

          <div className="flex items-start gap-3">

            <span className="flex size-10 shrink-0 items-center justify-center bg-primary-foreground/15">
              <Bot className="size-5" />
            </span>

            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase opacity-80">
                <Sparkles className="size-3" />
                Assistant
              </p>

              <h2 className="text-lg font-semibold leading-tight">
                Mill desk chat
              </h2>

              <p className="mt-0.5 text-xs opacity-75">
                Ask about catalog, lead times, and custom weaves.
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={newConversation}
            disabled={loading}
            title="New conversation"
            className="flex size-9 items-center justify-center bg-primary-foreground/15 transition hover:bg-primary-foreground/25 disabled:opacity-40"
          >
            <Plus className="size-5" />
          </button>

        </div>
      </div>

      {/* Messages */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-muted/30 px-4 py-4">

        {messages.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="m-auto max-w-[85%] text-center"
          >
            <p className="text-base font-semibold text-foreground">
              How can we help?
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Try &quot;What products do you have?&quot;
              or &quot;What are your ribbon prices?&quot;
            </p>
          </motion.div>
        )}


        <AnimatePresence initial={false}>
          {messages.map((item, index) => (
            <motion.div
              key={`${item.sender}-${index}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`px-3.5 py-2.5 text-sm leading-relaxed break-words ${item.sender === "user"
                ? "ml-auto max-w-[85%] bg-foreground text-background"
                : "mr-auto max-w-[95%] w-[95%] border border-border bg-background text-foreground"
                }`}
            >
              {item.sender === "user" ? (
                <div className="whitespace-pre-wrap">
                  {item.content}
                </div>
              ) : (
                <HtmlMessage content={item.content} />
              )}
            </motion.div>
          ))}
        </AnimatePresence>


        {/* Loading animation */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mr-auto flex items-center gap-1.5 border border-border bg-background px-3 py-2.5"
          >
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="size-1.5 rounded-full bg-primary"
                animate={{
                  y: [0, -4, 0],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{
                  duration: 0.7,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </motion.div>
        )}

        {pendingWhatsAppOrder && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mr-auto w-[95%] border border-border bg-background px-3.5 py-3 text-sm text-foreground"
          >
            <p className="font-medium">
              Send this order on WhatsApp?
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              The order is already saved. WhatsApp will open with the order details if you choose OK.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const reservedWhatsApp = reserveWhatsAppWindow();
                  openWhatsApp(
                    buildCatalogOrderWhatsAppMessage(pendingWhatsAppOrder),
                    reservedWhatsApp,
                  );
                  setPendingWhatsAppOrder(null);
                }}
                className="h-8 bg-primary px-3 text-xs font-semibold tracking-wide text-primary-foreground uppercase"
              >
                OK
              </button>
              <button
                type="button"
                onClick={() => setPendingWhatsAppOrder(null)}
                className="h-8 border border-border px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
              >
                No
              </button>
            </div>
          </motion.div>
        )}

        <div ref={endRef} />

      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-border bg-background p-3">

        <div className="relative flex items-center gap-2">

          <input
            ref={inputRef}
            type="text"
            value={message}
            className="h-11 w-full border border-border bg-muted/40 px-3 pr-12 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
            placeholder="Ask about ribbons, medals, orders..."
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleInput();
              }
            }}
            disabled={loading}
          />

          <button
            type="button"
            onClick={handleInput}
            disabled={loading || !message.trim()}
            aria-label="Send message"
            className="absolute right-1.5 flex size-8 cursor-pointer items-center justify-center bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SendHorizontal className="size-4" />
          </button>

        </div>

      </div>

    </div>
  );
}

export default Chatbot;
