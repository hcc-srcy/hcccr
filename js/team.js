(async function () {
  const grid = document.querySelector("[data-team-grid]");
  if (!grid) return;
  const { memberCard, parseList } = window.HCCCR_TEMPLATES;
  try {
    const members = parseList((await window.HCCCR_DATA.getSiteContent())["team.members_json"]);
    grid.innerHTML = members.length
      ? members.map((member) => memberCard(member, { href: window.HCCCR.appUrl(`/team-member.html?id=${encodeURIComponent(member.id)}`) })).join("")
      : '<p class="empty-state">名單籌備中，敬請期待。</p>';
    window.HCCCR.refreshIcons();
  } catch (error) {
    console.error(error);
    grid.innerHTML = '<p class="empty-state">目前無法載入代表名單，請稍後再試。</p>';
  }
})();
