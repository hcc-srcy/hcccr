(function () {
  function normalizeBrandContent(value) {
    return String(value ?? "")
      .replace(/新竹縣\s*第\s*(?:四|4)\s*屆\s*兒童及少年諮詢代表/g, "新竹縣兒少諮詢代表")
      .replace(/新竹縣\s*第\s*(?:四|4)\s*屆\s*兒少諮詢代表/g, "新竹縣兒少諮詢代表")
      .replace(/第\s*(?:四|4)\s*屆\s*竹縣兒少代表團/g, "竹縣兒少代表團")
      .replace(/第\s*(?:四|4)\s*屆\s*兒童及少年諮詢代表/g, "兒少諮詢代表")
      .replace(/第\s*(?:四|4)\s*屆\s*兒少諮詢代表/g, "兒少諮詢代表")
      .replace(/第\s*(?:四|4)\s*屆\s*兒少代表/g, "兒少代表")
      .replace(/本\s*屆兒少代表團任期/g, "兒少代表團執行期間")
      .replace(/第\s*(?:四|4)\s*屆/g, "");
  }

  // previous：曾經使用過的預設文字。後台以往會把所有欄位一併寫入資料庫，
  // 內容若仍等於舊預設值，視為未曾編輯，改用目前的預設文字。
  const fields = [
    { group: "首頁", key: "home.announcement", label: "頂部公告", defaultValue: "兒少代表議題調查現正進行中" },
    { group: "首頁", key: "home.hero_eyebrow", label: "主視覺短標", defaultValue: "新竹縣兒少代表・竹縣兒少代表團", previous: ["讓兒少的聲音進入公共決策"] },
    { group: "首頁", key: "home.hero_title", label: "主標題", defaultValue: "新竹縣\n兒少諮詢代表", multiline: true, previous: ["新竹縣兒少諮詢代表"] },
    { group: "首頁", key: "home.hero_lead", label: "主視覺說明", defaultValue: "我們是新竹縣的兒童與少年，把校園和生活裡的真實經驗，變成新竹縣政府聽得見的提案。", rows: 3, previous: ["我們蒐集縣內兒童與少年的真實經驗，將學習、生活與權益議題整理成可被看見、被討論、被改變的提案。","我們蒐集新竹縣兒童與少年的真實經驗，將校園生活、兒少權益與公共參與議題整理成可被看見、被討論、被改變的提案。"] },
    { group: "首頁", key: "home.surveys_title", label: "調查區標題", defaultValue: "進行中的議題調查" },
    { group: "首頁", key: "home.issues_title", label: "關注議題標題", defaultValue: "新竹縣兒少關心什麼？" },
    { group: "首頁", key: "home.issue_1_title", label: "議題 1 標題", defaultValue: "校園生活" },
    { group: "首頁", key: "home.issue_1_body", label: "議題 1 說明", defaultValue: "考試評量的頻率、第八節與課後留校，還有下課和睡眠時間夠不夠。" },
    { group: "首頁", key: "home.issue_2_title", label: "議題 2 標題", defaultValue: "學生權益" },
    { group: "首頁", key: "home.issue_2_body", label: "議題 2 說明", defaultValue: "學校的懲處規定是否明確、符合比例，被處分時能不能申訴。" },
    { group: "首頁", key: "home.issue_3_title", label: "議題 3 標題", defaultValue: "公共參與" },
    { group: "首頁", key: "home.issue_3_body", label: "議題 3 說明", defaultValue: "跟兒少有關的政策，在決定之前有沒有先問過兒少。" },
    { group: "首頁", key: "home.stats_open_label", label: "統計｜開放中調查標籤", defaultValue: "開放中的調查" },
    { group: "首頁", key: "home.stats_responses_label", label: "統計｜累積回應標籤", defaultValue: "累積回應人次" },
    { group: "首頁", key: "home.stats_proposals_label", label: "統計｜提案標籤", defaultValue: "追蹤中的提案" },
    { group: "首頁", key: "home.team_title", label: "團隊預覽標題", defaultValue: "現任新竹縣兒少代表", previous: ["由兒少組成，為兒少發聲"] },
    { group: "首頁", key: "home.cta_title", label: "參與方式標題", defaultValue: "除了填調查，你還可以", previous: ["從一份問卷，開始讓改變發生。"] },
    { group: "首頁", key: "home.action_1_body", label: "參與方式 1｜寫訊息", defaultValue: "遇到不合理的事，直接寫給我們。" },
    { group: "首頁", key: "home.action_2_body", label: "參與方式 2｜看提案", defaultValue: "看縣府回應了什麼、結果如何。" },
    { group: "首頁", key: "home.action_3_body", label: "參與方式 3｜當代表", defaultValue: "了解遴選，為新竹縣兒少發聲。" },
    { group: "首頁", key: "home.footer_description", label: "頁尾組織說明", defaultValue: "本網站由新竹縣兒少諮詢代表維運，受新竹縣政府社會處指導。", rows: 2 },
    { group: "調查總覽頁", key: "surveys.lead", label: "頁面說明", defaultValue: "花幾分鐘，說說你在新竹縣上學和生活的真實情況。" },
    { group: "調查總覽頁", key: "surveys.faq_title", label: "常見問題｜標題", defaultValue: "填答前，你可能想知道" },
    { group: "調查總覽頁", key: "surveys.faq_q1", label: "常見問題 1｜問題", defaultValue: "我填的答案會被看到我是誰嗎？" },
    { group: "調查總覽頁", key: "surveys.faq_a1", label: "常見問題 1｜回答", defaultValue: "大部分調查都是匿名填答，除非題目特別註明需要留下聯絡方式。公開的統計結果只會呈現去識別化的整體數據，不會揭露個別填答者身分。", rows: 3 },
    { group: "調查總覽頁", key: "surveys.faq_q2", label: "常見問題 2｜問題", defaultValue: "填一份調查大概要花多久時間？" },
    { group: "調查總覽頁", key: "surveys.faq_a2", label: "常見問題 2｜回答", defaultValue: "通常 5 到 10 分鐘，每份調查都會標示預估時間。" },
    { group: "調查總覽頁", key: "surveys.faq_q3", label: "常見問題 3｜問題", defaultValue: "可以中途離開或不填某些題目嗎？" },
    { group: "調查總覽頁", key: "surveys.faq_a3", label: "常見問題 3｜回答", defaultValue: "可以。沒有標示 * 的題目都能跳過；中途關閉頁面，答案不會被保存，也不會計入統計，建議一次填完。", rows: 3 },
    { group: "調查總覽頁", key: "surveys.faq_q4", label: "常見問題 4｜問題", defaultValue: "調查結果之後會用來做什麼？" },
    { group: "調查總覽頁", key: "surveys.faq_a4", label: "常見問題 4｜回答", defaultValue: "新竹縣兒少代表會把結果整理成統計報告，作為向新竹縣政府相關單位提案的依據，並在委員會議中提出討論。", rows: 3 },

    { group: "聯絡頁", key: "contact.title", label: "頁面標題", defaultValue: "聯絡我們" },
    { group: "聯絡頁", key: "contact.lead", label: "頁面說明", defaultValue: "遇到不合理的事，或有想改變的地方，直接寫給新竹縣兒少代表。", rows: 3, previous: ["如有調查、兒少權益議題、資料權利或網站使用問題，可透過下方表單聯絡。", "如想反映新竹縣校園生活、兒少權益、公共參與或議題調查相關問題，可透過下方表單聯絡新竹縣兒少代表。", "想反映新竹縣校園生活、兒少權益或公共參與的意見，都可以直接告訴新竹縣兒少代表。"] },
    { group: "聯絡頁", key: "contact.privacy_note", label: "聯絡資料說明", defaultValue: "姓名、Email 與訊息僅用於處理本次聯絡，不會公開或用於行銷。", rows: 2 },

    { group: "隱私與條款", key: "terms.revision", label: "修訂日期", defaultValue: "最新版本修訂日期：2026 年 12 月 7 日" },
    { group: "隱私與條款", key: "terms.notice", label: "頁首隱私承諾", defaultValue: "我們採取資料最小化原則，不販售資料、不設置廣告追蹤器，公開成果僅呈現去識別化統計。", rows: 2 },
    { group: "隱私與條款", key: "terms.intro_1", label: "總說第一段", defaultValue: "歡迎存取「新竹縣兒少諮詢代表官方網站」（以下簡稱「本網站」）。本網站由新竹縣兒少諮詢代表負責維運管理，並受新竹縣政府社會處指導。", rows: 3 },
    { group: "隱私與條款", key: "terms.intro_2", label: "總說第二段", defaultValue: "本網站主要用於辦理縣內不定期兒少權益專題調查。本政策說明我們如何蒐集、處理、利用與保護資料，以及您依法可行使的權利。", rows: 3 },
    { group: "隱私與條款", key: "terms.scope", label: "一、適用範圍", defaultValue: "本政策適用於您在本網站首頁、議題調查總覽、個別調查問卷及聯絡頁所進行的瀏覽、填答與訊息提交行為。", rows: 5 },
    { group: "隱私與條款", key: "terms.survey_collection", label: "調查蒐集項目", defaultValue: "題目回答內容；依問卷需要選填學校、年級或年齡區間" },
    { group: "隱私與條款", key: "terms.survey_purpose", label: "調查資料用途", defaultValue: "產出去識別化統計，作為提案與倡議依據" },
    { group: "隱私與條款", key: "terms.timing_collection", label: "填答歷程蒐集項目", defaultValue: "開始時間、送出時間、作答費時" },
    { group: "隱私與條款", key: "terms.timing_purpose", label: "填答歷程用途", defaultValue: "評估題目設計與辨識異常提交" },
    { group: "隱私與條款", key: "terms.contact_collection", label: "聯絡表單蒐集項目", defaultValue: "姓名、電子郵件、主旨與訊息內容" },
    { group: "隱私與條款", key: "terms.contact_purpose", label: "聯絡資料用途", defaultValue: "處理詢問、資料權利申請並回覆提交者" },
    { group: "隱私與條款", key: "terms.admin_collection", label: "後台認證蒐集項目", defaultValue: "授權管理員電子郵件" },
    { group: "隱私與條款", key: "terms.admin_purpose", label: "後台認證用途", defaultValue: "Magic Link 免密碼登入及白名單驗證" },
    { group: "隱私與條款", key: "terms.branching", label: "條件式路徑說明", defaultValue: "若問卷依區段或條件式跳轉設定判定為「結束且不納入統計」，該次尚未送出的回答不會寫入資料庫。若填答者確認「結束並送出」，系統只保存實際填寫路徑上的答案，被跳過區段與題目的內容不會納入提交。", rows: 4 },
    { group: "隱私與條款", key: "terms.guarantee_1", label: "隱私承諾 1", defaultValue: "不販售或出租資料：不將個人資料販售、出租或交換予商業廣告機構。" },
    { group: "隱私與條款", key: "terms.guarantee_2", label: "隱私承諾 2", defaultValue: "不設置廣告追蹤器：不安裝 Meta Pixel、Google Analytics 等跨站行為追蹤工具。" },
    { group: "隱私與條款", key: "terms.guarantee_3", label: "隱私承諾 3", defaultValue: "不公開原始個資：調查成果一律以去識別化圖表或統計公開。" },
    { group: "隱私與條款", key: "terms.storage", label: "四、Cookie 與本機儲存", defaultValue: "一般訪客瀏覽、填答或提交聯絡表單時，不寫入任何行銷、追蹤或廣告用途 Cookie。僅於管理員登入時，使用瀏覽器儲存空間暫存必要的授權狀態。開發示範模式產生的測試資料僅暫存於目前分頁的工作階段，關閉分頁後即失效。", rows: 4 },
    { group: "隱私與條款", key: "terms.service_github", label: "GitHub Pages 說明", defaultValue: "提供 HTML、CSS、JavaScript 與公開圖片的靜態網站託管，並可透過自訂網域 hcccr.bond 對外提供服務；GitHub Pages 不作為調查回答或聯絡訊息資料庫。" },
    { group: "隱私與條款", key: "terms.service_supabase", label: "Supabase 說明", defaultValue: "提供 PostgreSQL 資料庫、驗證與檔案儲存，並透過 Row Level Security 控管問卷回應、聯絡訊息與後台內容的存取權限。經代表同意公開的介紹照片，會存放於公開讀取但僅限管理員上傳的專用空間。" },
    { group: "隱私與條款", key: "terms.service_resend", label: "Resend 說明", defaultValue: "僅用於管理員 Magic Link、系統通知及經主動同意的調查通知。" },
    { group: "隱私與條款", key: "terms.service_qr", label: "QR Code 服務說明", defaultValue: "僅於管理員主動產生調查固定網址 QR Code 時傳送該公開網址；不會傳送填答或聯絡內容。" },
    { group: "隱私與條款", key: "terms.service_jsdelivr", label: "jsDelivr 說明", defaultValue: "用於載入 Supabase 官方瀏覽器套件、圖示、後台統計圖表與 Excel 工作簿產生程式。Excel 檔案僅在已授權管理員的瀏覽器中產生，不會將原始回應傳送至 jsDelivr。", rows: 3 },
    { group: "隱私與條款", key: "terms.children", label: "六、未成年人保護", defaultValue: "多數調查提供匿名填寫，且不強制要求超出研究目的所需的資料。學校、年級等欄位將明確標示是否選填及統計用途。填答者應避免在自由文字欄位提供姓名、班級、電話等可直接識別個人的資訊。", rows: 4 },
    { group: "隱私與條款", key: "terms.retention", label: "七、資料保留與刪除", defaultValue: "調查資料於兒少代表團執行期間及議題倡議必要期間內保存。聯絡訊息保留至本次事項處理完畢及必要稽核期間，後續由管理團隊刪除。授權管理員得因統計、倡議與內部稽核需要匯出 Excel，並應妥善保管。", rows: 4 },
    { group: "隱私與條款", key: "terms.rights", label: "八、當事人權利", defaultValue: "依《個人資料保護法》第 3 條，您得請求查詢、閱覽、複製、更正、停止蒐集處理利用或刪除資料。如需行使權利，請透過網站聯絡表單提出申請，我們會在確認身分與回應識別資訊後辦理。", rows: 4 },
    { group: "隱私與條款", key: "terms.indexing", label: "九、搜尋引擎收錄", defaultValue: "搜尋引擎僅可收錄公開網站頁面及目前開放的公開問卷。為改善公開資訊的可發現性，部署時會為公開列表中的問卷產生靜態入口；入口僅包含已公開的問卷標題、說明、類別與日期，不包含問卷回答或聯絡資訊。管理後台、個別回應、代表個人頁、含權杖的聯絡對話頁、未列出的問卷、密碼保護問卷及管理員列印頁均設定為不收錄；sitemap 與 RSS 只包含目前開放的公開問卷標題、說明與網址。", rows: 5 },
    { group: "隱私與條款", key: "terms.changes", label: "十、條款修訂", defaultValue: "本政策得因法令、兒少代表團運作或技術變更修訂。修訂後版本將發布於本頁，重大異動另於首頁公告。" },
    { group: "隱私與條款", key: "terms.publisher", label: "發布單位", defaultValue: "新竹縣兒少諮詢代表" },

    { group: "代表介紹頁", key: "team.hero_title", label: "主標題", defaultValue: "新竹縣\n兒少諮詢代表", multiline: true, previous: ["新竹縣兒少諮詢代表"] },
    { group: "代表介紹頁", key: "team.hero_lead", label: "主視覺說明", defaultValue: "我們和你一樣，在新竹縣上學、生活、長大。", rows: 3, previous: ["我們是一群由新竹縣兒童與少年組成的諮詢代表，透過調查、討論與提案，把生活中的真實經驗帶進縣府的決策現場。", "我們是一群由新竹縣兒童與少年組成、受新竹縣政府社會處指導的諮詢代表，透過調查、討論與提案，把生活中的真實經驗帶進公共決策現場。", "由新竹縣的兒童與少年組成，受新竹縣政府社會處指導，把生活中的真實經驗帶進公共決策。"] },
    { group: "代表介紹頁｜角色說明", key: "team.about_title", label: "標題", defaultValue: "新竹縣兒少代表是什麼？" },
    { group: "代表介紹頁｜角色說明", key: "team.about_body_1", label: "第一段", defaultValue: "新竹縣兒少代表是由縣內不同地區、學校與年齡層的兒童及少年組成的諮詢團隊，代表新竹縣兒少參與公共政策討論。", rows: 4, previous: ["新竹縣兒少代表的正式名稱為「新竹縣兒少諮詢代表」，也常稱為竹縣兒少代表團。代表由新竹縣內不同地區、學校與年齡層的兒童及少年組成，受新竹縣政府社會處指導，提供兒少觀點並參與公共政策討論。", "新竹縣兒少代表的正式名稱為「新竹縣兒少諮詢代表」，也稱為竹縣兒少代表團，由縣內不同地區、學校與年齡層的兒童及少年組成，受新竹縣政府社會處指導。"] },
    { group: "代表介紹頁｜角色說明", key: "team.about_body_2", label: "第二段", defaultValue: "《兒童及少年福利與權益保障法》第 10 條規定，主管機關研議、諮詢及推動兒少福利政策時，應邀集兒童及少年代表參與。", rows: 4, previous: ["我們透過議題調查、訪談、討論與提案蒐集真實經驗，關注校園生活、學生權益、兒童權利公約與兒少公共參與，將整理後的意見向新竹縣政府相關局處提出，並持續追蹤政策回應。", "我們透過議題調查、訪談與提案，關注新竹縣兒少的校園生活、學生權益與公共參與，向新竹縣政府相關局處提出建議，並持續追蹤政策回應。"] },
    { group: "代表介紹頁｜工作方式", key: "team.flow_title", label: "標題", defaultValue: "兒少代表怎麼工作？" },
    { group: "代表介紹頁｜工作方式", key: "team.flow_1_title", label: "步驟 1 標題", defaultValue: "蒐集" },
    { group: "代表介紹頁｜工作方式", key: "team.flow_1_body", label: "步驟 1 說明", defaultValue: "用調查和訪談，聽見不同學校與地區的經驗。" },
    { group: "代表介紹頁｜工作方式", key: "team.flow_2_title", label: "步驟 2 標題", defaultValue: "討論" },
    { group: "代表介紹頁｜工作方式", key: "team.flow_2_body", label: "步驟 2 說明", defaultValue: "找出共同的問題，想出具體可行的做法。" },
    { group: "代表介紹頁｜工作方式", key: "team.flow_3_title", label: "步驟 3 標題", defaultValue: "提案" },
    { group: "代表介紹頁｜工作方式", key: "team.flow_3_body", label: "步驟 3 說明", defaultValue: "在委員會議提出，請相關局處回應。" },
    { group: "代表介紹頁｜工作方式", key: "team.flow_4_title", label: "步驟 4 標題", defaultValue: "追蹤" },
    { group: "代表介紹頁｜工作方式", key: "team.flow_4_body", label: "步驟 4 說明", defaultValue: "公開每項提案的進度和最後結果。" },
    { group: "代表介紹頁", key: "team.team_title", label: "團隊區標題", defaultValue: "代表名單", previous: ["兒少諮詢代表"] },
    { group: "代表介紹頁｜常見問題", key: "team.faq_title", label: "標題", defaultValue: "兒少代表常見問題", previous: ["關於新竹縣兒少代表"] },
    { group: "代表介紹頁｜常見問題", key: "team.faq_q1", label: "問題 1", defaultValue: "兒少代表和學生會有什麼不同？", previous: ["新竹縣兒少代表是什麼？", "新竹縣兒少代表和新竹縣兒少諮詢代表一樣嗎？"] },
    { group: "代表介紹頁｜常見問題", key: "team.faq_a1", label: "回答 1", defaultValue: "學生會處理自己學校的事務；兒少代表關注的是全縣兒少共同面對的政策，並由縣府主管機關邀集參與討論。", rows: 3, previous: ["新竹縣兒少代表的正式名稱為新竹縣兒少諮詢代表，由縣內兒童與少年組成，受新竹縣政府社會處指導，提供兒少觀點並參與公共政策討論。", "一樣。「新竹縣兒少代表」是常用的簡稱，正式名稱為「新竹縣兒少諮詢代表」，團隊也稱為「竹縣兒少代表團」。"] },
    { group: "代表介紹頁｜常見問題", key: "team.faq_q2", label: "問題 2", defaultValue: "兒少代表可以直接決定政策嗎？", previous: ["新竹縣兒少代表會做哪些事？"] },
    { group: "代表介紹頁｜常見問題", key: "team.faq_a2", label: "回答 2", defaultValue: "不行。兒少代表的角色是諮詢，負責提出意見與建議，由主管機關評估後決定是否採納。", rows: 3, previous: ["代表透過議題調查、訪談、討論與提案蒐集兒少經驗，整理校園生活、兒少權益及公共參與議題，並向新竹縣政府相關局處提出建議與追蹤回應。", "我們透過議題調查、訪談與討論蒐集兒少經驗，整理成校園生活、兒少權益與公共參與的提案，向新竹縣政府相關局處提出建議並追蹤回應。"] },
    { group: "代表介紹頁｜常見問題", key: "team.faq_q3", label: "問題 3", defaultValue: "不是代表，也能向新竹縣兒少代表反映意見嗎？", previous: ["如何向新竹縣兒少代表反映意見？"] },
    { group: "代表介紹頁｜常見問題", key: "team.faq_a3", label: "回答 3", defaultValue: "可以。填寫議題調查，或用聯絡表單寫下你遇到的事都行；聯絡訊息只有授權管理員能讀取。", rows: 3, previous: ["你可以參與網站上的公開議題調查，或使用聯絡表單反映新竹縣校園生活、兒少權益與公共參與相關意見。聯絡訊息僅由授權管理員讀取。", "可以填寫網站上的公開議題調查，或使用聯絡表單直接告訴我們。聯絡訊息只有授權管理員能讀取。"] },
    { group: "代表介紹頁", key: "team.cta_title", label: "加入我們標題", defaultValue: "怎麼成為兒少代表？", previous: ["有想讓我們知道的事嗎？"] },
    { group: "代表介紹頁", key: "team.join_body", label: "加入我們說明", defaultValue: "新竹縣兒少代表的遴選與補選消息，會公告在本站首頁。想了解資格與時程，可以先寫訊息問我們。", rows: 3 },

    { group: "兒童權利公約頁", key: "team.rights_title", label: "主標題", defaultValue: "兒童權利公約\n（CRC）是什麼？", multiline: true, previous: ["兒童權利公約（CRC）是什麼？"] },
    { group: "兒童權利公約頁", key: "team.rights_intro", label: "主視覺說明", defaultValue: "《兒童權利公約》是聯合國通過的國際人權公約，保障每一位未滿 18 歲的人。", rows: 4, previous: ["《兒童權利公約》是聯合國於 1989 年通過的國際人權公約，台灣已於 2014 年制定施行法，將公約內容國內法化。公約以「兒童」泛指未滿十八歲之人，並確立四項一般性原則，做為理解與落實所有兒童權利的基礎。"] },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_intro_kid", label: "主視覺說明（兒童版）", defaultValue: "《兒童權利公約》是全世界許多國家說好，要一起保護小朋友的約定。只要你還沒滿 18 歲，它就跟你有關。", rows: 4, previous: ["《兒童權利公約》是全世界國家說好要一起保護所有小朋友的約定。台灣也答應要遵守，所以只要是跟你有關的事，像是上學、看病、放學後要做什麼，政府和大人都要把你的想法放在心上。"] },
    { group: "兒童權利公約頁", key: "team.rights_principles_title", label: "四項原則｜標題", defaultValue: "大人要遵守的四項原則" },
    { group: "兒童權利公約頁", key: "team.rights_principle_1_title", label: "原則一標題", defaultValue: "禁止歧視原則" },
    { group: "兒童權利公約頁", key: "team.rights_principle_1_body", label: "原則一說明", defaultValue: "每個兒童都應享有公約保障的權利，不因種族、性別、身心狀況、家庭背景或其他身分而受到差別對待。", rows: 3 },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_principle_1_title_kid", label: "原則一標題（兒童版）", defaultValue: "每個人都一樣重要" },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_principle_1_body_kid", label: "原則一說明（兒童版）", defaultValue: "不管你是男生還是女生、皮膚是什麼顏色、家裡有沒有錢、身體有沒有不方便，你都應該被公平對待，沒有人可以因為這樣就欺負你或看不起你。", rows: 3 },
    { group: "兒童權利公約頁", key: "team.rights_principle_2_title", label: "原則二標題", defaultValue: "兒童最佳利益原則" },
    { group: "兒童權利公約頁", key: "team.rights_principle_2_body", label: "原則二說明", defaultValue: "所有與兒童有關的行動，無論由公部門、法院或立法機關作成，都應以兒童的最佳利益為優先考量。", rows: 3 },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_principle_2_title_kid", label: "原則二標題（兒童版）", defaultValue: "大人做決定要先想到你" },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_principle_2_body_kid", label: "原則二說明（兒童版）", defaultValue: "不管是學校、法院還是政府，只要是在做跟你有關的決定，都要先想「這樣做對小朋友好不好」，而不是只想大人方不方便。", rows: 3 },
    { group: "兒童權利公約頁", key: "team.rights_principle_3_title", label: "原則三標題", defaultValue: "生存與發展權" },
    { group: "兒童權利公約頁", key: "team.rights_principle_3_body", label: "原則三說明", defaultValue: "國家應盡最大可能，確保每個兒童的存活與身心健全發展。", rows: 3, previous: ["兒童享有與生俱來的生存權，國家應盡最大可能確保兒童的存活與健全發展，包含身心、社會與教育各層面。"] },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_principle_3_title_kid", label: "原則三標題（兒童版）", defaultValue: "讓你平安長大", previous: ["你有權利健康長大"] },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_principle_3_body_kid", label: "原則三說明（兒童版）", defaultValue: "政府和大人要盡全力，讓你平安地活著，身體和心裡都能好好長大。", rows: 3, previous: ["你有權利活著、吃飽、看醫生，也有權利上學、玩耍、學習新東西，讓自己身體和心理都可以好好長大。"] },
    { group: "兒童權利公約頁", key: "team.rights_principle_4_title", label: "原則四標題", defaultValue: "尊重兒童意見" },
    { group: "兒童權利公約頁", key: "team.rights_principle_4_body", label: "原則四說明", defaultValue: "對攸關自身的事務，兒童有權表達意見；決策者應依其年齡與成熟度給予適當重視。", rows: 3, previous: ["凡是能夠形成自己意見的兒童，應有權就攸關自身的事務自由表達意見，且該意見應依其年齡與成熟度受到應有的重視。"] },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_principle_4_title_kid", label: "原則四標題（兒童版）", defaultValue: "你的意見值得被聽見" },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_principle_4_body_kid", label: "原則四說明（兒童版）", defaultValue: "大人在做跟你有關的決定以前，要先聽你怎麼想，而且認真考慮。", rows: 3, previous: ["只要是跟你有關的事，你都可以說出自己的想法，大人也應該認真聽，並且看你的年紀來決定要有多重視你說的話。"] },
    { group: "兒童權利公約頁", key: "team.rights_categories_title", label: "四大類別｜標題", defaultValue: "每個兒少都擁有的四大權利", previous: ["除了一般性原則，公約還保障哪些權利？", "公約保障的四大權利"] },
    { group: "兒童權利公約頁", key: "team.rights_category_1_title", label: "類別一標題", defaultValue: "生存權" },
    { group: "兒童權利公約頁", key: "team.rights_category_1_body", label: "類別一說明", defaultValue: "充足的飲食、乾淨的水、醫療照顧，以及安全的住所。", rows: 3, previous: ["包含生命、醫療、營養與適當生活水準等基本需求，確保每個兒童都能健康地成長。"] },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_category_1_title_kid", label: "類別一標題（兒童版）", defaultValue: "活下去、健康長大的權利" },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_category_1_body_kid", label: "類別一說明（兒童版）", defaultValue: "像是吃得飽、喝乾淨的水、生病可以看醫生，這些都是你本來就應該擁有的。", rows: 3 },
    { group: "兒童權利公約頁", key: "team.rights_category_2_title", label: "類別二標題", defaultValue: "發展權" },
    { group: "兒童權利公約頁", key: "team.rights_category_2_body", label: "類別二說明", defaultValue: "受教育、休息、遊戲，以及參加藝文與休閒活動。", rows: 3, previous: ["包含受教育、休閒娛樂、參與文化生活與資訊近用，協助兒童發揮潛能。"] },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_category_2_title_kid", label: "類別二標題（兒童版）", defaultValue: "學習與玩樂的權利" },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_category_2_body_kid", label: "類別二說明（兒童版）", defaultValue: "你有權利去上學、看書、玩遊戲、參加喜歡的活動，讓自己越來越厲害。", rows: 3 },
    { group: "兒童權利公約頁", key: "team.rights_category_3_title", label: "類別三標題", defaultValue: "保護權" },
    { group: "兒童權利公約頁", key: "team.rights_category_3_body", label: "類別三說明", defaultValue: "遠離暴力、虐待、剝削與網路傷害，在家庭和學校都安全。", rows: 3, previous: ["免於受到暴力、虐待、剝削、歧視與不當對待，在家庭、學校與網路環境中都受到保障。"] },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_category_3_title_kid", label: "類別三標題（兒童版）", defaultValue: "不被欺負、不受傷害的權利" },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_category_3_body_kid", label: "類別三說明（兒童版）", defaultValue: "不管在家裡、學校還是網路上，都沒有人可以打你、罵你、傷害你，或是強迫你做不想做的事。", rows: 3 },
    { group: "兒童權利公約頁", key: "team.rights_category_4_title", label: "類別四標題", defaultValue: "參與權" },
    { group: "兒童權利公約頁", key: "team.rights_category_4_body", label: "類別四說明", defaultValue: "說出想法、加入社團、取得資訊，參與社會生活。", rows: 3, previous: ["有權表達意見、結社與獲取資訊，並讓攸關自身的意見在決策過程中受到重視。"] },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_category_4_title_kid", label: "類別四標題（兒童版）", defaultValue: "說出想法的權利" },
    { group: "兒童權利公約頁｜兒童版", key: "team.rights_category_4_body_kid", label: "類別四說明（兒童版）", defaultValue: "你可以加入喜歡的社團、分享你的想法，也可以知道跟你有關的消息。", rows: 3, previous: ["你可以說出你的意見、加入喜歡的社團，也有權利知道跟你有關的事情，讓你的聲音被聽到。"] },
    { group: "兒童權利公約頁", key: "team.rights_timeline_title", label: "時程｜標題", defaultValue: "公約在台灣的重要時程" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_1_date", label: "時程1｜日期", defaultValue: "1989.11.20" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_1_body", label: "時程1｜說明", defaultValue: "聯合國大會通過《兒童權利公約》。" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_2_date", label: "時程2｜日期", defaultValue: "1990.09.02" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_2_body", label: "時程2｜說明", defaultValue: "公約正式生效，成為國際間共識度最高的人權公約之一。" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_3_date", label: "時程3｜日期", defaultValue: "2014.11.20" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_3_body", label: "時程3｜說明", defaultValue: "台灣開始施行《兒童權利公約施行法》。", previous: ["台灣施行《兒童權利公約施行法》，公約內容具國內法律效力。"] },
    { group: "兒童權利公約頁", key: "team.rights_timeline_4_date", label: "時程4｜日期", defaultValue: "2017" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_4_body", label: "時程4｜說明", defaultValue: "舉辦首次國家報告國際審查，落實情形接受國際專家檢視。" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_5_date", label: "時程5｜日期", defaultValue: "持續進行" },
    { group: "兒童權利公約頁", key: "team.rights_timeline_5_body", label: "時程5｜說明", defaultValue: "政府每 5 年提出一次國家報告，持續檢討公約落實情形。" },
    { group: "兒童權利公約頁", key: "team.rights_faq_title", label: "常見問題｜標題", defaultValue: "兒童權利常見問題", previous: ["關於兒童權利，你可能想知道"] },
    { group: "兒童權利公約頁", key: "team.rights_faq_q1", label: "常見問題1｜問題", defaultValue: "兒童權利公約在台灣真的有法律效力嗎？" },
    { group: "兒童權利公約頁", key: "team.rights_faq_a1", label: "常見問題1｜回答", defaultValue: "有。依施行法第 2 條，公約揭示保障及促進兒童及少年權利之規定，具有國內法律效力；各級政府機關行使職權都應符合公約規定。", rows: 3 },
    { group: "兒童權利公約頁", key: "team.rights_faq_q2", label: "常見問題2｜問題", defaultValue: "《兒童權利公約》和《兒少權法》有什麼不同？", previous: ["我還沒滿 18 歲，這些權利跟我有關係嗎？"] },
    { group: "兒童權利公約頁", key: "team.rights_faq_a2", label: "常見問題2｜回答", defaultValue: "公約是國際人權公約，透過施行法在台灣適用；《兒童及少年福利與權益保障法》是台灣自己制定的法律，具體規定福利、保護措施與主管機關的責任。", rows: 3, previous: ["有關係。公約所稱兒童泛指未滿 18 歲之人，你在學校、家庭與社區生活中所享有的表意、參與與受保護權利，都受到公約與國內法保障。"] },
    { group: "兒童權利公約頁", key: "team.rights_faq_q3", label: "常見問題3｜問題", defaultValue: "權利受到侵害時，可以找誰？", previous: ["如果覺得自己的意見沒有被重視，可以怎麼做？"] },
    { group: "兒童權利公約頁", key: "team.rights_faq_a3", label: "常見問題3｜回答", defaultValue: "可以先找信任的家長、老師或輔導室。遇到暴力、虐待或其他危險時，請撥打 24 小時的 113 保護專線；緊急時撥打 110。若是想改變制度，可以寫給新竹縣兒少代表。", rows: 3, previous: ["可以先跟導師、輔導室或家長反映，也歡迎直接透過聯絡表單告訴兒少諮詢代表；我們會將蒐集到的意見整理成具體提案，向縣府倡議改善。", "可以先跟導師、輔導室或家長反映，也歡迎直接透過聯絡表單告訴兒少諮詢代表；我們會將蒐集到的意見整理成具體提案，向新竹縣政府相關局處倡議改善。"] },
    { group: "兒童權利公約頁", key: "team.rights_resources_title", label: "延伸閱讀｜標題", defaultValue: "公約全文與官方資料", previous: ["想讀公約全文或官方資料？"] },
    { group: "兒童權利公約頁", key: "team.rights_resource_1_title", label: "延伸閱讀1｜標題", defaultValue: "衛生福利部｜聯合國兒童權利公約資訊網" },
    { group: "兒童權利公約頁", key: "team.rights_resource_1_body", label: "延伸閱讀1｜說明", defaultValue: "公約中文全文、兒童版說明與國家報告審查資訊。" },
    { group: "兒童權利公約頁", key: "team.rights_resource_2_title", label: "延伸閱讀2｜標題", defaultValue: "國家人權委員會｜兒童權利公約專頁" },
    { group: "兒童權利公約頁", key: "team.rights_resource_2_body", label: "延伸閱讀2｜說明", defaultValue: "國家人權委員會對公約落實情形的獨立評估意見。" },
  ];

  window.HCCCR_CONTENT_NORMALIZE = normalizeBrandContent;
  window.HCCCR_CONTENT_FIELDS = fields;
  window.HCCCR_CONTENT_DEFAULTS = Object.fromEntries(fields.map((field) => [field.key, normalizeBrandContent(field.defaultValue)]));

  const previousDefaults = new Map(fields.filter((field) => field.previous).map((field) => [field.key, new Set(field.previous.map(normalizeBrandContent))]));
  window.HCCCR_CONTENT_RESOLVE = function resolveContent(stored) {
    const resolved = { ...window.HCCCR_CONTENT_DEFAULTS };
    Object.entries(stored || {}).forEach(([key, value]) => {
      const normalized = normalizeBrandContent(value);
      if (!previousDefaults.get(key)?.has(normalized)) resolved[key] = normalized;
    });
    return resolved;
  };
})();
