(function () {
  "use strict";

  const DEFAULT_WEB3FORMS_KEY = "adbb0009-1ddd-4cac-a6a7-47255236b169";
  const CHAT_ENDPOINT = "/api/chat";
  const MAX_HISTORY = 10;

  let isOpen = false;
  let isBusy = false;
  let history = [];
  let visitStep = 0; // 0=chat, 1=city, 2=challenge, 3=contact
  let visitData = { city: "", challenge: "", contact: "", name: "" };
  let detectedContact = "";
  let contactCfg = null;
  let launchedAt = Date.now();
  let lastLeadSentAt = 0;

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
      z-index: 960;
      width: 390px;
      max-width: calc(100vw - 20px);
      height: 570px;
      max-height: calc(100dvh - 102px);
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
      padding: 13px 15px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-shrink: 0;
    }
    .ai-head-info { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .ai-avatar {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      background: rgba(255,255,255,0.14);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .ai-head-title { font-size: 0.94rem; font-weight: 700; line-height: 1.25; }
    .ai-head-sub { font-size: 0.72rem; color: rgba(255,255,255,0.82); display: flex; align-items: center; gap: 5px; }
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
    }
    .ai-close:hover { background: rgba(255,255,255,0.22); }
    .ai-body {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ai-msg {
      max-width: 88%;
      padding: 10px 13px;
      border-radius: 14px;
      font-size: 0.88rem;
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
      background: #ecfdf5;
      border: 1px solid #6ee7b7;
      color: #065f46;
      font-weight: 600;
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
    }
    @media (max-width: 520px) {
      .ai-fab { left: 12px; bottom: 12px; padding: 10px 14px; font-size: 0.82rem; }
      .ai-drawer { left: 10px; right: 10px; bottom: 66px; width: auto; max-width: none; height: 74dvh; max-height: calc(100dvh - 82px); border-radius: 18px; }
      .ai-head-title { font-size: 0.88rem; }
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

  function stripExtractedContact(text, contact) {
    const raw = normalizeDigits(text);
    const cleaned = raw
      .replace(contact, "")
      .replace(/(?:رقمي|جوالي|واتساب|تواصل|الاسم|اسمي|أخوكم|اخوكم|م\.|أ\.|\/|:|-|،|,)/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return cleaned.slice(0, 80);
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

  function showWelcome() {
    if (bodyEl.children.length > 0) return;
    addMessage(
      "bot",
      "حياكم الله! أنا المساعد الذكي لمنظومة الحلول الرقمية المخصّصة.\n\nاكتب سؤالك عن أي نظام أو تحدٍ في منشأتك — أو اختر من الخيارات السريعة لتنسيق زيارة سريعة لمنشأتكم:"
    );
    showDefaultChips();
  }

  function showDefaultChips() {
    addChips([
      { label: "أبي أعرف أنسب نظام لمنشأتي", onClick: function () { sendAiMessage("أبي أعرف أنسب نظام لمنشأتي"); } },
      { label: "هل تركّبون مثل هذا المساعد لموقعي أو واتساب؟", onClick: function () { sendAiMessage("هل تركّبون مثل هذا المساعد الذكي لموقعي أو واتساب منشأتي؟"); } },
      { label: "كم التكلفة ومدة التسليم؟", onClick: function () { sendAiMessage("كم التكلفة التقريبية ومدة التسليم؟"); } },
      { label: "📅 أرغب بتنسيق زيارة لمنشأتي", primary: true, onClick: startVisitFlow }
    ]);
  }

  function startVisitFlow() {
    clearQuickChips();
    visitStep = 1;
    visitData = { city: "", challenge: "", contact: "", name: "" };
    addMessage("user", "أرغب بتنسيق زيارة لمنشأتي");
    addMessage("bot", "يشرفنا ذلك! في أي مدينة أو محافظة تقع منشأتكم؟");
    addChips([
      { label: "الرياض", onClick: function () { handleVisitInput("الرياض"); } },
      { label: "حريملاء / المحافظات القريبة", onClick: function () { handleVisitInput("حريملاء / المحافظات القريبة"); } },
      { label: "الدمام / الشرقية", onClick: function () { handleVisitInput("الدمام / الشرقية"); } },
      { label: "جدة / الغربية", onClick: function () { handleVisitInput("جدة / الغربية"); } }
    ]);
    inputEl.placeholder = "اكتب المدينة أو الحي...";
    inputEl.focus();
  }

  async function submitLeadToOwner(data) {
    const transcriptSummary = history.slice(-6).map(function (m) {
      return (m.role === "user" ? "الزائر: " : "المساعد: ") + m.content.slice(0, 180);
    }).join("\n");

    const name = data.name || "زائر عبر المساعد الذكي";
    const city = data.city || "غير محدد";
    const challenge = data.challenge || "استشارة عامة وتنسيق زيارة";
    const contact = data.contact;

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const phoneVal = isEmail ? "التواصل عبر البريد" : contact;
    const emailVal = isEmail ? contact : "";

    const messageText = [
      "طلب زيارة وتواصل وارد عبر المساعد الذكي في الموقع:",
      "• الاسم: " + name,
      "• المدينة / الموقع: " + city,
      "• وسيلة التواصل المفضلة: " + contact,
      "• التحدي / الحل المطلوب: " + challenge,
      transcriptSummary ? "\nملخص المحادثة الأخيرة:\n" + transcriptSummary : ""
    ].filter(Boolean).join("\n");

    if (!contactCfg) {
      try {
        const cfgRes = await fetch("/api/contact-config", { headers: { "Accept": "application/json" } });
        contactCfg = await cfgRes.json().catch(function () { return {}; });
      } catch (_) {
        contactCfg = {};
      }
    }

    if (contactCfg && contactCfg.ok && contactCfg.provider === "server") {
      const serverBody = {
        name: name,
        company: city,
        phone: phoneVal,
        email: emailVal,
        challenge: messageText,
        website: ""
      };
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serverBody)
      });
      const json = await res.json().catch(function () { return {}; });
      return Boolean(res.ok && json.ok);
    }

    const w3Payload = {
      access_key: DEFAULT_WEB3FORMS_KEY,
      subject: "طلب زيارة من المساعد الذكي — " + city,
      from_name: "المساعد الذكي ومنسّق الزيارات",
      name: name,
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
    return Boolean(res.ok && json.success);
  }

  async function finalizeLead(data) {
    if (lastLeadSentAt && Date.now() - lastLeadSentAt < 20000) {
      addMessage("bot", "تم استلام طلبكم قبل لحظات، وسنتواصل معكم قريباً بإذن الله.");
      return;
    }
    if (Date.now() - launchedAt < 800) {
      addMessage("bot", "يرجى الانتظار لحظة ثم إعادة المحاولة.");
      return;
    }

    isBusy = true;
    sendBtn.disabled = true;
    const typing = addMessage("bot", "جارٍ إرسال طلب الزيارة...", "typing");

    try {
      const ok = await submitLeadToOwner(data);
      typing.remove();
      if (ok) {
        lastLeadSentAt = Date.now();
        visitStep = 0;
        detectedContact = "";
        inputEl.placeholder = "اكتب سؤالك هنا...";
        const cityLabel = data.city ? " في " + data.city : "";
        addMessage(
          "bot",
          "تشرّفنا بكم! يشرفنا زيارة منشأتكم" + cityLabel + " في أقرب وقت يناسبكم.\n\nتم إرسال بياناتكم بنجاح وسنتواصل معكم عبر (" + data.contact + ") لتأكيد الموعد المناسب.",
          "ok-card"
        );
        addChips([
          { label: "أرغب بطرح سؤال آخر", onClick: function () { showDefaultChips(); } }
        ]);
      } else {
        addMessage(
          "bot",
          "عذراً، تعذّر إرسال الطلب حالياً. يمكنك استخدام نموذج التواصل أسفل الصفحة مباشرة أو إعادة المحاولة بعد قليل."
        );
      }
    } catch (_) {
      typing.remove();
      addMessage(
        "bot",
        "عذراً، تعذّر الاتصال بخدمة الإرسال الآن. يمكنك إعادة المحاولة أو استخدام نموذج التواصل أسفل الصفحة."
      );
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
    }
  }

  function handleVisitInput(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return;
    clearQuickChips();
    addMessage("user", text);

    if (visitStep === 1) {
      visitData.city = text.slice(0, 80);
      visitStep = 2;
      addMessage("bot", "ممتاز (" + visitData.city + "). ما أبرز تحدٍ أو نظام ترغب أن نعرضه لكم خلال الزيارة؟");
      addChips([
        { label: "المشاريع والمستخلصات", onClick: function () { handleVisitInput("المشاريع والمستخلصات"); } },
        { label: "الذمم والسيولة النقدية", onClick: function () { handleVisitInput("الذمم والسيولة النقدية"); } },
        { label: "رادار الالتزامات والتجديدات", onClick: function () { handleVisitInput("رادار الالتزامات والتجديدات"); } },
        { label: "تركيب مساعد ذكي لمنشأتنا", onClick: function () { handleVisitInput("تركيب مساعد ذكي لمنشأتنا"); } },
        { label: "عملية مخصصة أخرى", onClick: function () { handleVisitInput("عملية مخصصة أخرى"); } }
      ]);
      inputEl.placeholder = "اختر أو اكتب التحدي بإيجاز...";
      return;
    }

    if (visitStep === 2) {
      visitData.challenge = text.slice(0, 300);
      visitStep = 3;
      addMessage("bot", "خطوة أخيرة — تكرماً اكتب اسمك ووسيلة التواصل المفضلة (رقم الجوال/واتساب السعودي مثل 05XXXXXXXX أو بريدك الإلكتروني):");
      inputEl.placeholder = "مثال: خالد — 05XXXXXXXX";
      return;
    }

    if (visitStep === 3) {
      const contact = extractContact(text);
      if (!contact) {
        addMessage("bot", "يرجى إدخال رقم جوال سعودي صحيح (مثال: 05XXXXXXXX) أو بريد إلكتروني صحيح لنتمكن من تنسيق الزيارة معكم.");
        return;
      }
      visitData.contact = contact;
      visitData.name = stripExtractedContact(text, contact) || "زائر من الموقع";
      finalizeLead(visitData);
    }
  }

  async function sendAiMessage(rawText) {
    const text = String(rawText || "").trim().slice(0, 600);
    if (!text || isBusy) return;
    clearQuickChips();
    addMessage("user", text);
    history.push({ role: "user", content: text });
    if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);

    const maybeContact = extractContact(text);
    if (maybeContact) {
      detectedContact = maybeContact;
    }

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

      const reply = (data && typeof data.reply === "string" && data.reply.trim())
        ? data.reply.trim()
        : "يشرفنا مساعدتك وتنسيق زيارة سريعة لمنشأتك! أخبرني بالمدينة وأهم تحدٍ في عملكم.";
      const badge = (data && data.aiPowered) ? "رد ذكي مباشر • Workers AI" : "";

      history.push({ role: "assistant", content: reply });
      if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
      addMessage("bot", reply, "", badge);

      const chips = [];
      if (detectedContact) {
        const contactSnap = detectedContact;
        chips.push({
          label: "✅ تأكيد إرسال بياناتي (" + contactSnap + ") لتنسيق الزيارة",
          primary: true,
          onClick: function () {
            finalizeLead({
              city: "مذكور في المحادثة",
              challenge: "طلب تواصل وزيارة عبر المحادثة الذكية",
              contact: contactSnap,
              name: "زائر عبر المساعد الذكي"
            });
          }
        });
      } else {
        chips.push({ label: "📅 نسّق زيارة لمنشأتي الآن", primary: true, onClick: startVisitFlow });
      }
      addChips(chips);
    } catch (_) {
      typing.remove();
      addMessage(
        "bot",
        "تعذّر الاتصال بالمساعد حالياً — لكن يمكنك تنسيق زيارة لمنشأتك مباشرة عبر الخطوات السريعة."
      );
      addChips([
        { label: "📅 تنسيق زيارة الآن", primary: true, onClick: startVisitFlow }
      ]);
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
    }
  }

  function handleSend() {
    const val = inputEl.value.trim();
    if (!val || isBusy) return;
    inputEl.value = "";
    inputEl.style.height = "auto";
    if (visitStep > 0) handleVisitInput(val);
    else sendAiMessage(val);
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

    drawerEl = el("aside", { class: "ai-drawer", id: "aiAssistantDrawer", role: "dialog", "aria-label": "المساعد الذكي ومنسّق الزيارات" });

    const head = el("div", { class: "ai-head" });
    const info = el("div", { class: "ai-head-info" });
    const av = el("div", { class: "ai-avatar" });
    av.appendChild(createSvg(["M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2v2l-4-2H8a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h2V6a4 4 0 0 1 2-4z"]));
    const titles = el("div");
    titles.appendChild(el("div", { class: "ai-head-title" }, "المساعد الذكي ومنسّق الزيارات"));
    const sub = el("div", { class: "ai-head-sub" });
    sub.appendChild(el("span", { class: "ai-fab-dot", style: "width:7px;height:7px;" }));
    sub.appendChild(document.createTextNode("مدعوم بالذكاء الاصطناعي • متاح الآن"));
    titles.appendChild(sub);
    info.appendChild(av);
    info.appendChild(titles);

    const actions = el("div", { class: "ai-head-actions" });
    const visitBtn = el("button", { type: "button", class: "ai-visit-topbtn" }, "📅 تنسيق زيارة");
    visitBtn.addEventListener("click", function () {
      if (!isBusy) startVisitFlow();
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
      placeholder: "اكتب سؤالك هنا...",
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
    if (mode === "visit" && visitStep === 0 && !isBusy) {
      startVisitFlow();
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
