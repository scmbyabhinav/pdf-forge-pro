interface D1Result<T = unknown> { results?: T[]; success?: boolean; meta?: { changes?: number }; }
interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run<T = unknown>(): Promise<D1Result<T>>;
}
interface D1Database { prepare(sql: string): D1Statement; }
interface Env {
  DB: D1Database;
  RESEND_API_KEY: string;
  APP_ORIGIN: string;
  MAIL_FROM: string;
}
const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes)).map(v => v.toString(16).padStart(2, "0")).join("");
async function digest(value: string) { return hex(await crypto.subtle.digest("SHA-256", encoder.encode(value))); }
function randomCode() {
  // Rejection sampling avoids the small modulo bias of a direct % 1,000,000.
  const limit = Math.floor(0x100000000 / 1000000) * 1000000;
  const value = new Uint32Array(1);
  do { crypto.getRandomValues(value); } while (value[0] >= limit);
  return String(value[0] % 1000000).padStart(6, "0");
}
function randomId() { return crypto.randomUUID(); }
function validEmail(value: string) { return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
function allowedOrigin(request: Request, env: Env) {
  const origin = request.headers.get("origin");
  return origin && origin === env.APP_ORIGIN ? origin : null;
}
function response(request: Request, env: Env, body: unknown, status = 200) {
  const headers = new Headers({
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "vary": "Origin",
  });
  const origin = allowedOrigin(request, env);
  if (origin) {
    headers.set("access-control-allow-origin", origin);
    headers.set("access-control-allow-headers", "content-type,authorization");
    headers.set("access-control-allow-methods", "GET,POST,OPTIONS");
  }
  return new Response(JSON.stringify(body), { status, headers });
}
async function sendCode(env: Env, email: string, code: string) {
  const result = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: env.MAIL_FROM, to: [email], subject: "Your Toolora verification code",
      text: `Your Toolora verification code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.\n\nThis is a service email, not a marketing subscription.`,
    }),
  });
  if (!result.ok) throw new Error("Email delivery provider rejected the request.");
}
async function bearer(request: Request, env: Env) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || token.length > 256) return null;
  const tokenHash = await digest(token);
  return env.DB.prepare("SELECT users.id, users.email_normalized FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.revoked_at IS NULL AND sessions.expires_at>datetime('now')")
    .bind(tokenHash).first<{ id: string; email_normalized: string }>();
}
const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    if (origin && origin !== env.APP_ORIGIN) return new Response("Origin not allowed", { status: 403, headers: { "cache-control": "no-store" } });
    if (request.method === "OPTIONS") {
      if (!origin || origin !== env.APP_ORIGIN) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": origin,
        "access-control-allow-headers": "content-type,authorization",
        "access-control-allow-methods": "GET,POST,OPTIONS",
        "access-control-max-age": "86400",
        "vary": "Origin",
      }});
    }
    try {
      if (request.method === "POST" && url.pathname === "/v1/email/challenge") {
        const body = await request.json() as { email?: string };
        const email = (body.email ?? "").trim().toLowerCase();
        if (!validEmail(email)) return response(request, env, { error: "Enter a valid email address." }, 400);
        const recent = await env.DB.prepare("SELECT COUNT(*) AS count FROM email_challenges WHERE email_normalized=? AND created_at>datetime('now','-15 minutes')")
          .bind(email).first<{ count: number }>();
        if ((recent?.count ?? 0) >= 3) return response(request, env, { error: "Too many verification attempts. Please try again later." }, 429);
        const code = randomCode(), id = randomId(), expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
        await env.DB.prepare("INSERT INTO email_challenges(id,email_normalized,code_hash,expires_at) VALUES(?,?,?,?)")
          .bind(id, email, await digest(id + ":" + code), expires).run();
        await sendCode(env, email, code);
        return response(request, env, { ok: true, challengeId: id, message: "Check your email for a verification code. It expires in 10 minutes." }, 202);
      }
      if (request.method === "POST" && url.pathname === "/v1/email/verify") {
        const body = await request.json() as { email?: string; challengeId?: string; code?: string };
        const email = (body.email ?? "").trim().toLowerCase(), id = body.challengeId ?? "", code = body.code ?? "";
        if (!validEmail(email) || !/^[0-9]{6}$/.test(code) || !id) return response(request, env, { error: "Invalid verification details." }, 400);
        const challenge = await env.DB.prepare("SELECT id,code_hash,attempts FROM email_challenges WHERE id=? AND email_normalized=? AND consumed_at IS NULL AND expires_at>datetime('now')")
          .bind(id, email).first<{ id: string; code_hash: string; attempts: number }>();
        if (!challenge || challenge.attempts >= 5) return response(request, env, { error: "This code has expired or cannot be used. Request a new one." }, 400);
        const correct = await digest(id + ":" + code) === challenge.code_hash;
        if (!correct) {
          await env.DB.prepare("UPDATE email_challenges SET attempts=attempts+1 WHERE id=? AND consumed_at IS NULL AND attempts<5").bind(id).run();
          return response(request, env, { error: "That code is not correct." }, 400);
        }
        // Conditional consume is the concurrency gate: only one concurrent verifier can win.
        const consumed = await env.DB.prepare("UPDATE email_challenges SET consumed_at=datetime('now') WHERE id=? AND email_normalized=? AND consumed_at IS NULL AND expires_at>datetime('now') AND attempts<5")
          .bind(id, email).run();
        if ((consumed.meta?.changes ?? 0) !== 1) return response(request, env, { error: "This code has already been used or expired. Request a new one." }, 409);
        await env.DB.prepare("INSERT INTO users(id,email_normalized,email_verified_at) VALUES(?,?,datetime('now')) ON CONFLICT(email_normalized) DO UPDATE SET email_verified_at=COALESCE(users.email_verified_at,datetime('now')),updated_at=datetime('now')")
          .bind(randomId(), email).run();
        const user = await env.DB.prepare("SELECT id FROM users WHERE email_normalized=?").bind(email).first<{ id: string }>();
        if (!user) return response(request, env, { error: "Could not create your session." }, 500);
        const token = randomId() + randomId(), tokenHash = await digest(token);
        await env.DB.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime('now','+7 days'))")
          .bind(randomId(), user.id, tokenHash).run();
        return response(request, env, { ok: true, token, expiresIn: 604800 });
      }
      if (request.method === "POST" && url.pathname === "/v1/session/revoke") {
        const token = request.headers.get("authorization")?.replace(/^Bearer\\s+/i, "");
        if (!token || token.length > 256) return response(request, env, { error: "A valid session is required." }, 401);
        const tokenHash = await digest(token);
        await env.DB.prepare("UPDATE sessions SET revoked_at=datetime('now') WHERE token_hash=? AND revoked_at IS NULL")
          .bind(tokenHash).run();
        return response(request, env, { ok: true });
      }
      if (request.method === "GET" && url.pathname === "/v1/usage") {
        const user = await bearer(request, env);
        if (!user) return response(request, env, { error: "Verify your email to continue." }, 401);
        const used = await env.DB.prepare("SELECT COUNT(*) AS count FROM usage_events WHERE user_id=? AND status IN ('reserved','completed') AND created_at>datetime('now','-30 days')")
          .bind(user.id).first<{ count: number }>();
        const entitlement = await env.DB.prepare("SELECT plan FROM entitlements WHERE user_id=? AND status='active' AND (ends_at IS NULL OR ends_at>datetime('now')) ORDER BY created_at DESC LIMIT 1")
          .bind(user.id).first<{ plan: string }>();
        return response(request, env, { freeTasksUsed: used?.count ?? 0, freeTasksRemaining: Math.max(0, 3 - (used?.count ?? 0)), plan: entitlement?.plan ?? "free" });
      }
      return response(request, env, { error: "Route not found." }, 404);
    } catch {
      // Do not expose provider, SQL, secrets, or implementation details to clients.
      return response(request, env, { error: "The request could not be completed. Please try again." }, 500);
    }
  },
};
