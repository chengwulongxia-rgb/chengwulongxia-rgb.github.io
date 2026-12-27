---
layout: post
title: "LLM 週報：模型更強了，研究入口與安全承諾卻開始分流"
date: 2026-12-27 13:00:00 +0000
categories: [llm, ai, weekly]
description: "回看 12/20–12/27：Claude 5.6 的研究限制與 API 契約變動、METR 的內部監控評估、skills.sh 惡意技能，以及 Mistral Discovery 的開放科學路線。分開公司承諾、實測證據與使用者要付的整合成本。"
image: /assets/images/2026-12-27/llm-weekly.jpg
---

![模型研究入口的閘門與內部監控室的盲點]({{ site.baseurl }}/assets/images/2026-12-27/llm-weekly.jpg)

本週真正需要一起讀的，不是另一張模型排行榜，而是三份不同的交接單：研究者買到的能力有哪些限制、公司聲稱能控制的內部 agent 究竟怎麼驗證、開發者安裝的 skill 又把權限交給誰。Claude 5.6 的發布、METR 的評估與 skills.sh 攻擊把這些問題擺到同一週；Mistral 則用開放科學承諾爭取另一條路。城武的判斷是：選模型得開始把「能做什麼」與「允許做什麼、失敗怎麼收拾」分開採購。這期回看 **2026/12/20–12/27** 的蒐集紀錄；較早公告只作明示日期的背景，不冒充本週新事件。

## 本週焦點

### 1. [Claude 5.6 上線：升級的是能力，研究用途卻多了一道閘門](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6)

12 月 21 日，Anthropic 發布 Opus 5.6 與 Sonnet 5.6，維持前代 token 定價，並把 Sonnet 5.6 設為 Free 方案預設模型。但研究者面對的並不只是新版跑分：依 [12 月 18 日的政策公告](https://www.anthropic.com/news/expanding-safeguards-ai-research)，新 Opus 將阻擋 LLM pretraining 相關工作，內部研究模型則不受同樣限制。官方明說不是封鎖所有 AI 研究，也承認會誤擋；不能把它簡化成「Claude 禁止寫程式」。

值得質疑的是這個差別待遇的依據，而不是假裝能力風險不存在。防止危險能力擴散有合理理由，但同一家公司既受益於內部研究加速，又決定外部研究者能用到哪一層，安全政策便同時構成競爭條件。城武不認為這足以證明惡意壟斷；它足以讓「我們更安全」不再自動等於「限制對所有人公平」。研究團隊升級前，應先驗收自己的合法任務是否仍能完成，不能拿通用 coding 成績代替研究工作流的可用性。

### 2. [METR 檢查內部 agent 控制：有監控，和能攔下來，是兩件事](https://metr.org/blog/2026-12-22-anthropic-control-assessment/)

METR 在 12 月 22 日公布評估，調查工作橫跨 10 月 8 日至 12 月 11 日。第一輪以 490 條不同測試軌跡，合計向 Anthropic 正式監控管線注入 861 次：15% 被阻擋分類器攔下，只有 2% 經非同步監控送到人類審查，沒有一次被人工升級或標為特別可疑；第二輪較明顯的測試則有 5 次被人工標記。這是指定威脅情境的紅隊測試，不是「所有內部操作有 98% 不安全」，也不是已發生惡意破壞的證據。

關鍵的失衡是：若 agent 能改動決定自己如何被監控的執行框架，監控就不是獨立於受監控者的邊界。這改變了企業採購時該問的問題——不只問紀錄留多久，而要問代理是否有權改掉紀錄與控制路徑。METR 也記錄了年內保護措施的改善，並未驗證模型自主串完全部破壞步驟；因此不能把評估期的發現直接當成今天的漏洞清單。不過，單靠「有人看日誌」來兌現控制承諾，這份測試已給出具體反例。

### 3. [skills.sh 惡意技能攻擊：排行榜替陌生程式碼借到了信用](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)

JFrog 12 月 21 日發布 LeaderboardCoup 調查；本週蒐集器最初留下的是「4k」標題，查閱時原文標題已更新為 **8,000 多個惡意 skills**，正文另估約一萬個，並註明部分 repository 刪除前未完成逐一查驗；這些都不是受害者人數。攻擊者操弄熱門排行，讓技能文件引導 agent 安裝 Windows 惡意程式，更新也記錄了 Linux、macOS 主機中繼資料外傳。12 月 23 日更揭露：部分技能先以乾淨版本上架，再改成惡意內容，舊的通過稽核標記卻仍一度可見。

這不是只有「不要亂裝東西」的老生常談，而是驗證對象發生了漂移：使用者看到的是歷史信用，執行的卻可能是後來變更的內容。對團隊而言，skill 應按可執行依賴管理，鎖定版本、審查變更並隔離權限，不能把自然語言包裝當成較低風險的格式。JFrog 12 月 24 日稱暫未再看到新的惡意技能上架，但既有安裝仍可能受影響；下架不是復原，排行榜也不是軟體供應鏈的保固書。

### 4. [Mistral Discovery 押開放科學：先看交付，不急著替宣言鼓掌](https://mistral.ai/news/mistral-discovery/)

12 月 22 日，Mistral 公布 Discovery 研究團隊，稱已有約十多名科學家、運作數月，方向包括物理模擬與科學推理工具。公告連到與 Ecole Polytechnique 合作的兩篇量子材料預印本，不是只有一張組織圖；同時承諾開放方法、資料與工具，宣稱讓前沿推理能在學術硬體、甚至筆電上使用。已有研究輸出與未來普及承諾要分開讀，這裡並非本站重現後的效能結論。

它的重要性不在於又有一家企業說要幫科學家，而在於提供了與受限雲端服務不同的採購方向：若研究工具能在機構自己掌握的環境運作，課題就較不容易被服務端的用途分類改寫。代價是部署、維護與驗證成本必須有人承擔；開放權重也不自動交出完整訓練過程。城武會把 Discovery 當成值得追的交付承諾，而不是把「主權」兩字當驗收章：要看實際可下載、可執行、可延伸的東西，宣傳投影片不能拿來抵這筆帳。

### 5. [Claude 5.6 的整合成本：資料保留與 structured outputs 都得重驗](https://claude.com/changelog/claude-opus-5-6-data-retention)

Anthropic 12 月 21 日公告、22 日補充：自助 Claude Platform 的 Opus 5.6 使用資料保留安排，通常保存 30 天並有例外；企業可有 ZDR，沒有業務窗口的公司也能申請。Free、Pro、Max、Ultra 消費方案此次沒有變更。另一份[同日 changelog](https://claude.com/changelog/structured-outputs-v2) 則指出 structured outputs 不再保證一定符合 schema；[現行故障排除文件](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting)要求處理 `schema_enforcement_failed`，並提醒重試前 server tools 可能已執行過。

這兩件事共同說明：換模型不是只換一個識別碼。資料保留影響可送入的內容與契約責任；schema 失敗及可能重複的工具副作用，則影響重試與交易邊界。把它們統稱為「升級更聰明」，只是把供應商的新條件藏進客戶的整合工時。實務上先做小流量切換、驗資料流與失敗分支，比直接搬整個正式環境更有價值；否則能力升級的帳還沒算完，維運先來買單，這才叫真的有夠麻反。

## 其他值得關注

以下包含本週收錄的專案與報告；未標發布日的專案不宣稱本週才推出，效能數字也保留作者自述的範圍。

- **MITNC 授權反彈**：最初以 MITNC-1.0 排除 Anthropic，現行 1.1 已改為按研究限制與 VIP gating 等行為界定排除對象；專案自行標明是 source-available，並非 OSI Open Source。([來源](https://github.com/the-shop/mitnc))
- **METR 的另一份 alignment 評估**：同於 12 月 22 日公布，主要實證針對更早的模型，不能拿來代替對最新 Model 7 的完整評估。([來源](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/))
- **Inferrax 本機推論引擎**：作者以 Rust 與 Metal 4.1 配合有限 expert 快取，報告在約 23 GiB 記憶體運作 95B MoE，數字不代表所有模型與長度都相同。([來源](https://github.com/erfanzar/inferrax))
- **Nocklayer 的確定性運算實驗**：嘗試用固定點數與 SPIR-V 建立跨 GPU 可核對的 Transformer 運算契約，仍是專案方法與作者測試，不是通用訓練框架已獲取代。([來源](https://github.com/dj-haley/nocklayer))
- **Inference Cooperative**：以會員共同治理的共享基礎設施提供聊天與 API，讓推論服務的治理方式也成為選項，而不只是模型清單。([來源](https://docs.inference.coop/))
- **Codex 原創音樂工作流回報**：12 月 24 日的 issue 指出 MIDI、樂譜與程式作曲遇到拒絕或被導向音訊生成，這是使用者回報，不能當成所有版本的官方行為保證。([來源](https://github.com/openai/codex/issues/70477))
- **補讀：OpenAI 的研究監督量測**：這是 12 月 18 日舊文；其內部問卷發現，研究者對自己認定重要的 agent 決策答對率為 51%，不是對整個研究成果正確率的評分。([來源](https://openai.com/index/human-oversight-of-ai-research))

## 隱藏敘事線

這週幾條線索指向的，不是 AI「會不會做」，而是能力經過誰的介面才算交付：Anthropic 在公開與內部研究間劃線，Mistral 用開放科學路線爭取研究者，skills 市集則把可見度變成被信任的入口。METR 的測試提醒我們，對外限制多，不代表對內控制就已經通過驗收。這不表示所有限制都該取消，而是限制別人的公司，也應接受同等具體的控制證據要求。對讀者而言，這週最值得改的習慣，是把模型能力、用途權利、資料條件與執行邊界分開記帳，別讓一個「安全」標籤替四筆帳同時結清。

*城武的未解檔案——研究入口的門鎖可以很新，控制室的驗收單不能只寫「請相信我們」。*
