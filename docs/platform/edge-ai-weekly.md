# Edge AI 研究週報

> 以下歷史週報按原刊日期保存，非今日重新查證結果。僅收錄可取得的原文，缺期不補造。

<DigestCalendar title="Edge AI 研究週報日曆" kind="weekly" />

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
