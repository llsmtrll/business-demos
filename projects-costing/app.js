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

  const STORAGE_KEY = "projects_costing_demo_v3";
  const COST_CATS = ["مواد وخامات", "عمالة ويوميات", "مقاولو باطن", "معدات ونقل", "هالك ونثريات"];
  const DEFAULT_BRANDING = {
    name: "اسم منشأتك",
    cr: "1010-XXXX-XX",
    vat: "",
    iban: "SAXX-XXXX-XXXX-XXXX-XXXX-XXXX",
    phone: "05X-XXX-XXXX",
    logoDataUrl: ""
  };
  const DEFAULT_LOGO_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01"/><path d="M9 13v.01"/><path d="M9 17v.01"/></svg>`;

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

  function daysUntil(dateStr) {
    if (!dateStr) return 9999;
    const target = new Date(dateStr + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / 86400000);
  }

  function nextId(prefix, list, floor) {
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
      projects: [
        { id: "PRJ-701", name: "تشطيب وتكييف مبنى إداري — حي الملقا", client: "شركة الأفق للتطوير", phone: "05X-XXX-0501", contractValue: 260000, budget: 190000, progress: 52, status: "نشط" },
        { id: "PRJ-702", name: "توريد وتركيب واجهات ألمنيوم — حي الياسمين", client: "مجمع الشمال التجاري", phone: "05X-XXX-0502", contractValue: 145000, budget: 105000, progress: 65, status: "نشط" },
        { id: "PRJ-703", name: "أعمال خرسانة وأسوار مستودع — ملهم", client: "مستودعات الرمال الحديثة", phone: "05X-XXX-0503", contractValue: 185000, budget: 140000, progress: 40, status: "نشط" },
        { id: "PRJ-704", name: "صيانة وتطوير مجمّع تجاري — ثادق", client: "مجموعة السدير العقارية", phone: "05X-XXX-0504", contractValue: 98000, budget: 72000, progress: 100, status: "مكتمل" }
      ],
      expenses: [
        { id: "EX-801", projectId: "PRJ-701", category: "مواد وخامات", desc: "دكت ومواسير نحاس وعوازل حرارية", date: todayPlus(-18), amount: 64000 },
        { id: "EX-802", projectId: "PRJ-701", category: "مقاولو باطن", desc: "مستخلص PC-903 — مؤسسة الإتقان لأعمال الجبس", date: todayPlus(-11), amount: 42000, certId: "PC-903" },
        { id: "EX-803", projectId: "PRJ-701", category: "عمالة ويوميات", desc: "يوميات عمالة إضافية ومقاولة تركيب", date: todayPlus(-5), amount: 29000 },
        { id: "EX-804", projectId: "PRJ-701", category: "هالك ونثريات", desc: "إعادة تنفيذ جزء من التمديدات ومشتريات عاجلة", date: todayPlus(-2), amount: 14500 },
        { id: "EX-805", projectId: "PRJ-702", category: "مواد وخامات", desc: "قطاعات ألمنيوم وزجاج مزدوج", date: todayPlus(-15), amount: 46000 },
        { id: "EX-806", projectId: "PRJ-702", category: "معدات ونقل", desc: "رافعة سقالات ونقل للموقع", date: todayPlus(-7), amount: 14000 },
        { id: "EX-807", projectId: "PRJ-703", category: "مواد وخامات", desc: "خرسانة وحديد تسليح للقواعد والسور", date: todayPlus(-9), amount: 52000 },
        { id: "EX-808", projectId: "PRJ-703", category: "معدات ونقل", desc: "حفّار ونقل مخلفات حفر", date: todayPlus(-4), amount: 21000 },
        { id: "EX-809", projectId: "PRJ-704", category: "مواد وخامات", desc: "أعمال كهرباء وإنارة ودهانات نهائية", date: todayPlus(-24), amount: 69500 }
      ],
      certs: [
        { id: "PC-901", projectId: "PRJ-701", type: "مستخلص مالك", desc: "المستخلص رقم 1 — تأسيسات التكييف والكهرباء", date: todayPlus(-14), previousWork: 0, workValue: 95000, advancePct: 10, retentionPct: 10, retentionReleaseDate: todayPlus(90), retentionReleased: false, vatRate: 0.15, vatMode: "zatca" },
        { id: "PC-902", projectId: "PRJ-702", type: "مستخلص مالك", desc: "المستخلص رقم 2 — توريد وتركيب الواجهة الشرقية", date: todayPlus(-6), previousWork: 45000, workValue: 68000, advancePct: 10, retentionPct: 10, retentionReleaseDate: todayPlus(14), retentionReleased: false, vatRate: 0.15, vatMode: "zatca" },
        { id: "PC-903", projectId: "PRJ-701", type: "مستخلص مقاول باطن", subcontractor: "مؤسسة الإتقان لأعمال الجبس", desc: "مستخلص أعمال الجبس — المرحلة الأولى", date: todayPlus(-11), previousWork: 0, workValue: 42000, advancePct: 0, retentionPct: 10, retentionReleaseDate: todayPlus(60), retentionReleased: false, vatRate: 0, vatMode: "zatca" }
      ]
    };
  }

  let state = loadState();
  let activeCertId = null;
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
        if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.expenses) && Array.isArray(parsed.certs)) {
          parsed.branding = { ...DEFAULT_BRANDING, ...(parsed.branding || {}) };
          parsed.certs.forEach((c) => {
            if (typeof c.previousWork !== "number") c.previousWork = 0;
            if (!c.retentionReleaseDate) c.retentionReleaseDate = todayPlus(180);
            if (typeof c.retentionReleased !== "boolean") c.retentionReleased = false;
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

  const escapeHtml = (s) => String(s == null ? "" : s)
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
  const fmtExact = (n) => `${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س`;
  const fmtSARHtml = (n) => {
    const v = Math.round(Number(n || 0));
    const sign = v < 0 ? "-" : "";
    return `<span class="money-val"><bdi dir="ltr">${sign}${Math.abs(v).toLocaleString("en-US")}</bdi>&nbsp;<span class="sar-unit">ر.س</span></span>`;
  };
  const fmtExactHtml = (n) => {
    const v = Number(n || 0);
    const sign = v < 0 ? "-" : "";
    const abs = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `<span class="money-val"><bdi dir="ltr">${sign}${abs}</bdi>&nbsp;<span class="sar-unit">ر.س</span></span>`;
  };
  const ltrHtml = (v) => `<bdi dir="ltr" class="ltr-val">${escapeHtml(v)}</bdi>`;
  const projById = (id) => state.projects.find((p) => p.id === id);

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
    document.getElementById("brandTitleText").textContent = isCustom ? b.name.trim() : "المشاريع والتكلفة";
    document.getElementById("brandSubText").textContent = isCustom ? "نظام المشاريع والمستخلصات المخصّص" : "الميزانية والمستخلصات ومراكز التكلفة";
    document.getElementById("topbarBrandSub").innerHTML = isCustom
      ? `مخصّص لـ ${escapeHtml(b.name.trim())}${b.cr ? ` • <span class="nowrap">س.ت: ${ltrHtml(b.cr)}</span>` : ""}`
      : "مثال تطبيقي لرقابة تكلفة المشاريع والمستخلصات — يُخصّص باسم وهيكلة منشأتك";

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
          <div class="num" style="font-size:1.02rem;font-weight:700;color:var(--indigo)">${ltrHtml(docCode)}</div>
          <div class="num nowrap" style="font-size:0.78rem;color:var(--muted)">${ltrHtml(docDate)}</div>
          ${hijri ? `<div class="nowrap" style="font-size:0.76rem;color:var(--indigo)">${escapeHtml(hijri)}</div>` : ""}
        </div>
      </div>
      ${b.iban ? `<div style="background:#E8F1EE;border:1px solid rgba(15,76,58,0.22);border-radius:8px;padding:7px 12px;font-size:0.8rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px"><strong style="color:var(--indigo-dark)">الآيبان البنكي للتحويل:</strong><span class="num">${ltrHtml(b.iban)}</span></div>` : ""}`;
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

  function projectSpent(projectId) {
    return state.expenses.filter((e) => e.projectId === projectId).reduce((s, e) => s + Number(e.amount || 0), 0);
  }

  function projectStats(p) {
    const spent = projectSpent(p.id);
    const budget = Math.max(0, Number(p.budget || 0));
    const contract = Math.max(0, Number(p.contractValue || 0));
    const spendPct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    const progress = Math.min(100, Math.max(0, Number(p.progress || 0)));
    const gap = spendPct - progress;

    let projectedFinal = spent;
    let isBleeding = false;

    if (p.status === "مكتمل") {
      projectedFinal = spent;
      isBleeding = false;
    } else if (progress <= 0) {
      projectedFinal = Math.max(budget, spent);
      isBleeding = spent > budget * 0.25;
    } else {
      const budgetBase = budget + Math.max(0, spent - budget * (progress / 100));
      const cpiBase = spent / (progress / 100);
      const w = Math.min(1, Math.max(0, (progress - 5) / 20));
      projectedFinal = Math.max(spent, (1 - w) * budgetBase + w * cpiBase);
      isBleeding = progress < 15 ? (spent > budget || gap >= 20) : (gap >= 10 || spent > budget);
    }

    const projectedOverrun = Math.max(0, projectedFinal - budget);
    const projectedProfit = contract - projectedFinal;
    return { spent, spendPct, progress, gap, projectedFinal, projectedOverrun, projectedProfit, isBleeding: p.status === "نشط" && isBleeding };
  }

  function calcCert(c) {
    const prevWork = Math.max(0, Number(c.previousWork || 0));
    const work = Math.max(0, Number(c.workValue || 0));
    const cumulative = prevWork + work;
    const adv = work * (Math.max(0, Number(c.advancePct || 0)) / 100);
    const ret = work * (Math.max(0, Number(c.retentionPct || 0)) / 100);
    const vatRate = Math.max(0, Number(c.vatRate || 0));
    const vatMode = c.vatMode || "zatca";

    let taxable = 0;
    let vat = 0;
    let net = 0;

    if (vatMode === "after_retention") {
      taxable = Math.max(0, work - adv - ret);
      vat = taxable * vatRate;
      net = taxable + vat;
    } else {
      taxable = Math.max(0, work - adv);
      vat = taxable * vatRate;
      net = Math.max(0, work - adv - ret) + vat;
    }
    return { prevWork, work, cumulative, adv, ret, taxable, vat, net, vatMode };
  }

  function buildCertWhatsappText(c) {
    const t = calcCert(c);
    const p = projById(c.projectId) || { name: "—", contractValue: 0 };
    const b = state.branding || DEFAULT_BRANDING;
    const pct = p.contractValue > 0 ? Math.round((t.cumulative / p.contractValue) * 100) : 0;
    return (
      `ملخص ${c.type} — ${c.id}\n` +
      `المشروع: ${p.name}\n` +
      `البيان: ${c.desc}\n` +
      `الأعمال السابقة: ${fmtExact(t.prevWork)}\n` +
      `الأعمال الحالية: ${fmtExact(t.work)}\n` +
      `الإجمالي التراكمي: ${fmtExact(t.cumulative)}${p.contractValue > 0 ? ` (${pct}% من العقد)` : ""}\n` +
      `محجوز الضمان (${c.retentionPct}%): ${fmtExact(t.ret)} [استحقاق الفك: ${c.retentionReleaseDate || "—"}]\n` +
      `الضريبة (${Math.round(c.vatRate * 100)}%): ${fmtExact(t.vat)}\n` +
      `صافي المستحق للصرف: ${fmtExact(t.net)}` +
      (b.iban ? `\n\nالآيبان البنكي للتحويل: ${b.iban}` : "")
    );
  }

  function autoFillPrevWork() {
    const projId = document.getElementById("certProject").value;
    const type = document.getElementById("certType").value;
    const prevSum = state.certs
      .filter((c) => c.projectId === projId && c.type === type)
      .reduce((s, c) => s + Number(c.workValue || 0), 0);
    document.getElementById("certPrevWork").value = prevSum;
    updateCertCalc();
  }

  const pageTitles = {
    dashboard: "لوحة ربحية المشاريع",
    projects: "المشاريع ومراكز التكلفة",
    certificates: "المستخلصات ومحجوز الضمان"
  };

  function switchView(view) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    document.getElementById("pageTitle").textContent = pageTitles[view] || "المشاريع والتكلفة";
    closeMobileSidebar();
    renderAll();
  }
  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  }
  function openModal(id) { document.getElementById(id).classList.add("open"); }
  function closeModal(id) {
    document.getElementById(id).classList.remove("open", "print-active");
    if (!document.querySelector(".modal-backdrop.print-active")) {
      document.body.classList.remove("has-print-modal");
    }
  }

  function populateProjectSelects() {
    const prevCertProj = document.getElementById("certProject").value;
    const opts = state.projects.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join("");
    document.getElementById("exProj").innerHTML = opts;
    document.getElementById("certProject").innerHTML = opts;
    if (prevCertProj && state.projects.some((p) => p.id === prevCertProj)) {
      document.getElementById("certProject").value = prevCertProj;
    }
    const prevFilter = document.getElementById("expProjFilter").value || "all";
    document.getElementById("expProjFilter").innerHTML = `<option value="all">كل المشاريع</option>` + opts;
    document.getElementById("expProjFilter").value = state.projects.some((p) => p.id === prevFilter) ? prevFilter : "all";
  }

  function renderDashboard() {
    const active = state.projects.filter((p) => p.status === "نشط");
    const totalContract = active.reduce((s, p) => s + Number(p.contractValue || 0), 0);
    const totalBudget = active.reduce((s, p) => s + Number(p.budget || 0), 0);
    const totalSpentActive = active.reduce((s, p) => s + projectSpent(p.id), 0);
    const spentPctAll = totalBudget ? Math.round((totalSpentActive / totalBudget) * 100) : 0;
    const totalProjectedProfit = active.reduce((s, p) => s + projectStats(p).projectedProfit, 0);
    const bleeding = active.filter((p) => projectStats(p).isBleeding);
    const totalOverrun = bleeding.reduce((s, p) => s + projectStats(p).projectedOverrun, 0);

    document.getElementById("bleedBadge").textContent = bleeding.length;
    const banner = document.getElementById("overrunBanner");
    if (bleeding.length) {
      banner.style.display = "block";
      banner.innerHTML = `تحذير نزيف تكلفة: ${arCount(bleeding.length, "مشروع واحد يتجاوز", "مشروعان يتجاوزان", "مشاريع تتجاوز", "مشروعاً تتجاوز")} فيها نسبة الصرف نسبة الإنجاز الفعلي بفارق خطر — التجاوز المتوقّع عند الإكمال: ${fmtSARHtml(totalOverrun)}.`;
    } else {
      banner.style.display = "none";
    }

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div><div class="kpi-label">قيمة العقود النشطة</div><div class="kpi-value num">${fmtSARHtml(totalContract)}</div><div class="kpi-note">${arCount(active.length, "مشروع واحد قيد التنفيذ", "مشروعان قيد التنفيذ", "مشاريع قيد التنفيذ", "مشروعاً قيد التنفيذ")}</div></div>
        <div class="kpi-icon ic-indigo"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg></div>
      </div>
      <div class="kpi-card">
        <div><div class="kpi-label">المصروف الفعلي (النشطة)</div><div class="kpi-value num">${fmtSARHtml(totalSpentActive)}</div><div class="kpi-note">${ltrHtml(spentPctAll + "%")} من إجمالي الميزانية المعتمدة</div></div>
        <div class="kpi-icon ic-amber"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
      </div>
      <div class="kpi-card">
        <div><div class="kpi-label">صافي الربح المتوقّع</div><div class="kpi-value num" style="color:${totalProjectedProfit < 0 ? "var(--red)" : "var(--emerald)"}">${fmtSARHtml(totalProjectedProfit)}</div><div class="kpi-note ${totalProjectedProfit < 0 ? "danger" : "good"}">بناءً على معدل الصرف الحالي</div></div>
        <div class="kpi-icon ic-emerald"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg></div>
      </div>
      <div class="kpi-card">
        <div><div class="kpi-label">مشاريع بخطر تجاوز الميزانية</div><div class="kpi-value num">${bleeding.length}</div><div class="kpi-note ${bleeding.length ? "danger" : ""}">${bleeding.length ? `تجاوز متوقّع: ${fmtSARHtml(totalOverrun)}` : "كل المشاريع ضمن المسار"}</div></div>
        <div class="kpi-icon ic-red"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
      </div>`;

    const totalExpAll = Math.max(1, state.expenses.reduce((s, e) => s + Number(e.amount || 0), 0));
    const catColors = ["#0F4C3A", "#2D6A56", "#9A6B2F", "#B47B38", "#9F1D1D"];
    document.getElementById("costCategoryBars").innerHTML = COST_CATS.map((cat, idx) => {
      const sum = state.expenses.filter((e) => e.category === cat).reduce((s, e) => s + Number(e.amount || 0), 0);
      const pct = Math.round((sum / totalExpAll) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${cat}</span><span class="num"><strong>${fmtSARHtml(sum)}</strong> (${ltrHtml(pct + "%")})</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${catColors[idx]}"></div></div>
        </div>`;
    }).join("");

    document.getElementById("bleedAlerts").innerHTML = bleeding.length
      ? bleeding.map((p) => {
        const st = projectStats(p);
        return `
          <div class="alert-item danger">
            <div>
              <div class="cell-title">${escapeHtml(p.name)}</div>
              <div class="cell-sub">صُرف <strong class="num">${ltrHtml(st.spendPct + "%")}</strong> من الميزانية مقابل إنجاز <strong class="num">${ltrHtml(st.progress + "%")}</strong> — تجاوز متوقّع <strong class="num" style="color:var(--red)">${fmtSARHtml(st.projectedOverrun)}</strong></div>
            </div>
            <button class="btn btn-secondary btn-sm" data-add-exp="${escapeHtml(p.id)}">+ مصروف</button>
          </div>`;
      }).join("")
      : `<div class="empty-state">ممتاز! جميع المشاريع النشطة ضمن حدود ميزانيتها.</div>`;

    document.getElementById("activeProjectsBody").innerHTML = state.projects.map((p) => {
      const st = projectStats(p);
      return `
        <tr>
          <td data-label="المشروع والعميل"><div><div class="cell-title">${escapeHtml(p.name)}</div><div class="cell-sub">${escapeHtml(p.client)}</div></div></td>
          <td data-label="قيمة العقد" class="num">${fmtSARHtml(p.contractValue)}</td>
          <td data-label="الميزانية" class="num">${fmtSARHtml(p.budget)}</td>
          <td data-label="المصروف الفعلي" class="num cell-title">${fmtSARHtml(st.spent)}</td>
          <td data-label="الصرف / الإنجاز">
            <div class="dual-bars">
              <div class="dual-bar-row"><span>الصرف</span><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, st.spendPct)}%;background:${st.isBleeding ? "#dc2626" : "#d97706"}"></div></div><span class="num">${ltrHtml(st.spendPct + "%")}</span></div>
              <div class="dual-bar-row"><span>الإنجاز</span><div class="bar-track"><div class="bar-fill" style="width:${st.progress}%;background:#059669"></div></div><span class="num">${ltrHtml(st.progress + "%")}</span></div>
            </div>
          </td>
          <td data-label="الربح المتوقّع" class="num" style="color:${st.projectedProfit < 0 ? "var(--red)" : "var(--emerald)"}"><div><strong>${fmtSARHtml(st.projectedProfit)}</strong>${st.isBleeding ? `<div><span class="badge b-danger">نزيف تكلفة</span></div>` : ""}</div></td>
          <td data-label="إجراء"><button class="btn btn-secondary btn-sm" data-add-exp="${escapeHtml(p.id)}">+ مصروف</button></td>
        </tr>`;
    }).join("");
  }

  function renderProjectsAndExpenses() {
    document.getElementById("projectsGrid").innerHTML = state.projects.map((p) => {
      const st = projectStats(p);
      return `
        <div class="proj-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
            <div><div class="cell-title">${escapeHtml(p.name)}</div><div class="cell-sub">${escapeHtml(p.client)} • ${ltrHtml(p.phone || "—")}</div></div>
            <span class="badge ${p.status === "مكتمل" ? "b-ok" : st.isBleeding ? "b-danger" : "b-indigo"}">${st.isBleeding ? "خطر تجاوز" : escapeHtml(p.status)}</span>
          </div>
          <div class="proj-metrics">
            <div><strong class="num">${fmtSARHtml(p.contractValue)}</strong><span>العقد</span></div>
            <div><strong class="num">${fmtSARHtml(p.budget)}</strong><span>الميزانية</span></div>
            <div><strong class="num" style="color:${st.isBleeding ? "var(--red)" : "var(--navy)"}">${fmtSARHtml(st.spent)}</strong><span>المصروف</span></div>
          </div>
          <div class="dual-bars">
            <div class="dual-bar-row"><span>الصرف</span><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, st.spendPct)}%;background:${st.isBleeding ? "#dc2626" : "#d97706"}"></div></div><span class="num">${ltrHtml(st.spendPct + "%")}</span></div>
            <div class="dual-bar-row"><span>الإنجاز</span><div class="bar-track"><div class="bar-fill" style="width:${st.progress}%;background:#059669"></div></div><span class="num">${ltrHtml(st.progress + "%")}</span></div>
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-primary btn-sm" style="flex:1" data-add-exp="${escapeHtml(p.id)}">+ تسجيل مصروف</button>
            <button class="btn btn-secondary btn-sm" data-edit-proj="${escapeHtml(p.id)}">تعديل</button>
            <button class="btn btn-danger btn-sm" data-del-proj="${escapeHtml(p.id)}">&times;</button>
          </div>
        </div>`;
    }).join("");

    const pFilter = document.getElementById("expProjFilter").value;
    const cFilter = document.getElementById("expCatFilter").value;
    const list = state.expenses.filter((e) => (pFilter === "all" || e.projectId === pFilter) && (cFilter === "all" || e.category === cFilter))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    document.getElementById("expCount").textContent = list.length;
    document.getElementById("expensesTableBody").innerHTML = list.length
      ? list.map((e) => `
        <tr>
          <td data-label="الرقم" class="num cell-title">${ltrHtml(e.id)}</td>
          <td data-label="المشروع">${escapeHtml((projById(e.projectId) || { name: "محذوف" }).name)}</td>
          <td data-label="مركز التكلفة"><span class="badge b-neutral">${escapeHtml(e.category)}</span></td>
          <td data-label="البيان">${escapeHtml(e.desc)}</td>
          <td data-label="التاريخ" class="num">${ltrHtml(e.date)}</td>
          <td data-label="المبلغ" class="num cell-title">${fmtSARHtml(e.amount)}</td>
          <td data-label="حذف"><button class="btn btn-danger btn-sm" data-del-exp="${escapeHtml(e.id)}">&times;</button></td>
        </tr>`).join("")
      : `<tr><td colspan="7" class="empty-state">لا توجد مصروفات مطابقة للتصفية.</td></tr>`;
  }

  function updateCertCalc() {
    const p = projById(document.getElementById("certProject").value);
    const c = calcCert({
      previousWork: document.getElementById("certPrevWork").value,
      workValue: document.getElementById("certWorkValue").value,
      advancePct: document.getElementById("certAdvancePct").value,
      retentionPct: document.getElementById("certRetentionPct").value,
      vatRate: document.getElementById("certVat").value,
      vatMode: document.getElementById("certVatMode").value
    });
    const cumPct = p && p.contractValue > 0 ? Math.round((c.cumulative / p.contractValue) * 100) : 0;
    document.getElementById("csPrev").innerHTML = fmtExactHtml(c.prevWork);
    document.getElementById("csWork").innerHTML = fmtExactHtml(c.work);
    document.getElementById("csCum").innerHTML = fmtExactHtml(c.cumulative);
    document.getElementById("csCumPct").innerHTML = ltrHtml(cumPct + "%");
    document.getElementById("csAdv").innerHTML = `<span class="money-val"><bdi dir="ltr">-${c.adv.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi>&nbsp;<span class="sar-unit">ر.س</span></span>`;
    document.getElementById("csRet").innerHTML = `<span class="money-val"><bdi dir="ltr">-${c.ret.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi>&nbsp;<span class="sar-unit">ر.س</span></span>`;
    document.getElementById("csTaxable").innerHTML = fmtExactHtml(c.taxable);
    document.getElementById("csVat").innerHTML = fmtExactHtml(c.vat);
    document.getElementById("csNet").innerHTML = fmtExactHtml(c.net);
  }

  function renderRetentionBadge(c) {
    if (c.retentionReleased) return `<span class="badge b-ok">تم فك المحجوز</span>`;
    const d = daysUntil(c.retentionReleaseDate);
    if (d < 0) return `<span class="badge b-danger">حان موعد الفك (${arCount(Math.abs(d), "يوم", "يومين", "أيام", "يوماً")})</span>`;
    if (d <= 30) return `<span class="badge b-warn">خلال ${arCount(d, "يوم واحد", "يومين", "أيام", "يوماً")}</span>`;
    return `<span class="badge b-neutral">بعد ${arCount(d, "يوم واحد", "يومين", "أيام", "يوماً")}</span>`;
  }

  function renderCerts() {
    updateCertCalc();

    const ownerHeld = state.certs
      .filter((c) => c.type === "مستخلص مالك" && !c.retentionReleased)
      .reduce((s, c) => s + calcCert(c).ret, 0);
    const subHeld = state.certs
      .filter((c) => c.type === "مستخلص مقاول باطن" && !c.retentionReleased)
      .reduce((s, c) => s + calcCert(c).ret, 0);
    const dueSoonList = state.certs.filter((c) => !c.retentionReleased && calcCert(c).ret > 0 && daysUntil(c.retentionReleaseDate) <= 30);
    const dueSoonSum = dueSoonList.reduce((s, c) => s + calcCert(c).ret, 0);

    document.getElementById("retentionTracker").innerHTML = `
      <div class="retention-card">
        <span>إجمالي محجوز الضمان لدى الملاك (مستحق لك)</span>
        <strong class="num">${fmtSARHtml(ownerHeld)}</strong>
      </div>
      <div class="retention-card">
        <span>محجوزات مقاولي الباطن لديك</span>
        <strong class="num">${fmtSARHtml(subHeld)}</strong>
      </div>
      <div class="retention-card ${dueSoonList.length ? "due-soon" : ""}">
        <span>مستحق الفك خلال 30 يوماً (${dueSoonList.length})</span>
        <strong class="num">${fmtSARHtml(dueSoonSum)}</strong>
      </div>`;

    document.getElementById("certsTableBody").innerHTML = state.certs.length
      ? state.certs.map((c) => {
        const t = calcCert(c);
        const p = projById(c.projectId);
        return `
          <tr>
            <td data-label="الرقم" class="num cell-title">${ltrHtml(c.id)}</td>
            <td data-label="المشروع والبيان"><div><div class="cell-title">${escapeHtml(p ? p.name : "مشروع محذوف")}</div><div class="cell-sub">${escapeHtml(c.desc)} • ${ltrHtml(c.date)}</div></div></td>
            <td data-label="النوع"><span class="badge ${c.type === "مستخلص مالك" ? "b-ok" : "b-warn"}">${escapeHtml(c.type)}</span></td>
            <td data-label="التراكمي">
              <div class="cell-sub num">سابق: ${fmtSARHtml(t.prevWork)}</div>
              <div class="cell-sub num">حالي: ${fmtSARHtml(t.work)}</div>
              <div class="cell-title num">تراكمي: ${fmtSARHtml(t.cumulative)}</div>
            </td>
            <td data-label="محجوز الضمان" class="num" style="color:${c.retentionReleased ? "var(--emerald)" : "var(--amber)"}"><strong>${fmtSARHtml(t.ret)}</strong></td>
            <td data-label="فك المحجوز"><div><div class="num cell-sub">${ltrHtml(c.retentionReleaseDate || "—")}</div><div style="margin-top:3px">${renderRetentionBadge(c)}</div></div></td>
            <td data-label="صافي المستحق" class="num cell-title">${fmtExactHtml(t.net)}</td>
            <td data-label="إجراءات">
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                <button class="btn btn-secondary btn-sm" data-print-cert="${escapeHtml(c.id)}">طباعة</button>
                ${t.ret > 0 ? `<button class="btn ${c.retentionReleased ? "btn-secondary" : "btn-primary"} btn-sm" data-toggle-ret="${escapeHtml(c.id)}">${c.retentionReleased ? "تراجع" : "فك المحجوز"}</button>` : ""}
                <button class="btn btn-danger btn-sm" data-del-cert="${escapeHtml(c.id)}">&times;</button>
              </div>
            </td>
          </tr>`;
      }).join("")
      : `<tr><td colspan="8" class="empty-state">لا توجد مستخلصات مسجلة بعد.</td></tr>`;
  }

  function openCertPrint(id) {
    const c = state.certs.find((x) => x.id === id);
    if (!c) return;
    activeCertId = id;
    const t = calcCert(c);
    const p = projById(c.projectId) || { name: "—", client: "—", contractValue: 0 };
    const cumPct = p.contractValue > 0 ? Math.round((t.cumulative / p.contractValue) * 100) : 0;
    const modeLabel = t.vatMode === "after_retention"
      ? "اتفاق تعاقدي (بعد خصم المحجوز)"
      : "زاتكا القياسي (قبل خصم المحجوز)";
    document.getElementById("printContent").innerHTML = `
      <div class="print-doc">
        ${renderLetterheadHtml("شهادة مستخلص أعمال تراكمي", `${c.type} • ${modeLabel}`, c.id, c.date)}
        <div class="print-grid">
          <div class="print-row"><strong>المشروع:</strong><span>${escapeHtml(p.name)}</span></div>
          <div class="print-row"><strong>${c.type === "مستخلص مقاول باطن" ? "مقاول الباطن:" : "الجهة / العميل:"}</strong><span>${escapeHtml(c.type === "مستخلص مقاول باطن" ? (c.subcontractor || "مقاول باطن") : p.client)}</span></div>
          <div class="print-row" style="grid-column:1/-1"><strong>البيان:</strong><span>${escapeHtml(c.desc)}</span></div>
          <div class="print-row"><strong>فك محجوز الضمان:</strong><span class="num">${ltrHtml(c.retentionReleaseDate || "—")} (${escapeHtml(formatHijri(c.retentionReleaseDate))})</span></div>
          <div class="print-row"><strong>حالة المحجوز:</strong><span>${c.retentionReleased ? "تم فك المحجوز" : "محتجز"}</span></div>
        </div>
        <div>
          <div class="print-section-title">ملخص الأعمال التراكمي</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>الأعمال المعتمدة سابقاً</th><th>الأعمال الحالية</th><th>الإجمالي التراكمي</th><th>نسبة الإنجاز المالي من العقد</th></tr></thead>
              <tbody>
                <tr>
                  <td class="num">${fmtExactHtml(t.prevWork)}</td>
                  <td class="num">${fmtExactHtml(t.work)}</td>
                  <td class="num"><strong>${fmtExactHtml(t.cumulative)}</strong></td>
                  <td class="num"><strong>${ltrHtml(cumPct + "%")}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="print-grid">
          <div class="print-row"><strong>خصم الدفعة (${ltrHtml(c.advancePct + "%")}):</strong><span class="num money-val"><bdi dir="ltr">-${t.adv.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi>&nbsp;<span class="sar-unit">ر.س</span></span></div>
          <div class="print-row"><strong>محجوز الضمان (${ltrHtml(c.retentionPct + "%")}):</strong><span class="num money-val"><bdi dir="ltr">-${t.ret.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi>&nbsp;<span class="sar-unit">ر.س</span></span></div>
          <div class="print-row"><strong>الوعاء الخاضع للضريبة:</strong><span class="num">${fmtExactHtml(t.taxable)}</span></div>
          <div class="print-row"><strong>الضريبة (${ltrHtml(Math.round(c.vatRate * 100) + "%")}):</strong><span class="num">${fmtExactHtml(t.vat)}</span></div>
        </div>
        <div style="background:#E8F1EE;border-right:4px solid var(--indigo);padding:12px 16px;border-radius:8px;display:flex;justify-content:space-between;align-items:center">
          <strong style="color:var(--navy)">صافي المستحق للصرف:</strong>
          <strong class="num" style="font-size:1.2rem;color:var(--indigo)">${fmtExactHtml(t.net)}</strong>
        </div>
        <p style="font-size:0.75rem;color:var(--muted);text-align:center">تنبيه: هذا كشف مستخلص مبدئي للمتابعة الداخلية ولا يُعد فاتورة ضريبية إلكترونية.</p>
      </div>`;
    document.body.classList.add("has-print-modal");
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function openProjModal(p = null) {
    document.getElementById("projModalTitle").textContent = p ? `تعديل المشروع ${p.id}` : "إضافة مشروع جديد";
    document.getElementById("pjId").value = p ? p.id : "";
    document.getElementById("pjName").value = p ? p.name : "";
    document.getElementById("pjClient").value = p ? p.client : "";
    document.getElementById("pjPhone").value = p ? p.phone : "";
    document.getElementById("pjContract").value = p ? p.contractValue : "";
    document.getElementById("pjBudget").value = p ? p.budget : "";
    document.getElementById("pjProgress").value = p ? p.progress : 0;
    document.getElementById("pjStatus").value = p ? p.status : "نشط";
    openModal("projModal");
  }

  function openExpModal(defaultProjId = null) {
    populateProjectSelects();
    document.getElementById("expForm").reset();
    document.getElementById("exDate").value = todayPlus(0);
    if (defaultProjId) document.getElementById("exProj").value = defaultProjId;
    openModal("expModal");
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
    const headers = ["رقم المشروع", "المشروع", "العميل", "قيمة العقد", "الميزانية", "المصروف الفعلي", "نسبة الصرف %", "نسبة الإنجاز %", "الربح المتوقّع", "الحالة"];
    const rows = state.projects.map((p) => {
      const st = projectStats(p);
      return [
        p.id, p.name, p.client,
        Number(p.contractValue) || 0, Number(p.budget) || 0, Number(st.spent) || 0,
        Number(st.spendPct) || 0, Number(st.progress) || 0, Math.round(Number(st.projectedProfit) || 0), p.status
      ];
    });
    const filename = `projects-costing-${todayPlus(0)}.xlsx`;
    if (typeof window.exportToXlsx === "function") {
      window.exportToXlsx({ filename, sheetName: "المشاريع والتكلفة", headers, rows });
      showToast("تم تصدير ملف Excel (.xlsx) بنجاح");
      return;
    }
    const csv = "\uFEFF" + [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url; a.download = `projects-costing-${todayPlus(0)}.csv`; a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير تقرير المشاريع والتكلفة");
  }

  function renderAll() {
    applyBrandingUI();
    populateProjectSelects();
    renderDashboard();
    renderProjectsAndExpenses();
    renderCerts();
  }

  /* Events */
  document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);
  document.getElementById("gotoProjectsBtn").addEventListener("click", () => switchView("projects"));
  document.getElementById("newProjBtn").addEventListener("click", () => openProjModal(null));
  document.getElementById("newExpBtn").addEventListener("click", () => openExpModal(null));
  document.getElementById("addExpInlineBtn").addEventListener("click", () => openExpModal(null));
  document.getElementById("openBrandingBtn").addEventListener("click", openBrandingModal);
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("doPrintBtn").addEventListener("click", () => window.print());
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = getSeedData(); saveState(); renderAll(); autoFillPrevWork(); showToast("تمت إعادة ضبط البيانات التجريبية بنجاح");
  });
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
  document.querySelectorAll(".modal-backdrop").forEach((bd) => bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.id); }));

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

  ["expProjFilter", "expCatFilter"].forEach((id) => document.getElementById(id).addEventListener("change", renderProjectsAndExpenses));
  ["certProject", "certType"].forEach((id) => document.getElementById(id).addEventListener("change", autoFillPrevWork));
  ["certPrevWork", "certWorkValue", "certAdvancePct", "certRetentionPct", "certVat", "certVatMode"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateCertCalc);
    document.getElementById(id).addEventListener("change", updateCertCalc);
  });

  document.getElementById("projForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const existingId = document.getElementById("pjId").value;
    const payload = {
      id: existingId || nextId("PRJ", state.projects, 704),
      name: document.getElementById("pjName").value.trim(),
      client: document.getElementById("pjClient").value.trim(),
      phone: document.getElementById("pjPhone").value.trim(),
      contractValue: Math.max(0, Number(document.getElementById("pjContract").value || 0)),
      budget: Math.max(0, Number(document.getElementById("pjBudget").value || 0)),
      progress: Math.min(100, Math.max(0, Number(document.getElementById("pjProgress").value || 0))),
      status: document.getElementById("pjStatus").value
    };
    if (existingId) {
      const idx = state.projects.findIndex((p) => p.id === existingId);
      if (idx >= 0) state.projects[idx] = payload;
      showToast(`تم تحديث المشروع ${payload.id}`);
    } else {
      state.projects.unshift(payload);
      showToast(`تمت إضافة المشروع ${payload.id}`);
    }
    saveState(); closeModal("projModal"); renderAll();
  });

  document.getElementById("expForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const ex = {
      id: nextId("EX", state.expenses, 809),
      projectId: document.getElementById("exProj").value,
      category: document.getElementById("exCat").value,
      desc: document.getElementById("exDesc").value.trim(),
      date: document.getElementById("exDate").value,
      amount: Math.max(0, Number(document.getElementById("exAmount").value || 0))
    };
    state.expenses.unshift(ex);
    saveState(); closeModal("expModal"); renderAll();
    showToast(`تم تسجيل المصروف ${ex.id} وتحديث تكلفة المشروع`);
  });

  document.getElementById("certForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const certType = document.getElementById("certType").value;
    const subcontractor = certType === "مستخلص مقاول باطن"
      ? document.getElementById("certSubcontractor").value.trim()
      : "";
    if (certType === "مستخلص مقاول باطن" && !subcontractor) {
      showToast("يرجى إدخال اسم مقاول الباطن");
      document.getElementById("certSubcontractor").focus();
      return;
    }
    const cert = {
      id: nextId("PC", state.certs, 903),
      projectId: document.getElementById("certProject").value,
      type: certType,
      subcontractor,
      desc: document.getElementById("certDesc").value.trim(),
      date: document.getElementById("certDate").value,
      previousWork: Math.max(0, Number(document.getElementById("certPrevWork").value || 0)),
      workValue: Math.max(0, Number(document.getElementById("certWorkValue").value || 0)),
      advancePct: Math.min(50, Math.max(0, Number(document.getElementById("certAdvancePct").value || 0))),
      retentionPct: Math.min(25, Math.max(0, Number(document.getElementById("certRetentionPct").value || 0))),
      retentionReleaseDate: document.getElementById("certRetReleaseDate").value || todayPlus(180),
      retentionReleased: false,
      vatRate: Number(document.getElementById("certVat").value || 0),
      vatMode: document.getElementById("certVatMode").value || "zatca"
    };
    state.certs.unshift(cert);

    let linkedMsg = "";
    if (cert.type === "مستخلص مقاول باطن") {
      const calc = calcCert(cert);
      const ex = {
        id: nextId("EX", state.expenses, 809),
        projectId: cert.projectId,
        category: "مقاولو باطن",
        desc: `مستخلص ${cert.id} — ${subcontractor} — ${cert.desc}`,
        date: cert.date,
        amount: Math.round(calc.work),
        certId: cert.id
      };
      state.expenses.unshift(ex);
      linkedMsg = ` ورُحّل إجمالي الأعمال قبل الضريبة المستردة كمصروف (${ex.id})`;
    }

    document.getElementById("certDesc").value = "";
    document.getElementById("certSubcontractor").value = "";
    saveState(); renderAll(); autoFillPrevWork();
    showToast(`تم حفظ المستخلص التراكمي ${cert.id}${linkedMsg}`);
  });

  document.getElementById("openCertWaDirectBtn").addEventListener("click", () => {
    const c = state.certs.find((x) => x.id === activeCertId);
    if (!c) return;
    const p = projById(c.projectId) || { phone: "" };
    openDirectWhatsapp(p.phone || "", buildCertWhatsappText(c));
  });

  document.getElementById("copyCertWaBtn").addEventListener("click", async () => {
    const c = state.certs.find((x) => x.id === activeCertId);
    if (!c) return;
    const text = buildCertWhatsappText(c);
    try { await navigator.clipboard.writeText(text); showToast("تم نسخ ملخص المستخلص — يمكنك لصقه مباشرة في واتساب"); }
    catch (_) { window.prompt("انسخ الملخص:", text); }
  });

  document.body.addEventListener("click", (e) => {
    const addExp = e.target.closest("[data-add-exp]");
    if (addExp) { openExpModal(addExp.dataset.addExp); return; }
    const editProj = e.target.closest("[data-edit-proj]");
    if (editProj) { const p = projById(editProj.dataset.editProj); if (p) openProjModal(p); return; }
    const delProj = e.target.closest("[data-del-proj]");
    if (delProj) {
      const id = delProj.dataset.delProj;
      const expCnt = state.expenses.filter((x) => x.projectId === id).length;
      const certCnt = state.certs.filter((x) => x.projectId === id).length;
      const extra = (expCnt || certCnt) ? `\nسيتم حذف ${arCount(expCnt, "مصروف واحد", "مصروفين", "مصروفات", "مصروفاً")} و${arCount(certCnt, "مستخلص واحد", "مستخلصين", "مستخلصات", "مستخلصاً")} مرتبطاً به.` : "";
      if (!window.confirm(`هل أنت متأكد من حذف المشروع ${id}؟${extra}`)) return;
      state.projects = state.projects.filter((p) => p.id !== id);
      state.expenses = state.expenses.filter((x) => x.projectId !== id);
      state.certs = state.certs.filter((x) => x.projectId !== id);
      saveState(); renderAll(); showToast(`تم حذف المشروع ${id} وسجلاته المرتبطة`); return;
    }
    const delExp = e.target.closest("[data-del-exp]");
    if (delExp) {
      const id = delExp.dataset.delExp;
      if (!window.confirm(`هل أنت متأكد من حذف المصروف ${id}؟`)) return;
      state.expenses = state.expenses.filter((x) => x.id !== id);
      saveState(); renderAll(); showToast(`تم حذف المصروف ${id}`); return;
    }
    const prCert = e.target.closest("[data-print-cert]");
    if (prCert) { openCertPrint(prCert.dataset.printCert); return; }
    const tgRet = e.target.closest("[data-toggle-ret]");
    if (tgRet) {
      const c = state.certs.find((x) => x.id === tgRet.dataset.toggleRet);
      if (c) {
        c.retentionReleased = !c.retentionReleased;
        saveState(); renderCerts();
        showToast(c.retentionReleased ? `تم تسجيل فك محجوز الضمان للمستخلص ${c.id}` : `تمت إعادة محجوز الضمان للمستخلص ${c.id} كـ محتجز`);
      }
      return;
    }
    const delCert = e.target.closest("[data-del-cert]");
    if (delCert) {
      const id = delCert.dataset.delCert;
      if (!window.confirm(`هل أنت متأكد من حذف المستخلص ${id} وأي مصروف مرتبط به؟`)) return;
      state.certs = state.certs.filter((x) => x.id !== id);
      state.expenses = state.expenses.filter((x) => x.certId !== id);
      saveState(); renderAll(); autoFillPrevWork(); showToast(`تم حذف المستخلص ${id}`);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { ["brandingModal", "projModal", "expModal", "printModal"].forEach(closeModal); closeMobileSidebar(); }
  });

  function syncCertTypeFields() {
    const typeEl = document.getElementById("certType");
    const wrap = document.getElementById("certSubcontractorWrap");
    const input = document.getElementById("certSubcontractor");
    if (!typeEl || !wrap || !input) return;
    const isSub = typeEl.value === "مستخلص مقاول باطن";
    wrap.style.display = isSub ? "grid" : "none";
    input.required = isSub;
  }

  document.getElementById("certType").addEventListener("change", syncCertTypeFields);
  document.getElementById("certDate").value = todayPlus(0);
  document.getElementById("certRetReleaseDate").value = todayPlus(180);
  syncCertTypeFields();
  renderAll();
  autoFillPrevWork();
})();
