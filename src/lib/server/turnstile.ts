import "server-only";

export const turnstileEnabled = () => !!process.env.TURNSTILE_SECRET_KEY;

/**
 * Server-side Cloudflare Turnstile check. When no secret is configured (local dev)
 * verification is skipped; production must set TURNSTILE_SECRET_KEY.
 */
export async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return process.env.NODE_ENV !== "production" || process.env.ALLOW_NO_TURNSTILE === "1";
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token, remoteip: ip });
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, signal: AbortSignal.timeout(5000) });
    const d = (await r.json()) as { success?: boolean };
    return d.success === true;
  } catch {
    return false;
  }
}
