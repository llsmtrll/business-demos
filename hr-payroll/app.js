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

  const STORAGE_KEY = "hr_payroll_demo_v2";
  const DEPTS = ["الإدارة والمحاسبة", "التشغيل والميدان", "المصنع والورشة", "النقل والأسطول"];
  const GOSI_CAP = 45000;

  function todayPlus(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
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
      employees: [
        { id: "EMP-101", name: "سالم الدوسري", role: "مدير عمليات", dept: "الإدارة والمحاسبة", nat: "سعودي", gosiTier: "legacy", ref: "10XX-XXXX-01", phone: "05X-XXX-0601", basic: 7500, housing: 1875, transport: 750, overtimeHours: 0, absenceDays: 0 },
        { id: "EMP-102", name: "نورة العتيبي", role: "محاسبة وموارد بشرية", dept: "الإدارة والمحاسبة", nat: "سعودي", gosiTier: "legacy", ref: "10XX-XXXX-02", phone: "05X-XXX-0602", basic: 5500, housing: 1375, transport: 500, overtimeHours: 4, absenceDays: 0 },
        { id: "EMP-103", name: "خالد العتيبي", role: "مشرف ميداني", dept: "التشغيل والميدان", nat: "سعودي", gosiTier: "legacy", ref: "10XX-XXXX-03", phone: "05X-XXX-0603", basic: 4800, housing: 1200, transport: 600, overtimeHours: 8, absenceDays: 0 },
        { id: "EMP-104", name: "راجيش كومار", role: "فني تكييف أول", dept: "التشغيل والميدان", nat: "مقيم", gosiTier: "exp", ref: "24XX-XXXX-04", phone: "05X-XXX-0604", basic: 2400, housing: 0, transport: 400, overtimeHours: 14, absenceDays: 0 },
        { id: "EMP-105", name: "أنور حسن", role: "فني كهرباء وسباكة", dept: "التشغيل والميدان", nat: "مقيم", gosiTier: "exp", ref: "24XX-XXXX-05", phone: "05X-XXX-0605", basic: 2100, housing: 0, transport: 350, overtimeHours: 10, absenceDays: 2 },
        { id: "EMP-106", name: "طلال الحربي", role: "مشرف ورشة ألمنيوم", dept: "المصنع والورشة", nat: "سعودي", gosiTier: "new2026", ref: "10XX-XXXX-06", phone: "05X-XXX-0606", basic: 4500, housing: 1125, transport: 500, overtimeHours: 6, absenceDays: 0 },
        { id: "EMP-107", name: "سعيد خان", role: "سائق شاحنة توزيع", dept: "النقل والأسطول", nat: "مقيم", gosiTier: "exp", ref: "24XX-XXXX-07", phone: "05X-XXX-0607", basic: 1900, housing: 0, transport: 400, overtimeHours: 12, absenceDays: 0 }
      ],
      loans: [
        { id: "LN-201", empId: "EMP-103", total: 6000, remaining: 4000, monthly: 1000, date: todayPlus(-60) },
        { id: "LN-202", empId: "EMP-104", total: 3000, remaining: 1800, monthly: 600, date: todayPlus(-45) },
        { id: "LN-203", empId: "EMP-107", total: 2000, remaining: 1000, monthly: 500, date: todayPlus(-30) }
      ],
      custody: [
        { id: "CU-301", empId: "EMP-107", item: "شاحنة دينا توصيل (أ ب ج XXXX)", value: 85000, date: todayPlus(-180), status: "بعهدة الموظف" },
        { id: "CU-302", empId: "EMP-104", item: "حقيبة فحص فريون ومعدات تكييف", value: 4200, date: todayPlus(-90), status: "بعهدة الموظف" },
        { id: "CU-303", empId: "EMP-102", item: "جهاز لابتوب محاسبة وشاحن", value: 3800, date: todayPlus(-120), status: "بعهدة الموظف" },
        { id: "CU-304", empId: "EMP-103", item: "عهدة نثريات ميدانية نقدية", value: 2500, date: todayPlus(-20), status: "بعهدة الموظف" },
        { id: "CU-305", empId: "EMP-105", item: "جهاز جوال ميداني وشريحة عمل", value: 950, date: todayPlus(-140), status: "مستردة" }
      ]
    };
  }

  let state = loadState();
  let activeWaSlipText = "";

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
        if (parsed && Array.isArray(parsed.employees) && Array.isArray(parsed.loans) && Array.isArray(parsed.custody)) {
          parsed.employees.forEach((e) => {
            if (!e.gosiTier) e.gosiTier = e.nat === "سعودي" ? "legacy" : "exp";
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
  const fmtSARHtml = (n) => {
    const v = Math.round(Number(n || 0));
    const sign = v < 0 ? "-" : "";
    return `<span class="money-val"><bdi dir="ltr">${sign}${Math.abs(v).toLocaleString("en-US")}</bdi>&nbsp;ر.س</span>`;
  };
  const ltrHtml = (v) => `<bdi dir="ltr" class="ltr-val">${escapeHtml(v)}</bdi>`;
  const empById = (id) => state.employees.find((e) => e.id === id);

  function empLoanDeduction(empId) {
    return state.loans
      .filter((l) => l.empId === empId && Number(l.remaining || 0) > 0)
      .reduce((s, l) => s + Math.min(Number(l.monthly || 0), Number(l.remaining || 0)), 0);
  }

  function calcPayroll(emp) {
    const basic = Math.max(0, Number(emp.basic || 0));
    const housing = Math.max(0, Number(emp.housing || 0));
    const transport = Math.max(0, Number(emp.transport || 0));
    const fixedTotal = basic + housing + transport;
    const overtimeHours = Math.max(0, Number(emp.overtimeHours || 0));
    const absenceDays = Math.max(0, Number(emp.absenceDays || 0));

    // Saudi Labor Law Article 107: Actual hourly wage (fixed total / 240) + 50% of basic hourly wage
    const overtimePay = Math.round(((fixedTotal / 240) + 0.5 * (basic / 240)) * overtimeHours);
    const absenceDed = Math.round((fixedTotal / 30) * absenceDays);

    // GOSI 2024-2028 Reform with 45,000 SAR contributory wage cap
    const gosiBase = Math.min(GOSI_CAP, Math.max(0, basic + housing));
    let empRate = 0;
    let employerRate = 0.02;
    let tierLabel = "أخطار مهنية (مقيم)";
    if (emp.nat === "سعودي") {
      if (emp.gosiTier === "new2026") {
        empRate = 0.1075;
        employerRate = 0.1275;
        tierLabel = "مشترك جديد 2026";
      } else {
        empRate = 0.0975;
        employerRate = 0.1175;
        tierLabel = "مشترك سابق";
      }
    }
    const gosi = Math.round(gosiBase * empRate);
    const employerGosi = Math.round(gosiBase * employerRate);
    const loanDed = Math.round(empLoanDeduction(emp.id));
    const net = Math.max(0, fixedTotal + overtimePay - absenceDed - gosi - loanDed);
    return { basic, housing, transport, fixedTotal, overtimePay, absenceDed, gosi, employerGosi, empRate, employerRate, tierLabel, loanDed, net };
  }

  function pctLabel(rate) {
    return `${(rate * 100).toFixed(rate * 100 % 1 === 0 ? 0 : 2)}%`;
  }

  const pageTitles = {
    dashboard: "لوحة الموارد البشرية",
    payroll: "مسير الرواتب والإضافي",
    loans: "السلف والعُهد"
  };

  function switchView(view) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    document.getElementById("pageTitle").textContent = pageTitles[view] || "الموظفون والرواتب";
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

  function syncGosiTierWithNat() {
    const nat = document.getElementById("emNat").value;
    const tierEl = document.getElementById("emGosiTier");
    if (nat === "مقيم") {
      tierEl.value = "exp";
      tierEl.disabled = true;
    } else {
      tierEl.disabled = false;
      if (tierEl.value === "exp") tierEl.value = "legacy";
    }
  }

  function populateEmpSelects() {
    const opts = state.employees.map((e) => `<option value="${escapeHtml(e.id)}">${escapeHtml(e.name)} — ${escapeHtml(e.role)}</option>`).join("");
    document.getElementById("cuEmp").innerHTML = opts;
    document.getElementById("lnEmp").innerHTML = opts;
  }

  function renderDashboard() {
    const totalEmp = state.employees.length;
    const saudiCount = state.employees.filter((e) => e.nat === "سعودي").length;
    const saudiPct = totalEmp ? Math.round((saudiCount / totalEmp) * 100) : 0;
    const netPayroll = state.employees.reduce((s, e) => s + calcPayroll(e).net, 0);
    const totalOT = state.employees.reduce((s, e) => s + calcPayroll(e).overtimePay, 0);
    const totalEmployerGosi = state.employees.reduce((s, e) => s + calcPayroll(e).employerGosi, 0);
    const totalLoansRem = state.loans.reduce((s, l) => s + Math.max(0, Number(l.remaining || 0)), 0);
    const activeLoansCount = state.loans.filter((l) => l.remaining > 0).length;
    const activeCustody = state.custody.filter((c) => c.status === "بعهدة الموظف");
    const custodyVal = activeCustody.reduce((s, c) => s + Number(c.value || 0), 0);

    document.getElementById("empCountBadge").textContent = totalEmp;
    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div><div class="kpi-label">إجمالي الموظفين والعمالة</div><div class="kpi-value num">${totalEmp}</div><div class="kpi-note">نسبة التوطين: <strong class="num">${ltrHtml(saudiPct + "%")}</strong> (${arCount(saudiCount, "سعودي واحد", "سعوديان", "سعوديين", "سعودياً")})</div></div>
        <div class="kpi-icon ic-plum"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></div>
      </div>
      <div class="kpi-card">
        <div><div class="kpi-label">صافي مسير الرواتب الشهري</div><div class="kpi-value num">${fmtSARHtml(netPayroll)}</div><div class="kpi-note">إضافي: <strong class="num">${fmtSARHtml(totalOT)}</strong> • تأمينات المنشأة: <strong class="num">${fmtSARHtml(totalEmployerGosi)}</strong></div></div>
        <div class="kpi-icon ic-emerald"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
      </div>
      <div class="kpi-card">
        <div><div class="kpi-label">إجمالي السلف القائمة</div><div class="kpi-value num">${fmtSARHtml(totalLoansRem)}</div><div class="kpi-note">${arCount(activeLoansCount, "سلفة واحدة قيد الاسترداد", "سلفتان قيد الاسترداد", "سلف قيد الاسترداد", "سلفة قيد الاسترداد")}</div></div>
        <div class="kpi-icon ic-amber"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg></div>
      </div>
      <div class="kpi-card">
        <div><div class="kpi-label">العُهد النشطة المسلمة</div><div class="kpi-value num">${activeCustody.length}</div><div class="kpi-note">قيمة تقديرية: <strong class="num">${fmtSARHtml(custodyVal)}</strong></div></div>
        <div class="kpi-icon ic-red"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg></div>
      </div>`;

    const maxDept = Math.max(1, ...DEPTS.map((d) => state.employees.filter((e) => e.dept === d).reduce((s, e) => s + calcPayroll(e).net, 0)));
    document.getElementById("deptBars").innerHTML = DEPTS.map((d) => {
      const sum = state.employees.filter((e) => e.dept === d).reduce((s, e) => s + calcPayroll(e).net, 0);
      const pct = Math.round((sum / maxDept) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${escapeHtml(d)}</span><span class="num"><strong>${fmtSARHtml(sum)}</strong></span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:#0F4C3A"></div></div>
        </div>`;
    }).join("");

    const alerts = [];
    state.employees.filter((e) => Number(e.absenceDays || 0) >= 2).forEach((e) => {
      alerts.push({ title: `غياب متكرر: ${e.name}`, sub: `سُجّل ${arCount(e.absenceDays, "يوم غياب", "يوما غياب", "أيام غياب", "يوماً غياب")} — خصم ${fmtSAR(calcPayroll(e).absenceDed)}` });
    });
    state.loans.filter((l) => l.remaining >= 3000).forEach((l) => {
      const emp = empById(l.empId);
      alerts.push({ title: `سلفة مرتفعة: ${emp ? emp.name : "موظف"}`, sub: `المتبقي ${fmtSAR(l.remaining)} — قسط شهري ${fmtSAR(l.monthly)}` });
    });
    activeCustody.filter((c) => Number(c.value || 0) >= 10000).forEach((c) => {
      const emp = empById(c.empId);
      alerts.push({ title: `عهدة عالية القيمة: ${emp ? emp.name : "موظف"}`, sub: `${c.item} (${fmtSAR(c.value)})` });
    });
    document.getElementById("hrAlerts").innerHTML = alerts.length
      ? alerts.slice(0, 4).map((a) => `<div class="alert-item"><div><div class="cell-title">${escapeHtml(a.title)}</div><div class="cell-sub">${escapeHtml(a.sub)}</div></div><span class="badge b-warn">متابعة</span></div>`).join("")
      : `<div class="empty-state">لا توجد تنبيهات حرجة حالياً.</div>`;

    document.getElementById("deptSummaryBody").innerHTML = DEPTS.map((d) => {
      const grp = state.employees.filter((e) => e.dept === d);
      const sa = grp.filter((e) => e.nat === "سعودي").length;
      const ot = grp.reduce((s, e) => s + calcPayroll(e).overtimePay, 0);
      const ln = grp.reduce((s, e) => s + calcPayroll(e).loanDed, 0);
      const net = grp.reduce((s, e) => s + calcPayroll(e).net, 0);
      return `
        <tr>
          <td class="cell-title">${escapeHtml(d)}</td>
          <td class="num">${grp.length}</td>
          <td class="num">${sa} / ${grp.length - sa}</td>
          <td class="num">${fmtSARHtml(ot)}</td>
          <td class="num">${fmtSARHtml(ln)}</td>
          <td class="num cell-title">${fmtSARHtml(net)}</td>
        </tr>`;
    }).join("");
  }

  function updatePayrollRowTotals(tr, emp) {
    const p = calcPayroll(emp);
    const otOut = tr.querySelector("[data-ot-pay]");
    const absOut = tr.querySelector("[data-abs-ded]");
    const netOut = tr.querySelector("[data-net-pay]");
    if (otOut) otOut.innerHTML = `<bdi dir="ltr">+${Math.round(p.overtimePay).toLocaleString("en-US")}</bdi>&nbsp;ر.س`;
    if (absOut) absOut.innerHTML = `<bdi dir="ltr">-${Math.round(p.absenceDed).toLocaleString("en-US")}</bdi>&nbsp;ر.س`;
    if (netOut) netOut.innerHTML = fmtSARHtml(p.net);
  }

  function getFilteredPayrollEmployees() {
    const q = document.getElementById("empSearch").value.trim().toLowerCase();
    const dFilter = document.getElementById("deptFilter").value;
    const nFilter = document.getElementById("natFilter").value;
    return state.employees.filter((e) => {
      if (dFilter !== "all" && e.dept !== dFilter) return false;
      if (nFilter !== "all" && e.nat !== nFilter) return false;
      if (q && !`${e.id} ${e.name} ${e.role} ${e.ref} ${e.dept}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function updatePayrollGrandTotal() {
    const list = getFilteredPayrollEmployees();
    const grand = list.reduce((s, e) => s + calcPayroll(e).net, 0);
    document.getElementById("filteredCount").textContent = list.length;
    document.getElementById("payrollGrandTotal").innerHTML = fmtSARHtml(grand);
  }

  function renderPayroll() {
    const list = getFilteredPayrollEmployees();
    const grand = list.reduce((s, e) => s + calcPayroll(e).net, 0);
    document.getElementById("filteredCount").textContent = list.length;
    document.getElementById("payrollGrandTotal").innerHTML = fmtSARHtml(grand);
    document.getElementById("payrollTableBody").innerHTML = list.length
      ? list.map((e) => {
        const p = calcPayroll(e);
        const tierBadge = e.nat === "سعودي"
          ? `<span class="badge ${e.gosiTier === "new2026" ? "b-warn" : "b-saudi"}">${escapeHtml(e.nat)} (${ltrHtml(pctLabel(p.empRate))})</span>`
          : `<span class="badge b-res">${escapeHtml(e.nat)}</span>`;
        return `
          <tr data-emp-row="${escapeHtml(e.id)}">
            <td data-label="الموظف والقسم">
              <div class="cell-title">${escapeHtml(e.name)} ${tierBadge}</div>
              <div class="cell-sub">${escapeHtml(e.role)} • ${escapeHtml(e.dept)}</div>
            </td>
            <td data-label="الأساسي + البدلات"><div class="num cell-title">${fmtSARHtml(p.fixedTotal)}</div><div class="cell-sub num">أساسي ${fmtSARHtml(p.basic)}</div></td>
            <td data-label="ساعات إضافي">
              <input class="input num inline-num" type="text" inputmode="decimal" lang="en" dir="ltr" data-num-input="1" min="0" step="0.5" data-inline-ot="${escapeHtml(e.id)}" value="${e.overtimeHours || 0}" />
              <div class="cell-sub num money-val" data-ot-pay style="text-align:center;color:var(--emerald)"><bdi dir="ltr">+${Math.round(p.overtimePay).toLocaleString("en-US")}</bdi>&nbsp;ر.س</div>
            </td>
            <td data-label="أيام غياب">
              <input class="input num inline-num" type="text" inputmode="decimal" lang="en" dir="ltr" data-num-input="1" min="0" step="0.5" data-inline-abs="${escapeHtml(e.id)}" value="${e.absenceDays || 0}" />
              <div class="cell-sub num money-val" data-abs-ded style="text-align:center;color:var(--red)"><bdi dir="ltr">-${Math.round(p.absenceDed).toLocaleString("en-US")}</bdi>&nbsp;ر.س</div>
            </td>
            <td data-label="التأمينات / السلفة">
              <div class="cell-sub num">موظف: ${fmtSARHtml(p.gosi)} • سلفة: ${fmtSARHtml(p.loanDed)}</div>
              <div class="cell-sub num">منشأة: ${fmtSARHtml(p.employerGosi)} (${ltrHtml(pctLabel(p.employerRate))})</div>
            </td>
            <td data-label="صافي الراتب" class="num cell-title" data-net-pay style="font-size:0.96rem;color:var(--plum-dark)">${fmtSARHtml(p.net)}</td>
            <td data-label="إجراءات">
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                <button class="btn btn-secondary btn-sm" data-slip="${escapeHtml(e.id)}">كشف</button>
                <button class="btn btn-secondary btn-sm" data-edit-emp="${escapeHtml(e.id)}">تعديل</button>
                <button class="btn btn-danger btn-sm" data-del-emp="${escapeHtml(e.id)}">&times;</button>
              </div>
            </td>
          </tr>`;
      }).join("")
      : `<tr><td colspan="7" class="empty-state">لا توجد نتائج مطابقة للبحث.</td></tr>`;
  }

  function renderLoansAndCustody() {
    document.getElementById("loansTableBody").innerHTML = state.loans.length
      ? state.loans.map((l) => {
        const emp = empById(l.empId);
        return `
          <tr>
            <td data-label="الموظف" class="cell-title">${escapeHtml(emp ? emp.name : "موظف محذوف")}</td>
            <td data-label="إجمالي السلفة" class="num">${fmtSARHtml(l.total)}</td>
            <td data-label="الرصيد المتبقي" class="num cell-title" style="color:${l.remaining > 0 ? "var(--amber)" : "var(--emerald)"}">${fmtSARHtml(l.remaining)}</td>
            <td data-label="القسط الشهري" class="num">${fmtSARHtml(l.monthly)}</td>
            <td data-label="تاريخ المنح" class="num">${ltrHtml(l.date)}</td>
            <td data-label="إجراءات">
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                ${l.remaining > 0 ? `<button class="btn btn-primary btn-sm" data-post-loan="${escapeHtml(l.id)}">ترحيل قسط</button>` : `<span class="badge b-saudi">مسدّدة</span>`}
                <button class="btn btn-danger btn-sm" data-del-loan="${escapeHtml(l.id)}">&times;</button>
              </div>
            </td>
          </tr>`;
      }).join("")
      : `<tr><td colspan="6" class="empty-state">لا توجد سلف مسجلة حالياً.</td></tr>`;

    document.getElementById("custodyTableBody").innerHTML = state.custody.length
      ? state.custody.map((c) => {
        const emp = empById(c.empId);
        return `
          <tr>
            <td data-label="الرقم" class="num cell-title">${ltrHtml(c.id)}</td>
            <td data-label="الموظف" class="cell-title">${escapeHtml(emp ? emp.name : "موظف محذوف")}</td>
            <td data-label="العهدة">${escapeHtml(c.item)}</td>
            <td data-label="القيمة التقديرية" class="num">${fmtSARHtml(c.value)}</td>
            <td data-label="التاريخ" class="num">${ltrHtml(c.date)}</td>
            <td data-label="الحالة"><span class="badge ${c.status === "بعهدة الموظف" ? "b-warn" : "b-saudi"}">${escapeHtml(c.status)}</span></td>
            <td data-label="إجراءات">
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                <button class="btn btn-secondary btn-sm" data-toggle-cu="${escapeHtml(c.id)}">${c.status === "بعهدة الموظف" ? "استرداد" : "إعادة تسليم"}</button>
                <button class="btn btn-danger btn-sm" data-del-cu="${escapeHtml(c.id)}">&times;</button>
              </div>
            </td>
          </tr>`;
      }).join("")
      : `<tr><td colspan="7" class="empty-state">لا توجد عُهد مسجلة حالياً.</td></tr>`;
  }

  function openPayslip(empId) {
    const e = empById(empId);
    if (!e) return;
    const p = calcPayroll(e);
    const gosiRowLabel = e.nat === "سعودي"
      ? `التأمينات (${ltrHtml(pctLabel(p.empRate))}):`
      : "التأمينات (موظف مقيم):";
    const gosiRowVal = e.nat === "سعودي"
      ? `<span class="money-val"><bdi dir="ltr">-${Math.round(p.gosi).toLocaleString("en-US")}</bdi>&nbsp;ر.س</span>`
      : fmtSARHtml(0);

    document.getElementById("printModalTitle").textContent = `كشف راتب: ${e.name}`;
    document.getElementById("copySlipWaBtn").style.display = "inline-flex";
    activeWaSlipText =
      `ملخص راتب — ${e.name} (${todayPlus(0)})\n` +
      `الأساسي + البدلات: ${fmtSAR(p.fixedTotal)}\n` +
      `الإضافي (المادة 107 — ${e.overtimeHours || 0} ساعة): + ${fmtSAR(p.overtimePay)}\n` +
      `خصم الغياب (${e.absenceDays || 0} يوم): - ${fmtSAR(p.absenceDed)}\n` +
      (e.nat === "سعودي" ? `التأمينات الاجتماعية (${pctLabel(p.empRate)}): - ${fmtSAR(p.gosi)}\n` : `التأمينات (موظف مقيم): 0 ر.س\n`) +
      `قسط السلفة: - ${fmtSAR(p.loanDed)}\n` +
      `صافي الراتب المستحق: ${fmtSAR(p.net)}`;
    document.getElementById("printContent").innerHTML = `
      <div class="print-doc">
        <div class="print-head">
          <div><h2 style="color:var(--navy);font-size:1.25rem">اسم منشأتك — كشف راتب موظف</h2><p style="font-size:0.82rem;color:var(--muted)">نموذج تجريبي مخصّص للموارد البشرية (وفق المادة 107 وإصلاح التأمينات 2024–2028)</p></div>
          <div style="text-align:left"><div class="num" style="font-weight:700;color:var(--plum)">${ltrHtml(e.id)}</div><div class="num" style="font-size:0.8rem;color:var(--muted)">${ltrHtml(todayPlus(0))}</div></div>
        </div>
        <div class="print-grid">
          <div class="print-row"><strong>الموظف:</strong><span>${escapeHtml(e.name)}</span></div>
          <div class="print-row"><strong>الوظيفة:</strong><span>${escapeHtml(e.role)}</span></div>
          <div class="print-row"><strong>القسم:</strong><span>${escapeHtml(e.dept)}</span></div>
          <div class="print-row"><strong>الرقم المرجعي:</strong><span class="num">${ltrHtml(e.ref || "—")}</span></div>
          <div class="print-row"><strong>الراتب الأساسي:</strong><span class="num">${fmtSARHtml(p.basic)}</span></div>
          <div class="print-row"><strong>بدل السكن والنقل:</strong><span class="num">${fmtSARHtml(p.housing + p.transport)}</span></div>
          <div class="print-row"><strong>الإضافي (${ltrHtml(e.overtimeHours || 0)} س):</strong><span class="num money-val" style="color:var(--emerald)"><bdi dir="ltr">+${Math.round(p.overtimePay).toLocaleString("en-US")}</bdi>&nbsp;ر.س</span></div>
          <div class="print-row"><strong>خصم الغياب (${ltrHtml(e.absenceDays || 0)} ي):</strong><span class="num money-val" style="color:var(--red)"><bdi dir="ltr">-${Math.round(p.absenceDed).toLocaleString("en-US")}</bdi>&nbsp;ر.س</span></div>
          <div class="print-row"><strong>${gosiRowLabel}</strong><span class="num">${gosiRowVal}</span></div>
          <div class="print-row"><strong>حصة المنشأة (${ltrHtml(pctLabel(p.employerRate))}):</strong><span class="num">${fmtSARHtml(p.employerGosi)}</span></div>
          <div class="print-row"><strong>قسط السلفة:</strong><span class="num money-val"><bdi dir="ltr">-${Math.round(p.loanDed).toLocaleString("en-US")}</bdi>&nbsp;ر.س</span></div>
        </div>
        <div style="background:#ede9fe;border-right:4px solid var(--plum);padding:12px 16px;border-radius:8px;display:flex;justify-content:space-between;align-items:center">
          <strong style="color:var(--navy)">صافي الراتب المستحق للصرف:</strong>
          <strong class="num" style="font-size:1.2rem;color:var(--plum-dark)">${fmtSARHtml(p.net)}</strong>
        </div>
      </div>`;
    document.body.classList.add("has-print-modal");
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function openFullPayrollPrint() {
    document.getElementById("printModalTitle").textContent = "مسير الرواتب الإجمالي (للطباعة PDF)";
    document.getElementById("copySlipWaBtn").style.display = "none";
    const totalNet = state.employees.reduce((s, e) => s + calcPayroll(e).net, 0);
    const totalEmployer = state.employees.reduce((s, e) => s + calcPayroll(e).employerGosi, 0);
    document.getElementById("printContent").innerHTML = `
      <div class="print-doc">
        <div class="print-head">
          <div><h2 style="color:var(--navy);font-size:1.25rem">اسم منشأتك — مسير الرواتب الشهري</h2><p style="font-size:0.82rem;color:var(--muted)">كشف تجهيز للتحويلات وحماية الأجور (نموذج تجريبي — المادة 107 والتأمينات المحدّثة)</p></div>
          <div style="text-align:left"><div class="num" style="font-weight:700;color:var(--plum)">${ltrHtml(todayPlus(0))}</div><div class="num" style="font-size:0.8rem;color:var(--muted)">${arCount(state.employees.length, "موظف واحد", "موظفان", "موظفين", "موظفاً")}</div></div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>الموظف</th><th>الأساسي والبدلات</th><th>الإضافي</th><th>الغياب</th><th>تأمينات الموظف</th><th>حصة المنشأة</th><th>السلفة</th><th>الصافي</th></tr></thead>
            <tbody>
              ${state.employees.map((e) => {
                const p = calcPayroll(e);
                return `<tr><td>${escapeHtml(e.name)}</td><td class="num">${fmtSARHtml(p.fixedTotal)}</td><td class="num">${fmtSARHtml(p.overtimePay)}</td><td class="num">${fmtSARHtml(p.absenceDed)}</td><td class="num">${fmtSARHtml(p.gosi)}</td><td class="num">${fmtSARHtml(p.employerGosi)}</td><td class="num">${fmtSARHtml(p.loanDed)}</td><td class="num"><strong>${fmtSARHtml(p.net)}</strong></td></tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:1rem;font-weight:700;color:var(--navy);border-top:2px solid var(--navy);padding-top:10px">
          <span>حصة المنشأة في التأمينات: <span class="num">${fmtSARHtml(totalEmployer)}</span></span>
          <span>إجمالي صافي المسير: <span class="num" style="color:var(--plum-dark)">${fmtSARHtml(totalNet)}</span></span>
        </div>
      </div>`;
    document.body.classList.add("has-print-modal");
    document.getElementById("printModal").classList.add("open", "print-active");
  }

  function openEmpModal(e = null) {
    document.getElementById("empModalTitle").textContent = e ? `تعديل بيانات ${e.name}` : "إضافة موظف جديد";
    document.getElementById("emId").value = e ? e.id : "";
    document.getElementById("emName").value = e ? e.name : "";
    document.getElementById("emRole").value = e ? e.role : "";
    document.getElementById("emDept").value = e ? e.dept : "التشغيل والميدان";
    document.getElementById("emNat").value = e ? e.nat : "سعودي";
    document.getElementById("emGosiTier").value = e ? (e.gosiTier || (e.nat === "سعودي" ? "legacy" : "exp")) : "legacy";
    syncGosiTierWithNat();
    document.getElementById("emRef").value = e ? e.ref : "";
    document.getElementById("emPhone").value = e ? e.phone : "";
    document.getElementById("emBasic").value = e ? e.basic : 4000;
    document.getElementById("emHousing").value = e ? e.housing : 1000;
    document.getElementById("emTransport").value = e ? e.transport : 500;
    document.getElementById("emOvertime").value = e ? e.overtimeHours : 0;
    document.getElementById("emAbsence").value = e ? e.absenceDays : 0;
    openModal("empModal");
  }

  function exportCsv() {
    const headers = ["الرقم", "الموظف", "الوظيفة", "القسم", "الجنسية", "فئة التأمينات", "المرجع", "الأساسي", "السكن", "النقل", "ساعات الإضافي", "مبلغ الإضافي (م107)", "أيام الغياب", "خصم الغياب", "تأمينات الموظف", "تأمينات المنشأة", "السلفة", "الصافي"];
    const rows = state.employees.map((e) => {
      const p = calcPayroll(e);
      return [
        e.id, e.name, e.role, e.dept, e.nat, p.tierLabel, e.ref,
        Number(p.basic) || 0, Number(p.housing) || 0, Number(p.transport) || 0,
        Number(e.overtimeHours) || 0, Number(p.overtimePay) || 0,
        Number(e.absenceDays) || 0, Number(p.absenceDed) || 0,
        Number(p.gosi) || 0, Number(p.employerGosi) || 0,
        Number(p.loanDed) || 0, Number(p.net) || 0
      ];
    });
    const filename = `hr-payroll-${todayPlus(0)}.xlsx`;
    if (typeof window.exportToXlsx === "function") {
      window.exportToXlsx({ filename, sheetName: "مسير الرواتب", headers, rows });
      showToast("تم تصدير ملف Excel (.xlsx) بنجاح");
      return;
    }
    const csv = "\uFEFF" + [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url; a.download = `hr-payroll-${todayPlus(0)}.csv`; a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير مسير الرواتب");
  }

  function renderAll() {
    populateEmpSelects();
    renderDashboard();
    renderPayroll();
    renderLoansAndCustody();
  }

  /* Events */
  document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);
  document.getElementById("gotoPayrollBtn").addEventListener("click", () => switchView("payroll"));
  document.getElementById("newEmpBtn").addEventListener("click", () => openEmpModal(null));
  document.getElementById("emNat").addEventListener("change", syncGosiTierWithNat);
  document.getElementById("newLoanBtn").addEventListener("click", () => {
    populateEmpSelects();
    document.getElementById("loanForm").reset();
    document.getElementById("lnDate").value = todayPlus(0);
    openModal("loanModal");
  });
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("printFullPayrollBtn").addEventListener("click", openFullPayrollPrint);
  document.getElementById("doPrintBtn").addEventListener("click", () => window.print());
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = getSeedData(); saveState(); renderAll(); showToast("تمت إعادة ضبط البيانات التجريبية بنجاح");
  });
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
  document.querySelectorAll(".modal-backdrop").forEach((bd) => bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.id); }));

  ["empSearch", "deptFilter", "natFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderPayroll);
    document.getElementById(id).addEventListener("change", renderPayroll);
  });

  function handleInlineEdit(e) {
    const otId = e.target.dataset.inlineOt;
    const absId = e.target.dataset.inlineAbs;
    if (!otId && !absId) return;
    const emp = empById(otId || absId);
    if (!emp) return;
    const val = Math.max(0, Number(e.target.value || 0));
    if (otId) emp.overtimeHours = val;
    if (absId) emp.absenceDays = val;
    saveState();
    const tr = e.target.closest("tr");
    if (tr) updatePayrollRowTotals(tr, emp);
    updatePayrollGrandTotal();
    renderDashboard();
  }
  document.getElementById("payrollTableBody").addEventListener("input", handleInlineEdit);
  document.getElementById("payrollTableBody").addEventListener("change", (e) => {
    if (e.target.dataset.inlineOt || e.target.dataset.inlineAbs) {
      e.target.value = Math.max(0, Number(e.target.value || 0));
      handleInlineEdit(e);
    }
  });

  document.getElementById("empForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const existingId = document.getElementById("emId").value;
    const nat = document.getElementById("emNat").value;
    const gosiTier = nat === "مقيم" ? "exp" : document.getElementById("emGosiTier").value;
    const payload = {
      id: existingId || nextId("EMP", state.employees, 107),
      name: document.getElementById("emName").value.trim(),
      role: document.getElementById("emRole").value.trim(),
      dept: document.getElementById("emDept").value,
      nat,
      gosiTier,
      ref: document.getElementById("emRef").value.trim(),
      phone: document.getElementById("emPhone").value.trim(),
      basic: Math.max(0, Number(document.getElementById("emBasic").value || 0)),
      housing: Math.max(0, Number(document.getElementById("emHousing").value || 0)),
      transport: Math.max(0, Number(document.getElementById("emTransport").value || 0)),
      overtimeHours: Math.max(0, Number(document.getElementById("emOvertime").value || 0)),
      absenceDays: Math.max(0, Number(document.getElementById("emAbsence").value || 0))
    };
    if (existingId) {
      const idx = state.employees.findIndex((x) => x.id === existingId);
      if (idx >= 0) state.employees[idx] = payload;
      showToast(`تم تحديث بيانات ${payload.name}`);
    } else {
      state.employees.push(payload);
      showToast(`تمت إضافة الموظف ${payload.name}`);
    }
    saveState(); closeModal("empModal"); renderAll();
  });

  document.getElementById("loanForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const total = Math.max(1, Number(document.getElementById("lnTotal").value || 0));
    const loan = {
      id: nextId("LN", state.loans, 203),
      empId: document.getElementById("lnEmp").value,
      total,
      remaining: total,
      monthly: Math.min(total, Math.max(1, Number(document.getElementById("lnMonthly").value || 0))),
      date: document.getElementById("lnDate").value
    };
    state.loans.unshift(loan);
    saveState(); closeModal("loanModal"); renderAll();
    showToast(`تم تسجيل السلفة ${loan.id} وربط قسطها بمسير الرواتب`);
  });

  document.getElementById("custodyForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const cu = {
      id: nextId("CU", state.custody, 305),
      empId: document.getElementById("cuEmp").value,
      item: document.getElementById("cuItem").value.trim(),
      value: Math.max(0, Number(document.getElementById("cuValue").value || 0)),
      date: document.getElementById("cuDate").value,
      status: "بعهدة الموظف"
    };
    state.custody.unshift(cu);
    e.target.reset();
    document.getElementById("cuDate").value = todayPlus(0);
    saveState(); renderAll();
    showToast(`تم تسجيل تسليم العهدة ${cu.id}`);
  });

  document.getElementById("copySlipWaBtn").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(activeWaSlipText); showToast("تم نسخ كشف الراتب — يمكنك لصقه مباشرة في واتساب"); }
    catch (_) { window.prompt("انسخ كشف الراتب:", activeWaSlipText); }
  });

  document.body.addEventListener("click", (e) => {
    const slip = e.target.closest("[data-slip]");
    if (slip) { openPayslip(slip.dataset.slip); return; }
    const ed = e.target.closest("[data-edit-emp]");
    if (ed) { const emp = empById(ed.dataset.editEmp); if (emp) openEmpModal(emp); return; }
    const de = e.target.closest("[data-del-emp]");
    if (de) {
      const id = de.dataset.delEmp;
      const emp = empById(id);
      const loanCnt = state.loans.filter((l) => l.empId === id).length;
      const cuCnt = state.custody.filter((c) => c.empId === id).length;
      const extra = (loanCnt || cuCnt) ? `\nسيتم حذف السجلات المرتبطة به (${arCount(loanCnt, "سلفة واحدة", "سلفتان", "سلف", "سلفة")} و${arCount(cuCnt, "عهدة واحدة", "عهدتان", "عُهد", "عهدة")}).` : "";
      if (!window.confirm(`هل أنت متأكد من حذف الموظف ${emp ? emp.name : id}؟${extra}`)) return;
      state.employees = state.employees.filter((x) => x.id !== id);
      state.loans = state.loans.filter((l) => l.empId !== id);
      state.custody = state.custody.filter((c) => c.empId !== id);
      saveState(); renderAll(); showToast("تم حذف الموظف والسجلات المرتبطة به"); return;
    }
    const post = e.target.closest("[data-post-loan]");
    if (post) {
      const l = state.loans.find((x) => x.id === post.dataset.postLoan);
      if (l) {
        const ded = Math.min(Number(l.monthly || 0), Number(l.remaining || 0));
        l.remaining = Math.max(0, Number(l.remaining || 0) - ded);
        saveState(); renderAll(); showToast(`تم ترحيل قسط ${fmtSAR(ded)} — المتبقي ${fmtSAR(l.remaining)}`);
      }
      return;
    }
    const dl = e.target.closest("[data-del-loan]");
    if (dl) {
      const id = dl.dataset.delLoan;
      if (!window.confirm(`هل أنت متأكد من حذف السلفة ${id}؟`)) return;
      state.loans = state.loans.filter((x) => x.id !== id);
      saveState(); renderAll(); showToast("تم حذف السلفة"); return;
    }
    const tg = e.target.closest("[data-toggle-cu]");
    if (tg) {
      const c = state.custody.find((x) => x.id === tg.dataset.toggleCu);
      if (c) { c.status = c.status === "بعهدة الموظف" ? "مستردة" : "بعهدة الموظف"; saveState(); renderAll(); showToast(`تم تحديث حالة العهدة إلى «${c.status}»`); }
      return;
    }
    const dc = e.target.closest("[data-del-cu]");
    if (dc) {
      const id = dc.dataset.delCu;
      if (!window.confirm(`هل أنت متأكد من حذف العهدة ${id}؟`)) return;
      state.custody = state.custody.filter((x) => x.id !== id);
      saveState(); renderAll(); showToast("تم حذف العهدة");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { ["empModal", "loanModal", "printModal"].forEach(closeModal); closeMobileSidebar(); }
  });

  document.getElementById("cuDate").value = todayPlus(0);
  renderAll();
})();
