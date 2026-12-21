/**
 * Local preview logic for the KrishiHaat AI Assistant.
 *
 * Nothing in this file calls an API. The assistant replies are static,
 * honest copy that explains the preview state — no fake AI generation,
 * no artificial network delay, no claims of a Gemini connection.
 * When Gemini is integrated later, only this module needs to be replaced.
 */

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  /** Epoch milliseconds — rendered as a local-time timestamp. */
  timestamp: number;
};

export const WELCOME_CONTENT =
  "Hi! I'm the KrishiHaat Harvest Assistant. I'm designed to help you explore harvest-related information — upcoming batches, pre-order guidance, and how the platform works. Pick one of the suggested questions below or type your own to try the preview.";

/** Honest reply shown for every submitted message until an AI is connected. */
export const PREVIEW_RESPONSE =
  "Thanks for your question! The KrishiHaat AI Assistant is currently a preview interface. Gemini integration will be connected in a later development stage.";

let messageCounter = 0;

export function createMessage(role: ChatRole, content: string): ChatMessage {
  messageCounter += 1;
  return {
    id: `message-${messageCounter}`,
    role,
    content,
    timestamp: Date.now(),
  };
}

/**
 * Conversation state used on mount and after clearing the chat.
 * The welcome message has a fixed timestamp (0 = not timestamped) so the
 * server-rendered HTML hydrates cleanly without Date.now() mismatches.
 */
export function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: "message-welcome",
      role: "assistant",
      content: WELCOME_CONTENT,
      timestamp: 0,
    },
  ];
}

/** The static preview reply appended right after a user message. */
export function createPreviewReply(): ChatMessage {
  return createMessage("assistant", PREVIEW_RESPONSE);
}

export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
