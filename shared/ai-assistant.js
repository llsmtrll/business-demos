(function () {
  "use strict";

  const DEFAULT_WEB3FORMS_KEY = "adbb0009-1ddd-4cac-a6a7-47255236b169";
  const CHAT_ENDPOINT = "/api/chat";
  const MAX_HISTORY = 12;

  let isOpen = false;
  let isBusy = false;
  let history = [];
  let sentContacts = new Set();
  let lastDetectedCity = "";
  let contactCfg = null;
  let launchedAt = Date.now();

  const STYLES = `
    .ai-fab {
      position: fixed;
      left: 20px;
      bottom: 20px;
      z-index: 950;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 12px 18px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.18);
      background: linear-gradient(135deg, #0f2942 0%, #0d9488 100%);
      color: #fff;
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 12px 30px rgba(15, 41, 66, 0.34);
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .ai-fab:hover { transform: translateY(-2px); box-shadow: 0 16px 36px rgba(15, 41, 66, 0.42); }
    .ai-fab-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #4ade80;
      box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.25);
      flex-shrink: 0;
    }
    .ai-drawer {
      position: fixed;
      left: 20px;
      bottom: 80px;
      top: auto;
      z-index: 960;
      width: 392px;
      max-width: calc(100vw - 20px);
      height: min(560px, calc(100dvh - 96px));
      max-height: min(560px, calc(100dvh - 96px));
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 20px;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
      display: none;
      flex-direction: column;
      overflow: hidden;
      direction: rtl;
      font-family: inherit;
    }
    .ai-drawer.open { display: flex; }
    .ai-head {
      background: linear-gradient(135deg, #0f2942 0%, #134e4a 100%);
      color: #fff;
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-shrink: 0;
    }
    .ai-head-info {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
      flex: 1;
    }
    .ai-head-titles { min-width: 0; flex: 1; overflow: hidden; }
    .ai-avatar {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: rgba(255,255,255,0.14);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .ai-head-title {
      font-size: 0.92rem;
      font-weight: 700;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ai-head-sub {
      font-size: 0.71rem;
      color: rgba(255,255,255,0.84);
      display: flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ai-head-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .ai-visit-topbtn {
      background: rgba(20, 184, 166, 0.25);
      color: #ccfbf1;
      border: 1px solid rgba(94, 234, 212, 0.45);
      border-radius: 999px;
      padding: 5px 10px;
      font-size: 0.73rem;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .ai-visit-topbtn:hover { background: rgba(20, 184, 166, 0.4); }
    .ai-close {
      background: rgba(255,255,255,0.12);
      border: none;
      color: #fff;
      width: 30px;
      height: 30px;
      border-radius: 9px;
      font-size: 1.2rem;
      line-height: 1;
      cursor: pointer;
      flex-shrink: 0;
    }
    .ai-close:hover { background: rgba(255,255,255,0.22); }
    .ai-body {
      flex: 1;
      overflow-y: auto;
      padding: 13px;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ai-msg {
      max-width: 89%;
      padding: 10px 13px;
      border-radius: 14px;
      font-size: 0.87rem;
      line-height: 1.6;
      white-space: pre-wrap;
      word-wrap: break-word;
    }
    .ai-msg.bot {
      align-self: flex-start;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-bottom-right-radius: 4px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .ai-msg.user {
      align-self: flex-end;
      background: #0f2942;
      color: #ffffff;
      border-bottom-left-radius: 4px;
    }
    .ai-msg.ok-card {
      align-self: stretch;
      max-width: 100%;
      background: #ecfdf5;
      border: 1px solid #6ee7b7;
      color: #065f46;
      font-weight: 600;
      font-size: 0.83rem;
    }
    .ai-msg.warn-card {
      align-self: stretch;
      max-width: 100%;
      background: #fef3c7;
      border: 1px solid #fcd34d;
      color: #92400e;
      font-size: 0.82rem;
    }
    .ai-msg.typing {
      color: #475569;
      font-style: italic;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .ai-badge-src {
      display: inline-block;
      margin-top: 6px;
      font-size: 0.67rem;
      font-weight: 600;
      color: #0f766e;
      background: #ccfbf1;
      padding: 1px 7px;
      border-radius: 999px;
    }
    .ai-book-card {
      align-self: stretch;
      background: #ffffff;
      border: 1.5px solid #0d9488;
      border-radius: 14px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 6px 18px rgba(13, 148, 136, 0.1);
    }
    .ai-book-title {
      font-size: 0.84rem;
      font-weight: 700;
      color: #0f2942;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .ai-book-sub {
      font-size: 0.72rem;
      color: #64748b;
      margin-top: -4px;
    }
    .ai-book-field {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .ai-book-field label {
      font-size: 0.73rem;
      font-weight: 600;
      color: #334155;
    }
    .ai-book-field input {
      width: 100%;
      box-sizing: border-box;
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      padding: 8px 10px;
      font-family: inherit;
      font-size: 0.84rem;
      color: #0f172a;
      background: #f8fafc;
      outline: none;
    }
    .ai-book-field input[dir="ltr"] { text-align: right; }
    .ai-book-field input:focus {
      border-color: #0d9488;
      background: #fff;
      box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
    }
    .ai-book-err {
      font-size: 0.74rem;
      font-weight: 600;
      color: #b91c1c;
      display: none;
    }
    .ai-book-err.show { display: block; }
    .ai-book-submit {
      width: 100%;
      border: none;
      border-radius: 10px;
      padding: 10px 12px;
      background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
      color: #fff;
      font-family: inherit;
      font-size: 0.86rem;
      font-weight: 700;
      cursor: pointer;
      transition: opacity 0.15s ease;
    }
    .ai-book-submit:hover { opacity: 0.94; }
    .ai-book-submit:disabled { opacity: 0.55; cursor: not-allowed; }
    .ai-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-self: flex-start;
      max-width: 96%;
    }
    .ai-chip {
      border: 1px solid #0d9488;
      background: #ffffff;
      color: #0f766e;
      border-radius: 999px;
      padding: 6px 11px;
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.14s ease, color 0.14s ease;
    }
    .ai-chip:hover { background: #0d9488; color: #fff; }
    .ai-chip.primary {
      background: #0d9488;
      color: #fff;
      border-color: #0f766e;
    }
    .ai-chip.primary:hover { background: #0f766e; }
    .ai-foot {
      border-top: 1px solid #e2e8f0;
      background: #fff;
      padding: 10px;
      display: flex;
      gap: 8px;
      align-items: flex-end;
      flex-shrink: 0;
    }
    .ai-input {
      flex: 1;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 9px 12px;
      font-family: inherit;
      font-size: 0.88rem;
      line-height: 1.45;
      color: #0f172a;
      background: #f8fafc;
      resize: none;
      max-height: 92px;
      min-height: 40px;
      outline: none;
    }
    .ai-input:focus {
      border-color: #0d9488;
      background: #fff;
      box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
    }
    .ai-send {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      border: none;
      background: #0d9488;
      color: #fff;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background 0.14s ease, opacity 0.14s ease;
    }
    .ai-send:hover { background: #0f766e; }
    .ai-send:disabled { opacity: 0.55; cursor: not-allowed; }
    .ai-note {
      font-size: 0.68rem;
      color: #64748b;
      text-align: center;
      padding: 0 10px 7px;
      background: #fff;
      flex-shrink: 0;
    }
    @media (max-width: 520px) {
      .ai-fab { left: 12px; bottom: 12px; padding: 10px 14px; font-size: 0.82rem; }
      .ai-drawer { left: 10px; right: 10px; bottom: 66px; width: auto; max-width: none; height: calc(100dvh - 86px); max-height: 560px; border-radius: 18px; }
      .ai-head-title { font-size: 0.88rem; }
      .ai-visit-topbtn { padding: 4px 9px; font-size: 0.7rem; }
    }
  `;

  function injectStyles() {
    if (document.getElementById("ai-assistant-styles")) return;
    const style = document.createElement("style");
    style.id = "ai-assistant-styles";
    style.textContent = STYLES;
    document.head.appendChild(style);
  }

  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function createSvg(paths) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "19");
    svg.setAttribute("height", "19");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    paths.forEach(function (d) {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    return svg;
  }

  function normalizeDigits(str) {
    return String(str || "")
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06f0); });
  }

  function extractContact(text) {
    const norm = normalizeDigits(text);
    const phoneMatch = norm.match(/(?:\+?966|0)?5\d[\d\s\-]{7,10}/);
    if (phoneMatch) {
      const digits = phoneMatch[0].replace(/[\s\-]/g, "");
      if (/^(?:\+?9665\d{8}|05\d{8}|5\d{8})$/.test(digits)) {
        return digits.startsWith("5") ? "0" + digits : digits;
      }
    }
    const emailMatch = norm.match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
    if (emailMatch) return emailMatch[0];
    return "";
  }

  let bodyEl, inputEl, sendBtn, drawerEl;

  function scrollToBottom() {
    if (!bodyEl) return;
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function addMessage(role, text, extraClass, badgeText) {
    const node = el("div", { class: "ai-msg " + role + (extraClass ? " " + extraClass : "") }, text);
    if (badgeText) {
      node.appendChild(document.createElement("br"));
      node.appendChild(el("span", { class: "ai-badge-src" }, badgeText));
    }
    bodyEl.appendChild(node);
    scrollToBottom();
    return node;
  }

  function clearQuickChips() {
    bodyEl.querySelectorAll(".ai-chips").forEach(function (n) { n.remove(); });
  }

  function clearBookingCards() {
    bodyEl.querySelectorAll(".ai-book-card").forEach(function (n) { n.remove(); });
  }

  function addChips(items) {
    const wrap = el("div", { class: "ai-chips" });
    items.forEach(function (item) {
      const b = el("button", { type: "button", class: "ai-chip" + (item.primary ? " primary" : "") }, item.label);
      b.addEventListener("click", function () {
        if (isBusy) return;
        item.onClick();
      });
      wrap.appendChild(b);
    });
    bodyEl.appendChild(wrap);
    scrollToBottom();
  }

  function addInlineBookingCard(prefillCity) {
    if (sentContacts.size > 0) return;
    clearQuickChips();
    clearBookingCards();

    const cityVal = prefillCity || lastDetectedCity || "";
    const card = el("form", { class: "ai-book-card", id: "aiQuickBookForm", novalidate: "novalidate" });

    card.appendChild(el("div", { class: "ai-book-title" }, "📅 بطاقة حجز زيارة / تواصل سريع"));
    card.appendChild(el("div", { class: "ai-book-sub" }, "يصل طلبك مع ملخص المحادثة مباشرة للفريق خلال ثوانٍ"));

    const fName = el("div", { class: "ai-book-field" });
    fName.appendChild(el("label", { for: "aiBookName" }, "الاسم الكريم"));
    const iName = el("input", { id: "aiBookName", type: "text", placeholder: "مثال: خالد العتيبي" });
    fName.appendChild(iName);

    const fContact = el("div", { class: "ai-book-field" });
    fContact.appendChild(el("label", { for: "aiBookContact" }, "رقم الجوال / الواتساب أو البريد *"));
    const iContact = el("input", { id: "aiBookContact", type: "tel", dir: "ltr", placeholder: "05XXXXXXXX" });
    fContact.appendChild(iContact);

    const fCity = el("div", { class: "ai-book-field" });
    fCity.appendChild(el("label", { for: "aiBookCity" }, "المدينة / موقع المنشأة"));
    const iCity = el("input", { id: "aiBookCity", type: "text", placeholder: "مثال: الرياض / حريملاء", value: cityVal });
    fCity.appendChild(iCity);

    const errEl = el("div", { class: "ai-book-err", id: "aiBookErr", role: "alert" });
    const btn = el("button", { type: "submit", class: "ai-book-submit", id: "aiBookSubmitBtn" }, "تأكيد وإرسال طلب الزيارة");

    iContact.addEventListener("input", function () {
      errEl.classList.remove("show");
      errEl.textContent = "";
    });

    card.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (isBusy) return;
      const contact = extractContact(iContact.value.trim());
      if (!contact) {
        errEl.textContent = "يرجى إدخال رقم جوال سعودي صحيح (مثال: 05XXXXXXXX) أو بريد إلكتروني.";
        errEl.classList.add("show");
        iContact.focus();
        return;
      }

      btn.disabled = true;
      btn.textContent = "جارٍ الإرسال...";
      const ok = await sendLeadEmail({
        contact: contact,
        name: iName.value.trim() || "عميل عبر المساعد الذكي",
        city: iCity.value.trim() || lastDetectedCity || "غير محدد"
      });
      if (ok) {
        card.remove();
      } else {
        btn.disabled = false;
        btn.textContent = "تأكيد وإرسال طلب الزيارة";
      }
    });

    card.appendChild(fName);
    card.appendChild(fContact);
    card.appendChild(fCity);
    card.appendChild(errEl);
    card.appendChild(btn);
    bodyEl.appendChild(card);
    scrollToBottom();
  }

  function showWelcome() {
    if (bodyEl.children.length > 0) return;
    addMessage(
      "bot",
      "حياكم الله! أنا المساعد الذكي لمنظومة الحلول الرقمية المخصّصة.\n\nاسألني أي سؤال بحرية عن أنظمتنا أو احجز زيارة سريعة لمنشأتكم:"
    );
    showDefaultChips();
  }

  function showDefaultChips() {
    addChips([
      { label: "من أنتم وماذا تقدمون؟", onClick: function () { sendAiMessage("من أنتم وماذا تقدمون؟"); } },
      { label: "أبي أعرف أنسب نظام لمنشأتي", onClick: function () { sendAiMessage("أبي أعرف أنسب نظام لمنشأتي"); } },
      { label: "هل تركّبون مثل هذا المساعد لمنشأتي؟", onClick: function () { sendAiMessage("هل تركّبون مثل هذا المساعد الذكي لموقعي أو واتساب منشأتي؟"); } },
      { label: "📅 حجز زيارة سريعة لمنشأتي", primary: true, onClick: function () { openBookingFlow(); } }
    ]);
  }

  function openBookingFlow() {
    if (sentContacts.size > 0) {
      addMessage("bot", "تم استلام طلبكم مسبقاً وسنتواصل معكم قريباً بإذن الله لتأكيد الموعد.");
      return;
    }
    addMessage("bot", "يشرفنا زيارة منشأتكم في أقرب وقت يناسبكم! عبّئ البيانات البسيطة أدناه أو اكتب رقم جوالك / الواتساب مباشرة في المحادثة:");
    addInlineBookingCard(lastDetectedCity);
  }

  async function sendLeadEmail(lead) {
    const contact = lead.contact;
    if (!contact || sentContacts.has(contact)) return true;
    if (Date.now() - launchedAt < 500) return false;
    sentContacts.add(contact);

    const transcriptSummary = history.slice(-10).map(function (m) {
      return (m.role === "user" ? "العميل: " : "المساعد: ") + m.content.slice(0, 220);
    }).join("\n");

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const phoneVal = isEmail ? "التواصل عبر البريد" : contact;
    const emailVal = isEmail ? contact : "";
    const leadName = lead.name || "عميل عبر المساعد الذكي";
    const leadCity = lead.city || lastDetectedCity || "غير محدد";

    const messageText = [
      "إشعار فوري: طلب تواصل / زيارة من المساعد الذكي في الموقع!",
      "• الاسم: " + leadName,
      "• المدينة / الموقع: " + leadCity,
      "• وسيلة التواصل: " + contact,
      "• وقت الطلب: " + new Date().toLocaleString("ar-SA"),
      "",
      "نص المحادثة الأخيرة:",
      transcriptSummary || "(حجز مباشر عبر البطاقة)"
    ].join("\n");

    try {
      if (!contactCfg) {
        const cfgRes = await fetch("/api/contact-config", { headers: { "Accept": "application/json" } });
        contactCfg = await cfgRes.json().catch(function () { return {}; });
      }

      let ok = false;
      if (contactCfg && contactCfg.ok && contactCfg.provider === "server") {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: leadName,
            company: leadCity,
            phone: phoneVal,
            email: emailVal,
            challenge: messageText,
            website: ""
          })
        });
        const json = await res.json().catch(function () { return {}; });
        ok = Boolean(res.ok && json.ok);
      } else {
        const w3Payload = {
          access_key: DEFAULT_WEB3FORMS_KEY,
          subject: "عميل جديد من المساعد الذكي — " + leadCity + " (" + contact + ")",
          from_name: "المساعد الذكي ومنسّق الزيارات",
          name: leadName,
          botcheck: "",
          message: messageText
        };
        if (emailVal) w3Payload.email = emailVal;
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(w3Payload)
        });
        const json = await res.json().catch(function () { return {}; });
        ok = Boolean(res.ok && json.success);
      }

      if (ok) {
        clearBookingCards();
        const cityTxt = (leadCity && leadCity !== "غير محدد") ? " في " + leadCity : "";
        addMessage(
          "bot",
          "✅ تم استلام طلبك بنجاح (" + contact + ") وإرسال ملخص المحادثة للفريق فوراً — يشرفنا زيارة منشأتكم" + cityTxt + " والتواصل معكم في أقرب وقت يناسبكم.",
          "ok-card"
        );
        return true;
      }

      sentContacts.delete(contact);
      addMessage(
        "bot",
        "⚠️ تعذّر إرسال إشعار التواصل تلقائياً الآن. يمكنك إرسال رقمك عبر نموذج التواصل أسفل الصفحة مباشرة.",
        "warn-card"
      );
      return false;
    } catch (_) {
      sentContacts.delete(contact);
      addMessage(
        "bot",
        "⚠️ تعذّر إرسال إشعار التواصل تلقائياً الآن. يمكنك إرسال رقمك عبر نموذج التواصل أسفل الصفحة مباشرة.",
        "warn-card"
      );
      return false;
    }
  }

  async function sendAiMessage(rawText) {
    const text = String(rawText || "").trim().slice(0, 600);
    if (!text || isBusy) return;
    clearQuickChips();
    addMessage("user", text);
    history.push({ role: "user", content: text });
    if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);

    const foundContact = extractContact(text);

    isBusy = true;
    sendBtn.disabled = true;
    const typing = addMessage("bot", "المساعد الذكي يكتب الآن...", "typing");

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ messages: history })
      });
      const data = await res.json().catch(function () { return {}; });
      typing.remove();

      if (data && data.detectedCity) {
        lastDetectedCity = data.detectedCity;
      }

      const reply = (data && typeof data.reply === "string" && data.reply.trim())
        ? data.reply.trim()
        : "يشرفنا مساعدتك وتنسيق زيارة سريعة لمنشأتك! تكرماً اكتب رقم جوالك / الواتساب (مثال: 05XXXXXXXX).";
      const badge = (data && data.aiPowered) ? "رد ذكي مباشر • Workers AI" : "";

      history.push({ role: "assistant", content: reply });
      if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
      addMessage("bot", reply, "", badge);

      if (foundContact) {
        await sendLeadEmail({ contact: foundContact, city: lastDetectedCity });
      } else if (data && data.showBookingCard && sentContacts.size === 0) {
        addInlineBookingCard(lastDetectedCity);
      } else if (sentContacts.size === 0) {
        addChips([
          { label: "📅 حجز زيارة سريعة لمنشأتي", primary: true, onClick: openBookingFlow }
        ]);
      }
    } catch (_) {
      typing.remove();
      addMessage(
        "bot",
        "تعذّر الاتصال بالمساعد لحظياً. يمكنك كتابة رقم جوالك أو تعبئة البطاقة السريعة أدناه لننسّق زيارتك مباشرة."
      );
      if (foundContact) {
        await sendLeadEmail({ contact: foundContact, city: lastDetectedCity });
      } else if (sentContacts.size === 0) {
        addInlineBookingCard(lastDetectedCity);
      }
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
      if (inputEl) inputEl.focus();
    }
  }

  function handleSend() {
    const val = inputEl.value.trim();
    if (!val || isBusy) return;
    inputEl.value = "";
    inputEl.style.height = "auto";
    sendAiMessage(val);
  }

  function buildWidget() {
    injectStyles();

    const fab = el("button", { type: "button", class: "ai-fab", id: "aiAssistantFab", "aria-label": "فتح المساعد الذكي" });
    fab.appendChild(el("span", { class: "ai-fab-dot" }));
    fab.appendChild(createSvg(["M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"]));
    fab.appendChild(el("span", null, "اسأل المساعد الذكي"));
    fab.addEventListener("click", function () {
      if (isOpen) closeAssistant();
      else openAssistant("chat");
    });

    drawerEl = el("aside", { class: "ai-drawer", id: "aiAssistantDrawer", role: "dialog", "aria-label": "المساعد الذكي" });

    const head = el("div", { class: "ai-head" });
    const info = el("div", { class: "ai-head-info" });
    const av = el("div", { class: "ai-avatar" });
    av.appendChild(createSvg(["M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2v2l-4-2H8a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h2V6a4 4 0 0 1 2-4z"]));
    const titles = el("div", { class: "ai-head-titles" });
    titles.appendChild(el("div", { class: "ai-head-title" }, "المساعد الذكي"));
    const sub = el("div", { class: "ai-head-sub" });
    sub.appendChild(el("span", { class: "ai-fab-dot", style: "width:7px;height:7px;" }));
    sub.appendChild(document.createTextNode("مدعوم بالذكاء الاصطناعي • متاح الآن"));
    titles.appendChild(sub);
    info.appendChild(av);
    info.appendChild(titles);

    const actions = el("div", { class: "ai-head-actions" });
    const visitBtn = el("button", { type: "button", class: "ai-visit-topbtn" }, "📅 حجز زيارة");
    visitBtn.addEventListener("click", function () {
      if (!isBusy) openBookingFlow();
    });
    const closeBtn = el("button", { type: "button", class: "ai-close", "aria-label": "إغلاق" }, "×");
    closeBtn.addEventListener("click", closeAssistant);
    actions.appendChild(visitBtn);
    actions.appendChild(closeBtn);

    head.appendChild(info);
    head.appendChild(actions);

    bodyEl = el("div", { class: "ai-body", id: "aiChatBody" });

    const foot = el("div", { class: "ai-foot" });
    inputEl = el("textarea", {
      class: "ai-input",
      id: "aiChatInput",
      rows: "1",
      placeholder: "اكتب سؤالك أو رقم الواتساب...",
      "aria-label": "رسالتك للمساعد الذكي"
    });
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    });
    inputEl.addEventListener("input", function () {
      inputEl.style.height = "auto";
      inputEl.style.height = Math.min(92, inputEl.scrollHeight) + "px";
    });

    sendBtn = el("button", { type: "button", class: "ai-send", id: "aiChatSend", "aria-label": "إرسال" });
    sendBtn.appendChild(createSvg(["M22 2L11 13", "M22 2l-7 20-4-9-9-4 20-7z"]));
    sendBtn.addEventListener("click", handleSend);

    foot.appendChild(inputEl);
    foot.appendChild(sendBtn);

    const note = el("div", { class: "ai-note" }, "نموذج حي يمكن تخصيصه وتدريبه على خدمات وأسعار منشأتك");

    drawerEl.appendChild(head);
    drawerEl.appendChild(bodyEl);
    drawerEl.appendChild(foot);
    drawerEl.appendChild(note);

    document.body.appendChild(fab);
    document.body.appendChild(drawerEl);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) closeAssistant();
    });
  }

  function openAssistant(mode) {
    if (!drawerEl) buildWidget();
    isOpen = true;
    drawerEl.classList.add("open");
    showWelcome();
    if (mode === "visit" && !isBusy) {
      openBookingFlow();
    } else {
      setTimeout(function () { if (inputEl) inputEl.focus(); }, 100);
    }
  }

  function closeAssistant() {
    isOpen = false;
    if (drawerEl) drawerEl.classList.remove("open");
  }

  window.openAiAssistant = openAssistant;
  window.closeAiAssistant = closeAssistant;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildWidget);
  } else {
    buildWidget();
  }
})();
