(function () {
  const root = document.querySelector("[data-member-root]");
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const memberId = params.get("id") || "";

  function escape(value) {
    return window.HCCCR.escapeHtml(String(value || ""));
  }

  function paragraphs(text) {
    return String(text || "")
      .split(/\n{2,}|\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => `<p>${escape(line)}</p>`)
      .join("");
  }

  function renderMissing() {
    root.innerHTML = `
      <div class="status-panel">
        <span class="icon-bubble icon-bubble--large"><i data-lucide="user-round-x"></i></span>
        <h1>找不到這位代表</h1>
        <p>名單可能已更新，或連結不正確。</p>
        <a class="button" href="${window.HCCCR.appUrl("/team.html")}">查看代表名單</a>
      </div>`;
    window.HCCCR.refreshIcons();
  }

  function renderMember(member) {
    document.title = `${member.name}｜新竹縣兒少諮詢代表`;
    const breadcrumb = document.querySelector("[data-breadcrumb-name]");
    if (breadcrumb) breadcrumb.textContent = member.name;
    const tags = String(member.focus || "").split(/[,，、]/).map((tag) => tag.trim()).filter(Boolean);

    root.innerHTML = `
      <article class="member-profile">
        <div class="member-profile__avatar">${member.photo_url ? `<img src="${escape(member.photo_url)}" alt="${escape(member.name)}">` : '<i data-lucide="user-round"></i>'}</div>
        <div>
          <h1>${escape(member.name)}</h1>
          ${member.role ? `<p class="member-profile__role">${escape(member.role)}</p>` : ""}
          ${tags.length ? `<div class="member-profile__tags">${tags.map((tag) => `<span class="tag tag--accent">${escape(tag)}</span>`).join("")}</div>` : ""}
          ${member.bio ? `<p class="member-profile__bio">${escape(member.bio)}</p>` : ""}
          <div class="member-profile__actions">
            <a class="button button--accent" href="${window.HCCCR.appUrl("/contact")}"><i data-lucide="mail"></i> 說說你的想法</a>
            <button class="button button--secondary" type="button" data-share-member><i data-lucide="share-2"></i> 分享</button>
          </div>
        </div>
      </article>
      ${member.detail ? `<div class="member-profile__detail prose">${paragraphs(member.detail)}</div>` : ""}`;
    window.HCCCR.refreshIcons();

    root.querySelector("[data-share-member]")?.addEventListener("click", async () => {
      const shareData = { title: document.title, text: `認識新竹縣兒少諮詢代表：${member.name}`, url: window.location.href };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else {
          await navigator.clipboard.writeText(window.location.href);
          window.HCCCR.showToast("分享連結已複製。");
        }
      } catch (error) {
        if (error.name !== "AbortError") window.HCCCR.showToast("無法複製分享連結。", "error");
      }
    });
  }

  (async function load() {
    if (!memberId) {
      renderMissing();
      return;
    }
    try {
      const content = await window.HCCCR_DATA.getSiteContent();
      const members = JSON.parse(content["team.members_json"] || "[]");
      const member = Array.isArray(members) ? members.find((item) => item.id === memberId) : null;
      if (!member) {
        renderMissing();
        return;
      }
      renderMember(member);
    } catch (error) {
      console.error(error);
      renderMissing();
    }
  })();
})();
