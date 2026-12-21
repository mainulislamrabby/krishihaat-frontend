"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChatInterface } from "./chat-interface";
import {
  createInitialMessages,
  createMessage,
  createPreviewReply,
  type ChatMessage as ChatMessageData,
} from "./preview";
import { SuggestedQuestions } from "./suggested-questions";

type AssistantWorkspaceProps = {
  /** Planned-capabilities card rendered beside the chat on desktop. */
  children?: ReactNode;
};

/**
 * Stateful orchestrator for the assistant page: holds the conversation,
 * the draft input, and wires suggested questions into the local preview.
 * All logic here is local React state — no API calls.
 */
export function AssistantWorkspace({ children }: AssistantWorkspaceProps) {
  const [messages, setMessages] = useState<ChatMessageData[]>(() =>
    createInitialMessages(),
  );
  const [inputValue, setInputValue] = useState("");
  const chatPanelRef = useRef<HTMLDivElement>(null);

  /** Appends the user bubble plus the honest static preview reply. */
  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      createMessage("user", trimmed),
      createPreviewReply(),
    ]);
    setInputValue("");
  }

  /** F. Reset to the initial welcome message (suggested questions persist). */
  function clearConversation() {
    setMessages(createInitialMessages());
    setInputValue("");
  }

  /** B. Suggested question: send it and bring the chat panel into view. */
  function handlePick(question: string) {
    send(question);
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
      <SuggestedQuestions onPick={handlePick} />
      <ChatInterface
        messages={messages}
        inputValue={inputValue}
        onInputChange={setInputValue}
        onSend={() => send(inputValue)}
        onClear={clearConversation}
        panelRef={chatPanelRef}
      >
        {children}
      </ChatInterface>
    </div>
  );
}
