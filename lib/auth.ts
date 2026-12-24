import { createHmac, timingSafeEqual } from "node:crypto";

const MIN_SECRET_LENGTH = 32;

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest();
}

/** Makes a token of the form user.expiry.signature, with every part safe to send in a header. */
export function createToken(userId: string, expiresAt: number, secret: string) {
  const payload = `${Buffer.from(userId).toString("base64url")}.${expiresAt}`;
  return `${payload}.${sign(payload, secret).toString("base64url")}`;
}

/** Returns the id of the signed-in user, or null. A server without a proper secret lets nobody in. */
export function getUserId(request: Request): string | null {
  const secret = process.env.SESSION_SECRET ?? "";
  if (secret.length < MIN_SECRET_LENGTH) return null;

  const [scheme, token] = (request.headers.get("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token) return null;

  const [user, expiresAt, signature, ...rest] = token.split(".");
  if (!user || !expiresAt || !signature || rest.length > 0) return null;

  const expected = sign(`${user}.${expiresAt}`, secret);
  const received = Buffer.from(signature, "base64url");
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;

  if (!(Number(expiresAt) > Date.now())) return null;
  return Buffer.from(user, "base64url").toString();
}
