const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

async function resolveSecret(val) {
  if (!val) return "";
  if (typeof val === "object" && typeof val.get === "function") {
    const resolved = await val.get();
    return resolved ? String(resolved).trim() : "";
  }
  return String(val).trim();
}

async function handleContactConfig(request, env) {
  if (request.method !== "GET") {
    return jsonResponse({ ok: false, message: "طريقة الطلب غير مدعومة." }, 405);
  }

  try {
    const web3Key = await resolveSecret(env && env.WEB3FORMS_ACCESS_KEY);
    if (web3Key) {
      return jsonResponse({ ok: true, provider: "web3forms", key: web3Key }, 200);
    }

    const formSubmitToken = await resolveSecret(env && env.FORMSUBMIT_TOKEN);
    if (formSubmitToken) {
      return jsonResponse({ ok: true, provider: "server" }, 200);
    }

    console.warn(JSON.stringify({ event: "contact_config_missing" }));
    return jsonResponse({
      ok: false,
      reason: "missing_key",
      message: "لم يُعثر على المتغير WEB3FORMS_ACCESS_KEY في Runtime variables and secrets في Cloudflare."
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

  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return jsonResponse({ ok: false, message: "صيغة الطلب غير مدعومة." }, 400);
    }

    const body = await request.json();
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
        body: JSON.stringify(fsPayload)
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
        reason: "use_client_web3forms",
        message: "يرجى تحديث الصفحة وإعادة الإرسال مباشرة."
      }, 409);
    }

    return jsonResponse({
      ok: false,
      reason: "missing_key",
      message: "لم يُعثر على المتغير WEB3FORMS_ACCESS_KEY في Runtime variables and secrets في Cloudflare."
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
    if (url.pathname === "/api/contact") {
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};
