"use client";

import { useState } from "react";

/**
 * A button that asks "are you sure?" inline before it submits. It avoids the browser's
 * own pop up, which is easy to dismiss by accident and looks out of place on a phone.
 */
export default function ConfirmButton({
  action,
  fields,
  label,
  question,
  yes,
  no,
  variant = "ghost",
}: {
  action: (formData: FormData) => void | Promise<void>;
  fields: Record<string, string>;
  label: string;
  question: string;
  yes: string;
  no: string;
  variant?: "ghost" | "danger" | "primary";
}) {
  const [asking, setAsking] = useState(false);
  const cls = variant === "primary" ? "button button--small" : variant === "danger" ? "button button--small button--danger" : "button button--small button--ghost";

  if (!asking) {
    return (
      <button type="button" className={cls} onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <form action={action} className="confirm" role="group" aria-label={question}>
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <span className="confirm__q">{question}</span>
      <button type="submit" className={cls} autoFocus>
        {yes}
      </button>
      <button type="button" className="button button--small button--ghost" onClick={() => setAsking(false)}>
        {no}
      </button>
    </form>
  );
}
