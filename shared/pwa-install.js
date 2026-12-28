(function () {
  "use strict";

  let deferredPrompt = null;
  let installBtn = null;

  function isStandalone() {
    return (
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true
    );
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    const okProto = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!okProto) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {});
    });
  }

  function showInstallHelp() {
    const existing = document.getElementById("pwaHelpOverlay");
    if (existing) {
      existing.remove();
    }

    const overlay = document.createElement("div");
    overlay.id = "pwaHelpOverlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "تثبيت التطبيق على جهازك");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:1200;background:rgba(18,24,32,0.52);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:'IBM Plex Sans Arabic',system-ui,sans-serif;";

    const box = document.createElement("div");
    box.style.cssText =
      "width:100%;max-width:390px;background:#FFFFFF;border:1px solid #E2DDD3;border-radius:14px;padding:20px;box-shadow:0 18px 40px rgba(18,24,32,0.2);color:#121820;";

    const title = document.createElement("h3");
    title.textContent = "تثبيت التطبيق على جهازك";
    title.style.cssText = "margin:0 0 8px;font-size:1.02rem;font-weight:700;color:#121820;";

    const sub = document.createElement("p");
    sub.textContent = "يعمل كأيقونة مستقلة على سطح المكتب أو الجوال دون إنترنت ودون تحذيرات تثبيت:";
    sub.style.cssText = "margin:0 0 12px;font-size:0.86rem;line-height:1.6;color:#3B4450;";

    const list = document.createElement("div");
    list.style.cssText =
      "background:#F7F6F2;border:1px solid #E2DDD3;border-radius:10px;padding:12px 14px;font-size:0.84rem;line-height:1.75;color:#121820;display:grid;gap:6px;margin-bottom:14px;";

    const row1 = document.createElement("div");
    row1.innerHTML = "<strong>كمبيوتر / أندرويد (Chrome / Edge):</strong> اضغط أيقونة التثبيت في شريط العنوان أعلى المتصفح.";
    const row2 = document.createElement("div");
    row2.innerHTML = "<strong>آيفون (Safari):</strong> اضغط زر المشاركة ثم اختر «إضافة إلى الشاشة الرئيسية».";
    list.appendChild(row1);
    list.appendChild(row2);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "فهمت";
    closeBtn.style.cssText =
      "width:100%;border:none;border-radius:8px;padding:10px 14px;background:#0F4C3A;color:#FFFFFF;font-family:inherit;font-size:0.88rem;font-weight:700;cursor:pointer;";
    closeBtn.addEventListener("click", function () {
      overlay.remove();
    });

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) overlay.remove();
    });

    box.appendChild(title);
    box.appendChild(sub);
    box.appendChild(list);
    box.appendChild(closeBtn);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  function injectSidebarInstallButton() {
    if (isStandalone()) return;
    const footer = document.querySelector(".sidebar-footer");
    if (!footer || document.getElementById("pwaInstallBtn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "side-link";
    btn.id = "pwaInstallBtn";
    btn.style.cssText = "display:flex;align-items:center;justify-content:center;gap:6px;font-weight:700;";
    btn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">' +
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
      '<polyline points="7 10 12 15 17 10"/>' +
      '<line x1="12" y1="15" x2="12" y2="3"/></svg>' +
      '<span>تثبيت كتطبيق على جهازك</span>';

    btn.addEventListener("click", async function () {
      if (deferredPrompt) {
        try {
          deferredPrompt.prompt();
          const choice = await deferredPrompt.userChoice;
          deferredPrompt = null;
          if (choice && choice.outcome === "accepted") {
            btn.style.display = "none";
          }
        } catch (_) {
          deferredPrompt = null;
          showInstallHelp();
        }
        return;
      }
      showInstallHelp();
    });

    const resetBtn = document.getElementById("resetDemoBtn");
    if (resetBtn && resetBtn.parentNode === footer) {
      footer.insertBefore(btn, resetBtn);
    } else {
      footer.appendChild(btn);
    }
    installBtn = btn;
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    injectSidebarInstallButton();
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    if (installBtn) installBtn.style.display = "none";
  });

  registerSW();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectSidebarInstallButton);
  } else {
    injectSidebarInstallButton();
  }
})();
