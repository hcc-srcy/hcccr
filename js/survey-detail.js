(async function () {
  const root = document.querySelector("[data-survey-root]");
  if (!root) return;

  const searchParams = new URLSearchParams(window.location.search);
  const appPathname = window.location.pathname.slice(window.APP_CONFIG.basePath.length) || "/";
  const pathParts = appPathname.split("/").filter(Boolean);
  const pathIdentifier = pathParts[0] === "surveys" && pathParts[1] ? decodeURIComponent(pathParts[1]) : "";
  const identifier = searchParams.get("id") || pathIdentifier;
  const adminPrint = searchParams.get("adminPrint") === "1";
  let form;
  let startedAt = null;
  let unlocked = false;
  let passwordVerified = false;
  let accessPassword = "";

  function setMeta(selector, content) {
    const element = document.head.querySelector(selector);
    if (element) element.setAttribute("content", content);
  }

  function surveyPublicUrl(target = form) {
    const siteUrl = String(window.APP_CONFIG.siteUrl || window.location.origin).replace(/\/+$/, "");
    const surveyIdentifier = encodeURIComponent(target?.slug || target?.id || identifier);
    if (window.APP_CONFIG.isGitHubPages && target?.visibility === "unlisted") {
      return `${siteUrl}/survey-detail.html?id=${surveyIdentifier}`;
    }
    return `${siteUrl}/surveys/${surveyIdentifier}/`;
  }

  function updateSurveySeo({ indexable = false } = {}) {
    if (!form) return;
    const siteUrl = String(window.APP_CONFIG.siteUrl || window.location.origin).replace(/\/+$/, "");
    const url = surveyPublicUrl();
    const title = `${form.title}｜新竹縣兒少諮詢代表`;
    const description = String(form.description || "參與新竹縣兒少議題調查，讓真實經驗進入公共決策。")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
    const socialImage = `${siteUrl}/assets/social-preview.jpg`;
    const canonical = document.head.querySelector('link[rel="canonical"]');

    document.title = title;
    if (canonical) canonical.href = url;
    setMeta('meta[name="description"]', description);
    setMeta('meta[name="robots"]', indexable ? "index,follow,max-image-preview:large" : "noindex,follow");
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', url);
    setMeta('meta[property="og:image"]', socialImage);
    setMeta('meta[property="og:image:alt"]', `${form.title}議題調查`);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    setMeta('meta[name="twitter:image"]', socialImage);
    setMeta('meta[name="twitter:image:alt"]', `${form.title}議題調查`);

    const structuredData = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${url}#webpage`,
          url,
          name: title,
          description,
          isPartOf: { "@id": `${siteUrl}/#website` },
          about: { "@id": `${siteUrl}/#organization` },
          datePublished: form.created_at || undefined,
          dateModified: form.updated_at || undefined,
          inLanguage: "zh-Hant-TW",
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "首頁", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "議題調查", item: `${siteUrl}/surveys.html` },
            { "@type": "ListItem", position: 3, name: form.title, item: url },
          ],
        },
      ],
    };
    const structured = document.head.querySelector("[data-seo-structured]");
    if (structured) structured.textContent = JSON.stringify(structuredData).replaceAll("<", "\\u003c");
  }

  function branchRule(field, answer) {
    const rule = field.branching?.[answer];
    return rule && ["jump", "screenout", "submit"].includes(rule.action) ? rule : { action: "next" };
  }

  function hasBranching(field) {
    return field.type === "radio" && Object.keys(field.branching || {}).length > 0;
  }

  function isSection(field) {
    return field.type === "section";
  }

  function fieldMarkup(field, index) {
    const nodeId = window.HCCCR.escapeHtml(field.id);
    if (isSection(field)) {
      const sectionNumber = form.fields.slice(0, index + 1).filter(isSection).length;
      const description = field.description ? `<p>${window.HCCCR.escapeHtml(field.description)}</p>` : "";
      return `<section class="survey-section-heading" data-form-node="${nodeId}" data-survey-section="${nodeId}"><span>第 ${sectionNumber} 部分</span><h2>${window.HCCCR.escapeHtml(field.label)}</h2>${description}</section>`;
    }
    const questionNumber = form.fields.slice(0, index + 1).filter((candidate) => !isSection(candidate)).length;
    const label = `${window.HCCCR.escapeHtml(field.label)}${field.required ? '<span class="required-mark">*<span class="sr-only">（必填）</span></span>' : ""}`;
    const description = field.description ? `<p class="question-description" id="description-${nodeId}">${window.HCCCR.escapeHtml(field.description)}</p>` : "";
    const error = `<p class="field-message" id="error-${nodeId}" data-field-error></p>`;
    const describedBy = `aria-describedby="${field.description ? `description-${nodeId} ` : ""}error-${nodeId}"`;
    const common = `name="${window.HCCCR.escapeHtml(field.id)}" data-field-id="${window.HCCCR.escapeHtml(field.id)}"`;

    if (field.type === "radio" || field.type === "checkbox") {
      return `<fieldset class="question-card" data-form-node="${nodeId}" data-question="${nodeId}" ${field.type === "radio" ? `role="radiogroup" aria-required="${Boolean(field.required)}" ` : ""}${describedBy}><legend>${questionNumber}. ${label}</legend>${description}<div class="options-list">${(field.options || []).map((option) => `<label class="option-row"><input type="${field.type}" ${common} value="${window.HCCCR.escapeHtml(option)}"><span>${window.HCCCR.escapeHtml(option)}</span></label>`).join("")}</div>${error}</fieldset>`;
    }

    const inputType = field.type === "date" ? "date" : "text";
    const control = field.type === "textarea"
      ? `<textarea id="field-${nodeId}" class="textarea-input" ${common} placeholder="${window.HCCCR.escapeHtml(field.placeholder || "")}" ${describedBy} aria-required="${Boolean(field.required)}"></textarea>`
      : `<input id="field-${nodeId}" class="${field.type === "date" ? "date-input" : "text-input"}" type="${inputType}" ${common} placeholder="${window.HCCCR.escapeHtml(field.placeholder || "")}" ${describedBy} aria-required="${Boolean(field.required)}">`;
    return `<div class="question-card" data-form-node="${nodeId}" data-question="${nodeId}"><label class="question-label" for="field-${nodeId}">${questionNumber}. ${label}</label>${description}${control}${error}</div>`;
  }

  function render() {
    const needsPassword = form.visibility === "public_password" && !passwordVerified;
    const responseMarkup = adminPrint ? `
      <div class="questions-shell" data-admin-print-preview>
        <div class="questions-list">${form.fields.map(fieldMarkup).join("")}</div>
      </div>` : needsPassword ? "" : `
      <section class="consent-card" data-consent-card>
        <div class="gate-heading"><span class="icon-bubble"><i data-lucide="shield-check"></i></span><h2>個資蒐集告知</h2></div>
        <div class="gate-body"><ul class="consent-summary"><li><i data-lucide="target"></i><span>由新竹縣兒少諮詢代表辦理，用於兒少權益議題研究、統計與政策倡議。</span></li><li><i data-lucide="chart-pie"></i><span>公開成果只呈現去識別化統計，不公開個別回答。</span></li><li><i data-lucide="user-round-x"></i><span>請勿填寫姓名、班級、電話等可識別身分的資訊。</span></li><li><i data-lucide="timer"></i><span>我們會記錄開始、送出時間及作答費時。</span></li></ul><label class="check-row"><input type="checkbox" data-consent-checkbox id="consent-checkbox"><span>我已閱讀並同意上述事項與<a href="${window.HCCCR.appUrl("/terms")}" target="_blank" rel="noopener">隱私權與服務條款<span class="sr-only">（另開新視窗）</span></a></span></label></div>
      </section>
      <form data-response-form novalidate>
        <div class="questions-shell is-locked" data-questions-shell>
          <div class="locked-overlay" data-locked-overlay><a href="#consent-checkbox"><i data-lucide="lock-keyhole"></i> 同意後開始作答</a></div>
          <div class="questions-list" data-questions-list inert>${form.fields.map(fieldMarkup).join("")}</div>
        </div>
        <div data-branch-terminal role="status" hidden></div>
        <div class="progress-line no-print" role="progressbar" aria-label="作答進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-progressbar><span data-progress></span></div>
        <div class="form-footer no-print"><p><span class="required-mark">*</span> 為必填問題</p><button class="button button--accent" type="submit" disabled data-submit>送出回答 <i data-lucide="send"></i></button></div>
      </form>`;
    root.innerHTML = `
      <header class="survey-header-card">
        <div class="meta-row"><span class="tag tag--accent">${window.HCCCR.escapeHtml(form.category)}</span>${form.is_edited ? '<span class="tag">已編輯</span>' : ""}${needsPassword ? '<span class="tag tag--warning"><i data-lucide="lock-keyhole"></i> 需活動密碼</span>' : ""}</div>
        <h1>${window.HCCCR.escapeHtml(form.title)}</h1><p>${window.HCCCR.escapeHtml(form.description)}</p>
        <div class="survey-meta"><span><i data-lucide="clock-3"></i> 約 ${form.estimated_minutes || 3} 分鐘</span>${form.end_date ? `<span><i data-lucide="calendar-days"></i> ${window.HCCCR.formatDate(form.end_date)}截止</span>` : ""}${form.is_edited ? `<span><i data-lucide="pencil-line"></i> ${window.HCCCR.formatDate(form.updated_at)}修訂</span>` : ""}</div>
      </header>
      <div class="notice notice--demo survey-demo-notice no-print" data-demo-only hidden><i data-lucide="flask-conical"></i><p><strong>示範模式</strong>｜回答只暫存在這個瀏覽器分頁。</p></div>
      ${needsPassword ? `<section class="password-card" data-password-gate><div class="gate-heading"><span class="icon-bubble icon-bubble--yellow"><i data-lucide="key-round"></i></span><div><h2>輸入活動密碼</h2><p>限受邀參與者填寫</p></div></div><form class="gate-body" data-password-form><label for="access-password">活動密碼</label><input id="access-password" name="password" type="password" autocomplete="one-time-code" aria-describedby="password-error" required><p class="field-message" id="password-error" role="alert" data-password-error></p><div class="gate-actions"><button class="button" type="submit">開始 <i data-lucide="arrow-right"></i></button></div></form></section>` : ""}
      ${responseMarkup}
      <p class="survey-footnote">本問卷由新竹縣兒少諮詢代表發布 · <a href="${window.HCCCR.appUrl("/terms")}">隱私權政策</a></p>`;

    if (!adminPrint) bindEvents();
    window.HCCCR.refreshIcons();
    window.HCCCR.initDemoNotice();
  }

  function unlockQuestions() {
    if (unlocked) return;
    unlocked = true;
    startedAt = new Date().toISOString();
    const shell = root.querySelector("[data-questions-shell]");
    shell.classList.remove("is-locked");
    root.querySelector("[data-locked-overlay]").hidden = true;
    root.querySelector("[data-questions-list]").inert = false;
    applyBranching();
  }

  function lockQuestions() {
    unlocked = false;
    startedAt = null;
    const shell = root.querySelector("[data-questions-shell]");
    shell.classList.add("is-locked");
    root.querySelector("[data-locked-overlay]").hidden = false;
    root.querySelector("[data-questions-list]").inert = true;
    root.querySelector("[data-submit]").disabled = true;
    const terminal = root.querySelector("[data-branch-terminal]");
    if (terminal) terminal.hidden = true;
  }

  function getAnswer(field) {
    if (field.type === "checkbox") return [...root.querySelectorAll(`[name="${CSS.escape(field.id)}"]:checked`)].map((input) => input.value);
    if (field.type === "radio") return root.querySelector(`[name="${CSS.escape(field.id)}"]:checked`)?.value || "";
    return root.querySelector(`[name="${CSS.escape(field.id)}"]`)?.value.trim() || "";
  }

  function calculateFlow() {
    const visibleIds = [];
    const visited = new Set();
    let terminal = null;
    let blocked = false;
    let index = 0;

    while (index < form.fields.length && !visited.has(index)) {
      visited.add(index);
      const field = form.fields[index];
      visibleIds.push(field.id);
      if (!hasBranching(field)) {
        index += 1;
        continue;
      }

      const answer = getAnswer(field);
      if (!answer) {
        if (field.required) {
          blocked = true;
          break;
        }
        index += 1;
        continue;
      }
      const rule = branchRule(field, answer);
      if (rule.action === "screenout" || rule.action === "submit") {
        terminal = { action: rule.action, fieldId: field.id };
        break;
      }
      if (rule.action === "jump") {
        const targetIndex = form.fields.findIndex((candidate) => candidate.id === rule.target_field_id);
        if (targetIndex > index) {
          index = targetIndex;
          continue;
        }
      }
      index += 1;
    }
    return { visibleIds, terminal, blocked };
  }

  function clearQuestion(question) {
    question.querySelectorAll("input").forEach((input) => {
      if (["radio", "checkbox"].includes(input.type)) input.checked = false;
      else input.value = "";
    });
    question.querySelectorAll("textarea").forEach((textarea) => { textarea.value = ""; });
    question.classList.remove("has-error");
    question.querySelector("[data-field-error]")?.replaceChildren();
  }

  function renderTerminal(terminal) {
    const container = root.querySelector("[data-branch-terminal]");
    if (!container) return;
    if (!terminal) {
      container.hidden = true;
      container.replaceChildren();
      return;
    }
    const screenout = terminal.action === "screenout";
    container.hidden = false;
    container.innerHTML = `<section class="password-card branch-terminal-card">
      <div class="gate-heading"><span class="icon-bubble"><i data-lucide="${screenout ? "circle-stop" : "send"}"></i></span><div><h2>${screenout ? "本次填答到此結束" : "可以送出目前回答"}</h2><p>${screenout ? "這份回答不會送出，也不會納入統計。" : "後面的題目不用填。"}</p></div></div>
      <div class="gate-actions"><button class="button" type="button" data-branch-end="${terminal.action}">${screenout ? "結束問卷" : "確認並送出"} <i data-lucide="${screenout ? "arrow-right" : "send"}"></i></button></div>
    </section>`;
  }

  function applyBranching({ scrollFrom = "" } = {}) {
    const flow = calculateFlow();
    const visible = new Set(flow.visibleIds);
    form.fields.forEach((field) => {
      const node = root.querySelector(`[data-form-node="${CSS.escape(field.id)}"]`);
      if (!node) return;
      const shouldShow = visible.has(field.id);
      if (!shouldShow && !node.hidden && !isSection(field)) clearQuestion(node);
      node.hidden = !shouldShow;
    });
    renderTerminal(flow.terminal);
    const submit = root.querySelector("[data-submit]");
    if (submit) {
      submit.hidden = Boolean(flow.terminal || flow.blocked);
      submit.disabled = !unlocked || Boolean(flow.terminal || flow.blocked);
    }
    updateProgress();
    window.HCCCR.refreshIcons();

    if (!scrollFrom) return;
    const sourceIndex = flow.visibleIds.indexOf(scrollFrom);
    const target = flow.terminal
      ? root.querySelector("[data-branch-terminal]")
      : root.querySelector(`[data-form-node="${CSS.escape(flow.visibleIds[sourceIndex + 1] || "")}"]`);
    if (target) window.setTimeout(() => target.scrollIntoView({ behavior: window.HCCCR.scrollBehavior(), block: "center" }), 100);
  }

  function validate() {
    let firstInvalid = null;
    const answers = {};
    form.fields.forEach((field) => {
      const question = root.querySelector(`[data-question="${CSS.escape(field.id)}"]`);
      if (!question || question.hidden) return;
      const answer = getAnswer(field);
      answers[field.id] = answer;
      const empty = Array.isArray(answer) ? answer.length === 0 : !answer;
      const message = question.querySelector("[data-field-error]");
      const invalid = field.required && empty;
      question.classList.toggle("has-error", invalid);
      message.textContent = invalid ? "這題需要回答" : "";
      question.querySelectorAll("input, textarea").forEach((control) => {
        if (invalid) control.setAttribute("aria-invalid", "true");
        else control.removeAttribute("aria-invalid");
      });
      if (invalid && !firstInvalid) firstInvalid = question;
    });
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: window.HCCCR.scrollBehavior(), block: "center" });
      firstInvalid.querySelector("input, textarea")?.focus({ preventScroll: true });
      return null;
    }
    return answers;
  }

  function updateProgress() {
    const visibleFields = form.fields.filter((field) => !isSection(field) && !root.querySelector(`[data-question="${CSS.escape(field.id)}"]`)?.hidden);
    const completed = visibleFields.filter((field) => {
      const answer = getAnswer(field);
      return Array.isArray(answer) ? answer.length > 0 : Boolean(answer);
    }).length;
    const percent = visibleFields.length ? Math.round((completed / visibleFields.length) * 100) : 0;
    root.querySelector("[data-progress]").style.width = `${percent}%`;
    root.querySelector("[data-progressbar]").setAttribute("aria-valuenow", String(percent));
  }

  function referenceCode(date, id) {
    const stamp = date.toISOString().slice(0, 10).replaceAll("-", "");
    return `${stamp}-${String(id).replaceAll("-", "").slice(-6).toUpperCase()}`;
  }

  function finishScreenout() {
    root.innerHTML = `<section class="success-panel"><span class="icon-bubble icon-bubble--large"><i data-lucide="check"></i></span><h1 tabindex="-1">本次填答已結束</h1><p>你的回答沒有送出，也不會納入統計。</p><a class="button" href="${window.HCCCR.appUrl("/surveys")}">看看其他調查 <i data-lucide="arrow-right"></i></a></section>`;
    window.HCCCR.refreshIcons();
    window.scrollTo({ top: 0, behavior: window.HCCCR.scrollBehavior() });
    root.querySelector("h1")?.focus({ preventScroll: true });
  }

  async function submitResponse(trigger) {
    if (!unlocked || !startedAt) return;
    const answers = validate();
    if (!answers) return;
    const submittedAt = new Date();
    const originalMarkup = trigger.innerHTML;
    trigger.disabled = true;
    trigger.textContent = "正在送出…";
    try {
      const saved = await window.HCCCR_DATA.saveSubmission({ form_id: form.id, agreed_terms: true, answers, started_at: startedAt, submitted_at: submittedAt.toISOString(), duration_seconds: Math.max(1, Math.round((submittedAt - new Date(startedAt)) / 1000)), access_password: accessPassword });
      root.innerHTML = `<section class="success-panel"><span class="icon-bubble icon-bubble--large"><i data-lucide="check"></i></span><h1 tabindex="-1">謝謝，回答已送出</h1><p>記下識別碼，之後可以用來申請查閱或刪除這份回答。</p><span class="reference-code">${referenceCode(submittedAt, saved.id)}</span><a class="button" href="${window.HCCCR.appUrl("/surveys")}">看看其他調查 <i data-lucide="arrow-right"></i></a></section>`;
      window.HCCCR.refreshIcons();
      window.scrollTo({ top: 0, behavior: window.HCCCR.scrollBehavior() });
    root.querySelector("h1")?.focus({ preventScroll: true });
    } catch (error) {
      trigger.disabled = false;
      trigger.innerHTML = originalMarkup;
      window.HCCCR.showToast("送出失敗，請檢查網路後再試一次。", "error");
      window.HCCCR.refreshIcons();
      console.error(error);
    }
  }

  function bindEvents() {
    const passwordForm = root.querySelector("[data-password-form]");
    if (passwordForm) passwordForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const entered = new FormData(passwordForm).get("password");
      const error = root.querySelector("[data-password-error]");
      const submit = passwordForm.querySelector("button[type=submit]");
      submit.disabled = true;
      try {
        const verifiedForm = await window.HCCCR_DATA.unlockForm(identifier, entered);
        if (!verifiedForm) throw new Error("INVALID_PASSWORD");
        accessPassword = entered;
        passwordVerified = true;
        form = verifiedForm;
        render();
        root.querySelector("[data-consent-card]").scrollIntoView({ behavior: window.HCCCR.scrollBehavior(), block: "center" });
      } catch (verificationError) {
        error.textContent = "活動密碼不正確，請重新輸入。";
        passwordForm.password.setAttribute("aria-invalid", "true");
        passwordForm.password.select();
        submit.disabled = false;
      }
    });

    root.querySelector("[data-consent-checkbox]")?.addEventListener("change", (event) => {
      if (event.target.checked) unlockQuestions();
      else lockQuestions();
    });

    const responseForm = root.querySelector("[data-response-form]");
    if (!responseForm) return;
    responseForm.addEventListener("input", updateProgress);
    responseForm.addEventListener("change", (event) => {
      updateProgress();
      if (event.target.type !== "radio") return;
      const field = form.fields.find((candidate) => candidate.id === event.target.dataset.fieldId);
      if (field && hasBranching(field)) applyBranching({ scrollFrom: field.id });
    });
    responseForm.addEventListener("click", (event) => {
      const branchEnd = event.target.closest("[data-branch-end]");
      if (!branchEnd || !unlocked) return;
      if (branchEnd.dataset.branchEnd === "screenout") finishScreenout();
      else submitResponse(branchEnd);
    });
    responseForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      submitResponse(root.querySelector("[data-submit]"));
    });
    applyBranching();
  }

  try {
    if (adminPrint && !await window.HCCCR_DATA.getAdminSession()) {
      root.innerHTML = `<section class="success-panel"><span class="icon-bubble icon-bubble--large icon-bubble--red"><i data-lucide="shield-x"></i></span><h1>請先登入管理後台</h1><p>空白問卷只開放管理員列印。</p><a class="button button--secondary" href="${window.HCCCR.appUrl("/admin/")}">前往管理後台</a></section>`;
      window.HCCCR.refreshIcons();
      return;
    }
    if (adminPrint) passwordVerified = true;
    form = await window.HCCCR_DATA.getForm(identifier);
    if (!form) throw new Error("FORM_NOT_FOUND");
    const now = Date.now();
    const unavailable = !form.is_open || (form.start_date && new Date(form.start_date).getTime() > now) || (form.end_date && new Date(form.end_date).getTime() < now);
    updateSurveySeo({ indexable: form.visibility === "public" && !unavailable && !adminPrint });
    if (unavailable && !adminPrint) {
      root.innerHTML = `<section class="success-panel"><span class="icon-bubble icon-bubble--large icon-bubble--yellow"><i data-lucide="calendar-x"></i></span><h1>這份調查目前沒有開放</h1><p>可能尚未開始、已截止或暫停中。</p><a class="button" href="${window.HCCCR.appUrl("/surveys")}">看看其他調查</a></section>`;
      window.HCCCR.refreshIcons();
      return;
    }
    render();
    if (adminPrint) {
      document.documentElement.dataset.adminPrint = "true";
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => window.print()));
    }
  } catch (error) {
    root.innerHTML = `<section class="success-panel"><span class="icon-bubble icon-bubble--large icon-bubble--red"><i data-lucide="file-question"></i></span><h1>${identifier ? "找不到這份調查" : "找不到這個頁面"}</h1><p>網址可能有誤，或內容已經移除。</p><a class="button" href="${window.HCCCR.appUrl("/surveys")}">看看其他調查</a><a class="text-link" href="${window.HCCCR.appUrl("/")}">回首頁</a></section>`;
    window.HCCCR.refreshIcons();
    console.error(error);
  }
})();
