(async function () {
  const list = document.querySelector("[data-survey-list]");
  const search = document.querySelector("[data-survey-search]");
  const status = document.querySelector("[data-survey-status]");
  const filters = [...document.querySelectorAll("[data-filter]")];
  if (!list) return;

  const { surveyCard, isSurveyActive } = window.HCCCR_TEMPLATES;
  let forms = [];
  let activeFilter = "all";

  function render({ announce = true } = {}) {
    const query = search.value.trim().toLocaleLowerCase("zh-TW");
    const filtered = forms.filter((form) => {
      const matchesText = `${form.title} ${form.description} ${form.category}`.toLocaleLowerCase("zh-TW").includes(query);
      const matchesFilter = activeFilter === "all"
        || (activeFilter === "open" && isSurveyActive(form))
        || (activeFilter === "password" && form.visibility === "public_password");
      return matchesText && matchesFilter;
    });
    list.innerHTML = filtered.length
      ? filtered.map((form) => surveyCard(form, { href: window.HCCCR.getSurveyHref(form) })).join("")
      : `<p class="empty-state">${forms.length ? "找不到符合條件的調查。" : "目前沒有公開的調查。"}</p>`;
    if (announce) status.textContent = `共 ${filtered.length} 份調查`;
    window.HCCCR.refreshIcons();
  }

  try {
    forms = await window.HCCCR_DATA.getForms();
    render({ announce: false });
  } catch (error) {
    if (!list.querySelector("article")) list.innerHTML = '<p class="empty-state">目前無法載入調查，請稍後再試。</p>';
    console.error(error);
    return;
  }

  search.addEventListener("input", () => render());
  filters.forEach((button) => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filters.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    render();
  }));
})();
