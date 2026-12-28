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

  const STORAGE_KEY = "compliance_radar_demo_v4";
  const CATEGORIES = ["العمالة والإقامات", "التراخيص والمنشأة", "المركبات والأسطول", "العقود والإيجارات"];
  const DEFAULT_BRANDING = {
    name: "اسم منشأتك",
    cr: "1010-XXXX-XX",
    vat: "",
    phone: "05X-XXX-XXXX",
    logoDataUrl: ""
  };
  const DEFAULT_LOGO_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`;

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

  function addMonths(dateStr, months) {
    const base = new Date(dateStr + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ref = base < today ? new Date(today.getTime()) : new Date(base.getTime());
    const targetDay = ref.getDate();
    ref.setDate(1);
    ref.setMonth(ref.getMonth() + Number(months || 12));
    const maxDay = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
    ref.setDate(Math.min(targetDay, maxDay));
    const y = ref.getFullYear();
    const m = String(ref.getMonth() + 1).padStart(2, "0");
    const day = String(ref.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function defaultRenewMonths(doc) {
    if (String(doc.title || "").includes("إيجار")) return 6;
    return 12;
  }

  function monthsLabel(months) {
    const m = Number(months || 12);
    if (m === 3) return "3 أشهر";
    if (m === 6) return "6 أشهر";
    return "سنة";
  }

  function daysUntil(dateStr) {
    if (!dateStr) return 9999;
    const target = new Date(dateStr + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / 86400000);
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
      docs: [
        {
          id: "DOC-501",
          title: "إقامة ورخصة عمل فني تكييف (راجيش كومار)",
          category: "العمالة والإقامات",
          ref: "24XX-XXXX-01",
          owner: "المعقّب",
          ownerPhone: "05X-XXX-0701",
          expiryDate: todayPlus(-3),
          renewalFee: 9600,
          penaltyEstimate: 1000,
          suspensionRisk: true,
          status: "قيد التجديد",
          notes: "منتهية منذ 3 أيام — يجب سداد المقابل المالي فوراً لتفادي تضاعف الغرامة وإيقاف نقل الكفالة."
        },
        {
          id: "DOC-502",
          title: "شهادة سلامة الدفاع المدني للمستودع الرئيسي",
          category: "التراخيص والمنشأة",
          ref: "CD-XXXX02",
          owner: "مشرف السلامة",
          ownerPhone: "05X-XXX-0702",
          expiryDate: todayPlus(9),
          renewalFee: 2400,
          penaltyEstimate: 5000,
          suspensionRisk: true,
          status: "لم يبدأ",
          notes: "تحتاج فحص طفايات الحريق وتحديث عقد السلامة قبل إصدار الشهادة."
        },
        {
          id: "DOC-503",
          title: "استمارة وفحص دوري — شاحنة دينا 1",
          category: "المركبات والأسطول",
          ref: "أ ب ج XXXX",
          owner: "مشرف الأسطول",
          ownerPhone: "05X-XXX-0703",
          expiryDate: todayPlus(12),
          renewalFee: 1150,
          penaltyEstimate: 900,
          suspensionRisk: false,
          status: "لم يبدأ",
          notes: "حجز موعد الفحص الدوري قبل انتهاء التأمين وتفادي حجز المركبة."
        },
        {
          id: "DOC-504",
          title: "عقد إيجار الورشة والمستودع (إيجار)",
          category: "العقود والإيجارات",
          ref: "EJ-XXXX04",
          owner: "المحاسب",
          ownerPhone: "05X-XXX-0704",
          expiryDate: todayPlus(18),
          renewalFee: 28000,
          penaltyEstimate: 0,
          suspensionRisk: false,
          status: "لم يبدأ",
          notes: "تجهيز الدفعة النصف سنوية وتأكيد عدم زيادة القيمة قبل التوقيع."
        },
        {
          id: "DOC-505",
          title: "التأمين الطبي الجماعي للعمالة (14 موظفاً)",
          category: "العمالة والإقامات",
          ref: "MED-XXXX05",
          owner: "الموارد البشرية",
          ownerPhone: "05X-XXX-0701",
          expiryDate: todayPlus(21),
          renewalFee: 19600,
          penaltyEstimate: 3000,
          suspensionRisk: true,
          status: "قيد التجديد",
          notes: "طلب 3 عروض أسعار من شركات التأمين لمقارنة التغطية قبل التجديد."
        },
        {
          id: "DOC-506",
          title: "رخصة بلدي للمقر الرئيسي",
          category: "التراخيص والمنشأة",
          ref: "BLD-XXXX06",
          owner: "المعقّب",
          ownerPhone: "05X-XXX-0701",
          expiryDate: todayPlus(28),
          renewalFee: 3200,
          penaltyEstimate: 2000,
          suspensionRisk: false,
          status: "لم يبدأ",
          notes: "تُربط بتحديث شهادة الدفاع المدني وعقد الإيجار."
        },
        {
          id: "DOC-507",
          title: "شهادة الزكاة والضريبة والجمارك",
          category: "التراخيص والمنشأة",
          ref: "ZT-XXXX07",
          owner: "المحاسب",
          ownerPhone: "05X-XXX-0704",
          expiryDate: todayPlus(42),
          renewalFee: 0,
          penaltyEstimate: 1500,
          suspensionRisk: false,
          status: "لم يبدأ",
          notes: "تقديم الإقرار السنوي لاستمرار استخراج الشهادة والدخول في المنافسات."
        },
        {
          id: "DOC-508",
          title: "وثيقة تأمين مركبات الأسطول (4 مركبات)",
          category: "المركبات والأسطول",
          ref: "INS-XXXX08",
          owner: "مشرف الأسطول",
          ownerPhone: "05X-XXX-0703",
          expiryDate: todayPlus(55),
          renewalFee: 8400,
          penaltyEstimate: 0,
          suspensionRisk: false,
          status: "لم يبدأ",
          notes: "مراجعة الأسعار عند التجديد الموحد للأسطول."
        },
        {
          id: "DOC-509",
          title: "السجل التجاري الرئيسي للمنشأة",
          category: "التراخيص والمنشأة",
          ref: "1010-XXXX-XX",
          owner: "الإدارة",
          ownerPhone: "05X-XXX-0704",
          expiryDate: todayPlus(140),
          renewalFee: 1200,
          penaltyEstimate: 0,
          suspensionRisk: false,
          status: "مكتمل",
          notes: "ساري ولا يتطلب إجراء قريباً."
        }
      ]
    };
  }

  let state = loadState();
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
        if (parsed && Array.isArray(parsed.docs)) {
          parsed.branding = { ...DEFAULT_BRANDING, ...(parsed.branding || {}) };
          parsed.docs.forEach((d) => {
            if (!d.ownerPhone) d.ownerPhone = "";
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

  function dualDateHtml(isoStr) {
    const hijri = formatHijri(isoStr);
    return `<div><div class="num">${ltrHtml(isoStr)}</div>${hijri ? `<div class="hijri-sub">${escapeHtml(hijri)}</div>` : ""}</div>`;
  }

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
    document.getElementById("brandTitleText").textContent = isCustom ? b.name.trim() : "رادار الالتزامات";
    document.getElementById("brandSubText").textContent = isCustom ? "نظام الامتثال والتجديدات المخصّص" : "التراخيص والعمالة والأسطول";
    document.getElementById("topbarBrandSub").innerHTML = isCustom
      ? `مخصّص لـ ${escapeHtml(b.name.trim())}${b.cr ? ` • <span class="nowrap">س.ت: ${ltrHtml(b.cr)}</span>` : ""}`
      : "مثال تطبيقي لتفادي الغرامات وإيقاف الخدمات — يُخصّص باسم وهيكلة منشأتك";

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
          <div class="num" style="font-size:1.02rem;font-weight:700;color:var(--amber-dark)">${ltrHtml(docCode)}</div>
          <div class="num nowrap" style="font-size:0.78rem;color:var(--muted)">${ltrHtml(docDate)}</div>
          ${hijri ? `<div class="nowrap" style="font-size:0.76rem;color:var(--amber-dark)">${escapeHtml(hijri)}</div>` : ""}
        </div>
      </div>`;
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

  const isOpenDoc = (doc) => doc.status !== "مكتمل";

  function riskLevel(doc) {
    if (!isOpenDoc(doc)) return "safe";
    const d = daysUntil(doc.expiryDate);
    if (d < 0) return "expired";
    if (d <= 15) return "critical";
    if (d <= 45) return "soon";
    return "safe";
  }

  function riskBadge(doc) {
    if (!isOpenDoc(doc)) return `<span class="badge b-safe">مكتمل / مجدّد</span>`;
    const d = daysUntil(doc.expiryDate);
    if (d < 0) return `<span class="badge b-expired">منتهٍ منذ ${arCount(Math.abs(d), "يوم واحد", "يومين", "أيام", "يوماً")}</span>`;
    if (d === 0) return `<span class="badge b-expired">ينتهي اليوم</span>`;
    if (d <= 15) return `<span class="badge b-critical">حرج (${arCount(d, "يوم واحد", "يومان", "أيام", "يوماً")})</span>`;
    if (d <= 45) return `<span class="badge b-soon">خلال ${arCount(d, "يوم واحد", "يومين", "أيام", "يوماً")}</span>`;
    return `<span class="badge b-safe">آمن (${arCount(d, "يوم واحد", "يوماً", "أيام", "يوماً")})</span>`;
  }

  const pageTitles = {
    dashboard: "رادار المخاطر والالتزامات",
    register: "سجل الوثائق والتجديدات",
    budget: "خطة السيولة والتقارير"
  };

  function switchView(view) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    document.getElementById("pageTitle").textContent = pageTitles[view] || "رادار الالتزامات";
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
    const openDocs = state.docs.filter(isOpenDoc);
    const expired = openDocs.filter((d) => daysUntil(d.expiryDate) < 0);
    const due30 = openDocs.filter((d) => { const x = daysUntil(d.expiryDate); return x >= 0 && x <= 30; });
    const due60 = openDocs.filter((d) => daysUntil(d.expiryDate) <= 60);
    const budget60 = due60.reduce((s, d) => s + Number(d.renewalFee || 0), 0);
    const penaltyExposure = openDocs
      .filter((d) => daysUntil(d.expiryDate) <= 15)
      .reduce((s, d) => s + Number(d.penaltyEstimate || 0), 0);
    const suspensionItems = openDocs.filter((d) => d.suspensionRisk && daysUntil(d.expiryDate) <= 15);
    return { expired, due30, due60, budget60, penaltyExposure, suspensionItems };
  }

  function renderDashboard() {
    const m = calcMetrics();
    document.getElementById("urgentDocsBadge").textContent = m.expired.length + m.due30.length;

    const banner = document.getElementById("suspensionBanner");
    if (m.suspensionItems.length > 0) {
      banner.style.display = "block";
      banner.textContent = `تحذير إيقاف خدمات: توجد ${arCount(m.suspensionItems.length, "وثيقة واحدة حرجة", "وثيقتان حرجتان", "وثائق حرجة", "وثيقة حرجة")} أو منتهية قد تسبّب إيقاف الخدمات أو تعطيل العمل (${m.suspensionItems.map((x) => x.title).join(" • ")}).`;
    } else {
      banner.style.display = "none";
    }

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div>
          <div class="kpi-label">وثائق منتهية (تدخل فوري)</div>
          <div class="kpi-value num">${m.expired.length}</div>
          <div class="kpi-note ${m.expired.length > 0 ? "danger" : ""}">${m.expired.length > 0 ? "معرّضة للغرامات الآن" : "لا توجد وثائق منتهية"}</div>
        </div>
        <div class="kpi-icon ic-red"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">تنتهي خلال 30 يوماً</div>
          <div class="kpi-value num">${m.due30.length}</div>
          <div class="kpi-note">تحتاج بدء إجراءات التجديد</div>
        </div>
        <div class="kpi-icon ic-amber"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">ميزانية التجديدات (60 يوماً)</div>
          <div class="kpi-value num">${fmtSARHtml(m.budget60)}</div>
          <div class="kpi-note">${arCount(m.due60.length, "التزام واحد مستحق", "التزامان مستحقان", "التزامات مستحقة", "التزاماً مستحقاً")} قريباً</div>
        </div>
        <div class="kpi-icon ic-blue"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">مخاطر الغرامات المحتملة</div>
          <div class="kpi-value num" style="color:${m.penaltyExposure > 0 ? "var(--red)" : "var(--navy)"}">${fmtSARHtml(m.penaltyExposure)}</div>
          <div class="kpi-note ${m.penaltyExposure > 0 ? "danger" : ""}">على الوثائق المنتهية أو خلال 15 يوماً</div>
        </div>
        <div class="kpi-icon ic-red"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
      </div>
    `;

    document.getElementById("categoryBars").innerHTML = CATEGORIES.map((cat) => {
      const group = state.docs.filter((d) => d.category === cat);
      const urgent = group.filter((d) => isOpenDoc(d) && daysUntil(d.expiryDate) <= 30).length;
      const pct = group.length ? Math.round((urgent / group.length) * 100) : 0;
      const color = urgent === 0 ? "#059669" : pct >= 50 ? "#dc2626" : "#d97706";
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${escapeHtml(cat)}</span><span class="num"><strong>${urgent}</strong> عاجل من أصل ${group.length}</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color}"></div></div>
        </div>`;
    }).join("");

    const urgentList = state.docs
      .filter((d) => isOpenDoc(d) && daysUntil(d.expiryDate) <= 30)
      .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate))
      .slice(0, 4);
    document.getElementById("urgentAlerts").innerHTML = urgentList.length
      ? urgentList.map((d) => {
        const defMonths = defaultRenewMonths(d);
        return `
        <div class="alert-item ${daysUntil(d.expiryDate) < 0 || d.suspensionRisk ? "danger" : ""}">
          <div>
            <div class="cell-title">${escapeHtml(d.title)}</div>
            <div class="cell-sub">${escapeHtml(d.owner)} • ${ltrHtml(d.expiryDate)} (${escapeHtml(formatHijri(d.expiryDate))}) ${d.suspensionRisk ? "• خطر إيقاف خدمات" : ""}</div>
          </div>
          <button class="btn btn-primary btn-sm" data-renew="${escapeHtml(d.id)}" data-renew-months="${defMonths}">تجديد ${monthsLabel(defMonths)}</button>
        </div>`;
      }).join("")
      : `<div class="empty-state">ممتاز! لا توجد تجديدات عاجلة خلال 30 يوماً.</div>`;

    const soon = [...state.docs].sort((a, b) => (Number(!isOpenDoc(a)) - Number(!isOpenDoc(b))) || (daysUntil(a.expiryDate) - daysUntil(b.expiryDate))).slice(0, 6);
    document.getElementById("soonTableBody").innerHTML = soon.map((d) => {
      const defMonths = defaultRenewMonths(d);
      return `
      <tr>
        <td data-label="الوثيقة / الأصل"><div><div class="cell-title">${escapeHtml(d.title)}</div><div class="cell-sub num">${ltrHtml(d.ref || "—")}</div></div></td>
        <td data-label="القطاع">${escapeHtml(d.category)}</td>
        <td data-label="المسؤول">${escapeHtml(d.owner)}</td>
        <td data-label="تاريخ الانتهاء">${dualDateHtml(d.expiryDate)}</td>
        <td data-label="مستوى الخطر"><div>${riskBadge(d)}${isOpenDoc(d) && d.suspensionRisk && daysUntil(d.expiryDate) <= 30 ? `<span class="badge b-expired" style="margin-right:4px">إيقاف خدمات</span>` : ""}</div></td>
        <td data-label="رسوم التجديد" class="num">${fmtSARHtml(d.renewalFee)}</td>
        <td data-label="إجراء">
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <button class="btn btn-secondary btn-sm" data-renew="${escapeHtml(d.id)}" data-renew-months="${defMonths}">تجديد ${monthsLabel(defMonths)}</button>
            <button class="btn btn-wa btn-sm" data-wa-doc="${escapeHtml(d.id)}">واتساب</button>
          </div>
        </td>
      </tr>`;
    }).join("");
  }

  function renderRegister() {
    const q = document.getElementById("docSearch").value.trim().toLowerCase();
    const cat = document.getElementById("catFilter").value;
    const risk = document.getElementById("riskFilter").value;
    const list = state.docs.filter((d) => {
      if (cat !== "all" && d.category !== cat) return false;
      if (risk !== "all" && riskLevel(d) !== risk) return false;
      if (q && !`${d.id} ${d.title} ${d.ref} ${d.owner} ${d.category} ${d.notes}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => (Number(!isOpenDoc(a)) - Number(!isOpenDoc(b))) || (daysUntil(a.expiryDate) - daysUntil(b.expiryDate)));

    document.getElementById("filteredCount").textContent = list.length;
    document.getElementById("registerTableBody").innerHTML = list.length
      ? list.map((d) => {
        const defMonths = defaultRenewMonths(d);
        return `
        <tr>
          <td data-label="الوثيقة / الأصل"><div><div class="cell-title">${escapeHtml(d.title)}</div><div class="cell-sub num">${ltrHtml(d.ref || "—")}</div></div></td>
          <td data-label="القطاع">${escapeHtml(d.category)}</td>
          <td data-label="المسؤول">${escapeHtml(d.owner)}</td>
          <td data-label="تاريخ الانتهاء">${dualDateHtml(d.expiryDate)}</td>
          <td data-label="مستوى الخطر"><div>${riskBadge(d)}${isOpenDoc(d) && d.suspensionRisk ? `<div class="cell-sub" style="color:var(--red);margin-top:2px">خطر إيقاف خدمات</div>` : ""}</div></td>
          <td data-label="الرسوم / الغرامة">
            <div>
              <div class="num cell-title">${fmtSARHtml(d.renewalFee)}</div>
              ${Number(d.penaltyEstimate || 0) > 0 && isOpenDoc(d) ? `<div class="cell-sub num" style="color:var(--red)">غرامة: ${fmtSARHtml(d.penaltyEstimate)}</div>` : ""}
            </div>
          </td>
          <td data-label="حالة الإجراء">
            <select class="select" style="padding:4px 8px;font-size:0.8rem;width:auto" data-quick-status="${escapeHtml(d.id)}">
              ${["لم يبدأ", "قيد التجديد", "مكتمل"].map((s) => `<option value="${s}" ${d.status === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td data-label="إجراءات">
            <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
              <select class="select" style="padding:4px 6px;font-size:0.75rem;width:auto" data-period-for="${escapeHtml(d.id)}" aria-label="مدة التجديد">
                <option value="3" ${defMonths === 3 ? "selected" : ""}>3 أشهر</option>
                <option value="6" ${defMonths === 6 ? "selected" : ""}>6 أشهر</option>
                <option value="12" ${defMonths === 12 ? "selected" : ""}>سنة</option>
              </select>
              <button class="btn btn-primary btn-sm" data-renew="${escapeHtml(d.id)}">تجديد</button>
              <button class="btn btn-wa btn-sm" data-wa-doc="${escapeHtml(d.id)}">واتساب</button>
              <button class="btn btn-secondary btn-sm" data-edit="${escapeHtml(d.id)}">تعديل</button>
              <button class="btn btn-danger btn-sm" data-delete="${escapeHtml(d.id)}" title="حذف">&times;</button>
            </div>
          </td>
        </tr>`;
      }).join("")
      : `<tr><td colspan="8" class="empty-state">لا توجد وثائق مطابقة للبحث.</td></tr>`;
  }

  function renderRenewalTimeline() {
    const container = document.getElementById("renewalTimeline");
    if (!container) return;
    const openSoon = state.docs.filter((d) => isOpenDoc(d) && daysUntil(d.expiryDate) <= 60)
      .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate));
    if (!openSoon.length) {
      container.innerHTML = `<div class="empty-state">ممتاز! لا توجد تجديدات مفتوحة خلال الـ 60 يوماً القادمة.</div>`;
      return;
    }

    const groups = [
      { cls: "tg-expired", title: "متأخر — تدخل فوري", items: openSoon.filter((d) => daysUntil(d.expiryDate) < 0) },
      { cls: "tg-critical", title: "حرج — خلال 15 يوماً", items: openSoon.filter((d) => { const x = daysUntil(d.expiryDate); return x >= 0 && x <= 15; }) },
      { cls: "tg-soon", title: "قريب — من 16 إلى 30 يوماً", items: openSoon.filter((d) => { const x = daysUntil(d.expiryDate); return x >= 16 && x <= 30; }) },
      { cls: "tg-upcoming", title: "قادم — من 31 إلى 60 يوماً", items: openSoon.filter((d) => { const x = daysUntil(d.expiryDate); return x >= 31 && x <= 60; }) }
    ].filter((g) => g.items.length > 0);

    container.innerHTML = `<div class="timeline-grid">${groups.map((g) => {
      const sum = g.items.reduce((s, d) => s + Number(d.renewalFee || 0), 0);
      return `
        <div class="timeline-group ${g.cls}">
          <div class="timeline-head">
            <span>${g.title} (${g.items.length})</span>
            <span class="num">رسوم تقديرية: ${fmtSARHtml(sum)}</span>
          </div>
          <div class="timeline-list">
            ${g.items.map((d) => `
              <div class="timeline-item">
                <div>
                  <div class="cell-title">${escapeHtml(d.title)} ${d.suspensionRisk ? `<span class="badge b-expired" style="margin-right:4px">إيقاف خدمات</span>` : ""}</div>
                  <div class="cell-sub">المسؤول: <strong>${escapeHtml(d.owner)}</strong> • الانتهاء: ${ltrHtml(d.expiryDate)} (${escapeHtml(formatHijri(d.expiryDate))})</div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong class="num" style="color:var(--navy)">${fmtSARHtml(d.renewalFee)}</strong>
                  <button class="btn btn-wa btn-sm" type="button" data-wa-doc="${escapeHtml(d.id)}">واتساب</button>
                </div>
              </div>`).join("")}
          </div>
        </div>`;
    }).join("")}</div>`;
  }

  function renderBudget() {
    const m = calcMetrics();
    document.getElementById("budgetSummary").innerHTML = `
      <div class="kpi-card">
        <div>
          <div class="kpi-label">السيولة المطلوبة للتجديد (60 يوماً)</div>
          <div class="kpi-value num">${fmtSARHtml(m.budget60)}</div>
          <div class="kpi-note">لتغطية ${arCount(m.due60.length, "التزام واحد", "التزامين", "التزامات", "التزاماً")}</div>
        </div>
        <div class="kpi-icon ic-blue"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">إجمالي الغرامات الممكن تفاديها</div>
          <div class="kpi-value num" style="color:var(--red)">${fmtSARHtml(m.due60.reduce((s, d) => s + Number(d.penaltyEstimate || 0), 0))}</div>
          <div class="kpi-note">على التزامات الـ 60 يوماً القادمة</div>
        </div>
        <div class="kpi-icon ic-red"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">مخاطر إيقاف الخدمات النشطة</div>
          <div class="kpi-value num">${m.suspensionItems.length}</div>
          <div class="kpi-note ${m.suspensionItems.length > 0 ? "danger" : ""}">وثائق حرجة مرتبطة بتشغيل المنشأة</div>
        </div>
        <div class="kpi-icon ic-amber"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg></div>
      </div>
    `;

    renderRenewalTimeline();

    document.getElementById("budgetBreakdownBody").innerHTML = CATEGORIES.map((cat) => {
      const group = state.docs.filter((d) => d.category === cat);
      const due = group.filter((d) => isOpenDoc(d) && daysUntil(d.expiryDate) <= 60);
      const fees = due.reduce((s, d) => s + Number(d.renewalFee || 0), 0);
      const pens = due.reduce((s, d) => s + Number(d.penaltyEstimate || 0), 0);
      return `
        <tr>
          <td data-label="القطاع" class="cell-title">${escapeHtml(cat)}</td>
          <td data-label="إجمالي الوثائق" class="num">${group.length}</td>
          <td data-label="خلال 60 يوماً" class="num"><strong>${due.length}</strong></td>
          <td data-label="رسوم التجديد" class="num cell-title">${fmtSARHtml(fees)}</td>
          <td data-label="غرامة مقدّرة" class="num" style="color:${pens > 0 ? "var(--red)" : "var(--muted)"}">${fmtSARHtml(pens)}</td>
        </tr>`;
    }).join("");
  }

  function renderAll() {
    applyBrandingUI();
    renderDashboard();
    renderRegister();
    renderBudget();
  }

  function buildSingleDocWhatsappText(d) {
    const b = state.branding || DEFAULT_BRANDING;
    const x = daysUntil(d.expiryDate);
    const tag = x < 0 ? `منتهٍ منذ ${arCount(Math.abs(x), "يوم واحد", "يومين", "أيام", "يوماً")}` : x === 0 ? "ينتهي اليوم" : `باقي ${arCount(x, "يوم واحد", "يومان", "أيام", "يوماً")}`;
    const header = b.name && b.name !== DEFAULT_BRANDING.name ? `تذكير عاجل من ${b.name}` : "تذكير عاجل بتجديد التزام";
    return (
      `${header}\n` +
      `الوثيقة: ${d.title}\n` +
      `الرقم المرجعي: ${d.ref || "—"}\n` +
      `المسؤول: ${d.owner}\n` +
      `تاريخ الانتهاء: ${d.expiryDate} (${formatHijri(d.expiryDate)}) — ${tag}\n` +
      `الرسوم التقديرية: ${fmtSAR(d.renewalFee)}` +
      (d.suspensionRisk ? `\nتنبيه: تأخر التجديد قد يسبّب إيقاف الخدمات أو تعطيل العمل.` : "") +
      `\nنأمل سرعة البدء وإفادتنا بالتحديث.`
    );
  }

  function buildOfficerWhatsappText() {
    const b = state.branding || DEFAULT_BRANDING;
    const urgent = state.docs
      .filter((d) => isOpenDoc(d) && daysUntil(d.expiryDate) <= 30)
      .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate));
    if (!urgent.length) return "لا توجد التزامات أو تجديدات عاجلة خلال 30 يوماً حالياً.";
    const lines = urgent.map((d, idx) => {
      const x = daysUntil(d.expiryDate);
      const tag = x < 0 ? `منتهٍ منذ ${arCount(Math.abs(x), "يوم واحد", "يومين", "أيام", "يوماً")}` : x === 0 ? "ينتهي اليوم" : `باقي ${arCount(x, "يوم واحد", "يومان", "أيام", "يوماً")}`;
      return `${idx + 1}) ${d.title} (${tag} | ${formatHijri(d.expiryDate)}) — المسؤول: ${d.owner} — رسوم تقديرية: ${fmtSAR(d.renewalFee)}`;
    });
    const prefix = b.name && b.name !== DEFAULT_BRANDING.name ? `${b.name} — ` : "";
    return `${prefix}قائمة التجديدات العاجلة (تاريخ ${todayPlus(0)} / ${formatHijri(todayPlus(0))}):\n\n` + lines.join("\n") + `\n\nنأمل تحديث حالة الإنجاز أولاً بأول لتفادي أي غرامات أو تعطيل.`;
  }

  function openExecReport() {
    const m = calcMetrics();
    const list = state.docs.filter((d) => isOpenDoc(d) && daysUntil(d.expiryDate) <= 60).sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate));
    document.getElementById("printContent").innerHTML = `
      <div class="print-doc">
        ${renderLetterheadHtml("تقرير الامتثال والتجديدات", "ملخص تنفيذي للوثائق المفتوحة المنتهية والمقبلة على الانتهاء خلال 60 يوماً", `COMP-${list.length}`, todayPlus(0))}
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الوثيقة</th>
                <th>المسؤول</th>
                <th>تاريخ الانتهاء (ميلادي / هجري)</th>
                <th>الحالة</th>
                <th>رسوم التجديد</th>
                <th>غرامة محتملة</th>
              </tr>
            </thead>
            <tbody>
              ${list.length ? list.map((d) => {
                const days = daysUntil(d.expiryDate);
                return `
                <tr>
                  <td>${escapeHtml(d.title)}</td>
                  <td>${escapeHtml(d.owner)}</td>
                  <td>${dualDateHtml(d.expiryDate)}</td>
                  <td>${days < 0 ? "منتهٍ" : `متبقٍ ${arCount(days, "يوم واحد", "يومان", "أيام", "يوماً")}`}</td>
                  <td class="num">${fmtSARHtml(d.renewalFee)}</td>
                  <td class="num">${fmtSARHtml(d.penaltyEstimate)}</td>
                </tr>`;
              }).join("") : `<tr><td colspan="6" class="empty-state">لا توجد وثائق مفتوحة مستحقة خلال 60 يوماً.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="font-size:0.84rem;color:var(--muted);border-top:1px solid var(--border);padding-top:10px">
          إجمالي السيولة المطلوبة خلال 60 يوماً: <strong class="num" style="color:var(--navy)">${fmtSARHtml(m.budget60)}</strong> • مخاطر الغرامات على البنود الحرجة: <strong class="num" style="color:var(--red)">${fmtSARHtml(m.penaltyExposure)}</strong>
        </div>
      </div>`;
    document.body.classList.add("has-print-modal");
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function openDocModal(doc = null) {
    document.getElementById("docModalTitle").textContent = doc ? `تعديل الالتزام ${doc.id}` : "إضافة التزام أو وثيقة جديدة";
    document.getElementById("dcId").value = doc ? doc.id : "";
    document.getElementById("dcTitle").value = doc ? doc.title : "";
    document.getElementById("dcCategory").value = doc ? doc.category : "التراخيص والمنشأة";
    document.getElementById("dcRef").value = doc ? doc.ref : "";
    document.getElementById("dcOwner").value = doc ? doc.owner : "";
    document.getElementById("dcOwnerPhone").value = doc ? (doc.ownerPhone || "") : "";
    document.getElementById("dcExpiry").value = doc ? doc.expiryDate : todayPlus(30);
    document.getElementById("dcFee").value = doc ? doc.renewalFee : 0;
    document.getElementById("dcPenalty").value = doc ? doc.penaltyEstimate : 0;
    document.getElementById("dcStatus").value = doc ? doc.status : "لم يبدأ";
    document.getElementById("dcSuspension").checked = doc ? Boolean(doc.suspensionRisk) : false;
    document.getElementById("dcNotes").value = doc ? doc.notes : "";
    openModal("docModal");
  }

  function openBrandingModal() {
    const b = state.branding || DEFAULT_BRANDING;
    document.getElementById("brName").value = b.name || "";
    document.getElementById("brCr").value = b.cr || "";
    document.getElementById("brVat").value = b.vat || "";
    document.getElementById("brPhone").value = b.phone || "";
    document.getElementById("brLogoFile").value = "";
    pendingLogoDataUrl = b.logoDataUrl || "";
    renderLogoPreview(pendingLogoDataUrl);
    openModal("brandingModal");
  }

  function exportCsv() {
    const headers = ["الرقم", "الوثيقة", "القطاع", "المرجع", "المسؤول", "تاريخ الانتهاء ميلادي", "تاريخ الانتهاء هجري", "الأيام المتبقية", "رسوم التجديد", "غرامة التأخير المقدّرة", "خطر إيقاف خدمات", "الحالة", "ملاحظات"];
    const rows = state.docs.map((d) => [
      d.id, d.title, d.category, d.ref, d.owner, d.expiryDate, formatHijri(d.expiryDate),
      Number(daysUntil(d.expiryDate)) || 0, Number(d.renewalFee) || 0, Number(d.penaltyEstimate) || 0,
      d.suspensionRisk ? "نعم" : "لا", d.status, d.notes
    ]);
    const filename = `compliance-radar-${todayPlus(0)}.xlsx`;
    if (typeof window.exportToXlsx === "function") {
      window.exportToXlsx({ filename, sheetName: "الالتزامات والتجديدات", headers, rows });
      showToast("تم تصدير ملف Excel (.xlsx) بنجاح");
      return;
    }
    const csv = "\uFEFF" + [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `compliance-radar-${todayPlus(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير سجل الالتزامات");
  }

  async function copyWhatsappBrief() {
    const text = buildOfficerWhatsappText();
    try {
      await navigator.clipboard.writeText(text);
      showToast("تم نسخ قائمة المهام العاجلة — يمكنك لصقها مباشرة في واتساب");
    } catch (_) {
      window.prompt("انسخ القائمة التالية:", text);
    }
  }

  /* Events */
  document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);
  document.getElementById("gotoRegisterBtn").addEventListener("click", () => switchView("register"));
  document.getElementById("newDocBtn").addEventListener("click", () => openDocModal(null));
  document.getElementById("openBrandingBtn").addEventListener("click", openBrandingModal);
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("openExecReportBtn").addEventListener("click", openExecReport);
  document.getElementById("budgetPrintBtn").addEventListener("click", openExecReport);
  document.getElementById("copyOfficerListBtn").addEventListener("click", copyWhatsappBrief);
  document.getElementById("copyModalWaBtn").addEventListener("click", copyWhatsappBrief);
  document.getElementById("budgetOpenWaBtn").addEventListener("click", () => openDirectWhatsapp("", buildOfficerWhatsappText()));
  document.getElementById("openModalWaBtn").addEventListener("click", () => openDirectWhatsapp("", buildOfficerWhatsappText()));
  document.getElementById("doPrintBtn").addEventListener("click", () => window.print());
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
      phone: document.getElementById("brPhone").value.trim(),
      logoDataUrl: pendingLogoDataUrl
    };
    saveState();
    closeModal("brandingModal");
    renderAll();
    showToast(`تم تطبيق هوية «${state.branding.name}» على النظام والطباعة`);
  });

  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.id); });
  });

  ["docSearch", "catFilter", "riskFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderRegister);
    document.getElementById(id).addEventListener("change", renderRegister);
  });

  document.getElementById("docForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const existingId = document.getElementById("dcId").value;
    const payload = {
      id: existingId || nextSequentialId("DOC", state.docs, 509),
      title: document.getElementById("dcTitle").value.trim(),
      category: document.getElementById("dcCategory").value,
      ref: document.getElementById("dcRef").value.trim(),
      owner: document.getElementById("dcOwner").value.trim(),
      ownerPhone: document.getElementById("dcOwnerPhone").value.trim(),
      expiryDate: document.getElementById("dcExpiry").value,
      renewalFee: Math.max(0, Number(document.getElementById("dcFee").value || 0)),
      penaltyEstimate: Math.max(0, Number(document.getElementById("dcPenalty").value || 0)),
      suspensionRisk: document.getElementById("dcSuspension").checked,
      status: document.getElementById("dcStatus").value,
      notes: document.getElementById("dcNotes").value.trim()
    };
    if (existingId) {
      const idx = state.docs.findIndex((x) => x.id === existingId);
      if (idx >= 0) state.docs[idx] = payload;
      showToast(`تم تحديث الالتزام ${payload.id}`);
    } else {
      state.docs.unshift(payload);
      showToast(`تمت إضافة الالتزام ${payload.id}`);
    }
    saveState();
    closeModal("docModal");
    renderAll();
  });

  document.body.addEventListener("click", (e) => {
    const waDoc = e.target.closest("[data-wa-doc]");
    if (waDoc) {
      const doc = state.docs.find((x) => x.id === waDoc.dataset.waDoc);
      if (doc) openDirectWhatsapp(doc.ownerPhone || "", buildSingleDocWhatsappText(doc));
      return;
    }
    const renewBtn = e.target.closest("[data-renew]");
    if (renewBtn) {
      const doc = state.docs.find((x) => x.id === renewBtn.dataset.renew);
      if (doc) {
        const periodSelect = Array.from(document.querySelectorAll("[data-period-for]"))
          .find((el) => el.dataset.periodFor === doc.id);
        const months = Number(renewBtn.dataset.renewMonths || (periodSelect ? periodSelect.value : defaultRenewMonths(doc)));
        doc.expiryDate = addMonths(doc.expiryDate, months);
        doc.status = "لم يبدأ";
        doc.lastRenewedAt = todayPlus(0);
        saveState();
        renderAll();
        showToast(`تم تمديد «${doc.title}» لمدة ${monthsLabel(months)} حتى ${doc.expiryDate} — وستستمر مراقبته تلقائياً`);
      }
      return;
    }
    const editBtn = e.target.closest("[data-edit]");
    if (editBtn) {
      const doc = state.docs.find((x) => x.id === editBtn.dataset.edit);
      if (doc) openDocModal(doc);
      return;
    }
    const delBtn = e.target.closest("[data-delete]");
    if (delBtn) {
      const id = delBtn.dataset.delete;
      if (!window.confirm(`هل أنت متأكد من حذف الالتزام ${id}؟`)) return;
      state.docs = state.docs.filter((x) => x.id !== id);
      saveState();
      renderAll();
      showToast(`تم حذف الالتزام ${id}`);
    }
  });

  document.body.addEventListener("change", (e) => {
    const sel = e.target.closest("[data-quick-status]");
    if (sel) {
      const doc = state.docs.find((x) => x.id === sel.dataset.quickStatus);
      if (doc) {
        doc.status = sel.value;
        saveState();
        renderAll();
        showToast(`تم تحديث حالة ${doc.id} إلى «${doc.status}»`);
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      ["brandingModal", "docModal", "printModal"].forEach(closeModal);
      closeMobileSidebar();
    }
  });

  renderAll();
})();
