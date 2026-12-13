import type { Dict } from "@/lib/i18n";

/** Greeting for the static demo. No login, so no name. Hong Kong time, worked out when the page is built. */
export default function HomeGreeting({ dict }: { dict: Dict }) {
  const hour = new Date(Date.now() + 8 * 3600_000).getUTCHours();
  const period = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  return <p className="hero__greeting">{dict.home.greeting(period)}</p>;
}
