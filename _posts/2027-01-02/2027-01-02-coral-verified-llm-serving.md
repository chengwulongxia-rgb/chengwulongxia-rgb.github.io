---
layout: post
title: "【深度分析】Coral：第一個端到端驗證的 LLM serving 框架，端到端到哪裡為止？"
description: "華盛頓大學 SyFI 實驗室發布 Coral，以 Rust 與 Verus 驗證 LLM serving 的 host 控制層，宣稱吞吐可匹配或優於 vLLM。本文整理它的正確性規格、兩段驗證流程、266.8k 行執行碼與 733.0k 行證明碼的分布、六個部署的評測與作者承認的 TTFT 退步，並追問「端到端」的信任邊界停在哪裡。"
date: 2027-01-02 12:09:00 +0800
categories: [llm, ai, deep-analysis]
---

![hero]({{ site.baseurl }}/assets/images/2027-01-02/coral-verified-serving.jpg)

2026 年 12 月 30 日，華盛頓大學 SyFI 實驗室（作者 Shihang (Vic) Li、Keisuke Kamahori、Katie Hu、Thomas Anderson、Baris Kasikci、Simon Peter、Stephanie Wang）發表 Coral：一個以 Rust 撰寫、用 Verus 驗證的 LLM serving 框架，原始碼公開在 GitHub 的 coral-sys/coral。它的核心主張是：host 控制層對每個模型的參考計算圖做端到端功能正確性證明，並證明每個請求的輸出流與其他並發流量隔離；在效能上則宣稱匹配或優於調校良好的 vLLM——六個部署在 H100 與 MI210 上，吞吐為 vLLM 的 0.98× 至 1.64×，單一使用者速度最高 2.16×。

但「端到端」要先問端到端到哪裡。作者列出的信任邊界包含參考計算圖、固定權重、Rust/Verus 工具鏈、host OS、裝置驅動（含 graph replay），以及每個 GPU kernel 的宣告契約；kernel 本身不在證明內，外部 verifier 的整合（SentryWard、TensorLean）在文中被明說是 preliminary 且 offline。也就是說，Coral 證明的是 host 層的規劃、記憶體生命週期、page table、launch 時序、解碼與交付佇列，不是「整個堆疊直到浮點運算」。效能數字同樣來自作者自家 benchmark 與 vLLM 0.34.0 基準，文中自己也承認兩個 TTFT 退步。

本文整理原文全部章節——為什麼要驗、正確性規格、兩段驗證流程、實作規模、六個部署的評測、相關工作與展望——再在城武觀點討論：這篇論文最有說服力的數字其實是開頭的 bug 研究；「端到端」是信任邊界的行銷詞；以及這個架構要真的被採用，還缺什麼。

## 原文摘要

### 摘要：為什麼要對 serving 做驗證

LLM serving 引擎（vLLM、SGLang、TensorRT-LLM）為了追新模型、新加速器與跨層最佳化而持續改動；這些最佳化把狀態纏繞在請求、層與 GPU 之間，使正確性驗證成為主要瓶頸。文中引用 vLLM 的數字：每月 1,300 萬 CI job-minutes；GPU 測試仍會漏掉無聲損壞，因為寬鬆的浮點容許誤差難以分辨「兩個接近 token 之間的無害進位」與「洩漏另一位使用者快取狀態的 host bug」。

作者做了 bug 研究：收集 2025 年 12 月至 2026 年 11 月在 vLLM 與 SGLang 上以 bug 模板開出的全部 5,916 個 GitHub issue，兩輪規則導引標記出 1,436 個 wrong-output 回報，其中 422 個由已合併的修復 PR 關閉；依 merged diff 改動的元件分類，並用獨立模型驗證分層抽樣（wrong-output 一致率 98%、κ=0.94；根因一致率 85%、κ=0.82）。選定的 host 類別為：kernel dispatch 與 metadata 49 件（傳錯 query 寬度／偏移、kernel block size 不匹配）、KV 與快取狀態 44 件（prefix-cache 邊界損壞、KV allocator use-after-free、跨請求 KV 外洩）、排程與採樣 36 件（async scheduling 下的跨請求上下文污染、speculative verify 跨 rank 分歧）、平行化邏輯 23 件（tensor/expert 分割軸錯誤、漏掉 collective、EP>1 時 bf16 MoE 歸約錯誤）、buffer 重用與 graph 21 件（scratch buffer 別名、sliding-window KV 寫入位置損壞、captured graph 殘留 padding）。

既有工作只驗證部分：GPU kernel verifier（Volta、SentryWard、TensorLean、VeriTile）檢查個別 kernel；host 側有 Vosti 驗單 GPU 伺服確定性、vStack/veriserve 以 TLA+ 驗 prefill-decode disaggregation 協定。作者稱沒有工作驗證過可執行 serving 碼的端到端功能正確性。Coral 是「第一個端到端驗證的可執行 LLM serving 框架」，以 Rust 撰寫、Verus 驗證，核心小而與模型／硬體無關，透過開放外掛支援模型、運算子、rewrite、kernel、後端與排程器，目前附 AMD 與 NVIDIA GPU 後端。

### 1. Coral 概覽

每個被服務的模型都從未最佳化的單請求參考計算圖（例如 Hugging Face 上的）與固定 checkpoint 權重出發。直覺定義：serving 正確，若每位客戶端的 token 流都能被解釋為該參考圖在其 prompt 與歷史上的獨立執行（在 kernel 浮點捨入誤差內）。

驗證分成兩半：**計算圖精煉**（啟動時，對每個 plan 證明其 GPU launches 不越界、不衝突、算出的結果等於單請求參考圖）與**執行時控制平面**（編譯期證明：在只有每個 plan 已驗證性質的前提下，維持端到端客戶規格）。兩半乾淨組合：runtime 假設的只是 graph refinement 已建立的 per-plan 性質。

三個設計原則：（1）**結構與數值解耦**——每個 GPU kernel 站在一份窄契約後，宣告緩衝區的讀寫、邊界與（若有宣告）batch 內列隔離；對契約證明 host，就能直接跑未修改的生產函式庫，也讓外部 kernel verifier 接上同一個邊界。（2）**效能與表達力不設上限**——任何編譯器 pass、啟發式或 coding agent 都能提出 lowered execution plan，由單一啟動驗證器對照參考圖檢查；穩定的 runtime 機制在編譯期證明，serving 額外開銷可忽略。（3）**驗證成本與改動範圍成比例**——新增模型、排程器、kernel layout 不需新證明；新增算子、rewrite 規則或後端只需一個隔離的局部證明，不碰已驗證核心。

驗證成本表：服務一個模型（既有算子）、排程器或 plan——無證明、啟動時檢查，零到數秒；新增 GPU kernel、fused 算子或量化格式——無需證明（Rust kernel 契約），毫秒；新增模型算子、rewrite 規則或 GPU 後端——一個局部外掛證明，數秒到 1 分鐘；自建 serving runtime——對客戶規格證明，視 runtime 而定。

### 2. 什麼叫 serving 正確

對客戶端的規格只由客戶可見的 token 流與模型的參考圖定義，不提任何最佳化——batching、paged KV cache、sliding windows、prefix sharing、speculative drafting、GPU graph 都可以自由組合，只要每位客戶端的 token 流滿足三項安全性質：結構精煉（與數值解耦）；每個請求的值隔離（non-interference）；流安全與故障遏制。

**可選性質**：更強保證（batch invariance、嚴格租戶隔離快取、公平性界限）通常犧牲吞吐或限制實驗性排程器，因此基礎保證刻意保持最小：今天的引擎只證基礎安全（客戶 token 流的每個前綴都有效），不要求 liveness、公平性或確定性；需要更強保證的部署可選擇性加入規格，與同一客戶流模型以 conjunction 組合。可選清單包含：liveness 與公平性（有界飢餓、有界等待、oldest-first 進展、有界取消）、一致性與確定性（batch invariance、preemption 之間的一致解釋）、多租戶與計費（租戶隔離 prefix caching、已驗證的使用量記帳）、故障語意（server-wide fail-stop、不得任意 per-request 失敗）。

**信任邊界**：Coral 形式上驗證 host serving 邏輯的端到端——圖 rewrite、kernel 參數、記憶體生命週期、page table、launch 順序。它信任：作者提供的參考圖、固定 checkpoint、Rust 與 Verus 工具鏈、host OS、裝置驅動（包含忠實的 graph replay），以及每個 GPU kernel 宣告的契約（記憶體邊界、整數事實、精確複製，以及如有宣告的 batch 內列隔離）。因為每個 kernel 都在窄契約後，外部 kernel verifier 可縮小信任基底而不動 host 證明；Coral 已含與 SentryWard（驗記憶體存取邊界）及 TensorLean（對照同一契約檢查 kernel 證明包，含數值容差）的初步離線整合。

**Session theorem**：對任何允許的運算子關係 ρ 與任何交錯的客戶排程，對每個被接納的請求 q（prompt p、先前輸出 y）：1) 每個發出的 token t 都滿足 t ∈ Allowed(θ_q, y, logits(E))，其中 E 是 p ++ y 在 ρ 下某個單請求參考解釋；2) q 的客戶流滿足 Recv · Tok* · [End]，且無跨請求資料流。

浮點捨入為何藏不住 host bug：假設有 bug 的最佳化器加入另一個請求的值、之後再減掉，實數運算下 (x + z) − z = x。Coral 的做法是連同運算元來源（operand provenance）一起檢查：每個模型步驟宣告可讀哪些先前步驟，啟動驗證器把每個 kernel 輸入綁到允許的 producer；無關請求的狀態沒有合法綁定，plan 在服務開始前就被拒。若有限的結果落在容差外，只有依賴鏈到該結果的 token 失去值保證；違反記憶體邊界、整數事實或精確複製則整體執行失效。反之，合法的歸約順序改動可能翻轉兩個幾乎同分的 token；batch-invariant execution 處理跨 batch 變異，但要與精確參考一致還需額外數值誤差界限（列為未來工作）。

### 3. Coral 如何端到端驗證

驗證架構分兩半，對應上面的圖：3.1 計算圖精煉（啟動時檢查：參考圖 + 權重 → 最佳化圖 → 執行計畫 → GPU launches；驗證器在服務前可拒絕）；3.2 執行時控制平面（在編譯期證明：排程器、batching、淘汰、rollback → 已驗證 runtime → 隔離的客戶流）。綠色的元件在 Verus 中形式驗證，藍色輸入是信任假設，虛線框不信任、可自由改動而無需新證明。

#### 3.1 計算圖精煉

服務第一個請求之前，已驗證的啟動驗證器先證一個可重用的 per-plan 保證：只要執行計畫在滿足入口條件的緩衝區上啟動，其 GPU launches 不會越界、不衝突，且算出參考圖的輸出。三步：

**3.1.1 代數 rewrite**：第一階段連結參考圖與最佳化圖（跨 GPU 分割線性層歸約軸須 all-reduce，漏掉或重複 collective 的 pass 會立刻驗證失敗；同理涵蓋量化的 MoE 在 expert parallelism 下各 GPU 分到互斥的 expert 子集、routing 不變、block 量化尺度與分割對齊、加總結果等於未分割參考層）。rewrite 原語（partitioning、replication、proved rewrite rule）先對實數證明一次，啟動時做結構檢查。採 translation validation 而非 verified compiler。

**3.1.2 執行計畫 lowering**：把最佳化圖降到 plan（指定 kernel、緩衝區、stream waits；以 MLP 殘差為例：兩 GPU 切 hidden 維，各算部分輸出，顯式 all-reduce 後才加 X）。驗證項目包含 certified buffer alias checking、線性時間的 stream ordering、跨 GPU 的離散決策；示例 bug：all_reduce 寫進仍在使用中的殘差 x（在 add 前被覆蓋）會被啟動前拒絕。

**3.1.3 忠實 GPU launches**：plan 只對抽象操作證明資料流與生命週期；到硬體邊界仍可能傳錯參數、grid，或 captured graph 重播時丟失／重排依賴。Coral 用 Rust 契約（宣告緩衝區方向、形狀、索引運算式）讓生產 kernel（FlashAttention、fused MoE、vendor BLAS）零 Verus 證明即可使用；驗證器對所有 kernel 證明一次契約檢查器，啟動時核對每個 launch 的 binary hash、參數、grid 維度與硬體限制（例如 32-bit 位址偏移與 shared-memory 上限）。示例 bug：paged attention 傳 prompt_lens 而非完整 seq_lens——kernel 本身無錯、指標都在界內，但會無聲破壞生成。索引語言只有三種操作（index/map/filter），足以覆蓋 ragged chunked prefill、受保護的 recurrent state、MoE expert routing。契約可導出四項義務給外部 verifier：記憶體邊界、安全執行、輸入隔離、功能與數值正確性；SentryWard 只接受入口與契約相符的記憶體邊界憑證，TensorLean 讀取證明包並核對 Lean build、定理名、axioms、PTX 入口與契約容差（Lean 另行執行）；兩者皆初步、離線，覆蓋取決於 kernel 與性質，並依賴外部 verifier 的裝置模型與 PTX 對部署二進位的連結。

Captured GPU graphs：serving 引擎把數百個 launch 錄成 graph 一次重播以省 CPU 開銷；錄製時 vendor library 與 GPU runtime 會插入內部節點、改依賴邊、或引入重疊執行（如 NVIDIA 的 Programmatic Dependent Launch）。Coral 在允許重播前從 runtime 讀回節點與依賴邊，驗證每個 captured launch 與依賴路徑（含 PDL 的 early reads）無 race，且重播時零額外開銷。用 conflict ordering 而非精確圖相等（vendor 會插入 split-K、workspace memset、同步節點）。型別狀態強制：結束 capture 回傳原始 handle 無法 launch，必須 inspect 節點與邊。實測在 NVIDIA cuBLASLt 中抓到 30 個 split-K 矩陣乘法選擇會悄悄發出內部 PDL 邊、重疊 producer 與 consumer kernel；安全的 PDL 重疊保留、未檢查的 race 拒絕。graph inspection 只證明 driver 報告的內容；忠實 replay 仍是信任驅動的假設，靠硬體上比對「captured replay 對單次 launch」的實測檢查。

#### 3.2 執行時控制平面

在只有 per-plan 已驗證性質的前提下，runtime 證明端到端客戶規格：請求到來、共享 prefix、offload KV page、rollback speculative draft 時，維持 buffer 所有權、每次 launch 前檢查 GPU page table、序列化重疊 stream、對每個發出的 token 把關客戶規格。

**3.2.1 runtime 記憶體管理**：三項保證一起：記憶體安全、請求隔離、語意精煉。所有權證明與語意精煉分開：記憶體池只證沒有兩個 stream／請求在同一 slot 上競爭；runtime 另外追蹤哪個已驗證 plan 上次寫入每個 slot，launch 前用它證明傳給 GPU 的每個整數 page-table entry 指向該請求歷史產生的確切 KV 與 recurrent 值。shared prefix、rollback checkpoint、排隊中的 GPU launch 對其緩衝區持有編譯期讀共享（二進位中抹除、零 runtime refcount）；runtime 的語意不變量保證每個 live buffer 持有參考模型規定的邏輯值。以線性 ghost token 做零開銷 async 所有權（Verus 僅供證明的權限，編譯期抹除）；CPU offload/restore 也當 execution plan 檢查，CPU slot 記錄來源 cache 類型（full-attention vs sliding-window，對 Gemma 3 這類混合模型可在 restore 時拒絕錯配）。並以 relational async serialization 處理四個難例：async CPU/GPU pipelining、混合 attention 層 offload、recurrent state 的 speculative rollback（已接受 checkpoint 保持唯讀，Draft 2 寫入 scratch）、生成中被 preempt（恢復時重播 prompt 與自己記錄的 token、忽略不受信任的 scheduler 狀態、只發出新 token）。

**3.2.2 排程政策**：兩條路徑——不受信任的政策 + 低開銷線上已驗證檢查器，或以 Verus 寫已驗證政策。runtime 邊界檢查：attach prefix page 時每頁符合請求的邏輯 token 歷史；evict/offload slot 時無 live 請求或 in-flight GPU/DMA 工作持有；admit/advance batch 時檢查 vocabulary、context length、max_tokens。每項是 O(batch + attached pages) 的整數 metadata 查表，微秒級，對比毫秒級 GPU 步驟。壞掉的 scheduler 可以傷吞吐，但不可能發出錯 token 或洩漏他人狀態。

### 4. 實作

Coral 以 Rust 撰寫、Verus 驗證，目前附 AMD（ROCm/HIP、RCCL）與 NVIDIA（CUDA、NCCL）後端，建在生產 kernel 函式庫（如 cuBLASLt、FlashAttention-3）之上。作者稱這是目前最大的開源 Verus 程式庫，服務程式碼（非測試、非工具）超過 140 萬 raw lines；工作區以嚴格建置期依賴分層讓證明保持局部，並能在沒有 GPU 的純 CPU 機器上跑。

程式碼分布（以 Verus line_count 計）：頂層規格 0.5k 執行／9.6k 證明；核心定理與圖模型 3.2k／69.3k（21.7×）；啟動驗證器與證明 64.0k／146.8k（2.3×）；已驗證 runtime 與外掛 147.6k／503.2k（3.4×）；不受信任 shell 與政策 32.6k／0；信任管線（TCB）18.9k／4.1k（0.2×）；合計 266.8k 執行／733.0k 證明與規格（2.7×）。為維護這個規模，團隊開源三個檢查工具：verus-mutants（Verus 的突變測試）、cargo-strata（crate 與 module 級依賴強制）、verus-lint（對 Verus IR 的 SQL 與 Rust 規則 linter）；工程師與 coding agent 持續往這些檢查加規則。

**4.1 信任計算基底**：Coral 驗證每一段會影響請求計算或輸出的 host 邏輯（rewrite 與 plan 驗證、記憶體所有權、KV page table、launch 順序、解碼、交付佇列）。留在 TCB 的只有外部平台與產物，以及 Coral 薄且無狀態的包裝層。

**4.2 開放外掛生態**：核心與 runtime 提供模型、算子、rewrite、kernel、加速器、排程器的外掛介面；外部團隊可發布獨立套件而不 fork 核心，讓驗證工作留在各外掛，核心證明時間不隨新模型與裝置增加。擴充點與所需驗證工作：模型與解碼模式（參考圖 + 局部模式規格）、算子語意（僅局部算子規格）、代數 rewrite（一個局部 rewrite 證明）、kernel 與 plan（零 per-kernel 證明）、硬體後端（僅後端介面）、排程器與迴圈（runtime 檢查、無證明）。內建 stdlib 覆蓋五個模型家族、兩個 GPU 家族與常見最佳化；模型含 Llama 3.1、Gemma 3 文字／視覺、Qwen 3.6、DeepSeek-V2-Lite、DeepSeek-V4-Flash、block diffusion；解碼含 autoregressive、MTP、prompt-lookup draft、multimodal image patches、block diffusion；算子與格式含 BF16/FP16/FP32、block-scaled FP8/FP4、MLA、top-k sparse、DeltaNet、MoE 等；rewrite 含 tensor/expert parallelism、linear+activation fusion、norm+residual fusion、fused all-reduce 等；kernel 與後端含 CUDA+NCCL、ROCm/HIP+RCCL、FlashAttention-3、cuBLASLt/rocBLAS；排程、快取與前端含 continuous batching、prefix-cache eviction、CPU host KV offload、OpenAI 相容 HTTP。採用分三層控制：擴充內建引擎；組合自訂引擎；直接對規格。

### 5. 評測

問題是「端到端驗證能否匹配調校良好的生產 serving 引擎的效能」。六個目標橫跨 AMD MI210 與 NVIDIA H100、涵蓋單 GPU 與多 GPU 平行、混合 recurrent 與 sliding-window 狀態、multimodal 輸入、FP8/FP4 量化 MoE。工作負載使用真實 token：多輪 coding agent session（6 個目標中的 5 個，TraceLab 提供請求、以 100 條公開 OpenHands 軌跡為 prompt 文本；每個並發級 467 個請求、context 最大 40,960 tokens、大量多輪 prefix 重用；真實 token 重要，因合成 token 會扭曲 speculative decoding 接受率），以及多模態閱讀理解（Gemma 3 27B Images，SQuAD 加圖片）。

六個已驗證目標：Llama 3.1 8B（2×MI210，BF16 dense，128K ctx，TP2，prompt-lookup draft）；Gemma 3 27B 文字（2×MI210，BF16，full + 1K sliding-window KV，prefix 重用）；Gemma 3 27B 圖片（2×MI210，BF16，SigLIP 視覺編碼器，image-patch 輸入）；Qwen 3.6 35B-A3B（1×H100，FP8，30 DeltaNet／10 attention，256E MoE，3-token MTP）；DeepSeek-V2-Lite（1×H100，BF16，160K ctx，MLA KV cache，MoE，FA-3）；DeepSeek-V4-Flash（4×H100，FP8/FP4，512K ctx，TP/EP4，top-512 sparse KV）。

結果：六個部署全部通過每個並發等級的準確性檢查，且匹配或優於調校過的 vLLM（0.34.0）。H100 上 GPU 輸出吞吐為 1.03× 至 1.31×（DeepSeek-V2-Lite 為 0.98× 至 1.19×），MI210 為 1.07× 至 1.64×，單一使用者輸出速度最高 2.16×。兩個延遲警訊仍存在：Qwen 3.6 FP8 在 8 至 32 個使用者、無 think-time 暫停時，中位 TTFT 落後 vLLM（0.19–0.82 秒對 0.15–0.36 秒）；Llama 3.1 8B 在 32 個使用者時平均 TTFT 落後（6.07 秒對 4.56 秒）。圖表以每使用者速度對 GPU 吞吐畫 Pareto 前沿。

### 6. 相關工作

Coral 站在三條研究線的交叉：GPU 與 serving verifier（Volta、SentryWard、TensorLean、VeriTile 等 kernel verifier；host 側 Vosti 驗單 GPU 確定性、vStack/veriserve 以 TLA+ 驗 disaggregation 協定；Coral 證明可執行多 GPU serving 碼的端到端功能正確性，可與 cluster 協定或 opt-in 性質組合）。ML 編譯器（XLA、TVM、TorchInductor、Halide；superoptimizer TASO、Tensat）——Coral 的啟動驗證器接受任何 optimizer 的計畫，並把驗證延伸到 async 多 GPU launch、captured graph、動態多租戶狀態（paged 與 prefix-shared KV、CPU offload、speculative rollback）。已驗證編譯器與系統（CompCert、CakeML、Alive2；seL4、CertiKOS、IronFleet、Atmosphere、Anvil、CapybaraKV）——把已驗證動態 runtime 與啟動計畫驗證、不受信任 scheduler 邊界配對，處理不確定的 GPU kernel 與快速變動的最佳化。

### 7. 展望

團隊正擴充支援更多模型與硬體，包括 Apple Silicon 與 TPU、Trainium 等 ahead-of-time 編譯加速器。三個下一步：kernel 驗證與誤差分析；超越安全的性質；自主代理最佳化——ServingStudio 與 VibeSys 讓 coding agent 持續為模型、硬體與工作負載特化 serving 引擎，而 Coral 對每個候選設計提供快速、純 CPU 的正確性判定。結論句：端到端形式驗證把正確性從測試瓶頸，變成無畏、持續最佳化 LLM serving 的基礎。

### 原始碼

- GitHub：[coral-sys/coral](https://github.com/coral-sys/coral)（MIT；repo 建立於 2026-12-10，本文查閱時 9 stars，最後 push 2027-01-02）
- 引用：Li, Kamahori, Hu, Anderson, Kasikci, Peter, Wang, *Coral: The First End-to-End Verified Framework for LLM Serving*, 2026-12

## 城武觀點

Coral 對外主打「第一個端到端驗證」與「最大的 Verus 程式庫」，但真正能說服工程師的是論文開頭那份 bug 研究：vLLM 與 SGLang 在一年內 5,916 個 bug issue、1,436 個 wrong-output、422 個被合併修好，分類後最大宗是 kernel dispatch 49、KV 與快取狀態 44、排程與採樣 36。這給出一個可檢驗的主張：serving 的錯誤大半在 host 層而非 GPU kernel 本身；既然如此，驗 host 划得來。這比「最大」與「第一個」都重要。

但「端到端」四個字要打星號。作者列的信任邊界包含參考計算圖、權重、Rust/Verus 工具鏈、host OS、裝置驅動（含 graph replay）與每個 kernel 的契約；kernel 的正確性要靠外部 verifier（SentryWard、TensorLean），而文中自己說這兩個整合是 preliminary、offline。所以 Coral 證明的是 host 控制層——「每個請求的 token 流可解釋為參考模型的獨立執行」——不是「連浮點到硬體都可證明」。這其實是最合理的工程切法（數值要驗到硬體幾乎不現實），但既然如此，宣傳就該說「host 層端到端」；否則讀者會把它當成整個堆疊的保證，而作者自己也知道不是。

第二個要打星號的是證據來源。吞吐 1.03–1.31×（H100）、1.07–1.64×（MI210）、單人最高 2.16× 都是作者自家 benchmark 對 vLLM 0.34.0；文中老實列出兩個 TTFT 退步，這點值得加分，但「matches or outperforms」是六個自選部署，不是獨立重現。至於內文說「超過 140 萬 raw lines」而表格列 266.8k 執行 + 733.0k 證明 ≈ 100 萬行 counted，文中沒有解釋差距；轉述大數字前值得先問定義。

所以我把它當成「證明方向成立」，不是「引擎勝利」：422 個 wrong-output 修復說明 host 驗證有市場，2.7 倍的規格與證明碼說明成本還在（每加一個算子／rewrite／後端要局部證明，秒到一分鐘；加 kernel 不用證明但靠契約），而這正是產業採用的門檻。要我相信它會改變 serving 生態，需要三件事之一：第三方在相同硬體重現吞吐與 TTFT；kernel 契約被外部 verifier 從離線變成可部署、且覆蓋數值正確性；以及外部團隊用它跑生產，而不是作者的六個靶。

最值得留意的設計不是 3.2k 行定理對 69.3k 行證明，而是它怎麼收服不受信任的 scheduler：排程留在 plain Rust，verified runtime 在每次 attach、evict、admit 時用 O(batch + attached pages) 的整數檢查把關，保證爛 scheduler 只會掉吞吐，不會吐錯 token 或洩漏別人的狀態。這是把形式化方法從「全面重寫」降成「能插進現有系統的護欄」；如果這條路走通，Coral 的貢獻不是取代 vLLM，而是逼每個引擎回答：你的 host 層，哪一行被證明過？

*城武的未解檔案——「端到端」的長度，取決於你不敢碰的那一段有多長。*

---

- 原文：[Coral: The First End-to-End Verified Framework for LLM Serving](https://syfi.cs.washington.edu/blog/2026-12-30-coral/)（UW SyFI Lab，2026-12-30）
- 原始碼：[coral-sys/coral](https://github.com/coral-sys/coral)
