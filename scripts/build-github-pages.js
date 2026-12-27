#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const { ORIGIN: sourceOrigin, PAGES, templates, defaultContent, resolveContent, siteNodes, serializeJsonLd, replaceRegion, renderPage, renderLlms } = require("./site-layout");

const root = path.resolve(__dirname, "..");
const output = path.join(root, ".site");
const repository = process.env.GITHUB_REPOSITORY || "hcc-srcy/hcccr";
const [repositoryOwner, repositoryName] = repository.split("/");
const configuredBase = process.env.PAGES_BASE_PATH || `/${repositoryName}`;
const basePath = configuredBase === "/" ? "" : `/${configuredBase.replace(/^\/+|\/+$/g, "")}`;
const customDomain = String(process.env.PAGES_CUSTOM_DOMAIN || "").trim().toLowerCase();
const supabaseUrl = String(process.env.HCCCR_SUPABASE_URL || "").trim();
const supabaseAnonKey = String(process.env.HCCCR_SUPABASE_ANON_KEY || "").trim();
const publicOrigin = customDomain ? `https://${customDomain}` : `https://${repositoryOwner}.github.io${basePath}`;
const entries = [
  "admin",
  "assets",
  "css",
  "js",
  "apple-touch-icon.png",
  "contact.html",
  "feed.xml",
  "favicon-16x16.png",
  "favicon-32x32.png",
  "favicon.ico",
  "favicon.png",
  "index.html",
  "LICENSE",
  "llms.txt",
  "message-thread.html",
  "proposals.html",
  "rights.html",
  "robots.txt",
  "sitemap.xml",
  "survey-detail.html",
  "surveys.html",
  "team.html",
  "team-member.html",
  "terms.html",
];

if (path.basename(output) !== ".site") throw new Error("Refusing to clean an unexpected output path");

function pagesPath(value) {
  const match = value.match(/^([^?#]*)(.*)$/);
  const pathname = match[1];
  const suffix = match[2] || "";
  const mapped = ({ "/contact": "/contact.html", "/surveys": "/surveys.html", "/terms": "/terms.html" })[pathname] || pathname;
  return `${basePath}${mapped}${suffix}`;
}

function transformHtml(file) {
  const source = fs.readFileSync(file, "utf8");
  const transformed = source.replace(/\b(href|src)="(\/(?!\/)[^"]*)"/g, (full, attribute, value) => (
    `${attribute}="${pagesPath(value)}"`
  )).replaceAll(sourceOrigin, publicOrigin);
  fs.writeFileSync(file, transformed);
}

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (target.endsWith(".html")) transformHtml(target);
  }
}

function walkForUnresolved(directory, unresolved) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walkForUnresolved(target, unresolved);
    else if (target.endsWith(".html")) {
      const html = fs.readFileSync(target, "utf8");
      const rootRelativeUrls = [...html.matchAll(/\b(?:href|src)="(\/(?!\/)[^"]*)"/g)].map((match) => match[1]);
      if (rootRelativeUrls.some((url) => basePath && !url.startsWith(`${basePath}/`))) {
        unresolved.push(path.relative(output, target));
      }
    }
  }
}

function isCurrentlyPublic(form) {
  return form?.visibility === "public" && templates.isSurveyActive(form);
}

// 任何一項讀取失敗都只退回靜態內容，不會讓部署失敗。
async function readSupabase(label, pathname, options = {}) {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  try {
    const response = await fetch(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/${pathname}`, {
      ...options,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(`Could not load ${label} for prerendering: ${error.message}`);
    return null;
  }
}

async function loadLiveData() {
  const rpc = { method: "POST", body: "{}" };
  const [forms, rows, stats] = await Promise.all([
    readSupabase("listed surveys", "rpc/list_public_forms", rpc),
    readSupabase("site content", "site_content?select=content_key,content_value"),
    readSupabase("impact stats", "rpc/get_public_impact_stats", rpc),
  ]);
  const content = Array.isArray(rows)
    ? resolveContent(Object.fromEntries(rows.map((row) => [row.content_key, row.content_value])))
    : defaultContent;
  const surveys = (Array.isArray(forms) ? forms : []).filter((form) => {
    const valid = /^[a-z0-9-]+$/.test(String(form?.slug || ""));
    if (!valid) console.warn(`Skipping survey with invalid slug: ${form?.slug || "(missing)"}`);
    return valid;
  });
  return { surveys, content, stats, proposals: templates.parseList(content["proposals.items_json"]) };
}

// 把公開內容寫進 HTML，讓不執行 JavaScript 的搜尋與 AI 爬蟲也讀得到。
// 代表名單刻意不預先產生：成員可能未成年，姓名不應進入搜尋快照。
function prerenderPages({ surveys, content, stats, proposals }) {
  const card = (form) => templates.surveyCard(form, { href: `/surveys/${form.slug}/` });
  const active = surveys.filter((form) => templates.isSurveyActive(form));
  const lists = {
    "index.html": ["surveys", active.slice(0, 2).map(card)],
    "surveys.html": ["surveys", surveys.map(card)],
    "proposals.html": ["proposals", proposals.map(templates.proposalCard)],
  };
  const items = {
    "surveys.html": surveys.filter(isCurrentlyPublic).map((form) => ({ name: form.title, url: `${sourceOrigin}/surveys/${form.slug}/` })),
    "proposals.html": proposals.map((proposal) => ({ item: { "@type": "CreativeWork", name: proposal.title, description: proposal.summary, creativeWorkStatus: proposal.status } })),
  };
  for (const file of Object.keys(PAGES)) {
    const target = path.join(output, file);
    let html = renderPage(fs.readFileSync(target, "utf8"), file, { content, items: items[file] });
    const [region, cards] = lists[file] || [];
    if (cards?.length) html = replaceRegion(html, region, cards.join("\n"), file, "list");
    if (file === "index.html") {
      const values = { ...stats, proposals: proposals.length };
      html = html.replace(/(data-stat="(\w+)">)[^<]*/g, (match, open, key) => (values[key] === undefined ? match : `${open}${Number(values[key])}`));
    }
    fs.writeFileSync(target, html);
  }
  fs.writeFileSync(path.join(output, "llms.txt"), renderLlms({ content, surveys: surveys.filter(isCurrentlyPublic), proposals }).replaceAll(sourceOrigin, publicOrigin));
}

function plainText(value, fallback = "") {
  return String(value || fallback).replace(/\s+/g, " ").trim();
}

function surveyUrl(form) {
  return `${publicOrigin}/surveys/${encodeURIComponent(form.slug)}/`;
}

function replaceMetaContent(html, attribute, key, content) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const expression = new RegExp(`(<meta\\s+[^>]*\\b${attribute}="${escapedKey}"[^>]*\\bcontent=")[^"]*("[^>]*>)`, "i");
  return html.replace(expression, (match, before, after) => `${before}${templates.escapeHtml(content)}${after}`);
}

function createSurveyStructuredData(form, url, title, description) {
  const siteRoot = `${publicOrigin}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...siteNodes(),
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { "@id": `${siteRoot}#website` },
        about: [
          { "@id": `${siteRoot}#organization` },
          { "@type": "Thing", name: form.category || "新竹縣兒少議題" },
        ],
        datePublished: form.created_at || undefined,
        dateModified: form.updated_at || undefined,
        inLanguage: "zh-Hant-TW",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: siteRoot },
          { "@type": "ListItem", position: 2, name: "議題調查", item: `${publicOrigin}/surveys.html` },
          { "@type": "ListItem", position: 3, name: form.title, item: url },
        ],
      },
    ],
  };
}

function createSurveyFallback(form) {
  const category = templates.escapeHtml(form.category || "兒少議題");
  const description = templates.escapeHtml(plainText(form.description, "參與新竹縣兒少議題調查，讓真實經驗進入公共決策。"));
  const status = form.visibility === "public_password"
    ? '<span class="tag tag--warning">需活動密碼</span>'
    : "";
  const endDate = form.end_date
    ? `<span><time datetime="${templates.escapeHtml(form.end_date)}">${templates.formatDate(form.end_date)}</time>截止</span>`
    : "";
  return `<header class="survey-header-card" data-prerendered-survey><div class="meta-row"><span class="tag tag--accent">${category}</span>${status}</div><h1>${templates.escapeHtml(form.title)}</h1><p>${description}</p>${endDate ? `<div class="survey-meta">${endDate}</div>` : ""}</header><p class="empty-state">正在載入完整問卷…</p>`;
}

function createSurveyPage(template, form) {
  const url = surveyUrl(form);
  const title = `${plainText(form.title)}｜新竹縣兒少諮詢代表`;
  const description = plainText(form.description, "參與新竹縣兒少議題調查，讓真實經驗進入公共決策。").slice(0, 160);
  const indexable = isCurrentlyPublic(form);
  const structuredData = serializeJsonLd(createSurveyStructuredData(form, url, title, description)).replaceAll(sourceOrigin, publicOrigin);
  let html = template
    .replace(/<title>[^<]*<\/title>/i, () => `<title>${templates.escapeHtml(title)}</title>`)
    .replace(/(<link\s+[^>]*rel="canonical"[^>]*href=")[^"]*("[^>]*>)/i, (match, before, after) => `${before}${templates.escapeHtml(url)}${after}`)
    .replace(/(<script\s+type="application\/ld\+json"\s+data-seo-structured>)[\s\S]*?(<\/script>)/i, (match, before, after) => `${before}${structuredData}${after}`)
    .replace(/<div class="survey-layout__inner" data-survey-root>[\s\S]*?<\/div>/i, () => `<div class="survey-layout__inner" data-survey-root>${createSurveyFallback(form)}</div>`);

  html = replaceMetaContent(html, "name", "description", description);
  html = replaceMetaContent(html, "name", "robots", indexable ? "index,follow,max-image-preview:large" : "noindex,follow");
  html = replaceMetaContent(html, "property", "og:title", title);
  html = replaceMetaContent(html, "property", "og:description", description);
  html = replaceMetaContent(html, "property", "og:url", url);
  html = replaceMetaContent(html, "property", "og:image:alt", `${form.title}議題調查`);
  html = replaceMetaContent(html, "name", "twitter:title", title);
  html = replaceMetaContent(html, "name", "twitter:description", description);
  html = replaceMetaContent(html, "name", "twitter:image:alt", `${form.title}議題調查`);
  return html;
}

function prerenderSurveyPages(forms) {
  const template = fs.readFileSync(path.join(output, "survey-detail.html"), "utf8");
  let count = 0;
  for (const form of forms) {
    const directory = path.join(output, "surveys", form.slug);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, "index.html"), createSurveyPage(template, form));
    count += 1;
  }
  return count;
}

function xmlEscape(value) {
  return String(value)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function createSitemap(forms) {
  const staticUrls = Object.values(PAGES)
    .filter((page) => page.path && !page.robots)
    .map((page) => ({ loc: `${publicOrigin}${page.path}` }));
  const surveyUrls = forms.map((form) => ({
    loc: surveyUrl(form),
    lastmod: form.updated_at ? String(form.updated_at).slice(0, 10) : "",
  }));
  const urls = [...staticUrls, ...surveyUrls].map(({ loc, lastmod }) => (
    `  <url>\n    <loc>${xmlEscape(loc)}</loc>${lastmod ? `\n    <lastmod>${xmlEscape(lastmod)}</lastmod>` : ""}\n  </url>`
  )).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function rssDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toUTCString();
}

function createRss(forms) {
  const surveyItems = forms.map((form) => {
    const url = surveyUrl(form);
    const published = rssDate(form.updated_at || form.created_at);
    return `    <item>\n      <title>${xmlEscape(form.title)}</title>\n      <link>${xmlEscape(url)}</link>\n      <guid isPermaLink="true">${xmlEscape(url)}</guid>\n      <description>${xmlEscape(form.description || "參與新竹縣兒少議題調查。")}</description>${form.category ? `\n      <category>${xmlEscape(form.category)}</category>` : ""}${published ? `\n      <pubDate>${published}</pubDate>` : ""}\n    </item>`;
  }).join("\n");
  const homepageItem = `    <item>\n      <title>${xmlEscape(PAGES["index.html"].title)}</title>\n      <link>${publicOrigin}/</link>\n      <guid isPermaLink="true">${publicOrigin}/</guid>\n      <description>${xmlEscape(PAGES["index.html"].description)}</description>\n    </item>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>新竹縣兒少代表｜議題調查更新</title>\n    <link>${publicOrigin}/</link>\n    <description>受新竹縣政府社會處指導的新竹縣兒少諮詢代表（竹縣兒少代表團），提供兒少權益、校園生活、公共參與、政策倡議與公開議題調查更新。</description>\n    <language>zh-TW</language>\n    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n    <ttl>1440</ttl>\n    <atom:link href="${publicOrigin}/feed.xml" rel="self" type="application/rss+xml"/>\n${surveyItems ? `${surveyItems}\n` : ""}${homepageItem}\n  </channel>\n</rss>\n`;
}

async function build() {
  if (customDomain && !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(customDomain)) {
    throw new Error("PAGES_CUSTOM_DOMAIN is not a valid hostname");
  }

  fs.rmSync(output, { recursive: true, force: true });
  fs.mkdirSync(output, { recursive: true });
  for (const entry of entries) {
    fs.cpSync(path.join(root, entry), path.join(output, entry), { recursive: true });
  }
  const live = await loadLiveData();
  prerenderPages(live);
  walk(output);

  const runtimeConfig = path.join(output, "js", "env.js");
  fs.appendFileSync(runtimeConfig, `
window.HCCCR_ENV.BASE_PATH = ${JSON.stringify(basePath)};
window.HCCCR_ENV.GITHUB_PAGES = true;
window.HCCCR_ENV.SUPABASE_URL = ${JSON.stringify(supabaseUrl)};
window.HCCCR_ENV.SUPABASE_ANON_KEY = ${JSON.stringify(supabaseAnonKey)};
window.HCCCR_ENV.SITE_URL = ${JSON.stringify(publicOrigin)};
`);

  const publicSurveys = live.surveys.filter(isCurrentlyPublic);
  const prerenderedCount = prerenderSurveyPages(live.surveys);
  fs.writeFileSync(path.join(output, "robots.txt"), `User-agent: *\nAllow: ${basePath ? `${basePath}/` : "/"}\nDisallow: ${basePath}/admin/\nSitemap: ${publicOrigin}/sitemap.xml\n`);
  fs.writeFileSync(path.join(output, "sitemap.xml"), createSitemap(publicSurveys));
  fs.writeFileSync(path.join(output, "feed.xml"), createRss(publicSurveys));
  fs.writeFileSync(path.join(output, "404.html"), fs.readFileSync(path.join(output, "survey-detail.html"), "utf8")
    .replace(/<title>[^<]*<\/title>/, "<title>找不到頁面｜新竹縣兒少諮詢代表</title>")
    .replace(/\s*<link rel="canonical"[^>]*>/, ""));
  fs.writeFileSync(path.join(output, ".nojekyll"), "");
  if (customDomain) fs.writeFileSync(path.join(output, "CNAME"), `${customDomain}\n`);

  const unresolved = [];
  walkForUnresolved(output, unresolved);
  if (unresolved.length) {
    throw new Error(`Unresolved root-relative URLs:\n${unresolved.join("\n")}`);
  }
  console.log(`GitHub Pages artifact created at ${output} for ${publicOrigin} with ${prerenderedCount} prerendered survey page(s).`);
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
