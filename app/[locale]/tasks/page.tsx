import { Suspense } from "react";
import { notFound } from "next/navigation";
import BrowseClient from "@/components/BrowseClient";
import { isLocale } from "@/lib/i18n";
import { listTasks } from "@/lib/repository";

// Sample data is generated relative to the current time, so render on every request.
export const dynamic = "force-dynamic";

export default async function BrowsePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const tasks = await listTasks();
  // BrowseClient reads the address bar for ?category= and ?q=, which needs a Suspense boundary.
  return (
    <Suspense>
      <BrowseClient tasks={tasks} locale={locale} />
    </Suspense>
  );
}
