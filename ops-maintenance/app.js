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

  const STORAGE_KEY = "ops_maintenance_demo_v4";

  function todayPlus(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addDaysFromMax(dateStr, days) {
    const base = new Date(dateStr + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ref = base < today ? new Date(today.getTime()) : new Date(base.getTime());
    ref.setDate(ref.getDate() + Number(days || 90));
    const y = ref.getFullYear();
    const m = String(ref.getMonth() + 1).padStart(2, "0");
    const day = String(ref.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function intervalLabel(days) {
    const d = Number(days || 90);
    if (d <= 31) return "شهرياً";
    if (d <= 95) return "ربع سنوياً";
    if (d <= 185) return "نصف سنوياً";
    return "سنوياً";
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
      technicians: [
        { id: "t1", name: "خالد العتيبي", specialty: "تكييف وتبريد", phone: "05X-XXX-0101" },
        { id: "t2", name: "محمد الشهري", specialty: "كهرباء وإنارة", phone: "05X-XXX-0102" },
        { id: "t3", name: "راجيش كومار", specialty: "سباكة وصيانة عامة", phone: "05X-XXX-0103" },
        { id: "t4", name: "فهد القحطاني", specialty: "صيانة دورية ومشرف", phone: "05X-XXX-0104" }
      ],
      orders: [
        {
          id: "WO-1041",
          client: "استراحة النخيل الريفية",
          phone: "05X-XXX-0201",
          location: "حريملاء - حي الشمال",
          category: "تكييف وتبريد",
          techId: "t1",
          date: todayPlus(0),
          priority: "عاجل",
          status: "قيد التنفيذ",
          amount: 1450,
          payment: "بانتظار السداد",
          notes: "ضعف تبريد في 3 مكيفات سبليت بالمجلس الرئيسي وفحص ضغط الفريون."
        },
        {
          id: "WO-1042",
          client: "شركة الأفق للتجارة",
          phone: "05X-XXX-0202",
          location: "الرياض - حي الملقا",
          category: "كهرباء",
          techId: "t2",
          date: todayPlus(0),
          priority: "مرتفع",
          status: "جديد",
          amount: 850,
          payment: "بانتظار السداد",
          notes: "استبدال قاطع رئيسي متعثر في الدور الأول مع فحص لوحة التوزيع."
        },
        {
          id: "WO-1043",
          client: "مجمع الواحة السكني",
          phone: "05X-XXX-0203",
          location: "الرياض - حي حطين",
          category: "سباكة",
          techId: "t3",
          date: todayPlus(-1),
          priority: "عاجل",
          status: "جديد",
          amount: 620,
          payment: "بانتظار السداد",
          notes: "تسريب مياه أسفل مضخة الخزان العلوي وإصلاح صمام عدم الرجوع."
        },
        {
          id: "WO-1044",
          client: "مدارس الأفق الأهلية",
          phone: "05X-XXX-0204",
          location: "الرياض - حي الياسمين",
          category: "صيانة دورية",
          techId: "t4",
          date: todayPlus(-3),
          priority: "عادي",
          status: "مكتمل",
          amount: 3200,
          payment: "مدفوع",
          notes: "صيانة ربع سنوية لـ 20 وحدة تكييف وتنظيف الفلاتر وفحص خطوط التصريف."
        },
        {
          id: "WO-1045",
          client: "نزل الوادي التراثي",
          phone: "05X-XXX-0205",
          location: "ملهم - طريق القصيم",
          category: "صيانة عامة",
          techId: "t3",
          date: todayPlus(-2),
          priority: "مرتفع",
          status: "مكتمل",
          amount: 1180,
          payment: "دفعة جزئية",
          notes: "إصلاح إنارة الحوش الخارجي ومعالجة أقفال 4 أبواب خشبية."
        },
        {
          id: "WO-1046",
          client: "مكتب السدير العقاري",
          phone: "05X-XXX-0206",
          location: "ثادق - الشارع العام",
          category: "تكييف وتبريد",
          techId: "t1",
          date: todayPlus(2),
          priority: "عادي",
          status: "مؤجل",
          amount: 950,
          payment: "بانتظار السداد",
          notes: "بانتظار وصول قطعة المروحة الخارجية من المورد."
        },
        {
          id: "WO-1047",
          client: "مستودعات الرمال الحديثة",
          phone: "05X-XXX-0207",
          location: "الرياض - الدرعية",
          category: "كهرباء",
          techId: "t2",
          date: todayPlus(-5),
          priority: "عادي",
          status: "مكتمل",
          amount: 2400,
          payment: "مدفوع",
          notes: "تركيب كشافات LED موفرة للطاقة في الممر الخلفي (12 كشاف)."
        }
      ],
      contracts: [
        {
          id: "CT-201",
          client: "مدارس الأفق الأهلية",
          phone: "05X-XXX-0204",
          location: "الرياض - حي الياسمين",
          scope: "صيانة 20 وحدة تكييف + كهرباء (زيارة كل 3 أشهر)",
          value: 14500,
          intervalDays: 90,
          nextVisit: todayPlus(4),
          endDate: todayPlus(22)
        },
        {
          id: "CT-202",
          client: "استراحة النخيل الريفية",
          phone: "05X-XXX-0201",
          location: "حريملاء - حي الشمال",
          scope: "صيانة وقائية شهرية للتكييف والمسابح والإنارة",
          value: 9600,
          intervalDays: 30,
          nextVisit: todayPlus(9),
          endDate: todayPlus(135)
        },
        {
          id: "CT-203",
          client: "مجمع الواحة السكني",
          phone: "05X-XXX-0203",
          location: "الرياض - حي حطين",
          scope: "سباكة ومضخات وخزانات + طوارئ شهرية",
          value: 18000,
          intervalDays: 30,
          nextVisit: todayPlus(-2),
          endDate: todayPlus(70)
        },
        {
          id: "CT-204",
          client: "نزل الوادي التراثي",
          phone: "05X-XXX-0205",
          location: "ملهم - طريق القصيم",
          scope: "صيانة شاملة نصف سنوية للغرف والحديقة",
          value: 11200,
          intervalDays: 180,
          nextVisit: todayPlus(19),
          endDate: todayPlus(15)
        }
      ]
    };
  }

  let state = loadState();
  let activePrintOrderId = null;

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
        if (parsed && Array.isArray(parsed.technicians) && Array.isArray(parsed.orders) && Array.isArray(parsed.contracts)) {
          parsed.contracts.forEach((c) => {
            if (!c.intervalDays) c.intervalDays = 90;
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

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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

  const fmtSAR = (n) => `${Number(n || 0).toLocaleString("en-US")} ر.س`;
  const fmtSARHtml = (n) => {
    const v = Number(n || 0);
    const sign = v < 0 ? "-" : "";
    return `<span class="money-val"><bdi dir="ltr">${sign}${Math.abs(v).toLocaleString("en-US")}</bdi>&nbsp;ر.س</span>`;
  };
  const ltrHtml = (v) => `<bdi dir="ltr" class="ltr-val">${escapeHtml(v)}</bdi>`;
  const techName = (id) => (state.technicians.find((t) => t.id === id) || { name: "غير محدد" }).name;
  const daysUntil = (dateStr) => {
    const target = new Date(dateStr + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / 86400000);
  };
  const isOverdue = (o) => o.status !== "مكتمل" && daysUntil(o.date) < 0;

  function statusBadge(s) {
    const map = { "جديد": "b-new", "قيد التنفيذ": "b-progress", "مكتمل": "b-done", "مؤجل": "b-hold" };
    return `<span class="badge ${map[s] || "b-hold"}">${escapeHtml(s)}</span>`;
  }

  function priorityBadge(p) {
    const map = { "عاجل": "b-urgent", "مرتفع": "b-high", "عادي": "b-normal" };
    return `<span class="badge ${map[p] || "b-normal"}">${escapeHtml(p)}</span>`;
  }

  /* Navigation */
  const pageTitles = {
    dashboard: "لوحة المالك",
    orders: "أوامر العمل",
    technicians: "الفنيون والمهام",
    contracts: "العقود والصيانة الدورية"
  };

  function switchView(view) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    document.getElementById("pageTitle").textContent = pageTitles[view] || "التشغيل والصيانة";
    closeMobileSidebar();
    renderAll();
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  }

  /* Rendering */
  function renderBadges() {
    const openCount = state.orders.filter((o) => o.status !== "مكتمل").length;
    const alertContracts = state.contracts.filter((c) => daysUntil(c.nextVisit) <= 7 || daysUntil(c.endDate) <= 30).length;
    document.getElementById("openOrdersBadge").textContent = openCount;
    document.getElementById("contractsAlertBadge").textContent = alertContracts;
  }

  function renderDashboard() {
    const total = state.orders.length;
    const open = state.orders.filter((o) => o.status !== "مكتمل").length;
    const overdue = state.orders.filter(isOverdue).length;
    const urgent = state.orders.filter((o) => o.priority === "عاجل" && o.status !== "مكتمل").length;
    const completed = state.orders.filter((o) => o.status === "مكتمل").length;
    const completedRevenue = state.orders.filter((o) => o.status === "مكتمل").reduce((s, o) => s + Number(o.amount || 0), 0);
    const pendingCash = state.orders
      .filter((o) => o.status === "مكتمل" && o.payment === "بانتظار السداد")
      .reduce((s, o) => s + Number(o.amount || 0), 0);
    const rate = total ? Math.round((completed / total) * 100) : 0;

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div>
          <div class="kpi-label">إجمالي أوامر العمل</div>
          <div class="kpi-value num">${total}</div>
          <div class="kpi-note">${open} مفتوح • ${overdue} متأخر عن الموعد</div>
        </div>
        <div class="kpi-icon ic-blue"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">بلاغات عاجلة مفتوحة</div>
          <div class="kpi-value num">${urgent}</div>
          <div class="kpi-note">${overdue > 0 ? `إضافة إلى ${arCount(overdue, "أمر متأخر", "أمرين متأخرين", "أوامر متأخرة", "أمراً متأخراً")}` : "لا توجد أوامر متأخرة حالياً"}</div>
        </div>
        <div class="kpi-icon ic-red"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">قيمة الأعمال المكتملة</div>
          <div class="kpi-value num">${fmtSARHtml(completedRevenue)}</div>
          <div class="kpi-note">نسبة الإنجاز: ${ltrHtml(rate + "%")}</div>
        </div>
        <div class="kpi-icon ic-green"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">مستحقات بانتظار التحصيل</div>
          <div class="kpi-value num">${fmtSARHtml(pendingCash)}</div>
          <div class="kpi-note">أوامر مكتملة وجارية بانتظار التحصيل</div>
        </div>
        <div class="kpi-icon ic-amber"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
      </div>
    `;

    // Status bars
    const statuses = [
      { key: "جديد", color: "#2563eb" },
      { key: "قيد التنفيذ", color: "#d97706" },
      { key: "مؤجل", color: "#64748b" },
      { key: "مكتمل", color: "#059669" }
    ];
    document.getElementById("statusBars").innerHTML = statuses.map((st) => {
      const cnt = state.orders.filter((o) => o.status === st.key).length;
      const pct = total ? Math.round((cnt / total) * 100) : 0;
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${st.key}</span><span class="num"><strong>${cnt}</strong> (${ltrHtml(pct + "%")})</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${st.color}"></div></div>
        </div>`;
    }).join("");

    // Alerts
    const alerts = [];
    state.contracts.forEach((c) => {
      const vd = daysUntil(c.nextVisit);
      const ed = daysUntil(c.endDate);
      if (vd <= 7) {
        alerts.push({
          cls: vd < 0 ? "danger" : "warn",
          title: `زيارة دورية: ${c.client}`,
          sub: vd < 0
            ? `متأخرة منذ ${arCount(Math.abs(vd), "يوم واحد", "يومين", "أيام", "يوماً")} (${c.nextVisit})`
            : vd === 0
              ? `موعدها اليوم (${c.nextVisit})`
              : `موعدها بعد ${arCount(vd, "يوم واحد", "يومين", "أيام", "يوماً")} (${c.nextVisit})`,
          contractId: c.id
        });
      }
      if (ed <= 30) {
        alerts.push({
          cls: ed <= 7 ? "danger" : "warn",
          title: `تجديد عقد: ${c.client}`,
          sub: ed < 0
            ? `انتهى العقد (${c.endDate})`
            : ed === 0
              ? `ينتهي اليوم — قيمة العقد ${fmtSAR(c.value)}`
              : `ينتهي خلال ${arCount(ed, "يوم واحد", "يومين", "أيام", "يوماً")} — قيمة العقد ${fmtSAR(c.value)}`,
          contractId: null
        });
      }
    });
    const alertsEl = document.getElementById("dashboardAlerts");
    alertsEl.innerHTML = alerts.length
      ? alerts.slice(0, 4).map((a) => `
        <div class="alert-item ${a.cls}">
          <div>
            <div class="cell-title">${escapeHtml(a.title)}</div>
            <div class="cell-sub">${escapeHtml(a.sub)}</div>
          </div>
          ${a.contractId ? `<button class="btn btn-secondary btn-sm" data-spawn-contract="${escapeHtml(a.contractId)}">إنشاء أمر</button>` : `<span class="badge b-high">تجديد</span>`}
        </div>`).join("")
      : `<div class="empty-state">لا توجد تنبيهات عاجلة حالياً.</div>`;

    // Recent open orders
    const priorityRank = { "عاجل": 0, "مرتفع": 1, "عادي": 2 };
    const recent = [...state.orders]
      .filter((o) => o.status !== "مكتمل")
      .sort((a, b) => {
        const prDiff = (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9);
        if (prDiff !== 0) return prDiff;
        return String(a.date).localeCompare(String(b.date));
      })
      .slice(0, 5);
    document.getElementById("recentOrdersBody").innerHTML = recent.length
      ? recent.map((o) => `
        <tr>
          <td class="num cell-title">${ltrHtml(o.id)}</td>
          <td><div class="cell-title">${escapeHtml(o.client)}</div><div class="cell-sub">${escapeHtml(o.location)}</div></td>
          <td>${escapeHtml(o.category)}</td>
          <td>${escapeHtml(techName(o.techId))}</td>
          <td>${priorityBadge(o.priority)}</td>
          <td>${statusBadge(o.status)}${isOverdue(o) ? `<span class="badge b-urgent" style="margin-right:4px">متأخر</span>` : ""}</td>
          <td class="num">${fmtSARHtml(o.amount)}</td>
        </tr>`).join("")
      : `<tr><td colspan="7" class="empty-state">ممتاز! لا توجد أوامر عمل مفتوحة حالياً.</td></tr>`;
  }

  function getFilteredOrders() {
    const q = document.getElementById("orderSearch").value.trim().toLowerCase();
    const st = document.getElementById("statusFilter").value;
    const pr = document.getElementById("priorityFilter").value;
    return state.orders.filter((o) => {
      if (st === "overdue") {
        if (!isOverdue(o)) return false;
      } else if (st !== "all" && o.status !== st) {
        return false;
      }
      if (pr !== "all" && o.priority !== pr) return false;
      if (q) {
        const hay = `${o.id} ${o.client} ${o.location} ${o.category} ${o.notes} ${techName(o.techId)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderOrders() {
    const list = getFilteredOrders();
    document.getElementById("filteredCount").textContent = list.length;
    document.getElementById("ordersTableBody").innerHTML = list.length
      ? list.map((o) => `
        <tr>
          <td data-label="رقم الأمر" class="num cell-title">${ltrHtml(o.id)}</td>
          <td data-label="العميل والموقع">
            <div class="cell-title">${escapeHtml(o.client)}</div>
            <div class="cell-sub">${escapeHtml(o.location)}</div>
          </td>
          <td data-label="الخدمة" style="max-width:230px">
            <div class="cell-title">${escapeHtml(o.category)}</div>
            <div class="cell-sub">${escapeHtml(o.notes)}</div>
          </td>
          <td data-label="الفني المكلف">${escapeHtml(techName(o.techId))}</td>
          <td data-label="الموعد" class="num">
            <div>${ltrHtml(o.date)}</div>
            ${isOverdue(o) ? `<span class="badge b-urgent" style="margin-top:4px">متأخر</span>` : ""}
          </td>
          <td data-label="الأولوية">${priorityBadge(o.priority)}</td>
          <td data-label="الحالة">
            <select class="select" style="padding:4px 8px;font-size:0.8rem" data-quick-status="${escapeHtml(o.id)}">
              ${["جديد", "قيد التنفيذ", "مؤجل", "مكتمل"].map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td data-label="المبلغ / السداد">
            <div class="num cell-title">${fmtSARHtml(o.amount)}</div>
            <div class="cell-sub">${escapeHtml(o.payment)}</div>
          </td>
          <td data-label="إجراءات">
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              <button class="btn btn-secondary btn-sm" data-print="${escapeHtml(o.id)}" title="طباعة / واتساب">تقرير</button>
              <button class="btn btn-secondary btn-sm" data-edit="${escapeHtml(o.id)}" title="تعديل">تعديل</button>
              <button class="btn btn-danger btn-sm" data-delete="${escapeHtml(o.id)}" title="حذف">&times;</button>
            </div>
          </td>
        </tr>`).join("")
      : `<tr><td colspan="9" class="empty-state">لا توجد نتائج مطابقة للبحث.</td></tr>`;
  }

  function renderTechnicians() {
    document.getElementById("techGrid").innerHTML = state.technicians.map((t) => {
      const all = state.orders.filter((o) => o.techId === t.id);
      const active = all.filter((o) => o.status !== "مكتمل").length;
      const done = all.filter((o) => o.status === "مكتمل").length;
      const rev = all.filter((o) => o.status === "مكتمل").reduce((s, o) => s + Number(o.amount || 0), 0);
      return `
        <div class="entity-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
            <div class="entity-head">
              <div class="avatar">${escapeHtml(t.name.slice(0, 1))}</div>
              <div>
                <div class="cell-title">${escapeHtml(t.name)}</div>
                <div class="entity-meta">${escapeHtml(t.specialty)} • ${ltrHtml(t.phone || "—")}</div>
              </div>
            </div>
            <button class="btn btn-danger btn-sm" data-del-tech="${escapeHtml(t.id)}" title="حذف الفني">&times;</button>
          </div>
          <div class="mini-stats">
            <div><strong class="num">${active}</strong><span>نشطة</span></div>
            <div><strong class="num">${done}</strong><span>مكتملة</span></div>
            <div><strong class="num">${rev.toLocaleString("en-US")}</strong><span>إيراد (ر.س)</span></div>
          </div>
        </div>`;
    }).join("");

    const maxOrders = Math.max(1, ...state.technicians.map((t) => state.orders.filter((o) => o.techId === t.id).length));
    document.getElementById("techBars").innerHTML = state.technicians.map((t) => {
      const count = state.orders.filter((o) => o.techId === t.id).length;
      const pct = Math.round((count / maxOrders) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${escapeHtml(t.name)} (${escapeHtml(t.specialty)})</span><span class="num"><strong>${arCount(count, "أمر واحد", "أمران", "أوامر", "أمراً")}</strong></span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:#0F4C3A"></div></div>
        </div>`;
    }).join("");
  }

  function renderContracts() {
    document.getElementById("contractsGrid").innerHTML = state.contracts.map((c) => {
      const vd = daysUntil(c.nextVisit);
      const ed = daysUntil(c.endDate);
      const visitBadge = vd < 0
        ? `<span class="badge b-urgent">صيانة متأخرة</span>`
        : vd <= 7
          ? `<span class="badge b-high">صيانة قريبة</span>`
          : `<span class="badge b-done">مجدولة</span>`;
      const endBadge = ed < 0
        ? `<span class="badge b-urgent">عقد منتهٍ</span>`
        : ed === 0
          ? `<span class="badge b-urgent">ينتهي اليوم</span>`
          : ed <= 30
            ? `<span class="badge b-urgent">ينتهي خلال ${arCount(ed, "يوم واحد", "يومين", "أيام", "يوماً")}</span>`
            : `<span class="badge b-normal">ساري</span>`;
      return `
        <div class="entity-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
            <div>
              <div class="cell-title">${escapeHtml(c.client)}</div>
              <div class="entity-meta">${escapeHtml(c.location)}</div>
            </div>
            <span class="num cell-sub">${ltrHtml(c.id)}</span>
          </div>
          <p style="font-size:0.86rem;color:#334155">${escapeHtml(c.scope)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px">${visitBadge}${endBadge}<span class="badge b-neutral">${intervalLabel(c.intervalDays)}</span></div>
          <div style="font-size:0.82rem;color:var(--muted);display:grid;gap:3px">
            <div>الزيارة القادمة: <strong class="num" style="color:var(--navy)">${ltrHtml(c.nextVisit)}</strong></div>
            <div>انتهاء العقد: <strong class="num" style="color:var(--navy)">${ltrHtml(c.endDate)}</strong></div>
            <div>القيمة السنوية: <strong class="num" style="color:var(--navy)">${fmtSARHtml(c.value)}</strong></div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="btn btn-primary btn-sm" style="flex:1" data-spawn-contract="${escapeHtml(c.id)}">تحويل الزيارة لأمر عمل</button>
            <button class="btn btn-danger btn-sm" data-del-contract="${escapeHtml(c.id)}" title="حذف العقد">&times;</button>
          </div>
        </div>`;
    }).join("");
  }

  function populateTechSelect() {
    document.getElementById("woTech").innerHTML = state.technicians
      .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)} — ${escapeHtml(t.specialty)}</option>`)
      .join("");
  }

  function renderAll() {
    renderBadges();
    renderDashboard();
    renderOrders();
    renderTechnicians();
    renderContracts();
  }

  /* Modals */
  function openModal(id) {
    document.getElementById(id).classList.add("open");
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.remove("open", "print-active");
    if (!document.querySelector(".modal-backdrop.print-active")) {
      document.body.classList.remove("has-print-modal");
    }
  }

  function openOrderModal(order = null) {
    populateTechSelect();
    document.getElementById("orderModalTitle").textContent = order ? `تعديل أمر العمل ${order.id}` : "إضافة أمر عمل جديد";
    document.getElementById("woId").value = order ? order.id : "";
    document.getElementById("woClient").value = order ? order.client : "";
    document.getElementById("woPhone").value = order ? order.phone : "";
    document.getElementById("woLocation").value = order ? order.location : "";
    document.getElementById("woCategory").value = order ? order.category : "تكييف وتبريد";
    document.getElementById("woTech").value = order ? order.techId : (state.technicians[0] ? state.technicians[0].id : "");
    document.getElementById("woDate").value = order ? order.date : todayPlus(0);
    document.getElementById("woPriority").value = order ? order.priority : "عادي";
    document.getElementById("woStatus").value = order ? order.status : "جديد";
    document.getElementById("woAmount").value = order ? order.amount : 0;
    document.getElementById("woPayment").value = order ? order.payment : "بانتظار السداد";
    document.getElementById("woNotes").value = order ? order.notes : "";
    openModal("orderModal");
  }

  function openPrintModal(orderId) {
    const o = state.orders.find((x) => x.id === orderId);
    if (!o) return;
    activePrintOrderId = orderId;
    document.getElementById("printContent").innerHTML = `
      <div class="print-doc">
        <div class="print-head">
          <div>
            <h2 style="color:var(--navy);font-size:1.3rem">اسم منشأتك — إدارة التشغيل والصيانة</h2>
            <p style="font-size:0.84rem;color:var(--muted)">أمر عمل وتكليف صيانة ميدانية (نموذج تجريبي)</p>
          </div>
          <div style="text-align:left">
            <div class="num" style="font-size:1.1rem;font-weight:700;color:var(--navy)">${ltrHtml(o.id)}</div>
            <div class="num" style="font-size:0.82rem;color:var(--muted)">التاريخ: ${ltrHtml(o.date)}</div>
          </div>
        </div>
        <div class="print-grid">
          <div class="print-row"><strong>العميل:</strong><span>${escapeHtml(o.client)}</span></div>
          <div class="print-row"><strong>الجوال:</strong><span class="num">${ltrHtml(o.phone || "—")}</span></div>
          <div class="print-row"><strong>الموقع:</strong><span>${escapeHtml(o.location)}</span></div>
          <div class="print-row"><strong>نوع الخدمة:</strong><span>${escapeHtml(o.category)}</span></div>
          <div class="print-row"><strong>الفني المكلف:</strong><span>${escapeHtml(techName(o.techId))}</span></div>
          <div class="print-row"><strong>الأولوية:</strong><span>${escapeHtml(o.priority)}</span></div>
          <div class="print-row"><strong>الحالة:</strong><span>${escapeHtml(o.status)}</span></div>
          <div class="print-row"><strong>المبلغ / السداد:</strong><span class="num">${fmtSARHtml(o.amount)} (${escapeHtml(o.payment)})</span></div>
        </div>
        <div>
          <strong style="color:var(--navy);font-size:0.9rem;display:block;margin-bottom:6px">وصف العطل والمهام المطلوبة:</strong>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:12px;font-size:0.9rem">${escapeHtml(o.notes)}</div>
        </div>
        <div class="sig-row">
          <div>توقيع الفني المنفذ:<div class="sig-line"></div></div>
          <div>توقيع العميل بالاستلام:<div class="sig-line"></div></div>
        </div>
      </div>`;
    document.body.classList.add("has-print-modal");
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function spawnOrderFromContract(contractId) {
    const c = state.contracts.find((x) => x.id === contractId);
    if (!c) return;
    let defaultTech = "";
    if (state.technicians.length > 0) {
      const counts = {};
      state.technicians.forEach((t) => { counts[t.id] = 0; });
      state.orders.forEach((o) => {
        if (o.status !== "مكتمل" && counts[o.techId] !== undefined) counts[o.techId]++;
      });
      defaultTech = [...state.technicians].sort((a, b) => (counts[a.id] || 0) - (counts[b.id] || 0))[0].id;
    }
    const interval = Number(c.intervalDays || 90);
    const wo = {
      id: nextSequentialId("WO", state.orders, 1047),
      client: c.client,
      phone: c.phone || "",
      location: c.location,
      category: "صيانة دورية",
      techId: defaultTech,
      date: c.nextVisit,
      priority: daysUntil(c.nextVisit) <= 0 ? "عاجل" : "عادي",
      status: "جديد",
      amount: 0,
      payment: "مغطى بالعقد",
      notes: `زيارة صيانة دورية ضمن العقد ${c.id} — ${c.scope}`
    };
    state.orders.unshift(wo);
    c.nextVisit = addDaysFromMax(c.nextVisit, interval);
    saveState();
    renderAll();
    showToast(`تم إنشاء أمر العمل ${wo.id} وجدولة الزيارة التالية بعد ${arCount(interval, "يوم واحد", "يومين", "أيام", "يوماً")}`);
    switchView("orders");
  }

  function exportOrdersCsv() {
    const headers = ["رقم الأمر", "العميل", "الجوال", "الموقع", "الخدمة", "الفني", "التاريخ", "الأولوية", "الحالة", "المبلغ (ر.س)", "حالة السداد", "الوصف"];
    const rows = state.orders.map((o) => [
      o.id, o.client, o.phone, o.location, o.category, techName(o.techId),
      o.date, o.priority, o.status, Number(o.amount) || 0, o.payment, o.notes
    ]);
    const filename = `ops-work-orders-${todayPlus(0)}.xlsx`;
    if (typeof window.exportToXlsx === "function") {
      window.exportToXlsx({ filename, sheetName: "أوامر العمل", headers, rows });
      showToast("تم تصدير ملف Excel (.xlsx) بنجاح");
      return;
    }
    const csv = "\uFEFF" + [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ops-work-orders-${todayPlus(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير الملف");
  }

  /* Events */
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);
  document.getElementById("gotoOrdersBtn").addEventListener("click", () => switchView("orders"));
  document.getElementById("newOrderBtn").addEventListener("click", () => openOrderModal(null));
  document.getElementById("newContractBtn").addEventListener("click", () => {
    document.getElementById("contractForm").reset();
    document.getElementById("ctInterval").value = "90";
    document.getElementById("ctNextVisit").value = todayPlus(30);
    document.getElementById("ctEndDate").value = todayPlus(365);
    openModal("contractModal");
  });
  document.getElementById("exportCsvBtn").addEventListener("click", exportOrdersCsv);
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = getSeedData();
    saveState();
    renderAll();
    showToast("تمت إعادة ضبط البيانات التجريبية بنجاح");
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.id); });
  });

  ["orderSearch", "statusFilter", "priorityFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderOrders);
    document.getElementById(id).addEventListener("change", renderOrders);
  });

  document.getElementById("techForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("techNameInput").value.trim();
    const specialty = document.getElementById("techSpecInput").value.trim();
    const phone = document.getElementById("techPhoneInput").value.trim();
    if (!name || !specialty) return;
    const t = { id: "t" + Date.now(), name, specialty, phone: phone || "05X-XXX-XXXX" };
    state.technicians.push(t);
    e.target.reset();
    saveState();
    renderAll();
    showToast(`تمت إضافة الفني «${t.name}» بنجاح`);
  });

  document.getElementById("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const existingId = document.getElementById("woId").value;
    const payload = {
      id: existingId || nextSequentialId("WO", state.orders, 1047),
      client: document.getElementById("woClient").value.trim(),
      phone: document.getElementById("woPhone").value.trim(),
      location: document.getElementById("woLocation").value.trim(),
      category: document.getElementById("woCategory").value,
      techId: document.getElementById("woTech").value,
      date: document.getElementById("woDate").value,
      priority: document.getElementById("woPriority").value,
      status: document.getElementById("woStatus").value,
      amount: Math.max(0, Number(document.getElementById("woAmount").value || 0)),
      payment: document.getElementById("woPayment").value,
      notes: document.getElementById("woNotes").value.trim()
    };
    if (existingId) {
      const idx = state.orders.findIndex((o) => o.id === existingId);
      if (idx >= 0) state.orders[idx] = payload;
      showToast(`تم تحديث أمر العمل ${payload.id}`);
    } else {
      state.orders.unshift(payload);
      showToast(`تم إضافة أمر العمل ${payload.id}`);
    }
    saveState();
    closeModal("orderModal");
    renderAll();
  });

  document.getElementById("contractForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const ct = {
      id: nextSequentialId("CT", state.contracts, 204),
      client: document.getElementById("ctClient").value.trim(),
      phone: document.getElementById("ctPhone").value.trim(),
      location: document.getElementById("ctLocation").value.trim(),
      scope: document.getElementById("ctScope").value.trim(),
      value: Math.max(0, Number(document.getElementById("ctValue").value || 0)),
      intervalDays: Number(document.getElementById("ctInterval").value || 90),
      nextVisit: document.getElementById("ctNextVisit").value,
      endDate: document.getElementById("ctEndDate").value
    };
    state.contracts.unshift(ct);
    saveState();
    closeModal("contractModal");
    renderAll();
    showToast(`تم حفظ العقد ${ct.id}`);
  });

  document.getElementById("doPrintBtn").addEventListener("click", () => window.print());
  document.getElementById("copyWhatsappBtn").addEventListener("click", async () => {
    const o = state.orders.find((x) => x.id === activePrintOrderId);
    if (!o) return;
    const msg =
      `ملخص أمر عمل — ${o.id}\n` +
      `العميل: ${o.client}\n` +
      `الموقع: ${o.location}\n` +
      `الخدمة: ${o.category}\n` +
      `الفني المكلف: ${techName(o.techId)}\n` +
      `الموعد: ${o.date}\n` +
      `الأولوية: ${o.priority} | الحالة: ${o.status}\n` +
      `المبلغ التقديري: ${fmtSAR(o.amount)} (${o.payment})\n` +
      `التفاصيل: ${o.notes}`;
    try {
      await navigator.clipboard.writeText(msg);
      showToast("تم نسخ ملخص أمر العمل — يمكنك لصقه مباشرة في واتساب");
    } catch (_) {
      window.prompt("انسخ الرسالة التالية:", msg);
    }
  });

  document.body.addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    if (editBtn) {
      const o = state.orders.find((x) => x.id === editBtn.dataset.edit);
      if (o) openOrderModal(o);
      return;
    }
    const delBtn = e.target.closest("[data-delete]");
    if (delBtn) {
      const id = delBtn.dataset.delete;
      if (!window.confirm(`هل أنت متأكد من حذف أمر العمل ${id}؟`)) return;
      state.orders = state.orders.filter((x) => x.id !== id);
      saveState();
      renderAll();
      showToast(`تم حذف أمر العمل ${id}`);
      return;
    }
    const delTechBtn = e.target.closest("[data-del-tech]");
    if (delTechBtn) {
      const tid = delTechBtn.dataset.delTech;
      const openCnt = state.orders.filter((o) => o.techId === tid && o.status !== "مكتمل").length;
      if (openCnt > 0) {
        showToast(`لا يمكن حذف الفني لوجود ${arCount(openCnt, "أمر عمل مفتوح", "أمري عمل مفتوحين", "أوامر عمل مفتوحة", "أمر عمل مفتوح")} مسندة إليه.`);
        return;
      }
      if (!window.confirm(`هل أنت متأكد من حذف الفني ${techName(tid)}؟`)) return;
      state.technicians = state.technicians.filter((t) => t.id !== tid);
      saveState();
      renderAll();
      showToast("تم حذف الفني");
      return;
    }
    const delCtBtn = e.target.closest("[data-del-contract]");
    if (delCtBtn) {
      const id = delCtBtn.dataset.delContract;
      if (!window.confirm(`هل أنت متأكد من حذف العقد ${id}؟`)) return;
      state.contracts = state.contracts.filter((x) => x.id !== id);
      saveState();
      renderAll();
      showToast(`تم حذف العقد ${id}`);
      return;
    }
    const printBtn = e.target.closest("[data-print]");
    if (printBtn) {
      openPrintModal(printBtn.dataset.print);
      return;
    }
    const spawnBtn = e.target.closest("[data-spawn-contract]");
    if (spawnBtn) {
      spawnOrderFromContract(spawnBtn.dataset.spawnContract);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      ["orderModal", "contractModal", "printModal"].forEach(closeModal);
      closeMobileSidebar();
    }
  });

  document.body.addEventListener("change", (e) => {
    const sel = e.target.closest("[data-quick-status]");
    if (sel) {
      const o = state.orders.find((x) => x.id === sel.dataset.quickStatus);
      if (o) {
        o.status = sel.value;
        saveState();
        renderAll();
        showToast(`تم تحديث حالة ${o.id} إلى «${o.status}»`);
      }
    }
  });

  renderAll();
})();
