# AGENTS.md - 新竹縣兒少諮詢代表網站 AI 開發與協作規範

本文件定義 AI 助理（Agents）在此專案中的開發原則、架構約束、技術細節與維護規範。所有接手的 AI Agent 在進行代碼編寫或架構修改前，必須遵守本規範。

---

## 🎯 專案使命與定位

本專案為 **新竹縣兒少諮詢代表（竹縣兒少代表團）** 之官方門戶與不定期兒少議題調查系統：
1. **官網門戶**：保持極低維護成本的靜態網頁設計。
2. **議題調查中心 (`/surveys`)**：專為縣內不定期議題調查（如：各校教學正常化實況調查、學生權益調查）設計，前後台均提供媲美 Google 表單 (Google Forms) 的極致流暢操作體驗、動態交叉統計圖表、Excel 匯出、單筆列印與刪除系統。

---

## ⚙️ 架構與技術約束 (Architectural Constraints)

### 1. 前端架構
- **正式部署平台**：GitHub Pages，網址為 `https://hcc-srcy.github.io/hcccr/`；由 `.github/workflows/pages.yml` 自動部署。Cloudflare Pages 保留為選用部署平台。
- **Pages 子路徑**：原始碼維持站點根路徑語意；`scripts/build-github-pages.js` 產生含 `/hcccr` 前綴的 `.site` 成品。動態 JavaScript 連結必須使用 `HCCCR.appUrl()` 或 `HCCCR.getSurveyHref()`，不得直接新增根路徑字串。
- **自訂網域切換**：`hcccr.bond` 啟用前使用 `/hcccr`；啟用時透過 Actions Variables 設定 `PAGES_BASE_PATH=/` 與 `PAGES_CUSTOM_DOMAIN=hcccr.bond`，部署成品需包含 `CNAME`。Supabase 公開設定由 `HCCCR_SUPABASE_URL`、`HCCCR_SUPABASE_ANON_KEY` Actions Variables 注入。
- **網址路由**：
  - `/`：首頁（靜態門戶，包含導向 `/surveys` 之醒目按鈕）。
  - `/surveys`：議題調查總覽頁。
  - `/surveys/{slug}/`：動態調查作答頁。Cloudflare 由 `_redirects` 重寫；GitHub Pages 建置時為公開列表中的問卷產生 `surveys/{slug}/index.html`，讓漂亮網址直接回應 200 與問卷專屬 SEO metadata。`survey-detail.html?id={uuid}` 與部署成品的 `404.html` 僅作為未列出問卷及尚未重新部署之網址相容層。
  - `/contact`：公開聯絡表單，訊息僅可由白名單管理員於收件匣讀取。
  - `/terms`：個人資料保護與隱私權政策條款全文。
- **樣式規範**：Vanilla CSS，定義 CSS 變數（主題色、圓角、陰影），必須提供專屬 `@media print` 列印樣式。
- **介面系統**：`main.css` 定義全站設計變數與公開元件，`surveys.css`、`admin.css`、`charts.css` 分別負責問卷工作區、管理工作區與統計圖表；每份樣式須各自維持單一來源，調整時直接改原規則，不得在檔尾疊加覆蓋層。
  - **色彩**：暖紙色（米白／卡其）和中性暖棕黑占 75% 以上，低飽和鼠尾草綠是主要品牌及互動色，赤陶粉僅用於重要行動與強調，暖沙黃只作少量標記。文字與控制項對比須符合 WCAG AA。
  - **造型**：柔和卡通感。不使用直角；按鈕、選單與標籤為膠囊形，卡片與面板使用 `main.css` 的圓角變數，圖示放在不規則圓形底色中，公開頁區段以波浪邊緣銜接。以底色差區分層次，不用一圈圈框線；陰影一律柔和暈染，不使用硬位移色塊陰影。
  - **字體**：標題使用 Chiron GoRound TC 圓體，正文使用 Noto Sans TC。
  - **後台與表單**：沿用相同圓角與色彩但保持安靜，波浪、旋轉與手寫元素不得進入資料表、表單或管理介面。
  - **文案**：以標題、按鈕、圖示與狀態讓使用者知道要做什麼，不寫解釋介面的說明文字；只保留必要介紹、隱私告知與錯誤處理方式。
  - **內容分工**：每個主題只在一頁講清楚，其他頁以連結帶過，不換句話重複。首頁＝現在有什麼、關心什麼、怎麼參與；兒少代表頁＝是誰、法源、怎麼工作、怎麼加入；調查頁＝填答前的疑問；兒童權利頁＝公約原則、權利內容、時程與求助；提案頁＝各案進度與縣府回應。刪減文字時不得移除核心關鍵字、結構化資料或 `llms.txt` 內容。
  - **版面**：首頁依「主視覺與成果統計→進行中調查→關注議題→代表預覽→其他參與方式」組織；同一區段只容許一個主要視覺概念。內容在 JavaScript 或捲動觀察器未執行時仍必須可見，題目在 320px 寬度必須安全換行。
- **無障礙**：所有頁面（含後台）至少符合 WCAG 2.1 A 級，並以 AA 級自動檢測為合併門檻。每頁需有跳至主要內容連結、唯一 `h1`、正確地標與表單標籤；選單、分頁、對話框須可用鍵盤操作並管理焦點，錯誤訊息須以 `aria-invalid`、`aria-describedby` 連結欄位，動態效果須尊重 `prefers-reduced-motion`。共用行為使用 `HCCCR.createDialog()` 與 `HCCCR.bindTabs()`，不得各頁自行重寫。
- **共用版型與模板**：`scripts/site-layout.js` 是頁首、頁尾、後台側欄、頁面標題、描述與 JSON-LD 的唯一來源；修改後執行 `npm run sync:layout` 寫回各 HTML 的 `<!-- layout:* -->` 區塊與 `llms.txt`，不得直接手改區塊內容。問卷、代表與提案卡片統一由 `js/templates.js` 產生，瀏覽器與建置腳本共用同一份標記。
- **SEO、GEO 與索引邊界**：公開靜態頁必須維護 canonical、Open Graph、Twitter Card、JSON-LD 與 RSS 自動探索標記；核心詞彙為「兒少代表」「新竹縣兒少代表」「新竹縣兒少」，須自然出現在標題、`h1`／`h2`、描述與常見問題，不得堆砌或放入隱藏文字。FAQPage 結構化資料必須與頁面可見文字一致。部署時須把公開的網站文字、問卷列表與提案寫入靜態 HTML，並產生 `llms.txt` 供 AI 搜尋引用；公開列表中的問卷另產生含標題、說明、類別、日期與麵包屑的靜態入口。只有目前開放的 `public` 問卷可標示為 `index` 並加入 sitemap、RSS 與 `llms.txt`；`public_password`、`unlisted`、未開放問卷、管理後台、回應、代表個人頁、含權杖的聯絡對話頁與列印頁不得被索引或加入訂閱。代表可能未成年，姓名與照片不得預先寫入靜態 HTML、`llms.txt` 或結構化資料。`scripts/build-github-pages.js` 必須依正式網域或 Pages 子路徑重寫 SEO URL，且資料庫暫時不可用時仍須產生有效成品，不得使部署失敗。

### 2. 後端與資料庫 (Supabase & Resend)
- **後端服務**：Supabase (PostgreSQL / RLS / Auth / Storage)。
- **通訊郵件服務**：Resend API（用於發送 Magic Link 及管理通知）。
- **後台認證**：**Supabase Auth (Magic Link 免密碼信箱登入)**，嚴格配合 `admin_users` 表格白名單與 RLS 驗證。
- **資料表規範**：
  - `admin_users`: 授權管理員信箱。
  - `forms`: 表單定義，欄位 `fields` 採用 **JSONB 彈性結構**；區段以 `type: "section"` 內容節點與題目共用排序。
  - `form_submissions`: 作答紀錄，包含 `started_at`、`submitted_at` 與 `duration_seconds`（自動計算）。
- `site_content`: 首頁、聯絡頁、隱私權條款、代表名單與公開提案時間軸內容；前台一律安全輸出，不接受任意 HTML。
- `contact_messages`: 公開聯絡表單訊息，支援 `unread`、`read`、`replied`、`archived` 狀態。
- Storage `team-photos`: 代表公開照片；僅 `admin_users` 白名單管理員可上傳或刪除。
- **公開資料邊界**：匿名前台不得直接 `SELECT forms` 或讀取密碼欄位，必須透過 `list_public_forms`、`get_public_form` 與 `submit_form` RPC；活動密碼僅以 `pgcrypto` 雜湊保存。
- **開發示範模式**：未配置 Supabase 時可使用 `sessionStorage` 示範資料，但 UI 必須清楚標示，且不得將示範資料誤認為正式提交。

---

## 📋 關鍵功能開發規範

### 🔒 1. 前置隱私權條款門檻 (Privacy Consent Gate)
- 在 `/surveys/{uuid}` 載入時，必須先呈現《個資蒐集告知暨隱私權與服務條款》。
- 未勾選同意前，作答題目需保持鎖定遮罩。
- 勾選同意時觸發記錄 `started_at = new Date().toISOString()`。

### 🔐 2. 三種表單存取權限模式
- `public`：顯示於 `/surveys`。
- `public_password`：顯示於 `/surveys`，需輸入 `access_password` 驗證後方可解鎖作答。
- `unlisted`：隱藏於 `/surveys`，僅可透過 `/surveys/{uuid}` 直連。

### 🔀 3. 區段與條件式跳轉
- 問卷可使用類似 Google 表單的區段組織題目；單選題的 `field.branching` 可依選項設定 `jump`、`screenout`、`submit`，未設定的選項預設繼續填寫本區段。
- 新問卷的 `jump` 目標應指向後續 `section` 節點；舊問卷的後續題目目標仍須相容。前台維持單頁填答並以平滑捲動前往目標，不得改成每題都要按「下一步」的一題一頁流程。
- 被跳過的區段與題目必須隱藏，並清除該段既有答案且不參與必填驗證；`screenout` 不得寫入提交資料，`submit` 需經使用者確認後送出目前有效路徑。
- `submit_form` RPC 必須在資料庫端重算有效路徑、拒絕偽造的 `screenout` 提交，並只保存可到達題目的答案。

### 📬 4. 收件匣與網站內容
- 匿名使用者只能透過 `submit_contact_message` RPC 寫入聯絡訊息，不得直接讀取 `contact_messages`；查看、狀態更新與刪除必須同時通過 Auth 與 `admin_users` 白名單。
- 公開表單必須要求隱私同意，提供字數限制、蜜罐欄位與基本頻率限制，且不得在前台回傳其他訊息。
- `site_content` 只得儲存公開網站文字，前台以 `textContent` 或同等純文字方式輸出，不得提供未過濾 HTML/JavaScript 編輯與渲染。
- 靜態 HTML 必須保留預設文字，資料庫無法載入時仍可正常閱讀首頁與隱私條款。
- 預設文字定義於 `js/content-config.js`。改寫預設文字時，須把舊版放入該欄位的 `previous`，資料庫中仍等於舊預設的值才會自動改用新版；`terms.*` 條款不適用自動更新，須由管理員在後台確認。

### ✏️ 5. 表單二次編輯與「已編輯」狀態
- 後台可隨時編輯既有表單，更新時設定 `is_edited = true` 與 `updated_at`。
- 前後台需呈現「已編輯 (Edited)」標籤與修訂時間。

### 📊 6. 回應分析與動態交叉條件篩選
- 提供「摘要圖表」、「個別回應」、「明細表格」三種模式。
- 後台計算並呈現 **「全體平均作答時間」**。
- 圖表採用 **Chart.js** 或 **Recharts**，篩選器選擇（如：就讀階段=國中）時全頁其餘圖表必須**動態連動重繪**。
- 支援將目前問卷與篩選條件下的完整回應匯出為 `.xlsx`；日期與秒數須保留可排序、可計算型別，並附題目設定。工作簿僅能在已授權後台的瀏覽器端產生，不得將原始回應傳送至第三方轉檔服務。

### 🖨️ 7. 列印與單筆回應管理
- 空白表單列印入口僅能顯示於已登入的管理後台，前台問卷不得呈現列印按鈕；列印時隱藏所有 UI 操作按鈕。
- 支援單筆回應獨立檢視、一鍵列印/PDF 與單獨刪除 (`DELETE FROM form_submissions WHERE id = :id`)。

---

## 🛠️ 代碼維護與 Git 提交規範

1. **註釋與文件同步**：
   - 任何架構更動必須同步更新 [README.md](file:///Users/tofu/Documents/竹縣少代網頁/README.md)、[TERMS.md](file:///Users/tofu/Documents/竹縣少代網頁/TERMS.md) 與 [AGENTS.md](file:///Users/tofu/Documents/竹縣少代網頁/AGENTS.md)。
2. **Git Commit 訊息格式**：
   - `feat: ...` 新增功能
   - `fix: ...` 修復 Bug
   - `docs: ...` 更新說明文件
   - `style: ...` 調整 UI / CSS 樣式
