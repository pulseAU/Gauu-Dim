"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import TextForm from "./TextForm";
import { sendMessageAction } from "@/app/[locale]/tasks/[slug]/live-actions";
import { getDict } from "@/lib/i18n";
import type { ChatMessage } from "@/lib/repository";
import type { Locale } from "@/lib/types";

/**
 * The private chat on an assigned task. There are no websockets yet. The page quietly
 * reloads its data every few seconds while it is visible, which is plenty for two people.
 */
export default function ChatBox({
  taskId,
  locale,
  myId,
  otherName,
  messages,
}: {
  taskId: string;
  locale: Locale;
  myId: string;
  otherName: string;
  messages: ChatMessage[];
}) {
  const t = getDict(locale).live.chat;
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);
  const lastId = messages.length ? messages[messages.length - 1].id : "";

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 8000);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lastId]);

  return (
    <section className="chat" id="chat" aria-label={t.title(otherName)}>
      <h2>{t.title(otherName)}</h2>
      <p className="chat__note">{t.privateNote}</p>
      <div className="chat__list" ref={listRef} role="log" aria-live="polite">
        {messages.length === 0 ? <p className="empty">{t.empty}</p> : null}
        {messages.map((m) => (
          <div key={m.id} className={m.senderId === myId ? "bubble bubble--mine" : "bubble"}>
            <p>{m.body}</p>
            <time dateTime={m.createdAt} suppressHydrationWarning>
              {new Date(m.createdAt).toLocaleString(locale, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </time>
          </div>
        ))}
      </div>
      <TextForm
        action={sendMessageAction}
        fields={{ taskId }}
        locale={locale}
        placeholder={t.placeholder}
        submit={t.send}
        rows={2}
        maxLength={2000}
        compact
      />
    </section>
  );
}
