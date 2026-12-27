(async function () {
  const nodes = document.querySelectorAll("[data-content-key]");
  if (!nodes.length || !window.HCCCR_DATA?.getSiteContent) return;

  try {
    const content = window.HCCCR_CONTENT_RESOLVE(await window.HCCCR_DATA.getSiteContent());
    nodes.forEach((node) => {
      const value = content[node.dataset.contentKey];
      if (value !== undefined && node.textContent !== value) node.textContent = value;
    });
    document.documentElement.dataset.contentReady = "true";
  } catch (error) {
    console.warn("Site content unavailable; using static defaults.", error);
  }
})();
