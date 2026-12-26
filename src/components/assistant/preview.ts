/**
 * Shared chat types and message helpers for the KrishiHaat AI Assistant.
 *
 * Conversation state lives in the workspace component and is sent to
 * the backend (POST /api/ai/chat) per request — nothing here calls an
 * API or persists anything. The welcome message keeps a fixed
 * timestamp of 0 so server-rendered HTML hydrates cleanly.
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
  "Hi! I'm the KrishiHaat Harvest Assistant. I can help you explore harvest-related information — upcoming batches, pre-order guidance, and how the platform works. Pick one of the suggested questions below or type your own.";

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
 * Initial conversation state (the welcome message). Its timestamp is
 * fixed at 0 (= not timestamped) so hydration stays clean; callers
 * exclude timestamp-0 messages when building API payloads.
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

export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
