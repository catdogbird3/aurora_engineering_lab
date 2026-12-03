# 音訊系統中的「訊號鏈」（Signal Chain）

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`7x2cR5PLSN2uW1nmT2Ignw`）。
:::

在音訊系統中，我們通常將其視為一條「訊號鏈」（Signal Chain）：從物理聲音轉為電氣訊號，再轉為數位位元，最後經過處理、傳輸與還原。

以下針對各類別進行深度解析：

---

## 一、 硬體實體層介面 (Physical Interface)
這部分定義了數據在晶片引腳（Pin）上是如何跳動的。

### 1. I2S (Inter-IC Sound)
這是音訊界最經典的「三線制」協議（雖然通常有四根線）。
* **信號組成：**
    * **BCLK (Bit Clock):** 每一位數據對應一個時鐘脈衝。
    * **WS (Word Select / LRCLK):** 決定數據屬於左聲道還是右聲道。
    * **SD (Serial Data):** 數據線，分為 SDIN 和 SDOUT。
    * **MCLK (Master Clock):** 選配，通常是 $256 \times f_s$ 或 $384 \times f_s$，用於同步過取樣（Oversampling）電路。
* **對齊模式：**
    * **Standard I2S:** 數據在 WS 變化後的第二個 BCLK 下降沿開始。
    * **Left-Justified (左對齊):** 數據與 WS 變化同步開始。
    * **Right-Justified (右對齊):** 數據的最後一位與 WS 的結尾對齊（常規用於老式 DAC）。



### 2. PDM (Pulse Density Modulation)
常見於數位 MEMS 麥克風。它傳輸的不是 16-bit 的數值，而是 1-bit 的數據流。
* **原理：** 透過高頻取樣（通常為 MHz 等級），用脈衝的「密度」來代表振幅。
* **優點：** 只有兩根線（CLK/DATA），且兩個麥克風可以共用一條 Data 線（分別在時鐘的高低電位採樣）。
* **轉化：** MCU 接收到 PDM 後，必須經過一個 **CIC 濾波器** 進行「抽樣」（Decimation）轉化回 PCM 格式，才能被處理。



### 3. TDM (Time Division Multiplexing)
當系統需要處理超過 2 個聲道（如 8 顆麥克風陣列）時，I2S 就顯得太佔引腳。
* **原理：** 在一個 WS 週期（Frame）內，將時間切成多個 Slots。
* **特性：** 同步信號不再是 50% 佔空比的方波，而是一個短脈衝（Pulse Mode）。

### 4. SoundWire:
這是 MIPI 聯盟推出的高級協議，支援「多點掛載」。
關注點： 它能同時傳輸數據與控制指令（不像 I2S 還要搭配 $I^2C$ 來設定暫存器），且具備極佳的省電特性，適合穿戴式設備。

---

## 二、 數據編碼格式 (Data Formats)
這是軟體層面看到的數據長相。

### 1. PCM (Pulse Code Modulation)
這是所有數位音訊的核心。透過「採樣」與「量化」將連續波形轉為離散數值。
* **重要指標：**
    * **信噪比 (SNR)：** 理論最大值由位深 $n$ 決定：
      $$\text{SNR} \approx 6.02 \times n + 1.76 \text{ dB}$$
    * **位元率 (Bitrate)：**
      $$\text{Bitrate} = \text{Sampling Rate} \times \text{Bit Depth} \times \text{Channels}$$
* **變體：** **A-law / $\mu$-law**。這是一種非線性量化，常用於早期的數位電話系統，用 8-bit 的空間達到接近 12-bit 的動態範圍。
### 2. LPCM (Linear PCM): 

這是一種數值與振幅呈線性比例的 PCM。

* **關注點：**
在進行數位訊號處理（DSP）如增益調整或濾波時，必須使用 LPCM。如果是壓縮過的格式，必須先解壓回 LPCM 才能運算。

---
## 三、傳輸格式 (Transmission Codecs)

這層級解決的是「頻寬有限時，如何壓縮數據」（主要用於藍牙）。

| 技術| 描述與關注點| 
| -------- | -------- |
| SBC| 藍牙標準協議，音質一般，壓縮演算法簡單，計算負載最低。| 
| AAC| 蘋果生態系標準，使用心理聲學模型，音質優於 SBC，但延遲較大且計算較複雜。|
| LC3| 藍牙 LE Audio 的新標準。在極低頻寬（如 32kbps）下仍能保持高品質，且延遲極低，是未來主流。| 
| LDAC| 高解析傳輸（最高 990kbps），能傳輸 24−bit/96kHz 音訊，但頻寬穩定性要求極高。| 

## 四、 音訊傳輸架構分類
根據設備與通訊距離，我們可以將其分類如下：

### 1. 消費級數位傳輸 (Inter-Connect)
| 協議 | 物理載體 | 描述 |
| :--- | :--- | :--- |
| **S/PDIF** | 同軸/光纖 | 單向傳輸，消費級音響標準。 |
| **USB UAC** | USB Cable | **UAC 1.0** 相容性好但頻寬低；**UAC 2.0** 支援高取樣率 (192kHz+)。 |
| **HDMI eARC** | HDMI 線 | 高頻寬，支援無損多聲道如 Dolby TrueHD。 |

### 2. 專業/工業通訊 (Professional / Network)
* **Dante / AES67:** 透過乙太網路（Ethernet）傳輸數百個聲道的低延遲方案，常見於大型演唱會。
* **SoundWire:** MIPI 聯盟推出的新介面，支援低功耗、多點掛載（Multi-drop），是下一代耳機與手機內部的標準。

---

## 五、 韌體開發者的核心概念
在實作音訊系統時，你必須掌握以下三個機制：

1.  **DMA (Direct Memory Access):**
    音訊數據量極大且對實時性要求高，CPU 絕不能參與數據搬運。必須設置 **Ping-Pong Buffer**（雙緩衝），當 DMA 正在填入 Buffer A 時，CPU 處理 Buffer B 的數據。
2.  **Clock Drift (時鐘漂移):**
    在無線音訊中，發送端與接收端的時鐘頻率（例如 48000.1Hz 與 47999.9Hz）會微小不匹配，時間長了會導致爆音（Pop）或斷音。這時需要 **SRC (Sample Rate Conversion)** 或調整硬體 PLL 來同步。
3.  **Latency (延遲):**
    * **演算法延遲:** 如濾波器（FIR/IIR）的群延遲。
    * **系統延遲:** Buffer Size 設定得越大，系統越穩定，但延遲越高。對於通話系統，總延遲通常需控制在 **200ms** 以內，否則會有明顯的回音感。



---

### 快速總結表

| 類別 | 代表技術 | 關注點 |
| :--- | :--- | :--- |
| **晶片通訊** | I2S, PDM, TDM, SoundWire | 引腳接線、時鐘相位、驅動配置 |
| **原始格式** | PCM, LPCM | 採樣率、位深、動態範圍 |
| **傳輸格式** | SBC, AAC, LC3, LDAC | 壓縮比、延遲、計算複雜度 |
| **系統層** | DMA, Interrupt, Buffer | 記憶體管理、實時性、省電 |
