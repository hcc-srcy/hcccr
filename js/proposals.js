(async function () {
  const list = document.querySelector("[data-proposal-list]");
  if (!list) return;
  const { proposalCard, parseList } = window.HCCCR_TEMPLATES;
  try {
    const content = window.HCCCR_CONTENT_RESOLVE(await window.HCCCR_DATA.getSiteContent());
    const proposals = parseList(content["proposals.items_json"]);
    list.innerHTML = proposals.length
      ? proposals.map(proposalCard).join("")
      : '<p class="empty-state">提案整理中，歡迎稍後再回來查看。</p>';
    window.HCCCR.refreshIcons();
  } catch (error) {
    console.error(error);
    if (!list.querySelector("article")) list.innerHTML = '<p class="empty-state">目前無法載入提案進度，請稍後再試。</p>';
  }
})();
