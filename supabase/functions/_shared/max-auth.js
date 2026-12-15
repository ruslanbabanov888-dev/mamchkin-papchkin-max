const encoder = new TextEncoder();

async function hmacSha256(keyBytes, messageBytes) {
  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, messageBytes));
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function base64UrlEncode(value) {
  const bytes = typeof value === "string" ? encoder.encode(value) : value;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function base64UrlDecode(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Malformed token");
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export async function validateMaxInitData(initData, botToken, options = {}) {
  if (typeof initData !== "string" || !initData || initData.length > 16_384) {
    throw new Error("Invalid launch data");
  }
  if (typeof botToken !== "string" || !botToken) throw new Error("MAX bot is not configured");

  const params = new URLSearchParams(initData);
  const entries = Array.from(params.entries());
  if (!entries.length) throw new Error("Invalid launch data");

  const seen = new Set();
  for (const [key] of entries) {
    if (!key || seen.has(key)) throw new Error("Duplicate or empty launch parameter");
    seen.add(key);
  }

  const hashes = params.getAll("hash");
  if (hashes.length !== 1 || !/^[a-f0-9]{64}$/i.test(hashes[0])) {
    throw new Error("Invalid launch signature");
  }

  const authDates = params.getAll("auth_date");
  if (authDates.length !== 1 || !/^\d{1,12}$/.test(authDates[0])) {
    throw new Error("Invalid launch timestamp");
  }
  const authDate = Number(authDates[0]);
  const nowSeconds = Math.floor((options.now ?? Date.now()) / 1000);
  const maxAgeSeconds = options.maxAgeSeconds ?? 86_400;
  const futureSkewSeconds = options.futureSkewSeconds ?? 60;
  if (!Number.isSafeInteger(authDate) || nowSeconds - authDate > maxAgeSeconds || authDate - nowSeconds > futureSkewSeconds) {
    throw new Error("Launch data has expired or is not yet valid");
  }

  const userValues = params.getAll("user");
  if (userValues.length !== 1) throw new Error("MAX user data is missing");
  let user;
  try {
    user = JSON.parse(userValues[0]);
  } catch {
    throw new Error("MAX user data is malformed");
  }
  if (!user || (typeof user.id !== "string" && typeof user.id !== "number") || !String(user.id).trim()) {
    throw new Error("MAX user identity is missing");
  }

  const checkString = entries
    .filter(([key]) => key !== "hash")
    .sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = await hmacSha256(encoder.encode("WebAppData"), encoder.encode(botToken));
  const calculatedHash = toHex(await hmacSha256(secretKey, encoder.encode(checkString)));
  if (!constantTimeEqual(calculatedHash, hashes[0].toLowerCase())) {
    throw new Error("MAX launch signature is invalid");
  }

  return {
    user: {
      id: String(user.id),
      first_name: typeof user.first_name === "string" ? user.first_name.slice(0, 128) : "",
      last_name: typeof user.last_name === "string" ? user.last_name.slice(0, 128) : "",
      username: typeof user.username === "string" ? user.username.slice(0, 64) : null,
      language_code: typeof user.language_code === "string" ? user.language_code.slice(0, 16) : null,
    },
    authDate,
  };
}

export async function createMaxSessionToken(userId, sessionSecret, options = {}) {
  if (typeof userId !== "string" || !userId || typeof sessionSecret !== "string" || sessionSecret.length < 32) {
    throw new Error("MAX session signing secret is not configured");
  }
  const now = Math.floor((options.now ?? Date.now()) / 1000);
  const lifetime = options.lifetimeSeconds ?? 900;
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(JSON.stringify({
    iss: "mamchkin-papchkin-max",
    aud: "max-mini-app",
    sub: userId,
    platform: "max",
    iat: now,
    exp: now + lifetime,
  }));
  const signingInput = `${header}.${payload}`;
  const signature = await hmacSha256(encoder.encode(sessionSecret), encoder.encode(signingInput));
  return { token: `${signingInput}.${base64UrlEncode(signature)}`, expiresAt: now + lifetime };
}

export async function verifyMaxSessionToken(token, sessionSecret, options = {}) {
  if (typeof token !== "string" || typeof sessionSecret !== "string" || sessionSecret.length < 32) {
    throw new Error("Invalid MAX session");
  }
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid MAX session");
  let header;
  let payload;
  try {
    header = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));
  } catch {
    throw new Error("Invalid MAX session");
  }
  if (header.alg !== "HS256" || header.typ !== "JWT") throw new Error("Invalid MAX session algorithm");
  const expected = base64UrlEncode(await hmacSha256(encoder.encode(sessionSecret), encoder.encode(`${parts[0]}.${parts[1]}`)));
  if (!constantTimeEqual(expected, parts[2])) throw new Error("Invalid MAX session signature");
  const now = Math.floor((options.now ?? Date.now()) / 1000);
  if (payload.iss !== "mamchkin-papchkin-max" || payload.aud !== "max-mini-app" || payload.platform !== "max" ||
      typeof payload.sub !== "string" || !payload.sub || !Number.isSafeInteger(payload.exp) ||
      !Number.isSafeInteger(payload.iat) || payload.exp <= now || payload.iat > now + 60) {
    throw new Error("MAX session has expired or is invalid");
  }
  return payload;
}
