(function () {
  const { escapeHtml, formatDate } = window.HCCCR_TEMPLATES;
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]';

  function formatDuration(seconds) {
    const value = Number(seconds || 0);
    const minutes = Math.floor(value / 60);
    const remainder = value % 60;
    return minutes ? `${minutes} 分 ${remainder} 秒` : `${remainder} 秒`;
  }

  function appUrl(path) {
    const config = window.APP_CONFIG || {};
    const basePath = config.basePath || "";
    const match = String(path).match(/^([^?#]*)(.*)$/);
    let pathname = match[1] || "/";
    const suffix = match[2] || "";
    if (!pathname.startsWith("/")) pathname = `/${pathname}`;
    if (config.isGitHubPages) {
      pathname = ({ "/contact": "/contact.html", "/surveys": "/surveys.html", "/terms": "/terms.html" })[pathname] || pathname;
    }
    return `${basePath}${pathname}${suffix}` || "/";
  }

  function getSurveyHref(form) {
    const identifier = encodeURIComponent(form.slug || form.id);
    if (window.APP_CONFIG?.isGitHubPages && form.visibility === "unlisted") {
      return appUrl(`/survey-detail.html?id=${identifier}`);
    }
    return appUrl(`/surveys/${identifier}/`);
  }

  function scrollBehavior() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  }

  function refreshIcons() {
    window.lucide?.createIcons({ attrs: { "stroke-width": 2.2, "aria-hidden": "true" } });
  }

  // 即時區域必須先存在於頁面，螢幕閱讀器才會報讀之後加入的訊息。
  const toastRegion = document.createElement("div");
  toastRegion.className = "toast-region no-print";
  toastRegion.setAttribute("role", "status");
  toastRegion.setAttribute("aria-live", "polite");
  document.body.appendChild(toastRegion);

  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    toastRegion.appendChild(toast);
    window.setTimeout(() => toast.remove(), Math.max(6000, message.length * 250));
  }

  function trapFocus(event, container) {
    if (event.key !== "Tab") return;
    const nodes = [...container.querySelectorAll(FOCUSABLE)].filter((node) => node.getClientRects().length);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  // 對話框共用行為：焦點停留在框內、Escape 關閉、關閉後回到原本的按鈕。
  function createDialog(scrim, fallbackFocus) {
    let opener = null;
    const close = () => {
      if (scrim.hidden) return;
      scrim.hidden = true;
      (opener?.isConnected ? opener : fallbackFocus)?.focus();
      opener = null;
    };
    scrim.addEventListener("click", (event) => { if (event.target === scrim) close(); });
    scrim.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        close();
      } else trapFocus(event, scrim);
    });
    return {
      open(focusTarget) {
        opener = document.activeElement;
        scrim.hidden = false;
        focusTarget?.focus();
      },
      close,
    };
  }

  // 分頁籤共用行為：方向鍵、Home、End 切換，並同步 aria-selected 與 tabindex。
  function bindTabs(tablist, onSelect) {
    const tabs = () => [...tablist.querySelectorAll('[role="tab"]')];
    const select = (tab, focus = false) => {
      tabs().forEach((item) => {
        item.setAttribute("aria-selected", String(item === tab));
        item.tabIndex = item === tab ? 0 : -1;
      });
      if (focus) tab.focus();
      onSelect(tab);
    };
    tablist.addEventListener("click", (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) select(tab);
    });
    tablist.addEventListener("keydown", (event) => {
      const items = tabs();
      const index = items.indexOf(event.target);
      const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: items.length - 1 }[event.key];
      if (index === -1 || next === undefined) return;
      event.preventDefault();
      select(items[(next + items.length) % items.length], true);
    });
  }

  function initNavigation() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const menu = document.querySelector("[data-mobile-menu]");
    const header = document.querySelector(".site-header");
    const applyHeaderState = () => header?.classList.toggle("is-scrolled", window.scrollY > 12);
    applyHeaderState();
    window.addEventListener("scroll", applyHeaderState, { passive: true });

    if (!toggle || !menu) return;
    const label = toggle.querySelector("[data-menu-label]");
    const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
      document.body.classList.toggle("menu-open", open);
      label.textContent = open ? "關閉" : "選單";
    };
    toggle.addEventListener("click", () => setOpen(!isOpen()));
    menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
    document.addEventListener("click", (event) => {
      if (isOpen() && !menu.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
    });
    header.addEventListener("keydown", (event) => { if (isOpen()) trapFocus(event, header); });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 961px)").addEventListener("change", (event) => { if (event.matches) setOpen(false); });
  }

  function initDemoNotice() {
    document.querySelectorAll("[data-demo-only]").forEach((target) => {
      target.hidden = window.HCCCR_DATA?.mode !== "demo";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initDemoNotice();
    refreshIcons();
  });

  window.HCCCR = { formatDate, formatDuration, escapeHtml, appUrl, getSurveyHref, scrollBehavior, refreshIcons, showToast, createDialog, bindTabs, initDemoNotice };
})();
