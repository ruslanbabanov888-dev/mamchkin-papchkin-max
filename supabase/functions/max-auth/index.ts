import { createMaxSessionToken, validateMaxInitData } from "../_shared/max-auth.js";

const jsonHeaders = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };

function response(body: Record<string, unknown>, status: number, origin: string | null, allowedOrigin: string) {
  const headers = new Headers(jsonHeaders);
  headers.set("Vary", "Origin");
  if (origin && origin === allowedOrigin) {
    headers.set("Access-Control-Allow-Origin", allowedOrigin);
  }
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  const allowedOrigin = Deno.env.get("MAX_APP_ORIGIN") || "";
  if (!allowedOrigin || !allowedOrigin.startsWith("https://") || new URL(allowedOrigin).origin !== allowedOrigin) {
    return response({ ok: false, error: "MAX app origin is not configured" }, 503, origin, "");
  }

  if (origin && origin !== allowedOrigin) {
    return response({ ok: false, error: "Origin is not allowed" }, 403, origin, allowedOrigin);
  }
  if (request.method === "OPTIONS") return response({ ok: true }, 204, origin, allowedOrigin);
  if (request.method !== "POST") return response({ ok: false, error: "Method not allowed" }, 405, origin, allowedOrigin);

  const botToken = Deno.env.get("MAX_BOT_TOKEN") || "";
  const sessionSecret = Deno.env.get("MAX_SESSION_SECRET") || "";
  if (!botToken || sessionSecret.length < 32) {
    return response({ ok: false, error: "MAX authentication is not configured" }, 503, origin, allowedOrigin);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 20_000) return response({ ok: false, error: "Request is too large" }, 413, origin, allowedOrigin);

  let body: { initData?: unknown };
  try {
    body = await request.json();
  } catch {
    return response({ ok: false, error: "Invalid JSON body" }, 400, origin, allowedOrigin);
  }
  if (typeof body?.initData !== "string" || body.initData.length > 16_384) {
    return response({ ok: false, error: "MAX launch data is required" }, 400, origin, allowedOrigin);
  }

  try {
    const verified = await validateMaxInitData(body.initData, botToken);
    const session = await createMaxSessionToken(verified.user.id, sessionSecret);
    return response({
      ok: true,
      token: session.token,
      token_type: "Bearer",
      expires_at: session.expiresAt,
      user: verified.user,
    }, 200, origin, allowedOrigin);
  } catch {
    // Do not log or echo signed launch data, bot tokens, or user payloads.
    return response({ ok: false, error: "MAX launch data could not be verified" }, 401, origin, allowedOrigin);
  }
});
