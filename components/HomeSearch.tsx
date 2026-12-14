import Icon from "./Icon";
import { assetUrl } from "@/lib/assets";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export default function HomeSearch({ locale }: { locale: Locale }) {
  const { home } = getDict(locale);
  const browse = assetUrl(`/${locale}/tasks`);
  const action = process.env.NEXT_PUBLIC_READ_ONLY_DEMO === "true" ? `${browse}/` : browse;

  return (
    <form className="hsearch" role="search" action={action} method="get">
      <Icon name="search" size={22} />
      <input
        className="hsearch__input"
        type="search"
        name="q"
        placeholder={home.searchPlaceholder}
        aria-label={home.searchLabel}
        maxLength={80}
        autoComplete="off"
      />
      <button type="submit" className="hsearch__button" aria-label={home.searchLabel}>
        <Icon name="arrowRight" size={19} />
      </button>
    </form>
  );
}
