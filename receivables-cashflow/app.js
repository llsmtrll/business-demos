(function () {
  "use strict";

  function cleanNumericText(raw) {
    const normalized = String(raw == null ? "" : raw)
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/٫/g, ".")
      .replace(/[^0-9.]/g, "");
    const parts = normalized.split(".");
    return parts.length > 2 ? parts[0] + "." + parts.slice(1).join("") : normalized;
  }
  document.addEventListener("input", (e) => {
    if (e.target && e.target.dataset && e.target.dataset.numInput) {
      const cleaned = cleanNumericText(e.target.value);
      if (cleaned !== e.target.value) e.target.value = cleaned;
    }
  }, true);

  const STORAGE_KEY = "receivables_cashflow_demo_v4";
  const DEFAULT_BRANDING = {
    name: "اسم منشأتك",
    cr: "1010-XXXX-XX",
    vat: "",
    iban: "SAXX-XXXX-XXXX-XXXX-XXXX-XXXX",
    phone: "05X-XXX-XXXX",
    logoDataUrl: ""
  };
  const DEFAULT_LOGO_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h4"/></svg>`;

  function todayPlus(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatHijri(isoStr) {
    if (!isoStr) return "";
    try {
      const d = new Date(isoStr + "T12:00:00");
      return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", {
        day: "numeric", month: "long", year: "numeric"
      })
        .format(d)
        .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 1632))
        .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 1776));
    } catch (_) {
      return "";
    }
  }

  function daysBetweenToday(dateStr) {
    if (!dateStr) return 0;
    const target = new Date(dateStr + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((today - target) / 86400000);
  }

  function nextSequentialId(prefix, list, floor) {
    const maxNum = list.reduce((max, item) => {
      const m = String(item.id || "").match(/(\d+)$/);
      const n = m ? Number(m[1]) : 0;
      return n > max ? n : max;
    }, floor);
    return `${prefix}-${maxNum + 1}`;
  }

  function getSeedData() {
    return {
      branding: { ...DEFAULT_BRANDING },
      startingCash: 25000,
      receivables: [
        {
          id: "INV-401",
          client: "مؤسسة البنيان الحديث للمقاولات",
          contactName: "خالد السبيعي",
          phone: "05X-XXX-0401",
          project: "توريد وتركيب واجهات المرحلة الأولى",
          total: 68000,
          paid: 18000,
          dueDate: todayPlus(-96),
          promiseDate: todayPlus(-12),
          expectedIn30: false,
          stage: "إشعار نهائي",
          notes: "وعد بالسداد قبل أسبوعين ولم يتم التحويل. متأخر جداً ويستنزف السيولة.",
          payments: [
            { date: todayPlus(-65), amount: 18000, method: "تحويل بنكي", ref: "دفعة أولى" }
          ]
        },
        {
          id: "INV-407",
          client: "مؤسسة البنيان الحديث للمقاولات",
          contactName: "خالد السبيعي",
          phone: "05X-XXX-0401",
          project: "أعمال تمديدات إضافية — الملحق الشمالي",
          total: 22000,
          paid: 5000,
          dueDate: todayPlus(-35),
          promiseDate: todayPlus(-2),
          expectedIn30: false,
          stage: "مطالبة رسمية",
          notes: "فاتورة ثانية لنفس العميل — يظهر تجميعها في كشف الحساب الموحّد.",
          payments: [
            { date: todayPlus(-15), amount: 5000, method: "تحويل بنكي", ref: "دفعة جزئية" }
          ]
        },
        {
          id: "INV-402",
          client: "شركة السدير للتطوير العقاري",
          contactName: "طارق العلي",
          phone: "05X-XXX-0402",
          project: "مستخلص أعمال كهرباء وتكييف مبنى المكاتب",
          total: 52000,
          paid: 10000,
          dueDate: todayPlus(-68),
          promiseDate: todayPlus(-4),
          expectedIn30: false,
          stage: "مطالبة رسمية",
          notes: "أُرسلت المطالبة الرسمية لقسم الحسابات بانتظار جدولة الشيك.",
          payments: [
            { date: todayPlus(-40), amount: 10000, method: "شيك", ref: "شيك رقم 1042" }
          ]
        },
        {
          id: "INV-403",
          client: "مصنع النخبة للخرسانة",
          contactName: "ماجد الحربي",
          phone: "05X-XXX-0403",
          project: "صيانة خطوط الإنتاج وتوريد قطع غيار",
          total: 29500,
          paid: 5000,
          dueDate: todayPlus(-42),
          promiseDate: todayPlus(6),
          expectedIn30: true,
          stage: "تذكير ودي",
          notes: "المسؤول المالي أكد التحويل مطلع الأسبوع القادم.",
          payments: [
            { date: todayPlus(-20), amount: 5000, method: "تحويل بنكي", ref: "دفعة تحت الحساب" }
          ]
        },
        {
          id: "INV-404",
          client: "مجمع الواحة التجاري — شمال الرياض",
          phone: "05X-XXX-0404",
          project: "تحديث الإنارة الخارجية ولوحات التوزيع",
          total: 24000,
          paid: 0,
          dueDate: todayPlus(-18),
          promiseDate: todayPlus(10),
          expectedIn30: true,
          stage: "متابعة اعتيادية",
          notes: "فاتورة ضمن مدة السداد الأولى، تحتاج تذكير قبل يوم الاستحقاق الجديد.",
          payments: []
        },
        {
          id: "INV-405",
          client: "استراحات الريف الشمالية",
          phone: "05X-XXX-0405",
          project: "عقد صيانة وقائية نصف سنوي",
          total: 16500,
          paid: 0,
          dueDate: todayPlus(12),
          promiseDate: "",
          expectedIn30: true,
          stage: "متابعة اعتيادية",
          notes: "لم يحن موعد الاستحقاق بعد.",
          payments: []
        },
        {
          id: "INV-406",
          client: "مدارس الأفق الأهلية",
          phone: "05X-XXX-0406",
          project: "صيانة دورية للفصل الدراسي الثاني",
          total: 31000,
          paid: 31000,
          dueDate: todayPlus(-25),
          promiseDate: "",
          expectedIn30: false,
          stage: "محصّل",
          notes: "تم التحصيل بالكامل بحوالة بنكية.",
          payments: [
            { date: todayPlus(-25), amount: 31000, method: "تحويل بنكي", ref: "سداد كامل" }
          ]
        }
      ],
      obligations: [
        { id: "OB-101", title: "رواتب الفنيين والموظفين", category: "رواتب وأجور", dueDate: todayPlus(8), amount: 46000, paid: false },
        { id: "OB-102", title: "دفعة مورد خامات الألمنيوم والكابلات", category: "موردون وخامات", dueDate: todayPlus(14), amount: 34500, paid: false },
        { id: "OB-103", title: "إيجار الورشة والمستودع (ربع سنوي)", category: "إيجار ومرافق", dueDate: todayPlus(21), amount: 18000, paid: false },
        { id: "OB-104", title: "فواتير كهرباء ووقود ونقل ميداني", category: "مصاريف تشغيل", dueDate: todayPlus(26), amount: 9500, paid: false }
      ]
    };
  }

  let state = loadState();
  let activeStatementId = null;
  let activeWaPhone = "";
  let pendingLogoDataUrl = "";

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 3100);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.receivables) && Array.isArray(parsed.obligations)) {
          parsed.branding = { ...DEFAULT_BRANDING, ...(parsed.branding || {}) };
          if (typeof parsed.startingCash !== "number" || Number.isNaN(parsed.startingCash)) {
            parsed.startingCash = 25000;
          }
          parsed.receivables.forEach((r) => {
            if (!Array.isArray(r.payments)) {
              r.payments = Number(r.paid || 0) > 0
                ? [{ date: r.dueDate || todayPlus(0), amount: Number(r.paid || 0), method: "تحويل بنكي", ref: "رصيد سابق" }]
                : [];
            }
          });
          parsed.obligations.forEach((o) => {
            if (typeof o.paid !== "boolean") o.paid = false;
          });
          return parsed;
        }
      }
    } catch (_) {}
    const seed = getSeedData();
    saveState(seed);
    return seed;
  }

  function saveState(data = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      showToast("تنبيه: تعذّر حفظ التغييرات محلياً في المتصفح (قد تكون الذاكرة ممتلئة).");
    }
  }

  const escapeHtml = (str) => String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const csvCell = (v) => {
    let s = String(v == null ? "" : v);
    if (/^[\t\r\n ]*[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };

  function arCount(n, s1, s2, p3, p11) {
    const abs = Math.abs(Math.round(Number(n || 0)));
    if (abs === 1) return s1;
    if (abs === 2) return s2;
    if (abs >= 3 && abs <= 10) return `${abs} ${p3}`;
    return `${abs} ${p11}`;
  }

  const fmtSAR = (n) => `${Math.round(Number(n || 0)).toLocaleString("en-US")} ر.س`;
  const fmtSARHtml = (n) => {
    const v = Math.round(Number(n || 0));
    const sign = v < 0 ? "-" : "";
    return `<span class="money-val"><bdi dir="ltr">${sign}${Math.abs(v).toLocaleString("en-US")}</bdi>&nbsp;<span class="sar-unit">ر.س</span></span>`;
  };
  const ltrHtml = (v) => `<bdi dir="ltr" class="ltr-val">${escapeHtml(v)}</bdi>`;

  function openDirectWhatsapp(phone, text) {
    const raw = String(phone || "").trim();
    const hasMask = /[xX]/.test(raw);
    const digits = raw.replace(/\D/g, "");
    let waTarget = "";
    if (!hasMask && digits.length >= 9) {
      if (digits.startsWith("966")) waTarget = digits;
      else if (digits.startsWith("05") && digits.length === 10) waTarget = "966" + digits.slice(1);
      else if (digits.startsWith("5") && digits.length === 9) waTarget = "966" + digits;
      else waTarget = digits;
    }
    const url = waTarget
      ? `https://wa.me/${waTarget}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    if (!waTarget) {
      showToast("تم فتح واتساب لاختيار جهة الاتصال (الرقم التجريبي مقنّع للخصوصية — أدخل رقماً حقيقياً للإرسال المباشر).");
    }
  }

  function isSafeLogoDataUrl(url) {
    return typeof url === "string" && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(url);
  }

  function applyBrandingUI() {
    const b = state.branding || DEFAULT_BRANDING;
    const isCustom = b.name && b.name.trim() && b.name.trim() !== DEFAULT_BRANDING.name;
    document.getElementById("brandTitleText").textContent = isCustom ? b.name.trim() : "الذمم والسيولة";
    document.getElementById("brandSubText").textContent = isCustom ? "نظام الذمم والتحصيل المخصّص" : "مراقبة التحصيل والتدفق النقدي";
    document.getElementById("topbarBrandSub").innerHTML = isCustom
      ? `مخصّص لـ ${escapeHtml(b.name.trim())}${b.cr ? ` • <span class="nowrap">س.ت: ${ltrHtml(b.cr)}</span>` : ""}`
      : "مثال تطبيقي لحماية السيولة والتحصيل — يُخصّص باسم وهيكلة منشأتك";

    const logoBox = document.getElementById("brandLogoBox");
    if (isSafeLogoDataUrl(b.logoDataUrl)) {
      logoBox.textContent = "";
      const img = document.createElement("img");
      img.src = b.logoDataUrl;
      img.alt = "شعار المنشأة";
      logoBox.appendChild(img);
    } else {
      logoBox.innerHTML = DEFAULT_LOGO_SVG;
    }

    const today = todayPlus(0);
    const hijri = formatHijri(today);
    document.getElementById("topbarDateBadge").innerHTML = `<span class="nowrap">${ltrHtml(today)}</span>${hijri ? ` <span>•</span> <span class="nowrap">${escapeHtml(hijri)}</span>` : ""}`;
  }

  function renderLetterheadHtml(docTitle, docSub, docCode, docDate) {
    const b = state.branding || DEFAULT_BRANDING;
    const hijri = formatHijri(docDate);
    const metaParts = [];
    if (b.cr) metaParts.push(`<span class="nowrap">س.ت: ${ltrHtml(b.cr)}</span>`);
    if (b.vat) metaParts.push(`<span class="nowrap">ضريبي: ${ltrHtml(b.vat)}</span>`);
    if (b.phone) metaParts.push(`<span class="nowrap">جوال: ${ltrHtml(b.phone)}</span>`);
    const safeLogo = isSafeLogoDataUrl(b.logoDataUrl) ? `<img class="letterhead-logo" src="${b.logoDataUrl}" alt="شعار المنشأة" />` : "";
    return `
      <div class="print-head">
        <div class="letterhead-brand">
          ${safeLogo}
          <div>
            <h2 style="color:var(--navy);font-size:1.22rem">${escapeHtml(b.name || DEFAULT_BRANDING.name)} — ${escapeHtml(docTitle)}</h2>
            <p style="font-size:0.8rem;color:var(--muted)">${escapeHtml(docSub)}</p>
            ${metaParts.length ? `<div class="letterhead-meta">${metaParts.join(" • ")}</div>` : ""}
          </div>
        </div>
        <div style="text-align:left">
          <div class="num" style="font-size:1.02rem;font-weight:700;color:var(--emerald-dark)">${ltrHtml(docCode)}</div>
          <div class="num nowrap" style="font-size:0.78rem;color:var(--muted)">${ltrHtml(docDate)}</div>
          ${hijri ? `<div class="nowrap" style="font-size:0.76rem;color:var(--emerald-dark)">${escapeHtml(hijri)}</div>` : ""}
        </div>
      </div>
      ${b.iban ? `<div style="background:#E8F1EE;border:1px solid rgba(15,76,58,0.22);border-radius:8px;padding:7px 12px;font-size:0.8rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px"><strong style="color:var(--emerald-dark)">الآيبان البنكي للتحويل:</strong><span class="num">${ltrHtml(b.iban)}</span></div>` : ""}`;
  }

  function renderLogoPreview(url) {
    const prev = document.getElementById("brLogoPreview");
    if (isSafeLogoDataUrl(url)) {
      prev.textContent = "";
      const img = document.createElement("img");
      img.src = url;
      img.alt = "معاينة الشعار";
      prev.appendChild(img);
    } else {
      prev.textContent = "لا يوجد شعار";
    }
  }

  const remaining = (r) => Math.max(0, Number(r.total || 0) - Number(r.paid || 0));
  const overdueDays = (r) => remaining(r) > 0 ? daysBetweenToday(r.dueDate) : 0;
  const isBrokenPromise = (r) => remaining(r) > 0 && r.promiseDate && daysBetweenToday(r.promiseDate) > 0;

  function agingBucket(r) {
    if (remaining(r) <= 0) return "paid";
    const age = overdueDays(r);
    if (age <= 0) return "current";
    if (age <= 30) return "1-30";
    if (age <= 60) return "31-60";
    if (age <= 90) return "61-90";
    return "90+";
  }

  function stageBadge(stage) {
    const map = {
      "محصّل": "b-ok",
      "متابعة اعتيادية": "b-neutral",
      "تذكير ودي": "b-warn",
      "مطالبة رسمية": "b-high",
      "إشعار نهائي": "b-danger"
    };
    return `<span class="badge ${map[stage] || "b-neutral"}">${escapeHtml(stage)}</span>`;
  }

  function ageBadge(r) {
    const rem = remaining(r);
    if (rem <= 0) return `<span class="badge b-ok">مسدّد</span>`;
    const age = overdueDays(r);
    if (age > 90) return `<span class="badge b-danger">متأخر ${arCount(age, "يوم واحد", "يومين", "أيام", "يوماً")}</span>`;
    if (age > 60) return `<span class="badge b-high">متأخر ${arCount(age, "يوم واحد", "يومين", "أيام", "يوماً")}</span>`;
    if (age > 0) return `<span class="badge b-warn">متأخر ${arCount(age, "يوم واحد", "يومين", "أيام", "يوماً")}</span>`;
    if (age === 0) return `<span class="badge b-warn">يستحق اليوم</span>`;
    return `<span class="badge b-ok">غير مستحق (متبقٍ ${arCount(Math.abs(age), "يوم واحد", "يومان", "أيام", "يوماً")})</span>`;
  }

  const pageTitles = {
    dashboard: "لوحة السيولة والمخاطر",
    register: "سجل الذمم والتحصيل",
    obligations: "الالتزامات النقدية القادمة"
  };

  function switchView(view) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    document.getElementById("pageTitle").textContent = pageTitles[view] || "الذمم والسيولة";
    closeMobileSidebar();
    renderAll();
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  }

  function openModal(id) { document.getElementById(id).classList.add("open"); }
  function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.remove("open", "print-active");
    if (!document.querySelector(".modal-backdrop.print-active")) {
      document.body.classList.remove("has-print-modal");
    }
  }

  function calcMetrics() {
    const open = state.receivables.filter((r) => remaining(r) > 0);
    const totalPending = open.reduce((s, r) => s + remaining(r), 0);
    const over60 = open.filter((r) => overdueDays(r) > 60).reduce((s, r) => s + remaining(r), 0);
    const over60Pct = totalPending ? Math.round((over60 / totalPending) * 100) : 0;

    const startingCash = Number(state.startingCash || 0);
    const expectedIn30 = open.filter((r) => r.expectedIn30).reduce((s, r) => s + remaining(r), 0);
    const out30 = state.obligations
      .filter((o) => !o.paid && daysBetweenToday(o.dueDate) >= -30)
      .reduce((s, o) => s + Number(o.amount || 0), 0);
    const netFlow30 = expectedIn30 - out30;
    const endingCash30 = startingCash + netFlow30;

    const byClient = {};
    open.forEach((r) => {
      byClient[r.client] = (byClient[r.client] || 0) + remaining(r);
    });
    const sortedClients = Object.entries(byClient).sort((a, b) => b[1] - a[1]);
    const top2Sum = sortedClients.slice(0, 2).reduce((s, x) => s + x[1], 0);
    const top2Pct = totalPending ? Math.round((top2Sum / totalPending) * 100) : 0;
    const brokenPromises = open.filter(isBrokenPromise);

    return {
      open, totalPending, over60, over60Pct, startingCash, expectedIn30, out30, netFlow30, endingCash30,
      top2Pct, top2Names: sortedClients.slice(0, 2).map((x) => x[0]), brokenPromises
    };
  }

  function populateClientStatementSelect() {
    const sel = document.getElementById("clientStatementSelect");
    if (!sel) return;
    const prev = sel.value;
    const clients = [...new Set(state.receivables.map((r) => r.client).filter(Boolean))];
    sel.innerHTML = clients.map((c) => {
      const cnt = state.receivables.filter((r) => r.client === c).length;
      return `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${cnt})</option>`;
    }).join("");
    if (clients.includes(prev)) sel.value = prev;
  }

  function renderDashboard() {
    const m = calcMetrics();
    const urgentCount = m.open.filter((r) => overdueDays(r) > 30 || isBrokenPromise(r)).length;
    document.getElementById("overdueBadge").textContent = urgentCount;

    const banner = document.getElementById("cashDeficitBanner");
    if (m.endingCash30 < 0) {
      banner.style.display = "block";
      banner.innerHTML = `إنذار فجوة سيولة: الرصيد الحالي (${fmtSARHtml(m.startingCash)}) + المتحصّلات المتوقعة (${fmtSARHtml(m.expectedIn30)}) لا يغطي الالتزامات غير المدفوعة (${fmtSARHtml(m.out30)}) — عجز متوقّع قدره ${fmtSARHtml(Math.abs(m.endingCash30))}.`;
    } else {
      banner.style.display = "none";
    }

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div>
          <div class="kpi-label">إجمالي المستحقات المعلّقة</div>
          <div class="kpi-value num">${fmtSARHtml(m.totalPending)}</div>
          <div class="kpi-note">${arCount(m.open.length, "مطالبة مفتوحة واحدة", "مطالبتان مفتوحتان", "مطالبات مفتوحة", "مطالبة مفتوحة")}</div>
        </div>
        <div class="kpi-icon ic-blue"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">متأخرات خطرة (+60 يوماً)</div>
          <div class="kpi-value num">${fmtSARHtml(m.over60)}</div>
          <div class="kpi-note ${m.over60 > 0 ? "danger" : "good"}">${ltrHtml(m.over60Pct + "%")} من إجمالي الذمم</div>
        </div>
        <div class="kpi-icon ic-red"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">الرصيد المتوقّع بعد 30 يوماً</div>
          <div class="kpi-value num" style="color:${m.endingCash30 < 0 ? "var(--red)" : "var(--emerald-dark)"}">${fmtSARHtml(m.endingCash30)}</div>
          <div class="kpi-note ${m.endingCash30 < 0 ? "danger" : "good"}">رصيد افتتاحي: ${fmtSARHtml(m.startingCash)}</div>
        </div>
        <div class="kpi-icon ${m.endingCash30 < 0 ? "ic-red" : "ic-emerald"}"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">تركّز الخطر (أعلى عميلين)</div>
          <div class="kpi-value num">${ltrHtml(m.top2Pct + "%")}</div>
          <div class="kpi-note ${m.top2Pct >= 45 ? "danger" : ""}">${m.top2Pct >= 45 ? "اعتماد خطير على عميلين فقط" : "توزيع متوازن للمخاطر"}</div>
        </div>
        <div class="kpi-icon ic-amber"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
      </div>
    `;

    const buckets = [
      { key: "current", label: "غير مستحق بعد (حالي)", color: "#0284c7" },
      { key: "1-30", label: "1–30 يوماً (متأخر)", color: "#059669" },
      { key: "31-60", label: "31–60 يوماً (متأخر)", color: "#d97706" },
      { key: "61-90", label: "61–90 يوماً (مرتفع الخطورة)", color: "#ea580c" },
      { key: "90+", label: "+90 يوماً (خطر تعثّر)", color: "#dc2626" }
    ];
    document.getElementById("agingBars").innerHTML = buckets.map((b) => {
      const sum = m.open.filter((r) => agingBucket(r) === b.key).reduce((s, r) => s + remaining(r), 0);
      const pct = m.totalPending ? Math.round((sum / m.totalPending) * 100) : 0;
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${b.label}</span><span class="num"><strong>${fmtSARHtml(sum)}</strong> (${ltrHtml(pct + "%")})</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${b.color}"></div></div>
        </div>`;
    }).join("");

    const alerts = [];
    m.brokenPromises.forEach((r) => {
      alerts.push({
        danger: true,
        title: `وعد سداد مكسور: ${r.client}`,
        subHtml: `تجاوز الوعد (${ltrHtml(r.promiseDate)}) بـ ${arCount(daysBetweenToday(r.promiseDate), "يوم واحد", "يومين", "أيام", "يوماً")} — المتبقي ${fmtSARHtml(remaining(r))}`,
        id: r.id
      });
    });
    if (m.top2Pct >= 45 && m.top2Names.length) {
      alerts.push({
        danger: true,
        title: `تركّز سيولة مرتفع (${m.top2Pct}%)`,
        subHtml: `معظم المستحقات معلّقة لدى: ${escapeHtml(m.top2Names.join(" و"))}`,
        id: null
      });
    }
    if (m.endingCash30 < 0) {
      alerts.push({
        danger: true,
        title: "عجز سيولة متوقّع خلال 30 يوماً",
        subHtml: `قيمة العجز بعد احتساب الرصيد الحالي: ${fmtSARHtml(Math.abs(m.endingCash30))} — راجع جدول الالتزامات`,
        id: null
      });
    }
    document.getElementById("riskAlerts").innerHTML = alerts.length
      ? alerts.slice(0, 4).map((a) => `
        <div class="alert-item ${a.danger ? "danger" : ""}">
          <div>
            <div class="cell-title">${escapeHtml(a.title)}</div>
            <div class="cell-sub">${a.subHtml}</div>
          </div>
          ${a.id ? `<button class="btn btn-secondary btn-sm" data-statement="${escapeHtml(a.id)}">مطالبة</button>` : `<span class="badge b-danger">مخاطرة</span>`}
        </div>`).join("")
      : `<div class="empty-state">لا توجد إنذارات سيولة خطرة حالياً.</div>`;

    const prio = [...m.open].sort((a, b) => overdueDays(b) - overdueDays(a)).slice(0, 5);
    document.getElementById("priorityBody").innerHTML = prio.length
      ? prio.map((r) => `
        <tr>
          <td data-label="رقم المطالبة" class="num cell-title">${ltrHtml(r.id)}</td>
          <td data-label="العميل / المشروع"><div><div class="cell-title">${escapeHtml(r.client)}</div><div class="cell-sub">${escapeHtml(r.project)}</div></div></td>
          <td data-label="العمر">${ageBadge(r)}</td>
          <td data-label="المتبقي" class="num cell-title">${fmtSARHtml(remaining(r))}</td>
          <td data-label="وعد السداد">${r.promiseDate ? `<div><div class="num">${ltrHtml(r.promiseDate)}</div>${isBrokenPromise(r) ? `<span class="badge b-danger">وعد مكسور</span>` : ""}</div>` : `<span class="cell-sub">لا يوجد</span>`}</td>
          <td data-label="المرحلة">${stageBadge(r.stage)}</td>
          <td data-label="إجراء">
            <div style="display:flex;gap:5px;flex-wrap:nowrap">
              <button class="btn btn-primary btn-sm" data-pay="${escapeHtml(r.id)}">دفعة</button>
              <button class="btn btn-secondary btn-sm" data-statement="${escapeHtml(r.id)}">مطالبة</button>
            </div>
          </td>
        </tr>`).join("")
      : `<tr><td colspan="7" class="empty-state">ممتاز! جميع المطالبات محصّلة بالكامل.</td></tr>`;
  }

  function renderRegister() {
    populateClientStatementSelect();
    const q = document.getElementById("recSearch").value.trim().toLowerCase();
    const filter = document.getElementById("agingFilter").value;
    const list = state.receivables.filter((r) => {
      if (filter === "overdue60" && !(remaining(r) > 0 && overdueDays(r) > 60)) return false;
      if (filter === "broken_promise" && !isBrokenPromise(r)) return false;
      if (["current", "1-30", "31-60", "61-90", "90+", "paid"].includes(filter) && agingBucket(r) !== filter) return false;
      if (q && !`${r.id} ${r.client} ${r.project} ${r.notes}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => overdueDays(b) - overdueDays(a));

    document.getElementById("filteredCount").textContent = list.length;
    document.getElementById("registerTableBody").innerHTML = list.length
      ? list.map((r) => {
        const rem = remaining(r);
        return `
          <tr>
            <td data-label="رقم المطالبة" class="num cell-title">${ltrHtml(r.id)}</td>
            <td data-label="العميل والمشروع"><div><div class="cell-title">${escapeHtml(r.client)}</div><div class="cell-sub">${escapeHtml(r.project)}</div></div></td>
            <td data-label="الاستحقاق"><div><div class="num">${ltrHtml(r.dueDate)}</div><div style="margin-top:3px">${ageBadge(r)}</div></div></td>
            <td data-label="المتبقي / الإجمالي"><div><div class="num cell-title">${fmtSARHtml(rem)}</div><div class="cell-sub num">من أصل ${fmtSARHtml(r.total)}</div></div></td>
            <td data-label="وعد السداد">${r.promiseDate ? `<div><div class="num">${ltrHtml(r.promiseDate)}</div>${isBrokenPromise(r) ? `<span class="badge b-danger">مكسور</span>` : ""}</div>` : `<span class="cell-sub">—</span>`}</td>
            <td data-label="المرحلة">${stageBadge(r.stage)}</td>
            <td data-label="إجراءات">
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                ${rem > 0 ? `<button class="btn btn-primary btn-sm" data-pay="${escapeHtml(r.id)}">دفعة</button>` : ""}
                <button class="btn btn-secondary btn-sm" data-statement="${escapeHtml(r.id)}">كشف</button>
                <button class="btn btn-secondary btn-sm" data-edit="${escapeHtml(r.id)}">تعديل</button>
                <button class="btn btn-danger btn-sm" data-delete="${escapeHtml(r.id)}" title="حذف">&times;</button>
              </div>
            </td>
          </tr>`;
      }).join("")
      : `<tr><td colspan="7" class="empty-state">لا توجد مطالبات مطابقة للبحث.</td></tr>`;
  }

  function renderObligations() {
    const m = calcMetrics();
    const cashInput = document.getElementById("startingCashInput");
    if (cashInput && document.activeElement !== cashInput) cashInput.value = m.startingCash;

    document.getElementById("forecastSummary").innerHTML = `
      <div class="forecast-card"><span>المتحصّلات المتوقعة خلال 30 يوماً</span><strong class="num">${fmtSARHtml(m.expectedIn30)}</strong></div>
      <div class="forecast-card"><span>الالتزامات غير المدفوعة (30 يوماً)</span><strong class="num">${fmtSARHtml(m.out30)}</strong></div>
      <div class="forecast-card ${m.endingCash30 < 0 ? "deficit" : "surplus"}"><span>${m.endingCash30 < 0 ? "العجز النهائي المتوقّع" : "الرصيد النهائي المتوقّع"}</span><strong class="num">${fmtSARHtml(m.endingCash30)}</strong></div>
    `;
    const sorted = [...state.obligations].sort((a, b) => Number(a.paid) - Number(b.paid) || String(a.dueDate).localeCompare(String(b.dueDate)));
    document.getElementById("obligationsTableBody").innerHTML = sorted.length
      ? sorted.map((o) => `
        <tr style="${o.paid ? "opacity:0.65" : ""}">
          <td data-label="الرقم" class="num cell-title">${ltrHtml(o.id)}</td>
          <td data-label="الالتزام" class="cell-title">${escapeHtml(o.title)}</td>
          <td data-label="التصنيف"><span class="badge b-neutral">${escapeHtml(o.category)}</span></td>
          <td data-label="الاستحقاق" class="num">${ltrHtml(o.dueDate)}</td>
          <td data-label="المبلغ" class="num cell-title">${fmtSARHtml(o.amount)}</td>
          <td data-label="الحالة"><span class="badge ${o.paid ? "b-ok" : "b-warn"}">${o.paid ? "مدفوع" : "مستحق"}</span></td>
          <td data-label="إجراءات">
            <div style="display:flex;gap:5px;flex-wrap:nowrap">
              <button class="btn ${o.paid ? "btn-secondary" : "btn-primary"} btn-sm" data-toggle-ob-paid="${escapeHtml(o.id)}">${o.paid ? "تراجع" : "تم السداد"}</button>
              <button class="btn btn-danger btn-sm" data-del-ob="${escapeHtml(o.id)}">&times;</button>
            </div>
          </td>
        </tr>`).join("")
      : `<tr><td colspan="7" class="empty-state">لا توجد التزامات مسجلة حالياً.</td></tr>`;
  }

  function renderAll() {
    applyBrandingUI();
    renderDashboard();
    renderRegister();
    renderObligations();
  }

  function buildEscalationMessage(r, tone) {
    const b = state.branding || DEFAULT_BRANDING;
    const rem = fmtSAR(remaining(r));
    const age = overdueDays(r);
    const ibanLine = b.iban ? `\nالآيبان للتحويل: ${b.iban}` : "";
    const sig = b.name && b.name !== DEFAULT_BRANDING.name ? `\nمع التحية، ${b.name}` : "";
    if (tone === "final") {
      return `إشعار نهائي بسداد مستحق متأخر\nالسادة/ ${r.client}،\nنحيطكم علماً بأن المطالبة رقم (${r.id}) بمبلغ متبقٍ ${rem} عن (${r.project}) متأخرة منذ ${arCount(age, "يوم واحد", "يومين", "أيام", "يوماً")}.\nنرجو إتمام السداد خلال 3 أيام عمل أو إشعارنا بموعد تحويل مؤكد تفادياً لتجميد أي أعمال قادمة واتخاذ الإجراءات النظامية لحفظ الحقوق.${ibanLine}${sig}`;
    }
    if (tone === "formal") {
      return `السلام عليكم ورحمة الله، السادة/ ${r.client}،\nنأمل منكم مراجعة المطالبة المستحقة رقم (${r.id}) الخاصة بـ (${r.project}).\nالمبلغ المتبقي للسداد: ${rem} (تاريخ الاستحقاق: ${r.dueDate}${age > 0 ? ` — متأخرة ${arCount(age, "يوم واحد", "يومين", "أيام", "يوماً")}` : ""}).\nنرجو إفادتنا بموعد التحويل البنكي لإقفال الرصيد وتحديث كشف الحساب.${ibanLine}${sig}`;
    }
    const greeting = r.contactName && r.contactName.trim()
      ? `السلام عليكم أستاذ/ ${r.contactName.trim()} (${r.client})،`
      : `السلام عليكم السادة/ ${r.client}،`;
    return `${greeting}\nنودّ تذكيركم بلطف بالمطالبة رقم (${r.id}) الخاصة بـ (${r.project}) بمبلغ متبقٍ قدره ${rem}.\nشاكرين لكم حسن تعاونكم وتأكيد موعد السداد عند التيسّر.${ibanLine}${sig}`;
  }

  function openStatementModal(id) {
    const r = state.receivables.find((x) => x.id === id);
    if (!r) return;
    activeStatementId = id;
    activeWaPhone = r.phone || "";
    const defaultTone = overdueDays(r) > 60 ? "final" : overdueDays(r) > 30 ? "formal" : "friendly";
    document.getElementById("printModalTitle").textContent = `كشف مطالبة (${r.id}) ورسالة تحصيل متدرجة`;
    document.getElementById("waToneRow").style.display = "flex";
    document.getElementById("waToneSelect").value = defaultTone;

    const payments = Array.isArray(r.payments) ? [...r.payments].sort((a, b) => String(a.date).localeCompare(String(b.date))) : [];
    const payHistoryHtml = payments.length
      ? `<div>
          <div class="print-section-title">سجل الدفعات المحصّلة (${payments.length})</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>التاريخ</th><th>طريقة السداد</th><th>المرجع / البيان</th><th>المبلغ</th></tr></thead>
              <tbody>${payments.map((p) => `<tr><td class="num">${ltrHtml(p.date)}</td><td>${escapeHtml(p.method || "تحويل بنكي")}</td><td>${escapeHtml(p.ref || "—")}</td><td class="num"><strong>${fmtSARHtml(p.amount)}</strong></td></tr>`).join("")}</tbody>
            </table>
          </div>
        </div>`
      : `<div style="font-size:0.8rem;color:var(--muted)">لا توجد دفعات محصّلة مسجّلة لهذه المطالبة حتى الآن.</div>`;

    document.getElementById("printContent").innerHTML = `
      <div class="print-doc">
        ${renderLetterheadHtml("كشف مطالبة مالية", "ملخص رصيد مطالبة وسجل الدفعات", r.id, todayPlus(0))}
        <div class="print-grid">
          <div class="print-row"><strong>العميل:</strong><span>${escapeHtml(r.client)}</span></div>
          <div class="print-row"><strong>الجوال:</strong><span class="num">${ltrHtml(r.phone || "—")}</span></div>
          <div class="print-row"><strong>المشروع:</strong><span>${escapeHtml(r.project)}</span></div>
          <div class="print-row"><strong>تاريخ الاستحقاق:</strong><span class="num">${ltrHtml(r.dueDate)} (${escapeHtml(formatHijri(r.dueDate))})</span></div>
          <div class="print-row"><strong>إجمالي المطالبة:</strong><span class="num">${fmtSARHtml(r.total)}</span></div>
          <div class="print-row"><strong>المحصّل سابقاً:</strong><span class="num">${fmtSARHtml(r.paid)}</span></div>
          <div class="print-row"><strong>المبلغ المتبقي:</strong><strong class="num" style="color:var(--red)">${fmtSARHtml(remaining(r))}</strong></div>
          <div class="print-row"><strong>مرحلة المتابعة:</strong><span>${escapeHtml(r.stage)}</span></div>
        </div>
        ${payHistoryHtml}
        ${r.notes ? `<div style="background:#f8fafc;border-right:3px solid var(--emerald);padding:10px 12px;border-radius:8px;font-size:0.84rem"><strong>ملاحظات المتابعة:</strong> ${escapeHtml(r.notes)}</div>` : ""}
      </div>`;
    document.getElementById("waPreviewText").value = buildEscalationMessage(r, defaultTone);
    document.body.classList.add("has-print-modal");
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function openClientStatement(clientName) {
    const items = state.receivables
      .filter((r) => r.client === clientName)
      .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
    if (!items.length) return;

    activeStatementId = null;
    activeWaPhone = items[0].phone || "";
    const totalBilled = items.reduce((s, r) => s + Number(r.total || 0), 0);
    const totalPaid = items.reduce((s, r) => s + Number(r.paid || 0), 0);
    const totalBalance = items.reduce((s, r) => s + remaining(r), 0);
    const over60 = items.filter((r) => remaining(r) > 0 && overdueDays(r) > 60).reduce((s, r) => s + remaining(r), 0);

    const allPayments = [];
    items.forEach((r) => {
      (r.payments || []).forEach((p) => {
        allPayments.push({ invId: r.id, ...p });
      });
    });
    allPayments.sort((a, b) => String(a.date).localeCompare(String(b.date)));

    document.getElementById("printModalTitle").textContent = `كشف حساب عميل موحّد: ${clientName}`;
    document.getElementById("waToneRow").style.display = "none";

    document.getElementById("printContent").innerHTML = `
      <div class="print-doc">
        ${renderLetterheadHtml("كشف حساب عميل موحّد", `العميل: ${clientName}`, `STMT-${items.length}`, todayPlus(0))}
        <div class="client-kpis">
          <div class="client-kpi"><span>إجمالي الفواتير</span><strong class="num">${fmtSARHtml(totalBilled)}</strong></div>
          <div class="client-kpi"><span>إجمالي المحصّل</span><strong class="num" style="color:var(--emerald-dark)">${fmtSARHtml(totalPaid)}</strong></div>
          <div class="client-kpi"><span>صافي الرصيد المستحق</span><strong class="num" style="color:${totalBalance > 0 ? "var(--red)" : "var(--emerald-dark)"}">${fmtSARHtml(totalBalance)}</strong></div>
          <div class="client-kpi"><span>متأخر (+60 يوماً)</span><strong class="num" style="color:${over60 > 0 ? "var(--red)" : "var(--navy)"}">${fmtSARHtml(over60)}</strong></div>
        </div>
        <div>
          <div class="print-section-title">تفصيل المطالبات والفواتير (${items.length})</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>الرقم</th><th>المشروع / البيان</th><th>الاستحقاق</th><th>الإجمالي</th><th>المحصّل</th><th>المتبقي</th><th>الحالة</th></tr></thead>
              <tbody>
                ${items.map((r) => `
                  <tr>
                    <td class="num"><strong>${ltrHtml(r.id)}</strong></td>
                    <td>${escapeHtml(r.project)}</td>
                    <td class="num">${ltrHtml(r.dueDate)}</td>
                    <td class="num">${fmtSARHtml(r.total)}</td>
                    <td class="num">${fmtSARHtml(r.paid)}</td>
                    <td class="num"><strong>${fmtSARHtml(remaining(r))}</strong></td>
                    <td>${escapeHtml(r.stage)}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div class="print-section-title">سجل الدفعات الموحّد (${allPayments.length})</div>
          ${allPayments.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th>التاريخ</th><th>المطالبة</th><th>الطريقة</th><th>المرجع</th><th>المبلغ</th></tr></thead>
              <tbody>
                ${allPayments.map((p) => `<tr><td class="num">${ltrHtml(p.date)}</td><td class="num">${ltrHtml(p.invId)}</td><td>${escapeHtml(p.method || "تحويل بنكي")}</td><td>${escapeHtml(p.ref || "—")}</td><td class="num"><strong>${fmtSARHtml(p.amount)}</strong></td></tr>`).join("")}
              </tbody>
            </table>
          </div>` : `<div style="font-size:0.8rem;color:var(--muted)">لا توجد دفعات مسجلة حتى الآن.</div>`}
        </div>
      </div>`;

    const b = state.branding || DEFAULT_BRANDING;
    const openLines = items.filter((r) => remaining(r) > 0).map((r) => `- ${r.id} (${r.project}): متبقٍ ${fmtSAR(remaining(r))} [استحقاق ${r.dueDate}]`);
    document.getElementById("waPreviewText").value =
      `السلام عليكم السادة/ ${clientName}،\n` +
      `نرسل لكم ملخص كشف الحساب الموحّد بتاريخ ${todayPlus(0)} (${formatHijri(todayPlus(0))}):\n` +
      `• إجمالي الفواتير: ${fmtSAR(totalBilled)}\n` +
      `• إجمالي المحصّل: ${fmtSAR(totalPaid)}\n` +
      `• صافي الرصيد المستحق: ${fmtSAR(totalBalance)}\n` +
      (openLines.length ? `\nالفواتير المفتوحة:\n${openLines.join("\n")}` : "") +
      (b.iban ? `\n\nالآيبان البنكي للتحويل: ${b.iban}` : "");

    document.body.classList.add("has-print-modal");
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function openRecModal(r = null) {
    document.getElementById("recModalTitle").textContent = r ? `تعديل المطالبة ${r.id}` : "إضافة مطالبة جديدة";
    document.getElementById("rcId").value = r ? r.id : "";
    document.getElementById("rcClient").value = r ? r.client : "";
    document.getElementById("rcContactName").value = r ? (r.contactName || "") : "";
    document.getElementById("rcPhone").value = r ? r.phone : "";
    document.getElementById("rcProject").value = r ? r.project : "";
    document.getElementById("rcTotal").value = r ? r.total : "";
    document.getElementById("rcPaid").value = r ? r.paid : 0;
    document.getElementById("rcDueDate").value = r ? r.dueDate : todayPlus(14);
    document.getElementById("rcPromiseDate").value = r ? (r.promiseDate || "") : "";
    document.getElementById("rcExpectedIn30").value = r ? (r.expectedIn30 ? "yes" : "no") : "yes";
    document.getElementById("rcStage").value = r ? r.stage : "متابعة اعتيادية";
    document.getElementById("rcNotes").value = r ? r.notes : "";
    openModal("recModal");
  }

  function openPayModal(id) {
    const r = state.receivables.find((x) => x.id === id);
    if (!r) return;
    const rem = remaining(r);
    document.getElementById("payRecId").value = id;
    document.getElementById("paySummary").innerHTML = `<strong>${escapeHtml(r.client)}</strong> (${ltrHtml(r.id)})<br/>المبلغ المتبقي حالياً: <strong class="num" style="color:var(--red)">${fmtSARHtml(rem)}</strong>`;
    document.getElementById("payAmount").value = rem;
    document.getElementById("payMethod").value = "تحويل بنكي";
    document.getElementById("payNote").value = "";
    openModal("payModal");
  }

  function openBrandingModal() {
    const b = state.branding || DEFAULT_BRANDING;
    document.getElementById("brName").value = b.name || "";
    document.getElementById("brCr").value = b.cr || "";
    document.getElementById("brVat").value = b.vat || "";
    document.getElementById("brIban").value = b.iban || "";
    document.getElementById("brPhone").value = b.phone || "";
    document.getElementById("brLogoFile").value = "";
    pendingLogoDataUrl = b.logoDataUrl || "";
    renderLogoPreview(pendingLogoDataUrl);
    openModal("brandingModal");
  }

  function exportCsv() {
    const headers = ["الرقم", "العميل", "الجوال", "المشروع", "الإجمالي", "المحصّل", "المتبقي", "تاريخ الاستحقاق", "عمر التأخير (يوم)", "وعد السداد", "المرحلة", "عدد الدفعات", "ملاحظات"];
    const rows = state.receivables.map((r) => [
      r.id, r.client, r.phone, r.project,
      Number(r.total) || 0, Number(r.paid) || 0, Number(remaining(r)) || 0,
      r.dueDate, Math.max(0, Number(overdueDays(r)) || 0), r.promiseDate || "", r.stage, (r.payments || []).length, r.notes
    ]);
    const filename = `receivables-cashflow-${todayPlus(0)}.xlsx`;
    if (typeof window.exportToXlsx === "function") {
      window.exportToXlsx({ filename, sheetName: "الذمم والسيولة", headers, rows });
      showToast("تم تصدير ملف Excel (.xlsx) بنجاح");
      return;
    }
    const csv = "\uFEFF" + [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receivables-cashflow-${todayPlus(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير سجل الذمم");
  }

  /* Events */
  document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);
  document.getElementById("gotoRegisterBtn").addEventListener("click", () => switchView("register"));
  document.getElementById("newRecBtn").addEventListener("click", () => openRecModal(null));
  document.getElementById("openBrandingBtn").addEventListener("click", openBrandingModal);
  document.getElementById("openClientStatementBtn").addEventListener("click", () => {
    const client = document.getElementById("clientStatementSelect").value;
    if (client) openClientStatement(client);
  });
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = getSeedData();
    saveState();
    renderAll();
    showToast("تمت إعادة ضبط البيانات التجريبية بنجاح");
  });

  document.getElementById("brLogoFile").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 180;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        pendingLogoDataUrl = canvas.toDataURL("image/png");
        renderLogoPreview(pendingLogoDataUrl);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
  document.getElementById("clearLogoBtn").addEventListener("click", () => {
    pendingLogoDataUrl = "";
    document.getElementById("brLogoFile").value = "";
    renderLogoPreview("");
  });
  document.getElementById("resetBrandingBtn").addEventListener("click", () => {
    state.branding = { ...DEFAULT_BRANDING };
    pendingLogoDataUrl = "";
    saveState();
    closeModal("brandingModal");
    renderAll();
    showToast("تمت استعادة الهوية الافتراضية");
  });
  document.getElementById("brandingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.branding = {
      name: document.getElementById("brName").value.trim() || DEFAULT_BRANDING.name,
      cr: document.getElementById("brCr").value.trim(),
      vat: document.getElementById("brVat").value.trim(),
      iban: document.getElementById("brIban").value.trim(),
      phone: document.getElementById("brPhone").value.trim(),
      logoDataUrl: pendingLogoDataUrl
    };
    saveState();
    closeModal("brandingModal");
    renderAll();
    showToast(`تم تطبيق هوية «${state.branding.name}» على النظام والطباعة`);
  });

  document.getElementById("startingCashInput").addEventListener("input", (e) => {
    const parsed = Number(e.target.value);
    state.startingCash = Number.isFinite(parsed) ? parsed : 0;
    saveState();
    renderDashboard();
    renderObligations();
  });

  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.id); });
  });

  ["recSearch", "agingFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderRegister);
    document.getElementById(id).addEventListener("change", renderRegister);
  });

  function syncPaidFromPayments(r) {
    const sum = (Array.isArray(r.payments) ? r.payments : []).reduce((s, p) => s + Number(p.amount || 0), 0);
    r.paid = Math.min(Number(r.total || 0), Math.max(0, sum));
  }

  document.getElementById("recForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const existingId = document.getElementById("rcId").value;
    const existing = existingId ? state.receivables.find((x) => x.id === existingId) : null;
    const total = Math.max(0, Number(document.getElementById("rcTotal").value || 0));
    const inputPaid = Math.min(total, Math.max(0, Number(document.getElementById("rcPaid").value || 0)));
    let payments = existing ? [...(existing.payments || [])] : [];
    if (!existing && inputPaid > 0) {
      payments = [{ date: todayPlus(0), amount: inputPaid, method: "تحويل بنكي", ref: "دفعة عند الإنشاء" }];
    } else if (existing) {
      const currentSum = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
      const diff = inputPaid - currentSum;
      if (Math.abs(diff) >= 1) {
        payments.push({ date: todayPlus(0), amount: diff, method: "تسوية يدوية", ref: "تعديل رصيد المحصّل" });
      }
    }
    const payload = {
      id: existingId || nextSequentialId("INV", state.receivables, 407),
      client: document.getElementById("rcClient").value.trim(),
      contactName: document.getElementById("rcContactName").value.trim(),
      phone: document.getElementById("rcPhone").value.trim(),
      project: document.getElementById("rcProject").value.trim(),
      total,
      paid: inputPaid,
      dueDate: document.getElementById("rcDueDate").value,
      promiseDate: document.getElementById("rcPromiseDate").value,
      expectedIn30: document.getElementById("rcExpectedIn30").value === "yes",
      stage: inputPaid >= total ? "محصّل" : document.getElementById("rcStage").value,
      notes: document.getElementById("rcNotes").value.trim(),
      payments
    };
    syncPaidFromPayments(payload);
    if (existingId) {
      const idx = state.receivables.findIndex((x) => x.id === existingId);
      if (idx >= 0) state.receivables[idx] = payload;
      showToast(`تم تحديث المطالبة ${payload.id}`);
    } else {
      state.receivables.unshift(payload);
      showToast(`تمت إضافة المطالبة ${payload.id}`);
    }
    saveState();
    closeModal("recModal");
    renderAll();
  });

  document.getElementById("payForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("payRecId").value;
    const r = state.receivables.find((x) => x.id === id);
    if (!r) return;
    const amt = Number(document.getElementById("payAmount").value || 0);
    const appliedAmt = Math.min(remaining(r), Math.max(0, amt));
    const method = document.getElementById("payMethod").value || "تحويل بنكي";
    const note = document.getElementById("payNote").value.trim();
    if (appliedAmt <= 0) return;

    if (!Array.isArray(r.payments)) r.payments = [];
    r.payments.push({ date: todayPlus(0), amount: appliedAmt, method, ref: note || "دفعة محصّلة" });
    syncPaidFromPayments(r);
    state.startingCash = Math.max(0, Number(state.startingCash || 0) + appliedAmt);
    if (remaining(r) <= 0) {
      r.stage = "محصّل";
      r.expectedIn30 = false;
    }
    if (note) {
      r.notes = (r.notes ? r.notes + " | " : "") + `[${todayPlus(0)}] ${method} ${fmtSAR(appliedAmt)}: ${note}`;
    }
    saveState();
    closeModal("payModal");
    renderAll();
    showToast(remaining(r) <= 0 ? `تم إقفال المطالبة ${id} وإضافة ${fmtSAR(appliedAmt)} للرصيد البنكي` : `تم تسجيل دفعة ${fmtSAR(appliedAmt)} وتحديث الرصيد البنكي`);
  });

  document.getElementById("obForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const ob = {
      id: nextSequentialId("OB", state.obligations, 104),
      title: document.getElementById("obTitle").value.trim(),
      category: document.getElementById("obCategory").value,
      dueDate: document.getElementById("obDueDate").value,
      amount: Math.max(0, Number(document.getElementById("obAmount").value || 0)),
      paid: false
    };
    state.obligations.push(ob);
    e.target.reset();
    document.getElementById("obDueDate").value = todayPlus(15);
    saveState();
    renderAll();
    showToast(`تمت إضافة الالتزام ${ob.id}`);
  });

  document.getElementById("waToneSelect").addEventListener("change", (e) => {
    const r = state.receivables.find((x) => x.id === activeStatementId);
    if (r) document.getElementById("waPreviewText").value = buildEscalationMessage(r, e.target.value);
  });

  document.getElementById("doPrintBtn").addEventListener("click", () => window.print());
  document.getElementById("openWaDirectBtn").addEventListener("click", () => {
    openDirectWhatsapp(activeWaPhone, document.getElementById("waPreviewText").value);
  });
  document.getElementById("copyWaBtn").addEventListener("click", async () => {
    const text = document.getElementById("waPreviewText").value;
    try {
      await navigator.clipboard.writeText(text);
      showToast("تم نسخ رسالة المطالبة — يمكنك لصقها مباشرة في واتساب");
    } catch (_) {
      window.prompt("انسخ الرسالة التالية:", text);
    }
  });

  document.body.addEventListener("click", (e) => {
    const payBtn = e.target.closest("[data-pay]");
    if (payBtn) { openPayModal(payBtn.dataset.pay); return; }
    const stBtn = e.target.closest("[data-statement]");
    if (stBtn) { openStatementModal(stBtn.dataset.statement); return; }
    const editBtn = e.target.closest("[data-edit]");
    if (editBtn) {
      const r = state.receivables.find((x) => x.id === editBtn.dataset.edit);
      if (r) openRecModal(r);
      return;
    }
    const delBtn = e.target.closest("[data-delete]");
    if (delBtn) {
      const id = delBtn.dataset.delete;
      if (!window.confirm(`هل أنت متأكد من حذف المطالبة ${id}؟`)) return;
      state.receivables = state.receivables.filter((x) => x.id !== id);
      saveState();
      renderAll();
      showToast(`تم حذف المطالبة ${id}`);
      return;
    }
    const toggleObBtn = e.target.closest("[data-toggle-ob-paid]");
    if (toggleObBtn) {
      const o = state.obligations.find((x) => x.id === toggleObBtn.dataset.toggleObPaid);
      if (o) {
        if (!o.paid) {
          const delta = Number(o.amount || 0);
          o.cashDelta = delta;
          o.paid = true;
          state.startingCash = Number(state.startingCash || 0) - delta;
          showToast(`تم سداد الالتزام ${o.id} وخصم ${fmtSAR(delta)} من الرصيد البنكي`);
        } else {
          o.paid = false;
          state.startingCash = Number(state.startingCash || 0) + Number(o.cashDelta || 0);
          o.cashDelta = 0;
          showToast(`تمت إعادة الالتزام ${o.id} إلى مستحق واسترجاع الرصيد`);
        }
        saveState();
        renderAll();
      }
      return;
    }
    const delObBtn = e.target.closest("[data-del-ob]");
    if (delObBtn) {
      const id = delObBtn.dataset.delOb;
      if (!window.confirm(`هل أنت متأكد من حذف الالتزام ${id}؟`)) return;
      state.obligations = state.obligations.filter((x) => x.id !== id);
      saveState();
      renderAll();
      showToast(`تم حذف الالتزام ${id}`);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      ["brandingModal", "recModal", "payModal", "printModal"].forEach(closeModal);
      closeMobileSidebar();
    }
  });

  document.getElementById("obDueDate").value = todayPlus(15);
  renderAll();
})();
