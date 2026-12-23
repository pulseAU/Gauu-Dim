"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDict } from "@/lib/i18n";

/** Shown for wrong addresses and removed tasks, in the language of the address. */
export default function NotFound() {
  const locale = usePathname()?.startsWith("/en") ? "en" : "zh-HK";
  const dict = getDict(locale);
  return (
    <main className="page">
      <div className="empty-state">
        <h1>{dict.notFound.title}</h1>
        <p>{dict.notFound.body}</p>
        <Link href={`/${locale}/tasks`} className="button">{dict.nav.browse}</Link>
        <Link href={`/${locale}`}>{dict.footer.home}</Link>
      </div>
    </main>
  );
}
