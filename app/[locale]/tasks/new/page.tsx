import { notFound, redirect } from "next/navigation";
import PostTaskWizard from "@/components/PostTaskWizard";
import { getCurrentUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function NewTaskPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ title?: string; category?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { title, category } = await searchParams;

  // Keep what was typed on the home screen through the login step.
  const qs = new URLSearchParams();
  if (typeof title === "string" && title) qs.set("title", title.slice(0, 100));
  if (typeof category === "string" && category) qs.set("category", category.slice(0, 30));
  const here = `/${locale}/tasks/new${qs.toString() ? `?${qs.toString()}` : ""}`;
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(here)}`);
  if (user.needsName) redirect(`/${locale}/welcome?next=${encodeURIComponent(here)}`);

  return (
    <main className="wiz-page">
      <PostTaskWizard
        locale={locale}
        initialTitle={typeof title === "string" ? title.slice(0, 100) : ""}
        initialCategory={typeof category === "string" ? category : ""}
      />
    </main>
  );
}
