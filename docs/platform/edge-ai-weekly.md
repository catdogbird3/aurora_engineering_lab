# Edge AI 研究週報

## 2027-01-01｜低延遲降噪實測與穿戴式音視覺融合

### 本週先讀

範圍：2026/12/25–2027/01/01（台灣日期）。本期精選兩篇新預印本；未取得足夠同時具備近期日期、可核對實驗及部署資訊的其他研究，因此不為湊滿三篇而加入薄弱材料。以下均是作者證據，非本報獨立重測；也不代表本週其他領域沒有進展。

首選 ASPEN：有 MCU＋NPU 板端計時，最接近耳機／助聽產品的工程問題。第二選 SAVSEN：把嘴形、陣列相位及雙耳空間線索放在同一系統驗證，適合智慧眼鏡研發，但距離端側即時部署仍有明顯證據缺口。

### 1. ASPEN：低延遲不能只看模型推論時間

**問題與新意**： 非對稱加權重疊相加（WOLA）以長分析窗保留頻率解析度、短合成窗決定演算法延遲；另用「改變未來輸入，早期輸出須逐位元不變」測試驗證延遲。

**作者證據**： DNS2020 無混響測試，1.40M 參數、7.875 ms 版本的 PESQ-WB／SI-SDR 為 2.647／16.71 dB，DeepFilterNet3 為 2.539／16.07 dB；這是不同訓練系統的比較，不是同配方消融。Alif Ensemble E8：Cortex-M55、Ethos-U85 均 400 MHz，晶片 SRAM 8 MB；該版本每 2 ms hop 的 NPU 時間 0.41 ms，並非完整端到端延遲。53k band-shared 版本各實測階段加總占 hop 32%。

**限制與重現**： a16w8（16 位元 activation／8 位元權重）已實測；SSM 遞迴因 NPU 不支援而落回 CPU。完整峰值 RAM、功耗未報告，未確認公開完整程式碼。去混響仍列後續工作；不能外推遠場、多人重疊及跨麥克風性能，也不能把 1.40M 品質數字套給 53k 版本。

**工程推論**： 適合具 NPU 的高階 MCU 原型；一般 DSP／MCU 須重測。採購判斷應要求「音訊 I/O＋緩衝＋CPU＋NPU」總延遲，而非只收一個漂亮的 NPU 毫秒數。

來源：Adam S. Rowell，ASPEN，arXiv v1，2026-12-28；預印本，未確認同行審查。原文：

[https://arxiv.org/html/2612.44109v1](https://arxiv.org/html/2612.44109v1)

版本日期與摘要：

[https://arxiv.org/abs/2612.44109](https://arxiv.org/abs/2612.44109)

### 2. SAVSEN：看見目標說話者，還要保留聲音方向

**問題與新意**： 融合頻譜、麥克風間相位差（IPD）、嘴形與人臉特徵，預測各聲道複數遮罩，再做雙耳重建。各聲道共享權重，但逐聲道執行；共享參數不等於只算一次。

**作者證據**： MAVe（源自 GRID）模擬七麥 Aria 陣列，一名目標加三名干擾者；目標距離 1–2 m，T60 為 0.2–1.0 秒。−10 dB SNR 時，麥克風平均 SI-SDR：SAVSEN −0.01 dB、相同 IPD／SDR 損失的 audio-only −2.28 dB；但 STOI 0.64 低於 VisualVoice 的 0.67，並非所有音質指標都勝出。

**限制與重現**： 使用 2.55 秒片段、16 kHz 音訊及 25 fps 影像；未報測試硬體、完整參數量、MAC、RAM、功耗、量化或即時延遲，亦未證明嚴格因果串流。論文提供程式庫連結，本次未成功讀取庫內容，故不能宣稱已驗證可重現。同步偏移、嘴部遮擋、整路影像缺失及跨陣列泛化尚缺足夠證據。

**工程推論**： 先在 Linux 邊緣主機做研究原型，不宜直接承諾 MCU／DSP 部署。NPU 評估須納入 3D 卷積、反卷積、視覺前處理及逐聲道融合成本；實際眼鏡轉頭造成的視野變化也要測。

來源：SAVSEN: Multi-channel Audio-Visual Speech Enhancement for Spatial Audio with Wearable Arrays，arXiv v1，2026-12-30；預印本，未確認同行審查。原文：

[https://arxiv.org/html/2612.48919v1](https://arxiv.org/html/2612.48919v1)

作者程式庫（論文所列；本次未驗證內容／權重可用性）：

[https://github.com/danielleyaffe1/SAVSEN](https://github.com/danielleyaffe1/SAVSEN)

### 小型驗證：你的串流降噪器，真的不偷看未來嗎？

**必要條件**： 現有可離線呼叫的串流降噪器、Linux 電腦或開發板、三段已授權 10 秒錄音，以及能固定初始狀態的測試程式。不需付費 API，也不必等待上述論文開源。這是因果性與資源測試，不是重現兩篇論文。

**做法**： 每段建立 A／B 兩份，前 5 秒完全相同，B 的後半改成其他噪音。每次清空模型狀態，使用相同分塊與前處理。若宣稱延遲 D，則比較對齊後時間早於「5 秒減 D」的輸出；在多個切點重複。固定點應逐位元一致；浮點先量同輸入重跑差異，訂出數值誤差容忍值。

**量測**： 記錄首個差異位置、最大絕對差、每塊處理時間 p50／p95／p99、超過 hop 期限的比例、峰值 RSS 或板端記憶體高水位。有功率計才報平均功率；沒有就寫未量測，不以 CPU 使用率代替。

**判讀**： 早期輸出跟著後半段改變，優先檢查整段 RMS 正規化、置中 STFT、雙向網路或狀態重設。通過測試只代表測試條件下未發現未來依賴，不證明音質或所有輸入皆正確；RTF 小於 1 也不能取代尾端延遲與 deadline 驗收。


## 2026-12-18｜共享陣列前端、辨識導向降噪與遮擋韌性

### 本週先讀

範圍：2026/12/11–12/18。本期選三篇，均與既有週報不同；一篇期刊研究、兩篇預印本。未取得足夠可核對的近期 MCU 視覺、VAD 或動態聲源追蹤實機成果，不為湊齊領域而補數。以下數值是作者實驗，非本報重測。

首選多目標語音擷取：共享前端降低多人處理成本，且報告串流延遲。第二選 RepMAP：提醒我們降噪應為下游辨識服務，而不是只追求「聽起來乾淨」。

### 1. 多目標語音擷取：前端算一次，再為各方向分流

**問題與新意**： Real-time and efficient multi-target speech extraction 將方向無關的陣列特徵共享，最後才融合各目標 steering vector，避免每個人都重跑完整網路；它需要外部提供方向，不是定位器。

**作者證據**： DNS 語音／噪音加模擬房間；六麥、半徑 5 cm、距離 1–3 m、T60 0.1–0.7 秒。配對三目標 late／early fusion 均約 0.79M 參數，4.90／7.62 GMAC/s；i9-10900 單核心離線 RTF 0.192／0.348。late fusion 的 10 ms 封包串流 p95 延遲 24.27 ms，含 20 ms 視窗。雙人配對 SI-SDR 為 4.20／3.82 dB。

**限制與重現**： 近角度仍失敗，10° 分離 SI-SDR 變負；跨麥克風頻響、真實移動追蹤未獲驗證。Lightweight 為因果網路，品質較佳的 JNF-SSF 版本卻非因果，不可混用結論。未報 RAM、功耗、量化；僅確認音訊示例，未確認完整碼／權重。

**工程推論**： 先用 Linux CPU 驗證，再檢查 DSP／NPU 的 GRU、LSTM、反卷積與複數頻譜路徑。0.79M 不等於 MCU 可跑；共享特徵仍有緩衝與每目標狀態成本。

來源：JASA Express Letters 6(12), 125207，2026-12-16，已審查期刊論文。

[https://doi.org/10.1121/10.0047704](https://doi.org/10.1121/10.0047704)

作者音訊示例（非完整程式碼；查核 2026-12-18）：

[https://tuttichi.github.io/shared-front-end-speech-demo/](https://tuttichi.github.io/shared-front-end-speech-demo/)

### 2. RepMAP：容許殘留噪音，減少傷害語音辨識

**問題與新意**： 以凍結 ASR 的表徵作教師，結合乾淨參考與部分含噪參考，避免增強器為了消噪產生辨識不利的失真。教師只在訓練使用，不增加推論教師成本。

**作者證據**： LibriSpeech test-clean 混 WHAM! 噪音、SNR −5 至 15 dB，CoFi-Lite 配 Whisper large-v3：WER 從 RepMSE 的 7.97% 降到 6.85%；未處理為 7.24%。不是全勝：DNS 低 SNR、HuBERT 後端有 16.45%→16.65% 的退步。

**限制與重現**： 訓練未加入混響，不能當作遠場／多人重疊／跨麥克風證據。使用因果增強器；32 ms STFT 視窗、16 ms hop 不等於整體延遲。本文未報目標硬體、RAM、功耗、量化及完整部署資源；碼宣告接受後釋出。

**工程推論**： 適合已有降噪訓練管線的團隊試損失函數。先在 Linux 做原始／增強 ASR 對照；DSP／NPU 或 MCU 的可行性仍取決於學生網路，不由訓練技巧保證。

來源：RepMAP: Representation-Space MAP Training for ASR-Oriented Speech Enhancement；arXiv v1，2026-12-13，預印本，未確認同行審查。

[https://arxiv.org/html/2612.20486v1](https://arxiv.org/html/2612.20486v1)

### 3. Structured Cross-Modal Bottleneck：嘴巴遮住，還能判斷誰在說話嗎？

**問題與新意**： 將視覺表徵分成與說話相關／無關部分，以互資訊目標及隨機遮罩訓練，減少只盯嘴唇的捷徑。任務是 active speaker detection，不是聲紋身分辨識。

**作者證據**： AVA 嘴唇黑框遮擋 mAP 90.4，Light-ASD 88.6；乾淨 AVA 為 93.9／93.6。模型 1.07M、0.62 GFLOPs；實驗平台 RTX 3090 24GB，非端側實測。分類器含雙向 GRU，不能直接稱嚴格因果串流。

**限制與重現**： 單次種子實驗；人臉 landmark 偵測失敗時不施加遮罩，可能低估困難樣本。未確認公開完整碼；同步漂移、缺失音訊／影像、目標板延遲、RAM、功耗與量化未報告。

**工程推論**： 適合 Linux 視訊會議原型；NPU 要查 3D 卷積與 GRU 支援，並把人臉偵測／裁切及音視訊緩衝算進融合成本。遮擋改善不代表相機斷線時仍可靠。

來源：Structured Cross-Modal Bottleneck for Robust Active Speaker Detection；arXiv v1，2026-12-16，預印本，未確認同行審查。

[https://arxiv.org/html/2612.26002v1](https://arxiv.org/html/2612.26002v1)

### 小型驗證：降噪變強，辨識真的更好？

**必要條件**： 現有離線降噪器與固定 ASR、Linux 電腦、20 句已授權中文逐字稿、喇叭與麥克風。無需付費 API；這是驗證產品風險，不是宣稱重現 RepMAP。

**做法**： 同一段錄音各跑原始音訊與降噪輸出。分近場安靜、遠場混響、第二人交談三類，各保留相同內容與增益；再換一支麥克風。保持 ASR 版本、解碼設定及降噪強度不變，勿逐句調參。

**指標**： 各情境分開記中文 CER、漏字率、RTF、每音訊塊處理時間 p95／p99、峰值 RSS；有功率計再量平均功率。中文 CER＝替換、刪除、插入字數之和除以參考字數，先統一標點與數字規則。

**判讀**： 若音質主觀更乾淨但 CER 上升，先檢查子音被抹除、前端削波、重採樣與 VAD 截斷。串流驗收需另量緩衝與 I/O 延遲，RTF 小於 1 只表示平均吞吐追得上。若日後接相機，再加 ±100 ms 同步偏移、嘴部遮擋及整路影像缺失測試。


## 2026-12-11｜陣列泛化、語音辨識與串流端側的實證邊界

### 本週先讀

首選「麥克風—波束成形融合」：直接處理眼鏡陣列換位置後的退化，值得音訊前端團隊讀。第二選 Cohere Transcribe 2：本期不重複日報發布摘要，改看多聲道輸入、長音訊切段與評測條件。

檢索涵蓋 12/04–12/11；兩篇預印本版本日期為 12/04，屬七天回溯邊界。精選兩項感知研究／實作，另加一項串流語音輸出延伸閱讀。本次未取得足夠可核對的近期視覺、音視覺融合與聲源追蹤實測，故不湊數；這不表示該領域沒有新研究。

### 1. Neural Microphone–Beamforming Fusion：融合不是越大越好

**問題與新意**： 原始麥克風與波束輸出在不同頻段各有優勢；作者讓網路學習融合，並訓練不同陣列幾何。FT-JNF 改善較一致，SpatialNet 的收益較小且依指標而變。

**作者證據**： WSJ 語音模擬場景並以 Aria 實測聲學傳遞函數檢驗泛化。FT-JNF 頻率相依融合為 139,548 參數，麥克風基準 138,498；4 秒輸入分別約 2.205／2.200 GMAC/s。這是小參數增量，不是零運算成本。

**限制與重現**： 計時硬體 A100-SXM4-80GB、FP32；包含預先設計波束權重的套用，不含權重設計、資料搬移等；MAC 不含 STFT。較大的指向誤差會退化。完整作者融合程式庫未查得；端側 RAM、功耗、量化及可用串流因果設定未確認。

**工程推論**： 先在 Linux 邊緣裝置驗證，再評估 DSP／NPU 算子；不能因模型小便判定 MCU 可行。遠場、混響、多人搶話與麥克風換型號仍須重測。

來源：作者預印本 v1，2026-12-04；未確認同行審查。

[https://arxiv.org/html/2612.07338v1](https://arxiv.org/html/2612.07338v1)

基準程式庫（SpatialNet／NBSS，非本文完整融合實作；查核 2026-12-11）：

[https://github.com/Audio-WestlakeU/NBSS](https://github.com/Audio-WestlakeU/NBSS)

### 2. Cohere Transcribe 2：先查音訊入口，再看排行榜

**問題與新意**： 2B Conformer 編碼器／Transformer 解碼器，另有 450M Nano；支援 14 語言與詞級時間資訊。相較日報，本次重點是部署前處理：官方載入流程重採樣到 16 kHz，並把多聲道平均成單聲道。

**作者證據**： 官方 Open ASR Leaderboard v1.18.0 表列九組英文平均 WER：2B 為 4.97%，原版 6.72%，Whisper large-v3 8.24%；AMI 為 6.52／7.02／13.63%。吞吐量評測用單張 H200，不是嵌入式延遲。

**限制與重現**： 超過 35 秒音訊會切段重組，不代表因果串流；10 ms 時間戳解析度也不等於 10 ms 準確度。模型卡與權重公開、Apache-2.0；目標板 RAM、功耗、量化與 NPU 算子覆蓋未報告。

**工程推論**： 適合 Linux 邊緣主機先試 Nano；MCU／DSP 可擔任 VAD、波束前端。不要讓平均聲道先丟失空間資訊：應比較「單麥、聲道平均、校正後波束」的辨識結果，尤其遠場與重疊語音。

來源：Cohere 官方發布 2026-12-07；模型卡查核 2026-12-11，屬官方技術資料，非已確認審查論文。

[https://cohere.com/blog/transcribe-2](https://cohere.com/blog/transcribe-2)

模型卡、權重與使用範例：

[https://huggingface.co/CohereLabs/cohere-transcribe-2.0](https://huggingface.co/CohereLabs/cohere-transcribe-2.0)

推論實作依賴（請固定測試版本）：

[https://github.com/huggingface/transformers](https://github.com/huggingface/transformers)

### 3. 延伸閱讀：VoXtream3，輸入串流與輸出串流要分開看

**問題與新意**： 這是 TTS，不是感知模型，但適合評估語音產品整條互動鏈。混合自回歸與高斯混合頭，降低聲學碼本逐步生成成本；0.47B 參數不含 codec 與說話者編碼器。

**作者證據**： RTX 3090、BF16 完整串流：首包 20 ms、RTF 0.091；同表 VoXtream2 為 74 ms、0.256。Apple M4 單核心 INT8 為 204 ms、0.247，但該 CPU 測試是「輸出串流」，不可套用 GPU 的完整串流敘述。

**限制與重現**： 程式與權重公開；首包不等於從使用者開始說話到回覆的總延遲。總 RAM、功耗及目標 NPU 算子支援未在上述實測中報告。比較還須固定文字長度、暖機與取樣條件。

**工程推論**： 可優先評估高階邊緣 CPU／Linux 主機；M4 成績不能直接外推 Cortex-M 或低階 Cortex-A。只使用獲授權聲音；將前處理與 codec 一併納入資源預算。

來源：KTH 作者預印本 v1，2026-12-04；未確認同行審查。

[https://arxiv.org/html/2612.07804v1](https://arxiv.org/html/2612.07804v1)

作者程式碼與權重：

[https://github.com/herimor/voxtream](https://github.com/herimor/voxtream)

[https://huggingface.co/herimor/voxtream3](https://huggingface.co/herimor/voxtream3)

### 小型驗證：聲道平均真的比單麥好嗎？

**必要條件**： 已有同步雙麥錄音設備、Linux 電腦、可離線運行的同一套 ASR，以及獲授權的 20 句中文逐字稿。不需付費 API；模型尚未安裝時，先完成錄音與測試表即可。

**做法**： 同一份錄音產生三路：第一聲道、直接平均、已校正延遲的 delay-and-sum。各錄近場／遠場、安靜／第二人交談四種條件；固定增益與 ASR 參數，不為每一路重新調門檻。再交換麥克風位置，觀察泛化。

**指標**： 逐條記錄中文 CER、整段 RTF、峰值 RSS、處理延遲 p50／p95；若有功率計，另記平均功率。每個情境分開報告，避免平均值掩蓋遠場失敗。沒有乾淨參考訊號就不計 SI-SDR；本實驗也不能取代論文融合模型的重現。

**判讀重點**： RTF 小於 1 只表示平均處理速度追得上，並不保證低首包延遲、沒有突發卡頓或低功耗。先確認前端沒有傷害辨識，再談更大模型。


> 以下歷史週報按原刊日期保存，非今日重新查證結果。僅收錄可取得的原文，缺期不補造。

## 2026-12-04｜Edge AI 多模態研究週報

### 本週優先讀

範圍：2026/11/28–12/04。本期選三項：D-SKD 最接近低成本雙麥前端的訓練改善；BL3SS 值得用來重設聲源定位驗收；VisionPsy2 延伸今日日報，補充詞彙裁減代價。沒有為湊齊音視覺融合而納入證據不足的材料。以下均為作者數據，非本報重測。

### 1. D-SKD：方向線索失效時，向單麥老師學習

**日期與狀態**：2026/11/28 arXiv 新上架；頁面列已發表於 Interspeech 2026，是本週公開版本，不代表研究首次於本週發表。

**問題與新意**：目標與干擾方向接近時，雙通道模型容易過度依賴無效空間線索。D-SKD 在訓練時動態調整單通道教師的蒸餾權重，推論只保留雙通道學生，不增加教師或仲裁模組。

**作者證據**：DNS-3 合成雙麥資料、間距 4 cm、16 kHz、RT60 0.1–0.4 秒。0–15° 測試中，DC-GTCRN 的 PESQ 1.742→1.793、STOI 71.80%→72.96%；仍低於單通道教師的 1.858／74.58%。最小學生為 23.67k 參數、31.90M MAC/s；改善不等於已完全解決空間歧義。

**限制與部署**：可作 DSP／高階 MCU 候選訓練策略，但 RAM、實機延遲、功耗、量化及測試硬體未報告。32 ms STFT 視窗／16 ms hop 不等於完整延遲；需確認循環網路、複數遮罩及 FFT 的支援。多人語音、強混響、跨麥距與頻響泛化仍待測。未確認公開訓練碼／權重，只有作者音訊示例，重現需自建資料與訓練。

**來源**：原論文與出版資訊｜2026/11/28

[https://arxiv.org/abs/2611.38961](https://arxiv.org/abs/2611.38961)

[https://arxiv.org/html/2611.38961v1](https://arxiv.org/html/2611.38961v1)

[https://doi.org/10.21437/Interspeech.2026-1524](https://doi.org/10.21437/Interspeech.2026-1524)

**作者音訊示例（非完整程式碼）**：

[https://muefy.github.io/D-SKD-Audio-Demo](https://muefy.github.io/D-SKD-Audio-Demo)

### 2. BL3SS：別讓平均誤差掩蓋前後顛倒

**日期與狀態**：2026/12/02 arXiv v1；作者標示已獲 AAAI 2027 接受，現讀版本為 arXiv 稿。

**問題與新意**：雙耳只靠時間差／音量差容易前後混淆。BL3SS 保留複數頻譜，先提取每耳特徵，再以跨耳 attention 融合；多聲源以 slot 分開預測方向、距離與活動。

**作者證據**：單聲源版 2.1M 參數。BBC 實測房間 BRIR 渲染測試的角距誤差為 13.88°，DSpAST 為 18.28°；WDR 是 11.96° 對 18.71°。這是實測脈衝響應合成場景，不是穿戴裝置現場測試。訓練使用 RTX 5090；推論硬體／速度未報告。

**限制與部署**：以靜止接收器、靜態聲源為主，不等於移動追蹤已解決。眼鏡外殼、耳形與麥克風頻響都可能改變線索。優先 Linux 原型；Mamba、cross-attention 的 NPU 支援、串流因果性、RAM、MACs、量化與功耗仍待確認，不能因參數少就認定 MCU 可行。本次未找到可確認的官方碼／權重，重現門檻較高。

**來源**：作者論文與接受狀態｜2026/12/02

[https://arxiv.org/abs/2612.03887](https://arxiv.org/abs/2612.03887)

[https://arxiv.org/html/2612.03887v1](https://arxiv.org/html/2612.03887v1)

### 3. VisionPsy2：縮小模型，也可能縮小語言覆蓋

**日期與狀態**：2026/12/03 作者技術報告，未確認同儕審查。延伸今日日報，這裡補充裁剪代價，而非另一項新發布。

**作者證據**：490M 使用深度／MLP／詞彙裁剪與蒸餾；作者明列移除純 CJK 等非拉丁 token，英語視覺評測不降不代表繁中能力不降。Galaxy S26+、llama.cpp、Q4_0、單張 512×512：490M 峰值 RSS 776 MiB，850M 為 1,209 MiB，Qwen3.5-2B 為 2,685 MiB。影像增至 2048×1024，490M 升至 998 MiB。

**限制與重現**：有官方部署碼與 GGUF，重現較容易；需固定 runtime 版本、圖片、提示詞與輸出長度。不可跨手機混比，也不能由手機名稱推斷實際使用 NPU。持續熱降頻、功耗與目標板算子覆蓋仍需實測。

**工程推論**：適合手機／Linux 邊緣低頻視覺問答，不是 MCU 或逐幀安全偵測器。繁中面板可用 850M 作對照，測完全字串正確率。490M 即使能用 byte token 表達中文，仍可能增加 token 數與延遲；這是待驗證風險，不是已量測結論。

**來源**：作者技術報告及官方部署碼｜2026/12/03

[https://huggingface.co/blog/qvac/visionpsy2-blog](https://huggingface.co/blog/qvac/visionpsy2-blog)

[https://github.com/tether-ai-research/qvac-visionpsy2](https://github.com/tether-ai-research/qvac-visionpsy2)

### 小型驗證：雙麥在近角度真的比較好嗎？

**必要條件**：同步雙麥錄音介面、兩個喇叭、安靜與較混響房間，以及現有單／雙通道降噪程式。不必先取得 D-SKD 權重；這是驗證失敗情境，不是完整重現論文。

固定麥距 4 cm、距離 1 m、16 kHz，取 10 段各 10 秒語音，將干擾放在與目標相差 5°、15°、60°。先用噪音，再用另一位說話者；每次只改一個因素，記錄實際 SNR 和房間條件，另外保留目標單獨播放的參考錄音。

**指標**：有對齊參考才算 STOI／SI-SDR，並量固定 ASR 的 CER、每塊處理時間 p95／p99、掉幀數、峰值 RAM。參考不同步時別硬算侵入式音質分數。處理時間應低於 hop，但還要另外量緩衝與 I/O 延遲。

**驗收**：5°／15° 最差情境改善，60° 不明顯退步，再換麥克風或麥距重測。若後續加相機，另測同步偏移 ±100 ms、遮擋與影像完全缺失，把視覺前處理及融合成本一併計入；不能假設多一個模態必然更穩。

## 2026-11-20｜Edge AI 多模態研究週報

本週判讀
最近 7 天（2026/11/13–11/20）找到 5 篇值得讀的工作，重心偏向語音與音視覺。沒有找到同時具備新穎性、近 7 日發布、且提供 MCU／DSP／NPU 實機延遲、RAM、功耗與量化結果的可部署視覺模型；本期不以桌機 GPU 論文充數。除 WACV 2027 論文外，其餘均視為尚未同儕審查的預印本。

最值得先看
1. BaME：生成式語音增強壓到單步；SaT 本體僅 9.67M，但完整系統仍有 332.4M，正好提醒工程端不要只看 backbone。

2. Low-Latency Multi-Talker ASR：把固定說話者角色與首字延遲放進可驗證獎勵，SA-WER 與延遲同步改善；但每 token 啟用約 5.5B 參數，只適合高階 Linux／伺服器。

### 1. BaME：單步、Mel-domain 生成式語音增強

**類型／日期**： 預印本（已投稿 IEEE TPAMI），2026/11/17。
**問題與新意**： 利用 Mel 子頻帶結構設計 SaT，再以退化相位先驗 vocoder 補回波形；單步 fidelity–perception alignment 取代多步生成。
**作者證據**： SaT 為 9.67M、6.65 GMAC/s，只用 331M DiT 的 2.9% 參數與 66.6% 計算量。完整 BaME（含 DeWavLM）為 332.4M、45.5 GMAC/s；Intel Xeon Platinum 8336C CPU RTF 0.85，NVIDIA A100 RTF 0.025。測試涵蓋 DNS-Challenge、EARS、GSR、URGENT；URGENT WER 12.584%，優於表中 Rank-3 的 13.85%，但部分 intrusive 指標仍落後挑戰賽前三。訓練使用單張 A100 80GB。
**限制／重現性**： 完整模型不小，含雙向 GRU、全域注意力與神經 vocoder；未報串流因果性、峰值 RAM、INT8、功耗或嵌入式算子。程式碼與主觀測試資料公開。
**工程推論**： SaT 可抽出做 NPU／DSP 原型；完整 BaME 不適合 MCU，較合理是 x86／高階 ARM Linux，或替換 DeWavLM、改 causal chunk、量化後再評估 NPU。
**原文（2026/11/17）**： 

[https://arxiv.org/abs/2611.22628](https://arxiv.org/abs/2611.22628)

**程式碼**： 

[https://github.com/Andong-Li-speech/BAME](https://github.com/Andong-Li-speech/BAME)

**主觀測試資料**： 

[https://huggingface.co/AndongLi/BaME/tree/main](https://huggingface.co/AndongLi/BaME/tree/main)

### 2. Low-Latency LLM-Based Streaming Multi-Talker ASR

**類型／日期**： 預印本，2026/11/14。
**問題與新意**： 針對穿戴裝置「近場佩戴者＋遠場對話者」固定角色轉錄，以 RLVR 同時獎勵 speaker-attributed WER 與 turn onset delay。
**作者證據**： 八方向 multi-talker cohort 上，SA-WER 由 20.51% 降至 13.14%；加入延遲獎勵後達 12.70%，onset p50 由 0.918s 降至 0.320s（-65%）、p90 由 1.389s 降至 0.780s（-44%）。32 層 MoE、每層 256 experts、top-8 routing，每 token 啟用約 5.5B backbone 參數；24kHz 音訊每 80ms 一個 token。近／遠場 RIR 合成雙人重疊，五通道模擬只取 channel 0。
**限制／重現性**： 未公開程式碼、總參數、硬體、RTF、RAM 與功耗；cohort 規模與公開資料不足。固定角色不等同任意多人 diarization；真實陣列失配、強混響、三人以上與跨麥克風泛化未知。
**工程推論**： 獎勵可移植到較小 streaming transducer，但原模型不適合 MCU／DSP／一般 NPU；適合伺服器或高階 Linux edge。
**原文（2026/11/14）**： 

[https://arxiv.org/abs/2611.19136](https://arxiv.org/abs/2611.19136)

**程式碼**： 未公開。

### 3. PIXEL-KWS：把任意關鍵字文字渲染成字形

**類型／日期**： 預印本，2026/11/14。
**問題與新意**： 將字元渲染成 16×16 灰階 glyph，再用輕量 CNN 編碼，讓未見 Unicode、homoglyph 與 l33tspeak 仍有相近表示。
**作者證據**： LibriPhrase-hard／easy 上，中型 PIXEL-KWS EER 9.57%／0.41%，matched Char-KWS 為 9.55%／0.43%；tiny 僅 0.863M 參數，hard/easy 為 12.10%／0.60%。完整 homoglyph 擾動下，中型模型 hard EER 增幅 11.236 個百分點，Char-KWS 增幅 31.316。訓練使用 4 GPU、bf16；未報型號、MAC、延遲或 RAM。
**限制／重現性**： 重點是註冊字串拼寫擾動，不是噪音、遠場、混響或多人語音；未證明 causal streaming，亦未公開程式碼、量化與實機數據。中型成績不能套用到 tiny。
**工程推論**： 0.863M 最接近 MCU／DSP／小 NPU 候選，但 Conformer＋BiGRU＋glyph CNN 的 SRAM、attention cache 與字型渲染仍需實測。可在註冊時預算 glyph embedding。
**原文（2026/11/14）**： 

[https://arxiv.org/abs/2611.19389](https://arxiv.org/abs/2611.19389)

**程式碼**： 未公開。

### 4. WakeCue-ASR：免註冊、以喚醒詞文字鎖定目標說話者

**類型／日期**： 預印本，2026/11/15。
**問題與新意**： wake-word text cue 經 cross-attention 對齊混合語音，不需乾淨 enrollment 或喚醒詞音訊邊界；Qwen2.5-0.5B 同時做命令轉錄與非目標拒絕。
**作者證據**： midea-test 1,838 段真實家庭錄音，SNR -5 至 5dB、重疊率 0–100%、最多兩人；Stage 4 正樣本 CER 16.15%、拒絕率 91.56%、統一分數 87.70%，最佳 enrollment-free baseline 71.70%。TS-AISHELL 跨 iOS／Android／麥克風與 mixed-channel 共 120,000 個 cue 實例。完整模型 715.51M、可訓練 85.37M；四張 A100 40GB 訓練。
**限制／重現性**： 自回歸 greedy decoding；未報串流／因果性、首 token 延遲、RTF、RAM、量化或功耗；midea-test 未報混響分層。最多兩人，跨語言與未見喚醒詞仍需驗證。程式碼、demo 與評測集公開。
**工程推論**： 適合高階 Linux edge 或伺服器，不適合 MCU／DSP；可當 teacher，蒸餾成 cue encoder＋小型 streaming ASR＋reject head。
**原文（2026/11/15）**： 

[https://arxiv.org/abs/2611.19844](https://arxiv.org/abs/2611.19844)

**程式碼**： 

[https://github.com/YuCeong-May/WakeCue-ASR](https://github.com/YuCeong-May/WakeCue-ASR)

**Demo**： 

[https://huggingface.co/spaces/YuCeong-May/WakeCue-ASR](https://huggingface.co/spaces/YuCeong-May/WakeCue-ASR)

**跨通道評測集**： 

[https://huggingface.co/datasets/YuCeong-May/Unified-TS-ASR-Eval](https://huggingface.co/datasets/YuCeong-May/Unified-TS-ASR-Eval)

### 5. 從單聲道影片學空間感知的音視覺表徵

**類型／日期**： WACV 2027 論文（arXiv 公開版），2026/11/14。
**問題與新意**： 在單聲道影片定位聲源、估相對 3D 軌跡，再合成 binaural audio；把 181K VGGSound clips 轉成空間資料，以 CROC 空間裁切負例同時學語意與方位。
**作者證據**： VGG-SS 水平／垂直錯位偵測 92.3%／90.5%，CCStereo 為 70.3%／71.0%；真實 binaural FAIR-Play zero-shot 79.1%／68.7%，linear probe 81.7%／76.5%。VGGSound audio→vision Recall@1/5/10 為 18.0/42.2/55.5%，vision→audio 為 20.4/46.6/58.8%。訓練用 4×NVIDIA A40、batch 128；視覺採 DINOv3 加 LoRA，音訊含 Mel 與 IPD。
**限制／重現性**： 程式碼未公開，參數、FLOPs、延遲、RAM、功耗未報；單一中央影格配 1 秒音訊，未驗證串流同步漂移、遮擋、缺失模態或動態追蹤。合成 binaural 的 HRTF／軌跡誤差可能形成 domain gap。
**工程推論**： 屬 Linux GPU/NPU 預訓練表徵，不是 MCU 模型。若要邊緣化，需蒸餾到 MobileNet／TinyViT 與小型 causal audio encoder，並加入缺模態門控。
**原文（2026/11/14）**： 

[https://arxiv.org/abs/2611.19593](https://arxiv.org/abs/2611.19593)

**程式碼**： 未公開。

本週部署結論
最接近低資源部署的是 PIXEL-KWS-T（0.863M），但仍缺實機資料；BaME 的 9.67M SaT 值得拆模組研究，完整 332.4M 系統不小。其餘至少是 715M、5.5B active parameters 或 DINOv3 級別，應視為 Linux edge／伺服器研究原型。沒有一篇提供可信的 MCU／DSP／NPU 功耗與量化結果，也沒有一篇完整覆蓋多人噪音、遠場混響、跨麥克風與缺失模態。

**小型驗證**： PIXEL-KWS 字形路徑
**必要條件**： Linux PC、Python／PyTorch、LibriPhrase 測試對或 30–50 個自建關鍵字。
1. 建立原字串、homoglyph、l33tspeak、重音符號四組註冊詞，音訊不變。

2. 在 clean、0/5/10dB 噪音、簡單房間卷積三種聲學條件測試。

3. 量測 Char-KWS 與 Pixel-KWS 的 EER、FAR@固定 FRR、模型大小、峰值 RAM、單次 query 延遲與註冊時計算量。

4. 用 ONNX Runtime INT8 轉換，記錄 unsupported operators 與 EER 變化。

**工程門檻**： homoglyph 下 EER 增幅至少比 Char-KWS 少 30%；INT8 EER 絕對惡化不超過 1 個百分點；峰值 RAM &lt; 8MB；單次 query 在目標 Linux ARM／NPU &lt; 20ms。

註：數值為作者報告；「工程推論」與門檻是本週報的部署判讀，不是作者實測。

## 2026-11-13｜Edge AI 多模態研究週報

### 本週結論

最近 7 天符合「有原始資料、具可核對數值、能討論部署」的內容不多，本期精選 3 項本週新發布／實作更新，另加 1 篇 2026-11-04 的聲源定位知識補充。沒有找到同等品質、且於本週新發布的嵌入式 VAD、遠場 ASR 或波束成形研究，因此不以舊聞湊數。

### 最值得看

1. Benchmarking Vendor-Guided Optimizations on Edge NPUs：同時測 Hailo-8、Hailo-10H、DEEPX DX-M1、Mobilint Regulus，清楚拆開 NPU runtime 與完整前後處理。對選料與驗收最有直接價值。
2. Multi-Node Transformers：在 Jetson Orin Nano／NX 與 Raspberry Pi 5 組成的實機測試床上，同時回報 INT8 精度、FPS、RAM、功耗與跨節點流量；數據完整，但仍是預印本。

### 一、四款 Edge NPU 的「核心延遲」與「端到端延遲」排名可能不同

類型／日期：預印本與延伸技術報告，2026-11-10。
問題與新意：作者把部署分為 Baseline、Vendor-Guided NPU Only（固定共同 I/O 與主機端前後處理）及 Vendor-Guided End-to-End（使用各廠原生 pipeline），避免把模型轉換、NPU runtime、前處理與後處理混成一個數字。

作者證據：四款平台為 Hailo-8（26 TOPS）、Hailo-10H（20 TOPS）、DX-M1（25 TOPS）與 Regulus（10 TOPS）；前三者共用 Jetson Orin Nano／Ubuntu 22.04，Regulus 使用自家 SOM／Yocto。工作負載為 ImageNet-1K ResNet50、COCO 2017 YOLOv5m 與 YOLOv8s-pose，batch 1。Vendor-Guided NPU Only 在 12 組中的 10 組同時改善精度與 runtime-call latency；完整原生 pipeline 在 12 組都降低 system latency，但只有 4 組精度提高。相較 NPU-only 最佳化，原生 E2E pipeline 再降低 10.4%–70.7% system latency。ResNet50 的三款同主機 NPU 排名更出現反轉：DX-M1 的 runtime-call 最慢，但原生 E2E system latency 最低。

限制／可重現性：未統一量測功耗，無法推論每次推論能耗；各廠軟體版本、量化與 GStreamer pipeline 都會影響結果。Regulus 主機不同，不能用其 E2E 數字做純 NPU 排名。論文未提供公開程式庫連結。

產品價值／部署層級：適合 Linux 邊緣 NPU 選型；不適合直接外推 MCU／DSP。工程驗收應至少固定輸入解碼、resize、normalization、NMS 與 CPU 頻率，分別記錄 runtime-call 與 camera-to-result p50／p95／p99，並同時驗證精度。

原文：arXiv，2026-11-10
<https://arxiv.org/abs/2611.13563>
程式碼：作者未報告公開程式庫。

### 二、共享視覺編碼器＋多節點配置：Jetson 上同時做偵測與區域描述

類型／日期：預印本，2026-11-08。
問題與新意：傳統物件偵測與 dense region captioning 各跑一次視覺 backbone；作者改用 48.2M 參數的共享 Swin-T encoder，再把 detection、region extraction、caption decoder 分成可配置階段，以 MINLP 依據負載、RAM、功耗與中間 tensor 傳輸成本分配至多個節點。

作者證據：測試床有四台 Jetson Orin Nano／NX 與兩台 Raspberry Pi 5；高吞吐運算實際落在 NVIDIA 節點，Pi 5 只做控制與監測。單台 Orin Nano 上，雙 backbone FP16 基線為 14.2 FPS、6.2 GB、14.8 W、mAP50 31.4、CIDEr 94.2；共享 encoder FP16 為 22.5 FPS、3.9 GB、13.2 W、31.1／93.8；共享 INT8 為 38.1 FPS、3.5 GB、11.8 W、30.6／92.1。四路 30 FPS 輸入、100 Mbps、5 ms link delay 下，MINLP 配置完成 35.2 FPS、平均 28.4 ms、6.8 MB/s 傳輸；單節點則為 11.3 FPS、88.4 ms。

限制／可重現性：共享方案與基線 backbone 容量不同，不能把全部改善歸因於「共享」本身；四路 offered load 為 120 FPS，但完成吞吐只有 35.2 FPS，系統會丟棄過期 frame，因此 28.4 ms 不是每一幀都處理。資料與訓練細節需依全文重建，作者未提供程式庫連結。

產品價值／部署層級：適合 Orin 類 Linux GPU／高階 NPU；3.5 GB 峰值 RAM 明顯不屬 MCU／DSP。對智慧相機可參考「只傳 region record／embedding，不傳整張 feature map」以降低網路成本；正式產品還要量測啟動、熱降頻、攝影機解碼與長時間功耗。

原文：arXiv，2026-11-08
<https://arxiv.org/abs/2611.11291>
程式碼：作者未報告公開程式庫。

### 三、AV-SyncBench 可重現套件：把「時間同步」與「聲源語意匹配」分開測

類型／日期：Interspeech 2026 已審查論文；本週可查到新的完整重現套件，程式庫未標正式 release tag，查核日 2026-11-13。
問題與新意：許多音視覺指標把聲音是否來自正確物體、嘴形是否同步混為一談。AV-SyncBench 以原始片段對上「只改時間」或「只換聲源音色」的負樣本，做成受控 pairwise 判斷，涵蓋 global offset、local jitter、global speed、聲音／樂器音色替換。

作者證據：3,269 段真實影片、38,390 個樣本、10 種語音／音樂／環境聲情境。全球位移測試中，Synchformer 在 50／100／200／300／500 ms 的 pairwise accuracy 分別為 0.510／0.541／0.582／0.622／0.662，整體 0.583；SparseSync 整體 0.569。50 ms 幾乎接近隨機，表示「在一般 offset 分類做得好」不代表能抓到產品需要的小偏移。程式庫提供 pinned CUDA 12.6／PyTorch 2.10 環境、Synchformer 與 ImageBind adapter、manifest 驗證與 run card；完整資料約 68.19 GB。

限制／可重現性：這是評測，不是可直接部署的同步修正器。完整套件需大容量儲存與 GPU，ImageBind 上游授權為 CC BY-NC-SA 4.0；repo 目前也未為新 adapter 明示獨立授權。音視覺產品仍要加入自家鏡頭 rolling shutter、音訊 clock drift、frame drop 與唇部遮擋案例。

產品價值／部署層級：評測端適合桌機 GPU／Linux；但其 pairwise 測試思想可縮小成裝置 CI：以 50–500 ms 人工偏移、音色替換與 frame jitter 測試同步偵測器。它不能直接證明任何模型能在 MCU／NPU 即時執行。

論文：ISCA Archive，Interspeech 2026
<https://www.isca-archive.org/interspeech_2026/zhou26g_interspeech.html>
程式庫：GitHub，本週查核 2026-11-13
<https://github.com/Duck-Boss/AV-SyncBench>

### 四、知識補充（超出 7 天）：兩支實體麥克風形成可移動虛擬陣列

類型／日期：預印本，2026-11-04。
問題與新意：一支移動麥克風加一支固定參考麥克風，利用 fiber-optic position sensing 重建移動軌跡；每個短時間窗形成一組虛擬麥克風位置與 TDOA 雙曲面，多個時間窗交會後估計 3D DOA，不需預先固定移動軌跡。

作者證據：192 kHz 同步雙麥克風、0.5 秒視窗，在低反射實驗室測 16 個方位／仰角位置。方位角有 13/16 個位置的中位誤差落在 ±3.39° 容差內，全部有效窗中約 76% 合格；仰角為 12/16 與約 71%。1–6 m 距離有效窗率均為 100%。語音輸入平均方位／仰角誤差為 -1.8°／-3.8°，但有效窗率降到 70%；移動聲源（約 0.64 m/s）有效窗率 95%。

限制／可重現性：只測單一聲源與低反射空間；音訊和光纖位置系統沒有共同硬體時鐘，作者在後處理手動對齊，因此不是即時串流成果。需要雷射、光纖干涉量測與 FPGA Red Pitaya，校準與後處理負擔高；多人、混響與低 SNR 尚未驗證。

產品價值／部署層級：目前較像研究儀器或可動結構／機器人感測，不是一般兩麥小裝置方案。TDOA 與幾何求交可由 MCU／DSP 實作，但光纖解調、192 kHz 取樣與軌跡同步較適合 FPGA＋Linux；產品若已有可量測的機構運動，可借用「已知運動擴大虛擬孔徑」概念。

原文：arXiv，2026-11-04
<https://arxiv.org/abs/2611.06285>
作者使用的 OpenRRI 程式庫：
<https://github.com/Range-Resolved-Interferometry/openrri>

本週小型驗證實驗：NPU 延遲拆帳，不只量 inference

目標：確認一個視覺 pipeline 的瓶頸究竟在模型、前處理、後處理，還是資料搬運。

必要條件：任一 Linux 邊緣板（Jetson、Hailo、DEEPX 等皆可）、現有分類／偵測模型、100–500 張可重複測試影像；若無功耗計，可先略過能耗。

步驟：
1. 固定 CPU／NPU performance mode、batch=1、輸入解析度與模型版本；暖機 50 次。
2. 連續跑至少 500 次，分開記錄 image decode、resize／normalize、runtime call、decode／NMS、總時間。
3. 回報每段 p50／p95／p99；同時在固定 100 張標註子集驗證 accuracy／mAP，避免只追求速度。
4. 再換成 vendor-native pipeline，重跑相同流程；若 I/O 格式或 NMS 改變，明確列出，不把它稱為「純 NPU 加速」。
5. 若可量功耗，再記錄平均瓦數與 energy per frame；單看 TOPS 或平均延遲不足以做選型。

判定指標：E2E p95、runtime-call p95、前後處理占比、精度差、峰值 RAM、平均功耗／每幀能量。若 E2E 排名與 runtime 排名不同，就重現了本週第一篇研究最重要的工程結論。

——
本期搜尋範圍為 2026-11-06 至 2026-11-13；第 4 篇已明確標為 2026-11-04 的知識補充。

## 2026-11-06｜Edge AI 多模態研究週報

### 本週最值得看

1. 分散式六麥克風陣列＋Sony Spresense：本週少數真正把 TinyML、TDoA、LoRa 與大範圍實地定位串成完整系統的工作。它提供 MCU 級處理時間，但也誠實揭露測試以喇叭播放模擬槍聲，尚未做 live-fire。

2. ARCTIC 麥克風陣列自定位：只用單一聲源及房間早期反射，就估算兩組非共平面陣列的相對位置與方向。對無法精密量測安裝幾何的會議室、智慧音箱或機器人陣列很有價值，但尚無嵌入式延遲／功耗證據。

### 本週範圍說明

涵蓋 2026/10/30–11/06。真正具備新實機部署證據的研究偏少，且集中在音訊；本週沒有找到品質相當、又有嵌入式實測的新視覺或音視覺融合論文。昨日知識日報已寫過 PlantVLM-Edge、ScienceVision 與 PianoBench，因此本週不重複。以下 5 篇均為預印本，尚未同儕審查。

### 一、分散式麥克風網路：Spresense 上的即時事件偵測與定位

問題與新意：
每個 Microphone Array Unit（MAU）含 6 顆 PDM MEMS 麥克風、Sony Spresense 多核心 Cortex-M4F 與 LoRa。系統先用全因果、時域低複雜度 SDES 偵測衝擊聲並抑制回聲，再觸發 TinyML 分類；定位端以 eGCC 估計陣列內 TDoA，將各 MAU 的 AoA 融合成全域位置。這種「便宜前級閘門→神經分類→只傳角度資訊」的分層設計，比持續跑神經網路或回傳原始多聲道音訊更符合低功耗節點。

作者證據：
獨立連續音訊測試含 138 個槍聲與 140 個非槍聲事件，正確辨識 113／138 個槍聲並正確排除 123／140 個非槍聲；Accuracy 84.9%、F1 84.3%、MCC 0.70。Spresense 上 3 秒窗的 MFCC/DSP 為 90 ms、分類 45 ms，線性換算每 1 秒音訊共 45 ms。戶外覆蓋約 25,595 m² 時平均定位誤差 6.34 m；更大範圍仍低於 15 m。

限制與可重現性：
實地定位用高保真喇叭播放槍聲，未重現彈道衝擊波、槍械方向性或非線性聲源；live-fire 留待未來。論文未提供完整程式碼、模型大小、RAM、整機功耗或太陽能續航；MCC 0.70 仍代表誤報／漏報不可忽略。

嵌入式價值／部署層級：
作者證據支持 MCU／DSP 等級的事件閘門與分類，但不支持直接宣稱量產可靠度。工程推論：可把 SDES 放 MCU 常駐、TinyML 僅事件觸發，eGCC 用 DSP／M4F；網關才做多節點融合。若移植到 RT700，可利用 PDM 多通道與 DSP 指令，但仍需重測麥克風時鐘偏差、陣列公差與 LoRa 延遲。

原文（預印本，2026/11/02）：
<https://arxiv.org/abs/2611.02591>

程式碼：
作者未報告公開程式庫。

### 二、ARCTIC：利用房間反射自校準分散式麥克風陣列

問題與新意：
傳統分散式陣列需要人工量測每組陣列的位置與朝向。ARCTIC 從同一聲源的 room impulse response（RIR）擷取早期反射，將每組陣列看到的影像聲源轉成 3D 點雲，再以「以真實聲源為錨點的全等三角形排序搜尋」對齊兩組未標記點雲。它特別處理反射點缺失、假點與噪聲。

作者證據：
在 6 個房間、36 組真實 RIR 中，相對兩個 baseline，平均角度誤差低於 5°、徑向位置誤差低於 10 cm；另有模擬實驗。作者公開 ARCTIC 程式碼。

限制與可重現性：
需要能估出 3D 影像聲源的陣列與品質足夠的早期反射；家具移動、強吸音、非同步取樣、陣列幾何誤差及同時多聲源可能破壞點雲。論文未報 MCU／DSP 的 RAM、延遲、功耗，也不是連續線上校準實驗。

嵌入式價值／部署層級：
工程推論：RIR 擷取與 FFT 可在 DSP／Linux 邊緣裝置完成，但點雲配準較適合安裝時離線執行，不必常駐 MCU。它能把「人工量尺＋治具」改成一次聲學校準；量產前仍應保留物理基準點與失敗回退。

原文（預印本，2026/10/30）：
<https://arxiv.org/abs/2610.41547>

程式碼：
<https://github.com/tguffroy/ARCTIC>

### 三、跨會議自動建立聲紋：必須把「拒絕註冊」視為正式輸出

問題與新意：
研究把多場會議的匿名 diarization clusters 與預期出席名單交叉比對，嘗試免人工錄音建立多人的聲紋。難點是名單不等於實際說話者：有人列席但沒說話，也可能有未列名者發言。方法因此允許 abstain（證據不足就不註冊），並以「成功率 vs. 污染率」而非單一準確率評估。

作者證據：
真實內部資料含 63 場會議、84 人；合成 benchmark 依相同結構建立。主要合成條件在 10% 污染預算下，strong success／contamination 為 35.16%／9.34%。把合成資料選出的 threshold 原樣套到真實會議，只剩 8%／4%；在真實標籤上重新調 threshold 才達 22%／8%。使用真實 diarization 前端後，飽和 strong success 比 oracle clustering 再下降約三分之一。

限制與可重現性：
主要 benchmark 使用 oracle 會議內 speaker clusters 並移除重疊語音；這正是實際多人會議最難滿足的假設。作者表示將釋出 benchmark generator 與評測程式，但論文頁目前沒有可直接查核的程式庫連結。未報嵌入式算力、RAM、延遲。

嵌入式價值／部署層級：
這不是 MCU 模型，而是 Linux 邊緣／伺服器層的長期身分管理。工程推論：裝置端只做 VAD／分段／embedding，上層做跨場次關聯；產品 UI 必須呈現「未知／需要確認」，不可強迫每個 cluster 都配一個名字。涉及聲紋生物特徵時，還需明確同意、刪除機制與加密保存。

原文（預印本，2026/11/03）：
<https://arxiv.org/abs/2611.04394>

程式碼：
作者表示將釋出，但目前未提供可查核連結。

### 四、GDBack：只改相位、不明顯改頻譜，也能植入聲紋後門

問題與新意：
GDBack 用串接二階 analytic all-pass filters 對訓練音訊施加共同的 group-delay 轉換。理想 all-pass filter 保留幅度頻譜、改變頻率相關相位，因此傳統只看 mel magnitude 或波形圖的資料稽核可能看不出觸發器。

作者證據：
在 LibriSpeech、VoxCeleb1，跨 ECAPA-TDNN、x-vector、RawNet3 六個設定，數位測試攻擊成功率均超過 94%，平均 97.00%，正常辨識精度接近乾淨模型。真實 over-the-air 測試以手機喇叭播放、1 m 外電腦錄音，每模型 200 段：ECAPA-TDNN 96.5%、x-vector 99.0%、RawNet3 78.0%。

限制與可重現性：
這是 poison-only 設定，前提是攻擊者能污染訓練資料；OTA 只測一般房間、1 m、單一播放／錄音配置。不同麥克風、codec、AEC、採樣率與混響可能改變相位觸發。論文未見公開程式碼，也未提供邊緣硬體效能。

嵌入式價值／部署層級：
工程推論：聲紋產品的資料驗收不能只比幅度頻譜，應加入 group delay、相位補償敏感度與 OTA 重播測試。MCU 可做簡單 all-pass／相位異常特徵；完整後門掃描與重新訓練較適合 Linux／伺服器。模型來源、資料 lineage、簽章與 clean-set regression 比單純剪枝更重要，因論文顯示保留正常精度時，剪枝抑制效果有限。

原文（預印本，2026/11/01）：
<https://arxiv.org/abs/2611.01721>

程式碼：
作者未報告公開程式庫。

### 五、GigaSpeech 3：弱標註語料要靠跨資料集驗證，不是只看自身 WER

問題與新意：
GigaSpeech 3 從每種方言約 51–63 小時人工轉錄起步，建立阿爾及利亞、埃及、伊拉克、沙烏地與敘利亞五種阿拉伯方言的 39,028 小時、約 1,027 萬段弱標註語音。流程結合 ASR-biased self-supervised learning、自動轉錄、資料篩選與 noisy-student 迭代。

作者證據：
五個方言專用 Zipformer 在 GigaSpeechBench 的 macro WER 為 23.86%，比涵蓋五方言的最強第三方系統相對降低 16.6%；以模型預測方言 ID 的多方言系統為 25.51%。在 MASC、Casablanca、SADA 共 8 個外部條件中，GigaSpeech 3 訓練的 Zipformer 在六個受測模型中均取得最低 WER；Qwen3-ASR 微調也在 8 個條件改善。

限制與可重現性：
資料卡明確指出轉錄為機器弱標註，可能含辨識／正規化錯誤、MSA 混入、code-switching、人口與主題偏差。完整資料約 4.82 TB，且授權為 research-only；不可因公開下載就假設可商用。論文沒有 MCU／NPU 延遲、量化或功耗結果。

嵌入式價值／部署層級：
價值在訓練資料方法，不是直接部署。工程推論：若做低資源語種 ASR，可先用大模型產弱標註，再訓練較小 Zipformer；但量產前必須用獨立人工標註的遠場、混響、不同麥克風與 code-switching 測試集驗證。最終部署層級取決於另行蒸餾、量化與 runtime，不能從語料規模推論可上 MCU。

原文（預印本，2026/11/02）：
<https://arxiv.org/abs/2611.02476>

官方程式庫：
<https://github.com/Antares-97/GigaSpeech3>

資料集：
<https://huggingface.co/datasets/speechcolab/gigaspeech3>

小型驗證實驗｜事件中心化 GCC-PHAT 是否真的更穩？

目標：
不用槍聲，以拍手、木塊敲擊或氣球聲比較「整段 GCC-PHAT」與「事件中心短窗＋能量加權」的 TDoA 穩定度。

必要條件：
同步雙聲道錄音介面或同一 ADC 的兩顆麥克風、48 kHz/16-bit；麥克風間距已知（例如 20 cm）；捲尺；可加入風扇噪音與有反射的房間。不要使用兩台各自取樣的 USB 麥克風，時鐘不同會污染 TDoA。

步驟：
1. 在 0°、30°、60° 各錄 10 次衝擊聲，另做安靜與風扇噪音兩組。
2. Baseline 對整段 1 秒做 GCC-PHAT。
3. 實驗組先以短時能量找事件，再只取事件附近 1024 samples；若有多個窗，以能量加權 TDoA。
4. 由已知幾何計算理論 TDoA，和兩種估計比較。

建議指標：
TDoA MAE（samples／µs）、角度 MAE、p95 誤差、失敗率、每秒音訊 CPU 時間、峰值 RAM；若能在目標板上跑，再記錄平均／峰值功耗。先看噪音與反射是否讓 p95 改善，不要只看平均值。

判定建議：
若事件中心化方法讓 p95 TDoA 誤差下降至少 20%，且 CPU 時間沒有增加超過 10%，才值得進一步整合；這是工程驗收門檻，不是論文結論。

—
本週所有主題均區分作者證據與工程推論；未提供模型大小、RAM、功耗、程式碼或嵌入式硬體者，均明確標示為未報告。

## 2026-10-30｜Edge AI 多模態研究週報

### 本週最值得看

1. Falcon／RealSSA：最值得看。它不只再做一個雙人乾淨資料集模型，而是把串流音視覺目標語者抽取放到 1–5 位動態近場干擾者、額外 10–15 位遠場干擾者、混響、突發噪音與真實錄音中測試；同時公開模型、計算量、桌機 CPU/GPU 延遲與記憶體。
2. VLA-HWBench：最值得看。它在 Jetson AGX Thor 與 AMD Ryzen AI Max+ PRO 395 上實測 18 個開源 VLA，證明「模型參數少」不是可靠的邊緣延遲預測器，動作生成方式與主機端前處理反而更關鍵。

本週共精選 5 篇。Falcon、StreamSE、S2SND-v2、VLA-HWBench 為 2026/10/23–10/27 新預印本；LAU-NetV2 論文已由 Interspeech 2026 審查接受，官方程式庫於本週公開／更新。除 LAU-NetV2 外，其餘尚未完成正式同儕審查。

### 一、Falcon＋RealSSA：更接近真實多人場景的串流 AVTSE

問題與新意：
既有 causal AVTSE 常只測兩人混音，忽略遠場人聲、動態人數、混響與突發噪音。RealSSA-Sim 同時改變人數、幾何與聲學條件；RealSSA-Real 以單一 iPhone 17 Pro 在八種環境錄製 83分55秒、10名參與者，僅作測試。Falcon 以單次 encoder-decoder 執行多尺度時頻分離，並以 encoder-space speaker contrastive loss 抑制近場洩漏，不增加推論成本。

作者證據：
Falcon 0.5M 參數、10.6G MACs（2秒、16kHz 音訊＋50張 96×96 灰階嘴部影格）。在 RealSSA-Sim 得 SI-SNRi 7.7 dB、SDRi 8.2 dB；RealSSA-Real DNSMOS 3.276、WER 32.74%、speaker similarity 42.23。相較 causal AV-TFGridNet，參數少 91.9%、MAC 少 95%、RTX 3090 latency 少 91%。作者量測為 RTX 3090 51.3ms、單執行緒 Xeon Gold 6226R 1361.2ms／2秒輸入，CPU RAM 125.3MB、GPU memory 364.7MB。視覺端仍需要三個未來影格，即 120ms look-ahead；並非完全零等待。

限制與部署判斷：
RealSSA-Real 規模仍小，且 contrastive loss 依賴模擬資料中的乾淨干擾源。51.3ms 是桌機 GPU 對完整 2秒片段的 forward pass，不是嵌入式逐 hop 端到端延遲；臉部偵測、追蹤、嘴部裁切也未計入。工程推論：適合 Linux 邊緣裝置／NPU PoC，不適合 MCU；上板前要驗證 120ms 視覺等待、前處理與缺失影像降級。

來源（預印本，2026-10-23）：
<https://arxiv.org/abs/2610.32749>
程式碼／Demo：
<https://cslikai.cn/Falcon/>

### 二、StreamSE：手機單核 CPU 的全因果生成式語音增強

問題與新意：
生成式增強常依賴非因果上下文或多步取樣。StreamSE 在凍結 neural audio codec 的 continuous latent 中直接回歸乾淨 latent，條件包含先前自己的輸出；每幀只做一次 forward、無 iterative sampling、無 look-ahead。截斷 RVQ 粗層後，每幀 token 數減半，作者稱混響魯棒性反而提升。

作者證據：
20M 參數；論文比較中是唯一串流生成式模型，感知品質匹配或超過離線生成式基準，完整管線可在單一 smartphone CPU core 即時執行。

限制與部署判斷：
公開摘要未列手機 SoC、P95 latency、取樣率、RAM、功耗與多人重疊語音結果，也未公開程式碼，因此可重現性偏低。工程推論：目前較適合 Android／Linux CPU 或高階 DSP，不應直接推論可上 MCU；需要另測熱節流、長時間 RTF、遠場混響與跨麥克風泛化。

來源（預印本；NeurIPS 2026 On-Device Intelligence Workshop，2026-10-27）：
<https://arxiv.org/abs/2610.37024>
程式碼：未報告。

### 三、LAU-NetV2：空氣麥克風＋貼膚加速度計的 MCU 即時降噪

問題與新意：
單靠空氣麥克風在極低 SNR 容易失效。LAU-NetV2 從貼膚 accelerometer 提取 harmonic 與 VAD cue，以 FiLM 調變小型 U-Net，避免昂貴的雙 encoder 或 attention。

作者證據：
TAPS 60名說話者（40/10/10）搭配 6,000 段 DNS noise，SNR -20至20dB。完整模型 45.59k 參數、65.71M MAC/s，整體 PESQ 2.78、STOI 0.88；baseline U-Net 為 1.78／0.69。40% structured channel pruning 後，STM32H753 latency 由 87.12ms 降至 48.66ms，PESQ 2.62；Flash/RAM 由 224.38/232.32KiB 降至 153.73/151.22KiB。另以 92.27dBA server-room noise 的實體穿戴原型驗證。

限制與部署判斷：
需要貼膚感測器、機構耦合與雙感測器同步；不同佩戴位置、皮膚接觸、動作雜訊與加速度計個體差異可能造成 domain shift。48.66ms 是模型推論，不等同完整 ADC、特徵、buffer、DAC 端到端延遲。這是本期唯一有明確 MCU／RAM／Flash 實測者，最適合做助聽、喉部穿戴或強噪工業通訊 PoC。

來源（Interspeech 2026 已審查；本週官方實作公開／更新）：
<https://www.isca-archive.org/interspeech_2026/song26g_interspeech.html>
程式碼：
<https://github.com/yhsong06/LAU-NetV2>

### 四、S2SND-v2：同一框架兼顧 online／offline diarization

問題與新意：
重疊語音會污染 speaker embedding，且訓練時已知說話者與線上推論遇到「遲到的新說話者」有落差。S2SND-v2 使用 speaker-adapted w2v-BERT 2.0、overlap-aware activity-query masking，以及 late-speaker training，並比較完整與剪枝前端。

作者證據：
剪枝系統在八個測試集平均 DER 為 online 14.52%、offline 12.03%。這證明剪枝後仍能維持跨資料集競爭力，但公開摘要沒有模型大小、MAC、記憶體、實測硬體、串流 chunk／look-ahead 或功耗。

限制與部署判斷：
w2v-BERT 2.0 前端即使剪枝，未有硬體數據就不能稱 edge-ready；online 平均 DER 也會掩蓋個別資料集的重疊、人數與遠場差異。工程推論：先視為 Linux 邊緣盒／手機 NPU 研究候選，不是 MCU 模型；驗收需拆出 overlap DER、speaker-count stress、first-speaker latency 與長時間記憶成長。

來源（預印本；投稿 ICASSP 2027，2026-10-26）：
<https://arxiv.org/abs/2610.34707>
程式碼：未報告。

### 五、VLA-HWBench：18 個 VLA 在兩種邊緣硬體上的七階段延遲拆解

問題與新意：
VLA 論文多只報任務成功率，且把推論粗分兩三段。VLA-HWBench 在 NVIDIA Jetson AGX Thor 與 AMD Ryzen AI Max+ PRO 395 實測 18 個開源模型，將推論拆成七階段，直接分析模型、runtime 與硬體瓶頸。

作者證據：
Jetson 上不同配置 latency 相差 82倍，AMD 相差157倍；參數量最多只能解釋15%的 latency variance。action-generation strategy 在19個 Jetson 配置中的14個主導延遲；少數 flow-matching step 產生長 action chunk 的模型較可能跟上控制迴圈，token-by-token 模型則不行。4-bit weight＋kernel fusion 讓 π0.5 與 GR00T N1.7 比 PyTorch＋torch.compile 快2.6–2.9倍，但只在 Jetson、且只支援這兩個模型。優化後 GR00T N1.7 的 CPU preprocessing 比例由12%升至39%。

限制與部署判斷：
這是 latency benchmark，不是任務成功率、功耗、熱節流或長時間穩定性評測；結果也不能外推到 Orin Nano、RT700 或一般 NPU。實務價值是提醒：量化或縮模型後，camera decode、resize、tokenization、host-to-device copy 可能變成主瓶頸。適合 Linux 邊緣機器人主控的選型與 profiling，不屬 MCU。

來源（預印本 v2，2026-10-27）：
<https://arxiv.org/abs/2610.34717>
程式碼：論文摘要未報告。

### 本週結論

作者證據最完整的是 LAU-NetV2：它真的報了 MCU、Flash、RAM、延遲與剪枝後品質。Falcon 的資料設計與真實環境很有價值，但硬體仍是 RTX 3090／Xeon，不能把「比基準快11.1倍」直接翻成 NPU 可量產。StreamSE 提供有吸引力的手機單核結果，卻仍缺設備、功耗與程式碼。S2SND-v2 則是演算法進展，不是部署完成證明。

小型驗證實驗：缺失影像＋端到端延遲壓力測試

目的：
驗證 Falcon 類 AVTSE 在智慧眼鏡／充電盒情境中，遇到影像延遲、遮擋或人臉追蹤丟失時是否安全降級，而不是輸出錯誤說話者。

必要條件：
1. 一段雙人或三人重疊語音，16kHz。
2. 對應 25fps 人臉／唇部影片；若無 Falcon 環境，可用任何 AVTSE PoC。
3. 可記錄每幀時間戳、CPU/GPU/NPU latency 與輸出音訊。

測試組：
A. 正常同步。
B. 影像落後音訊 40、80、120、200ms。
C. 每10秒遮擋2秒。
D. 隨機丟失10%、30%、50%影格。
E. 完全無影像，確認是否切回 audio-only。

衡量指標：
- SI-SDRi／WER：內容品質。
- Speaker similarity、錯誤語者能量比：身分安全。
- P50／P95／P99 端到端延遲與 RTF：即時性。
- 峰值 RAM、平均／峰值功耗、熱節流後 RTF：部署成本。
- Recovery time：影像恢復後回到正常輸出的時間。
- Fail-safe rate：視覺失效時能否降級，而非持續輸出錯誤人聲。

建議通過門檻先訂為：P95低於產品預算、RTF<1、完全缺失影像時不崩潰、錯誤語者能量不高於audio-only baseline；品質門檻則依實際麥克風與場景再校正。

## 2026-10-23｜Edge AI 多模態研究週報

### 本週判讀

本週最值得看的兩篇：

1. SpikeAid：少見同時交代因果串流、模型規模、FPGA 資源與板上功耗的助聽器研究。它證明神經形態方法能把降噪與寬動態範圍壓縮（WDRC）合併，但 2.81 W 仍不是耳戴產品功耗，不能把開發板結果直接視為量產可行。

2. RealComm：重要性不在提出更大的模型，而在量到「數位檔案測得很好，經真實電話鏈路後可能失效」。這對語音防偽、客服與會議終端的驗證流程，比單一 benchmark 排名更有產品價值。

以下以 2026/10/16–10/23 新公開內容為主。SpikeAid、RealComm、SENTRY、AVTime 均為預印本；AR 眼鏡 ANC 已列 EUSIPCO 2026 論文集。未找到公開程式碼者已明確標示。

### 一、SpikeAid：串流脈衝式助聽器，同時做降噪與 WDRC

發生什麼／新意
作者提出因果（causal）SNN，把噪音抑制與 WDRC 聯合最佳化；Delayed Resonate-and-Fire Neuron 用多時間尺度狀態處理語音。相較先降噪、再接固定壓縮器的串接方式，目標是避免兩段最佳化互相牽制。

作者證據
模型 994k 參數。在作者的助聽器任務中，SpikeAid 的 PESQ 2.214、STOI 0.8412、HASPI 0.4365；NR-Net＋固定 WDRC 為 2.091／0.8103／0.4254。FPGA 為 Zynq UltraScale+ XCZU5EV（250 MHz），使用 8,092 LUT、7,400 FF、38.5 BRAM、96 DSP48，板上功耗 2.81 W；報告吞吐 138.12 samples/s、49.15 samples/J。作者估計每次神經運算能耗 0.88 μJ，但這是運算模型估值，不等於整機電池功耗。

限制／可重現性
沒有公開程式庫；尚無真人配戴、真實麥克風、長時間聆聽與端到端聲學延遲。文中的桌機 Xeon 8338C 與 RTX 3090 是研究基線，不能據此推估 MCU／DSP。2.81 W 開發板也遠高於典型耳戴裝置預算。

工程判讀
適合先在 FPGA／Linux 邊緣板驗證；若要進耳機 SoC，須重新量測 frame size、演算法延遲、狀態 RAM、定點溢位、量化後 HASPI／HASQI，以及每聲道整鏈功耗。尚不足以宣稱 MCU 可部署。

來源（預印本，2026/10/16–17）
<https://arxiv.org/abs/2610.24696>
<https://arxiv.org/html/2610.24696>

### 二、RealComm：真實手機通話讓深偽音訊偵測器大幅退化

發生什麼／新意
RealComm 建立同一語句的數位原檔與真實手機通話配對資料，涵蓋聲學／有線注入、聽筒／擴音、降噪開關，以及英文／中文。它把電信 codec、AGC、AEC、降噪、喇叭與麥克風合成一條可量化的 domain shift。

作者證據
測試集含 560 個來源、42 種通話條件，共 23,520 通話檔；加上 560 個數位配對檔為 24,080。零樣本 EER 從數位到通話：WavLM-L 4.64%→40.00%、AASIST 7.50%→40.19%、Teffic 0%→37.95%。以聲學＋電話條件調適後，Teffic pooled-call EER 降至 22.37%，仍遠未解決；同時 In-the-Wild EER 惡化 0.85 個百分點。

限制／可重現性
測試集仍在準備、需人工申請；訓練／開發集不公開，因此調適結果目前不能完整重現。資料只覆蓋作者選定的手機、網路與生成器，不能代表 VoIP、藍牙或新 codec。EER 也不等於實務上固定低誤拒率時的 FAR。

工程判讀
對客服、門禁、會議與通話閘道最直接：驗收資料必須穿過實際產品鏈路。部署宜在 Linux gateway／手機 AP；不建議只靠單一分數自動掛斷，應結合風險分級、挑戰問句與人工覆核。

來源（預印本，2026/10/20；程式庫）
<https://arxiv.org/abs/2610.27459>
<https://github.com/AmphionTeam/RealComm>

### 三、AR 眼鏡 ANC：用聲源方向選擇虛擬感測濾波器

發生什麼／新意
AR 眼鏡無法把誤差麥克風放在耳道。論文分析固定 auxiliary filter（AF）在校正方向與實際噪音方向不一致時的退化，改用有限 AF bank，再依聲源方向（DOA）選擇濾波器，以降低反覆校正需求。

作者證據
模擬顯示匹配方向時固定 AF 有效，角度失配後性能明顯下降；DOA 選擇的 AF bank 可回復大部分控制效果。公開版本未報告單一可引用的降噪 dB、MIPS、RAM、延遲、功耗或實機硬體，因此不能量化產品收益。

限制／可重現性
是方向敏感度分析與模擬，未證明真實頭部轉動、眼鏡位移、多人／多聲源、混響與 DOA 誤差下仍穩定；未找到公開程式碼。濾波器切換瞬態與錯選風險尚未充分回答。

工程判讀
若產品已有麥克風陣列 DOA，AF bank 比連續線上辨識更易落在 DSP／高階 MCU；成本主要是多組係數 RAM、方向分類與無爆音切換。PoC 必須測最差角度，而不只平均衰減。

來源（EUSIPCO 2026 已審查論文，2026/10/20 上傳）
<https://arxiv.org/abs/2610.28263>

### 四、SENTRY：面向串流邊緣端的整數音訊深偽偵測

發生什麼／新意
SENTRY 用整數 lifting wavelet、Walsh–Hadamard、microstatistics 與長期頻譜特徵，前端主要是加法、位移、比較與 bitwise 操作；再融合監督式 GBT 與只用真實語音建立的 Mahalanobis OOD 分數。

作者證據
WaveFake 封閉集 accuracy 98.75%、EER 1.25%；ASVspoof 2019 LA 經 8 kHz μ-law 後 accuracy 94.75%、EER 5.05%。特徵前端在單一 Arm Cortex-A53 做 bit-exact 驗證；分類／融合器合成至 Xilinx Zynq UltraScale+ MPSoC，未用 DSP slice，收到完整特徵向量後的決策延遲為 220 ns。

限制／可重現性
220 ns 不含音訊窗、特徵計算與串流等待，不能稱端到端延遲；總 RAM、功耗與完整 MCU 實測未報告。未見公開程式碼；對未見生成器的穩健性仍是未解問題，且融合 AUC 並非每個設定都優於監督模型。

工程判讀
架構對 Cortex-A／FPGA 很友善，也可能下放高階 MCU，但要先取得完整 feature-window、定點位寬、樹模型大小及 worst-case cycles。較適合做低成本第一級篩檢，再把可疑片段送較強模型。

來源（預印本，2026/10/17）
<https://arxiv.org/abs/2610.24468>

### 五、AVTime：用雙向對齊改善密集音視覺事件描述

發生什麼／新意
AVTime-50K 約含 5 萬影片、187 萬個聯合事件；作者以 ASR、場景切換和 PANNs 建立自適應時間邊界，再用 BiTSA reward 同時檢查「給時間找事件」與「給事件找時間」，降低字幕內容對、時間卻錯的情況。

作者證據
7B 模型在 LongVALE 上 mIoU 12.62、SODA-c 3.69、CIDEr 20.75；30B MoE 提升至 17.76／4.44／31.37，AVTimeBench 平均分由 21.59 升至 34.36。作者公開 Hugging Face collection，包含資料、模型與程式資源。

限制／可重現性
結果是 GPU 級離線模型；未報嵌入式硬體、RAM、功耗、串流延遲或量化。資料標註依賴 Qwen3-Omni teacher，可能繼承教師偏差；音視訊不同步、遮擋或缺失模態下的降級仍需另外測。

工程判讀
不適合 MCU／DSP。較實際的產品切法是：裝置端以輕量 VAD／ASR／視覺事件偵測產生時間戳，Linux 邊緣裝置或雲端才做跨模態描述；若需要即時警報，不能直接用這組離線數字承諾延遲。

來源（預印本，2026/10/19；模型／資料／程式）
<https://arxiv.org/abs/2610.26046>
<https://huggingface.co/collections/Apryle/avtime>

本週共同工程訊號

• 「有 FPGA／Arm 結果」不等於「可進耳戴 MCU」：先確認數字是否包含前處理、音訊窗與 I/O。
• 音訊模型的最大風險常是實際信號鏈，不只是參數量：電話 codec、AEC、AGC、降噪與麥克風會改變分布。
• 多模態同步應被當成測試維度：固定偏移、漂移、遮擋與缺失模態都要單獨畫 degradation curve。

小型驗證實驗：配對式通話鏈路壓力測試

必要條件：兩支手機或一支手機＋喇叭／麥克風、10 段真人語音、10 段合成語音；既有偵測器可選，沒有模型也可先只比特徵漂移。無需付費服務。

步驟：
1. 保留 20 段數位原檔。
2. 每段各錄兩次：聽筒近接、有擴音的 0.5 m 聲學重播；若可設定，再各做降噪開／關。
3. 固定 16 kHz 單聲道輸出，記錄每段 SNR、音量、電話型號與條件。
4. 有模型時比較原檔與通話檔的 EER、固定 FAR=1% 時的 FRR、score shift；部署板上另量 real-time factor、端到端決策延遲、CPU、peak RAM 與整板功耗。
5. 沒有模型時，先比較 log-Mel 均值／變異與頻帶能量距離，找出哪個鏈路造成最大漂移。

通過門檻不要先抄論文；先用產品風險定義。例如 security gate 可把 FAR 優先設嚴，客服輔助則可容許較高誤報但不得自動阻斷。最重要的是保留 paired ID，才能把退化歸因到鏈路而非語句差異。

## 2026-10-16｜Edge AI 多模態研究週報

### 本週最值得看

1. Seeing at the Edge：少見的「整機功耗＋溫度＋延遲」VLM 實測，不只報 TOPS。對 Raspberry Pi 5／Hailo-10H 與 Jetson Orin Nano 的選型很有參考價值。
2. Target Speaker Extraction 的 semantic-acoustic 分工：把「說什麼」與「誰、怎麼說」分開處理，在 Libri2Mix 將 dWER 從 0.388 降至 0.118；但尚未證明串流與端側可行。

本週精選共 5 項。前 4 項為論文，第 5 項為官方模型卡／技術發布。凡作者未報告模型大小、RAM、延遲、功耗或程式碼，均明確標示，桌機結果不外推為嵌入式可行。

1. Seeing at the Edge：VLM 在 Pi NPU 與 Jetson GPU 的整機能耗

狀態：arXiv 預印本 v1，2026/10/14；尚未同儕審查。程式碼與原始量測資料未公開。

問題與新意：
作者對 Qwen2-VL-2B-Instruct 與文字版模型做整機量測，平台是 Raspberry Pi 5 8GB＋Hailo-10H AI HAT+ 2（40 TOPS、8GB）以及 Jetson Orin Nano Super 8GB。研究把每次請求的固定能耗與隨輸出 token 增長的能耗分開，避免只用平均瓦數掩蓋 prefill／decode 差異。

作者證據：
- Pi 從 CPU 改為 Hailo NPU，VLM 每輸出 token 能耗由 1959 mJ 降至 676 mJ，下降 65.5%；平均功率由 9.22 W 降至 6.56 W，decode 快 2.75 倍。
- 30 分鐘持續測試中，Pi CPU backend 到 83.0–84.9°C 並觸發 throttling；NPU backend 約 53.0–55.0°C，未觸發 throttle。
- Jetson GPU 的固定請求成本較低，適合短回答；Pi NPU 每 token 成本較低，兩者約在 38–44 個輸出 token 附近交叉。
- 作者明確表示比較的是「部署 stack」，不是純晶片，因兩端量化格式與 serving 軟體不同。

限制與重現性：
只有單一 Qwen2-VL-2B 家族與每平台一台硬體；交叉點依賴少量 prompt／圖片。INA228 未以可追溯負載校正，絕對 Joule 應視為工程近似。Hailo 路徑依賴專有編譯模型；雖列出 HailoRT 4.21.0、llama.cpp b9412 等版本，未附完整程式碼與 raw data。

嵌入式價值：
適合 Linux 邊緣裝置，不適合 MCU／DSP。最大啟示是限制輸出長度往往比降低影像解析度更省電，因典型請求中 decode 佔主要能耗。產品驗收要量整機牆插功耗、溫度、TTFT、每 token 能耗及 30 分鐘熱穩態。

來源：
<https://arxiv.org/abs/2610.20136>

2. What Makes Codec Tokens Effective for Target Speaker Extraction?

狀態：arXiv 預印本 v1，2026/10/12；未標示已審查。程式碼未報告。

問題與新意：
目標語者抽取（TSE）需要從多人混音中，依 enrollment utterance 取出指定語者。論文指出，單純把 unified codec token 換成語意／聲學拆分 token 反而可能退化；真正有效的是任務分工：discriminative branch 先取目標語者的語意內容，generative branch 再預測粗聲學 token 並細化。

作者證據：
在 Libri2Mix 上，相較 unified-codec baseline，dWER 從 0.388 降至 0.118，且作者稱感知品質與說話者一致性維持競爭力。消融顯示增益來自 task-aware semantic-acoustic modeling，而非「拆 token」本身。

限制與失敗情境：
摘要未報告參數量、MACs、RAM、測試 GPU、real-time factor、串流因果性、量化或跨麥克風測試。Libri2Mix 是合成雙人混音，不能代表遠場混響、babble、多人重疊與不同麥克風頻響。生成式解碼也可能累積延遲或產生內容改寫。

嵌入式價值：
目前較適合 GPU／Linux 邊緣裝置研究，不宜直接宣稱可上 RT700 DSP／NPU。產品上可借用「語意判別＋聲學重建」分工：DSP 先做 causal beamforming／NR，較高階 SoC 再做目標語者抽取。驗收需額外加入 SI-SDRi、dWER、speaker similarity、RTF、算法延遲及 target-absent 誤輸出率。

來源：
<https://arxiv.org/abs/2610.16858>

3. AMemOps：長音訊串流中的記憶更新測試

狀態：arXiv 預印本 v1，2026/10/13；未審查。程式碼未報告。

問題與新意：
音訊記憶不只要辨認「曾聽過的來源」，還要更新它的最新屬性、保留未變屬性，並在來源不存在時拒答。AMemOps 把這三個操作分開評估，並用成對控制條件改變錄音、身分與較早事件。

作者證據：
使用測試樂器的其他錄音訓練後，參考 delta-rule memory 相對 matched attention 的更新優勢增加 13.4 個百分點。研究也使用 120 秒 retrieval delay，區分一致重複帶來的幫助、衝突舊值的干擾與 erase 機制的效果。

限制與失敗情境：
未報告 MCU／NPU 硬體、RAM、延遲、功耗或量化。主要以樂器來源建立測試，不代表多人語音、移動聲源、遠場混響或跨麥克風泛化。它是 benchmark／記憶機制研究，不是可直接部署的演算法。

嵌入式價值：
適合轉化為產品測試規格：latest-value accuracy、stale-value retention、absent-source false acceptance。若安全帽或智慧眼鏡要記住「哪台設備剛才異音、現在是否仍異常」，這三項比總 accuracy 更能抓風險。部署層級較像 Linux edge 上的事件記憶；MCU／DSP 可只保留事件 ID、時間戳與小型 state table。

來源：
<https://arxiv.org/abs/2610.18652>

4. Scaling Laws for Multimodal Data Mixtures

狀態：NeurIPS 2026 Spotlight；arXiv 版本發布於 2026/10/10，屬已接受會議成果。程式碼／完整訓練 recipe 在摘要頁未列出。

問題與新意：
研究文字、視覺與音訊共同預訓練時，資料比例與跨模態干擾如何隨模型與 token 規模改變。使用 MoE 做 268 次實驗，模型 457M–8.3B，資料最高 150B tokens。

作者證據：
- 音訊呈 model-heavy：增加參數比單純增加音訊 token 更有利；文字與視覺則需要較平衡的模型／資料擴張。
- 視覺或音訊資料重複超過 2 次後，增益很小。
- 干擾不對稱：視覺會明顯干擾音訊學習，音訊對文字與視覺的干擾相對小。

限制：
這是訓練 scaling law，不是端側推論 benchmark；沒有 MCU／NPU 延遲、功耗、算子或量化結果。結論受 tokenizer、資料品質、MoE router 與訓練目標影響，不能直接套用任何音視覺模型。

嵌入式價值：
若產品要共用音訊／視覺 backbone 或 MoE，先做 modality-specific validation，不能只看整體 loss。可讓音訊保留專屬 expert 或 adapter，避免視覺資料量大時淹沒語音、說話者或聲學事件能力。部署推論仍需另做算子與記憶體驗證。

來源：
<https://arxiv.org/abs/2610.14423>

5. NVIDIA Nemotron 3.5 Bolt 74B-A9B 24GB

狀態：NVIDIA 官方模型卡與 open-weight 發布，2026/10/15；屬廠商技術發布，不是獨立審查論文。權重可下載。

問題與新意：
74B total／9B active 的 Mamba-2／Transformer LatentMoE，搭配 C-RADIO v4-H 視覺編碼器；以 IQ2 量化感知訓練封裝為 24GB，支援文字、圖片、影片輸入與最長 256K context。

廠商證據：
官方模型卡列出 Terminal-Bench 2.1 50.98、BrowseComp 66.75、WebArena Vision 50.86；對照 Qwen3.6-35B-A3B BF16 分別為 44.38、48.74、36.60。支援 vLLM、llama.cpp、Ollama、LM Studio、Unsloth，官方 vLLM recipe 使用 FP8 KV cache、FlashInfer、chunked prefill 及 speculative decoding。

限制：
數據是 NVIDIA 自評，模型精度格式與 baseline 不完全一致。24GB 指 packed weights，不含 KV cache、影像 token、runtime workspace 與作業系統；256K context 不代表能在 24GB 單卡實用運作。也沒有 MCU／DSP／低功耗 NPU 路徑。

嵌入式價值：
適合 RTX PC、DGX Spark 或 Linux GPU 工作站，不是 MCU 級視覺模型。可作智慧眼鏡／巡檢產品的地端 gateway：接收端側濃縮後的影像與事件，而不是直接常駐在眼鏡。導入前要實測不同影像數、context 與輸出長度的峰值 VRAM、TTFT、TPOT、工具正確率與熱功耗。

來源：
<https://blogs.nvidia.com/blog/nemotron-3-5-super-vl/>
<https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB>

本週工程結論

- 真正最接近產品部署證據的是 Seeing at the Edge，因為它量到整機能源與熱穩態。
- TSE 與 AMemOps 的研究價值高，但尚缺串流、遠場、跨麥克風、RAM、延遲及量化證據。
- 多模態訓練要防「視覺淹沒音訊」；多模態部署則要防「權重裝得下，但 KV cache、影像 token 與熱功耗撐不住」。

小型驗證實驗：Pi 5／Hailo 或任一 NPU 的 VLM 能耗拆解

必要條件：
- Raspberry Pi 5＋Hailo-10H／同級 NPU，或 Jetson Orin Nano。
- 可固定輸出長度的 VLM runtime。
- USB 功率計或板上電流／功率 telemetry。
- 10 張固定測試圖；不需要付費 API。

步驟：
1. 固定同一模型、影像與 prompt，輸出 16、32、64、128 tokens。
2. 各條件重複 5 次，記錄總能量、平均功率、TTFT、總延遲與峰值溫度。
3. 再以純文字輸入重做，估算影像帶來的固定能耗。
4. 連續執行 30 分鐘，記錄降頻、錯誤與後 10 分鐘吞吐。
5. 若可切 CPU／NPU backend，使用相同輸入比較；明確註記量化格式與 runtime 版本。

衡量指標：
- mJ／output token
- J／request
- TTFT、ms／output token
- 峰值 RAM／VRAM
- 峰值與穩態溫度
- 30 分鐘吞吐下降率
- 任務正確率或簡單人工 pass rate

判定建議：
不能只用最低 mJ/token 選平台。若裝置多為短回答，固定成本與 TTFT 更重要；若輸出較長，per-token energy 與熱穩態更重要。另需確認 NPU 是否真的執行主要 graph，而不是 CPU fallback。

## 2026-10-09｜Edge AI 多模態研究週報

### 本週最值得看

**最值得先讀**： Oído。不是因為它已經成功量產，而是作者把模型大小、PSRAM、Flash、WER、串流延遲、噪音弱點、QEMU／實板差異，以及雙核心 crash 全攤開；這正是嵌入式 AI 應有的證據格式。

**第二推薦**： GAANet。它用 3.3M 參數做到強音視覺分離，但 19.8G MACs 暴露了『參數少 ≠ 邊緣容易跑』；對你評估眼鏡上的相機＋收音融合尤其有價值。

**範圍說明**： 本週精選 5 項，其中 GAANet 為已接受論文；AuraSE、Full-duplex turn-taking 為預印本；Oído、Ito 為作者開源實作分析。所有嵌入式可行性均與作者實驗分開標示。

### 1. Oído：ESP32-S3 上的開放詞彙 ASR，值得看的是它把限制也公開了

**類型／日期**： 作者開源實作分析｜更新 2026/10/02

**問題與新意**： 在沒有 NPU 的 ESP32-S3（240 MHz 雙核心 Xtensa LX7、8 MB PSRAM、16 MB Flash）上做英／西語開放詞彙 ASR。前端是 log-mel，接 16 層、d=176 的 Conformer，CTC 使用 1,024 BPE token；作者另外實作 int8／int4 矩陣核心、查表 softmax、權重分塊與 VAD／AGC segmenter。

**作者證據**： int8 模型 14.0 MB、語言模型 1.3 MB，20 秒語音工作記憶體峰值 2.4 MB；int4 版本 8.3 MB。LibriSpeech utterance 模式 WER 為 clean 3.3%、other 7.2%；在 14 種 DEMAND、babble、混響條件的平均 WER 為 7.5%。串流 32-frame 模式則退化至 4.9%／11.0%、噪音平均 9.0%，句尾到最終文字約 1.1–1.4 秒。

**限制與可重現性**： 多數準確率來自與韌體相同 C／int8 算術的 host build；QEMU 隨機 27 段中有 22 段逐字相同。實板單核心已測得 RTF 1.97，亦即目前慢於即時；雙核心 SIMD 仍可能錯字或 crash。四人 babble 5 dB 與重混響是明確弱點，且 GPLv3／模型授權需審查。

**部署判斷**： 這是 MCU 級研究原型，不是可直接量產的即時 ASR。對 RT700 很有參考價值的是權重流量、segment hang time、串流 chunk 與 WER 的取捨；若移植到 HiFi DSP／NPU，第一個驗收目標應是 RTF&lt;0.8、句尾延遲 P95、babble WER 與換麥克風退化，而非只重現 LibriSpeech。

**來源**： 
**程式庫**： https://github.com/lokutor-ai/oido
**音訊與逐例結果**： https://lokutor-ai.github.io/oido/

### 2. Ito：ESP32-S3 串流 TTS，把「啟動時自測並降級」做成產品機制

**類型／日期**： 作者開源實作分析｜更新 2026/10/05

**問題與新意**： Ito 將 TTS 壓到 3.34M 參數、主權重 3.81 MB，使用前向 GRU 聲學前端與 ConvNeXt＋iSTFT vocoder，目標是在 ESP32-S3 上以 125 ms 首 chunk 開始播放。比模型本身更值得學的是 boot calibration：裝置開機實測不同 int8／int4／light 權重組合，依 RTF 自動選擇，過慢則設 degraded flag。

**作者證據**： QEMU 估算峰值為 5.3 MB／8 MB PSRAM、內部 SRAM 314 KB；中央估計 time-to-first-audio 171–180 ms、RTF 0.63–0.66。單一專家、每系統四句的盲測中，新舊 int8 與 int4 版本皆得 4.00／5；60 句自動檢查顯示輕量 vocoder與舊版 mel distance 差異很小。

**限制**： 截至更新日仍未在實板產生音訊；延遲與 RTF 是指令數加假設 PSRAM 頻寬的估算，悲觀 RTF 0.97–0.99 幾乎沒有餘裕。G2P 使用 host 端 espeak-ng，不是完整離線單晶片管線；盲測樣本極小，聲音模型亦有限制商用的授權。

**部署判斷**： 適合 MCU／DSP 的『設計方法』，不適合直接宣稱量產可行。你可把 boot calibration 概念移植到 RT700：開機量測 PSRAM／cache／算子時間，再選完整、量化或簡化模型；並把實際版本與降級原因寫進 log。

**來源**： 
**程式庫**： https://github.com/lokutor-ai/ito

### 3. GAANet：音訊與嘴型不必用同一時間尺度做融合

**類型／日期**： ICME 2026 已接受論文｜arXiv 2026/10/02

**問題與新意**： 音視覺語音分離常把 audio／video 對稱降採樣，忽略兩種模態最佳時間解析度不同。GAANet 改用 asymmetric multi-scale fusion，並把各模態壓成單一 global token，跨尺度引導模態內與模態間注意力。

**作者證據**： LRS2 SI-SNRi 16.5 dB、VoxCeleb2 14.0 dB；模型 3.3M 參數、19.8G MACs，作者稱達到 SOTA。程式碼、設定檔與預訓練權重已公開，可直接重跑。

**限制**： 19.8G MACs 雖然參數少，仍遠超一般 MCU／RT700 即時預算；論文未提供 RAM、端到端延遲、功耗、量化或任何 NPU 實測。資料集嘴型清晰度、影像遮擋、A/V 時鐘漂移與缺失模態也未由摘要數據證明已解決。

**部署判斷**： 較適合 Linux 邊緣裝置或有 NPU 的 i.MX／Jetson。若要落到眼鏡，先拆解 visual encoder、fusion block、separator 的 MAC／RAM，測 INT8 算子支援，再做 ±40／80／160 ms 錯位、遮嘴與關閉相機的降級曲線。

**來源**： 
**論文**： https://arxiv.org/abs/2610.02752
**官方程式碼**： https://github.com/redizzy/GAANet

### 4. AuraSE：生成式降噪要同時防文字與說話者幻覺

**類型／日期**： arXiv 預印本｜2026/10/05

**問題與新意**： 生成式 speech enhancement 可能讓聲音變乾淨，卻改掉詞句或 speaker identity。AuraSE 用雙流轉單流 MMDiT 保留 degraded audio 路徑並注入 transcript；再以 Inference Policy Optimization 將不同 guidance、temperature、step 數下的候選優劣蒸餾回固定 10-step ODE decoder。

**作者證據**： 在 VCTK＋WHAM!/DEMAND、-5 到 10 dB、含／不含混響的各 824 句上，AuraSE-IPO 的混響 WER 8.22%，優於 base 9.65%、FlowSE 10.20%；非混響 WER 6.98%。真實 DNS blind set 的 DNSMOS OVRL 3.365、盲聽 3.74±0.13，皆為表中最高。

**限制**： 架構含 hidden size 1024、27 個 Transformer blocks、Vocos vocoder及外部 ASR transcript；作者未報模型總大小、RAM、RTF、硬體或功耗，也未公開程式碼。它是非因果大型生成管線的研究證據，不可視為 DSP／NPU 已可部署。

**部署判斷**： 短期適合伺服器離線修復或高階 Linux／GPU 研究，不適合 RT700 前端 NR。真正可帶回嵌入式產品的是驗收觀念：除了 PESQ／DNSMOS，同時量 WER、speaker similarity、語意漂移；『聽起來更乾淨』不能成為唯一通過條件。

**來源**： 
**論文**： https://arxiv.org/abs/2610.06632

### 5. Full-duplex 對話研究：模型彼此有互動，不代表接話自然

**類型／日期**： arXiv 預印本、投稿 ICASSP 2027｜2026/10/06

**問題與新意**： 研究讓兩個 PersonaPlex-7B 在共享音訊時鐘自由對話，測閉環互動形成的 floor-transfer timing，而不是只用固定錄音評單一模型；並用重配對、靜音、延遲注入與真人錄音作控制。

**作者證據**： 747 次能量分段交接的中位空白為 480 ms（95% 區間 400–480 ms），文字與對齊文字分段為 560／400 ms；Switchboard 2,407 通電話、193,115 次交接為 137 ms。人類有 10% 交接落在對方結束前 120 ms，模型約 1%。延遲一路注入後，反應峰值近乎一對一平移，支持『聽到結束後再等待』而非預測 turn end。

**限制**： 只測一個 checkpoint；Switchboard 電話陌生人與模型共享情境不完全相同。程式碼和量測尚稱將發布，模型大小、GPU、功耗不是本文重點。

**部署判斷**： 語音產品要把延遲拆成 VAD hangover、ASR finalization、決策、TTS 首音與 turn policy 五段。適合 Linux／雲端 voice agent；MCU／DSP 可負責更快的 VAD與 voice activity projection，但若上層策略固定等 480 ms，再快的前端仍救不了互動感。

**來源**： 
**論文**： https://arxiv.org/abs/2610.08683

### 小型驗證實驗：串流 ASR 的「babble × chunk × 句尾延遲」三軸測試

**目標**： 不要先追求最低 WER，而是找出你的產品在多人噪音下能接受的 chunk 與 VAD hangover。

**必要條件**： 任何可輸出逐句文字與時間戳的 ASR（Oído host build、現有 PC ASR 或你的 NPU 模型皆可）、20 句乾淨語音、四人 babble、簡易計時工具；不需要付費服務。

**步驟**： 
1. 將 20 句分別混成 clean、10 dB、5 dB babble；若方便，再加一組房間混響。

2. 用兩種 chunk（例如 0.64 s、1.28 s）與兩種 VAD hangover（例如 300、800 ms）跑相同音檔。

3. 每組記錄 WER、句尾到 final text 的 P50／P95、RTF、峰值 RAM，以及空白段誤觸發率。

4. 通過建議：先以 RTF&lt;0.8 保留 20% 即時餘裕；再依產品風險設定 5 dB babble WER 與 P95 final latency。門檻應由你的使用場景決定，不照抄論文。

5. 若換麥克風，至少重跑 clean＋5 dB babble；跨麥退化超過原 WER 的 20% 時，標記為需重新校準／微調。

**本週結論**： 真正接近產品的研究，不只給模型分數，還會揭露資料流、記憶體、串流因果性、實板落差與失敗情境。Oído／Ito 雖未完成實板證明，反而因清楚標示『估算』而比許多只報參數量的 Edge AI 宣稱更可評估。

## 2026-10-02｜Edge AI 多模態研究週報

### 本週最值得看

1. Beyond Model Size／LiSenNet-NPU：不是只縮參數，而是把不支援的 GRU、LayerNorm、Mish、sub-pixel upsampling 改成 NPU 可執行的靜態 INT8 primitive，並在 STM32N6 實測完整串流圖。這篇對韌體工程最有參考價值，因為同時報告權重、state RAM、每幀延遲與 CPU fallback 風險。
2. QK-GCC：直接改寫雙麥克風 GCC 的核心頻譜匹配，在模擬混響與低 SNR 下優於 GCC-PHAT，而且已公開程式碼。它最貼近聲源定位／NIPD 問題，但目前尚未通過真實麥克風、陣列誤差與多人 babble 驗證。

本週共精選 6 篇。除非另註，皆為 2026/09/24–09/30 發布的預印本，尚未同儕審查；不能把桌機或估算結果直接視為嵌入式可行性。

### 一、Beyond Model Size：為 STM32N6 重設 LiSenNet

**狀態**： 預印本，2026/09/24。未見作者程式碼公開。

**問題與新意**： 
原始 LiSenNet 只有 36.8K 參數，仍無法直接部署，因為 frequency-axis BiGRU、multi-dimensional LayerNorm、PReLU／Mish 與 sub-pixel upsampling 會落到 Cortex-M55，或讓 compiler 卡在約 850 個 slicing op。作者用 depthwise-separable frequency mixer、可折疊 BatchNorm、ReLU6、transposed convolution 與帶 FIFO state 的 causal TCN 重構整張圖，而不只是做 PTQ。

**作者證據**： 
- VoiceBank-DEMAND、16 kHz，512-point window／256-sample hop，即每 16 ms 輸出一幀。
- STM32N6：Neural-ART 1 GHz、Cortex-M55 800 MHz；ST Edge AI Core 4.0.1；INT8 activation、per-channel INT8 weight。
- LiSenNet-NPU：46.2K params、45.0 KiB weights、154 KiB persistent state、1.66M MAC/frame、4.83 ms/frame、RTF 0.30、INT8 PESQ 3.01。
- 原始 INT8 LiSenNet PESQ 2.93；Conv-FSENet 為 1.45M params／4.40 ms／PESQ 2.91；NSNet2 為 2.78M params／22.94 ms／PESQ 2.83。
- 同一 C=20 模型若保留 FIFO history：0.92M MAC、2.59 ms；若每幀重算 receptive field：66.55M MAC、29.93 ms，已超過 16 ms deadline。

**限制／失敗情境**： 
只測單聲道 VoiceBank-DEMAND；沒有多人交談、遠場、AEC 或跨麥克風資料。154 KiB state 是權重的三倍多；深模型雖提升 PESQ，SI-SDR 仍略低於原始版本。測試延遲來自 target validation tool 的 10 次量測，未提供整機功耗。

**工程推論**： 
這篇適合 NPU／MCU+NPU，不適合只看「46K params」就推論 MCU 可跑。對 RT700 或其他 NPU，最值得複製的是算子白名單、activation range、state tensor 與 per-epoch profiler 的驗收流程；若 RAM 緊，GRU 版本的 17 KiB state／2.18 ms 可能比全卷積 154 KiB state 更實際，但要另測長時間量化漂移。

**原文**： 

[https://arxiv.org/abs/2609.29866](https://arxiv.org/abs/2609.29866)

[https://arxiv.org/html/2609.29866v1](https://arxiv.org/html/2609.29866v1)

**ST Edge AI Core 文件**： 

[https://stedgeai-dc.st.com/documentation](https://stedgeai-dc.st.com/documentation)

### 二、QK-GCC：把固定 GCC-PHAT 頻譜匹配改成可學習 Query–Key

**狀態**： 預印本，2026/09/29；投稿 ICASSP 2027。程式碼已公開。

**問題與新意**： 
傳統 GCC-PHAT 對每個頻率 bin 使用固定相位匹配與手工 weighting；QK-GCC 將雙聲道的 log magnitude、cos phase、sin phase 轉成 Query／Key，在鄰近頻率範圍內做局部匹配。Query／Key norm 近似「這個頻帶可信度」，角度相似度對應跨通道匹配，仍保留可解釋的 GCC 結構。

**作者證據**： 
- 16 kHz LibriSpeech；Pyroomacoustics 模擬雙麥，mic spacing 0.5 m；訓練／測試房間尺寸、位置不同。
- SNR 0–30 dB、T60 0.2–1.0 s；約 110K training pairs；2048-sample frame、4096 FFT。
- QK-GCC：322K params、208M FLOPs/frame pair；MAE 5.29 samples、Acc@10cm 66.69%。
- GCC-PHAT：MAE 8.00、Acc 48.57%；NGCC-PHAT：888K params、3682M FLOPs、MAE 6.06、Acc 61.62%。
- 未見過的 MUSAN noise／music，QK-GCC Acc@10cm 分別 65.46%／60.54%，仍高於 NGCC 的 59.74%／54.42%。
- learned reliability 與 inter-channel coherence 的 Pearson r=0.90。

**限制／失敗情境**： 
全部是模擬 RIR；只有兩支麥克風、固定 0.5 m spacing、單一 source、VAD 後 frame。論文自己把真實錄音與多麥陣列列為未來工作；未報 INT8、RAM、實機 latency 或 power。2048 samples 在 16 kHz 等於 128 ms 分析窗，若用於追蹤，時間平滑與動態反應仍要另外驗證。

**工程推論**： 
適合 Linux edge／DSP／中型 NPU 先做；322K params 本身不大，但 LayerNorm、局部 QK matching、FFT 與 208M FLOPs/frame 是否能映射，比權重大小更關鍵。對目前 babble 中誤追問題，最重要的不是先替換 GCC，而是測「只有 babble、沒有前景語音」的 false-track rate，以及不同麥克風間距／頻響下是否崩潰。

**原文**： 

[https://arxiv.org/abs/2609.38000](https://arxiv.org/abs/2609.38000)

[https://arxiv.org/html/2609.38000v1](https://arxiv.org/html/2609.38000v1)

**程式碼**： 

[https://github.com/zhangjinkai33-ui/QK-GCC](https://github.com/zhangjinkai33-ui/QK-GCC)

### 三、PG-SELD：訓練時加入自由場 teacher，部署時不增加成本

**狀態**： 預印本，2026/09/30。未見作者程式碼公開。

**問題與新意**： 
用相同事件的自由場版本當 room-independent teacher，將混響 student 的中間 representation 拉近 teacher；projection head 只在訓練使用，推論時移除。它針對「模型把房間特性當線索」而不是單純堆更多 RIR augmentation。

**作者證據**： 
- 4-channel FOA、24 kHz、最多 3 個同時聲源。
- FSD50K teacher 120 h；TAU-SRIR／FSD50K paired student 15 h；真實 STARSS23 fine-tune。
- 模擬集 CNN-Conformer：F20 55.6%→61.9%、定位誤差 13.7°→12.2°、SELD error 0.350→0.306。
- STARSS23 test：F20 45.4%→50.5%、定位誤差 17.5°→15.4°、SELD error 0.384→0.361。
- SELDNet 與 HTS-AT 多數改善；但 HTS-AT 的真實資料定位誤差反而 15.8°→17.0°，顯示不是所有 metric／backbone 同步受益。

**限制／失敗情境**： 
需要 matched free-field／reverberant pair 與額外 teacher 訓練；只測 FOA，不等同任意線性或眼鏡麥克風陣列。未報模型大小、RAM、延遲、功耗、量化或程式碼，也未專門分析 babble 與麥克風個體差。

**工程推論**： 
適合既有 SELD 模型的「訓練端升級」，因部署圖不變；部署層級取決於原 backbone，較可能是 NPU／Linux edge。若要套到實體陣列，需建立同一聲景的 anechoic／RIR pair，並把 mic geometry perturbation、gain／phase mismatch 一起放進 distillation 測試。

**原文**： 

[https://arxiv.org/abs/2609.39216](https://arxiv.org/abs/2609.39216)

[https://arxiv.org/html/2609.39216v1](https://arxiv.org/html/2609.39216v1)

### 四、I-Parakeet：Qualcomm NPU 上完整 integer-only Conformer ASR

**狀態**： 預印本／under review，2026/09/25。未見作者部署程式碼公開。

**問題與新意**： 
0.6B Parakeet-CTC 即使量化，也會因 relative-position attention、Swish 與 activation outlier 發生 CPU／FP fallback。作者做 integer relative attention、minimax Swish approximation、BatchNorm output INT16，以及只在 heavy-tailed pre-encoder 使用 p99.9 calibration。

**作者證據**： 
- Qualcomm NPU，完整 NPU 執行、無 CPU fallback；RTF 0.048，為 FP16 parakeet.cpp CPU baseline 的 7.5 倍速度，peak memory 低 60%。
- LibriSpeech test-other：on-device WER 4.97%；FP32 模擬 3.76%，I-Parakeet 模擬 5.32%。
- test-clean／test-other 模擬：FP32 1.87／3.76；naive INT8 3.01／6.38；I-Parakeet 2.61／5.32。
- stock FP16 與 stock INT8 path 都得到 100% WER；證明「compiler 接受模型」不代表數值正確。
- BatchNorm output 用 per-tensor INT8 時 WER 5.91；可部署的 per-tensor INT16 為 5.32。把 p99.9 clipping 套到所有層反而惡化到 8.03。

**限制／失敗情境**： 
0.6B 仍是手機級模型，不是 MCU／RT700 級；只報相對 memory，未報絕對 RAM、功耗、SoC 型號或長音訊 streaming cache。LibriSpeech 與 Common Voice 不涵蓋遠場多人會議。缺部署程式碼，重現性有限。

**工程推論**： 
適合手機／高階 Linux edge NPU。真正可移植的觀念是 layer-wise range inspection 與「混合位寬只放在出問題節點」，不能把單一 percentile 規則全網套用；驗收時要同時檢查 delegate coverage、WER 與是否出現 silent numerical failure。

**原文**： 

[https://arxiv.org/abs/2609.30846](https://arxiv.org/abs/2609.30846)

**參考原模型**： 

[https://huggingface.co/nvidia/parakeet-ctc-0.6b](https://huggingface.co/nvidia/parakeet-ctc-0.6b)

**CPU baseline**： 

[https://github.com/mudler/parakeet.cpp](https://github.com/mudler/parakeet.cpp)

### 五、Zephyr：SNN 語音降噪與 sparsity-aware FPGA 共設計

**狀態**： 預印本，2026/09/29。未見 Zephyr RTL／模型程式碼公開。

**問題與新意**： 
將 Spiking-FullSubNet 做 QAT、移除／折疊不友善 normalization、用 LUT 實作 sigmoid，並設計只抓取 active spike 對應權重的 PE array；目的不是只讓 SNN 稀疏，而是讓硬體真的跳過 zero op 與 DRAM read。

**作者證據**： 
- Intel N-DNS dataset；Zephyr 965K params、INT8，SI-SNR 14.54 dB、PESQ 3.00；原 Spiking-FullSubNet-XL 為 15.20 dB／3.03。
- 權重由 4 MB FP32 降至約 1 MB INT8。
- PYNQ-Z1（XC7Z020）、32 PEs、100 MHz：mean accelerator latency 5.382 ms、RTF 0.727；zero-valued op skip 87.85%、parameter traffic reduction 54.47%。
- 45 nm custom-silicon operation model估算為 52.9 nJ／32 ms frame，約比原方案低 28 倍。

**限制／失敗情境**： 
52.9 nJ 是計算模型，不是 PYNQ 實測板級能耗；作者明確指出未完整涵蓋 memory access、LUT、requantization 等成本。RTF 0.727 雖可即時，但離 hearing-aid 低延遲／低功耗產品仍有整合距離；無 RTL／code 也限制重現。

**工程推論**： 
只在硬體能做 event-driven weight fetch／zero-skip 時，SNN 稀疏才會轉成能源收益；一般 NPU 若仍跑 dense GEMM，不會自動得到 28 倍。適合 FPGA／客製 ASIC 原型，不是把模型匯出 ONNX 後直接丟給通用 NPU。

**原文**： 

[https://arxiv.org/abs/2609.37711](https://arxiv.org/abs/2609.37711)

[https://arxiv.org/html/2609.37711v1](https://arxiv.org/html/2609.37711v1)

原 Spiking-FullSubNet 程式碼（不是 Zephyr RTL）：

[https://github.com/haoxiangsnr/spiking-fullsubnet](https://github.com/haoxiangsnr/spiking-fullsubnet)

### 六、AV-PVQE：20 ms、無 lookahead 的音視覺目標語者抽取

**狀態**： 預印本，2026/09/24。未見本研究程式碼公開。

**問題與新意**： 
原 Personalized VQE 音質好，但在兩人混音中有 46% 選錯人。AV-PVQE 把 AV-HuBERT mouth feature 接進 speaker-conditioning，與 enrollment voice cue 融合，再共同微調 reconstruction network；視覺只用目前與前 4 幀，沒有未來 audio／video。

**作者證據**： 
- 12.79M params，其中 0.40M 是新增；16 kHz audio、20 ms window／10 ms hop；88×88 grayscale mouth crop、25 fps。
- algorithmic + buffering delay 20 ms；chunked 與 full-waveform output 一致到 128 dB SI-SNR，未來影格改動不影響早期輸出。
- LRS3 target picked：PVQE 54.17%、AVASE 96.83%、AV-PVQE 98.38%；SI-SNRi 9.03 dB。
- AMI word accuracy：AVASE 50.14%→AV-PVQE 68.27%；MTM 49.56%→67.65%。
- 四人說話片段 target picked：AVASE 56.82%、AV-PVQE 75.00%。
- 395 位聽者、每 corpus 107 excerpts：相對 AVASE，AMI／MCoRec overall quality 分別 +0.57／+0.63 MOS，信賴區間排除零。

**限制／失敗情境**： 
20 ms 是演算法＋buffer delay，不含 camera capture、face／mouth crop、AV-HuBERT 與裝置 pipeline latency；作者也尚未測 device processing time。12.79M params 對 MCU 太大；視覺遮擋、掉幀、不同步與 enrollment 污染仍缺完整 degradation curve。四人情境雖較好，75% 選對仍不足以作安全決策。

**工程推論**： 
適合手機／Linux edge／較大 NPU，不適合 MCU。產品應另測 video blackout、±40/80/120 ms AV offset、口罩／側臉、低照度與 enrollment 換麥；缺失模態時必須定義 fail-soft 行為，不能把靜止嘴型直接當「目標一定沒說話」。

**原文**： 

[https://arxiv.org/abs/2609.30631](https://arxiv.org/abs/2609.30631)

可核對的 MCoRec／CHiME-9 資料：

[https://www.chimechallenge.org/challenges/chime9/task1/data](https://www.chimechallenge.org/challenges/chime9/task1/data)

本週工程結論

- 模型小不代表可部署：LiSenNet 的 36.8K 原版仍因算子與 graph topology 失敗。
- 有效 MAC 不等於實機省電：Zephyr 必須靠 zero-skip hardware；QK-GCC、PG-SELD 尚無實板證據。
- 串流成本常在 state：LiSenNet-NPU 的 state RAM 比 weights 大三倍；AV-PVQE 的 20 ms 也尚未包含影像前處理。
- 真實產品要測「退化路徑」：多人 babble、換麥、混響、影像不同步、遮擋、無目標語者，不能只看乾淨平均分數。

**建議的小型驗證**： 雙麥 NIPD／TDOA 的「模擬優勢能否過實錄」測試

**目標**： 
用 QK-GCC 對比現有 GCC-PHAT，先判斷它是否值得進一步做 INT8／DSP 移植；特別針對目前 babble 環境誤追。

**必要條件**： 
- 同步雙聲道 16 kHz WAV；可用現有 RT700 兩個 mic channel。
- 固定喇叭或真人，標記大致角度／距離。
- Python、QK-GCC repo；先離線跑，不改 firmware。

**最小資料**： 
1. 兩個房間；每房間 −45°／0°／+45°。

2. 目標語音距離 1 m 與 2–3 m。

3. clean、babble SNR 10 dB、babble SNR 0 dB。

4. 加一組「只有 babble、沒有目標」30 秒。

5. 若可行，再換一組不同 mic pair，測跨麥泛化。

**同一批 frame 比較**： 
- TDOA MAE（samples／μs）。
- 換算 Acc@10cm。
- 角度誤差中位數與 p90。
- babble-only false-track rate：每秒產生穩定錯誤方向的比例。
- 每 frame wall-clock latency、peak RAM、模型大小。
- 方向跳動率：相鄰 frame 估計差超過設定角度的次數／秒。

**放行門檻建議**： 
QK-GCC 必須在兩個房間與 0 dB babble 都降低 MAE／p90，且 babble-only false-track 不惡化；若只在論文模擬條件或固定 mic pair 改善，先不要投入 NPU 移植。若模型準確但 128 ms window 導致追蹤太慢，可再縮窗重訓並畫出「窗長－誤差－延遲」曲線。

——
**資料判讀說明**： 以上數值均來自作者論文；凡涉及 RT700、DSP／NPU 適配與產品放行條件，已標為工程推論。本週入選內容以技術證據為主，未用廠商行銷數字代替實測。

## 2026-09-25｜Edge AI 多模態研究週報

### 本週最值得看

- NAVIR：少見同時提供音視覺辨識準確度與 BrainChip Akida 板端能耗／吞吐量的研究。價值不只在模型，而在它揭露「模型能上 NPU」仍不等於整條產品管線都在 NPU 上。

- TinyCall：以因果卷積、解碼快取與較輕的量化器，把 2.3 kbps 神經語音編解碼器跑到 Raspberry Pi 3 即時；是本週最接近可實作串流音訊的工作，但作者提到 ESP32 並不代表已在 ESP32 證實。

**整體判讀**： 最近 7 天未找到同等品質、同時具新穎性與板端實測的麥克風陣列、波束成形或聲源定位論文，因此不以較弱材料湊數。本期五篇中，NAVIR 與 TinyCall 有邊緣硬體證據；其餘三篇的價值主要是測試方法、失敗情境或產品架構啟示。

### 1. NAVIR：在神經形態晶片上跑完整音視覺語音辨識

**狀態**： arXiv 預印本，2026-09-21；尚未見同儕審查資訊。

**問題與新意**： 一般 AVSR 常用 3D convolution、RNN 或 attention，難映射到只支援序列式 2D convolution 的 Akida。NAVIR 把空間與時間編碼拆成 per-frame 視覺、時間視覺、頻譜音訊與輕量融合頭，配合 CTC、受限 beam search 與量化感知訓練。

**作者證據**： 在 GRID 噪音條件下，量化音視覺模型的 unseen-speaker WER 為 14.0%，音訊單模態為 22.5%；overlapped-speaker split 為 3.3% 對 11.8%。內部工業指令資料達 98.6% command accuracy、1.5% WER。BrainChip AKD1000 實測 14.5 inference/s；唇讀模型每次推論能耗約為 Raspberry Pi CPU 的 1/5、筆電 GPU 的 1/100 以下。作者的 operation-count 分析在平均 firing rate 27.6% 下估計 SNN 對等 ANN 約有 13 倍能耗優勢。

**限制／可重現性**： 目前未見官方程式碼。臉部 landmark 仍由 Raspberry Pi CPU 上的 MediaPipe Face Mesh 執行，因此不是完整單晶片方案；音視覺 checkpoint 映射到更多 neural processors，吞吐也明顯受影響。GRID 語法受限，內部指令集只有兩名說話者，跨說話者與跨場域證據仍弱。

**嵌入式價值（工程推論）**： 適合「Linux companion + 神經形態/NPU」層級，不適合直接視為 MCU 方案。產品評估必須把 face detection／landmark、同步、影像搬移、beam search 一起計時與量功耗；還要測嘴部遮擋、音畫偏移與相機關閉時的降級。模型本體能映射不代表端到端 SLA 已成立。

**原文**： https://arxiv.org/abs/2609.24391

### 2. TinyCall：2.3 kbps 串流神經語音壓縮

**狀態**： arXiv 預印本，2026-09-21；未見官方程式庫。

**問題與新意**： 將離線 neural codec 改造成真正串流：16 kHz、每幀 320 samples（20 ms），以因果單側卷積、1 幀 pseudo-lookahead、5 幀 decoder cache，並用 Residual Finite Scalar Quantization（RFSQ）取代計算昂貴的 RVQ。每幀 46 bits，即 2.3 kbps。

**作者證據**： encoder 195k、decoder 577k，合計 773,824 parameters。Raspberry Pi 3 B+ 透過 ExecuTorch 的測試均達 RTF &lt; 1；傳統 RVQ baseline 為 RTF 3.09、61.66 ms/frame，其中 bottleneck 48.50 ms，超過 20 ms frame budget。串流版 PESQ 1.2994、STOI 0.8013；離線版為 1.3197／0.8105。訓練用 English Common Voice，評估用 LibriSpeech 與 EmoVoice-DB。

**限制／可重現性**： 論文宣稱面向 ESP32-class，但實測即時性只到 Pi 3 B+，未報 ESP32 的 cycle、SRAM、flash、功耗與量化精度。與 Encodec、DAC、HILCodec 的取樣率也不完全一致，不能只看 PESQ 橫向下結論。未見可直接重現的官方程式碼。

**嵌入式價值（工程推論）**： 目前證據支持 Linux edge；DSP／NPU 有潛力，但須確認 causal Conv1D、cache、RFSQ 與 ExecuTorch backend 的算子支援。若權重為 FP32，僅權重約 3.1 MB，已超過許多 1–1.5 MB flash MCU；因此 MCU 可行性要等 INT8／INT16、activation RAM 與實板 profiling，不能由 parameter count 推定。

**原文**： https://arxiv.org/abs/2609.25379

**HTML 全文**： https://arxiv.org/html/2609.25379v1

### 3. 多人真實對話語音抽取：沉默比例與 enrollment mismatch 才是產品痛點

**狀態**： IWAENC 2026 接受論文（已審查 workshop），arXiv 發布 2026-09-22；作者有公開程式碼。

**問題與新意**： 模擬資料常讓目標說話者持續發聲，enrollment 也與目標語音高度相似；真實會議卻大量沉默，且 enrollment 可能是朗讀、目標是自然對話。作者在部分 batch 使用 VAD-masked spectral loss，降低沉默區段主導訓練的問題。

**作者證據**： ECHI 真實會話測試含 6,525 個 speech segments。採預訓練 speaker encoder、80% VAD mask 的 multi-speaker extraction，fwSegSNR 由無 mask 的 4.35 提升至 5.12，STOI 由 0.54 提升至 0.60；PESQ 1.15→1.19。enhancer 為 3.8M trainable parameters；joint speaker encoder 4.3M，而凍結的 RawNet3 speaker model 為 28.5M。H100 上處理 4.8 小時音訊約需 45 分鐘，但這只是資料中心 GPU 證據。

**限制／可重現性**： 未報 MCU／DSP／NPU latency、RAM 或功耗；模型包含 STFT、TF-GridNet、FiLM 與 recurrent components，雖時間方向採 causal 設計，仍不能由 H100 的約 6.4× real-time 推論到嵌入式。公開程式碼提高可重現性，但資料取得與 GPU 訓練成本仍高。

**嵌入式價值（工程推論）**： 較合理的分工是 DSP 做 VAD／STFT，NPU 或 Linux edge 做 enhancer；28.5M speaker encoder 可在 enrollment 階段離線執行並快取 embedding。產品測試應刻意加入「目標者長時間不說話、旁人持續說話、朗讀 enrollment 對自然交談」三種情境，否則離線平均指標很容易掩蓋漏音與誤抽取。

**原文**： https://arxiv.org/abs/2609.25948

**程式碼**： https://github.com/MxRobsta/ECHI-SpeechEnhancement

### 4. ROAM-ASD：輸入缺失時仍可找出畫面中誰在說話

**狀態**： arXiv 預印本，v1 於 2026-09-22，v2 於 2026-09-24；投稿 ICASSP 2027，尚未接受。

**問題與新意**： 以 unified self-attention 同時融合 audio、full-face、fine-grained mouth 與 modality-agnostic query tokens，並以 modality dropout 訓練，處理臉部／嘴部／聲音其中一支缺失的情況。

**作者證據**： 五個 ASD benchmark 的 mAP：WASD 98.8、UniTalk 87.9、AVA 96.5、ASW 99.3、Talkies 98.2；相對各自既有最佳結果分別提升 5.1、4.7、0.9、1.0、2.1 個百分點。作者亦報告 cross-dataset zero-shot 與缺失觀測改善。

**限制／可重現性**： 未報模型大小、MACs、RAM、latency、功耗或測試硬體，亦未見官方程式庫；因此這是辨識效果證據，不是 edge deployment 證據。mAP 也不直接回答音畫不同步、face detector 漏檢、遮擋與多人交疊語音時的即時穩定度。

**嵌入式價值（工程推論）**： 最實用角色不是取代 ASR，而是作為 camera speaker tracking、beam steering 或 ASR gating 的上游。現階段較適合 Linux GPU／NPU；DSP 可留音訊前端，臉／嘴 encoder 與 attention 放 NPU。導入前必測 ±40/80/160/320 ms A/V offset、遮口罩、離框與 audio-only fallback。

**原文**： https://arxiv.org/abs/2609.26648

### 5. Qwen2-Audio 量化個案：文字分數正常，不代表波形資訊還在

**狀態**： arXiv 預印本，2026-09-20；有官方實驗程式庫。

**問題與新意**： 許多音訊模型量化只看 WER、BLEU 或文字任務，卻可能破壞說話者、情緒、韻律等 waveform-dependent cues。此工作把文字輸出、波形依賴 endpoint 與真正 packed implementation 分開驗證。

**作者證據**： 固定 Qwen2-Audio-7B-Instruct revision。選定的 6-bit allocation 在 FLEURS 英德翻譯 chrF 比 FP16 frozen replay 高 2.36（95% bootstrap CI 1.04–3.62），但 speaker-disjoint RAVDESS 情緒辨識下降 3.91 個百分點。約 4.08-bit 的 matched-budget allocations 在情緒準確率上都約損失 10 個百分點。這說明文字任務的提升不能證明聲學資訊被保留。

**限制／可重現性**： 這是單一 7B 模型案例，不能推論所有低位元量化都失敗；其 dequantized 模擬仍保留 FP16 peak memory，也不代表實際部署省 RAM。作者明確要求 packed implementation 另報 on-disk size、peak memory、throughput 與 backend。程式碼公開，重現性優於本期多數預印本。

**嵌入式價值（工程推論）**： Qwen2-Audio-7B 本身不是 MCU／DSP 模型，但測試方法可直接移植到小型 KWS、speaker ID、VAD 或音訊分類器：量化驗收不能只有 accuracy／WER，還要加入 speaker-disjoint、噪音、情緒或遠場 endpoint，並以實際 packed binary 測量。

**原文**： https://arxiv.org/abs/2609.26823

**程式碼**： https://github.com/MENGZHEGENG/speechllm-quantization

### 本週可做的小型驗證：INT8 是否悄悄吃掉波形資訊

**必要條件**： 一個現有 audio classifier／speaker model／小型 ASR 的 FP32 與 INT8 版本；同一塊目標板或 Linux edge；能量 peak RSS、模型檔案大小與 latency 的基本工具。

- 錄 20 組「相同文字、不同說話者」短句；每組保留 clean 與加入 0–5 dB babble noise 兩版，共 80 clips。

- FP32、INT8 各跑一次，記錄 WER 或分類準確率；若有 speaker embedding，再記錄同人／異人 cosine score。

- 同時量 cold-start latency、穩態 P50/P95 latency、RTF、peak RSS 與實際 packed model size。

- 先用工程門檻檢查：WER 增幅 ≤2 個百分點、speaker cosine 平均變化 ≤0.05、RTF &lt;0.5、peak RSS 至少下降 25%。這些是起始 gate，不是論文公認標準，應依產品調整。

**判讀**： 若 INT8 的 WER 幾乎不變但 speaker／情緒端點明顯下降，就重現了第 5 篇的核心風險：token-level 指標不足以驗收多模態或語音產品。若模型檔變小但 peak RSS 不降，通常要檢查 runtime 是否把權重或 activation 回升到 FP16／FP32。

**資料範圍**： 2026-09-19 至 2026-09-25。數值均取自作者論文／摘要；標示「工程推論」者不是作者實測。查核日期：2026-09-25。
