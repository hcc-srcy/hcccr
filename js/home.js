(function () {
  const { surveyCard, memberCard, isSurveyActive, parseList } = window.HCCCR_TEMPLATES;
  const { appUrl, getSurveyHref, refreshIcons, scrollBehavior } = window.HCCCR;
  const reduceMotion = scrollBehavior() === "auto";

  // ---- 進行中的議題調查 ----
  (async function loadSurveys() {
    const list = document.querySelector("[data-home-surveys]");
    if (!list) return;
    try {
      const forms = (await window.HCCCR_DATA.getForms()).filter((form) => isSurveyActive(form)).slice(0, 2);
      list.innerHTML = forms.length
        ? forms.map((form) => surveyCard(form, { href: getSurveyHref(form) })).join("")
        : `<p class="empty-state">目前沒有開放中的調查，<a href="${appUrl("/contact")}">告訴我們你在意的議題</a>。</p>`;
      refreshIcons();
    } catch (error) {
      if (!list.querySelector("article")) list.innerHTML = '<p class="empty-state">目前無法載入調查，請稍後再試。</p>';
      console.error(error);
    }
  })();

  // ---- 即時成果 ----
  function animateCount(node, target) {
    if (reduceMotion || !target) {
      node.textContent = target.toLocaleString("zh-Hant-TW");
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / 900);
      node.textContent = Math.round(target * (1 - (1 - progress) ** 3)).toLocaleString("zh-Hant-TW");
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  (async function loadStats() {
    const grid = document.querySelector("[data-stats-grid]");
    if (!grid) return;
    try {
      const [stats, stored] = await Promise.all([window.HCCCR_DATA.getPublicImpactStats(), window.HCCCR_DATA.getSiteContent()]);
      const values = { ...stats, proposals: parseList(window.HCCCR_CONTENT_RESOLVE(stored)["proposals.items_json"]).length };
      grid.querySelectorAll("[data-stat]").forEach((node) => animateCount(node, Number(values[node.dataset.stat] || 0)));
    } catch (error) {
      console.warn("Unable to load impact stats", error);
    }
  })();

  // ---- 團隊預覽 ----
  (async function loadTeamPreview() {
    const section = document.querySelector("[data-team-preview]");
    const grid = document.querySelector("[data-team-preview-grid]");
    if (!section || !grid) return;
    try {
      const members = parseList((await window.HCCCR_DATA.getSiteContent())["team.members_json"]);
      if (!members.length) return;
      grid.innerHTML = members.slice(0, 3).map((member) => memberCard(member, { href: appUrl(`/team-member.html?id=${encodeURIComponent(member.id)}`) })).join("");
      section.hidden = false;
      refreshIcons();
    } catch (error) {
      console.warn("Unable to load team preview", error);
    }
  })();

  // ---- 捲動顯示動畫 ----
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if (revealNodes.length && !reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -60px 0px" });
    revealNodes.forEach((node) => observer.observe(node));
    document.documentElement.classList.add("reveal-ready");
  }

  // ---- 回到頂端 ----
  const backToTop = document.querySelector("[data-back-to-top]");
  if (backToTop) {
    const toggleVisibility = () => { backToTop.hidden = window.scrollY < 640; };
    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      document.querySelector("#main").focus({ preventScroll: true });
    });
  }
})();
