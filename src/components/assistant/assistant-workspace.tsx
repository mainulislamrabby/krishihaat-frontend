"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { ChatInterface } from "./chat-interface";
import {
  createInitialMessages,
  createMessage,
  type ChatMessage as ChatMessageData,
} from "./preview";
import { SuggestedQuestions } from "./suggested-questions";

type AssistantWorkspaceProps = {
  /** Capabilities card rendered beside the chat on desktop. */
  children?: ReactNode;
};

/** Backend accepts at most 10 messages per request (Step 1 contract). */
const MAX_HISTORY_MESSAGES = 10;

const UNAVAILABLE_MESSAGE =
  "The assistant is unavailable right now. Please try again in a moment.";

/** Payload shape accepted by POST /api/ai/chat — messages only. */
function toApiMessages(messages: ChatMessageData[]) {
  return messages
    // The timestamp-0 welcome message is local UI only, not history.
    .filter((message) => message.timestamp > 0)
    .slice(-MAX_HISTORY_MESSAGES)
    .map((message) => ({ role: message.role, content: message.content }));
}

/**
 * Stateful orchestrator for the assistant page: holds the conversation
 * in local state (no persistence), sends the latest messages to the
 * backend AI endpoint, and appends the real reply. The browser only
 * ever talks to our backend — never to the AI provider directly.
 */
export function AssistantWorkspace({ children }: AssistantWorkspaceProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessageData[]>(() =>
    createInitialMessages(),
  );
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  // Synchronous duplicate-send guard (state updates are async).
  const sendingRef = useRef(false);
  const chatPanelRef = useRef<HTMLDivElement>(null);

  /** Sends one message and appends the assistant's real reply. */
  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sendingRef.current) return;

    const userMessage = createMessage("user", trimmed);
    const nextMessages = [...messages, userMessage];
    // Show the user's message immediately; it stays on failure too.
    setMessages(nextMessages);
    setInputValue("");
    sendingRef.current = true;
    setIsSending(true);

    try {
      const res = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ messages: toApiMessages(nextMessages) }),
      });
      const payload = (await res.json().catch(() => null)) as {
        reply?: unknown;
        message?: string;
      } | null;

      if (!res.ok) {
        toast.error(payload?.message || UNAVAILABLE_MESSAGE);
        return;
      }
      const reply =
        typeof payload?.reply === "string" ? payload.reply.trim() : "";
      if (!reply) {
        toast.error(UNAVAILABLE_MESSAGE);
        return;
      }
      setMessages((prev) => [...prev, createMessage("assistant", reply)]);
    } catch (err) {
      if (err instanceof ApiAuthError) {
        toast.error(err.message, {
          action: {
            label: "Log in",
            onClick: () => router.push("/login?redirect=/assistant"),
          },
        });
        return;
      }
      toast.error("Couldn't reach the KrishiHaat server. Please try again.");
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  }

  /** Reset to the initial welcome message (suggested questions persist). */
  function clearConversation() {
    if (sendingRef.current) return;
    setMessages(createInitialMessages());
    setInputValue("");
  }

  /** Suggested question: send it and bring the chat panel into view. */
  function handlePick(question: string) {
    void send(question);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    chatPanelRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
      <SuggestedQuestions onPick={handlePick} disabled={isSending} />
      <ChatInterface
        messages={messages}
        inputValue={inputValue}
        onInputChange={setInputValue}
        onSend={() => void send(inputValue)}
        onClear={clearConversation}
        isSending={isSending}
        panelRef={chatPanelRef}
      >
        {children}
      </ChatInterface>
    </div>
  );
}
