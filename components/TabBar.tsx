"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/** Bottom tab bar for phones. Hidden on wide screens, where the header carries the same links. */
export default function TabBar({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  const raw = usePathname() ?? `/${locale}`;
  const path = raw.length > 1 ? raw.replace(/\/$/, "") : raw;
  const base = `/${locale}`;
  const t = dict.shell.tabs;

  const items = [
    { key: "home", href: base, label: t.home, icon: "check", on: path === base },
    { key: "browse", href: `${base}/tasks`, label: t.browse, icon: "search", on: path.startsWith(`${base}/tasks`) },
    { key: "my", href: `${base}/my-tasks`, label: t.myTasks, icon: "clipboard", on: path.startsWith(`${base}/my-tasks`) },
    { key: "msg", href: `${base}/messages`, label: t.messages, icon: "chat", on: path.startsWith(`${base}/messages`) },
    { key: "acct", href: `${base}/account`, label: t.account, icon: "user", on: path.startsWith(`${base}/account`) },
  ];

  return (
    <nav className="tabbar" aria-label={dict.shell.tabsLabel}>
      {items.map((i) => (
        <Link key={i.key} href={i.href} className={`tabbar__item${i.on ? " is-on" : ""}`} aria-current={i.on ? "page" : undefined}>
          <span className="tabbar__icon"><Icon name={i.icon} size={22} /></span>
          <span className="tabbar__label">{i.label}</span>
        </Link>
      ))}
    </nav>
  );
}
