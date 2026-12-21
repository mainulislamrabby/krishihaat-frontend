"use client";

import {
  ArrowUpRight,
  CalendarCheck,
  HelpCircle,
  ShoppingBasket,
  Store,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/home/reveal";

const SUGGESTIONS: { icon: LucideIcon; question: string }[] = [
  { icon: ShoppingBasket, question: "Which fruits are available for pre-order?" },
  {
    icon: HelpCircle,
    question: "What should I consider before buying a harvest batch?",
  },
  { icon: CalendarCheck, question: "How does harvest pre-ordering work?" },
  {
    icon: Wheat,
    question: "Which crops are commonly harvested in Bangladesh?",
  },
  { icon: Store, question: "How can I publish my harvest batch?" },
];

type SuggestedQuestionsProps = {
  /** Sends the chosen question through the local preview interaction. */
  onPick: (question: string) => void;
};

/** B. Suggested question cards that feed the chat below. */
export function SuggestedQuestions({ onPick }: SuggestedQuestionsProps) {
  return (
    <section aria-labelledby="suggested-heading">
      <Reveal>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id="suggested-heading"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-primary"
          >
            Suggested questions
          </h2>
          <p className="text-xs text-muted-foreground">
            Choose a question to try the preview
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SUGGESTIONS.map(({ icon: Icon, question }) => (
            <button
              key={question}
              type="button"
              onClick={() => onPick(question)}
              className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-sm transition outline-none hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
              >
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm leading-snug font-medium text-foreground">
                  {question}
                </span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary">
                  Ask this question
                  <ArrowUpRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </button>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
