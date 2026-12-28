const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  ...SECURITY_HEADERS
};

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const MAX_BODY_BYTES = 16384;
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TURNSTILE_ACTION = "contact";
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);
const ipHits = new Map();

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function checkRateLimit(ip) {
  const now = Date.now();
  const key = ip || "unknown";
  const prev = ipHits.get(key) || [];
  const recent = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(key, recent);
    return false;
  }
  recent.push(now);
  ipHits.set(key, recent);
  if (ipHits.size > 500) {
    for (const [k, arr] of ipHits.entries()) {
      const alive = arr.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (!alive.length) ipHits.delete(k);
      else ipHits.set(k, alive);
    }
  }
  return true;
}

function isAllowedOrigin(request) {
  const reqHost = new URL(request.url).host.toLowerCase();
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === reqHost;
    } catch (_) {
      return false;
    }
  }
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === reqHost;
    } catch (_) {
      return false;
    }
  }
  return true;
}

async function resolveSecret(val) {
  if (!val) return "";
  if (typeof val === "object" && typeof val.get === "function") {
    const resolved = await val.get();
    return resolved ? String(resolved).trim() : "";
  }
  return String(val).trim();
}

function getAllowedTurnstileHostnames(request, env) {
  const raw = (env && env.TURNSTILE_HOSTNAMES) ? String(env.TURNSTILE_HOSTNAMES) : "";
  const configured = raw
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (configured.length > 0) {
    return new Set(configured);
  }
  const reqHost = new URL(request.url).hostname.toLowerCase();
  if (LOCAL_HOSTNAMES.has(reqHost)) {
    return new Set();
  }
  return new Set([reqHost]);
}

async function verifyTurnstileToken(token, clientIp, request, env) {
  const secret = await resolveSecret(env && env.TURNSTILE_SECRET);
  const expectedHostnames = getAllowedTurnstileHostnames(request, env);
  if (
    !secret ||
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048 ||
    expectedHostnames.size === 0
  ) {
    return { ok: false, reason: "invalid_input" };
  }

  let result;
  try {
    const params = new URLSearchParams({
      secret,
      response: token
    });
    if (clientIp) {
      params.set("remoteip", clientIp);
    }
    const r = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10000),
      body: params
    });
    if (!r.ok) {
      console.error(JSON.stringify({ event: "turnstile_http_error", status: r.status }));
      return { ok: false, reason: "upstream_status" };
    }
    result = await r.json();
  } catch (err) {
    console.error(JSON.stringify({
      event: "turnstile_fetch_error",
      error: err instanceof Error ? err.message : String(err)
    }));
    return { ok: false, reason: "siteverify_error" };
  }

  const returnedHost = String((result && result.hostname) || "").toLowerCase();
  if (
    !result ||
    result.success !== true ||
    result.action !== TURNSTILE_ACTION ||
    !expectedHostnames.has(returnedHost)
  ) {
    console.warn(JSON.stringify({
      event: "turnstile_rejected",
      success: Boolean(result && result.success),
      actionOk: Boolean(result && result.action === TURNSTILE_ACTION),
      hostOk: expectedHostnames.has(returnedHost)
    }));
    return { ok: false, reason: "verification_failed" };
  }

  return { ok: true };
}

async function handleVerifyTurnstile(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, message: "طريقة الطلب غير مدعومة." }, 405);
  }
  if (!isAllowedOrigin(request)) {
    return jsonResponse({ ok: false, message: "مصدر الطلب غير مصرّح به." }, 403);
  }
  const rawIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
  const clientIp = rawIp.split(",")[0].trim();
  if (!checkRateLimit(clientIp)) {
    return jsonResponse({ ok: false, message: "تم تجاوز الحد المسموح للمحاولات. يرجى الانتظار والمحاولة لاحقاً." }, 429);
  }

  const turnstileSecret = await resolveSecret(env && env.TURNSTILE_SECRET);
  if (!turnstileSecret) {
    return jsonResponse({ ok: false, message: "التحقق الأمني غير مفعّل حالياً." }, 503);
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return jsonResponse({ ok: false, message: "صيغة الطلب غير مدعومة." }, 400);
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, message: "حجم البيانات المرسلة أكبر من الحد المسموح." }, 413);
  }
  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, message: "حجم البيانات المرسلة أكبر من الحد المسموح." }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch (_) {
    return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
  }
  if (!body || typeof body !== "object") {
    return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
  }

  const token = String(body["cf-turnstile-response"] || body.token || "").trim();
  const verified = await verifyTurnstileToken(token, clientIp, request, env);
  if (!verified.ok) {
    return jsonResponse({ ok: false, message: "تعذّر التحقق الأمني. يرجى تحديث التحقق والمحاولة مرة أخرى." }, 403);
  }

  return jsonResponse({ ok: true }, 200);
}

async function handleContactConfig(request, env) {
  if (request.method !== "GET") {
    return jsonResponse({ ok: false, message: "طريقة الطلب غير مدعومة." }, 405);
  }

  try {
    const turnstileSiteKey = await resolveSecret(env && env.TURNSTILE_SITE_KEY);
    const turnstileSecret = await resolveSecret(env && env.TURNSTILE_SECRET);
    const turnstileEnabled = Boolean(turnstileSiteKey && turnstileSecret);

    const formSubmitToken = await resolveSecret(env && env.FORMSUBMIT_TOKEN);
    if (formSubmitToken) {
      return jsonResponse({
        ok: true,
        provider: "server",
        turnstileEnabled,
        turnstileSiteKey: turnstileEnabled ? turnstileSiteKey : ""
      }, 200);
    }

    const web3Key = await resolveSecret(env && env.WEB3FORMS_ACCESS_KEY);
    if (web3Key) {
      return jsonResponse({
        ok: true,
        provider: "web3forms",
        turnstileEnabled,
        turnstileSiteKey: turnstileEnabled ? turnstileSiteKey : ""
      }, 200);
    }

    console.warn(JSON.stringify({ event: "contact_config_missing" }));
    return jsonResponse({
      ok: false,
      turnstileEnabled,
      turnstileSiteKey: turnstileEnabled ? turnstileSiteKey : "",
      message: "خدمة التواصل غير مفعّلة حالياً."
    }, 503);
  } catch (err) {
    console.error(JSON.stringify({
      event: "contact_config_error",
      error: err instanceof Error ? err.message : String(err)
    }));
    return jsonResponse({ ok: false, message: "تعذّر التحقق من إعدادات خدمة التواصل حالياً." }, 500);
  }
}

async function handleContact(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, message: "طريقة الطلب غير مدعومة." }, 405);
  }

  if (!isAllowedOrigin(request)) {
    return jsonResponse({ ok: false, message: "مصدر الطلب غير مصرّح به." }, 403);
  }

  const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
  if (!checkRateLimit(clientIp.split(",")[0].trim())) {
    return jsonResponse({ ok: false, message: "تم تجاوز الحد المسموح للمحاولات. يرجى الانتظار والمحاولة لاحقاً." }, 429);
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return jsonResponse({ ok: false, message: "صيغة الطلب غير مدعومة." }, 400);
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, message: "حجم البيانات المرسلة أكبر من الحد المسموح." }, 413);
    }

    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, message: "حجم البيانات المرسلة أكبر من الحد المسموح." }, 413);
    }

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch (_) {
      return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
    }

    if (!body || typeof body !== "object") {
      return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
    }

    const honeypot = String(body.website || "").trim();
    if (honeypot) {
      return jsonResponse({ ok: true, message: "تم استلام رسالتك بنجاح، وسنتواصل معك في أقرب وقت." }, 200);
    }

    const name = String(body.name || "").trim().slice(0, 120);
    const company = String(body.company || "").trim().slice(0, 140);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const email = String(body.email || "").trim().slice(0, 140);
    const challenge = String(body.challenge || "").trim().slice(0, 2000);

    if (!name || !phone || !challenge) {
      return jsonResponse({ ok: false, message: "يرجى تعبئة الاسم ورقم الجوال ووصف التحدي المطلوب." }, 400);
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ ok: false, message: "يرجى إدخال بريد إلكتروني صحيح أو ترك الحقل فارغاً." }, 400);
    }

    console.log(JSON.stringify({
      event: "contact_request",
      hasCompany: Boolean(company),
      hasEmail: Boolean(email)
    }));

    const subject = `طلب استشارة من منشأة: ${company || name}`;
    const turnstileSecret = await resolveSecret(env && env.TURNSTILE_SECRET);
    if (turnstileSecret) {
      const turnstileToken = String(body["cf-turnstile-response"] || "").trim();
      const verified = await verifyTurnstileToken(turnstileToken, clientIp.split(",")[0].trim(), request, env);
      if (!verified.ok) {
        return jsonResponse({ ok: false, message: "تعذّر التحقق الأمني. يرجى تحديث التحقق والمحاولة مرة أخرى." }, 403);
      }
    }

    const formSubmitToken = await resolveSecret(env && env.FORMSUBMIT_TOKEN);
    const web3Key = await resolveSecret(env && env.WEB3FORMS_ACCESS_KEY);

    if (formSubmitToken) {
      const fsPayload = {
        _subject: subject,
        _template: "table",
        _captcha: "false",
        name,
        company: company || "غير محدد",
        phone,
        message: challenge
      };
      if (email) fsPayload.email = email;

      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(formSubmitToken)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(fsPayload),
        signal: AbortSignal.timeout(8000)
      });

      if (!res.ok) {
        console.error(JSON.stringify({ event: "contact_upstream_error", provider: "formsubmit", status: res.status }));
        return jsonResponse({ ok: false, message: "تعذّر إرسال الرسالة حالياً. يرجى المحاولة مرة أخرى بعد قليل." }, 502);
      }
      const result = await res.json().catch(() => ({}));
      if (!(result.success === true || result.success === "true")) {
        console.error(JSON.stringify({ event: "contact_upstream_error", provider: "formsubmit", status: res.status }));
        return jsonResponse({ ok: false, message: "تعذّر إرسال الرسالة حالياً. يرجى المحاولة مرة أخرى بعد قليل." }, 502);
      }
      return jsonResponse({ ok: true, message: "تم إرسال رسالتك بنجاح، وسنتواصل معك في أقرب وقت." }, 200);
    }

    if (web3Key) {
      return jsonResponse({
        ok: false,
        message: "يرجى تحديث الصفحة وإعادة الإرسال مباشرة."
      }, 409);
    }

    return jsonResponse({
      ok: false,
      message: "خدمة التواصل غير مفعّلة حالياً."
    }, 503);
  } catch (err) {
    console.error(JSON.stringify({
      event: "contact_handler_error",
      error: err instanceof Error ? err.message : String(err)
    }));
    return jsonResponse({ ok: false, message: "حدث خطأ غير متوقع أثناء معالجة الطلب." }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact-config") {
      return handleContactConfig(request, env);
    }
    if (url.pathname === "/api/verify-turnstile") {
      return handleVerifyTurnstile(request, env);
    }
    if (url.pathname === "/api/contact") {
      return handleContact(request, env);
    }
    const assetResponse = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetResponse);
  }
};
