import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Avatar from "@/components/Avatar";
import { getCurrentUser } from "@/lib/auth";
import { formatRelative } from "@/lib/format";
import { getDict, isLocale } from "@/lib/i18n";
import { localizedText } from "@/lib/localize";
import { listConversations } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function MessagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const t = dict.messages;
  const here = `/${locale}/messages`;

  const user = await getCurrentUser();
  if (user?.needsName) redirect(`/${locale}/welcome?next=${encodeURIComponent(here)}`);

  if (!user) {
    return (
      <main className="page">
        <h1 className="page__title">{t.title}</h1>
        <div className="empty-state">
          <h2>{t.loginTitle}</h2>
          <p>{t.loginSub}</p>
          <Link href={`/${locale}/login?next=${encodeURIComponent(here)}`} className="button">{t.login}</Link>
        </div>
      </main>
    );
  }

  const chats = await listConversations(user.id);

  return (
    <main className="page">
      <h1 className="page__title">{t.title}</h1>
      {chats.length === 0 ? (
        <div className="empty-state empty-state--tall">
          <h2>{t.empty}</h2>
          <p>{t.sub}</p>
          <Link href={`/${locale}/tasks`} className="button">{t.browse}</Link>
        </div>
      ) : (
        <ul className="chatlist">
          {chats.map((c) => (
            <li key={c.taskId}>
              <Link href={`/${locale}/tasks/${c.slug}#chat`} className="chatlist__item">
                <Avatar name={c.other.name} size={44} />
                <span className="chatlist__body">
                  <strong>{c.other.name}</strong>
                  <span className="chatlist__task" lang={c.lang}>
                    {localizedText({ lang: c.lang, title: c.title, description: "" }, locale).title}
                  </span>
                  <span className="chatlist__last">
                    {c.lastBody ? `${c.lastMine ? t.youPrefix : ""}${c.lastBody}` : t.noMessagesYet}
                  </span>
                </span>
                <span className="chatlist__meta">
                  <small>{c.role === "poster" ? t.youPosted : t.youDoing}</small>
                  {c.lastAt ? <small>{formatRelative(c.lastAt, locale)}</small> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
