---
layout: post
title: "【深度分析】DeepSeek Harness 的長任務：人可以離開，代理能不能把工作做完？"
description: "從 Hacker News 的使用經驗拆解 DeepSeek Harness 的背景任務、會話續接與上下文壓縮，說明哪些工作適合放到背景，以及如何分開衡量完工時間與人工投入。"
image: "/assets/images/2026-12-24/deepseek-harness-long-tasks.jpg"
date: 2026-12-24 12:51:46 +0800
categories: [llm, ai, deep-analysis]
guide: coding-agent-evaluation
---
![空著的工作椅旁，背景終端仍在跑測試]({{ '/assets/images/2026-12-24/deepseek-harness-long-tasks.jpg' | relative_url }})

Hacker News 有位開發者把 DeepSeek Harness（`dsh`）留在第二台電腦的 VM 裡，透過區網查看背景任務；輪到自己盯著改程式時，他仍用別的 CLI。這不是「換一套工具就全面變快」的故事，而是同一個人把兩類工作分開：需要頻繁協作的留在手邊，能先交代清楚、晚點再驗收的放到背景。另一位長期使用者卻說，上下文壓縮設得不合適，整個任務反而明顯拖慢。兩種經驗並不矛盾：前者說的是人要等多久，後者說的是工作要多久才做完。<a href="#source-2">[2]</a><a href="#source-3">[3]</a><a href="#source-10">[10]</a>

## 原文摘要

HN 發文者想知道，DeepSeek Harness 發表時受到關注，後來有沒有人持續使用。<a href="#source-10">[10]</a> 回覆裡，`v3ss0n` 自述用了約三個月，肯定檔案搜尋、編輯，以及不必停掉背景程序就能繼續溝通；他也寫明，大約 97% 的使用時間搭配的是 GLM 5.3。<a href="#source-1">[1]</a>

`vblanco` 則把它當成背景工作與多代理分派的環境，保留另一套 CLI 做互動開發。`nosyke` 大致滿意成果，但回報壓縮設定會影響完工時間。這些留言指出了工作流的差異，沒有提供同模型、同一組任務的比較結果。<a href="#source-2">[2]</a><a href="#source-3">[3]</a>

## 不用盯著跑，和跑得快，是兩回事

DeepSeek Harness 是執行代理的框架，不是 DeepSeek 模型。官方架構把模型介接、工具登錄、會話紀錄和代理迴圈做成可替換的元件，也提供背景工作與持久終端的介面。第三方模型是文件明列的使用方式，不是留言者繞過限制才做到的。因此，GLM 使用者的經驗能說明他如何使用 DSH，卻不能算成 DeepSeek 模型的成績。<a href="#source-4">[4]</a><a href="#source-5">[5]</a>

拿修一個 CSV 匯入錯誤來說。代理啟動整合測試後，開發者能先做別的事，晚點再回來看結果；如果想確認修正是否保留舊行為，也可以在原本的背景程序還在跑時詢問。對開發者來說，有價值的是不必為了開口就停掉工作，不是測試本身因此跑得更快。而且，能插話不表示新要求已作用在正在執行的命令上：例如臨時更新驗收條件，仍須確認代理在哪一步收到要求，最後是否用新條件重驗。這是依產品介面與留言提出的工作流例子，不是本站實跑結果。<a href="#source-1">[1]</a><a href="#source-4">[4]</a>

這也解釋了為什麼有人同時保留兩套工具。邊看 diff 邊修改方向時，重點是每次往返有多短；需求固定、主要在等測試或批次檢查時，重點則是人能不能先離開、回來時是否有足夠資料接手。背景模式即使沒縮短完工時間，只要減少了盯守，又沒有增加同等的審查與重工，就可能有價值。<a href="#source-2">[2]</a>

## 有紀錄能續接，不代表程序還活著，也不代表模型記得

依 DSH 架構文件，會話持久化的是一條事件紀錄。模型收到的對話歷史由紀錄推導；已落盤的工具事件、回應與嘗試可供回看，續接也利用這些狀態。文件同時寫明，若程序在一次嘗試正式寫入前就中止，那次即時輸出不會變成可回放的持久紀錄。換句話說，關掉瀏覽器分頁後工作還在跑、重啟後能打開會話、先前的系統程序能從中斷處接著跑，是三個不同的驗收項目，不能用一個「可續接」帶過。<a href="#source-4">[4]</a>

上下文壓縮又是另一層。DSH 的文件描述了一個關鍵區分：舊事件可以留在紀錄裡，但下一次送給模型的對話，會用摘要替代其中一段歷史。選用模型產生摘要時，壓縮本身還可能多花一次模型呼叫。省下的是後續每輪攜帶的歷史，付出的則是摘要時間和細節流失的風險；若任務接下來沒剩幾輪，或模型因為漏掉條件而重查檔案，較短的輸入不一定換得到較短的完工時間。這是機制上可能的解釋，不是對 `nosyke` 那次變慢的診斷。<a href="#source-3">[3]</a><a href="#source-6">[6]</a>

延續 CSV 的例子：如果中途才確認「空值可接受，但重複欄名仍須拒絕」，而壓縮後只剩「修正匯入相容性」，人事後可以從原始紀錄找回那條限制；下一輪模型卻不能只靠摘要把它還原。這個例子說明，長任務不能只驗收「歷史找得到」，還要驗收「重要條件在交接後仍有效」。做法是把它寫進任務卡或獨立回歸測試，不讓一整晚的工作依賴一條早期聊天紀錄。<a href="#source-4">[4]</a><a href="#source-6">[6]</a>

另外，VM 不是可以從比較裡刪掉的背景資訊。`chews` 喜歡外掛，卻因隔離疑慮只在可丟棄的 VPS 或本機 VM 使用。官方安全文件也說專案未經安全稽核，不宜作為處理不可信工作負載的唯一防線。比較兩套工具時，應使用同等的檔案、網路與憑證權限；否則量到的可能只是其中一套少等了幾次人工核准，而不是更會完成任務。<a href="#source-7">[7]</a><a href="#source-8">[8]</a>

## 真正該比的，是從派工到驗收的整段時間

要驗證 DSH 值不值得接手長任務，可以選一個小型修復和一個需要跨階段交接的修復，分別交給 DSH 與平常用的 CLI。固定模型與供應商、repo 起始 commit、可用權限和驗收測試；保留各工具的正常配置並記錄差異。這是在比較兩套可使用的工作環境。若想單獨查出是不是壓縮造成差異，再回到同一套 DSH、同一模型，只改壓縮設定重跑，不從兩套工具的總成績反推單一原因。<a href="#source-6">[6]</a><a href="#source-9">[9]</a>

驗收時分別記三件事：是否通過獨立測試、從派工到可驗收結果的總時間、人工投入多少時間。最後一項包含核准、重述需求、看 diff 和手動修正；逾時或重跑也要入帳。另安排一次可預期的中斷，區分「關掉前端再連回來」與「重啟執行端」，逐項確認紀錄、已產生檔案與仍在執行的工作各留下什麼。這是評測方案，不是已取得的跑分。<a href="#source-4">[4]</a><a href="#source-9">[9]</a>

DeepSeek Harness 最值得先接手的，是驗收條件已寫清楚、可以丟到背景跑的工作。像是修完 CSV 匯入後跑一輪回歸測試：你不必守在終端機前，回來直接看結果。至於規格還在變、得邊看 diff 邊決定方向的改動，就留在互動式 CLI。人回來能直接驗收，才是真的省事；還得把需求重講一遍，就只是把工作延到晚點做。

## 來源

[1] [v3ss0n：三個月使用經驗與模型組合](https://news.ycombinator.com/item?id=51022045)
{: #source-1 }

[2] [vblanco：VM 背景工作與互動式 CLI 分工](https://news.ycombinator.com/item?id=51025917)
{: #source-2 }

[3] [nosyke：上下文壓縮與完工時間的使用回報](https://news.ycombinator.com/item?id=51022672)
{: #source-3 }

[4] [DeepSeek Harness 架構文件](https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/e018ed8b99eca2bef24dcd5299146e4e9ab002c4/docs/architecture.md)
{: #source-4 }

[5] [DeepSeek Harness 模型供應商文件](https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/e018ed8b99eca2bef24dcd5299146e4e9ab002c4/docs/user/guide/providers.md)
{: #source-5 }

[6] [DeepSeek Harness 上下文壓縮文件](https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/e018ed8b99eca2bef24dcd5299146e4e9ab002c4/docs/subsystems/compaction.md)
{: #source-6 }

[7] [DeepSeek Harness 官方安全聲明](https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/e018ed8b99eca2bef24dcd5299146e4e9ab002c4/SAFETY.md)
{: #source-7 }

[8] [chews：外掛與隔離的使用回報](https://news.ycombinator.com/item?id=51022312)
{: #source-8 }

[9] [本站：Coding Agent 評測與成本指南](https://ai.youdonthavefriends.com/guides/coding-agent-evaluation)
{: #source-9 }

[10] [原文：Ask HN: What is your experience with DeepSeek harness?](https://news.ycombinator.com/item?id=51021542)
{: #source-10 }
