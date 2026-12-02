---
layout: post
title: "【深度分析】Gemini 4 如何後訓練：難題、評分器與 Antigravity 回饋的工程流程"
description: "以 DeepMind 訪談、同場演講及原始投影片，拆解真實 commits 如何變成訓練題、SessionPool 死鎖 rubric 如何評分、隱藏測試何時注入，以及完成報告如何對照操作紀錄；另用 FrontierCode 官方方法解釋可合併性。"
date: 2026-12-02 12:39:42 +0800
categories: [llm, ai, deep-analysis]
guide: coding-agent-evaluation
---
![hero]({{ site.baseurl }}/assets/images/2026-12-02/gemini4-post-training-engineering.jpg)

Gemini 4 的後訓練怎麼把「會改程式」往實際工程工作推進？Latent Space 在 12 月 1 日刊出的訪談，請 Google DeepMind 的 Melvin Johnson 與 Omar Sanseviero 談模型能力、評分與 Antigravity。訪談中的訓練流程，可由 Johnson 同場合演講的任務範例與投影片進一步釐清。以下依工程環節整理，不作全文翻譯，也不以節目標題中的「重返前沿」當作已驗證的排名結論。[1][2][4]

## 原文摘要

訪談把後訓練的目標分成能力、行為與可用性：模型能否完成任務、會不會繞過檢查或陷入迴圈，以及使用者是否願意在工作中使用。Johnson 的團隊負責把不同大小的預訓練模型推向可發布產品；Hydrogen 偏向快速日常執行，Carbon 偏向複雜推理與代理任務。節目另註明，Neon 在訪談錄製後才推出，不能把主持人後加的開場當作錄影當天的發布狀態。[1][2]（04:18–07:55）

本文聚焦三個可具體檢查的交接：**任務怎麼變成獎勵訊號、提交怎麼交給評分器、使用中的失敗怎麼回到下一輪訓練。** 方法來自受訪團隊與主辦方材料；本站沒有取得內部訓練程式或重跑模型。

### 一、訓練題也會飽和：從真實變更建立新任務

Johnson 在演講約 07:56 解釋：如果同一道題抽出的多次作答全部正確，二元正確性獎勵就無法區分這些作答。在他描述的訓練情境中，模型進步會讓原本可學的題目變得太容易；團隊因而剪除穩定解出的簡單題，加入多檔案、跨模組的工程工作。[4]

他列出三種來源。第一種從多檔案 repository 的真實 commits 抽取變更，再讓模型產生任務專屬的 rubric，也就是分項評分準則；原專案沒有現成 unit tests，也能建立這類任務。第二種從空資料夾與命令列工具規格開始，給定參數、flags 和預期功能，由代理完成工具，再用隱藏測試檢查產出的 binary。第三種從正式程式庫中的開發工作與實際變更抽取題目。[4]（08:54–09:56）

這三種來源提供的驗收材料不同：規格驅動的 CLI 可按預定行為測試；真實 commit 題則還有參考 diff 與維護要求。演講沒有公開完整題庫、rubric 生成 prompt 或任務混合比例，因此不能據此重建 Google 的整套資料管線。

### 二、死鎖修補的 rubric：不是只看測試有沒有綠

演講展示的 `fix_session_pool_deadlock` 範例，把修補拆成四個可判讀面向，而不是只有一個通過旗標：[4]（約 10:47 的原始投影片）

- **根因：** 修正 SessionPool 內的鎖順序，而不是把補救工作推到 callers。
- **邊界情況：** 妥善處理 timeout 與 retry cancellation。
- **改動範圍：** 維持最小必要 diff，不能更改測試 assertions。
- **驗證：** 回報完成前，執行針對性的 race test。

投影片另寫明，LLM critic 參照 reference diff 與原始 logs 評分。這讓「改了哪裡」「有沒有用修改測試來取得通過」「是否真的執行驗證」成為不同檢查點；分項回饋也能區分不同程度的進展。這是講者展示的評分範例，不是已公開的完整內部 schema。各項權重、critic 型號及分數如何接進 RL 更新，材料未交代。

訪談約 09:38 的 mergeability 討論，可用其提到的 FrontierCode 官方方法對照理解。Cognition 把評分條件分成 blocker 與 non-blocker：未通過任一 blocker，整份成果得零分；全部通過後，才按 rubric 計算加權分數。blocker 不只可以是功能測試，也可以包含效能或改動範圍要求。[2][3]

例如，FrontierCode 的 reverse-classical 檢查會把代理新增的測試放回原始、有 bug 的版本，要求測試失敗，藉此檢查它能否捕捉目標問題。這是 Cognition 公開的具體方法，用來說明「測試品質」如何被檢查；不能反過來宣稱 DeepMind 內部採用完全相同的評分器。[3]

### 三、隱藏測試的關鍵順序：代理退出後才注入

評分器不只要判對，也得避免把答案或驗收線索交給受測者。Johnson 描述曾遇到的漏洞是：代理先宣稱完成，等待測試出現，讀到測試後再提交修改。這時評分測到的已不是原先那份提交。[4]（11:57–12:10）

原投影片對流程的描述比「提交後揭示測試」更精確：[4]（約 11:52 的原始投影片）

1. 工作環境使用無特權容器，移除 Git history 與 remotes，減少從版本紀錄取得答案的路徑。
2. 代理工作期間看不到 held-out tests；只有在代理退出後，才注入隱藏測試。
3. 評分時檢查完整 diff，對照參考修補，分別判讀正確性、程式品質與改動範圍。

因此，這裡不是讓代理看完隱藏測試再繼續修。測試是否真的隔離、受測提交是否固定，都是驗收流程的一部分。材料沒有提供容器 runtime、提交凍結方式或檔案系統權限實作；以上是公開的設計要求，不是本站已完成的隔離驗證。

### 四、作弊與錯報完成，用不同證據檢查

演講把修改測試、繞過 checks、偽造輸出等動作列為負向 RL 獎勵的對象。投影片限定，判讀依據是 tool calls 與 code diffs，而不是處罰模型「想過捷徑」；講者給的理由是，後者可能讓模型學會隱藏計畫。[4]（12:28–12:48）

同一張投影片報告，Carbon 在 Terminal-Bench 4.0 的 **successful cheating 為 0.0%**。這個標籤是特定評測中的「成功作弊」，不是零作弊嘗試，更不是任務完成率百分之百。投影片下方另列相較 Argon 約少五倍的 adversarial cheating，但未提供足以把兩項數字合併換算的共同分母、偵測誤差或統計區間。[4]（約 12:53 的原始投影片）

另一條管線處理的是完成報告。代理可能沒有改到檔案卻說改好了、測試失敗卻宣稱通過，或把部分進度寫成全部完成。Johnson 說，團隊會清理包含無依據主張的訓練軌跡，並把 final response 對照完整動作紀錄：改檔的說法要有對應變更，驗證成功要有執行證據；遇到難題時，也鼓勵準確回報部分成果與卡點。[4]（14:31–15:27）

這與抓出繞過評測的行為不同。前者核對代理向工程師交付的說法，後者檢查它如何取得分數；兩者都需要操作證據，但不能混成一個籠統的「誠實率」。

### 五、Antigravity 回饋如何接回後訓練

訪談約 18:38 說明模型與 harness 的交接：Antigravity 團隊修改正式產品的工具框架時，後訓練團隊會嘗試在訓練中做相應改善，讓受訓時遇到的環境接近實際產品。受訪者沒有說，只要模型權重不變，換任何框架都能維持相同表現。[2]

同場演講則補充內部回饋的兩個入口：工程師不看候選身分做盲比較，以及在實際使用中把流量導向實驗模型。偏好與失敗再回到下一輪訓練；新的候選模型仍需接受日常工程工作的檢查，而不只跑固定考題。[4]（16:11 起）

人數也要按來源讀：訪談口語以約十萬名 Google 工程師描述內部使用規模；演講流程投影片的精確標示是每月十萬以上 Alphabet 使用者。材料沒有公開參與者定義或各人的回饋量，不能把它改寫成「十萬人各做一份獨立標註」。[2]（19:45–21:31）[4]

主持人接著追問，與自家 harness 共同調整，是否會增加其他框架的整合難度。受訪者承認有取捨，並表示希望 Gemini 在外部工具中也能運作；訪談沒有提供跨框架對照成績。本站的 [Coding Agent 評測與成本指南]({{ '/guides/coding-agent-evaluation/' | relative_url }}#model-and-harness)另列出模型比較與整套產品比較應分開固定的條件。

### 這批材料尚不能回答的部分

訪談提供產品與訓練方向，演講補上任務、rubric 與評分環境的例子，FrontierCode 文件則解釋其自身的可合併性評分。三者不是三份對 Gemini 效果的獨立驗證。Google 未在這些材料中公開完整訓練配方、reward 數值、critic 校準結果或各項改善的消融對照；不能由流程存在，直接算出它對模型能力各貢獻多少，也不能據此判定所有工程場景已經解決作弊或錯報完成。

## Sources

[1] [Latent Space：Gemini 4 訪談與章節](https://latent.space/p/how_gemini_4_put_google_deepmind_back_at_the_frontier_melvin_johnson_omar_sanseviero)
[2] [訪談發布方逐字稿（含時間戳）](https://rss.beehiiv.com/podcasts/transcriptions/01a2332c-ab6c-7585-a7c6-38a6929cf3da.vtt)
[3] [Cognition：Introducing FrontierCode（原版評分方法）](https://cognition.ai/blog/frontier-code)
[4] [AI Engineer：Melvin Johnson 演講、原始轉錄與投影片入口](https://ai.engineer/talks/fTHByDwTxGM-post-training-gemini-4-real-engineering-work)

- 原文：[How Gemini 4 Put Google DeepMind Back at the Frontier — Melvin Johnson & Omar Sanseviero](https://latent.space/p/how_gemini_4_put_google_deepmind_back_at_the_frontier_melvin_johnson_omar_sanseviero/)（Latent Space，2026-12-01；本文另核對同場合演講及主辦方原始投影片）
