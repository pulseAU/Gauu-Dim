"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/**
 * Bottom tab bar for phones. Home, Browse, a raised Post button in the middle, Chats and Me.
 * "My tasks" lives under Me. Hidden on wide screens, where the header carries the same links.
 */
export default function TabBar({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  const raw = usePathname() ?? `/${locale}`;
  const path = raw.length > 1 ? raw.replace(/\/$/, "") : raw;
  const base = `/${locale}`;
  const t = dict.shell.tabs;
  const posting = path.startsWith(`${base}/tasks/new`);

  const items = [
    { key: "home", href: base, label: t.home, icon: "house", on: path === base },
    { key: "browse", href: `${base}/tasks`, label: t.browse, icon: "search", on: path.startsWith(`${base}/tasks`) && !posting },
    { key: "post", href: `${base}/tasks/new`, label: t.post, icon: "plus", on: posting, post: true },
    { key: "msg", href: `${base}/messages`, label: t.messages, icon: "chat", on: path.startsWith(`${base}/messages`) },
    {
      key: "acct",
      href: `${base}/account`,
      label: t.account,
      icon: "user",
      on: path.startsWith(`${base}/account`) || path.startsWith(`${base}/my-tasks`),
    },
  ];

  const isDemo = process.env.NEXT_PUBLIC_READ_ONLY_DEMO === "true";
  const visibleItems = isDemo ? items.slice(0, 2) : items;

  return (
    <nav className={isDemo ? "tabbar tabbar--demo" : "tabbar"} aria-label={dict.shell.tabsLabel}>
      {visibleItems.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          className={`tabbar__item${i.on ? " is-on" : ""}${i.post ? " tabbar__item--post" : ""}`}
          aria-current={i.on ? "page" : undefined}
        >
          <span className="tabbar__icon"><Icon name={i.icon} size={i.post ? 28 : 22} /></span>
          <span className="tabbar__label">{i.label}</span>
        </Link>
      ))}
    </nav>
  );
}
