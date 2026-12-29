(function () {
  "use strict";

  const STORAGE_KEY = "sales_inventory_demo_v1";
  const CHANNELS = ["متجر سلة", "متجر زد", "الفرع المباشر", "مبيعات الجملة"];
  const DEFAULT_BRANDING = {
    name: "اسم متجرك أو منشأتك",
    cr: "1010-XXXX-XX",
    vat: "",
    phone: "05X-XXX-XXXX",
    logoDataUrl: ""
  };
  const DEFAULT_LOGO_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>`;

  function cleanNumericText(raw) {
    const normalized = String(raw == null ? "" : raw)
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/٫/g, ".")
      .replace(/[^0-9.]/g, "");
    const parts = normalized.split(".");
    return parts.length > 2 ? parts[0] + "." + parts.slice(1).join("") : normalized;
  }

  function toNum(v) {
    const n = parseFloat(cleanNumericText(v));
    return Number.isFinite(n) ? n : 0;
  }

  document.addEventListener("input", (e) => {
    if (e.target && e.target.dataset && e.target.dataset.numInput) {
      const cleaned = cleanNumericText(e.target.value);
      if (cleaned !== e.target.value) e.target.value = cleaned;
    }
  }, true);

  function todayOffset(days) {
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

  function fmtNum(n) {
    return Math.round(Number(n) || 0).toLocaleString("en-US");
  }

  function moneyHtml(n) {
    const rounded = Math.round(Number(n) || 0);
    const sign = rounded < 0 ? "-" : "";
    return `<span class="money-val">${sign}${Math.abs(rounded).toLocaleString("en-US")} <span class="sar-unit">ر.س</span></span>`;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSeedData() {
    return {
      branding: { ...DEFAULT_BRANDING },
      sales: [
        {
          id: "SL-101",
          channel: "متجر سلة",
          label: "مبيعات الشهر — حملة العروض الموسمية",
          date: todayOffset(-3),
          revenue: 148000,
          cogs: 72500,
          ads: 24800,
          shippingReturns: 13200,
          paymentFees: 5620,
          opsOverhead: 4800,
          orders: 412,
          returns: 29
        },
        {
          id: "SL-102",
          channel: "متجر زد",
          label: "مبيعات الشهر — باقات الهدايا والإهداء",
          date: todayOffset(-5),
          revenue: 96500,
          cogs: 44800,
          ads: 19400,
          shippingReturns: 11850,
          paymentFees: 4340,
          opsOverhead: 3600,
          orders: 238,
          returns: 31
        },
        {
          id: "SL-103",
          channel: "الفرع المباشر",
          label: "مبيعات المعرض — أجهزة نقاط البيع",
          date: todayOffset(-2),
          revenue: 112000,
          cogs: 61500,
          ads: 3200,
          shippingReturns: 900,
          paymentFees: 1680,
          opsOverhead: 11500,
          orders: 194,
          returns: 5
        },
        {
          id: "SL-104",
          channel: "مبيعات الجملة",
          label: "طلبات توريد للموزعين والشركات",
          date: todayOffset(-8),
          revenue: 84000,
          cogs: 54600,
          ads: 800,
          shippingReturns: 2100,
          paymentFees: 420,
          opsOverhead: 2400,
          orders: 18,
          returns: 0
        },
        {
          id: "SL-105",
          channel: "متجر سلة",
          label: "مبيعات التوصيل السريع — داخل الرياض",
          date: todayOffset(-12),
          revenue: 58400,
          cogs: 27900,
          ads: 6900,
          shippingReturns: 4100,
          paymentFees: 2180,
          opsOverhead: 1900,
          orders: 176,
          returns: 8
        },
        {
          id: "SL-106",
          channel: "متجر زد",
          label: "حملة المؤثرين — منتج جديد (تجريبي)",
          date: todayOffset(-14),
          revenue: 42000,
          cogs: 21000,
          ads: 13800,
          shippingReturns: 5400,
          paymentFees: 1890,
          opsOverhead: 1500,
          orders: 118,
          returns: 19
        }
      ],
      inventory: [
        { id: "SKU-201", name: "مجموعة العناية اليومية — الأكثر طلباً", channel: "متجر سلة", qty: 18, unitCost: 95, dailyRate: 6.5, reorderPoint: 35, daysSinceLastSale: 0 },
        { id: "SKU-202", name: "باقة الإهداء الفاخرة (إصدار محدود)", channel: "متجر زد", qty: 11, unitCost: 165, dailyRate: 3.2, reorderPoint: 20, daysSinceLastSale: 1 },
        { id: "SKU-203", name: "عبوة التوفير العائلية 500 مل", channel: "الفرع المباشر", qty: 14, unitCost: 78, dailyRate: 2.1, reorderPoint: 18, daysSinceLastSale: 0 },
        { id: "SKU-204", name: "طقم موسمي شتوي — دفعة سابقة", channel: "متجر زد", qty: 84, unitCost: 145, dailyRate: 0.2, reorderPoint: 15, daysSinceLastSale: 68 },
        { id: "SKU-205", name: "ملحقات تغليف وهدايا قديمة", channel: "الفرع المباشر", qty: 210, unitCost: 28, dailyRate: 0.1, reorderPoint: 30, daysSinceLastSale: 92 },
        { id: "SKU-206", name: "زيت عطري نقي 30 مل", channel: "متجر سلة", qty: 130, unitCost: 62, dailyRate: 3.4, reorderPoint: 25, daysSinceLastSale: 0 },
        { id: "SKU-207", name: "كرتون جملة — 24 قطعة قياسية", channel: "مبيعات الجملة", qty: 46, unitCost: 390, dailyRate: 1.1, reorderPoint: 12, daysSinceLastSale: 3 },
        { id: "SKU-208", name: "إصدار صيفي — لون محدود", channel: "متجر سلة", qty: 58, unitCost: 112, dailyRate: 0.15, reorderPoint: 10, daysSinceLastSale: 54 }
      ]
    };
  }

  let state = loadState();
  let channelFilter = "الكل";
  let salesQuery = "";
  let stockFilter = "الكل";
  let stockQuery = "";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.sales) && Array.isArray(parsed.inventory)) {
          return {
            branding: Object.assign({}, DEFAULT_BRANDING, parsed.branding || {}),
            sales: parsed.sales,
            inventory: parsed.inventory
          };
        }
      }
    } catch (_) {}
    return getSeedData();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function calcSale(rec) {
    const rev = Number(rec.revenue) || 0;
    const cogs = Number(rec.cogs) || 0;
    const ads = Number(rec.ads) || 0;
    const shipping = Number(rec.shippingReturns) || 0;
    const fees = Number(rec.paymentFees) || 0;
    const ops = Number(rec.opsOverhead) || 0;
    const totalExpenses = cogs + ads + shipping + fees + ops;
    const netProfit = rev - totalExpenses;
    const margin = rev > 0 ? (netProfit / rev) * 100 : 0;
    const orders = Number(rec.orders) || 0;
    const returns = Number(rec.returns) || 0;
    const returnRate = orders > 0 ? (returns / orders) * 100 : 0;
    return { rev, cogs, ads, shipping, fees, ops, totalExpenses, netProfit, margin, orders, returns, returnRate };
  }

  function calcSku(item) {
    const qty = Number(item.qty) || 0;
    const unitCost = Number(item.unitCost) || 0;
    const dailyRate = Number(item.dailyRate) || 0;
    const reorderPoint = Number(item.reorderPoint) || 0;
    const daysSinceLastSale = Number(item.daysSinceLastSale) || 0;
    const daysCover = dailyRate > 0 ? Math.floor(qty / dailyRate) : 999;
    const stockValue = qty * unitCost;
    let status = "متوازن";
    let badgeClass = "badge-ok";
    if (daysCover <= 10 || qty <= reorderPoint) {
      status = "قريب النفاد";
      badgeClass = "badge-danger";
    } else if (daysSinceLastSale >= 45 && qty > 0) {
      status = "راكد مجمّد";
      badgeClass = "badge-warn";
    }
    return { qty, unitCost, dailyRate, reorderPoint, daysSinceLastSale, daysCover, stockValue, status, badgeClass };
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function nextId(prefix, list, floor) {
    const maxNum = list.reduce((max, item) => {
      const m = String(item.id || "").match(/(\d+)$/);
      const n = m ? Number(m[1]) : 0;
      return n > max ? n : max;
    }, floor);
    return `${prefix}-${maxNum + 1}`;
  }

  function renderBranding() {
    const b = state.branding || DEFAULT_BRANDING;
    const name = b.name || DEFAULT_BRANDING.name;
    const logoHtml = b.logoDataUrl ? `<img src="${escapeHtml(b.logoDataUrl)}" alt="شعار المنشأة" />` : DEFAULT_LOGO_SVG;
    const logoBox = document.getElementById("brandLogoBox");
    const rLogoBox = document.getElementById("reportLogoBox");
    if (logoBox) logoBox.innerHTML = logoHtml;
    if (rLogoBox) rLogoBox.innerHTML = logoHtml;

    const rName = document.getElementById("reportBrandName");
    if (rName) rName.textContent = name;
    const rMeta = document.getElementById("reportBrandMeta");
    if (rMeta) {
      const parts = [];
      if (b.cr) parts.push(`سجل تجاري: ${b.cr}`);
      if (b.vat) parts.push(`ضريبي: ${b.vat}`);
      if (b.phone) parts.push(`هاتف: ${b.phone}`);
      rMeta.textContent = parts.join(" • ");
    }

    const sub = document.getElementById("topbarBrandSub");
    if (sub) {
      sub.textContent = name !== DEFAULT_BRANDING.name
        ? `${name} — لوحة تحليل المبيعات والمصروفات والمخزون`
        : "للمتاجر الإلكترونية (سلة / زد) والمنشآت — يُخصّص باسم وهيكلة عملك";
    }

    const today = todayOffset(0);
    const hijri = formatHijri(today);
    const dateBadge = document.getElementById("topbarDateBadge");
    if (dateBadge) dateBadge.textContent = hijri ? `${hijri} هـ • ${today}` : today;
    const rDate = document.getElementById("reportDateText");
    if (rDate) rDate.textContent = hijri ? `تاريخ التقرير: ${hijri} هـ (${today})` : `تاريخ التقرير: ${today}`;
  }

  function renderDashboard() {
    let totalRev = 0, totalCogs = 0, totalAds = 0, totalShip = 0, totalFees = 0, totalOps = 0, totalOrders = 0, totalReturns = 0;
    const channelStats = {};
    CHANNELS.forEach((c) => { channelStats[c] = { rev: 0, net: 0, orders: 0, returns: 0 }; });

    state.sales.forEach((rec) => {
      const c = calcSale(rec);
      totalRev += c.rev;
      totalCogs += c.cogs;
      totalAds += c.ads;
      totalShip += c.shipping;
      totalFees += c.fees;
      totalOps += c.ops;
      totalOrders += c.orders;
      totalReturns += c.returns;
      if (!channelStats[rec.channel]) channelStats[rec.channel] = { rev: 0, net: 0, orders: 0, returns: 0 };
      channelStats[rec.channel].rev += c.rev;
      channelStats[rec.channel].net += c.netProfit;
      channelStats[rec.channel].orders += c.orders;
      channelStats[rec.channel].returns += c.returns;
    });

    const totalExpenses = totalCogs + totalAds + totalShip + totalFees + totalOps;
    const totalNet = totalRev - totalExpenses;
    const marginPct = totalRev > 0 ? ((totalNet / totalRev) * 100) : 0;
    const hiddenCosts = totalAds + totalShip + totalFees + totalOps;
    const hiddenPct = totalRev > 0 ? ((hiddenCosts / totalRev) * 100) : 0;

    let lowStockCount = 0;
    let deadStockCount = 0;
    let deadStockValue = 0;
    let totalStockValue = 0;
    const enrichedStock = state.inventory.map((item) => ({ item, calc: calcSku(item) }));
    enrichedStock.forEach(({ calc }) => {
      totalStockValue += calc.stockValue;
      if (calc.status === "قريب النفاد") lowStockCount++;
      if (calc.status === "راكد مجمّد") {
        deadStockCount++;
        deadStockValue += calc.stockValue;
      }
    });

    document.getElementById("salesCountBadge").textContent = String(state.sales.length);
    document.getElementById("stockAlertBadge").textContent = String(lowStockCount + deadStockCount);

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card accent-pine">
        <div class="kpi-label">إجمالي المبيعات (كل القنوات)</div>
        <div class="kpi-value">${moneyHtml(totalRev)}</div>
        <div class="kpi-foot">${fmtNum(totalOrders)} طلب • ${fmtNum(totalReturns)} مرتجع (<span dir="ltr" class="num">${totalOrders > 0 ? ((totalReturns / totalOrders) * 100).toFixed(1) : "0.0"}%</span>)</div>
      </div>
      <div class="kpi-card accent-amber">
        <div class="kpi-label">المصروفات والتكاليف الخفية</div>
        <div class="kpi-value">${moneyHtml(totalExpenses)}</div>
        <div class="kpi-foot">منها ${moneyHtml(hiddenCosts)} إعلانات وشحن ورسوم دفع (<span dir="ltr" class="num">${hiddenPct.toFixed(1)}%</span>)</div>
      </div>
      <div class="kpi-card ${totalNet >= 0 ? "accent-pine" : "accent-red"}">
        <div class="kpi-label">صافي الربح الفعلي</div>
        <div class="kpi-value ${totalNet >= 0 ? "positive" : "danger"}">${moneyHtml(totalNet)}</div>
        <div class="kpi-foot">هامش الصافي الفعلي: <strong dir="ltr" class="num">${marginPct.toFixed(1)}%</strong> بعد خصم جميع التكاليف</div>
      </div>
      <div class="kpi-card ${lowStockCount > 0 ? "accent-red" : "accent-amber"}">
        <div class="kpi-label">تنبيهات المخزون ورأس المال المجمّد</div>
        <div class="kpi-value">${fmtNum(lowStockCount)} قريب النفاد</div>
        <div class="kpi-foot">${fmtNum(deadStockCount)} راكد بقيمة ${moneyHtml(deadStockValue)} مجمّدة</div>
      </div>
    `;

    // Rule-based honest insights
    const insights = [];
    const channelEntries = Object.entries(channelStats).filter(([, s]) => s.rev > 0);
    if (channelEntries.length > 0) {
      const sorted = channelEntries.map(([name, s]) => ({
        name,
        margin: (s.net / s.rev) * 100,
        retRate: s.orders > 0 ? (s.returns / s.orders) * 100 : 0,
        net: s.net
      })).sort((a, b) => b.margin - a.margin);
      const best = sorted[0];
      const worst = sorted[sorted.length - 1];
      insights.push({
        cls: "",
        text: `أعلى قناة في هامش الربح الصافي هي <strong>${escapeHtml(best.name)}</strong> بهامش <span dir="ltr" class="num"><strong>${best.margin.toFixed(1)}%</strong></span> (${moneyHtml(best.net)}).`
      });
      if (worst && worst.name !== best.name) {
        const retNote = worst.retRate >= 8 ? ` مع نسبة مرتجعات مرتفعة (<span dir="ltr" class="num">${worst.retRate.toFixed(1)}%</span>)` : "";
        insights.push({
          cls: worst.margin < 10 ? "danger" : "warn",
          text: `أقل هامش صافي في <strong>${escapeHtml(worst.name)}</strong> (<span dir="ltr" class="num">${worst.margin.toFixed(1)}%</span>)${retNote} — تستدعي مراجعة الإعلانات وتكلفة المرتجع.`
        });
      }
    }
    if (lowStockCount > 0) {
      const mostUrgent = enrichedStock.filter((x) => x.calc.status === "قريب النفاد").sort((a, b) => a.calc.daysCover - b.calc.daysCover)[0];
      insights.push({
        cls: "danger",
        text: `يوجد <strong>${fmtNum(lowStockCount)} أصناف</strong> مهددة بالنفاد قريباً؛ أسرعها <strong>${escapeHtml(mostUrgent.item.name)}</strong> (تغطية <span class="num">${fmtNum(mostUrgent.calc.daysCover)}</span> يوم تقريباً).`
      });
    }
    if (deadStockValue > 0) {
      insights.push({
        cls: "warn",
        text: `سيولة بقيمة ${moneyHtml(deadStockValue)} مجمّدة في <strong>${fmtNum(deadStockCount)} أصناف راكدة</strong> لم تُبع منذ أكثر من 45 يوماً — يمكن تصفيتها بعروض باقات.`
      });
    } else {
      insights.push({
        cls: "",
        text: `إجمالي قيمة المخزون الحالي ${moneyHtml(totalStockValue)} دون أصناف راكدة متجاوزة للحد.`
      });
    }

    document.getElementById("insightsGrid").innerHTML = insights.map((ins) => `
      <div class="insight-item">
        <span class="insight-dot ${ins.cls}" aria-hidden="true"></span>
        <span>${ins.text}</span>
      </div>
    `).join("");

    // Channel profitability bars
    const maxChRev = Math.max(1, ...channelEntries.map(([, s]) => s.rev));
    document.getElementById("channelBars").innerHTML = channelEntries.map(([name, s]) => {
      const m = s.rev > 0 ? (s.net / s.rev) * 100 : 0;
      const pct = Math.max(4, Math.round((s.rev / maxChRev) * 100));
      const fillCls = s.net < 0 ? "red" : (m < 12 ? "amber" : "");
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span class="bar-name">${escapeHtml(name)} <span class="cell-sub" style="display:inline;">(<span dir="ltr" class="num">${m.toFixed(1)}%</span> صافي)</span></span>
            <span class="bar-val">${moneyHtml(s.net)} <span style="font-weight:500;color:var(--muted);">من ${moneyHtml(s.rev)}</span></span>
          </div>
          <div class="bar-track"><div class="bar-fill ${fillCls}" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join("") || `<div class="cell-sub">لا توجد بيانات مبيعات بعد.</div>`;

    // Expense breakdown bars
    const expRows = [
      { label: "تكلفة البضاعة المباعة", val: totalCogs, cls: "slate" },
      { label: "الإعلانات والتسويق", val: totalAds, cls: "amber" },
      { label: "الشحن والمرتجعات", val: totalShip, cls: "red" },
      { label: "رسوم الدفع (مدى / تابي / تمارا)", val: totalFees, cls: "amber" },
      { label: "التغليف ومصاريف التشغيل", val: totalOps, cls: "slate" }
    ];
    const maxExp = Math.max(1, ...expRows.map((e) => e.val));
    document.getElementById("expenseBars").innerHTML = expRows.map((e) => {
      const share = totalRev > 0 ? (e.val / totalRev) * 100 : 0;
      const pct = Math.max(e.val > 0 ? 4 : 0, Math.round((e.val / maxExp) * 100));
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span class="bar-name">${escapeHtml(e.label)}</span>
            <span class="bar-val">${moneyHtml(e.val)} <span style="font-weight:500;color:var(--muted);">(<span dir="ltr" class="num">${share.toFixed(1)}%</span>)</span></span>
          </div>
          <div class="bar-track"><div class="bar-fill ${e.cls}" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join("");

    // Top urgent stock items
    const priority = enrichedStock
      .filter((x) => x.calc.status !== "متوازن")
      .sort((a, b) => {
        if (a.calc.status === "قريب النفاد" && b.calc.status !== "قريب النفاد") return -1;
        if (b.calc.status === "قريب النفاد" && a.calc.status !== "قريب النفاد") return 1;
        return b.calc.stockValue - a.calc.stockValue;
      })
      .slice(0, 5);

    document.getElementById("urgentStockBody").innerHTML = priority.length
      ? priority.map(({ item, calc }) => `
          <tr>
            <td class="num"><strong>${escapeHtml(item.id)}</strong></td>
            <td><strong>${escapeHtml(item.name)}</strong><span class="cell-sub">${escapeHtml(item.channel)}</span></td>
            <td class="num">${fmtNum(calc.qty)}</td>
            <td class="num">${calc.daysCover >= 999 ? "—" : `${fmtNum(calc.daysCover)} يوم`}</td>
            <td>${moneyHtml(calc.stockValue)}</td>
            <td><span class="badge ${calc.badgeClass}">${escapeHtml(calc.status)}</span></td>
            <td>
              ${calc.status === "قريب النفاد"
                ? `<button type="button" class="btn btn-primary btn-sm" data-restock="${escapeHtml(item.id)}">توريد +20</button>`
                : `<button type="button" class="btn btn-secondary btn-sm" data-edit-sku="${escapeHtml(item.id)}">مراجعة</button>`}
            </td>
          </tr>
        `).join("")
      : `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:20px;">جميع الأصناف متوازنة حالياً.</td></tr>`;
  }

  function renderSalesTable() {
    const q = salesQuery.trim().toLowerCase();
    const list = state.sales.filter((rec) => {
      if (channelFilter !== "الكل" && rec.channel !== channelFilter) return false;
      if (q && !`${rec.id} ${rec.channel} ${rec.label}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

    document.getElementById("salesTableBody").innerHTML = list.length
      ? list.map((rec) => {
          const c = calcSale(rec);
          const marginCls = c.netProfit < 0 ? "badge-danger" : (c.margin < 12 ? "badge-warn" : "badge-ok");
          return `
            <tr>
              <td class="num"><strong>${escapeHtml(rec.id)}</strong><span class="cell-sub num">${escapeHtml(rec.date || "")}</span></td>
              <td><strong>${escapeHtml(rec.channel)}</strong><span class="cell-sub">${escapeHtml(rec.label)}</span></td>
              <td>${moneyHtml(c.rev)}</td>
              <td>${moneyHtml(c.cogs)}</td>
              <td>${moneyHtml(c.ads)}</td>
              <td>${moneyHtml(c.shipping)}<span class="cell-sub num">${c.orders ? `${c.returns} مرتجع (${c.returnRate.toFixed(1)}%)` : ""}</span></td>
              <td>${moneyHtml(c.fees + c.ops)}</td>
              <td style="font-weight:700;color:${c.netProfit < 0 ? "var(--red)" : "var(--pine-dark)"}">${moneyHtml(c.netProfit)}</td>
              <td><span class="badge ${marginCls} num">${c.margin.toFixed(1)}%</span></td>
              <td>
                <div class="actions-cell">
                  <button type="button" class="btn btn-secondary btn-sm" data-edit-sale="${escapeHtml(rec.id)}">تعديل</button>
                  <button type="button" class="btn btn-danger-ghost btn-sm" data-del-sale="${escapeHtml(rec.id)}">حذف</button>
                </div>
              </td>
            </tr>
          `;
        }).join("")
      : `<tr><td colspan="10" style="text-align:center;color:var(--muted);padding:24px;">لا توجد حركات مطابقة للبحث.</td></tr>`;
  }

  function renderInventoryTable() {
    const q = stockQuery.trim().toLowerCase();
    const list = state.inventory.map((item) => ({ item, calc: calcSku(item) }))
      .filter(({ item, calc }) => {
        if (stockFilter !== "الكل" && calc.status !== stockFilter) return false;
        if (q && !`${item.id} ${item.name} ${item.channel}`.toLowerCase().includes(q)) return false;
        return true;
      });

    document.getElementById("inventoryTableBody").innerHTML = list.length
      ? list.map(({ item, calc }) => `
          <tr>
            <td class="num"><strong>${escapeHtml(item.id)}</strong></td>
            <td><strong>${escapeHtml(item.name)}</strong><span class="cell-sub">${escapeHtml(item.channel)}</span></td>
            <td class="num"><strong>${fmtNum(calc.qty)}</strong><span class="cell-sub">حد الطلب: ${fmtNum(calc.reorderPoint)}</span></td>
            <td class="num">${calc.dailyRate.toFixed(1)} / يوم</td>
            <td class="num">${calc.daysCover >= 999 ? "—" : `${fmtNum(calc.daysCover)} يوم`}</td>
            <td class="num">${calc.daysSinceLastSale === 0 ? "اليوم" : `منذ ${fmtNum(calc.daysSinceLastSale)} يوم`}</td>
            <td>${moneyHtml(calc.stockValue)}</td>
            <td><span class="badge ${calc.badgeClass}">${escapeHtml(calc.status)}</span></td>
            <td>
              <div class="actions-cell">
                <button type="button" class="btn btn-primary btn-sm" data-restock="${escapeHtml(item.id)}">+20</button>
                <button type="button" class="btn btn-secondary btn-sm" data-edit-sku="${escapeHtml(item.id)}">تعديل</button>
                <button type="button" class="btn btn-danger-ghost btn-sm" data-del-sku="${escapeHtml(item.id)}">حذف</button>
              </div>
            </td>
          </tr>
        `).join("")
      : `<tr><td colspan="9" style="text-align:center;color:var(--muted);padding:24px;">لا توجد أصناف مطابقة للتصفية الحالية.</td></tr>`;
  }

  function renderReports() {
    let totalRev = 0, totalExp = 0, totalNet = 0;
    const rowsHtml = state.sales.map((rec) => {
      const c = calcSale(rec);
      totalRev += c.rev;
      totalExp += c.totalExpenses;
      totalNet += c.netProfit;
      return `
        <tr>
          <td>${escapeHtml(rec.channel)}</td>
          <td>${escapeHtml(rec.label)}</td>
          <td>${moneyHtml(c.rev)}</td>
          <td>${moneyHtml(c.totalExpenses)}</td>
          <td style="font-weight:700;">${moneyHtml(c.netProfit)}</td>
          <td class="num">${c.margin.toFixed(1)}%</td>
        </tr>
      `;
    }).join("");

    let stockVal = 0, deadVal = 0;
    state.inventory.forEach((it) => {
      const c = calcSku(it);
      stockVal += c.stockValue;
      if (c.status === "راكد مجمّد") deadVal += c.stockValue;
    });

    const overallMargin = totalRev > 0 ? ((totalNet / totalRev) * 100).toFixed(1) : "0.0";
    document.getElementById("reportSummaryBody").innerHTML = `
      <div class="kpi-grid" style="margin-bottom:16px;">
        <div class="kpi-card"><div class="kpi-label">إجمالي المبيعات</div><div class="kpi-value">${moneyHtml(totalRev)}</div></div>
        <div class="kpi-card"><div class="kpi-label">إجمالي المصروفات</div><div class="kpi-value">${moneyHtml(totalExp)}</div></div>
        <div class="kpi-card"><div class="kpi-label">صافي الربح الفعلي</div><div class="kpi-value positive">${moneyHtml(totalNet)}</div><div class="kpi-foot">الهامش العام: ${overallMargin}%</div></div>
        <div class="kpi-card"><div class="kpi-label">إجمالي قيمة المخزون</div><div class="kpi-value">${moneyHtml(stockVal)}</div><div class="kpi-foot">منها ${moneyHtml(deadVal)} راكد مجمّد</div></div>
      </div>
      <div class="panel">
        <div class="panel-header"><h3>تفصيل الربحية حسب القناة والفترة</h3></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>القناة</th><th>البيان</th><th>المبيعات</th><th>إجمالي التكاليف</th><th>صافي الربح</th><th>الهامش</th></tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAll() {
    renderBranding();
    renderDashboard();
    renderSalesTable();
    renderInventoryTable();
    renderReports();
  }

  function switchView(viewName) {
    const titles = {
      dashboard: "لوحة الربحية والمخزون",
      sales: "المبيعات والمصروفات",
      inventory: "رادار المخزون والراكد",
      reports: "التقارير والتصدير"
    };
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
    document.getElementById("pageTitle").textContent = titles[viewName] || titles.dashboard;
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("open");
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  }

  function openSaleModal(rec) {
    document.getElementById("saleModalTitle").textContent = rec ? `تعديل الحركة ${rec.id}` : "إضافة حركة مبيعات ومصروفات";
    document.getElementById("slId").value = rec ? rec.id : "";
    document.getElementById("slChannel").value = rec ? rec.channel : "متجر سلة";
    document.getElementById("slDate").value = rec ? rec.date : todayOffset(0);
    document.getElementById("slLabel").value = rec ? rec.label : "";
    document.getElementById("slRevenue").value = rec ? rec.revenue : "";
    document.getElementById("slCogs").value = rec ? rec.cogs : "0";
    document.getElementById("slAds").value = rec ? rec.ads : "0";
    document.getElementById("slShipping").value = rec ? rec.shippingReturns : "0";
    document.getElementById("slFees").value = rec ? rec.paymentFees : "0";
    document.getElementById("slOps").value = rec ? rec.opsOverhead : "0";
    document.getElementById("slOrders").value = rec ? rec.orders : "0";
    document.getElementById("slReturns").value = rec ? rec.returns : "0";
    openModal("saleModal");
  }

  function openSkuModal(item) {
    document.getElementById("skuModalTitle").textContent = item ? `تعديل الصنف ${item.id}` : "إضافة صنف للمخزون";
    document.getElementById("skId").value = item ? item.id : "";
    document.getElementById("skName").value = item ? item.name : "";
    document.getElementById("skChannel").value = item ? item.channel : "متجر سلة";
    document.getElementById("skQty").value = item ? item.qty : "";
    document.getElementById("skUnitCost").value = item ? item.unitCost : "0";
    document.getElementById("skDaily").value = item ? item.dailyRate : "1";
    document.getElementById("skReorder").value = item ? item.reorderPoint : "15";
    document.getElementById("skLastDays").value = item ? item.daysSinceLastSale : "0";
    openModal("skuModal");
  }

  function exportSalesXlsx() {
    if (typeof window.exportToXlsx !== "function") return;
    window.exportToXlsx({
      filename: "sales-expenses-report.xlsx",
      sheetName: "المبيعات والمصروفات",
      headers: ["المعرّف", "القناة", "البيان", "التاريخ", "المبيعات", "تكلفة البضاعة", "الإعلانات", "الشحن والمرتجعات", "رسوم الدفع", "التشغيل", "إجمالي التكاليف", "صافي الربح", "الهامش %", "الطلبات", "المرتجعات"],
      rows: state.sales.map((rec) => {
        const c = calcSale(rec);
        return [rec.id, rec.channel, rec.label, rec.date, c.rev, c.cogs, c.ads, c.shipping, c.fees, c.ops, c.totalExpenses, c.netProfit, Number(c.margin.toFixed(1)), c.orders, c.returns];
      })
    });
    showToast("تم تصدير ملف المبيعات والمصروفات بصيغة Excel (.xlsx)");
  }

  function exportStockXlsx() {
    if (typeof window.exportToXlsx !== "function") return;
    window.exportToXlsx({
      filename: "inventory-radar-report.xlsx",
      sheetName: "جرد المخزون",
      headers: ["الرمز", "الصنف", "القناة الأنشط", "الكمية المتوفرة", "تكلفة الوحدة", "البيع اليومي", "أيام التغطية", "آخر بيع (أيام)", "قيمة المخزون", "الحالة"],
      rows: state.inventory.map((it) => {
        const c = calcSku(it);
        return [it.id, it.name, it.channel, c.qty, c.unitCost, c.dailyRate, c.daysCover >= 999 ? "غير محدد" : c.daysCover, c.daysSinceLastSale, c.stockValue, c.status];
      })
    });
    showToast("تم تصدير جرد المخزون بصيغة Excel (.xlsx)");
  }

  // Event bindings
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("sidebarOverlay").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd) bd.classList.remove("open");
    });
  });

  document.getElementById("jumpInventoryBtn").addEventListener("click", () => switchView("inventory"));
  document.getElementById("newSaleBtn").addEventListener("click", () => openSaleModal(null));
  document.getElementById("addSaleInlineBtn").addEventListener("click", () => openSaleModal(null));
  document.getElementById("addSkuBtn").addEventListener("click", () => openSkuModal(null));
  document.getElementById("exportExcelBtn").addEventListener("click", exportSalesXlsx);
  document.getElementById("exportSalesXlsxBtn").addEventListener("click", exportSalesXlsx);
  document.getElementById("exportStockXlsxBtn").addEventListener("click", exportStockXlsx);
  document.getElementById("printReportBtn").addEventListener("click", () => window.print());

  document.getElementById("openBrandingBtn").addEventListener("click", () => {
    const b = state.branding || DEFAULT_BRANDING;
    document.getElementById("brName").value = b.name === DEFAULT_BRANDING.name ? "" : b.name;
    document.getElementById("brCr").value = b.cr || "";
    document.getElementById("brVat").value = b.vat || "";
    document.getElementById("brPhone").value = b.phone || "";
    document.getElementById("brLogoFile").value = "";
    openModal("brandingModal");
  });

  document.getElementById("brandingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fileInput = document.getElementById("brLogoFile");
    const save = (logoDataUrl) => {
      state.branding = {
        name: document.getElementById("brName").value.trim() || DEFAULT_BRANDING.name,
        cr: document.getElementById("brCr").value.trim() || DEFAULT_BRANDING.cr,
        vat: document.getElementById("brVat").value.trim(),
        phone: document.getElementById("brPhone").value.trim() || DEFAULT_BRANDING.phone,
        logoDataUrl: logoDataUrl !== undefined ? logoDataUrl : (state.branding.logoDataUrl || "")
      };
      saveState();
      renderBranding();
      closeModal("brandingModal");
      showToast("تم حفظ هوية المتجر / المنشأة في العرض والتقارير.");
    };
    if (fileInput.files && fileInput.files[0]) {
      const reader = new FileReader();
      reader.onload = () => save(String(reader.result || ""));
      reader.readAsDataURL(fileInput.files[0]);
    } else {
      save(undefined);
    }
  });

  document.getElementById("saleForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("slId").value.trim();
    const payload = {
      id: id || nextId("SL", state.sales, 100),
      channel: document.getElementById("slChannel").value,
      date: document.getElementById("slDate").value || todayOffset(0),
      label: document.getElementById("slLabel").value.trim(),
      revenue: toNum(document.getElementById("slRevenue").value),
      cogs: toNum(document.getElementById("slCogs").value),
      ads: toNum(document.getElementById("slAds").value),
      shippingReturns: toNum(document.getElementById("slShipping").value),
      paymentFees: toNum(document.getElementById("slFees").value),
      opsOverhead: toNum(document.getElementById("slOps").value),
      orders: Math.round(toNum(document.getElementById("slOrders").value)),
      returns: Math.round(toNum(document.getElementById("slReturns").value))
    };
    if (id) {
      const idx = state.sales.findIndex((r) => r.id === id);
      if (idx >= 0) state.sales[idx] = payload;
    } else {
      state.sales.unshift(payload);
    }
    saveState();
    renderAll();
    closeModal("saleModal");
    showToast(id ? "تم تحديث الحركة بنجاح." : "تمت إضافة حركة المبيعات والمصروفات.");
  });

  document.getElementById("skuForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("skId").value.trim();
    const payload = {
      id: id || nextId("SKU", state.inventory, 200),
      name: document.getElementById("skName").value.trim(),
      channel: document.getElementById("skChannel").value,
      qty: Math.round(toNum(document.getElementById("skQty").value)),
      unitCost: toNum(document.getElementById("skUnitCost").value),
      dailyRate: toNum(document.getElementById("skDaily").value),
      reorderPoint: Math.round(toNum(document.getElementById("skReorder").value)),
      daysSinceLastSale: Math.round(toNum(document.getElementById("skLastDays").value))
    };
    if (id) {
      const idx = state.inventory.findIndex((r) => r.id === id);
      if (idx >= 0) state.inventory[idx] = payload;
    } else {
      state.inventory.unshift(payload);
    }
    saveState();
    renderAll();
    closeModal("skuModal");
    showToast(id ? "تم تحديث بيانات الصنف." : "تمت إضافة الصنف للمخزون.");
  });

  document.getElementById("channelFilters").addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-btn");
    if (!btn) return;
    channelFilter = btn.dataset.channel;
    document.querySelectorAll("#channelFilters .pill-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderSalesTable();
  });
  document.getElementById("salesSearch").addEventListener("input", (e) => {
    salesQuery = e.target.value || "";
    renderSalesTable();
  });

  document.getElementById("stockFilters").addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-btn");
    if (!btn) return;
    stockFilter = btn.dataset.stock;
    document.querySelectorAll("#stockFilters .pill-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderInventoryTable();
  });
  document.getElementById("stockSearch").addEventListener("input", (e) => {
    stockQuery = e.target.value || "";
    renderInventoryTable();
  });

  document.addEventListener("click", (e) => {
    const restockBtn = e.target.closest("[data-restock]");
    if (restockBtn) {
      const item = state.inventory.find((x) => x.id === restockBtn.dataset.restock);
      if (item) {
        item.qty = Number(item.qty || 0) + 20;
        saveState();
        renderAll();
        showToast(`تم توريد +20 وحدة للصنف ${item.id}.`);
      }
      return;
    }
    const editSaleBtn = e.target.closest("[data-edit-sale]");
    if (editSaleBtn) {
      const rec = state.sales.find((x) => x.id === editSaleBtn.dataset.editSale);
      if (rec) openSaleModal(rec);
      return;
    }
    const delSaleBtn = e.target.closest("[data-del-sale]");
    if (delSaleBtn) {
      state.sales = state.sales.filter((x) => x.id !== delSaleBtn.dataset.delSale);
      saveState();
      renderAll();
      showToast("تم حذف الحركة.");
      return;
    }
    const editSkuBtn = e.target.closest("[data-edit-sku]");
    if (editSkuBtn) {
      const item = state.inventory.find((x) => x.id === editSkuBtn.dataset.editSku);
      if (item) openSkuModal(item);
      return;
    }
    const delSkuBtn = e.target.closest("[data-del-sku]");
    if (delSkuBtn) {
      state.inventory = state.inventory.filter((x) => x.id !== delSkuBtn.dataset.delSku);
      saveState();
      renderAll();
      showToast("تم حذف الصنف من المخزون.");
    }
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = getSeedData();
    saveState();
    renderAll();
    showToast("تمت إعادة ضبط البيانات التجريبية.");
  });

  renderAll();
})();
