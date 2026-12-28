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

  const STORAGE_KEY = "pricing_margins_demo_v4";

  function todayPlus(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function nextQuoteId() {
    const maxNum = state.quotes.reduce((max, q) => {
      const m = String(q.id || "").match(/(\d+)$/);
      const n = m ? Number(m[1]) : 0;
      return n > max ? n : max;
    }, 305);
    return `QT-${maxNum + 1}`;
  }

  function getSeedData() {
    return {
      minMargin: 15,
      catalog: [
        { id: "c1", name: "توريد وتركيب مكيف سبليت 18 ألف وحدة", cost: 1650, price: 2250 },
        { id: "c2", name: "صيانة وتنظيف مكيف سبليت (وحدة واحدة)", cost: 70, price: 150 },
        { id: "c3", name: "تمديد لوحة توزيع كهربائية فرعية", cost: 1100, price: 1850 },
        { id: "c4", name: "تركيب كشاف LED خارجي مع التأسيس", cost: 140, price: 260 },
        { id: "c5", name: "عقد صيانة وقائية ربع سنوي (حتى 10 وحدات)", cost: 900, price: 1800 }
      ],
      quotes: [
        {
          id: "QT-301",
          client: "مجمع السدير التجاري",
          phone: "05X-XXX-0301",
          title: "توريد وتركيب 6 مكيفات سبليت",
          date: todayPlus(-4),
          validity: 14,
          status: "مرسل",
          vatRate: 0.15,
          discount: 300,
          notes: "الدفعة الأولى 50% عند التعميد والمتبقي 50% عند التسليم. الضمان سنة على التركيب.",
          items: [
            { desc: "توريد وتركيب مكيف سبليت 18 ألف وحدة", qty: 6, cost: 1650, price: 2250 }
          ]
        },
        {
          id: "QT-302",
          client: "استراحة الريف الفاخرة",
          phone: "05X-XXX-0302",
          title: "تحديث إنارة السور والممرات الخارجية",
          date: todayPlus(-7),
          validity: 10,
          status: "مقبول",
          vatRate: 0.15,
          discount: 0,
          notes: "التنفيذ خلال 4 أيام عمل من تاريخ التعميد.",
          items: [
            { desc: "تركيب كشاف LED خارجي مع التأسيس", qty: 18, cost: 140, price: 260 },
            { desc: "تمديد لوحة توزيع كهربائية فرعية", qty: 1, cost: 1100, price: 1850 }
          ]
        },
        {
          id: "QT-303",
          client: "شركة أركان للتطوير العقاري",
          phone: "05X-XXX-0303",
          title: "عقد صيانة وقائية سنوي للمكاتب",
          date: todayPlus(-2),
          validity: 15,
          status: "مرسل",
          vatRate: 0.15,
          discount: 200,
          notes: "يشمل 4 زيارات دورية سنوية والاستجابة للطوارئ خلال 24 ساعة.",
          items: [
            { desc: "عقد صيانة وقائية ربع سنوي (حتى 10 وحدات)", qty: 4, cost: 900, price: 1800 }
          ]
        },
        {
          id: "QT-304",
          client: "مخبز القمح الذهبي",
          phone: "05X-XXX-0304",
          title: "صيانة عاجلة وتنظيف وحدات التبريد",
          date: todayPlus(-11),
          validity: 7,
          status: "مرفوض",
          vatRate: 0.15,
          discount: 0,
          notes: "العميل طلب خصماً أعلى — السعر المعروض بهامش ضعيف أصلاً.",
          items: [
            { desc: "صيانة وتنظيف مكيف سبليت (وحدة واحدة)", qty: 8, cost: 110, price: 125 }
          ]
        },
        {
          id: "QT-305",
          client: "مدارس النخبة الأهلية",
          phone: "05X-XXX-0305",
          title: "تجديد قواطع وإنارة الجناح الغربي",
          date: todayPlus(-1),
          validity: 21,
          status: "مسودة",
          vatRate: 0.15,
          discount: 0,
          notes: "عرض مبدئي للمراجعة الداخلية قبل الإرسال.",
          items: [
            { desc: "تمديد لوحة توزيع كهربائية فرعية", qty: 2, cost: 1100, price: 1850 },
            { desc: "تركيب كشاف LED خارجي مع التأسيس", qty: 10, cost: 140, price: 260 }
          ]
        }
      ]
    };
  }

  let state = loadState();
  let editingQuoteId = null;
  let builderItems = [
    { desc: "توريد وتركيب مكيف سبليت 18 ألف وحدة", qty: 2, cost: 1650, price: 2250 }
  ];
  let previewQuoteObj = null;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2900);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.catalog) && Array.isArray(parsed.quotes)) {
          if (typeof parsed.minMargin !== "number" || Number.isNaN(parsed.minMargin)) {
            parsed.minMargin = 15;
          }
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

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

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
  const fmtSARExact = (n) => `${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س`;
  const fmtSARHtml = (n) => {
    const v = Math.round(Number(n || 0));
    const sign = v < 0 ? "-" : "";
    return `<span class="money-val"><bdi dir="ltr">${sign}${Math.abs(v).toLocaleString("en-US")}</bdi>&nbsp;ر.س</span>`;
  };
  const fmtSARExactHtml = (n) => {
    const v = Number(n || 0);
    const sign = v < 0 ? "-" : "";
    const abs = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `<span class="money-val"><bdi dir="ltr">${sign}${abs}</bdi>&nbsp;ر.س</span>`;
  };
  const fmtSARSmartHtml = (n) => {
    const v = Number(n || 0);
    return Number.isInteger(v) ? fmtSARHtml(v) : fmtSARExactHtml(v);
  };
  const ltrHtml = (v) => `<bdi dir="ltr" class="ltr-val">${escapeHtml(v)}</bdi>`;

  function calcTotals(items, discount = 0, vatRate = 0.15) {
    const cost = items.reduce((s, it) => s + Math.max(0, Number(it.qty || 0)) * Math.max(0, Number(it.cost || 0)), 0);
    const subtotal = items.reduce((s, it) => s + Math.max(0, Number(it.qty || 0)) * Math.max(0, Number(it.price || 0)), 0);
    const effectiveDiscount = Math.min(subtotal, Math.max(0, Number(discount || 0)));
    const afterDiscount = Math.max(0, subtotal - effectiveDiscount);
    const vat = afterDiscount * Math.max(0, Number(vatRate || 0));
    const grand = afterDiscount + vat;
    const profit = afterDiscount - cost;
    const marginPct = afterDiscount > 0 ? Math.round((profit / afterDiscount) * 100) : (cost > 0 ? -100 : 0);
    return { cost, subtotal, effectiveDiscount, afterDiscount, vat, grand, profit, marginPct };
  }

  function statusBadge(s) {
    const map = { "مسودة": "b-draft", "مرسل": "b-sent", "مقبول": "b-accepted", "مرفوض": "b-rejected" };
    return `<span class="badge ${map[s] || "b-draft"}">${escapeHtml(s)}</span>`;
  }

  /* Navigation */
  const pageTitles = {
    dashboard: "لوحة المبيعات والأرباح",
    builder: "إنشاء عرض سعر",
    quotes: "سجل العروض والمتابعة",
    catalog: "دليل الأسعار السريع"
  };

  function switchView(view) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    document.getElementById("pageTitle").textContent = pageTitles[view] || "التسعير والأرباح";
    closeMobileSidebar();
    renderAll();
  }
  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  }
  function closePrintModal() {
    document.getElementById("printModal").classList.remove("open", "print-active");
    if (!document.querySelector(".modal-backdrop.print-active")) {
      document.body.classList.remove("has-print-modal");
    }
  }

  /* Renders */
  function renderDashboard() {
    const total = state.quotes.length;
    const accepted = state.quotes.filter((q) => q.status === "مقبول");
    const sent = state.quotes.filter((q) => q.status === "مرسل");
    const decided = accepted.length + state.quotes.filter((q) => q.status === "مرفوض").length;
    const winRate = decided ? Math.round((accepted.length / decided) * 100) : 0;

    const acceptedRev = accepted.reduce((s, q) => s + calcTotals(q.items, q.discount, q.vatRate).grand, 0);
    const acceptedProfit = accepted.reduce((s, q) => s + calcTotals(q.items, q.discount, q.vatRate).profit, 0);
    const pipelineValue = sent.reduce((s, q) => s + calcTotals(q.items, q.discount, q.vatRate).grand, 0);

    document.getElementById("pendingQuotesBadge").textContent = sent.length;
    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div>
          <div class="kpi-label">إجمالي العروض الصادرة</div>
          <div class="kpi-value num">${total}</div>
          <div class="kpi-note">نسبة قبول العروض: ${ltrHtml(winRate + "%")}</div>
        </div>
        <div class="kpi-icon ic-blue"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">مبيعات معتمدة (مقبولة)</div>
          <div class="kpi-value num">${fmtSARHtml(acceptedRev)}</div>
          <div class="kpi-note">${arCount(accepted.length, "عرض معتمد واحد", "عرضان معتمدان", "عروض معتمدة", "عرضاً معتمداً")}</div>
        </div>
        <div class="kpi-icon ic-green"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">صافي الربح التقديري (المعتمد)</div>
          <div class="kpi-value num">${fmtSARHtml(acceptedProfit)}</div>
          <div class="kpi-note">بعد خصم تكلفة البنود</div>
        </div>
        <div class="kpi-icon ic-teal"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">عروض معلقة بانتظار رد</div>
          <div class="kpi-value num">${fmtSARHtml(pipelineValue)}</div>
          <div class="kpi-note">${arCount(sent.length, "صفقة واحدة تحتاج متابعة", "صفقتان تحتاجان متابعة", "صفقات تحتاج متابعة", "صفقة تحتاج متابعة")}</div>
        </div>
        <div class="kpi-icon ic-amber"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
      </div>
    `;

    const statuses = [
      { key: "مقبول", color: "#059669" },
      { key: "مرسل", color: "#d97706" },
      { key: "مسودة", color: "#64748b" },
      { key: "مرفوض", color: "#dc2626" }
    ];
    const grandAll = Math.max(1, state.quotes.reduce((s, q) => s + calcTotals(q.items, q.discount, q.vatRate).grand, 0));
    document.getElementById("statusBars").innerHTML = statuses.map((st) => {
      const group = state.quotes.filter((q) => q.status === st.key);
      const sum = group.reduce((s, q) => s + calcTotals(q.items, q.discount, q.vatRate).grand, 0);
      const pct = Math.round((sum / grandAll) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${st.key} (${group.length})</span><span class="num"><strong>${fmtSARHtml(sum)}</strong></span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${st.color}"></div></div>
        </div>`;
    }).join("");

    document.getElementById("followupAlerts").innerHTML = sent.length
      ? sent.map((q) => {
        const t = calcTotals(q.items, q.discount, q.vatRate);
        return `
          <div class="alert-item">
            <div>
              <div class="cell-title">${escapeHtml(q.client)} (${ltrHtml(q.id)})</div>
              <div class="cell-sub">${escapeHtml(q.title)} — ${fmtSARHtml(t.grand)}</div>
            </div>
            <button class="btn btn-secondary btn-sm" data-wa-followup="${escapeHtml(q.id)}">نسخ متابعة</button>
          </div>`;
      }).join("")
      : `<div class="empty-state">لا توجد عروض معلّقة بانتظار الرد حالياً.</div>`;

    document.getElementById("recentQuotesBody").innerHTML = state.quotes.slice(0, 5).map((q) => {
      const t = calcTotals(q.items, q.discount, q.vatRate);
      const marginBadge = t.profit < 0
        ? `<span class="badge b-rejected" style="margin-right:4px">خسارة</span>`
        : t.marginPct < state.minMargin
          ? `<span class="badge b-sent" style="margin-right:4px">دون الحد</span>`
          : "";
      return `
        <tr>
          <td data-label="الرقم" class="num cell-title">${ltrHtml(q.id)}</td>
          <td data-label="العميل"><div class="cell-title">${escapeHtml(q.client)}</div><div class="cell-sub">${escapeHtml(q.title)}</div></td>
          <td data-label="التاريخ" class="num">${ltrHtml(q.date)}</td>
          <td data-label="الإجمالي" class="num">${fmtSARHtml(t.grand)}</td>
          <td data-label="صافي الربح" class="num">${fmtSARHtml(t.profit)}</td>
          <td data-label="الهامش" class="num"><strong>${ltrHtml(t.marginPct + "%")}</strong>${marginBadge}</td>
          <td data-label="الحالة">${statusBadge(q.status)}</td>
        </tr>`;
    }).join("");
  }

  function renderQuickCatalogSelect() {
    document.getElementById("quickCatalogSelect").innerHTML =
      `<option value="">+ إدراج سريع من الدليل...</option>` +
      state.catalog.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${c.price} ر.س)</option>`).join("");
  }

  function renderBuilderItems() {
    const tbody = document.getElementById("builderItemsBody");
    tbody.innerHTML = builderItems.map((it, i) => `
      <tr>
        <td><input class="input" data-item-idx="${i}" data-field="desc" value="${escapeHtml(it.desc)}" placeholder="وصف الخدمة أو الصنف" /></td>
        <td><input class="input num" type="text" inputmode="decimal" lang="en" dir="ltr" data-num-input="1" min="0" data-item-idx="${i}" data-field="qty" value="${Math.max(0, Number(it.qty || 0))}" /></td>
        <td><input class="input num" type="text" inputmode="decimal" lang="en" dir="ltr" data-num-input="1" min="0" step="any" data-item-idx="${i}" data-field="cost" value="${Math.max(0, Number(it.cost || 0))}" /></td>
        <td><input class="input num" type="text" inputmode="decimal" lang="en" dir="ltr" data-num-input="1" min="0" step="any" data-item-idx="${i}" data-field="price" value="${Math.max(0, Number(it.price || 0))}" /></td>
        <td class="num cell-title">${fmtSARSmartHtml(Math.max(0, it.qty || 0) * Math.max(0, it.price || 0))}</td>
        <td><button type="button" class="btn btn-danger btn-sm" data-remove-item="${i}">&times;</button></td>
      </tr>`).join("");
    updateBuilderSummary();
  }

  function updateBuilderSummary() {
    const discount = Math.max(0, Number(document.getElementById("qDiscount").value || 0));
    const vatRate = Number(document.getElementById("qVat").value || 0);
    const minMargin = state.minMargin;
    const t = calcTotals(builderItems, discount, vatRate);
    document.getElementById("sumCost").innerHTML = fmtSARExactHtml(t.cost);
    document.getElementById("sumSubtotal").innerHTML = fmtSARExactHtml(t.subtotal);
    document.getElementById("vatLabel").textContent = vatRate > 0 ? "ضريبة القيمة المضافة (15%)" : "ضريبة القيمة المضافة (0%)";
    document.getElementById("sumVat").innerHTML = fmtSARExactHtml(t.vat);
    document.getElementById("sumGrand").innerHTML = fmtSARExactHtml(t.grand);
    document.getElementById("sumProfit").innerHTML = `${fmtSARHtml(t.profit)} (${ltrHtml(t.marginPct + "%")})`;

    const card = document.getElementById("marginCard");
    const hint = document.getElementById("marginHint");
    card.classList.remove("warn", "danger", "neutral");
    if (t.subtotal === 0 && t.cost === 0) {
      card.classList.add("neutral");
      hint.textContent = "أضف بنود العرض لحساب صافي الربح وهامش الربحية.";
    } else if (t.profit < 0) {
      card.classList.add("danger");
      hint.textContent = "تحذير: هذا العرض يحقق خسارة! راجع الأسعار أو الخصم قبل الاعتماد.";
    } else if (t.marginPct < minMargin) {
      card.classList.add("warn");
      hint.textContent = `تنبيه: هامش الربح (${t.marginPct}%) أقل من الحد الذي حددته (${minMargin}%) — راجع التسعير قبل الاعتماد.`;
    } else {
      hint.textContent = `هامش ربح ممتاز ويحقق الحد المطلوب (${minMargin}% فأكثر).`;
    }
  }

  function getCurrentBuilderQuote() {
    const existing = editingQuoteId ? state.quotes.find((q) => q.id === editingQuoteId) : null;
    const cleanItems = builderItems
      .filter((it) => it.desc.trim() || Number(it.price || 0) > 0)
      .map((it) => ({
        desc: it.desc.trim(),
        qty: Math.max(0, Number(it.qty || 0)),
        cost: Math.max(0, Number(it.cost || 0)),
        price: Math.max(0, Number(it.price || 0))
      }));
    return {
      id: editingQuoteId || nextQuoteId(),
      client: document.getElementById("qClient").value.trim() || "عميل غير محدد",
      phone: document.getElementById("qPhone").value.trim(),
      title: document.getElementById("qTitle").value.trim() || "عرض سعر توريد وتنفيذ",
      date: existing ? existing.date : todayPlus(0),
      validity: Math.max(1, Number(document.getElementById("qValidity").value || 14)),
      status: document.getElementById("qStatus").value,
      vatRate: Number(document.getElementById("qVat").value || 0),
      discount: Math.max(0, Number(document.getElementById("qDiscount").value || 0)),
      notes: document.getElementById("qNotes").value.trim(),
      items: cleanItems
    };
  }

  function loadQuoteIntoBuilder(q) {
    editingQuoteId = q ? q.id : null;
    document.getElementById("builderTitle").textContent = q ? `تعديل عرض السعر ${q.id}` : "إنشاء عرض سعر جديد";
    document.getElementById("qClient").value = q ? q.client : "";
    document.getElementById("qPhone").value = q ? q.phone : "";
    document.getElementById("qTitle").value = q ? q.title : "";
    document.getElementById("qValidity").value = q ? q.validity : 14;
    document.getElementById("qStatus").value = q ? q.status : "مرسل";
    document.getElementById("qVat").value = q ? String(q.vatRate) : "0.15";
    document.getElementById("qDiscount").value = q ? q.discount : 0;
    document.getElementById("qNotes").value = q ? q.notes : "الدفعة الأولى 50% عند التعميد والمتبقي 50% عند التسليم. الضمان سنة كاملة على التركيب.";
    builderItems = q ? q.items.map((it) => ({ ...it })) : [{ desc: "", qty: 1, cost: 0, price: 0 }];
    renderQuickCatalogSelect();
    renderBuilderItems();
    switchView("builder");
  }

  function renderQuotesTable() {
    const search = document.getElementById("quoteSearch").value.trim().toLowerCase();
    const st = document.getElementById("quoteStatusFilter").value;
    const list = state.quotes.filter((q) => {
      if (st !== "all" && q.status !== st) return false;
      if (search && !`${q.id} ${q.client} ${q.title}`.toLowerCase().includes(search)) return false;
      return true;
    });
    document.getElementById("quotesCount").textContent = list.length;
    document.getElementById("quotesTableBody").innerHTML = list.length
      ? list.map((q) => {
        const t = calcTotals(q.items, q.discount, q.vatRate);
        const marginBadge = t.profit < 0
          ? `<span class="badge b-rejected" style="margin-right:4px">خسارة</span>`
          : t.marginPct < state.minMargin
            ? `<span class="badge b-sent" style="margin-right:4px">دون الحد</span>`
            : "";
        return `
          <tr>
            <td data-label="الرقم" class="num cell-title">${ltrHtml(q.id)}</td>
            <td data-label="العميل والمشروع"><div class="cell-title">${escapeHtml(q.client)}</div><div class="cell-sub">${escapeHtml(q.title)}</div></td>
            <td data-label="التاريخ" class="num">${ltrHtml(q.date)}</td>
            <td data-label="الإجمالي" class="num cell-title">${fmtSARHtml(t.grand)}</td>
            <td data-label="الربح / الهامش"><div class="num">${fmtSARHtml(t.profit)}</div><div class="cell-sub">هامش ${ltrHtml(t.marginPct + "%")}${marginBadge}</div></td>
            <td data-label="الحالة">
              <select class="select" style="padding:4px 8px;font-size:0.8rem;width:auto" data-quick-qstatus="${escapeHtml(q.id)}">
                ${["مسودة", "مرسل", "مقبول", "مرفوض"].map((s) => `<option value="${s}" ${q.status === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
            </td>
            <td data-label="إجراءات">
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                <button class="btn btn-secondary btn-sm" data-preview-q="${escapeHtml(q.id)}">طباعة</button>
                <button class="btn btn-secondary btn-sm" data-wa-followup="${escapeHtml(q.id)}">واتساب</button>
                <button class="btn btn-secondary btn-sm" data-edit-q="${escapeHtml(q.id)}">تعديل</button>
                <button class="btn btn-danger btn-sm" data-del-q="${escapeHtml(q.id)}">&times;</button>
              </div>
            </td>
          </tr>`;
      }).join("")
      : `<tr><td colspan="7" class="empty-state">لا توجد عروض مطابقة.</td></tr>`;
  }

  function renderCatalog() {
    document.getElementById("catalogTableBody").innerHTML = state.catalog.map((c) => {
      const profit = c.price - c.cost;
      const pct = c.price > 0 ? Math.round((profit / c.price) * 100) : 0;
      return `
        <tr>
          <td data-label="الخدمة / المنتج" class="cell-title">${escapeHtml(c.name)}</td>
          <td data-label="التكلفة الداخلية" class="num">${fmtSARHtml(c.cost)}</td>
          <td data-label="سعر البيع" class="num">${fmtSARHtml(c.price)}</td>
          <td data-label="الربح للوحدة" class="num">${fmtSARHtml(profit)}</td>
          <td data-label="الهامش" class="num"><strong>${ltrHtml(pct + "%")}</strong></td>
          <td data-label="حذف"><button class="btn btn-danger btn-sm" data-del-cat="${escapeHtml(c.id)}">حذف</button></td>
        </tr>`;
    }).join("");
  }

  function openQuotePreview(q) {
    previewQuoteObj = q;
    const printableItems = (q.items || []).filter((it) => it.desc.trim() || Number(it.price || 0) > 0);
    const t = calcTotals(printableItems, q.discount, q.vatRate);
    document.getElementById("printContent").innerHTML = `
      <div class="quote-doc">
        <div class="quote-doc-head">
          <div>
            <h2 style="color:var(--navy);font-size:1.35rem">اسم منشأتك — عروض الأسعار والمبيعات</h2>
            <p style="font-size:0.84rem;color:var(--muted)">عرض سعر مبدئي — نموذج تجريبي</p>
          </div>
          <div style="text-align:left">
            <div class="num" style="font-size:1.15rem;font-weight:700;color:var(--blue)">${ltrHtml(q.id)}</div>
            <div class="num" style="font-size:0.82rem;color:var(--muted)">التاريخ: ${ltrHtml(q.date)}</div>
          </div>
        </div>
        <div class="quote-doc-meta">
          <div><strong>مُقدّم إلى:</strong> ${escapeHtml(q.client)}</div>
          <div><strong>الجوال:</strong> <span class="num">${ltrHtml(q.phone || "—")}</span></div>
          <div><strong>الموضوع:</strong> ${escapeHtml(q.title)}</div>
          <div><strong>صلاحية العرض:</strong> ${arCount(q.validity, "يوم واحد", "يومان", "أيام", "يوماً")} من تاريخ الإصدار</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>الوصف</th>
                <th>الكمية</th>
                <th>سعر الوحدة</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              ${printableItems.length ? printableItems.map((it, idx) => `
                <tr>
                  <td class="num">${idx + 1}</td>
                  <td>${escapeHtml(it.desc || "بند بدون وصف")}</td>
                  <td class="num">${it.qty}</td>
                  <td class="num">${fmtSARExactHtml(it.price)}</td>
                  <td class="num">${fmtSARExactHtml((it.qty || 0) * (it.price || 0))}</td>
                </tr>`).join("") : `<tr><td colspan="5" class="empty-state">لا توجد بنود مضافة في هذا العرض بعد.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div class="quote-totals">
          <div><span>المجموع قبل الضريبة</span><span class="num">${fmtSARExactHtml(t.subtotal)}</span></div>
          ${t.effectiveDiscount > 0 ? `<div><span>الخصم</span><span class="num money-val"><bdi dir="ltr">-${t.effectiveDiscount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi>&nbsp;ر.س</span></div>` : ""}
          ${q.vatRate > 0 ? `<div><span>ضريبة القيمة المضافة (15%)</span><span class="num">${fmtSARExactHtml(t.vat)}</span></div>` : ""}
          <div class="grand"><span>الإجمالي النهائي</span><span class="num">${fmtSARExactHtml(t.grand)}</span></div>
        </div>
        ${q.notes ? `<div style="background:#f8fafc;border-right:3px solid var(--blue);padding:12px;border-radius:8px;font-size:0.86rem"><strong>الشروط والملاحظات:</strong> ${escapeHtml(q.notes)}</div>` : ""}
        <p style="font-size:0.75rem;color:var(--muted);text-align:center">تنبيه: هذا عرض سعر مبدئي وليس فاتورة ضريبية إلكترونية.</p>
      </div>`;
    document.body.classList.add("has-print-modal");
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function buildWhatsappText(q) {
    const t = calcTotals(q.items, q.discount, q.vatRate);
    return (
      `السلام عليكم أستاذ/ ${q.client}،\n` +
      `نرسل لكم ملخص عرض السعر رقم ${q.id}\n` +
      `المشروع: ${q.title}\n` +
      `الإجمالي النهائي${q.vatRate > 0 ? " (شامل ضريبة 15%)" : ""}: ${fmtSARExact(t.grand)}\n` +
      `صلاحية العرض: ${arCount(q.validity, "يوم واحد", "يومان", "أيام", "يوماً")}\n\n` +
      `يسعدنا الرد على أي استفسار أو اعتماد العرض لبدء التنفيذ.`
    );
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch (_) {
      window.prompt("انسخ النص التالي:", text);
    }
  }

  function exportQuotesCsv() {
    const headers = ["الرقم", "العميل", "المشروع", "التاريخ", "الحالة", "التكلفة الداخلية", "الخصم الفعلي", "الضريبة", "الإجمالي النهائي", "صافي الربح", "الهامش %"];
    const rows = state.quotes.map((q) => {
      const t = calcTotals(q.items, q.discount, q.vatRate);
      return [
        q.id, q.client, q.title, q.date, q.status,
        Number(t.cost.toFixed(2)), Number(t.effectiveDiscount.toFixed(2)),
        Number(t.vat.toFixed(2)), Number(t.grand.toFixed(2)),
        Number(t.profit.toFixed(2)), Number(t.marginPct) || 0
      ];
    });
    const filename = `pricing-quotes-${todayPlus(0)}.xlsx`;
    if (typeof window.exportToXlsx === "function") {
      window.exportToXlsx({ filename, sheetName: "عروض الأسعار", headers, rows });
      showToast("تم تصدير ملف Excel (.xlsx) بنجاح");
      return;
    }
    const csv = "\uFEFF" + [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pricing-quotes-${todayPlus(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير سجل العروض");
  }

  function renderAll() {
    document.getElementById("minMarginInput").value = state.minMargin;
    renderDashboard();
    renderQuotesTable();
    renderCatalog();
    renderQuickCatalogSelect();
    renderBuilderItems();
  }

  /* Events */
  document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);
  document.getElementById("gotoQuotesBtn").addEventListener("click", () => switchView("quotes"));
  document.getElementById("newQuoteBtn").addEventListener("click", () => loadQuoteIntoBuilder(null));
  document.getElementById("clearBuilderBtn").addEventListener("click", () => loadQuoteIntoBuilder(null));
  document.getElementById("exportCsvBtn").addEventListener("click", exportQuotesCsv);
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = getSeedData();
    saveState();
    renderAll();
    showToast("تمت إعادة ضبط البيانات التجريبية");
  });

  document.getElementById("addBlankItemBtn").addEventListener("click", () => {
    builderItems.push({ desc: "", qty: 1, cost: 0, price: 0 });
    renderBuilderItems();
  });
  document.getElementById("quickCatalogSelect").addEventListener("change", (e) => {
    const item = state.catalog.find((c) => c.id === e.target.value);
    if (item) {
      const newRow = { desc: item.name, qty: 1, cost: item.cost, price: item.price };
      if (builderItems.length === 1 && !builderItems[0].desc.trim() && Number(builderItems[0].price || 0) === 0 && Number(builderItems[0].cost || 0) === 0) {
        builderItems[0] = newRow;
      } else {
        builderItems.push(newRow);
      }
      renderBuilderItems();
      e.target.value = "";
      showToast(`تمت إضافة «${item.name}»`);
    }
  });

  document.getElementById("builderItemsBody").addEventListener("input", (e) => {
    const idx = e.target.dataset.itemIdx;
    const field = e.target.dataset.field;
    if (idx == null || !field) return;
    if (field === "desc") {
      builderItems[idx][field] = e.target.value;
    } else {
      const rawNum = Number(e.target.value || 0);
      const safeNum = rawNum < 0 || Number.isNaN(rawNum) ? 0 : rawNum;
      if (rawNum < 0) e.target.value = "0";
      builderItems[idx][field] = safeNum;
    }
    const row = e.target.closest("tr");
    if (row && field !== "desc") {
      row.children[4].innerHTML = fmtSARSmartHtml((builderItems[idx].qty || 0) * (builderItems[idx].price || 0));
    }
    updateBuilderSummary();
  });
  document.getElementById("builderItemsBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove-item]");
    if (btn) {
      builderItems.splice(Number(btn.dataset.removeItem), 1);
      if (!builderItems.length) builderItems.push({ desc: "", qty: 1, cost: 0, price: 0 });
      renderBuilderItems();
    }
  });
  document.getElementById("qDiscount").addEventListener("input", (e) => {
    const val = Number(e.target.value || 0);
    if (val < 0 || Number.isNaN(val)) e.target.value = "0";
    updateBuilderSummary();
  });
  document.getElementById("qVat").addEventListener("change", updateBuilderSummary);
  ["input", "change"].forEach((evt) => {
    document.getElementById("minMarginInput").addEventListener(evt, (e) => {
      const val = Math.min(90, Math.max(0, Number(e.target.value || 0)));
      state.minMargin = val;
      saveState();
      updateBuilderSummary();
      renderDashboard();
      renderQuotesTable();
    });
  });

  document.getElementById("saveQuoteBtn").addEventListener("click", () => {
    const clientInput = document.getElementById("qClient");
    if (!clientInput.value.trim()) {
      showToast("أدخل اسم العميل أو المنشأة قبل حفظ العرض");
      clientInput.focus();
      return;
    }
    if (!builderItems.some((it) => it.desc.trim())) {
      showToast("أضف بنداً واحداً على الأقل مع وصفه");
      return;
    }
    const q = getCurrentBuilderQuote();
    const idx = state.quotes.findIndex((x) => x.id === q.id);
    if (idx >= 0) {
      state.quotes[idx] = q;
      showToast(`تم تحديث عرض السعر ${q.id}`);
    } else {
      state.quotes.unshift(q);
      showToast(`تم حفظ عرض السعر ${q.id} في السجل`);
    }
    editingQuoteId = q.id;
    document.getElementById("builderTitle").textContent = `تعديل عرض السعر ${q.id}`;
    saveState();
    renderDashboard();
    renderQuotesTable();
  });

  document.getElementById("previewQuoteBtn").addEventListener("click", () => openQuotePreview(getCurrentBuilderQuote()));
  document.getElementById("closePrintModal").addEventListener("click", closePrintModal);
  document.getElementById("printModal").addEventListener("click", (e) => {
    if (e.target.id === "printModal") closePrintModal();
  });
  document.getElementById("doPrintBtn").addEventListener("click", () => window.print());
  document.getElementById("copyQuoteWaBtn").addEventListener("click", () => {
    if (previewQuoteObj) copyText(buildWhatsappText(previewQuoteObj), "تم نسخ رسالة العرض — يمكنك لصقها مباشرة في واتساب");
  });

  document.getElementById("quoteSearch").addEventListener("input", renderQuotesTable);
  document.getElementById("quoteStatusFilter").addEventListener("change", renderQuotesTable);

  document.getElementById("catalogForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.catalog.unshift({
      id: "c" + Date.now(),
      name: document.getElementById("catName").value.trim(),
      cost: Math.max(0, Number(document.getElementById("catCost").value || 0)),
      price: Math.max(0, Number(document.getElementById("catPrice").value || 0))
    });
    e.target.reset();
    saveState();
    renderCatalog();
    renderQuickCatalogSelect();
    showToast("تمت إضافة البند إلى دليل الأسعار");
  });

  document.body.addEventListener("click", (e) => {
    const pBtn = e.target.closest("[data-preview-q]");
    if (pBtn) {
      const q = state.quotes.find((x) => x.id === pBtn.dataset.previewQ);
      if (q) openQuotePreview(q);
      return;
    }
    const wBtn = e.target.closest("[data-wa-followup]");
    if (wBtn) {
      const q = state.quotes.find((x) => x.id === wBtn.dataset.waFollowup);
      if (q) copyText(buildWhatsappText(q), `تم نسخ رسالة متابعة ${q.id} للواتساب`);
      return;
    }
    const eBtn = e.target.closest("[data-edit-q]");
    if (eBtn) {
      const q = state.quotes.find((x) => x.id === eBtn.dataset.editQ);
      if (q) loadQuoteIntoBuilder(q);
      return;
    }
    const dBtn = e.target.closest("[data-del-q]");
    if (dBtn) {
      const id = dBtn.dataset.delQ;
      if (!window.confirm(`هل أنت متأكد من حذف عرض السعر ${id}؟`)) return;
      state.quotes = state.quotes.filter((x) => x.id !== id);
      if (editingQuoteId === id) {
        editingQuoteId = null;
        document.getElementById("builderTitle").textContent = "إنشاء عرض سعر جديد";
      }
      saveState();
      renderDashboard();
      renderQuotesTable();
      showToast(`تم حذف العرض ${id}`);
      return;
    }
    const dcBtn = e.target.closest("[data-del-cat]");
    if (dcBtn) {
      const cat = state.catalog.find((x) => x.id === dcBtn.dataset.delCat);
      if (cat && !window.confirm(`هل أنت متأكد من حذف «${cat.name}» من الدليل؟`)) return;
      state.catalog = state.catalog.filter((x) => x.id !== dcBtn.dataset.delCat);
      saveState();
      renderCatalog();
      renderQuickCatalogSelect();
      showToast("تم حذف البند من الدليل");
    }
  });

  document.body.addEventListener("change", (e) => {
    const sel = e.target.closest("[data-quick-qstatus]");
    if (sel) {
      const q = state.quotes.find((x) => x.id === sel.dataset.quickQstatus);
      if (q) {
        q.status = sel.value;
        if (editingQuoteId === q.id) {
          document.getElementById("qStatus").value = q.status;
        }
        saveState();
        renderDashboard();
        renderQuotesTable();
        showToast(`تم تحديث حالة ${q.id} إلى «${q.status}»`);
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closePrintModal();
      closeMobileSidebar();
    }
  });

  renderAll();
})();
