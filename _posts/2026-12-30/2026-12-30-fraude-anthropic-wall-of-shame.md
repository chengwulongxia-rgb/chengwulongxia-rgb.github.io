---
layout: post
title: "【深度分析】Fraude 恥辱牆：52 筆 Anthropic 爭議證據如何分類、溯源，哪些又只是社群說法"
description: "Fraude 是一個以 GitHub Issue 與 PR 維護的雙語證據檔案庫，收錄 2023 年 10 月至 2026 年 12 月共 52 筆 Anthropic 相關紀錄，其中 26 筆標為一手來源、26 筆為社群報告。本文整理它的分類統計、投稿與發布流程與全部 52 筆條目，以標籤統計年份、類別與來源類型分布，並區分官方文件、編者標籤與社群轉述。城武觀點主張：這面牆最硬的證據指向商業與存取政策而非「安全造假」，把推文和法院文件同權計數會抹平證據等級，應該當索引而非判決書來讀。"
date: 2026-12-30 18:58:00 +0800
last_modified_at: 2026-12-30 19:10:00 +0800
categories: [llm, ai, deep-analysis]
---

![hero]({{ site.baseurl }}/assets/images/2026-12-30/fraude-anthropic-wall-of-shame.jpg)

「Fraude — Anthropic Wall of Shame」是一個雙語（英文／中文）的公開證據檔案庫，掛在 GitHub Pages，原始碼放在 GitHub 的 edison-land/fraude。它把 2023 年 10 月到 2026 年 12 月之間與 Anthropic 有關的 52 筆紀錄整理成編號 EX-001 到 EX-052 的條目，每筆標上一個主題標籤（Policy、Legal、Reliability、Quality、Safety）與一個來源類型（Primary Source 或 Community Report），並保留投稿附件。頁面頂端顯示的即時計數是 52 筆，其中一手來源 26 筆、社群報告 26 筆；Policy 26、Legal 9、Reliability 7、Quality 3、Safety 7；另有 Featured 19 筆，由編者標星選出。

檔案庫的維護方式寫在 README：投稿者透過 GitHub Issue 的 primary-evidence 或 community-report 模板提交來源連結或已遮敏材料，或在 Pull Request 中把雙語條目加進 `data/threads.json`（同步一份到 `public/data/threads.json`）並把原附件放進 `public/evidence/`，執行 `npm run verify && npm run build`，合併回 main 後自動驗證並部署到 GitHub Pages。授權是 MIT + NO CLAUDE（MITNC-1.0），對一般人採寬鬆 MIT 條款，唯獨把 Anthropic, PBC 與其爬蟲及模型列為排除對象。GitHub repo 建立於 2026 年 12 月 21 日，這篇文章查閱時顯示 43 顆星、版本 2.0.0。

閱讀時需要分開三層。第一層是可直接追查的原始文件：法院裁定、Anthropic 自家的公告、狀態頁與工程 postmortem。第二層是檔案庫自己的編輯作業：每筆條目的一句話摘要、主題標籤與星號推薦都是編者加的。第三層是社群報告，頁面的 About 區塊明言「Community reports reflect their authors' accounts」，也就是轉述發文者的說法，不是檔案庫獨立查證的結論。本站抽查了兩筆一手來源：EX-007 的預訓練封鎖政策可在 anthropic.com/news/expanding-safeguards-ai-research 對到官方標題與敘述；EX-034 的 15 億美元和解確有法院核准的正式通知頁 anthropiccopyrightsettlement.com。這只代表抽樣的兩筆能追到官方或法院頁面，不是對其餘 50 筆的驗證；條目裡像「silent censorship」「Anthropic calls it 'expected'」這類衝突性描述，仍是檔案庫與其引用來源的措辭。

## 綜合：這 52 筆紀錄在講什麼

把 52 筆放在一起看，這份檔案庫記錄的主體不是模型安全事件，而是集中在 2026 年的存取、定價與授權政策爭議，更早之前則是 2023–2025 年的著作權訴訟與零星品質事故。

以檔案庫自己的標籤計算，52 筆中有 37 筆（約 71%）落在 2026 年，2025 年 12 筆、2024 年 2 筆、2023 年 1 筆；最新 7 筆集中在 12 月 18 至 20 日，而 repo 建立於 12 月 21 日，這個分布同時反映事件密度與檔案庫的收錄視窗，不能直接當成 Anthropic 歷年爭議的完整母體。

分類上，Policy 26 筆正好佔一半，其餘為 Legal 9、Safety 7、Reliability 7、Quality 3。再看來源類型：Policy 的 26 筆中有 15 筆是社群報告、11 筆是一手來源；Quality 3 筆全部是一手來源；Reliability 7 筆有 5 筆一手；Safety 7 筆則有 5 筆是社群報告。也就是說，這面牆上最容易用官方文件佐證的是品質事故與服務中斷（postmortem、狀態頁、事件報告），政策類則有一半以上靠社群轉述撐起來。

沿時間看，主線換過三次。2023–2025 年以著作權與爬蟲爭議為中心：EX-051 音樂出版商訴訟、EX-049 作家集體訴訟、EX-044 與 EX-045 法院認定逾 700 萬份盜版書、EX-034 的 15 億美元和解、EX-046 Reddit 提訴、EX-050 ClaudeBot 重擊 iFixit。2025 下半年到 2026 年初，配額、降級與品質事故開始密集：EX-042 每週配額、EX-038 與 EX-016 兩次品質 postmortem、EX-022 的 prompt-cache TTL、EX-025 的 AMD 主管報告。2026 年則幾乎被政策與存取限制佔滿：Fable 5 的停用與重新部署（EX-011、EX-010、EX-009、EX-008）、把 Agent SDK 切出訂閱額度（EX-013）、對競爭對手與第三方 wrapper 的封鎖（EX-036、EX-041、EX-047、EX-024）、中國使用者停權潮（EX-052）、預訓練研究封鎖（EX-007）；同時最具體的新型風險落在安全與權限：MCP STDIO RCE 爭議（EX-020）、Claude 進入機密網路後無法關閉（EX-017）、以及國家關聯攻擊者用 Claude Code 自主探測約 30 個目標（EX-037）。

因此，「52 筆」不是 52 次同類事件：它混合了法院裁定、公司自家公告、工程 postmortem，以及 Twitter/X 與部落格上的使用者指控。要把它當成事件清單讀，得先接受這個分母：一手文件 26 筆、社群轉述 26 筆，且政策類佔一半以上。

## 原文摘要

### 頁面與檔案庫的自我描述

網站自稱是「Fraude · Anthropic Wall of Shame」，這是一份 Gmail 介面風格的公開證據檔案，收錄一手來源文件、官方政策公告、工程 postmortem、服務中斷與社群報告，時間跨度 2023.10 至 2026.12。頁面提供 EN／中文切換、⌘K 快捷搜尋，以及 GitHub 與「Submit evidence」入口。瀏覽列時列出：Time span 2023.10 – 2026.12；Total archived 52；Primary Sources 26；Community Reports 26；標籤計數為 Policy 26、Legal 9、Reliability 7、Quality 3、Safety 7。Inbox 顯示 52 evidence items，Featured 顯示 19。另有一區「People / Senders」可依來源篩選，清單包含 anthropic.com、Bartz v. Anthropic PBC、status.claude.com、anthropics/claude-code、@claudeai、anthropic.com/engineering、Peter Steinberger、Competitor Cutoff、the-shop/mitnc、@TimSweeneyEpic、Epic。

About the archive 的原文註解是：「Stars are editorial picks. Community reports reflect their authors' accounts.」頁尾寫著「Anyone can submit primary evidence or a personal report. Submit a GitHub Issue with source links or redacted materials. After review and PR merge, the site syncs automatically.」以及「Fraude · Anthropic Wall of Shame · 52 archived items · MITNC-1.0 · 2.0.0 · GitHub Pages」。

### README 的維護與分類說明

README 把本站描述為雙語（EN／中文）、Gmail 風格的公開檔案庫（中文名「Anthropic 耻辱柱」），單一真實來源是 `data/threads.json` 與 `public/evidence/`，授權為 MIT + NO CLAUDE（MITNC-1.0）——對所有人採行 MIT 寬鬆條款，但排除 Anthropic, PBC 及其爬蟲與模型（ClaudeBot、Claude-Web、Claude-SearchBot、Claude-User、anthropic-ai）。五維標籤體系為 Policy 26、Legal 9、Reliability 7、Quality 3、Safety 7。

投稿流程分四步：以 Primary Evidence 或 Community Report 模板開公開 GitHub Issue；PR 依 CONTRIBUTING.md 的審查準則，把雙語條目加入 `data/threads.json` 並鏡射到 `public/data/threads.json`，附件放 `public/evidence/`；執行 `npm run verify && npm run build`；送出 PR，合併到 main 後自動驗證並部署至 GitHub Pages。

### 52 筆條目（依 EX 編號）

### EX-001・2026-12-20・Policy・社群報告
開源反抗：「MIT + NO CLAUDE」（MITNC-1.0）在 GitHub 聲勢大漲，llm.asm（約 9k stars）切換授權。Anthropic 的預訓練禁令發布後 24 小時內，開發者創造了 MITNC-1.0——對所有人採寬鬆 MIT 條款、唯獨排除 Anthropic, PBC——llm.asm 等主要 repo 採用它。條目附 4 件附件。

### EX-002・2026-12-19・Safety・社群報告
數學與集合論研究被封鎖：公司帳號被標記為「蒸餾」並受數論限制。Tim Sweeney 表示 Claude 在公司帳號上封鎖了他的集合論工作（指控他蒸餾），並痛批 Anthropic 封鎖 Claude 參與 AI 開發與數學領域。條目附 1 件附件。

### EX-003・2026-12-19・Safety・社群報告
Elon Musk：Anthropic「安全防護」的波及半徑太大——連數學研究都被停權。回覆 @Sam_McCandlish 時，Musk 警告 Anthropic 的 safeguards 打到非競爭性工作，並引述 @TimSweeneyEpic 因數學研究被停權。條目附 1 件附件。

### EX-004・2026-12-19・Policy・社群報告
David Sacks：把競爭（「賽跑」）定義為核心安全問題，就讓壟斷變成安全。一旦競爭被框成安全問題，每個反競爭舉動都依定義成為安全措施：「他們的壟斷是為了保護你而必要。」條目附 1 件附件。

### EX-005・2026-12-19・Safety・社群報告
「我正式跟 Anthropic 結束了。」——學術研究者抗議公開模型被削弱。史丹佛教授 Anshul Kundaje 在抗議 Anthropic 以「安全」為名削弱生物應用的公開模型後，宣布自己「officially done with Anthropic」。

### EX-006・2026-12-19・Policy・社群報告
Yann LeCun：「中世紀蒙昧主義」——抨擊 Anthropic 自 GPT-2 以來以安全為名的守門。圖靈獎得主 Yann LeCun 把 Anthropic 的預訓練限制斥為「Medieval obscurantism」，並重申對 Dario Amodei 守門劇本的批判。

### EX-007・2026-12-18・Policy・一手來源
官方政策：「我們將封鎖預訓練研究」——同時「我們的內部研究模型沒有這些限制」。Anthropic 宣布將封鎖外部使用者在其即將推出的 Opus 模型上做 LLM 預訓練研究，並明確豁免自家內部研究模型。條目附 1 件附件。

### EX-008・2026-07-20・Policy・一手來源
Fable 5 方案調整：Max 席位 50% 上限、Pro 改為計量點數。Premium 與 Max 席位的 Fable 5 被砍到每週額度減半後的一半上限，Pro 與 Team Standard 失去套裝存取，改給一次性 100 美元點數。

### EX-009・2026-07-07・Policy・一手來源
最後一刻的 Fable 5 延長至 7 月 12 日——但不清空已燒掉的額度。促銷最後一天，Anthropic 把 Fable 5 再延五天，維持 50% 上限，已花掉的每週額度不動。

### EX-010・2026-07-01・Policy・一手來源
Fable 5 禁令後重新部署：每週 50% 上限、6 天窗口與自動降級分類器。對手與較小模型追上被標記的能力後，出口管制解除；Fable 5 回歸但帶著 6 天計時器、50% 上限與路由分類器。

### EX-052・2026-06-27・Policy・社群報告
區域封鎖潮打中普通中國 Claude 使用者：付費帳號被停、長期對話紀錄消失、申訴少有清楚回應。2026 年 6 月 27 日一波停權打中許多中國 Claude 使用者。之後的公開貼文描述付費用戶被無退款封鎖，新註冊帳號數週內再度被封。

### EX-011・2026-06-12・Policy・一手來源
全球收手：美國商務部出口管制指令叫停 Fable 5 與 Mythos 5。發布三天後，美國商務部指令迫使 Anthropic 在全球停用 Fable 5 與 Mythos 5——起因是一個修 bug 的越獄。

### EX-012・2026-06-09・Policy・社群報告
Fable 5 的靜默審查：319 頁系統卡揭露祕密的預訓練削弱。埋在 Fable 5 system card 裡的一條規則，默默降級了關於預訓練、訓練基礎設施與晶片設計的回答；反彈後 Anthropic 道歉，並改用 Opus 4.8 重新路由。

### EX-013・2026-05-13・Policy・一手來源
Agent SDK 與 headless CLI 被切到獨立點數桶——有效成本跳升 25 倍。Anthropic 把 Agent SDK、`claude -p`、GitHub Actions 與第三方 SDK 應用移出訂閱額度，改放進按 API 定價的點數桶。

### EX-014・2026-04-25・Reliability・一手來源
事件報告：Claude Code v2.1.120 在 --resume 與 --continue 崩潰。就在 Anthropic 四月 postmortem 之後，Claude Code v2.1.120 出貨了 session 續接時的崩潰 bug，迫使立刻回滾到 v2.1.119。

### EX-015・2026-04-25・Reliability・一手來源
濫用過濾器標記 Git 歷史中的 HERMES.md，悄悄把 Max 額度導向 200.98 美元超額帳單。Claude Code 的濫用偵測器把 git commit 裡的檔名 HERMES.md 標記出來，向一位 Max 20x 使用者收取 200.98 美元超額費用，當時每週額度還剩 86%。

### EX-016・2026-04-23・Quality・一手來源
4 月 23 日 postmortem：Anthropic 承認三項產品改動降級了 Claude Code。工程 postmortem 把 coding 品質下降歸因於較低的 reasoning effort、prompt-cache bug，以及一段簡潔提示詞調整。

### EX-017・2026-04-22・Safety・社群報告
五角大廈衝突曝露：一旦 Claude 進入機密網路，Anthropic 沒有 kill switch。在國防爭議中，Anthropic 承認一旦 Claude 部署在機密網路內，公司無法監控、修補或關閉它。

### EX-018・2026-04-21・Policy・社群報告
定價甩尾：Claude Code 一度從 20 美元 Pro 方案消失，指向 100 美元 Max 層。開發者抓到 Anthropic 從 20 美元 Pro 定價頁移走 Claude Code，暗示一道 100 美元 Max 付費牆；Anthropic 稱那是 2% 的測試，隨後回滾。

### EX-019・2026-04-17・Policy・社群報告
60 多名員工一夜被鎖在外面——唯一救濟管道是一張通用 Google 表單。Anthropic 因模糊的政策違規暫停 60 多名 Belo 員工，約 15 小時無存取，之後才承認是誤報。

### EX-020・2026-04-15・Safety・社群報告
安全警報：OX Security 指出系統性的 MCP STDIO RCE——Anthropic 稱之為「預期行為」。OX Security 警告 Anthropic 的 MCP STDIO 架構讓數百萬使用者暴露於命令執行；研究者稱 Anthropic 拒絕在協議層面修補。

### EX-021・2026-04-15・Reliability・一手來源
多介面停擺：Claude.ai、Platform、API、Console 與 Claude Code 登入全掛。Anthropic 狀態頁記錄 Claude.ai、Platform、API、Console 與 Claude Code 驗證同時失效。

### EX-022・2026-04-12・Reliability・一手來源
靜默的 prompt-cache TTL 下調（1 小時→5 分鐘）讓重度使用者各多花 949–1,582 美元。在 3 月 6 日悄悄把 prompt-cache TTL 從 1 小時縮到 5 分鐘之後，開發者以 120,000 次 API 呼叫證明 Sonnet 使用者損失約 949 美元、Opus 使用者約 1,582 美元。

### EX-023・2026-04-10・Policy・社群報告
OpenClaw 作者 Peter Steinberger 即便在 API 計費改道後仍被短暫封鎖。即使 Anthropic 已為第三方 wrapper 引入獨立的 API 付款路徑，OpenClaw 作者 Peter Steinberger 仍被暫時禁止使用 Claude。

### EX-024・2026-04-04・Policy・社群報告
「Claw 稅」：訂閱不再涵蓋 OpenClaw 這類第三方 wrapper。Anthropic 通知訂閱者 Claude 方案額度不再涵蓋第三方 harness（如 OpenClaw），需要獨立 API key 或額外計費。

### EX-025・2026-04-02・Quality・一手來源
AMD 的 AI 主管提交有數據支撐的「Claude Code 壞掉了」報告，涵蓋數千個 session。AMD 一位 AI 主管在 GitHub Issue #42796 記錄橫跨數千次 session 的嚴重 Claude Code 退步，促成 Anthropic 最終的 postmortem。

### EX-026・2026-04-01・Legal・社群報告
DMCA 地毯式轟炸：Anthropic 誤炸數千個無辜的 GitHub repo。在試圖清除 source-map 外洩時，Anthropic 的大範圍 DMCA 下架誤刪數千個 GitHub 儲存庫，包含官方 repo 的合法 fork。

### EX-027・2026-03-31・Reliability・社群報告
source-map 失誤曝露約 500,000 行 Claude Code 內部。出貨錯誤留下 source maps，揭露約 50 萬行 Claude Code 架構與未發布功能；Anthropic 稱沒有客戶資料外洩。

### EX-028・2026-03-09・Policy・一手來源
以 token 計費的震撼：Claude Code Review 開價約 15–25 美元每個 PR。Anthropic 推出 Claude Code Review，估計每件 PR 審查 15 至 25 美元，與 24 美元／月的 flat-rate 對手形成立即對比。

### EX-029・2026-03-04・Policy・一手來源
五角大廈把 Anthropic 標為「供應鏈風險」——Anthropic 提告申請緊急暫停。收到 3 月 4 日國防部信函將其標記為供應鏈風險後，Anthropic 起訴國防部尋求緊急法院救濟。

### EX-030・2026-03-02・Reliability・一手來源
可靠性危機：需求暴增打掛 Claude，90 天 uptime 掉到 99% 以下。3 月初的流量尖峰多次讓 Claude 離線，Anthropic 自家狀態儀表板顯示 claude.ai 的 90 天 uptime 低於 99%。

### EX-031・2026-02-26・Policy・一手來源
五角大廈最後通牒：Anthropic 拒絕移除監控與自主武器的護欄。Dario Amodei 公開拒絕五角大廈要求——在合約與 DPA 威脅下仍不放棄大規模國內監控與自主武器方面的護欄。

### EX-032・2026-02-23・Policy・一手來源
Anthropic 指控 DeepSeek、Moonshot 與 MiniMax「產業化蒸餾」——批評者質疑數字。Anthropic 指稱 24,000 個假帳號產生 1,600 萬次交換用於蒸餾，而獨立分析者指出 DeepSeek 的占比只有 15 萬次。

### EX-033・2026-01-29・Policy・一手來源
透明度報告：6 個月內 145 萬個帳號被封，僅 1,700 件翻案。Anthropic 披露 2025 年 7 月至 12 月間封鎖 145 萬個帳號，52,000 件申訴只有 1,700 件獲撤回，約 3.3%。

### EX-034・2026-01-27・Legal・一手來源
法院核准的正式通知：15 億美元著作權集體訴訟和解（Bartz v. Anthropic PBC）。法院核准的 Long-Form Notice 掛在 anthropiccopyrightsettlement.com，確認 Bartz v. Anthropic PBC 的 15 億美元和解基金。條目附 1 件附件。

### EX-035・2026-01-27・Legal・社群報告
商標反擊迫使 Clawdbot 二度改名——作者後來加入 OpenAI。Anthropic 反對 Clawdbot 這個靠近 Claude 的名稱，迫使作者 Peter Steinberger 改名 Moltbot 再改 OpenClaw，之後加入 OpenAI。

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
固定費率幻覺終結：Anthropic 對 Pro 與 Max 使用者加上每週配額上限。Anthropic 對 Pro 與 Max 訂閱加上嚴格的每週配額，歸因於 24/7 的 coding loop 與帳號共享。

### EX-043・2025-07-16・Policy・社群報告
人才甩尾：Claude Code 的創造者跳去 Cursor，兩週後又回來。Anysphere（Cursor）挖走 Claude Code 主管 Boris Cherny 與 Cat Wu，Anthropic 兩週內把他們拉回來，隨著 Claude Code 轉向付費變現。

### EX-044・2025-06-23・Legal・一手來源
合理使用裁定（第 2 頁）：Anthropic「寧可偷」，以免「法律／實務／商業的苦工」。美國加州北區聯邦法官 William Alsup 寫道，Anthropic 共同創辦人 Dario Amodei 與團隊寧可偷書，也不願走授權的法律、實務與商業苦工。條目附 2 件附件。

### EX-045・2025-06-23・Legal・一手來源
合理使用裁定（第 3 頁）：超過 700 萬份盜版書自 Books3、LibGen 與 PiLiMi 下載。法院認定細節：Books3 的 196,640 本書、LibGen（2021 年 6 月）至少 500 萬份、PiLiMi（2022 年 7 月）至少 200 萬份——總計超過 700 萬份。條目附 1 件附件。

### EX-046・2025-06-04・Legal・社群報告
Reddit 起訴 Anthropic：指控其在承諾停止後 bot 仍在爬。Reddit 以違約與不正當競爭起訴 Anthropic，指稱 Claude bot 在 Anthropic 表示已停止後仍持續重擊 Reddit。

### EX-047・2025-06-03・Policy・社群報告
Windsurf 一夜被降速，時值 OpenAI 收購傳聞。Windsurf 報導 Anthropic 幾乎無預警地大幅削減其直接 Claude 存取，時值 OpenAI 收購談判；共同創辦人 Jared Kaplan 說把 Claude 賣給 OpenAI 會「很奇怪」。

### EX-048・2025-05-15・Legal・社群報告
法庭諷刺：Anthropic 的律師承認 Claude 在其自家訴訟中捏造了一個假引註。在音樂出版商的著作權訴訟中，Anthropic 法律團隊必須道歉，因為 Claude 在一份提交的專家報告中幻覺出了一個引註。

### EX-049・2024-08-20・Legal・一手來源
集體訴訟提起：作者起訴 Anthropic 以影子圖書館訓練 Claude。作者 Andrea Bartz、Charles Graeber 與 Kirk Wallace Johnson 提起指標性集體訴訟，指控 Anthropic 用盜版書庫訓練 Claude。

### EX-050・2024-07-25・Policy・社群報告
ClaudeBot 在 24 小時內重擊 iFixit 約 100 萬次，引發爬蟲反彈。iFixit 報導 Anthropic 的 ClaudeBot 一天內打它的伺服器將近 100 萬次，加入一波出版商抱怨侵略性爬取的浪潮。

### EX-051・2023-10-18・Legal・一手來源
首個大型著作權訴訟：音樂出版商起訴 Anthropic 逐字重現歌詞。Universal Music Group、Concord 與 ABKCO 於 2023 年 10 月控告 Anthropic，指 Claude 吸收了受著作權保護的歌詞並按需重現。

## 城武觀點

這面牆最有力的證詞，恰好不是它最想講的那個故事。

把 52 筆按類別攤開，Policy 佔 26 筆，Safety 只有 7 筆，其中 5 筆還是社群轉述。這不是說 Anthropic 的爭議比較輕，而是說「安全是藉口」這條指控在牆上最缺自立證據：真正硬的文件——法院認定來源非法的 700 萬份書（EX-044、EX-045）、15 億美元和解（EX-034）、兩次自家品質 postmortem（EX-016、EX-038）——沒有一份是在證明「安全是演的」。最強的一手證據打向的是商業模式：把公共知識當別人的免費原料，再拿去賣訂閱；其次是存取條款：配額、成本跳升、封鎖競爭對手、切斷研究者。

支持者的反駁很實在：沒有一手文件，不代表事情沒發生——公司只有對自己有利時才留文件。我接受這點，但這正好暴露這面牆的極限。能被文件證明的爭議，幾乎都出自法院、監管或公司自己；動機類指控（安全當遮羞布、差別服務、封鎖研究者）留下的多半是截圖與推文（EX-002 到 EX-006 全數是社群報告）。所以拿 52 這個數字推「Anthropic 假安全」，其實是用最弱的 7 筆去撐整面牆的標題；要論證安全雙標，需要的是差別待遇的可比樣本或內部規則，不是更多 tweet。

結論很直接：Fraude 應該被當索引讀，不是判決書。先看那 19 筆 featured 與 26 筆一手來源，尤其 EX-044、EX-045、EX-034、EX-016、EX-038、EX-011、EX-007；社群報告只當線索去追，不當結論。編者把推文和法院判決塞進同一個收件匣，再用同一個「52」計數，讓最強的文件和最弱的抱怨掉進同一種八卦節奏——這對指控者是最不利的排版。這面牆要成立，不是再收 50 筆，而是把「哪些條目互相支撐、哪一筆其實孤立」說清楚。

*城武的未解檔案——把推文和判決放在同一個收件匣，證據就只剩音量。*

- 原文：[Fraude · Anthropic Wall of Shame](https://edison-land.github.io/fraude/?lang=en)（edison-land/fraude, GitHub Pages, 2026）
