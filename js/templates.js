// 前台卡片的唯一版型來源：瀏覽器與 scripts/build-github-pages.js 共用，
// 因此預先產生的 HTML 與 JavaScript 執行後的畫面一致。
(function () {
  const PROPOSAL_STEPS = ["已提出", "委員會討論", "縣府回應", "已採納/未採納"];
  const CATEGORY_ICONS = [
    [/健康|營養|午餐|醫療/, "apple"],
    [/學習|教學|考試|課/, "book-open"],
    [/校園|學校|權益/, "school"],
    [/交通|安全/, "traffic-cone"],
    [/參與|表意/, "megaphone"],
  ];

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function formatDate(value, includeTime = false) {
    if (!value) return "未設定";
    return new Intl.DateTimeFormat("zh-TW", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "long",
      day: "numeric",
      ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    }).format(new Date(value));
  }

  function categoryIcon(category) {
    return CATEGORY_ICONS.find(([pattern]) => pattern.test(String(category || "")))?.[1] || "message-circle-question";
  }

  function isSurveyActive(form, now = Date.now()) {
    return form.is_open === true
      && (!form.start_date || new Date(form.start_date).getTime() <= now)
      && (!form.end_date || new Date(form.end_date).getTime() >= now);
  }

  function surveyCard(form, { href, headingLevel = 3 } = {}) {
    const active = isSurveyActive(form);
    const title = escapeHtml(form.title);
    const tags = [
      `<span class="tag tag--accent">${escapeHtml(form.category || "兒少議題")}</span>`,
      active ? "" : '<span class="tag">未開放</span>',
      form.visibility === "public_password" ? '<span class="tag tag--warning"><i data-lucide="lock-keyhole"></i> 需活動密碼</span>' : "",
      form.is_edited ? '<span class="tag">已編輯</span>' : "",
    ].join("");
    const facts = [
      `<span><i data-lucide="clock-3"></i> 約 ${Number(form.estimated_minutes) || 3} 分鐘</span>`,
      form.end_date ? `<span><i data-lucide="calendar-days"></i> ${formatDate(form.end_date)}截止</span>` : "",
      form.is_edited && form.updated_at ? `<span><i data-lucide="pencil-line"></i> ${formatDate(form.updated_at)}修訂</span>` : "",
    ].join("");
    return `
      <article class="survey-card ${active ? "" : "survey-card--closed"}">
        <span class="survey-card__icon" aria-hidden="true"><i data-lucide="${categoryIcon(form.category)}"></i></span>
        <div class="survey-card__meta">${tags}</div>
        <h${headingLevel}>${title}</h${headingLevel}>
        <p>${escapeHtml(form.description)}</p>
        <div class="survey-card__facts">${facts}</div>
        ${active ? `<a class="button button--accent survey-card__action" href="${escapeHtml(href)}">開始填答<span class="sr-only">：${title}</span> <i data-lucide="arrow-right"></i></a>` : ""}
      </article>`;
  }

  function memberCard(member, { href } = {}) {
    const focus = String(member.focus || "").split(/[,，、]/)[0].trim();
    return `
      <a class="team-card" href="${escapeHtml(href)}">
        <span class="team-card__avatar">${member.photo_url ? `<img src="${escapeHtml(member.photo_url)}" alt="" loading="lazy">` : '<i data-lucide="user-round"></i>'}</span>
        <h3>${escapeHtml(member.name)}</h3>
        ${member.role ? `<p class="team-card__role">${escapeHtml(member.role)}</p>` : ""}
        ${focus ? `<span class="tag tag--accent">${escapeHtml(focus)}</span>` : ""}
        ${member.bio ? `<p>${escapeHtml(member.bio)}</p>` : ""}
        <span class="team-card__more" aria-hidden="true"><i data-lucide="arrow-right"></i></span>
      </a>`;
  }

  function proposalCard(proposal) {
    const active = Math.max(0, PROPOSAL_STEPS.indexOf(proposal.status));
    const steps = PROPOSAL_STEPS.map((step, index) => {
      const entry = (proposal.timeline || []).find((item) => item.step === step) || {};
      const reached = index <= active;
      const label = step.replace("/", "／");
      return `<li class="${reached ? "is-reached" : ""}"${index === active ? ' aria-current="step"' : ""}><span class="proposal-timeline__dot" aria-hidden="true">${reached ? '<i data-lucide="check"></i>' : ""}</span><div><strong>${label}</strong>${reached ? "" : '<span class="sr-only">（尚未進行）</span>'}${entry.date ? `<span class="proposal-timeline__date">${escapeHtml(entry.date)}</span>` : ""}${entry.note ? `<p>${escapeHtml(entry.note)}</p>` : ""}</div></li>`;
    }).join("");
    return `
      <article class="proposal-card">
        <div class="proposal-card__top"><span class="tag tag--accent">${escapeHtml(proposal.category || "兒少議題")}</span>${proposal.updated_at ? `<span class="proposal-card__updated">${escapeHtml(proposal.updated_at)}更新</span>` : ""}</div>
        <h2>${escapeHtml(proposal.title)}</h2>
        <p>${escapeHtml(proposal.summary)}</p>
        <ol class="proposal-timeline">${steps}</ol>
      </article>`;
  }

  function parseList(raw) {
    try {
      const parsed = JSON.parse(raw || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  window.HCCCR_TEMPLATES = { escapeHtml, formatDate, isSurveyActive, surveyCard, memberCard, proposalCard, parseList };
})();
