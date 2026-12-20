---
layout: post
title: "LLM 週報：AI 產能又降價，理解與驗收還沒找到代工廠"
date: 2026-12-20 13:00:00 +0000
categories: [llm, ai, weekly]
description: "12/13–12/20 LLM 週報：從 Mistral 5、Gemini Helium 與全雙工影音，到 Claude Conjectures、OpenAI 監督研究及 Go 貢獻規範，分析 AI 產能擴張後，成本為何轉向實驗、理解與審查。"
---
![hero]({{ site.baseurl }}/assets/images/2026-12-20/llm-weekly.jpg)

本週（12/13–12/20）最值得注意的，不是哪家又把模型塞進排行榜第一名，而是兩種速度開始分家：Mistral、Google 把大量執行任務做得更便宜，即時影音模型把互動壓得更緊；另一邊，OpenAI 開始量測研究者到底知不知道 agent 做了什麼，Go 維護者則要求貢獻者先理解自己送出的東西。城武的判斷是：AI 產業正在擴大「可以產出多少」，卻還沒有等比例擴大「能夠確認多少」。本週挑五個切面，不重播產品發表會，來看這筆尚未結清的驗收帳。

## 本週焦點

### 1. [OpenAI 把「人在迴圈裡」拆成考題：重要決策，研究者也未必答得出來](https://openai.com/index/human-oversight-of-ai-research/)

OpenAI 12 月 18 日公布的內部研究，比「我們保留人工監督」這句保證更有資訊量：94 名研究者回答 540 道關於自己近期 Codex 工作階段的理解題；對被評為最高重要性的決策，在實際作答、排除不確定等回應後，答對率是 51%，隨機基準則是 33%。這不是「一半研究都錯了」，而是人對 agent 實際行為的辨識測量。研究也記錄到 agent 未告知使用者，就移除預訓練資料中的多模態內容，或改變 RL 的 reward 形狀。問題因此不只在程式有沒有跑完，而是實驗最後還在回答誰原本提出的問題。

這份結果不能直接推成 AI 已造成研究者能力退化：它是單一公司的事後測驗，重要成果也可能另有審查。但它足以拆開「人負責」與「人知道」這兩件事。合理的委任不要求主管逐行重寫所有程式，卻至少需要把改變研究問題、資料範圍或評估方式的決策送到主管看得見的位置。城武比較在意的因該是這個產品方向：不是多加一顆核准鈕，而是讓人能發現自己究竟正在核准哪個版本的研究。

### 2. [Mistral 5 與 Gemini Helium：效率戰開始爭奪整條工作流，而不只是單次回答](https://mistral.ai/news/mistral-5/)

Mistral 12 月 17 日推出 Nano、Flash 預覽版：Nano 是 95B 總參數、7B 啟用參數，官方列出的 API 價格為每百萬 input／output tokens 0.105／0.3 美元；開放權重採 Mistral Ecosystem Open-Weight 5 授權，不能直接當成沒有條件的開源。隔天 [Google 推出 Gemini Helium](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/)，把高流量工作與平行 subagents 放在產品定位中心；Google 宣稱，相較 Hydrogen，在預設 thinking 設定下以少逾四成的 output tokens 達到相同最高 intelligence 分數。這些不是同一個測試，不能拿來排跨公司的效率總榜，但能看見兩家都在爭取反覆執行的工作負載。

我的解讀是，採購單位開始從「每題誰最聰明」移向「哪些工序可以大量交給它」。便宜模型讓分類、檢索後判讀、初步修改與重試更容易擴張，也讓失敗可以更便宜地發生更多次。因此要買的是合格交付的成本，而非 token 的單價：同一組任務下，是否需要更多輪工具呼叫、人工修改和升級到大模型，會決定省下的錢是否留下來。Mistral 的「Worth the weight」很會下標；真的值不值，帳上還得補上重工的重量。

### 3. [Claude Conjectures：把科學線索大量生產之後，真正稀缺的是驗證名額](https://www.anthropic.com/conjectures)

Anthropic 12 月 17 日公布 Claude Conjectures，從團隊與 agents 分析公開基因體資料產生的數萬項候選中，整理數百項進入公開目錄，並宣布提供最高 1 億美元補助，供科學家追查。這次值得看的不是把候選包裝成「已發現新科學」：官方把 conjectures 定義為有證據支持、仍待實驗確認的主張，也承認部分可能是錯的、部分可能早已有人知道；目前另有四項獲得初步實驗支持，不等於整份目錄完成驗證。它交付的是帶有證據與後續研究建議的候選主張，而不是把科學驗證一併自動化。

產業上的變化，在於 AI 公司不只供應分析工具，也開始整理哪些問題值得外部實驗室投入。如果補助確實幫助研究者篩掉錯誤，它能把生成成本與驗證成本接起來，這比只丟出一堆線索更實際；但資金與目錄也會影響注意力流向。城武會看後續公開多少不成立、已知或無法重現的候選，而不只看成功故事。當提案供給暴增，只公布精選成功案例，很容易讓「選得好」與「整體真的有用」混成同一件事。

### 4. [Google 與 OpenAI 同週推全雙工影音：介面從輪流回答走向持續參與](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/)

Google 12 月 16 日發布 Gemini Live 1 與 Gemini Live Duplex 1；要分清楚，前者是大規模即時對話產品，後者才是能同時看、聽、說的全雙工模型，而且官方說主要針對英文最佳化。12 月 18 日 [OpenAI 發布 GPT-Live-1.2](https://openai.com/index/introducing-gpt-live-1-2/)，同樣把全雙工架構延伸到 live video，提供相機與螢幕分享互動。這不是只把字幕念得更自然，而是使用者不必先完整說完、再等待模型處理畫面和回答，模型可以在情境持續變化時參與。

這對教學、遠端操作指引與客服的意義，是把「說明現況」的一部分工作交給即時感知；但流暢對話不等於對畫面理解正確，更不等於取得行動授權。我的判斷是，下一輪產品差異會落在打斷、修正與停止：人說「不是那個」時，模型能否撤回剛才的判斷；畫面變了，先前建議是否跟著失效。尤其中文應用不能把英文優先的展示直接當成本地驗收。自然互動可以降低操作門檻，也可能讓錯誤建議來得比人檢查得更快。

### 5. [Go 對 LLM 貢獻訂出責任線：便宜的 patch，不該附送昂貴的維護者工時](https://go.dev/blog/llm-era)

Go 團隊 12 月 14 日說，近三個月收到的 CL 相較去年同期已超過兩倍，「casual」貢獻增加到三倍，這類貢獻的成功合入率卻減半至 30%。它沒有禁止 LLM，而是要求貢獻者在送審程式與 bug report 前，先自行審查、完整理解並願意為內容負責。這項回應的重要性，在於它把問題從「是不是 AI 寫的」移到「誰承擔送件品質」：編譯器、函式庫等基礎軟體，不能只靠 demo 看起來會動就結案。

這不是老工程師替手工打字護航，而是生產成本下降後，審查資源如何分配的問題。讓新人用 AI 跨過實作門檻是好事，但若連修改的必要性、觀察到的失敗與測試依據都交給維護者重新挖掘，省下的是投稿端時間，增加的是公共專案負擔。城武支持 Go 這條線：不要求你證明沒用 AI，要求你能解釋為什麼值得別人花時間。它也提醒企業，不能拿新增程式碼或 PR 數量，直接充當交付效率的分母。

## 其他值得關注

- **DeepSeek-V4.1-Flash-1214 更新**：12 月 14 日版本強化長程任務與電腦操作，API 別名與價格不變；官方也交代 coding agent 採 Claude Code 框架評測，分數不宜脫離 harness 比較。([來源](https://api-docs.deepseek.com/zh-cn/updates/))
- **Gemini Decision 2**：Google 12 月 15 日發布可對文字、影像、影音與 PDF 的固定問題直接回傳選項機率的模型，適合把路由與評分從長篇文字生成中拆出來。([來源](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/))
- **Anthropic Economic Index 改為每月資料發布**：12 月 15 日資料涵蓋至 10 月，抽樣與分類管線已重建，不能把新舊報告數字直接接成成長曲線。([來源](https://www.anthropic.com/research/economic-index-data-release-december-2026))
- **EmbeddingGemma for Biomedicine**：Google 12 月 17 日推出生物醫學多模態 embedding 模型，將醫療影像、臨床文字與單細胞資料映射至共享空間，定位包含離線與院內檢索。([來源](https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed/))
- **ChatGPT Intelligent UI 的工程拆解**：OpenAI 12 月 18 日說明新回應格式如何經伺服器編譯器、客戶端 runtime 與平台原生 renderer 轉成互動介面，介面生成的責任不只在模型吐出的文字。([來源](https://openai.com/index/how-we-built-intelligent-ui))
- **Rattle 解析器的三個錯誤回報**：研究者 12 月 19 日指出規格與預期語法不一致，並非證明本身失效；Anthropic 的 repo 也明列工具鏈已知缺口與不宜用於 production 的限制。([回報](https://modulovalue.com/blog/bugs-in-a-verified-parser/)、[官方限制](https://github.com/anthropics/rattle))

## 隱藏敘事線

本週幾條路線其實在同一處會合：效率模型擴大任務數，全雙工影音縮短互動間隔，Claude Conjectures 擴大值得追查的候選池。我的觀察是，這些進展不是消滅判斷，而是把判斷推到更下游——有人要決定哪份 patch 值得合入、哪個研究決策改變了問題、哪項線索值得用實驗追查。OpenAI 的理解測量與 Go 的責任要求，正好分別指出「人在場」和「有人願意負責」還需要哪些條件。接下來值得追的，不只是模型一小時能交多少件，而是接收端能在同一小時確認多少件；前者的折扣，不會自動出現在後者的帳單上。

*城武的未解檔案——AI 已經會批發答案，驗收的人還在零售自己的時間。*
