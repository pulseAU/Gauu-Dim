"use server";

import { redirect } from "next/navigation";
import {
  createSession, destroySession, getCurrentUser, requestOtp, safeNext, setDisplayName, verifyOtp,
  type AuthError,
} from "@/lib/auth";
import { isLocale } from "@/lib/i18n";

export interface LoginState {
  step: "phone" | "code";
  phone?: string;
  error?: AuthError;
  devCode?: string;
}

function localeOf(formData: FormData): string {
  const l = String(formData.get("locale") ?? "");
  return isLocale(l) ? l : "zh-HK";
}

/** One action for both steps of the login form, chosen by the hidden "intent" field. */
export async function loginAction(prev: LoginState, formData: FormData): Promise<LoginState> {
  const locale = localeOf(formData);

  if (formData.get("intent") === "verify") {
    const phone = String(formData.get("phone") ?? prev.phone ?? "");
    const result = await verifyOtp(phone, String(formData.get("code") ?? ""));
    if (!result.ok) {
      const needNew = result.error === "codeExpired" || result.error === "tooManyAttempts";
      return { step: needNew ? "phone" : "code", phone, error: result.error };
    }
    await createSession(result.userId);
    const user = await getCurrentUser();
    const next = safeNext(String(formData.get("next") ?? ""), locale);
    if (user?.needsName) redirect(`/${locale}/welcome?next=${encodeURIComponent(next)}`);
    redirect(next);
  }

  const result = await requestOtp(String(formData.get("phone") ?? ""));
  if (!result.ok) return { step: "phone", error: result.error };
  return { step: "code", phone: result.phone, devCode: result.devCode };
}

export async function saveNameAction(
  _prev: { error?: boolean },
  formData: FormData,
): Promise<{ error?: boolean }> {
  const locale = localeOf(formData);
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login`);
  const ok = await setDisplayName(user.id, String(formData.get("name") ?? ""));
  if (!ok) return { error: true };
  redirect(safeNext(String(formData.get("next") ?? ""), locale));
}

export async function logoutAction(formData: FormData): Promise<void> {
  const locale = localeOf(formData);
  await destroySession();
  redirect(`/${locale}/tasks`);
}
