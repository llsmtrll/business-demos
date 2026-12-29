(function () {
  "use strict";

  const DEFAULT_WEB3FORMS_KEY = "adbb0009-1ddd-4cac-a6a7-47255236b169";
  const CHAT_ENDPOINT = "/api/chat";
  const MAX_HISTORY = 16;
  const STORAGE_HIST_KEY = "ai_assistant_history_v1";
  const STORAGE_STATE_KEY = "ai_assistant_state_v1";
  const CONTACT_FLAG_KEY = "ai_assistant_contact_submitted_v1";

  let isOpen = false;
  let isBusy = false;
  let history = [];
  let sentContacts = new Set();
  let contactSubmitted = false;
  let lastDetectedCity = "";
  let contactCfg = null;
  let launchedAt = Date.now();

  function isContactSubmitted() {
    if (contactSubmitted || sentContacts.size > 0) return true;
    try {
      return sessionStorage.getItem(CONTACT_FLAG_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function saveSession() {
    try {
      sessionStorage.setItem(STORAGE_HIST_KEY, JSON.stringify(history.slice(-MAX_HISTORY)));
      sessionStorage.setItem(STORAGE_STATE_KEY, JSON.stringify({
        contactSubmitted: isContactSubmitted(),
        city: lastDetectedCity
      }));
    } catch (_) {}
  }

  function markContactSubmitted() {
    contactSubmitted = true;
    try {
      sessionStorage.setItem(CONTACT_FLAG_KEY, "1");
    } catch (_) {}
    saveSession();
  }

  function loadSession() {
    try {
      const rawHist = sessionStorage.getItem(STORAGE_HIST_KEY);
      if (rawHist) {
        const parsed = JSON.parse(rawHist);
        if (Array.isArray(parsed)) {
          history = parsed
            .filter(function (m) {
              return m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim();
            })
            .slice(-MAX_HISTORY)
            .map(function (m) { return { role: m.role, content: m.content.trim().slice(0, 600) }; });
        }
      }
      const rawState = sessionStorage.getItem(STORAGE_STATE_KEY);
      if (rawState) {
        const st = JSON.parse(rawState);
        if (st && typeof st === "object") {
          if (st.contactSubmitted) contactSubmitted = true;
          if (typeof st.city === "string" && st.city.trim()) lastDetectedCity = st.city.trim().slice(0, 40);
        }
      }
      if (sessionStorage.getItem(CONTACT_FLAG_KEY) === "1") {
        contactSubmitted = true;
      }
    } catch (_) {}
  }

  loadSession();

  const STYLES = `
    .ai-fab {
      position: fixed;
      left: 22px;
      bottom: 22px;
      z-index: 950;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 9px 18px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: #121820;
      color: #FFFFFF;
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(18, 24, 32, 0.22);
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
    }
    .ai-fab:hover {
      transform: translateY(-1px);
      border-color: rgba(255, 255, 255, 0.28);
      box-shadow: 0 10px 28px rgba(18, 24, 32, 0.28);
    }
    .ai-fab-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #2D8A6B;
      flex-shrink: 0;
    }
    .ai-drawer {
      position: fixed;
      left: 22px;
      bottom: 74px;
      top: auto;
      z-index: 960;
      width: 392px;
      max-width: calc(100vw - 20px);
      height: min(560px, calc(100dvh - 94px));
      max-height: min(560px, calc(100dvh - 94px));
      background: #FFFFFF;
      border: 1px solid #E2DDD3;
      border-radius: 16px;
      box-shadow: 0 18px 44px rgba(18, 24, 32, 0.14);
      display: none;
      flex-direction: column;
      overflow: hidden;
      direction: rtl;
      font-family: inherit;
    }
    .ai-drawer.open { display: flex; }
    .ai-head {
      background: #121820;
      color: #FFFFFF;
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
      border-radius: 9px;
      background: #1A222C;
      border: 1px solid rgba(200, 155, 84, 0.45);
      color: #C89B54;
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
      color: rgba(247, 246, 242, 0.78);
      display: flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ai-head-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .ai-visit-topbtn {
      background: #0F4C3A;
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 0.73rem;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .ai-visit-topbtn:hover { background: #0B3A2C; }
    .ai-close {
      background: rgba(255,255,255,0.1);
      border: none;
      color: #FFFFFF;
      width: 30px;
      height: 30px;
      border-radius: 8px;
      font-size: 1.2rem;
      line-height: 1;
      cursor: pointer;
      flex-shrink: 0;
    }
    .ai-close:hover { background: rgba(255,255,255,0.18); }
    .ai-body {
      flex: 1;
      overflow-y: auto;
      padding: 13px;
      background: #F7F6F2;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ai-msg {
      max-width: 89%;
      padding: 10px 13px;
      border-radius: 12px;
      font-size: 0.87rem;
      line-height: 1.6;
      white-space: pre-wrap;
      word-wrap: break-word;
    }
    .ai-msg.bot {
      align-self: flex-start;
      background: #FFFFFF;
      color: #121820;
      border: 1px solid #E2DDD3;
      border-bottom-right-radius: 4px;
      box-shadow: 0 1px 2px rgba(18, 24, 32, 0.04);
    }
    .ai-msg.user {
      align-self: flex-end;
      background: #121820;
      color: #FFFFFF;
      border-bottom-left-radius: 4px;
    }
    .ai-msg.ok-card {
      align-self: stretch;
      max-width: 100%;
      background: #E8F1EE;
      border: 1px solid rgba(15, 76, 58, 0.25);
      color: #0F4C3A;
      font-weight: 600;
      font-size: 0.83rem;
    }
    .ai-msg.warn-card {
      align-self: stretch;
      max-width: 100%;
      background: #F6EFE4;
      border: 1px solid #DFCFAF;
      color: #7A5322;
      font-size: 0.82rem;
    }
    .ai-msg.typing {
      color: #66707D;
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
      color: #0F4C3A;
      background: #E8F1EE;
      padding: 1px 7px;
      border-radius: 999px;
    }
    .ai-book-card {
      align-self: stretch;
      background: #FFFFFF;
      border: 1.5px solid #0F4C3A;
      border-radius: 12px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 4px 14px rgba(18, 24, 32, 0.06);
    }
    .ai-book-title {
      font-size: 0.84rem;
      font-weight: 700;
      color: #121820;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .ai-book-sub {
      font-size: 0.72rem;
      color: #66707D;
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
      color: #3B4450;
    }
    .ai-book-field input {
      width: 100%;
      box-sizing: border-box;
      border: 1px solid #E2DDD3;
      border-radius: 8px;
      padding: 8px 10px;
      font-family: inherit;
      font-size: 0.84rem;
      color: #121820;
      background: #F7F6F2;
      outline: none;
    }
    .ai-book-field input[dir="ltr"] { text-align: right; }
    .ai-book-field input:focus {
      border-color: #0F4C3A;
      background: #FFFFFF;
      box-shadow: 0 0 0 3px rgba(15, 76, 58, 0.12);
    }
    .ai-book-err {
      font-size: 0.74rem;
      font-weight: 600;
      color: #9F1D1D;
      display: none;
    }
    .ai-book-err.show { display: block; }
    .ai-book-submit {
      width: 100%;
      border: none;
      border-radius: 8px;
      padding: 10px 12px;
      background: #0F4C3A;
      color: #FFFFFF;
      font-family: inherit;
      font-size: 0.86rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .ai-book-submit:hover { background: #0B3A2C; }
    .ai-book-submit:disabled { opacity: 0.55; cursor: not-allowed; }
    .ai-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-self: flex-start;
      max-width: 96%;
    }
    .ai-chip {
      border: 1px solid #0F4C3A;
      background: #FFFFFF;
      color: #0F4C3A;
      border-radius: 999px;
      padding: 6px 11px;
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.14s ease, color 0.14s ease;
    }
    .ai-chip:hover { background: #0F4C3A; color: #FFFFFF; }
    .ai-chip.primary {
      background: #0F4C3A;
      color: #FFFFFF;
      border-color: #0F4C3A;
    }
    .ai-chip.primary:hover { background: #0B3A2C; }
    .ai-foot {
      border-top: 1px solid #E2DDD3;
      background: #FFFFFF;
      padding: 10px;
      display: flex;
      gap: 8px;
      align-items: flex-end;
      flex-shrink: 0;
    }
    .ai-input {
      flex: 1;
      border: 1px solid #E2DDD3;
      border-radius: 9px;
      padding: 9px 12px;
      font-family: inherit;
      font-size: 0.88rem;
      line-height: 1.45;
      color: #121820;
      background: #F7F6F2;
      resize: none;
      max-height: 92px;
      min-height: 40px;
      outline: none;
    }
    .ai-input:focus {
      border-color: #0F4C3A;
      background: #FFFFFF;
      box-shadow: 0 0 0 3px rgba(15, 76, 58, 0.12);
    }
    .ai-send {
      width: 40px;
      height: 40px;
      border-radius: 9px;
      border: none;
      background: #0F4C3A;
      color: #FFFFFF;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background 0.14s ease, opacity 0.14s ease;
    }
    .ai-send:hover { background: #0B3A2C; }
    .ai-send:disabled { opacity: 0.55; cursor: not-allowed; }
    .ai-note {
      font-size: 0.68rem;
      color: #66707D;
      text-align: center;
      padding: 0 10px 7px;
      background: #FFFFFF;
      flex-shrink: 0;
    }
    @media (max-width: 640px) {
      .ai-fab.ai-fab-hidden {
        opacity: 0;
        pointer-events: none;
        transform: translateY(12px);
      }
    }
    @media (max-width: 520px) {
      .ai-fab { left: 12px; bottom: 12px; padding: 8px 14px; font-size: 0.8rem; }
      .ai-drawer { left: 10px; right: 10px; bottom: 62px; width: auto; max-width: none; height: calc(100dvh - 82px); max-height: 560px; border-radius: 14px; }
      .ai-head-title { font-size: 0.88rem; }
      .ai-visit-topbtn { padding: 4px 10px; font-size: 0.7rem; }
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

  let bodyEl, inputEl, sendBtn, drawerEl, fabEl;

  function updateFabVisibility() {
    if (!fabEl) return;
    const shouldHide = window.innerWidth <= 640 && window.scrollY <= 320 && !isOpen;
    fabEl.classList.toggle("ai-fab-hidden", shouldHide);
  }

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
    if (isContactSubmitted()) return;
    clearQuickChips();
    clearBookingCards();

    const cityVal = prefillCity || lastDetectedCity || "";
    const card = el("form", { class: "ai-book-card", id: "aiQuickBookForm", novalidate: "novalidate" });

    card.appendChild(el("div", { class: "ai-book-title" }, "بطاقة تنسيق اتصال / معاينة"));
    card.appendChild(el("div", { class: "ai-book-sub" }, "يصلنا طلبك مع ملخص المحادثة مباشرة خلال ثوانٍ"));

    const fName = el("div", { class: "ai-book-field" });
    fName.appendChild(el("label", { for: "aiBookName" }, "الاسم الكريم"));
    const iName = el("input", { id: "aiBookName", type: "text", placeholder: "مثال: خالد العتيبي" });
    fName.appendChild(iName);

    const fContact = el("div", { class: "ai-book-field" });
    fContact.appendChild(el("label", { for: "aiBookContact" }, "رقم الجوال أو البريد الإلكتروني *"));
    const iContact = el("input", { id: "aiBookContact", type: "tel", dir: "ltr", placeholder: "05XXXXXXXX" });
    fContact.appendChild(iContact);

    const fCity = el("div", { class: "ai-book-field" });
    fCity.appendChild(el("label", { for: "aiBookCity" }, "المدينة / موقع المنشأة"));
    const iCity = el("input", { id: "aiBookCity", type: "text", placeholder: "مثال: الرياض أو أي مدينة أخرى", value: cityVal });
    fCity.appendChild(iCity);

    const errEl = el("div", { class: "ai-book-err", id: "aiBookErr", role: "alert" });
    const btn = el("button", { type: "submit", class: "ai-book-submit", id: "aiBookSubmitBtn" }, "إرسال طلب التنسيق");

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
        btn.textContent = "إرسال طلب التنسيق";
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
      "حياك الله! أنا المساعد الذكي لتنسيق الاستفسارات والزيارات.\n\nاسألني عن أنظمتنا المخصّصة وحلول الذكاء الاصطناعي (للمتاجر الإلكترونية والمنشآت)، أو نرتّب اتصالاً أو زيارة — حضورياً في الرياض ومحافظاتها، وعن بُعد في جميع مناطق المملكة:"
    );
    if (history.length > 0) {
      history.forEach(function (m) {
        addMessage(m.role === "user" ? "user" : "bot", m.content);
      });
      if (!isContactSubmitted()) {
        addChips([
          { label: "تنسيق اتصال / معاينة", primary: true, onClick: openBookingFlow }
        ]);
      }
      return;
    }
    if (!isContactSubmitted()) {
      showDefaultChips();
    }
  }

  function showDefaultChips() {
    addChips([
      { label: "تحليل المبيعات والمخزون للمتاجر", onClick: function () { sendAiMessage("عندي متجر إلكتروني وأبغى أحلّل المبيعات والمصروفات والمخزون"); } },
      { label: "ما الخدمات التي تقدّمونها؟", onClick: function () { sendAiMessage("ما الخدمات التي تقدّمونها؟"); } },
      { label: "هل تركّبون مساعداً ذكياً لمنشأتي؟", onClick: function () { sendAiMessage("هل تركّبون مثل هذا المساعد الذكي لموقعي أو واتساب منشأتي؟"); } },
      { label: "تنسيق اتصال / زيارة", primary: true, onClick: function () { openBookingFlow(); } }
    ]);
  }

  function openBookingFlow() {
    if (isContactSubmitted()) {
      addMessage("bot", "تم استلام طلبك مسبقاً وسنتواصل معك قريباً بإذن الله لتأكيد الموعد.");
      return;
    }
    addMessage("bot", "يسعدنا تنسيق اتصال أو زيارة لمنشأتك (حضورياً في الرياض ومحافظاتها، وعن بُعد في جميع مناطق المملكة). عبّئ البيانات أدناه أو اكتب رقم جوالك مباشرة في المحادثة:");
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
      "إشعار فوري: طلب تواصل / معاينة من المساعد الذكي في الموقع!",
      "• الاسم: " + leadName,
      "• المدينة / الموقع: " + leadCity,
      "• وسيلة التواصل: " + contact,
      "• وقت الطلب: " + new Date().toLocaleString("ar-SA"),
      "",
      "نص المحادثة الأخيرة:",
      transcriptSummary || "(تنسيق مباشر عبر البطاقة)"
    ].join("\n");

    const submitViaWeb3Forms = async function () {
      const w3Payload = {
        access_key: DEFAULT_WEB3FORMS_KEY,
        subject: "عميل جديد من المساعد الذكي — " + leadCity + " (" + contact + ")",
        from_name: "المساعد الذكي ومنسّق المعاينات",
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
      return Boolean(res.ok && json.success);
    };

    try {
      if (!contactCfg) {
        try {
          const cfgRes = await fetch("/api/contact-config", { headers: { "Accept": "application/json" } });
          contactCfg = await cfgRes.json().catch(function () { return {}; });
        } catch (_) {
          contactCfg = {};
        }
      }

      let ok = false;
      if (contactCfg && contactCfg.ok && contactCfg.provider === "server") {
        try {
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
        } catch (_) {
          ok = false;
        }
        if (!ok) {
          ok = await submitViaWeb3Forms();
        }
      } else {
        ok = await submitViaWeb3Forms();
      }

      if (ok) {
        clearBookingCards();
        history.push({
          role: "assistant",
          content: "تم استلام بيانات تواصلك وإرسالها مباشرة بنجاح، وسنتواصل معك قريباً لتأكيد موعد الاتصال أو الزيارة."
        });
        if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
        markContactSubmitted();
        const cityTxt = (leadCity && leadCity !== "غير محدد") ? " في " + leadCity : "";
        addMessage(
          "bot",
          "✅ تم استلام طلبك بنجاح (" + contact + ") ووصول ملخص المحادثة مباشرة — يسعدنا التواصل معك قريباً لتنسيق الاتصال أو الزيارة" + cityTxt + " في أقرب وقت يناسبك.",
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
    saveSession();

    const foundContact = extractContact(text);

    isBusy = true;
    sendBtn.disabled = true;
    const typing = addMessage("bot", "المساعد الذكي يكتب الآن...", "typing");

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          messages: history,
          sessionContext: {
            contactSubmitted: isContactSubmitted(),
            city: lastDetectedCity
          }
        })
      });
      const data = await res.json().catch(function () { return {}; });
      typing.remove();

      if (data && data.detectedCity) {
        lastDetectedCity = data.detectedCity;
      }

      const reply = (data && typeof data.reply === "string" && data.reply.trim())
        ? data.reply.trim()
        : "يسعدنا مساعدتك وتنسيق اتصال أو زيارة لمنشأتك! تكرماً اكتب رقم جوالك (مثال: 05XXXXXXXX) أو بريدك الإلكتروني.";
      const badge = (data && data.aiPowered) ? "رد مباشر" : "";

      history.push({ role: "assistant", content: reply });
      if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
      saveSession();
      addMessage("bot", reply, "", badge);

      if (foundContact) {
        await sendLeadEmail({ contact: foundContact, city: lastDetectedCity });
      } else if (data && data.showBookingCard && !isContactSubmitted()) {
        addInlineBookingCard(lastDetectedCity);
      } else if (!isContactSubmitted()) {
        addChips([
          { label: "تنسيق اتصال / معاينة", primary: true, onClick: openBookingFlow }
        ]);
      }
    } catch (_) {
      typing.remove();
      addMessage(
        "bot",
        "تعذّر الاتصال بالمساعد لحظياً. يمكنك كتابة رقم جوالك أو تعبئة البطاقة أدناه لننسّق معك مباشرة."
      );
      if (foundContact) {
        await sendLeadEmail({ contact: foundContact, city: lastDetectedCity });
      } else if (!isContactSubmitted()) {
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

    fabEl = el("button", { type: "button", class: "ai-fab", id: "aiAssistantFab", "aria-label": "فتح المساعد الذكي" });
    fabEl.appendChild(el("span", { class: "ai-fab-dot" }));
    fabEl.appendChild(el("span", null, "اسأل المساعد الذكي"));
    fabEl.addEventListener("click", function () {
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
    sub.appendChild(el("span", { class: "ai-fab-dot", style: "width:7px;height:7px;background:#2D8A6B;" }));
    sub.appendChild(document.createTextNode("متاح الآن • رد مباشر"));
    titles.appendChild(sub);
    info.appendChild(av);
    info.appendChild(titles);

    const actions = el("div", { class: "ai-head-actions" });
    const visitBtn = el("button", { type: "button", class: "ai-visit-topbtn" }, "تنسيق معاينة");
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
      placeholder: "اكتب سؤالك أو رقم جوالك...",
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

    updateFabVisibility();
    document.body.appendChild(fabEl);
    document.body.appendChild(drawerEl);

    window.addEventListener("scroll", updateFabVisibility, { passive: true });
    window.addEventListener("resize", updateFabVisibility, { passive: true });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) closeAssistant();
    });
  }

  function openAssistant(mode) {
    if (!drawerEl) buildWidget();
    isOpen = true;
    drawerEl.classList.add("open");
    updateFabVisibility();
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
    updateFabVisibility();
  }

  window.openAiAssistant = openAssistant;
  window.closeAiAssistant = closeAssistant;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildWidget);
  } else {
    buildWidget();
  }
})();
