#!/usr/bin/env bash
# Builds a static, read-only demo (browse and task pages with the invented sample data)
# that can be hosted on GitHub Pages. Run from the repository root:  bash demo/build.sh
# The result is written to ./demo-out. The real app is never modified.
set -euo pipefail

ROOT="$(pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

tar --exclude=node_modules --exclude=.next --exclude=.git --exclude=.data --exclude=demo \
    --exclude=demo-out --exclude=out -cf - . | tar -xf - -C "$WORK"
ln -s "$ROOT/node_modules" "$WORK/node_modules"
cd "$WORK"

# Remove everything that needs a server (login, posting, database).
rm -rf "app/[locale]/login" "app/[locale]/welcome" "app/[locale]/tasks/new" "app/[locale]/auth-actions.ts" \
       components/LoginForm.tsx components/NameForm.tsx components/PostTaskWizard.tsx \
       "app/[locale]/tasks/[slug]/actions.ts" components/TranslateButton.tsx components/TranslateControl.tsx lib/translate \
       lib/auth.ts lib/otp-sender.ts lib/db.ts lib/migrations.ts lib/seed-db.ts lib/post-task.ts lib/phone.ts \
       components/MyTasksList.tsx \
       "app/[locale]/tasks/[slug]/live-actions.ts" "app/[locale]/my-offers" \
       components/ConfirmButton.tsx components/TextForm.tsx components/OfferForm.tsx components/ChatBox.tsx \
       "app/[locale]/[...rest]"

# The demo has no server, so no Translate button. Drop the lines that mention it.
sed -i '/TranslateControl/d' "app/[locale]/tasks/[slug]/page.tsx"

sed -i 's#if (!isLocale(locale)) redirect("/zh-HK/not-found");#if (!isLocale(locale)) return null;#' "app/[locale]/layout.tsx"
cp "$ROOT/demo/Header.tsx" components/Header.tsx
mkdir -p "app/[locale]/tasks/new"
cp "$ROOT/demo/pages/new-task.tsx" "app/[locale]/tasks/new/page.tsx"
cp "$ROOT/demo/pages/my-tasks.tsx" "app/[locale]/my-tasks/page.tsx"
cp "$ROOT/demo/pages/account.tsx" "app/[locale]/account/page.tsx"
cp "$ROOT/demo/pages/messages.tsx" "app/[locale]/messages/page.tsx"
cp "$ROOT/demo/TaskPanel.tsx" components/TaskPanel.tsx
cp "$ROOT/demo/TaskThreads.tsx" components/TaskThreads.tsx
cp "$ROOT/demo/repository.ts" lib/repository.ts
cp "$ROOT/demo/next.config.mjs" next.config.mjs
mkdir -p public && cp "$ROOT/demo/index.html" public/index.html

# Pages are rendered once at build time instead of on every request.
grep -rl 'export const dynamic = "force-dynamic";' app | xargs sed -i '/export const dynamic = "force-dynamic";/d'

cat >> "app/[locale]/layout.tsx" <<'TS'

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "zh-HK" }, { locale: "en" }];
}
TS

cat >> "app/[locale]/tasks/[slug]/page.tsx" <<'TS'

export const dynamicParams = false;
export async function generateStaticParams() {
  const { buildSeed } = await import("@/lib/seed");
  const slugs = buildSeed().tasks.map((t) => t.slug);
  return ["zh-HK", "en"].flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}
TS

cat >> "app/[locale]/help/[slug]/page.tsx" <<'TS'

export const dynamicParams = false;
export function generateStaticParams() {
  return ["zh-HK", "en"].flatMap((locale) => INFO_SLUGS.map((slug) => ({ locale, slug })));
}
TS

export NEXT_PUBLIC_SITE_URL="https://pulseau.github.io"
npx next build
rm -rf "$ROOT/demo-out"
cp -r out "$ROOT/demo-out"
# GitHub Pages serves this file for any address it does not have.
cp "$ROOT/demo/404.html" "$ROOT/demo-out/404.html"
touch "$ROOT/demo-out/.nojekyll"
echo "Demo written to demo-out/"
