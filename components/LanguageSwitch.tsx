"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { otherLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/** Swaps the first path segment between zh-HK and en, keeping the rest of the URL. */
export default function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}/tasks`;
  const target = otherLocale(locale);
  const parts = pathname.split("/");
  parts[1] = target;
  const href = parts.join("/") || `/${target}/tasks`;

  return (
    <Link href={href} className="lang-switch" hrefLang={target} lang={target}>
      {label}
    </Link>
  );
}
