// 全站共用版面與 SEO 的唯一來源。
// `npm run sync:layout` 把結果寫回各 HTML 的 <!-- layout:* --> 區段；
// scripts/build-github-pages.js 部署時再以正式內容重新產生。
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const ORIGIN = "https://hcccr.bond";
const LANGUAGE = "zh-Hant-TW";
const ORGANIZATION_ID = `${ORIGIN}/#organization`;
const WEBSITE_ID = `${ORIGIN}/#website`;
const SOCIAL_IMAGE = `${ORIGIN}/assets/social-preview.jpg`;
const CDN = "https://cdn.jsdelivr.net/npm";

function loadBrowserModule(file, window = {}) {
  vm.runInNewContext(fs.readFileSync(path.join(root, file), "utf8"), { window, Intl, Date, console });
  return window;
}

const contentModule = loadBrowserModule("js/content-config.js");
const templates = loadBrowserModule("js/templates.js").HCCCR_TEMPLATES;
const { escapeHtml } = templates;
const defaultContent = contentModule.HCCCR_CONTENT_DEFAULTS;
const resolveContent = contentModule.HCCCR_CONTENT_RESOLVE;

const NAV = [
  { href: "/", label: "首頁", icon: "house" },
  { href: "/team.html", label: "兒少代表", icon: "users-round" },
  { href: "/rights.html", label: "兒童權利", icon: "scale" },
  { href: "/proposals.html", label: "提案進度", icon: "milestone" },
  { href: "/contact", label: "聯絡我們", icon: "mail" },
  { href: "/surveys", label: "參與調查", icon: "clipboard-pen-line", cta: true },
];

const PAGES = {
  "index.html": {
    route: "/", path: "/", type: "WebPage", bodyScripts: ["home"], content: true,
    title: "新竹縣兒少代表｜新竹縣兒少諮詢代表官方網站",
    description: "新竹縣兒少代表（新竹縣兒少諮詢代表、竹縣兒少代表團）官方網站。由新竹縣兒童與少年組成，受新竹縣政府社會處指導，透過議題調查與政策提案，讓新竹縣兒少的聲音進入公共決策。",
    keywords: ["兒少代表", "新竹縣兒少代表", "新竹縣兒少", "新竹縣兒少諮詢代表", "竹縣兒少代表團", "新竹縣政府兒少政策", "新竹縣兒少權益"],
    about: ["新竹縣兒少", "兒少代表"],
  },
  "surveys.html": {
    route: "/surveys", path: "/surveys.html", type: "CollectionPage", crumb: "議題調查", bodyScripts: ["surveys"], content: true,
    title: "新竹縣兒少議題調查｜新竹縣兒少代表",
    description: "新竹縣兒少代表發起的議題調查。匿名分享校園生活、學生權益與公共參與經驗，作為向新竹縣政府提出兒少政策建議的依據。",
    keywords: ["新竹縣兒少議題調查", "新竹縣兒少", "新竹縣學生權益", "新竹縣校園生活", "兒少公共參與"],
    about: ["新竹縣兒少議題調查", "新竹縣學生權益"], faq: { prefix: "surveys.faq", count: 4 },
  },
  "team.html": {
    route: "/team.html", path: "/team.html", type: "AboutPage", crumb: "兒少代表", bodyScripts: ["team"], content: true,
    title: "新竹縣兒少代表是什麼？任務、名單與法源｜竹縣兒少代表團",
    description: "新竹縣兒少代表的正式名稱是新竹縣兒少諮詢代表，由縣內兒童與少年組成，受新竹縣政府社會處指導。認識兒少代表的任務、法律依據、關注議題與參與方式。",
    keywords: ["兒少代表", "兒少代表是什麼", "新竹縣兒少代表", "新竹縣兒少諮詢代表", "竹縣兒少代表團", "兒少代表遴選", "兒少公共參與"],
    about: ["兒少代表", "兒少公共參與"],
    faq: { prefix: "team.faq", count: 3, extra: [["team.about_title", "team.about_body_1"], ["team.cta_title", "team.join_body"]] },
  },
  "rights.html": {
    route: "/rights.html", path: "/rights.html", type: "WebPage", crumb: "兒童權利公約", bodyScripts: ["rights"], content: true,
    title: "兒童權利公約（CRC）與新竹縣兒少權益｜新竹縣兒少代表",
    description: "用一般版與兒童版認識《兒童權利公約》（CRC）的四項一般性原則、四大權利與台灣施行歷程，了解新竹縣兒少權益與兒童表意權如何落實。",
    keywords: ["兒童權利公約", "CRC", "新竹縣兒少權益", "兒童表意權", "兒少公共參與"],
    about: ["兒童權利公約", "新竹縣兒少權益", "兒童表意權"], faq: { prefix: "team.rights_faq", count: 3 },
  },
  "proposals.html": {
    route: "/proposals.html", path: "/proposals.html", type: "CollectionPage", crumb: "提案進度", bodyScripts: ["proposals"], content: true,
    title: "新竹縣兒少政策提案進度｜新竹縣兒少代表",
    description: "公開追蹤新竹縣兒少代表的政策提案：從提出、委員會討論、新竹縣政府回應到採納結果。",
    keywords: ["新竹縣兒少提案", "新竹縣兒少政策", "兒少代表提案", "新竹縣政府回應", "兒少政策倡議"],
    about: ["新竹縣兒少政策", "新竹縣兒少提案"],
  },
  "contact.html": {
    route: "/contact", path: "/contact.html", type: "ContactPage", crumb: "聯絡我們", bodyScripts: ["contact"], content: true,
    title: "聯絡新竹縣兒少代表｜反映兒少意見",
    description: "聯絡受新竹縣政府社會處指導的新竹縣兒少代表，反映新竹縣校園生活、兒少權益、公共參與或議題調查相關意見。",
    keywords: ["聯絡新竹縣兒少代表", "新竹縣兒少", "竹縣兒少代表團", "新竹縣校園權益"],
    about: [],
  },
  "terms.html": {
    route: "/terms", path: "/terms.html", type: "WebPage", crumb: "隱私權與服務條款", bodyScripts: [], content: true,
    title: "隱私權與服務條款｜新竹縣兒少諮詢代表",
    description: "新竹縣兒少代表官方網站的個人資料保護、隱私權政策、搜尋引擎公開範圍及服務條款。",
    about: [],
  },
  "team-member.html": { route: "", bodyScripts: ["team-member"], content: true, title: "代表介紹｜新竹縣兒少諮詢代表", description: "新竹縣兒少代表個人介紹。", robots: "noindex" },
  "message-thread.html": { route: "", bodyScripts: ["message-thread"], content: true, title: "對話紀錄｜新竹縣兒少諮詢代表", description: "查看與新竹縣兒少諮詢代表的對話紀錄。", robots: "noindex,nofollow" },
  "survey-detail.html": { route: "", path: "/survey-detail.html", type: "WebPage", bodyScripts: ["survey-detail"], extraCss: ["surveys"], header: false, dynamicSeo: true, title: "議題調查｜新竹縣兒少諮詢代表", description: "新竹縣兒少諮詢代表議題調查。", robots: "noindex,follow" },
};
PAGES["surveys.html"].extraCss = ["surveys"];

const ADMIN_NAV = [
  { label: "調查", items: [["dashboard", "layout-dashboard", "調查總覽"], ["builder", "list-plus", "建立調查"]] },
  { label: "網站", items: [["inbox", "inbox", "收件匣"], ["content", "file-pen-line", "網站內容"]] },
];
const ADMIN_PAGES = {
  "admin/index.html": { title: "管理員登入｜竹縣兒少代表團", scripts: ["admin-auth"], sidebar: false },
  "admin/dashboard.html": { title: "調查總覽｜竹縣兒少代表團後台", scripts: ["admin-dashboard"], current: "dashboard" },
  "admin/builder.html": { title: "編輯調查｜竹縣兒少代表團後台", scripts: ["builder"], current: "builder" },
  "admin/responses.html": { title: "回應分析｜竹縣兒少代表團後台", scripts: ["admin-responses"], charts: true, extra: ["chart-no-axes-column", "回應分析"] },
  "admin/response-detail.html": { title: "單筆回應｜竹縣兒少代表團後台", scripts: ["response-detail"], extra: ["file-text", "單筆回應"] },
  "admin/inbox.html": { title: "收件匣｜竹縣兒少代表團後台", scripts: ["admin-inbox"], current: "inbox" },
  "admin/content.html": { title: "網站內容｜竹縣兒少代表團後台", scripts: ["admin-content", "admin-team", "admin-proposals"], current: "content" },
};

const script = (src) => `  <script defer src="${src}"></script>`;
const stylesheet = (name) => `  <link rel="stylesheet" href="/css/${name}.css">`;

function commonHead() {
  return [
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <link rel="icon" href="/favicon.ico" sizes="any">',
    '  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
    '  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
    '  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
    '  <meta name="theme-color" content="#f7f2e6">',
    '  <link rel="preconnect" href="https://fonts.googleapis.com">',
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@700;900&amp;family=Noto+Sans+TC:wght@400;500;700&amp;display=swap">',
  ];
}

function faqEntries(page, content) {
  if (!page.faq) return [];
  const { prefix, count, extra = [] } = page.faq;
  // extra：頁面上以問句為標題、內文即為回答的段落，不必在常見問題重複一次。
  const keys = [...extra, ...Array.from({ length: count }, (_, index) => [`${prefix}_q${index + 1}`, `${prefix}_a${index + 1}`])];
  return keys.map(([question, answer]) => ({ question: content[question], answer: content[answer] })).filter((entry) => entry.question && entry.answer);
}

function organizationNode() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "新竹縣兒少諮詢代表",
    alternateName: ["新竹縣兒少代表", "新竹縣兒童及少年諮詢代表", "竹縣兒少代表團", "竹縣兒少諮詢代表", "竹縣兒少代表", "兒少諮詢代表", "兒少代表"],
    url: `${ORIGIN}/`,
    logo: { "@type": "ImageObject", url: `${ORIGIN}/assets/site-logo.webp`, width: 256, height: 256 },
    image: SOCIAL_IMAGE,
    description: "新竹縣兒少代表（正式名稱為新竹縣兒少諮詢代表）由新竹縣內兒童與少年組成，受新竹縣政府社會處指導，蒐集兒少經驗並參與公共政策討論。",
    slogan: "由兒少出發，為兒少發聲",
    areaServed: { "@type": "AdministrativeArea", name: "新竹縣", containedInPlace: { "@type": "Country", name: "臺灣" } },
    contactPoint: { "@type": "ContactPoint", contactType: "意見反映", url: `${ORIGIN}/contact.html`, availableLanguage: LANGUAGE },
    sameAs: ["https://github.com/hcc-srcy/hcccr"],
    knowsAbout: ["新竹縣兒少", "新竹縣兒少權益", "新竹縣政府兒少政策", "新竹縣政府社會處兒少服務", "新竹縣兒少福利", "新竹縣校園權益", "兒少公共參與", "兒童權利公約", "兒少議題調查", "兒少政策倡議"],
  };
}

function siteNodes() {
  return [
    organizationNode(),
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: `${ORIGIN}/`,
      name: "新竹縣兒少諮詢代表",
      alternateName: ["新竹縣兒少代表", "新竹縣兒童及少年諮詢代表", "竹縣兒少代表團", "兒少代表"],
      publisher: { "@id": ORGANIZATION_ID },
      inLanguage: LANGUAGE,
    },
  ];
}

function structuredData(page, { content = defaultContent, items = [] } = {}) {
  const url = `${ORIGIN}${page.path}`;
  const webPage = {
    "@type": page.type,
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    ...(page.keywords ? { keywords: page.keywords } : {}),
    isPartOf: { "@id": WEBSITE_ID },
    about: [{ "@id": ORGANIZATION_ID }, ...(page.about || []).map((name) => ({ "@type": "Thing", name }))],
    primaryImageOfPage: SOCIAL_IMAGE,
    inLanguage: LANGUAGE,
  };
  const graph = [...siteNodes(), webPage];
  if (page.crumb) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "首頁", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: page.crumb, item: url },
      ],
    });
  }
  const faq = faqEntries(page, content);
  if (faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faq.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
    });
  }
  if (items.length) {
    webPage.mainEntity = { "@id": `${url}#list` };
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#list`,
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

const serializeJsonLd = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");

function renderHead(file, options = {}) {
  const page = PAGES[file];
  const lines = commonHead();
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  lines.push(`  <title>${title}</title>`, `  <meta name="description" content="${description}">`);
  lines.push(`  <meta name="robots" content="${page.robots || "index,follow,max-image-preview:large,max-snippet:-1"}">`);
  if (page.path) {
    const url = `${ORIGIN}${page.path}`;
    lines.push(
      `  <link rel="canonical" href="${url}">`,
      `  <link rel="alternate" type="application/rss+xml" title="竹縣兒少代表團議題調查更新" href="${ORIGIN}/feed.xml">`,
      '  <meta property="og:type" content="website">',
      '  <meta property="og:locale" content="zh_TW">',
      '  <meta property="og:site_name" content="新竹縣兒少諮詢代表">',
      `  <meta property="og:title" content="${title}">`,
      `  <meta property="og:description" content="${description}">`,
      `  <meta property="og:url" content="${url}">`,
      `  <meta property="og:image" content="${SOCIAL_IMAGE}">`,
      '  <meta property="og:image:type" content="image/jpeg">',
      '  <meta property="og:image:width" content="1200">',
      '  <meta property="og:image:height" content="630">',
      '  <meta property="og:image:alt" content="新竹縣兒少代表官方網站">',
      '  <meta name="twitter:card" content="summary_large_image">',
      `  <meta name="twitter:title" content="${title}">`,
      `  <meta name="twitter:description" content="${description}">`,
      `  <meta name="twitter:image" content="${SOCIAL_IMAGE}">`,
      '  <meta name="twitter:image:alt" content="新竹縣兒少代表官方網站">',
    );
    lines.push(page.dynamicSeo
      ? `  <script type="application/ld+json" data-seo-structured>${serializeJsonLd(structuredData(page, options))}</script>`
      : `  <script type="application/ld+json">${serializeJsonLd(structuredData(page, options))}</script>`);
  }
  lines.push(...["main", ...(page.extraCss || []), "print"].map(stylesheet));
  lines.push(script(`${CDN}/@supabase/supabase-js@2`), script(`${CDN}/lucide@0.468.0/dist/umd/lucide.min.js`));
  lines.push(...["env", "config", "data", "content-config", "templates", "data-service", "common", ...page.bodyScripts, "content-runtime"].map((name) => script(`/js/${name}.js`)));
  return lines.join("\n");
}

function renderAdminHead(file) {
  const page = ADMIN_PAGES[file];
  const lines = commonHead();
  lines.push(`  <title>${escapeHtml(page.title)}</title>`, '  <meta name="robots" content="noindex,nofollow">');
  lines.push(...["main", "admin", ...(page.charts ? ["charts"] : []), "print"].map(stylesheet));
  lines.push(script(`${CDN}/@supabase/supabase-js@2`));
  if (page.charts) {
    lines.push(
      script(`${CDN}/chart.js@4.4.7/dist/chart.umd.min.js`),
      `  <script defer src="${CDN}/exceljs@4.4.0/dist/exceljs.min.js" integrity="sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz" crossorigin="anonymous" referrerpolicy="no-referrer"></script>`,
    );
  }
  lines.push(script(`${CDN}/lucide@0.468.0/dist/umd/lucide.min.js`));
  const common = page.sidebar === false ? [] : ["admin-common"];
  lines.push(...["env", "config", "data", "content-config", "templates", "data-service", "common", ...common, ...page.scripts].map((name) => script(`/js/${name}.js`)));
  return lines.join("\n");
}

const brand = (tagline) => `<a class="brand" href="/"><span class="brand__mark"><img src="/assets/site-logo.webp" alt="" width="56" height="56"></span><span class="brand__text"><strong>新竹縣兒少諮詢代表</strong><small>${tagline}</small></span></a>`;

const skipLinks = () => '  <a class="skip-link" href="#main" accesskey="C">跳至主要內容</a>';

function renderHeader(file) {
  const { route } = PAGES[file];
  const link = (item) => `<a${item.cta ? ' class="nav-cta"' : ""} href="${item.href}"${item.href === route ? ' aria-current="page"' : ""}><i data-lucide="${item.icon}"></i><span>${item.label}</span></a>`;
  return `${skipLinks()}
  <header class="site-header" id="site-header">
    <div class="container site-header__inner">
      ${brand("竹縣兒少代表團")}
      <nav class="site-nav" aria-label="主要導覽">
        ${NAV.map(link).join("\n        ")}
      </nav>
      <button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu"><span class="menu-toggle__bars" aria-hidden="true"></span><span data-menu-label>選單</span></button>
    </div>
    <nav class="mobile-menu" id="mobile-menu" data-mobile-menu aria-label="行動版導覽" hidden>
      ${NAV.map(link).join("\n      ")}
    </nav>
  </header>`;
}

function renderFooter() {
  return `  <footer class="site-footer no-print" id="site-footer">
    <div class="container site-footer__main">
      <div class="site-footer__about">
        ${brand("由兒少出發，為兒少發聲")}
        <p data-content-key="home.footer_description">${escapeHtml(defaultContent["home.footer_description"])}</p>
      </div>
      <nav class="footer-links" aria-label="網站內容"><strong>一起參與</strong><a href="/surveys">新竹縣兒少議題調查</a><a href="/proposals.html">兒少提案進度</a><a href="/contact">聯絡兒少代表</a></nav>
      <nav class="footer-links" aria-label="網站資訊"><strong>認識更多</strong><a href="/team.html">新竹縣兒少代表</a><a href="/rights.html">兒童權利公約</a><a href="/terms">隱私權政策</a><a href="/admin/">管理後台</a><a href="https://github.com/hcc-srcy/hcccr">開放原始碼</a></nav>
    </div>
    <div class="container site-footer__bottom"><p>© 2026 新竹縣兒少諮詢代表</p></div>
  </footer>`;
}

function renderSidebar(file) {
  const page = ADMIN_PAGES[file];
  const groups = ADMIN_NAV.map((group, index) => {
    const links = group.items.map(([slug, icon, label]) => `<a href="/admin/${slug}.html"${page.current === slug ? ' aria-current="page"' : ""}><i data-lucide="${icon}"></i> ${label}${slug === "inbox" ? '<span class="nav-badge" data-inbox-nav-badge hidden>0</span>' : ""}</a>`);
    if (index === 0 && page.extra) links.push(`<span class="admin-nav__current" aria-current="page"><i data-lucide="${page.extra[0]}"></i> ${page.extra[1]}</span>`);
    return `<span class="admin-nav__label">${group.label}</span>${links.join("")}`;
  }).join("\n      ");
  return `  <a class="skip-link" href="#main" accesskey="C">跳至主要內容</a>
  <aside class="admin-sidebar" id="admin-sidebar" data-admin-sidebar aria-label="管理後台側欄">
    <a class="brand" href="/admin/dashboard.html"><span class="brand__mark"><img src="/assets/site-logo.webp" alt="" width="48" height="48"></span><span class="brand__text"><strong>網站管理後台</strong><small>竹縣兒少代表團</small></span></a>
    <nav class="admin-nav" aria-label="後台主要導覽">
      ${groups}
      <a href="/surveys" target="_blank" rel="noopener"><i data-lucide="external-link"></i> 開啟前台<span class="sr-only">（另開新視窗）</span></a>
    </nav>
    <div class="admin-sidebar__footer admin-nav"><button type="button" data-sign-out><i data-lucide="log-out"></i> 登出</button></div>
  </aside>
  <div class="admin-scrim" data-admin-scrim></div>`;
}

function replaceRegion(html, name, body, file, prefix = "layout") {
  const start = `<!-- ${prefix}:${name} -->`;
  const end = `<!-- /${prefix}:${name} -->`;
  const from = html.indexOf(start);
  const to = html.indexOf(end);
  if (from === -1 || to < from) throw new Error(`${file} is missing the ${prefix}:${name} region`);
  return `${html.slice(0, from + start.length)}\n${body}\n${html.slice(to)}`;
}

// 將內容鍵的文字寫進 HTML；值一律跳脫，不接受任何標記。
function applyContent(html, content) {
  return html.replace(/(<([a-z0-9]+)\b[^>]*\bdata-content-key="([^"]+)"[^>]*>)([^<]*(?:<br>[^<]*)*)(<\/\2>)/g, (full, open, tag, key, inner, close) => (
    content[key] === undefined ? full : `${open}${escapeHtml(content[key])}${close}`
  ));
}

function renderPage(html, file, options = {}) {
  if (ADMIN_PAGES[file]) {
    let output = replaceRegion(html, "head", renderAdminHead(file), file);
    if (ADMIN_PAGES[file].sidebar !== false) output = replaceRegion(output, "sidebar", renderSidebar(file), file);
    return output;
  }
  let output = replaceRegion(html, "head", renderHead(file, options), file);
  if (PAGES[file].header !== false) output = replaceRegion(output, "header", renderHeader(file), file);
  output = replaceRegion(output, "footer", renderFooter(), file);
  return applyContent(output, options.content || defaultContent);
}

function renderLlms({ content = defaultContent, surveys = [], proposals = [] } = {}) {
  const line = (value) => String(value || "").replace(/\s+/g, " ").trim();
  const faq = ["team.html", "surveys.html", "rights.html"].flatMap((file) => faqEntries(PAGES[file], content));
  const pages = Object.values(PAGES).filter((page) => page.path && !page.robots);
  return [
    "# 新竹縣兒少代表（新竹縣兒少諮詢代表）",
    "",
    `> ${line(content["team.about_body_1"])}`,
    "",
    line(content["team.about_body_2"]),
    "",
    "- 正式名稱：新竹縣兒少諮詢代表",
    "- 常用名稱：新竹縣兒少代表、竹縣兒少代表團",
    "- 指導單位：新竹縣政府社會處",
    "- 服務範圍：新竹縣",
    "- 法律依據：《兒童及少年福利與權益保障法》第 10 條",
    `- 官方網站：${ORIGIN}/`,
    "",
    "## 主要頁面",
    "",
    ...pages.map((page) => `- [${page.title}](${ORIGIN}${page.path})：${page.description}`),
    ...(surveys.length ? ["", "## 開放中的議題調查", "", ...surveys.map((form) => `- [${line(form.title)}](${ORIGIN}/surveys/${encodeURIComponent(form.slug)}/)：${line(form.description)}`)] : []),
    ...(proposals.length ? ["", "## 政策提案", "", ...proposals.map((item) => `- ${line(item.title)}（${line(item.status)}）：${line(item.summary)}`)] : []),
    "",
    "## 常見問題",
    "",
    ...faq.flatMap(({ question, answer }) => [`### ${line(question)}`, "", line(answer), ""]),
  ].join("\n");
}

module.exports = { root, ORIGIN, PAGES, ADMIN_PAGES, templates, defaultContent, resolveContent, siteNodes, serializeJsonLd, replaceRegion, renderPage, renderLlms };
