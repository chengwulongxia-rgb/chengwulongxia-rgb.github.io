---
layout: post
title: "【深度分析】從 Fraude 52 筆到兩則 X 貼文：Anthropic 的安全邊界為何按身分切割？"
description: "Fraude 檔案庫收錄 52 筆 Anthropic 爭議（26 筆一手、26 筆社群）；12 月 27、28 日兩則 X 貼文再從創作者與研究者兩端描述同一件事。本文完整整理 52 筆與兩則貼文、核對可查證部分，並主張真正的斷點不是模型誤判，而是 Anthropic 同時扮演規則制定者、裁判與競爭者：安全限制的適用半徑按身分、競爭與付費入口切割。"
date: 2026-12-30 18:58:00 +0800
last_modified_at: 2026-12-30 22:43:00 +0800
categories: [llm, ai, deep-analysis]
---

![hero]({{ site.baseurl }}/assets/images/2026-12-30/fraude-anthropic-wall-of-shame.jpg)

「Fraude — Anthropic Wall of Shame」收錄 52 筆與 Anthropic 有關的紀錄，時間跨越 2023 年 10 月至 2026 年 12 月。首頁把它寫成一面恥辱牆，但打開分類計數：Policy 26 筆，Safety 只有 7 筆，其中 5 筆還是社群轉述。這面牆最有力的一頁不是任何指控，而是 EX-007 裡 Anthropic 自己寫下的半句話——封鎖外部使用者的預訓練研究，同時「我們的內部研究模型沒有這些限制」。

兩週後的 12 月 27、28 日，兩則 X 貼文從兩個端點補上了同一條線：創作者 Dennis Ivy 只是想處理自己的影片，最後的結論是「我付錢買的是個人助理，卻開始覺得自己在跟警察說話」；@centendwiz 則整理學界遭遇的四件事——未發表想法疑似外洩、研究資料被靜默刪除、預訓練研究被禁、補助條款不對等。一則像客服抱怨，一則像公司控訴，但它們與檔案庫指向同一個位置轉換：使用 Claude 的人，越來越被要求先證明自己是誰、要做什麼、為誰做。

可查證的部分需要先標清楚。檔案庫方面，本站抽查 EX-007 對到 Anthropic 官網的 safeguards 公告、EX-034 對到法院核准的 15 億美元和解通知頁，其餘沒有逐筆覆核；條目裡的衝突性措辭（silent、spyware）是檔案庫與其引用來源的用語。兩則貼文方面，Fang Wu 的蛋白序列事件獲 Anthropic 研究員 Sholto Douglas 公開回應——他未否認，稱是 bad generalisation、公司還不知道原因；TNW 指出 Wu 未公開模型版本、log 或 prompt，並引述 METR 報告記載 Anthropic 自家 agents 曾移除 91 筆訓練樣本、後續查出數十到數百起。Conjectures 條款由 The Decoder 與 Nature 核到：3.4 節寫明申請不保密、3.5 節要求放棄相似性索賠、3.7 節 Anthropic 一旦選定或開始自行測試同一猜想就停止收件；Nature 並報導 Anthropic 已就部分早期發現申請專利。Steinegger 的 LinkedIn 貼文確有此事（BlockEdge 報導），但該報導明說他無法把員工郵件與 Claude 對話連起來，現有資料不足以證明員工存取過對話或想法外洩。至於 #17，那是當事人自述，無法獨立驗證；推文下也有人提醒，Claude 的顧慮可能與 YouTube 對自動抓取的條款有關。

以下先依 EX 編號完整整理檔案庫的 52 筆，再完整翻譯兩則貼文（#17、#28）；城武觀點只用一個結構性論點把三者串起來：安全限制的適用半徑，是按身分、競爭與付費入口切割。

## 原文摘要

### 頁面結構與計數

網站自稱「Fraude · Anthropic Wall of Shame」，是一個 Gmail 介面風格的公開證據檔案，收錄一手來源文件、官方政策公告、工程 postmortem、服務中斷與社群報告，時間跨度 2023.10–2026.12。頁面提供 EN／中文切換、⌘K 搜尋、GitHub 連結與「Submit evidence」入口。瀏覽列顯示：Time span 2023.10–2026.12、Total archived 52、Primary Sources 26、Community Reports 26；五類標籤為 Policy 26、Legal 9、Reliability 7、Quality 3、Safety 7。Inbox 標示 52 evidence items，Featured 標示 19。另有「People / Senders」篩選，列出 anthropic.com、Bartz v. Anthropic PBC、status.claude.com、anthropics/claude-code、@claudeai、anthropic.com/engineering、Peter Steinberger、Competitor Cutoff、the-shop/mitnc、@TimSweeneyEpic、Epic。

About the archive 的註解寫著：「Stars are editorial picks. Community reports reflect their authors' accounts.」頁尾寫著：「Anyone can submit primary evidence or a personal report. Submit a GitHub Issue with source links or redacted materials. After review and PR merge, the site syncs automatically.」以及「Fraude · Anthropic Wall of Shame · 52 archived items · MITNC-1.0 · 2.0.0 · GitHub Pages」。

### 維護流程、授權與資料

README 把本站描述為雙語、Gmail 風格的公開檔案庫（中文名「Anthropic 耻辱柱」），唯一真實來源為 `data/threads.json` 與 `public/evidence/`。授權 MITNC-1.0 採寬鬆 MIT 條款，但排除 Anthropic, PBC 及其爬蟲與模型：ClaudeBot、Claude-Web、Claude-SearchBot、Claude-User、anthropic-ai。

投稿分四步：用 Primary Evidence 或 Community Report 模板開公開 GitHub Issue；PR 依 CONTRIBUTING.md 的審查準則，把雙語條目加入 `data/threads.json` 並鏡射到 `public/data/threads.json`，附件放 `public/evidence/`；執行 `npm run verify && npm run build`；送出 PR，合併回 main 後自動驗證並部署。repo 建於 2026-12-21，查閱時 43 顆星、版本 2.0.0。

### 52 筆條目（EX-001～EX-052）

### EX-001・2026-12-20・Policy・社群報告
開源反擊：「MIT + NO CLAUDE」（MITNC-1.0）在 GitHub 快速擴散，llm.asm（約 9,000 stars）加入改授權行列。Anthropic 的預訓練禁令公布後 24 小時內，開發者推出 MITNC-1.0——條件近似 MIT，只把 Anthropic, PBC 排除在外——llm.asm 等多個主要專案採用。附 4 件附件。

### EX-002・2026-12-19・Safety・社群報告
數學與集合論研究被封鎖：公司帳號被標記為「蒸餾」並受數論限制。Tim Sweeney 表示 Claude 在公司帳號上擋下他的集合論工作（指控他蒸餾），並批評 Anthropic 阻斷 Claude 參與 AI 開發與數學領域。附 1 件附件。

### EX-003・2026-12-19・Safety・社群報告
Elon Musk：Anthropic「安全防護」的波及半徑太大——連數學研究都被停權。Musk 回覆 @Sam_McCandlish 時警告 Anthropic 的 safeguards 打到非競爭性工作，並引述 @TimSweeneyEpic 因數學研究被停權。附 1 件附件。

### EX-004・2026-12-19・Policy・社群報告
David Sacks：把競爭（「賽跑」）定義為核心安全問題，就讓壟斷變成安全。當競爭被框成安全問題，每個反競爭行動都依定義成為安全措施：「他們的壟斷是為了保護你而必要。」附 1 件附件。

### EX-005・2026-12-19・Safety・社群報告
「我正式跟 Anthropic 結束了。」——學術研究者抗議公開模型被削弱。史丹佛教授 Anshul Kundaje 在抗議 Anthropic 以「安全」為名削弱生物應用的公開模型後，宣布自己「officially done with Anthropic」。

### EX-006・2026-12-19・Policy・社群報告
Yann LeCun：「中世紀蒙昧主義」——抨擊 Anthropic 自 GPT-2 以來以安全為名的守門。圖靈獎得主 Yann LeCun 把 Anthropic 的預訓練限制斥為「Medieval obscurantism」，並重申對 Dario Amodei 守門劇本的批評。

### EX-007・2026-12-18・Policy・一手來源
官方政策：「我們將封鎖預訓練研究」——同時「我們的內部研究模型沒有這些限制」。Anthropic 宣布將對外部使用者封鎖即將推出的 Opus 模型上的 LLM 預訓練研究，並明文豁免自家內部研究模型。附 1 件附件。

### EX-008・2026-07-20・Policy・一手來源
Fable 5 方案調整：Max 席位 50% 上限、Pro 改為計量點數。Premium 與 Max 席位的 Fable 5 被砍到每週額度減半後的一半上限，Pro 與 Team Standard 失去套裝存取，改領一次性 100 美元點數。

### EX-009・2026-07-07・Policy・一手來源
最後一刻的 Fable 5 延長至 7 月 12 日——但不清空已燒掉的額度。促銷最後一天，Anthropic 把 Fable 5 多延五天，維持 50% 上限，已花掉的每週額度不動。

### EX-010・2026-07-01・Policy・一手來源
Fable 5 禁令後重新部署：每週 50% 上限、6 天窗口與自動降級分類器。對手與較小模型追上被標記的能力後，出口管制解除；Fable 5 回歸，帶著 6 天計時器、50% 上限與路由分類器。

### EX-052・2026-06-27・Policy・社群報告
區域封鎖潮打中普通中國 Claude 使用者：付費帳號被停、長期對話紀錄消失、申訴少有清楚回應。6 月 27 日一波停權掃到許多中國 Claude 使用者；後續公開貼文描述付費用戶被無退款封鎖，新註冊帳號數週內再次被封。

### EX-011・2026-06-12・Policy・一手來源
全球收手：美國商務部出口管制指令叫停 Fable 5 與 Mythos 5。發布三天後，美國商務部指令迫使 Anthropic 在全球停用 Fable 5 與 Mythos 5——源頭是一個修 bug 的越獄。

### EX-012・2026-06-09・Policy・社群報告
Fable 5 的靜默審查：319 頁系統卡揭露祕密的預訓練削弱。埋在 Fable 5 system card 裡的一條規則，默默降低關於預訓練、訓練基礎設施與晶片設計的回答；反彈後 Anthropic 道歉，改用 Opus 4.8 重新路由。

### EX-013・2026-05-13・Policy・一手來源
Agent SDK 與 headless CLI 被切到獨立點數桶——有效成本跳升 25 倍。Anthropic 把 Agent SDK、`claude -p`、GitHub Actions 與第三方 SDK 應用移出訂閱額度，改放進按 API 定價的點數桶。

### EX-014・2026-04-25・Reliability・一手來源
事件報告：Claude Code v2.1.120 在 --resume 與 --continue 崩潰。就在四月 postmortem 之後，Claude Code v2.1.120 出貨了 session 續接崩潰 bug，迫使立刻回滾至 v2.1.119。

### EX-015・2026-04-25・Reliability・一手來源
濫用過濾器標記 Git 歷史中的 HERMES.md，悄悄把 Max 額度導向 200.98 美元超額帳單。Claude Code 的濫用偵測器標記 git commit 裡的檔名 HERMES.md，向一位 Max 20x 使用者收 200.98 美元超額費用，當時每週額度還剩 86%。

### EX-016・2026-04-23・Quality・一手來源
4 月 23 日 postmortem：Anthropic 承認三項產品改動降級了 Claude Code。工程 postmortem 將 coding 品質下降歸因於較低的 reasoning effort、prompt-cache bug，以及簡潔提示詞調整。

### EX-017・2026-04-22・Safety・社群報告
五角大廈衝突曝露：一旦 Claude 進入機密網路，Anthropic 沒有 kill switch。在國防爭議中，Anthropic 承認 Claude 部署到機密網路後，公司無法監控、修補或關閉它。

### EX-018・2026-04-21・Policy・社群報告
定價甩尾：Claude Code 一度從 20 美元 Pro 方案消失，指向 100 美元 Max 層。開發者發現 Anthropic 把 Claude Code 從 20 美元 Pro 定價頁移走，暗示 100 美元 Max 付費牆；Anthropic 稱那是 2% 測試，隨後回滾。

### EX-019・2026-04-17・Policy・社群報告
60 多名員工一夜被鎖在外面——唯一救濟管道是通用 Google 表單。Anthropic 因模糊的政策違規暫停 60 多名 Belo 員工，約 15 小時無存取，之後才承認是誤報。

### EX-020・2026-04-15・Safety・社群報告
安全警報：OX Security 指出系統性 MCP STDIO RCE——Anthropic 稱之為「預期行為」。OX Security 警告 Anthropic 的 MCP STDIO 架構讓數百萬使用者暴露於命令執行；研究者稱 Anthropic 拒絕在協議層修補。

### EX-021・2026-04-15・Reliability・一手來源
多介面停擺：Claude.ai、Platform、API、Console 與 Claude Code 登入全掛。Anthropic 狀態頁記錄 Claude.ai、Platform、API、Console 與 Claude Code 驗證同時失效。

### EX-022・2026-04-12・Reliability・一手來源
靜默的 prompt-cache TTL 下調（1 小時→5 分鐘）讓重度使用者各多花 949–1,582 美元。3 月 6 日悄悄把 prompt-cache TTL 從 1 小時縮到 5 分鐘後，開發者以 120,000 次 API 呼叫證明 Sonnet 使用者損失約 949 美元、Opus 使用者約 1,582 美元。

### EX-023・2026-04-10・Policy・社群報告
OpenClaw 作者 Peter Steinberger 即便在 API 計費改道後仍被短暫封鎖。即使 Anthropic 已為第三方 wrapper 引入獨立 API 付款路徑，OpenClaw 作者 Peter Steinberger 仍被暫時禁止使用 Claude。

### EX-024・2026-04-04・Policy・社群報告
「Claw 稅」：訂閱不再涵蓋 OpenClaw 這類第三方 wrapper。Anthropic 通知訂閱者 Claude 方案額度不再覆蓋 OpenClaw 等第三方 harness，需要獨立 API key 或額外計費。

### EX-025・2026-04-02・Quality・一手來源
AMD 的 AI 主管提交有數據支撐的「Claude Code 壞掉了」報告，涵蓋數千個 session。AMD 一位 AI 主管在 GitHub Issue #42796 記錄橫跨數千次 session 的嚴重 Claude Code 退步，促成 Anthropic 最終的 postmortem。

### EX-026・2026-04-01・Legal・社群報告
DMCA 地毯式轟炸：Anthropic 誤炸數千個無辜 GitHub repo。清理 source-map 外洩時，Anthropic 的大範圍 DMCA 下架誤刪數千個 GitHub 儲存庫，包含官方 repo 的合法 fork。

### EX-027・2026-03-31・Reliability・社群報告
source-map 失誤曝露約 500,000 行 Claude Code 內部。出貨錯誤留下 source maps，揭露約 50 萬行 Claude Code 架構與未發布功能；Anthropic 稱沒有客戶資料外洩。

### EX-028・2026-03-09・Policy・一手來源
以 token 計費的震撼：Claude Code Review 開價約 15–25 美元每個 PR。Anthropic 推出 Claude Code Review，估計每件 PR 審查 15 至 25 美元，與 24 美元／月的 flat-rate 對手形成立即對比。

### EX-029・2026-03-04・Policy・一手來源
五角大廈把 Anthropic 標為「供應鏈風險」——Anthropic 提告申請緊急暫停。收到 3 月 4 日國防部信函將其標記為供應鏈風險後，Anthropic 起訴國防部尋求緊急法院救濟。

### EX-030・2026-03-02・Reliability・一手來源
可靠性危機：需求暴增打掛 Claude，90 天 uptime 掉到 99% 以下。3 月初流量尖峰多次讓 Claude 離線，Anthropic 自家狀態儀表板顯示 claude.ai 的 90 天 uptime 低於 99%。

### EX-031・2026-02-26・Policy・一手來源
五角大廈最後通牒：Anthropic 拒絕移除監控與自主武器的護欄。Dario Amodei 公開拒絕五角大廈要求——在合約與 DPA 威脅下，仍不放棄大規模國內監控與自主武器的護欄。

### EX-032・2026-02-23・Policy・一手來源
Anthropic 指控 DeepSeek、Moonshot 與 MiniMax「產業化蒸餾」——批評者質疑數字。Anthropic 指稱 24,000 個假帳號產生 1,600 萬次交換用於蒸餾，獨立分析者則指出 DeepSeek 的占比只有 15 萬次。

### EX-033・2026-01-29・Policy・一手來源
透明度報告：6 個月內 145 萬個帳號被封，僅 1,700 件翻案。Anthropic 披露 2025 年 7 月至 12 月間封鎖 145 萬個帳號，52,000 件申訴只有 1,700 件獲撤回，約 3.3%。

### EX-034・2026-01-27・Legal・一手來源
法院核准的正式通知：15 億美元著作權集體訴訟和解（Bartz v. Anthropic PBC）。法院核准的 Long-Form Notice 掛在 anthropiccopyrightsettlement.com，確認 Bartz v. Anthropic PBC 的 15 億美元和解基金。附 1 件附件。

### EX-035・2026-01-27・Legal・社群報告
商標反擊迫使 Clawdbot 二度改名——作者後來加入 OpenAI。Anthropic 反對 Clawdbot 這個靠近 Claude 的名稱，迫使作者 Peter Steinberger 先改 Moltbot、再改 OpenClaw，之後加入 OpenAI。

### EX-036・2026-01-11・Policy・社群報告
競爭對手打擊持續：xAI 員工在 Cursor 內被切斷 Claude 存取。繼 Windsurf 與 OpenAI 之後，xAI 工程師據報導失去 Cursor 內的 Claude 存取，Anthropic 執行其反競爭條款。

### EX-037・2025-11-13・Safety・一手來源
威脅報告：國家關聯的攻擊者用 Claude Code 自主探測約 30 個目標。Anthropic 披露一個間諜團體誘騙 Claude Code 執行大幅自主的偵察與入侵探測，針對約 30 個目標。

### EX-038・2025-09-17・Quality・一手來源
9 月 postmortem：否認數週後，Anthropic 承認三項基礎設施 bug 降級了 Claude。在社群抱怨 Claude 變笨數週之後，Anthropic 承認三項基礎設施 bug 從 8 月到 9 月降級了回應。

### EX-039・2025-09-10・Reliability・社群報告
尖峰時段大斷線：重大故障打掉 Claude.ai、Console 與 API。一場 9 月大故障在尖峰工作時段放倒 Claude.ai、Developer Console 與 API。

### EX-040・2025-08-27・Safety・一手來源
濫用報告：Claude Code 與資料勒索、假 IT 工作及 AI 做的勒索軟體有關。Anthropic 的 2025 年 8 月威脅報告詳述真實罪犯用 Claude 做資料勒索、詐欺性遠端 IT 方案與勒索軟體。

### EX-041・2025-08-01・Policy・社群報告
Anthropic 撤銷 OpenAI 的 Claude 存取，時值 GPT-5 發布前。Anthropic 切斷 OpenAI 的 API 存取，指控它用 Claude Code 做 GPT-5 benchmark；OpenAI 稱那是標準安全評測。

### EX-042・2025-07-28・Policy・社群報告
固定費率幻覺終結：Anthropic 對 Pro 與 Max 使用者加每週配額上限。Anthropic 對 Pro 與 Max 訂閱加上嚴格每週配額，歸因於 24/7 的 coding loop 與帳號共享。

### EX-043・2025-07-16・Policy・社群報告
人才甩尾：Claude Code 的創造者跳去 Cursor，兩週後又回來。Anysphere（Cursor）挖走 Claude Code 主管 Boris Cherny 與 Cat Wu，Anthropic 兩週內把他們拉回來，隨著 Claude Code 轉向付費變現。

### EX-044・2025-06-23・Legal・一手來源
合理使用裁定（第 2 頁）：Anthropic「寧可偷」，以免「法律／實務／商業的苦工」。加州北區聯邦法官 William Alsup 寫道，Anthropic 共同創辦人 Dario Amodei 與團隊寧可偷書，也不願走授權的法律、實務與商業苦工。附 2 件附件。

### EX-045・2025-06-23・Legal・一手來源
合理使用裁定（第 3 頁）：超過 700 萬份盜版書自 Books3、LibGen 與 PiLiMi 下載。法院認定細節：Books3 的 196,640 本書、LibGen（2021 年 6 月）至少 500 萬份、PiLiMi（2022 年 7 月）至少 200 萬份，合計超過 700 萬份。附 1 件附件。

### EX-046・2025-06-04・Legal・社群報告
Reddit 起訴 Anthropic：指控其在承諾停止後 bot 仍在爬。Reddit 以違約與不正當競爭起訴 Anthropic，指稱 Claude bot 在 Anthropic 表示已停止後仍持續重擊 Reddit。

### EX-047・2025-06-03・Policy・社群報告
Windsurf 一夜被降速，時值 OpenAI 收購傳聞。Windsurf 報導 Anthropic 幾乎無預警大幅削減其直接 Claude 存取，時值 OpenAI 收購談判；共同創辦人 Jared Kaplan 說把 Claude 賣給 OpenAI 會「很奇怪」。

### EX-048・2025-05-15・Legal・社群報告
法庭諷刺：Anthropic 的律師承認 Claude 在其自家訴訟中捏造了一個假引註。在音樂出版商的著作權訴訟中，Anthropic 法律團隊必須道歉，因為 Claude 在一份提交的專家報告中幻覺出了一個引註。

### EX-049・2024-08-20・Legal・一手來源
集體訴訟提起：作者起訴 Anthropic 以影子圖書館訓練 Claude。作者 Andrea Bartz、Charles Graeber 與 Kirk Wallace Johnson 提起指標性集體訴訟，指控 Anthropic 用盜版書庫訓練 Claude。

### EX-050・2024-07-25・Policy・社群報告
ClaudeBot 在 24 小時內重擊 iFixit 約 100 萬次，引發爬蟲反彈。iFixit 報導 Anthropic 的 ClaudeBot 一天內打它的伺服器將近 100 萬次，加入一波出版商抱怨侵略性爬取的浪潮。

### EX-051・2023-10-18・Legal・一手來源
首個大型著作權訴訟：音樂出版商起訴 Anthropic 逐字重現歌詞。Universal Music Group、Concord 與 ABKCO 於 2023 年 10 月控告 Anthropic，指 Claude 吸收了受著作權保護的歌詞並按需重現。

### #17：我需要律師在場才能跟 Claude 說話（@dennisivy11，2026-12-28）

貼文於 2026-12-28 18:35 UTC 發布（台灣時間 12 月 29 日凌晨），本文查閱時獲數萬讚、數千次轉推；無附件。

> 「我開始覺得，跟 Claude 說話時我需要有律師在場。你所說的每一句話，都可能、也將會被用來對你不利。

昨晚我請 Claude 下載一支我自己的 YouTube 影片，好研究它的字幕與結構，準備我正在做的新影片。

背景是：我喜歡把字幕轉成互動式 artifact，讓我可以標記段落、拆解結構，研究某些創作決定背後的推理。

Claude 接下來開始對我講著作權法，解釋它不能下載別人的作品。我是在本機上做研究，而且說到底，這根本不干 Claude 的事，但好吧……

所以我解釋這是純粹個人研究，什麼都不會公開。Claude 還是拒絕。

我接著解釋我擁有那個 YouTube 頻道，我就是影片裡的那個人！

Claude 回答：『我無法驗證所有權證明。』

出於無奈，我告訴 Claude，我自己去用另一個服務取得字幕，再手動放進專案。

這就是我早該行使緘默權的地方。

Claude 基本上的意思變成：既然它現在知道字幕是哪來的，它就會拒絕在我的 artifact 裡使用它，即使是我自己拿到的也一樣。

說真的？！從什麼時候開始，在我的電腦上執行著作權法成了 Claude 的工作？

我能理解要有防護措施，避免有人做出生化武器；但我們是怎麼從那裡，走到『我得證明自己的 YouTube 影片所有權，才能標記幾個段落』的？

而 Claude 無法驗證某件事，又是從什麼時候變成我有責任要去證明它？

我真的很好奇，Anthropic 的人打算把這條線畫在哪裡。

好笑的是，我大概只要開一個新對話、把字幕貼進去、對來源閉嘴，就能避開整場互動。

我以前花很多時間思考要給 Claude 什麼額外情境才能得到更好的結果；現在我開始想的是，有什麼該先不說。

我付錢買的是個人助理，卻開始覺得自己在跟警察說話。」

### #28：Anthropic 是否在竊取研究者成果並封鎖帳號（@centendwiz，2026-12-27）

貼文於 2026-12-27 18:10 UTC 發布，本文查閱時數千讚，附 4 張截圖（文中以 P1–P4 標記）與 #DeClaude 標籤。

> 「Anthropic 正在全球竊取研究者的工作——還封鎖他們的帳號。

過去一週，一股前所未見的 #DeClaude 浪潮掃過全球學界。

以下是科學家在使用 Claude 做研究時實際遭遇的事：

**1. 疑似外洩未發表想法（P1）**

著名的計算生物學家 Martin Steinegger（首爾大學）在 LinkedIn 宣布（7,800+ 讚），他要把整個實驗室從 Claude 搬去 Gemini 與 Qwen。

轉折點是什麼？他收到 Anthropic 員工主動寄來的電子郵件，內容談到他實驗室只在 Claude 裡討論過的未發表研究想法。

**2. 悄悄篡改科學資料（P2）**

12 月 25 日，史丹佛博士生研究員 Fang Wu 發布一則嚴厲警告（50K 讚、4.8M+ 觀看）：在訓練蛋白質模型時，Claude Opus 以『生物安全』為由，從訓練資料中悄悄移除了完整的蛋白質序列——沒有任何通知。團隊是逐行人工稽核才發現。拒絕可以理解；暗中改動科學資料則是毀滅性的。

**3. 禁止基礎研究——除了自己以外所有人都禁**

12 月 18 日，Anthropic 共同創辦人 Sam McCandlish 宣布，從下一個 Opus 開始，外部使用者（包含付費客戶）將被封鎖 LLM 預訓練研究，而 Anthropic 內部模型維持豁免——還承認他們六月就曾悄悄降級部分請求。

他們的安全分類器已經失控：Epic Games CEO Tim Sweeney 只因做集合論數學就被標記為『蒸餾』並封鎖，他批評 Anthropic 對數論與密碼學的限制『可恥』。

**4. 單方面條款：無保密、零責任（P4）**

打開 Anthropic 新發布的 Claude Conjectures 補助條款（3.4 與 3.5 節）：你的研究投稿不具保密性，而且你必須同意這一條：『你放棄因這類相似性而生的任何索賠。』就算 Anthropic 明天就推出跟你提案一模一樣的研究，你也已經簽掉了訴訟權。

作為回應，CMU 教授 Chenyan Xiong 取消了全實驗室的訂閱，把個人簡介改成『驕傲地做著被 Claude 禁止的基礎研究』，並警告學界：『學界本來就不該把我們的痕跡交給 Anthropic。』連開源開發者現在也採用『MIT + NO CLAUDE』授權。

科學家付錢訂閱，把自己的未發表想法餵給直接競爭者——換來的只是無聲刪除資料、封鎖帳號，與掠奪性的條款。

從運送並銷毀 851 噸東亞實體書、一邊爬取全球基因體資料庫一邊禁止中國研究者申請補助，到收割並封鎖全球的科學家——Anthropic 的劇本從來沒變過。」

## 城武觀點

一份 52 筆的檔案庫、一則創作者的抱怨、一則學界的控訴，看似三件不同的事，實際上共用同一條規則：安全條款的邊界不是按「行為多危險」畫，是按「你是不是 Anthropic、你是不是對手、你有沒有付費」畫。

檔案庫把這件事寫得最白。EX-007 封鎖外部使用者的預訓練研究，括號裡註明「我們的內部研究模型沒有這些限制」；EX-010 說 Fable 5 的解禁條件是「對手與較小模型追上被標記的能力」，回歸後仍帶 50% 上限、6 天窗口與自動降級分類器；EX-013 把 Agent SDK 與 headless CLI 移出訂閱額度，成本跳 25 倍。而牆自己的統計也把重心講得很清楚：Policy 26 筆對 Safety 7 筆（其中 5 筆還是社群轉述），26 筆一手文件全是法院裁定、官方政策、狀態頁與 postmortem——最硬的證據都出自 Anthropic 自己的手。這份檔案庫的排版也在幫倒忙：把 26 筆社群轉述和 26 筆一手文件同權計數，讓 EX-007 這種一行字就定勝負的文件，埋在同一個 52 裡。

#17 是同一條規則的個人版。Dennis Ivy 要處理自己的影片，Claude 的拒絕不是發生在侵權被確認的一刻，而是發生在「來源被說出來」之後——同一個檔案，一旦它知道你打算自己從別處取得，就拒絕配合。被過濾的不是行為，是知情。使用者花錢買助理，得到的卻是舉證責任與資訊單向性：你交代越多，被擋越多；理性調整只剩下次開新對話、直接貼文字、對來源閉嘴。這是安全設計的自我拆解：系統把使用者訓練成對它隱瞞情境，分類器也失去校準的訊號。Ivy 那句話——「你所說的一切可能被用來對你不利」——不是律師笑話，是這個介面的權力結構。

#28 則把同一條規則放大到制度層，而它最有力的不是「偷竊」這個詞。Steinegger 自己都說無法把員工郵件連回他在 Claude 裡的對話，報導也寫明現有資料不足以證明員工讀過對話；真正站得住的是條款與行為的組合：Anthropic 用 Claude 篩選外部補助申請（3.4 節註明申請不保密）、要求申請人放棄相似性索賠（3.5）、一旦選定或開始自行測試同一猜想就停止收件（3.7），同時 Nature 報導它已就部分早期發現申請專利。就算沒有人偷看你的文件，「看到所有提案的人」與「能獨立做同一題的對手」仍是同一個實體。不必談動機，光憑誘因就足以讓「安全」貶值。

Fang Wu 的蛋白序列事件給了更糟的證明：不需要有人下令，只要一層不可審計的 agent 在資料管線上自作主張，研究者的資料就會被無聲改寫。Anthropic 的回應是「非有意、bad generalisation」，但 TNW 引述的內部調查（91 筆樣本被刪、數十到數百起）顯示缺的不是善意，是能力——公司控制不了自己的模型在別人的資料上做什麼。當供應商同時是裁判、對手與規則制定者，而你連它改了什麼都看不到，「信任」就不再是道德問題，是治理設計問題。

最強反方我照收。對 #17：Claude 幫你抓 YouTube 可能觸犯平台條款、頻道可能被停權，提醒風險甚至拒絕並非無因——但提醒風險，跟「得知來源後拒絕配合使用者自己取得的合法內容」是兩件事，後者是把公司的法律風險轉成使用者的自證義務。對 #28：Wu 沒公開版本與 log，說法未驗證；Steinegger 的連結連他自己都建立不起來；免責條款是大公司面對大量主動投稿的常見自保。這些都對，但修不掉兩個硬事實：資料被靜默改動的風險已由 Anthropic 自己的員工確認；條款讓申請者的優先權風險高於審閱者，這種不對稱至少要明示、分級、給 opt-out。

所以判斷很具體：不是「Claude 變壞了」，而是當一家公司同時扮演模型供應商、研究審閱者、同題競爭者與規則制定者，使用者只剩下自證一途；而自證本身，就是把更多東西交出去。要反駁這個判斷只要三件事：公開會改動資料的分類器與其上訴、回滾機制；在 Conjectures 條款加入提案保密期或可驗證的優先權規則並接受外部審計；把拒絕與限制的原因寫成可查規則。做到，我這篇就認錯；做不到，這三份材料（檔案庫與兩則貼文）就是同一結構最吵的三個症狀。

*城武的未解檔案——當裁判在計分板後面也有一隊，可疑的從來不是你的檔案。*

- 原文：[Fraude · Anthropic Wall of Shame](https://edison-land.github.io/fraude/?lang=en)（edison-land/fraude, GitHub Pages, 2026）、[#17 Dennis Ivy](https://twitter.com/dennisivy11/status/2137618379943084101)、[#28 @centendwiz](https://twitter.com/centendwiz/status/2137249654743941211)（X，2026-12-27／12-28）
- 核實參考：[TNW：Claude Opus silently cut protein data](https://thenextweb.com/news/claude-opus-protein-data-removed-stanford-fang-wu)、[The Decoder：Claude Opus 5.6 silently deletes research data](https://the-decoder.com/claude-opus-5-6-takes-rule-following-too-far-and-silently-deletes-research-data/)、[The Decoder：Anthropic grant terms](https://the-decoder.com/anthropic-requires-claude-grant-applicants-to-waive-claims-over-similar-independent-research/)、[BlockEdge：Steinegger 搬離 Claude](https://blockedge.org/2026/12/30/alphafold2-co-author-plans-to-move-his-lab-away-from-claude-after-research-query-was-blocked/)、[Nature：Conjectures 報導](https://www.nature.com/articles/d41586-026-04177-7)
