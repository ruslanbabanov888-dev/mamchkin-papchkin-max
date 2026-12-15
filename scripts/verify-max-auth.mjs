import assert from "node:assert/strict";
import { createMaxSessionToken, validateMaxInitData, verifyMaxSessionToken } from "../supabase/functions/_shared/max-auth.js";

const botToken = "test-max-bot-token-for-unit-tests";
const sessionSecret = "unit-test-session-secret-with-at-least-32-bytes";
const now = 1_800_000_000_000;

async function hmac(keyBytes, valueBytes) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, valueBytes));
}
function hex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}
async function signedInitData(overrides = {}) {
  const values = {
    auth_date: String(Math.floor(now / 1000)),
    query_id: "query-test-123",
    user: JSON.stringify({ id: 987654321, first_name: "Test", username: "test_user", language_code: "ru" }),
    ...overrides,
  };
  const pairs = Object.entries(values).sort(([a], [b]) => a.localeCompare(b));
  const checkString = pairs.map(([key, value]) => `${key}=${value}`).join("\n");
  const secret = await hmac(new TextEncoder().encode("WebAppData"), new TextEncoder().encode(botToken));
  const signature = hex(await hmac(secret, new TextEncoder().encode(checkString)));
  return new URLSearchParams([...pairs, ["hash", signature]]).toString();
}

{
  const initData = await signedInitData();
  const result = await validateMaxInitData(initData, botToken, { now });
  assert.equal(result.user.id, "987654321");
  assert.equal(result.user.first_name, "Test");
  assert.equal(result.authDate, Math.floor(now / 1000));
}
{
  const initData = await signedInitData();
  await assert.rejects(() => validateMaxInitData(initData, "wrong-token", { now }), /signature/);
}
{
  const initData = await signedInitData();
  await assert.rejects(() => validateMaxInitData(initData + "&auth_date=1800000000", botToken, { now }), /Duplicate/);
}
{
  const initData = await signedInitData({ auth_date: String(Math.floor(now / 1000) - 86_401) });
  await assert.rejects(() => validateMaxInitData(initData, botToken, { now }), /expired/);
}
{
  const initData = await signedInitData({ auth_date: String(Math.floor(now / 1000) + 61) });
  await assert.rejects(() => validateMaxInitData(initData, botToken, { now }), /expired/);
}
{
  const initData = await signedInitData();
  const tampered = initData.replace("Test", "Evil");
  await assert.rejects(() => validateMaxInitData(tampered, botToken, { now }), /signature/);
}
{
  const session = await createMaxSessionToken("987654321", sessionSecret, { now });
  const claims = await verifyMaxSessionToken(session.token, sessionSecret, { now: now + 1_000 });
  assert.equal(claims.sub, "987654321");
  assert.equal(claims.platform, "max");
  await assert.rejects(() => verifyMaxSessionToken(session.token, sessionSecret + "x", { now }), /signature/);
  const tampered = session.token.slice(0, -1) + (session.token.endsWith("a") ? "b" : "a");
  await assert.rejects(() => verifyMaxSessionToken(tampered, sessionSecret, { now }), /signature/);
  await assert.rejects(() => verifyMaxSessionToken(session.token, sessionSecret, { now: now + 901_000 }), /expired/);
}

console.log("MAX auth verification checks passed.");
