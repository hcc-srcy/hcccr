#!/usr/bin/env node
// 用法：node scripts/sync-layout.js [--check]
const fs = require("node:fs");
const path = require("node:path");
const { root, PAGES, ADMIN_PAGES, renderPage, renderLlms } = require("./site-layout");

const check = process.argv.includes("--check");
const targets = [...Object.keys(PAGES), ...Object.keys(ADMIN_PAGES)].map((file) => [file, (html) => renderPage(html, file)]);
targets.push(["llms.txt", () => renderLlms()]);

const stale = targets.filter(([file, render]) => {
  const target = path.join(root, file);
  const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
  const next = render(current);
  if (next === current) return false;
  if (!check) fs.writeFileSync(target, next);
  return true;
}).map(([file]) => file);

if (check && stale.length) {
  console.error(`版面與來源不一致，請執行 npm run sync:layout：\n${stale.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(stale.length ? `已同步：${stale.join("、")}` : "所有頁面皆已同步。");
}
