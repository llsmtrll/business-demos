(function () {
  "use strict";

  const STORAGE_KEY = "receivables_cashflow_demo_v2";

  function todayPlus(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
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
      receivables: [
        {
          id: "INV-401",
          client: "مؤسسة البنيان الحديث للمقاولات",
          phone: "05X-XXX-0401",
          project: "توريد وتركيب واجهات المرحلة الأولى",
          total: 68000,
          paid: 18000,
          dueDate: todayPlus(-96),
          promiseDate: todayPlus(-12),
          expectedIn30: false,
          stage: "إشعار نهائي",
          notes: "وعد بالسداد قبل أسبوعين ولم يتم التحويل. متأخر جداً ويستنزف السيولة."
        },
        {
          id: "INV-402",
          client: "شركة السدير للتطوير العقاري",
          phone: "05X-XXX-0402",
          project: "مستخلص أعمال كهرباء وتكييف مبنى المكاتب",
          total: 52000,
          paid: 10000,
          dueDate: todayPlus(-68),
          promiseDate: todayPlus(-4),
          expectedIn30: false,
          stage: "مطالبة رسمية",
          notes: "أُرسلت المطالبة الرسمية لقسم الحسابات بانتظار جدولة الشيك."
        },
        {
          id: "INV-403",
          client: "مصنع النخبة للخرسانة",
          phone: "05X-XXX-0403",
          project: "صيانة خطوط الإنتاج وتوريد قطع غيار",
          total: 29500,
          paid: 5000,
          dueDate: todayPlus(-42),
          promiseDate: todayPlus(6),
          expectedIn30: true,
          stage: "تذكير ودي",
          notes: "المسؤول المالي أكد التحويل مطلع الأسبوع القادم."
        },
        {
          id: "INV-404",
          client: "مجمع الواحة التجاري — حريملاء",
          phone: "05X-XXX-0404",
          project: "تحديث الإنارة الخارجية ولوحات التوزيع",
          total: 24000,
          paid: 0,
          dueDate: todayPlus(-18),
          promiseDate: todayPlus(10),
          expectedIn30: true,
          stage: "متابعة اعتيادية",
          notes: "فاتورة ضمن مدة السداد الأولى، تحتاج تذكير قبل يوم الاستحقاق الجديد."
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
          notes: "لم يحن موعد الاستحقاق بعد."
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
          notes: "تم التحصيل بالكامل بحوالة بنكية."
        }
      ],
      obligations: [
        { id: "OB-101", title: "رواتب الفنيين والموظفين", category: "رواتب وأجور", dueDate: todayPlus(8), amount: 46000 },
        { id: "OB-102", title: "دفعة مورد خامات الألمنيوم والكابلات", category: "موردون وخامات", dueDate: todayPlus(14), amount: 34500 },
        { id: "OB-103", title: "إيجار الورشة والمستودع (ربع سنوي)", category: "إيجار ومرافق", dueDate: todayPlus(21), amount: 18000 },
        { id: "OB-104", title: "فواتير كهرباء ووقود ونقل ميداني", category: "مصاريف تشغيل", dueDate: todayPlus(26), amount: 9500 }
      ]
    };
  }

  let state = loadState();
  let activeStatementId = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.receivables) && Array.isArray(parsed.obligations)) {
          return parsed;
        }
      }
    } catch (_) {}
    const seed = getSeedData();
    saveState(seed);
    return seed;
  }

  function saveState(data = state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
  }

  const fmtSAR = (n) => `${Math.round(Number(n || 0)).toLocaleString("en-US")} ر.س`;
  const escapeHtml = (str) => String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const remaining = (r) => Math.max(0, Number(r.total || 0) - Number(r.paid || 0));
  const overdueDays = (r) => remaining(r) > 0 ? daysBetweenToday(r.dueDate) : 0;
  const isBrokenPromise = (r) => remaining(r) > 0 && r.promiseDate && daysBetweenToday(r.promiseDate) > 0;

  function agingBucket(r) {
    if (remaining(r) <= 0) return "paid";
    const age = overdueDays(r);
    if (age > 90) return "90+";
    if (age > 60) return "61-90";
    if (age > 30) return "31-60";
    return "0-30";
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
    if (age > 90) return `<span class="badge b-danger">متأخر ${age} يوماً</span>`;
    if (age > 60) return `<span class="badge b-high">متأخر ${age} يوماً</span>`;
    if (age > 30) return `<span class="badge b-warn">متأخر ${age} يوماً</span>`;
    if (age > 0) return `<span class="badge b-warn">متأخر ${age} يوماً</span>`;
    if (age === 0) return `<span class="badge b-warn">يستحق اليوم</span>`;
    return `<span class="badge b-ok">متبقٍ ${Math.abs(age)} يوماً</span>`;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2700);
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
  }

  function calcMetrics() {
    const open = state.receivables.filter((r) => remaining(r) > 0);
    const totalPending = open.reduce((s, r) => s + remaining(r), 0);
    const over60 = open.filter((r) => overdueDays(r) > 60).reduce((s, r) => s + remaining(r), 0);
    const over60Pct = totalPending ? Math.round((over60 / totalPending) * 100) : 0;

    const expectedIn30 = open.filter((r) => r.expectedIn30).reduce((s, r) => s + remaining(r), 0);
    const out30 = state.obligations
      .filter((o) => daysBetweenToday(o.dueDate) >= -30)
      .reduce((s, o) => s + Number(o.amount || 0), 0);
    const netCash30 = expectedIn30 - out30;

    const byClient = {};
    open.forEach((r) => {
      byClient[r.client] = (byClient[r.client] || 0) + remaining(r);
    });
    const sortedClients = Object.entries(byClient).sort((a, b) => b[1] - a[1]);
    const top2Sum = sortedClients.slice(0, 2).reduce((s, x) => s + x[1], 0);
    const top2Pct = totalPending ? Math.round((top2Sum / totalPending) * 100) : 0;
    const brokenPromises = open.filter(isBrokenPromise);

    return {
      open, totalPending, over60, over60Pct, expectedIn30, out30, netCash30,
      top2Pct, top2Names: sortedClients.slice(0, 2).map((x) => x[0]), brokenPromises
    };
  }

  function renderDashboard() {
    const m = calcMetrics();
    const urgentCount = m.open.filter((r) => overdueDays(r) > 30 || isBrokenPromise(r)).length;
    document.getElementById("overdueBadge").textContent = urgentCount;

    const banner = document.getElementById("cashDeficitBanner");
    if (m.netCash30 < 0) {
      banner.style.display = "block";
      banner.textContent = `إنذار فجوة سيولة: الالتزامات خلال 30 يوماً (${fmtSAR(m.out30)}) تتجاوز المتحصّلات المتوقعة (${fmtSAR(m.expectedIn30)}) بعجز متوقع قدره ${fmtSAR(Math.abs(m.netCash30))} — فعّل متابعة المتأخرات الآن.`;
    } else {
      banner.style.display = "none";
    }

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div>
          <div class="kpi-label">إجمالي المستحقات المعلّقة</div>
          <div class="kpi-value num">${fmtSAR(m.totalPending)}</div>
          <div class="kpi-note">${m.open.length} مطالبات مفتوحة</div>
        </div>
        <div class="kpi-icon ic-blue"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">متأخرات خطرة (+60 يوماً)</div>
          <div class="kpi-value num">${fmtSAR(m.over60)}</div>
          <div class="kpi-note ${m.over60 > 0 ? "danger" : "good"}">${m.over60Pct}% من إجمالي الذمم</div>
        </div>
        <div class="kpi-icon ic-red"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">توقّع صافي السيولة (30 يوماً)</div>
          <div class="kpi-value num" style="color:${m.netCash30 < 0 ? "var(--red)" : "var(--emerald-dark)"}">${m.netCash30 < 0 ? "-" : ""}${fmtSAR(Math.abs(m.netCash30))}</div>
          <div class="kpi-note ${m.netCash30 < 0 ? "danger" : "good"}">${m.netCash30 < 0 ? "فجوة سيولة متوقّعة" : "فائض سيولة متوقّع"}</div>
        </div>
        <div class="kpi-icon ${m.netCash30 < 0 ? "ic-red" : "ic-emerald"}"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">تركّز الخطر (أعلى عميلين)</div>
          <div class="kpi-value num">${m.top2Pct}%</div>
          <div class="kpi-note ${m.top2Pct >= 45 ? "danger" : ""}">${m.top2Pct >= 45 ? "اعتماد خطير على عميلين فقط" : "توزيع متوازن للمخاطر"}</div>
        </div>
        <div class="kpi-icon ic-amber"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
      </div>
    `;

    // Aging bars
    const buckets = [
      { key: "0-30", label: "0–30 يوماً (ضمن المهلة)", color: "#059669" },
      { key: "31-60", label: "31–60 يوماً (متأخر)", color: "#d97706" },
      { key: "61-90", label: "61–90 يوماً (مرتفع الخطورة)", color: "#ea580c" },
      { key: "90+", label: "+90 يوماً (خطر تعثّر)", color: "#dc2626" }
    ];
    document.getElementById("agingBars").innerHTML = buckets.map((b) => {
      const sum = m.open.filter((r) => agingBucket(r) === b.key).reduce((s, r) => s + remaining(r), 0);
      const pct = m.totalPending ? Math.round((sum / m.totalPending) * 100) : 0;
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${b.label}</span><span class="num"><strong>${fmtSAR(sum)}</strong> (${pct}%)</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${b.color}"></div></div>
        </div>`;
    }).join("");

    // Alerts
    const alerts = [];
    m.brokenPromises.forEach((r) => {
      alerts.push({
        danger: true,
        title: `وعد سداد مكسور: ${r.client}`,
        sub: `تجاوز الوعد (${r.promiseDate}) بـ ${daysBetweenToday(r.promiseDate)} يوماً — المتبقي ${fmtSAR(remaining(r))}`,
        id: r.id
      });
    });
    if (m.top2Pct >= 45 && m.top2Names.length) {
      alerts.push({
        danger: true,
        title: `تركّز سيولة مرتفع (${m.top2Pct}%)`,
        sub: `معظم المستحقات معلّقة لدى: ${m.top2Names.join(" و")}`,
        id: null
      });
    }
    if (m.netCash30 < 0) {
      alerts.push({
        danger: true,
        title: "عجز سيولة متوقّع خلال 30 يوماً",
        sub: `قيمة العجز: ${fmtSAR(Math.abs(m.netCash30))} — راجع جدول الالتزامات القادمة`,
        id: null
      });
    }
    document.getElementById("riskAlerts").innerHTML = alerts.length
      ? alerts.slice(0, 4).map((a) => `
        <div class="alert-item ${a.danger ? "danger" : ""}">
          <div>
            <div class="cell-title">${escapeHtml(a.title)}</div>
            <div class="cell-sub">${escapeHtml(a.sub)}</div>
          </div>
          ${a.id ? `<button class="btn btn-secondary btn-sm" data-statement="${a.id}">مطالبة</button>` : `<span class="badge b-danger">مخاطرة</span>`}
        </div>`).join("")
      : `<div class="empty-state">لا توجد إنذارات سيولة خطرة حالياً.</div>`;

    // Priority table
    const prio = [...m.open].sort((a, b) => overdueDays(b) - overdueDays(a)).slice(0, 5);
    document.getElementById("priorityBody").innerHTML = prio.length
      ? prio.map((r) => `
        <tr>
          <td class="num cell-title">${escapeHtml(r.id)}</td>
          <td><div class="cell-title">${escapeHtml(r.client)}</div><div class="cell-sub">${escapeHtml(r.project)}</div></td>
          <td>${ageBadge(r)}</td>
          <td class="num cell-title">${fmtSAR(remaining(r))}</td>
          <td>${r.promiseDate ? `<div class="num">${escapeHtml(r.promiseDate)}</div>${isBrokenPromise(r) ? `<span class="badge b-danger">وعد مكسور</span>` : ""}` : `<span class="cell-sub">لا يوجد</span>`}</td>
          <td>${stageBadge(r.stage)}</td>
          <td>
            <div style="display:flex;gap:5px;flex-wrap:nowrap">
              <button class="btn btn-primary btn-sm" data-pay="${r.id}">دفعة</button>
              <button class="btn btn-secondary btn-sm" data-statement="${r.id}">مطالبة</button>
            </div>
          </td>
        </tr>`).join("")
      : `<tr><td colspan="7" class="empty-state">ممتاز! جميع المطالبات محصّلة بالكامل.</td></tr>`;
  }

  function renderRegister() {
    const q = document.getElementById("recSearch").value.trim().toLowerCase();
    const filter = document.getElementById("agingFilter").value;
    const list = state.receivables.filter((r) => {
      if (filter === "overdue60" && !(remaining(r) > 0 && overdueDays(r) > 60)) return false;
      if (filter === "broken_promise" && !isBrokenPromise(r)) return false;
      if (["0-30", "31-60", "61-90", "90+", "paid"].includes(filter) && agingBucket(r) !== filter) return false;
      if (q && !`${r.id} ${r.client} ${r.project} ${r.notes}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => overdueDays(b) - overdueDays(a));

    document.getElementById("filteredCount").textContent = list.length;
    document.getElementById("registerTableBody").innerHTML = list.length
      ? list.map((r) => {
        const rem = remaining(r);
        return `
          <tr>
            <td class="num cell-title">${escapeHtml(r.id)}</td>
            <td><div class="cell-title">${escapeHtml(r.client)}</div><div class="cell-sub">${escapeHtml(r.project)}</div></td>
            <td><div class="num">${escapeHtml(r.dueDate)}</div><div style="margin-top:3px">${ageBadge(r)}</div></td>
            <td><div class="num cell-title">${fmtSAR(rem)}</div><div class="cell-sub num">من أصل ${fmtSAR(r.total)}</div></td>
            <td>${r.promiseDate ? `<div class="num">${escapeHtml(r.promiseDate)}</div>${isBrokenPromise(r) ? `<span class="badge b-danger">مكسور</span>` : ""}` : `<span class="cell-sub">—</span>`}</td>
            <td>${stageBadge(r.stage)}</td>
            <td>
              <div style="display:flex;gap:5px;flex-wrap:nowrap">
                ${rem > 0 ? `<button class="btn btn-primary btn-sm" data-pay="${r.id}">دفعة</button>` : ""}
                <button class="btn btn-secondary btn-sm" data-statement="${r.id}">كشف</button>
                <button class="btn btn-secondary btn-sm" data-edit="${r.id}">تعديل</button>
                <button class="btn btn-danger btn-sm" data-delete="${r.id}" title="حذف">&times;</button>
              </div>
            </td>
          </tr>`;
      }).join("")
      : `<tr><td colspan="7" class="empty-state">لا توجد مطالبات مطابقة للبحث.</td></tr>`;
  }

  function renderObligations() {
    const m = calcMetrics();
    document.getElementById("forecastSummary").innerHTML = `
      <div class="forecast-card"><span>المتحصّلات المتوقعة خلال 30 يوماً</span><strong class="num">${fmtSAR(m.expectedIn30)}</strong></div>
      <div class="forecast-card"><span>الالتزامات المستحقة خلال 30 يوماً</span><strong class="num">${fmtSAR(m.out30)}</strong></div>
      <div class="forecast-card ${m.netCash30 < 0 ? "deficit" : "surplus"}"><span>${m.netCash30 < 0 ? "العجز المتوقع" : "الفائض المتوقع"}</span><strong class="num">${m.netCash30 < 0 ? "-" : ""}${fmtSAR(Math.abs(m.netCash30))}</strong></div>
    `;
    const sorted = [...state.obligations].sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
    document.getElementById("obligationsTableBody").innerHTML = sorted.length
      ? sorted.map((o) => `
        <tr>
          <td class="num cell-title">${escapeHtml(o.id)}</td>
          <td class="cell-title">${escapeHtml(o.title)}</td>
          <td><span class="badge b-neutral">${escapeHtml(o.category)}</span></td>
          <td class="num">${escapeHtml(o.dueDate)}</td>
          <td class="num cell-title">${fmtSAR(o.amount)}</td>
          <td><button class="btn btn-danger btn-sm" data-del-ob="${o.id}">حذف</button></td>
        </tr>`).join("")
      : `<tr><td colspan="6" class="empty-state">لا توجد التزامات مسجلة حالياً.</td></tr>`;
  }

  function renderAll() {
    renderDashboard();
    renderRegister();
    renderObligations();
  }

  function buildEscalationMessage(r, tone) {
    const rem = fmtSAR(remaining(r));
    const age = overdueDays(r);
    if (tone === "final") {
      return `إشعار نهائي بسداد مستحق متأخر\nالسادة/ ${r.client}،\nنحيطكم علماً بأن المطالبة رقم (${r.id}) بمبلغ متبقٍ ${rem} عن (${r.project}) متأخرة منذ ${age} يوماً.\nنرجو إتمام السداد خلال 3 أيام عمل أو إشعارنا بموعد تحويل مؤكد تفادياً لتجميد أي أعمال قادمة واتخاذ الإجراءات النظامية لحفظ الحقوق.`;
    }
    if (tone === "formal") {
      return `السلام عليكم ورحمة الله، السادة/ ${r.client}،\nنأمل منكم مراجعة المطالبة المستحقة رقم (${r.id}) الخاصة بـ (${r.project}).\nالمبلغ المتبقي للسداد: ${rem} (تاريخ الاستحقاق: ${r.dueDate}${age > 0 ? ` — متأخرة ${age} يوماً` : ""}).\nنرجو إفادتنا بموعد التحويل البنكي لإقفال الرصيد وتحديث كشف الحساب.`;
    }
    return `السلام عليكم أستاذ/ ${r.client}،\nنودّ تذكيركم بلطف بالمطالبة رقم (${r.id}) الخاصة بـ (${r.project}) بمبلغ متبقٍ قدره ${rem}.\nشاكرين لكم حسن تعاونكم وتأكيد موعد السداد عند التيسّر.`;
  }

  function openStatementModal(id) {
    const r = state.receivables.find((x) => x.id === id);
    if (!r) return;
    activeStatementId = id;
    const defaultTone = overdueDays(r) > 60 ? "final" : overdueDays(r) > 30 ? "formal" : "friendly";
    document.getElementById("waToneSelect").value = defaultTone;
    document.getElementById("printContent").innerHTML = `
      <div class="print-doc">
        <div class="print-head">
          <div>
            <h2 style="color:var(--navy);font-size:1.25rem">اسم منشأتك — كشف مطالبة مالية</h2>
            <p style="font-size:0.82rem;color:var(--muted)">ملخص رصيد عميل (نموذج تجريبي مخصّص)</p>
          </div>
          <div style="text-align:left">
            <div class="num" style="font-size:1.05rem;font-weight:700;color:var(--emerald-dark)">${escapeHtml(r.id)}</div>
            <div class="num" style="font-size:0.8rem;color:var(--muted)">تاريخ الإصدار: ${todayPlus(0)}</div>
          </div>
        </div>
        <div class="print-grid">
          <div class="print-row"><strong>العميل:</strong><span>${escapeHtml(r.client)}</span></div>
          <div class="print-row"><strong>الجوال:</strong><span class="num" dir="ltr">${escapeHtml(r.phone || "—")}</span></div>
          <div class="print-row"><strong>المشروع:</strong><span>${escapeHtml(r.project)}</span></div>
          <div class="print-row"><strong>تاريخ الاستحقاق:</strong><span class="num">${escapeHtml(r.dueDate)}</span></div>
          <div class="print-row"><strong>إجمالي المطالبة:</strong><span class="num">${fmtSAR(r.total)}</span></div>
          <div class="print-row"><strong>المحصّل سابقاً:</strong><span class="num">${fmtSAR(r.paid)}</span></div>
          <div class="print-row"><strong>المبلغ المتبقي:</strong><strong class="num" style="color:var(--red)">${fmtSAR(remaining(r))}</strong></div>
          <div class="print-row"><strong>مرحلة المتابعة:</strong><span>${escapeHtml(r.stage)}</span></div>
        </div>
        ${r.notes ? `<div style="background:#f8fafc;border-right:3px solid var(--emerald);padding:10px 12px;border-radius:8px;font-size:0.85rem"><strong>ملاحظات المتابعة:</strong> ${escapeHtml(r.notes)}</div>` : ""}
      </div>`;
    document.getElementById("waPreviewText").value = buildEscalationMessage(r, defaultTone);
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function openRecModal(r = null) {
    document.getElementById("recModalTitle").textContent = r ? `تعديل المطالبة ${r.id}` : "إضافة مطالبة جديدة";
    document.getElementById("rcId").value = r ? r.id : "";
    document.getElementById("rcClient").value = r ? r.client : "";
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
    document.getElementById("paySummary").innerHTML = `<strong>${escapeHtml(r.client)}</strong> (${escapeHtml(r.id)})<br/>المبلغ المتبقي حالياً: <strong class="num" style="color:var(--red)">${fmtSAR(rem)}</strong>`;
    document.getElementById("payAmount").value = rem;
    document.getElementById("payAmount").max = rem;
    document.getElementById("payNote").value = "";
    openModal("payModal");
  }

  function exportCsv() {
    const headers = ["الرقم", "العميل", "الجوال", "المشروع", "الإجمالي", "المحصّل", "المتبقي", "تاريخ الاستحقاق", "عمر التأخير (يوم)", "وعد السداد", "المرحلة", "ملاحظات"];
    const rows = state.receivables.map((r) => [
      r.id, r.client, r.phone, r.project, r.total, r.paid, remaining(r),
      r.dueDate, Math.max(0, overdueDays(r)), r.promiseDate || "", r.stage, r.notes
    ]);
    const csv = "\uFEFF" + [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receivables-cashflow-${todayPlus(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير سجل الذمم — يفتح مباشرة في Excel بالعربية");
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
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = getSeedData();
    saveState();
    renderAll();
    showToast("تمت إعادة ضبط البيانات التجريبية بنجاح");
  });

  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.id); });
  });

  ["recSearch", "agingFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderRegister);
    document.getElementById(id).addEventListener("change", renderRegister);
  });

  document.getElementById("recForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const existingId = document.getElementById("rcId").value;
    const total = Number(document.getElementById("rcTotal").value || 0);
    const paid = Math.min(total, Math.max(0, Number(document.getElementById("rcPaid").value || 0)));
    const payload = {
      id: existingId || nextSequentialId("INV", state.receivables, 406),
      client: document.getElementById("rcClient").value.trim(),
      phone: document.getElementById("rcPhone").value.trim(),
      project: document.getElementById("rcProject").value.trim(),
      total,
      paid,
      dueDate: document.getElementById("rcDueDate").value,
      promiseDate: document.getElementById("rcPromiseDate").value,
      expectedIn30: document.getElementById("rcExpectedIn30").value === "yes",
      stage: paid >= total ? "محصّل" : document.getElementById("rcStage").value,
      notes: document.getElementById("rcNotes").value.trim()
    };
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
    const note = document.getElementById("payNote").value.trim();
    r.paid = Math.min(Number(r.total || 0), Number(r.paid || 0) + Math.max(0, amt));
    if (remaining(r) <= 0) {
      r.stage = "محصّل";
      r.expectedIn30 = false;
    }
    if (note) {
      r.notes = (r.notes ? r.notes + " | " : "") + `[${todayPlus(0)}] دفعة ${fmtSAR(amt)}: ${note}`;
    }
    saveState();
    closeModal("payModal");
    renderAll();
    showToast(remaining(r) <= 0 ? `تم إقفال المطالبة ${id} بالكامل` : `تم تسجيل دفعة ${fmtSAR(amt)} للمطالبة ${id}`);
  });

  document.getElementById("obForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const ob = {
      id: nextSequentialId("OB", state.obligations, 104),
      title: document.getElementById("obTitle").value.trim(),
      category: document.getElementById("obCategory").value,
      dueDate: document.getElementById("obDueDate").value,
      amount: Number(document.getElementById("obAmount").value || 0)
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
      ["recModal", "payModal", "printModal"].forEach(closeModal);
      closeMobileSidebar();
    }
  });

  document.getElementById("obDueDate").value = todayPlus(15);
  renderAll();
})();
