"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { Loader2, Sprout, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ChatInput } from "./chat-input";
import { ChatMessage } from "./chat-message";
import type { ChatMessage as ChatMessageData } from "./preview";

type ChatInterfaceProps = {
  messages: ChatMessageData[];
  inputValue: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  /** Resets the conversation to the initial welcome message. */
  onClear: () => void;
  /** True while a reply is being fetched — shows the typing indicator. */
  isSending?: boolean;
  /** Ref used by suggested questions to scroll the panel into view. */
  panelRef?: RefObject<HTMLDivElement | null>;
  /** Capabilities card rendered beside the chat on desktop. */
  children?: ReactNode;
};

/** C+D+F. Chat panel: header, scrollable log, input, clear confirmation. */
export function ChatInterface({
  messages,
  inputValue,
  onInputChange,
  onSend,
  onClear,
  isSending = false,
  panelRef,
  children,
}: ChatInterfaceProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Follow new messages without setting any state (lint-safe effect).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages.length, isSending]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <Card
        ref={panelRef}
        id="chat-panel"
        className="gap-0 py-0 shadow-[0_16px_48px_-24px_rgba(20,83,45,0.3)]"
      >
        <CardHeader className="flex flex-row items-center gap-3 px-4 py-3.5 sm:px-5">
          <Avatar aria-hidden="true">
            <AvatarFallback className="bg-primary text-primary-foreground">
              <Sprout className="size-4" />
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground sm:text-base">
              Harvest Assistant
            </h2>
            <p className="truncate text-xs text-muted-foreground">
              AI assistant · answers from live harvest data
            </p>
          </div>

          {/* F. Clear conversation — confirmed through a shadcn Dialog. */}
          <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 shrink-0 px-3 text-foreground/80"
                />
              }
            >
              <Trash2 aria-hidden="true" />
              <span className="hidden sm:inline">Clear conversation</span>
              <span className="sm:hidden">Clear</span>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Clear this conversation?</DialogTitle>
                <DialogDescription>
                  All messages will be removed and the conversation will return
                  to the welcome message. Your suggested questions will stay
                  available.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button
                  variant="destructive"
                  onClick={() => {
                    onClear();
                    setConfirmOpen(false);
                  }}
                >
                  Clear conversation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent className="px-0">
          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Conversation with the Harvest Assistant"
            className="h-[360px] overflow-x-hidden overflow-y-auto border-t border-border/70 px-4 py-5 sm:h-[440px] sm:px-5"
          >
            <ul className="space-y-5">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isSending && (
                <li className="flex items-end gap-2.5">
                  <Avatar size="sm" aria-hidden="true">
                    <AvatarFallback className="bg-primary/15 text-primary">
                      <Sprout className="size-3.5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 text-sm text-muted-foreground">
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Assistant is thinking…</span>
                  </div>
                </li>
              )}
            </ul>
          </div>
        </CardContent>

        <ChatInput
          value={inputValue}
          onChange={onInputChange}
          onSend={onSend}
          disabled={isSending}
        />
      </Card>

      {children}
    </div>
  );
}
