"use client";

import { type KeyboardEvent } from "react";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ChatInputProps = {
  value: string;
  onChange: (value: string) => void;
  /** Invoked for Enter, the send button, and empty states are filtered here. */
  onSend: () => void;
  /** True while a reply is pending — blocks input and duplicate sends. */
  disabled?: boolean;
};

/** D. Chat input — Enter sends, Shift+Enter adds a newline. */
export function ChatInput({ value, onChange, onSend, disabled = false }: ChatInputProps) {
  const canSend = !disabled && value.trim().length > 0;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    // Let IME composition finish before treating Enter as "send".
    if (event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (canSend) onSend();
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend();
      }}
      className="border-t border-border/70 bg-muted/30 p-3 sm:p-4"
    >
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="chat-message-input" className="sr-only">
            Message the Harvest Assistant
          </label>
          <Textarea
            id="chat-message-input"
            name="message"
            rows={2}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about harvest batches, pre-orders, or crops…"
            aria-describedby="chat-message-hint"
            disabled={disabled}
            className="max-h-40 resize-none bg-background"
          />
          <p
            id="chat-message-hint"
            className="mt-1.5 text-xs text-muted-foreground"
          >
            Press Enter to send · Shift + Enter for a new line
          </p>
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={!canSend}
          className="h-11 shrink-0 px-4"
          aria-label="Send message"
        >
          {disabled ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Send aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {disabled ? "Sending…" : "Send"}
          </span>
        </Button>
      </div>
    </form>
  );
}
