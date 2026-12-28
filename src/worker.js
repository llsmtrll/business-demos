const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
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
    const formattedMessage = [
      `الاسم: ${name}`,
      `المنشأة: ${company || "غير محدد"}`,
      `رقم الجوال: ${phone}`,
      `البريد الإلكتروني للعميل: ${email || "غير محدد"}`,
      "",
      "التحدي أو العملية المطلوب تحسينها:",
      challenge
    ].join("\n");

    const web3Key = env && env.WEB3FORMS_ACCESS_KEY;
    const formSubmitToken = env && env.FORMSUBMIT_TOKEN;

    let upstreamOk = false;

    if (web3Key) {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          access_key: web3Key,
          subject,
          from_name: "بوابة الحلول الرقمية للمنشآت",
          name,
          email: email || "no-reply@business-solutions.local",
          message: formattedMessage
        })
      });
      if (!res.ok) {
        console.error(JSON.stringify({ event: "contact_upstream_error", provider: "web3forms", status: res.status }));
      } else {
        const result = await res.json().catch(() => ({}));
        upstreamOk = Boolean(result.success);
        if (!upstreamOk) {
          console.error(JSON.stringify({ event: "contact_upstream_error", provider: "web3forms", status: res.status }));
        }
      }
    } else if (formSubmitToken) {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(formSubmitToken)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          _subject: subject,
          _template: "table",
          _captcha: "false",
          name,
          company: company || "غير محدد",
          phone,
          email: email || "غير محدد",
          message: challenge
        })
      });
      if (!res.ok) {
        console.error(JSON.stringify({ event: "contact_upstream_error", provider: "formsubmit", status: res.status }));
      } else {
        const result = await res.json().catch(() => ({}));
        upstreamOk = result.success === true || result.success === "true";
        if (!upstreamOk) {
          console.error(JSON.stringify({ event: "contact_upstream_error", provider: "formsubmit", status: res.status }));
        }
      }
    } else {
      return jsonResponse({
        ok: false,
        message: "خدمة استلام الرسائل بانتظار إضافة مفتاح الاستلام في إعدادات Cloudflare."
      }, 503);
    }

    if (!upstreamOk) {
      return jsonResponse({ ok: false, message: "تعذّر إرسال الرسالة حالياً. يرجى المحاولة مرة أخرى بعد قليل." }, 502);
    }

    return jsonResponse({ ok: true, message: "تم إرسال رسالتك بنجاح، وسنتواصل معك في أقرب وقت." }, 200);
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
    if (url.pathname === "/api/contact") {
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};
