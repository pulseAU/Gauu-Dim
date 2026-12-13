import "server-only";

/**
 * Delivers one time codes. This is the only place that knows how.
 *
 * Today there is no real SMS or WhatsApp provider. In development the code is
 * printed to the server console. To go live, add a provider here (for example a
 * WhatsApp Business API template message with an SMS fallback) and make it
 * throw when delivery fails, so the user sees an error instead of waiting.
 */
export async function sendOtp(phone: string, code: string): Promise<void> {
  const showInConsole = process.env.NODE_ENV !== "production" || process.env.AUTH_DEV_SHOW_CODE === "true";
  if (showInConsole) {
    console.log(`[otp] code for ${phone} is ${code}`);
    return;
  }
  throw new Error("No OTP provider configured. Add one in lib/otp-sender.ts.");
}

/** Whether the code may be echoed back to the browser. Development only. */
export function devCodeVisible(): boolean {
  return process.env.AUTH_DEV_SHOW_CODE === "true";
}
