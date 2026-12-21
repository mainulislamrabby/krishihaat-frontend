"use client";

import { motion, useReducedMotion } from "motion/react";
import { Sprout } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "cn";
import { formatTimestamp, type ChatMessage as ChatMessageData } from "./preview";

type ChatMessageProps = {
  message: ChatMessageData;
};

/** C. Single chat bubble — assistant (left) vs. user (right). */
export function ChatMessage({ message }: ChatMessageProps) {
  const reduceMotion = useReducedMotion();
  const isUser = message.role === "user";

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn("flex items-end gap-2.5", isUser && "justify-end")}
    >
      {!isUser && (
        <Avatar size="sm" aria-hidden="true">
          <AvatarFallback className="bg-primary/15 text-primary">
            <Sprout className="size-3.5" />
          </AvatarFallback>
        </Avatar>
      )}

      <div
        className={cn(
          "max-w-[85%] min-w-0 sm:max-w-[75%]",
          isUser && "flex flex-col items-end",
        )}
      >
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm break-words leading-relaxed whitespace-pre-wrap",
            isUser
              ? "rounded-br-sm bg-primary text-primary-foreground"
              : "rounded-bl-sm bg-muted text-foreground",
          )}
        >
          {message.content}
        </div>
        {/* The static welcome message (timestamp 0) carries no timestamp. */}
        {message.timestamp > 0 && (
          <time
            dateTime={new Date(message.timestamp).toISOString()}
            className={cn(
              "mt-1 px-1 text-[11px] text-muted-foreground",
              isUser && "text-right",
            )}
          >
            {isUser ? "You" : "Assistant"} · {formatTimestamp(message.timestamp)}
          </time>
        )}
      </div>
    </motion.li>
  );
}
