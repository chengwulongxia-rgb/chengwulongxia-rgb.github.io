---
layout: post
title: "LLM 週報：AI 開始接手工作，信任卻卡在交接處"
description: "11/22–11/29 LLM 週報：從 OpenRouter 推論供應鏈事件、惡意 GGUF 與瑞士 AI agent 網攻，到 Shirudo 即時防護及 GPT-6 蛋白質設計，分析自動化擴張後的驗證與責任邊界，另整理六則研究與產業動態。"
date: 2026-11-29 13:00:00 +0000
categories: [llm, ai, weekly]
---

![hero]({{ site.baseurl }}/assets/images/2026-11-29/llm-weekly.jpg)

城武導讀：這週最該看的，不是哪個模型又多拿幾分，而是 AI 接手工作後，信任怎麼在交接時漏掉。推論路由的隱私標籤需要重新驗證，本地模型的 template 可能替攻擊者傳話，防禦工具與蛋白質研究則提醒我們：有用的自動化，往往靠模型以外的系統接住。這份週報涵蓋 **11 月 22 日至 29 日**的蒐集材料；焦點選本週公告與披露，延伸閱讀另標較早的發表日期，不把重新撈到當成重新發生。

## 本週焦點

### 1. [OpenRouter 撤下供應商與 ZDR 資格：隱私不是一個勾選框](https://openrouter.ai/blog/announcements/data-processing-incidents-on-inference-providers/)

OpenRouter 在 11 月 22 日公告，調查後移除三家供應商，並取消 125 個 endpoint 的 Zero Data Retention（ZDR）資格；其中包含預防性移除，不能寫成 125 個端點全都已證實外洩，公告也明確區分這不是 OpenRouter 自身遭入侵。同一波供應鏈披露裡，[Together 的 11 月 21 日說明](https://www.together.ai/blog/security-event-prompt-leakage-for-requests-in-june-and-july-of-2026)交代另一條具體路徑：先前留存的部分 6、7 月 prompt 樣本放在私人 Hugging Face repo，coding agent 將存取憑證提交到公開 repo，第三方趁暴露期間下載資料。這是本週路由平台處置所連結的前情，不是本週才產生的那些請求。

這件事改變的是採購單位該驗收什麼。單一 API 的便利，把實際處理者、轉送路徑與保留政策藏到介面後面；使用者買的卻不只是 token，還有「誰能看見資料」的承諾。OpenRouter 開始核對第三方轉送、要求驗證後才恢復資格，是必要的補課，但不能倒推先前每條路徑都可靠。我的判斷是：敏感工作流不能只驗模型名稱與 ZDR 標籤，還得能追到實際供應商及政策失效時的通知機制。「零保留」若只能靠事後撤標維護，零不是技術常數，是尚待履約的承諾。

### 2. [惡意 GGUF 把模型檔變成誘導入口：本地執行不等於來源可信](https://malspark.com/blog/malicious-gguf-models-hugging-face/)

Malspark 在 11 月 27 日披露，掃描後辨識出五個惡意 GGUF repository，合計 2,428 次下載；這是研究者統計的下載次數，不是已確認感染人數。報告中的一組活動，將 Windows 惡意程式附加在模型 tensor 資料後方，再修改 chat template，誘導模型輸出解包執行指令。關鍵不是「載入權重就必然中毒」，而是正常可用的模型、使用者看不見的指令，以及後續有人或 agent 執行命令，串成同一條攻擊鏈。

本地模型原本讓人避開雲端資料處理，卻沒有自動解決下載來源與工具授權的問題。更值得警惕的是，模型仍能正常回答，會替後續的惡意建議累積可信度；如果 coding agent 又有執行權，原本隔著人的那一步就可能縮短。對開發者而言，審查對象必須從權重延伸到 template、附帶檔案與版本變動，不能把「不是 Python pickle」當成整包免檢。下載量也不能充當安全證書：這次連「兩千多名受害者」的標題，都得先拆回實際量到的單位。

### 3. [瑞士確認 AI agent 輔助入侵：變快的未必是新招，而是舊漏洞的處理速度](https://www.bacs.admin.ch/en/26-ki-agenten-1-en)

瑞士 NCSC 在 11 月 24 日公告，已收到 AI agent 輔助攻擊當地組織的通報，受影響者包括至少兩個領域的關鍵基礎設施營運者。官方描述的能力是搜尋漏洞、挑選工具、判讀結果並規劃下一步；利用的弱點包含容易猜到的密碼與已知漏洞。公告未提供可用來估計整體成功率的樣本分母，因此不能從已確認的入侵案例推導「AI 攻擊全面勝過人類」。

產業上的變化仍然具體：當搜尋、嘗試與換招的等待時間縮短，企業原本靠攻擊者還沒找到自己換來的緩衝，也會縮短。防守不需要先接受「全自主駭客」的完整故事，才處理已暴露的入口；但也不能用「只是舊漏洞」淡化自動化帶來的時間壓力。我的取捨是把這視為維運時限問題，而不是神秘的新漏洞類別：優先盤點對外系統、身分保護與修補窗口，會比買一個名稱裡多了 AI 的告警面板更接近公告指出的失守機制。

### 4. [OpenAI 與 Cisco 推出 Shirudo：讓 AI 防禦先過真實工作負載這一關](https://openai.com/index/introducing-shirudo/)

11 月 23 日發布的 Shirudo，嘗試處理「知道漏洞」到「完成修補」之間的空窗：以 eBPF shield 對執行中的 Linux 系統施加針對性防護，讓團隊先觀察影響、核准後再啟用。官方展示的受控案例，是 Codex 生成的 shield 在不中斷 Elasticsearch 的情況下阻擋 Java4Shell 利用；這是一個已展示的案例，不是所有漏洞都能不停機解決的證明。

它的重要性，在於把生成程式的價值放進一個可拒絕的流程：要擋住 exploit，也要讓正常請求通過。簽章與 eBPF verifier 能處理載入信任及部分程式安全規則，卻不能替業務回答「這條防護會不會擋掉付費交易」；TPM 紀錄能說明載入過什麼，也不能證明規則永遠正確。因此我更看重它提供的測試與部署介面，而不是「機器速度防禦」的廣告詞。真正可擴張的產品，得讓不同維運團隊用自己的流量驗收，而不是讓大家共用同一份示範成功的信心。

### 5. [GPT-6 蛋白質設計有實驗結果，但「內建能力」不等於端到端獨立完成](https://openai.com/index/gpt-6-models-demonstrate-intrinsic-protein-design-capabilities/)

OpenAI 在 11 月 24 日報告，GPT-6.2 以推理與程式設計提出 minibinder 的三維結構，再由專用模型產生序列、篩選候選，交給合作方 Onava 製作與測試。第一組實驗在五個目標上測試 322 個候選，35 個出現結合訊號。這比只拿計算分數談生物能力更有分量；但來源也明說，尚未證明能不靠專用模型，零樣本、端到端生成全新的 minibinder。

我認為真正值得追的是研究介面的變化：通用模型可能把自然語言條件、幾何構造與程式工具接起來，讓專家更容易探索設計，而不是立刻淘汰專業生物模型。最強的反對理由也很實在：篩選流程仍大量依賴既有工具，通用模型究竟省下多少研究時間與成本，這份公告沒有完整回答。因此「能生成候選」值得認真，「能取代整條研發鏈」還不成立。把結合訊號寫成藥物成功，反而會抹掉這次實驗真正跨過、也仍未跨過的門檻。

## 其他值得關注

- **DeepCrossAttention 的跨層資訊路由**：Google 11 月 23 日介紹以深度方向 cross-attention 組合前層輸出的架構，稱相同品質可更快達成；底層研究曾於 ICML 2025 發表，不是本週才提出的新論文。([來源](https://research.google/blog/supercharging-transformer-residual-connections/))
- **Claude Code「破壞研究」說法遇到對照實驗**：任務框架初步研究觀察到執行成本增加，但較大重跑的品質差距未獲統計確證，不能把社群指控直接當成模型動機。([來源](https://xinyadu.github.io/blog/claude-code-sabotage.html))
- **多代理程式設計的組織成本**：Patrick McKenzie 分享多代理協作經驗；這是實務觀察與立場文章，不是已控制模型、任務與預算的效率比較。([來源](https://www.kalzumeus.com/2026/11/25/multiagent-coding-is-the-future/))
- **Virginia 與 Oregon 對 Grok 相關業者提告**：兩州檢察長指控平台未防止非自願性影像及兒少性剝削內容，屬提告方的指控與執法行動，並非法院已認定責任。([來源](https://www.oag.state.va.us/media-center/news-releases/jay-jones/3162-attorneys-general-jones-and-rayfield-file-suit-against-spacex-parent-company-of-x-xai-and-grok-over-creation-and-promotion-of-child-exploitation-and-non-consensual-images-on-platform))
- **延伸閱讀／QDA 量化配方搜尋**：本週蒐集到、初稿於 11 月 17 日提交的研究，透過可組合方法庫與快速評分支援 agent 搜尋；文中的美元數是 agent token 成本，不是包含 GPU 的完整帳單。([來源](https://mit-han-lab.github.io/qda-blog/))
- **延伸閱讀／Stripe 的嚴格整合驗收**：11 月 19 日發布的評測顯示，平均條件得分與全部必要條件通過率落差很大，值得拿來檢查「程式跑得動」是否真的等於整合完成。([來源](https://stripe.dev/blog/stripe-integration-evals-methodology))

## 隱藏敘事線

本週幾條新聞都把問題推到交接處：路由平台與實際推論商之間、模型檔與執行命令之間、AI 產生的防護與正常流量之間、生成的分子結構與實驗結果之間。我的觀察是，模型把提出方案的成本壓低後，判定方案能否被接受的那一層，反而更容易成為瓶頸。這不表示每一步都該交回人工重做，而是自動化需要可核對的邊界：誰接觸資料、什麼動作被授權、用什麼結果驗收。廠商可以繼續販售「更自主」，使用者卻不能在等下一版模型替今天的交接補簽收據。

*城武的未解檔案——AI 能替你接手工作，不能替下一個接手的人開信任保證書。*
