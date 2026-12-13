import { getCurrentUser } from "@/lib/auth";
import type { Dict } from "@/lib/i18n";

/** "Good afternoon, Lewis" in Hong Kong time. */
export default async function HomeGreeting({ dict }: { dict: Dict }) {
  const user = await getCurrentUser();
  const hour = new Date(Date.now() + 8 * 3600_000).getUTCHours();
  const period = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const name = user?.displayName ? user.displayName.split(/[\s.]/)[0] : undefined;
  return <p className="hero__greeting">{dict.home.greeting(period, name)}</p>;
}
