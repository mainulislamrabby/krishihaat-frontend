import { CircleAlert } from "lucide-react";

type FieldErrorProps = {
  /** Matches the `aria-describedby` id passed to the related input. */
  id: string;
  message?: string;
};

/**
 * Inline validation message. Never relies on color alone — the alert icon and
 * the message text carry the meaning, and `role="alert"` announces it.
 */
export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-sm font-medium text-destructive"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}
