/**
 * Admin session: `<expiryMs>.<hmac>` signed with SESSION_SECRET via Web Crypto,
 * so the same code runs in the proxy and in route handlers.
 */
export const SESSION_COOKIE = "mc_admin";
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const enc = new TextEncoder();

async function hmac(data: string): Promise<string> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) throw new Error("SESSION_SECRET must be set (16+ chars)");
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
  return btoa(String.fromCharCode(...sig))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function createSession(): Promise<string> {
  const exp = String(Date.now() + SESSION_TTL_MS);
  return `${exp}.${await hmac("admin." + exp)}`;
}

export async function verifySession(value: string | undefined | null): Promise<boolean> {
  if (!value) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  try {
    const expect = await hmac("admin." + exp);
    if (expect.length !== sig.length) return false;
    let diff = 0;
    for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expect.charCodeAt(i);
    return diff === 0;
  } catch {
    return false;
  }
}

/** Constant-time password compare. */
export async function passwordMatches(input: string): Promise<boolean> {
  const want = process.env.ADMIN_PASSWORD;
  if (!want) return false;
  const a = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(input)));
  const b = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(want)));
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
