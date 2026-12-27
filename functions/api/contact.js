export async function onRequestPost(context) {
  const jsonHeaders = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };

  try {
    const contentType = context.request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return new Response(
        JSON.stringify({ ok: false, message: "صيغة الطلب غير مدعومة." }),
        { status: 400, headers: jsonHeaders }
      );
    }

    const body = await context.request.json();
    const honeypot = String(body.website || "").trim();
    if (honeypot) {
      return new Response(
        JSON.stringify({ ok: true, message: "تم استلام رسالتك بنجاح، وسنتواصل معك في أقرب وقت." }),
        { status: 200, headers: jsonHeaders }
      );
    }

    const name = String(body.name || "").trim().slice(0, 120);
    const company = String(body.company || "").trim().slice(0, 140);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const email = String(body.email || "").trim().slice(0, 140);
    const challenge = String(body.challenge || "").trim().slice(0, 2000);

    if (!name || !phone || !challenge) {
      return new Response(
        JSON.stringify({ ok: false, message: "يرجى تعبئة الاسم ورقم الجوال ووصف التحدي المطلوب." }),
        { status: 400, headers: jsonHeaders }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(
        JSON.stringify({ ok: false, message: "يرجى إدخال بريد إلكتروني صحيح أو ترك الحقل فارغاً." }),
        { status: 400, headers: jsonHeaders }
      );
    }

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

    const web3Key = context.env && context.env.WEB3FORMS_ACCESS_KEY;
    const formSubmitToken = context.env && context.env.FORMSUBMIT_TOKEN;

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
      const result = await res.json().catch(() => ({}));
      upstreamOk = res.ok && Boolean(result.success);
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
      const result = await res.json().catch(() => ({}));
      upstreamOk = res.ok && (result.success === true || result.success === "true");
    } else {
      return new Response(
        JSON.stringify({
          ok: false,
          message: "خدمة استلام الرسائل لم يُفعّل مفتاحها على الخادم بعد. يرجى إضافة متغير البيئة في لوحة Cloudflare."
        }),
        { status: 503, headers: jsonHeaders }
      );
    }

    if (!upstreamOk) {
      return new Response(
        JSON.stringify({ ok: false, message: "تعذّر إرسال الرسالة حالياً. يرجى المحاولة مرة أخرى بعد قليل." }),
        { status: 502, headers: jsonHeaders }
      );
    }

    return new Response(
      JSON.stringify({ ok: true, message: "تم إرسال رسالتك بنجاح، وسنتواصل معك في أقرب وقت." }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (_) {
    return new Response(
      JSON.stringify({ ok: false, message: "حدث خطأ غير متوقع أثناء معالجة الطلب." }),
      { status: 500, headers: jsonHeaders }
    );
  }
}
