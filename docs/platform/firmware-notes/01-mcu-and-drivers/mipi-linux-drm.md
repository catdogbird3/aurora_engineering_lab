這是一份**MIPI 技術與 Linux 顯示時序完整技術指南**。

整篇教學依據工程師學習的認知邏輯重構：**「協議根基 $\to$ 物理通道架構（2/4-Lane） $\to$ 顯示時序物理學 $\to$ Linux 驅動實戰拆解 $\to$ 頻寬公式換算 $\to$ 軟硬體落地配置」**。

---

# 嵌入式與驅動開發：MIPI 技術與 Linux DRM 顯示時序全指南

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`i1kOcUFPQhiiCuBGh8_Dyg`）。
:::

---

## 模組一：從零認識 MIPI 協議族

### 1. 什麼是 MIPI？（解決了傳統平行的什麼痛點？）
**MIPI（Mobile Industry Processor Interface）** 是由 ARM、Nokia、ST、TI 等公司於 2003 年發起的聯盟制定的一系列行動裝置內部通訊規範。

在傳統架構中，CPU 與螢幕或相機連接多採用**平行匯流排（Parallel RGB / CMOS Sensor Interface）**，動輒需要 20~30 根引腳，這會帶來三個致命痛點：
1. **體積與引腳過多**：電路板佈線極為擁擠，連接器體積龐大。
2. **EMI（電磁干擾）嚴重**：幾十條高頻平行走線互相串擾，還會干擾 Wi-Fi、藍牙與天線。
3. **功耗大、速度受限**：電平擺幅大（通常為 1.8V 或 3.3V），時脈難以拉高。

**MIPI 的核心解法**：採用**低電壓差分信號（LVDS 概念）**的高速串列傳輸，只需要 4~10 根腳，速度卻能從數百 Mbps 跨越至數 Gbps，且具備超低功耗與抗干擾特性。

---

### 2. MIPI 最常見的兩大協議
| 協議名稱 | 全名 | 應用場景 | 角色定義 |
| :--- | :--- | :--- | :--- |
| **MIPI CSI-2** | Camera Serial Interface | 影像感測器（相機、CMOS）輸入到處理器 | Camera (發送端) $\to$ Host (接收端) |
| **MIPI DSI / DSI-2** | Display Serial Interface | 處理器輸出影像至螢幕面板、微型投影光機 | Host (發送端) $\to$ Panel/光機 (接收端) |

---

### 3. MIPI 物理層（D-PHY）與雙模切換機制
目前最普遍的實體層規範是 **D-PHY**（D 代表羅馬數字 500，最初目標 500 Mbps/lane，現可達 2.5 Gbps/lane 以上）。

D-PHY 採用**雙模式切換機制**，完美兼顧高速傳輸與待機省電：
1. **HS Mode（High Speed，高速模式）**：
   - 差分電平僅約 $200\,\text{mV}$（超低擺幅，省電且防干擾）。
   - 用於傳輸高頻寬影像數據（如每秒 60 幀的連續 RGB 像素）。
2. **LP Mode（Low Power，低功耗模式）**：
   - 單端 $1.2\,\text{V}$ CMOS 信號，頻率通常 $< 10\,\text{MHz}$。
   - 用於初始化配置命令、待機省電，以及螢幕反向回傳狀態（Bus Turnaround, BTA）。

---

### 4. DSI 的兩種顯示傳輸模式
- **Command Mode（命令模式）**：
  螢幕面板自帶顯存（Frame Buffer / GRAM）。主控 CPU 僅在畫面有更新時才透過封包傳入像素，其餘時間面板由內部晶片自行循環刷新，極度省電（常見於智慧手錶、靜態待機裝置）。
- **Video Mode（視頻模式）**：
  螢幕或投影光機**內部沒有顯存**。主控端必須像傳統電視訊號一樣，**源源不絕地以固定幀率（如 60Hz）將同步信號和像素數據打出去**。投影機光機模組、大部分平板/筆電螢幕皆使用此模式。

---

## 模組二：兩路（2-Lane）與四路（4-Lane）的本質差異

在 DSI 與 CSI-2 中常聽到的「兩路」與「四路」，指的是**高速差分資料通道（Data Lane）的數量**。

### 1. 硬體結構與引腳對比
不論是 2-lane 還是 4-lane，**時脈通道（Clock Lane）永遠只有 1 組**，增加的只有資料通道：

| 規格 | 差分對組成 | 訊號線數（不含 GND） | 常見排線封裝 |
| :--- | :--- | :--- | :--- |
| **2-Lane（兩路）** | 1 組 Clock + 2 組 Data (D0, D1) | **6 條訊號線**（CLK±, D0±, D1±） | 傳統樹莓派 3/4 的 15-pin DSI |
| **4-Lane（四路）** | 1 組 Clock + 4 組 Data (D0~D3) | **10 條訊號線**（CLK±, D0±, D1±, D2±, D3±） | 樹莓派 5、手機/高階平板 22~30 pin |

> 💡 **接地設計（GND）**：在實際 FPC 排線或 PCB 上，每對差分線之間通常需夾一根 GND（GND-D0-GND-D1-GND-CLK-GND...）以防止串擾。因此 2-lane 通常佔用 15-pin，4-lane 則需 22-pin 以上。

---

### 2. 核心傳輸機制：資料如何被切分？（Byte Striping 字節交織）
影像數據在主控端是一條連續的位元組串流（Byte Stream），當它分配到多個通道時，DSI 控制器會執行**字節條帶化（Byte Striping）**：

#### 2-Lane 傳輸流程：
資料交替送進 Lane 0 與 Lane 1，兩通道**同時並行傳送**（每個週期傳送 2 Bytes / 16 bits）：
```
連續串流:    [B0] [B1] [B2] [B3] [B4] [B5] [B6] [B7] ...
              ↓    ↓    ↓    ↓    ↓    ↓    ↓    ↓
Lane 0 (D0): [B0]      [B2]      [B4]      [B6]      (偶數位元組)
Lane 1 (D1):      [B1]      [B3]      [B5]      [B7] (奇數位元組)
```

#### 4-Lane 傳輸流程：
資料依序打到 4 條 Lane 上，四通道**同時並行傳送**（每個週期傳送 4 Bytes / 32 bits）：
```
連續串流:    [B0] [B1] [B2] [B3] [B4] [B5] [B6] [B7] ...
              ↓    ↓    ↓    ↓    ↓    ↓    ↓    ↓
Lane 0 (D0): [B0]                [B4]
Lane 1 (D1):      [B1]                [B5]
Lane 2 (D2):           [B2]                [B6]
Lane 3 (D3):                [B3]                [B7]
```
- **結論**：傳輸相同大小的畫面，**4-Lane 只需要 2-Lane 一半的傳輸時間**；或者在**時脈頻率減半**的情況下，達到完全相同的頻寬。

---

### 3. 硬體佈線與訊號完整性（SI）的權衡

```mermaid
graph TD
    subgraph 2-Lane 權衡
        A1[引腳少 / 走線面積小] --> A2[單線頻率需求高]
        A2 --> A3[EMI 輻射較大 / 容易受高頻衰減]
    end
    
    subgraph 4-Lane 權衡
        B1[引腳多 / 蛇行等長面積大] --> B2[單線頻率降低一半]
        B2 --> B3[訊號完整性好 / 眼圖開度大 / 裕度高]
    end
```

1. **等長控制（Length Matching）**：
   - **對內等長（Intra-pair Skew）**：差分對 P/N 走線長度差必須 $< 0.15\,\text{mm}$（約 $5\,\text{mil}$）。
   - **對間等長（Inter-pair Skew）**：各 Data Lane 與 Clock Lane 間的長度差必須 $< 0.5\,\text{mm}$（約 $20\,\text{mil}$）。
   - **2-lane** 僅需匹配 3 組差分線，小型板卡極易實現；**4-lane** 需同時匹配 5 組差分線，對 PCB 佈線空間要求較高。
2. **眼圖與 EMI**：
   - 2-Lane 傳輸高解析度時頻率高、邊沿陡峭，容易對 RF/Wi-Fi 天線造成干擾。
   - 4-Lane 透過加寬並行度換取時脈降低，信號眼圖開度更加充裕、衰減更小。

---

## 模組三：螢幕時序的物理根基（為什麼需要這些參數？）

在進入程式碼前，必須先了解為什麼顯示器都需要「前肩」、「後肩」與「同步脈衝」。

```c
static const struct drm_display_mode default_mode = {
	.clock = 40000,
	.hdisplay    = 800,
	.hsync_start = 800 + 40,              /* + front porch */
	.hsync_end   = 800 + 40 + 128,         /* + sync width  */
	.htotal      = 800 + 40 + 128 + 88,   /* + back porch  = 1056 */
	.vdisplay    = 600,
	.vsync_start = 600 + 1,                 /* + front porch */
	.vsync_end   = 600 + 1 + 4,             /* + sync width  */
	.vtotal      = 600 + 1 + 4 + 23,        /* + back porch  = 628 */
	.flags = 0,
};
```

### 1. 物理淵源：CRT 電子槍回掃
最早期的 CRT 螢幕靠電子束偏轉掃描：
1. 電子槍從左到右掃出一行（**Active Area**，有效顯示區）。
2. 掃到最右側後，電子束必須關閉並「移回左側」準備下一行，這稱為**水平回掃（Horizontal Blanking）**。
3. 掃完一整面（如 600 行）後，電子束必須「從右下角移回左上角」，稱為**垂直回掃（Vertical Blanking）**。

偏轉線圈是電感元件，改變磁場需要時間，因此定義了三段間隔：
- **Front Porch（前肩）**：顯示完畢後，等待電平穩定的緩衝時間。
- **Sync Width（同步脈衝）**：發出一個硬體脈衝，強制計數器/電子束歸位。
- **Back Porch（後肩）**：同步結束後，等待信號完全穩定、準備進入下一行顯示前的定位時間。

### 2. 現代 LCD / 光機投影為什麼依然需要？
現代面板沒有電子束，但內部擁有：
- **水平移位暫存器（Shift Register）切換時間**。
- **Source / Gate Driver 的充電與放電時間**。
- **DMD / LCoS 微鏡陣列的翻轉與鎖存時間**。

若無 Blanking 間隔，硬體晶片無法完成換行或換幀的狀態重置，將造成邊緣錯位、撕裂或畫面抖動。

---

## 模組四：逐行拆解 Linux 核心 `struct drm_display_mode`

Linux DRM 框架使用絕對座標軸來描述螢幕時序。代碼中之所以寫成 `800 + 40` 而不是直接寫 `840`，是為了讓驅動工程師直觀看清每一個組成區間。

### 1. 水平時序（Horizontal Timing - 單位：像素時鐘週期）
$$\text{htotal} = \text{hdisplay} + \text{HFP} + \text{HSYNC} + \text{HBP}$$

```
|<--------------------------------- htotal (1056) --------------------------------->|
+---------------------------+------------+--------------------+---------------------+
|      hdisplay (800)       |  HFP (40)  |    HSYNC (128)     |      HBP (88)       |
|      有效顯示像素區       |  前肩緩衝  |    水平同步脈衝    |      後肩定位       |
+---------------------------+------------+--------------------+---------------------+
0                       hsync_start   hsync_end             htotal
                        (800+40=840)  (840+128=968)        (968+88=1056)
```

- `.hdisplay = 800`：水平有效像素數為 800 點。
- `.hsync_start = 800 + 40 (= 840)`：前肩長度 $\text{HFP} = 40$。顯示完第 800 點後，等待 40 個時鐘，拉起 HSYNC。
- `.hsync_end = 840 + 128 (= 968)`：同步寬度 $\text{HSYNC} = 128$。同步信號持續 128 個時鐘週期。
- `.htotal = 968 + 88 (= 1056)`：後肩長度 $\text{HBP} = 88$。一行總計耗時 1056 個時鐘週期。

---

### 2. 垂直時序（Vertical Timing - 單位：行 Lines）
$$\text{vtotal} = \text{vdisplay} + \text{VFP} + \text{VSYNC} + \text{VBP}$$

- `.vdisplay = 600`：垂直有效行數為 600 行（即 **$800 \times 600$** 解析度）。
- `.vsync_start = 600 + 1 (= 601)`：垂直前肩 $\text{VFP} = 1$ 行。
- `.vsync_end = 601 + 4 (= 605)`：垂直同步寬度 $\text{VSYNC} = 4$ 行。
- `.vtotal = 605 + 23 (= 628)`：垂直後肩 $\text{VBP} = 23$ 行。掃描完整一幀畫面需耗時 628 行。

---

### 3. 像素時鐘（Clock）與更新率（FPS）換算
- `.clock = 40000`：單位為 **kHz**，即 **$40,000\,\text{kHz} = 40\,\text{MHz}$**（每秒發出 40,000,000 個像素點）。

#### 更新率計算公式：
$$\text{FPS} = \frac{\text{Pixel Clock&#125;&#125;{\text{htotal} \times \text{vtotal&#125;&#125;$$

代入數值：
$$\text{FPS} = \frac{40,000,000}{1056 \times 628} = \frac{40,000,000}{663,168} \approx \mathbf{60.32\,\text{Hz&#125;&#125;$$

> 💡 這組參數精準定義了標準的 **$800 \times 600$ @ $60\,\text{Hz}$** 顯示規格！

- `.flags = 0`：採用逐行掃描（Progressive），同步信號為標準負極性。

---

### 4. 參數速記一覽表
| 欄位 / 計算式 | 數值 | 物理意義 |
| :--- | :--- | :--- |
| `.clock` | `40000` kHz | 像素引擎工作時鐘 $40\,\text{MHz}$ |
| `.hdisplay` | `800` | 水平解析度（800 像素） |
| `hsync_start - hdisplay` | `40` | 水平前肩（HFP），行結束緩衝 |
| `hsync_end - hsync_start` | `128` | 水平同步脈衝（HSYNC），硬體換行信號 |
| `htotal - hsync_end` | `88` | 水平後肩（HBP），換行起始緩衝 |
| `.vdisplay` | `600` | 垂直解析度（600 行） |
| `vsync_start - vdisplay` | `1` | 垂直前肩（VFP），幀結束緩衝 |
| `vsync_end - vsync_start` | `4` | 垂直同步脈衝（VSYNC），硬體換幀（回到頂部）信號 |
| `vtotal - vsync_end` | `23` | 垂直後肩（VBP），換幀頂部緩衝 |
| **FPS 更新率** | $\approx 60.32\,\text{Hz}$ | $\frac{40,000,000}{1056 \times 628}$ |

---

## 模組五：從時序到封包 —— MIPI DSI 如何搬運畫面？

傳統螢幕擁有實體的 HSYNC/VSYNC/DE 腳位，但在只有幾對差分線的 MIPI DSI 中，這些時序信號被**封包化（Packetized）**：

```mermaid
sequenceDiagram
    participant Host as SOC (GPU / DSI TX)
    participant Panel as Panel / 光機 (DSI RX)

    Note over Host,Panel: 垂直同步開始 (New Frame)
    Host->>Panel: VSS 短封包 (Vertical Sync Start)
    Note over Host,Panel: VBP 階段 (發送 Blanking 封包或待機)
    
    loop 每一行 (共 600 行)
        Host->>Panel: HSS 短封包 (Horizontal Sync Start)
        Host->>Panel: HBP 空間填充封包
        Host->>Panel: RGB Payload (長封包：800個像素數據)
        Host->>Panel: HFP 空間填充封包
    end

    Note over Host,Panel: 垂直同步結束
    Host->>Panel: VSE 短封包 (Vertical Sync End)
```

- **VSS / VSE 短封包**：對應 `vsync_start` 與 `vsync_end`，界定整幀的開始與結束。
- **HSS / HSE 短封包**：對應 `hsync_start` 與 `hsync_end`，界定每一行的邊界。
- **RGB Long Packet**：在有效期間，傳送打包好的 RGB888（24-bit）像素數據。

---

## 模組六：頻寬與通道速率實戰換算

頻寬計算三步驟：
1. $\text{總視訊頻寬 (bps)} = \text{Pixel Clock} \times \text{每像素位元數 (bpp)}$
2. $\text{單通道速率 (bps/lane)} = \frac{\text{總視訊頻寬&#125;&#125;{\text{Lane 數量&#125;&#125;$
3. $\text{MIPI 差分時脈 (MHz)} = \frac{\text{單通道速率&#125;&#125;{2} \quad (\text{DDR 雙邊沿採樣})$

---

### 實戰比對 A：你的光機 $800 \times 600$ @ 60Hz（RGB888 = 24 bpp, Clock = 40 MHz）
- 總頻寬需求 $= 40\,\text{MHz} \times 24\,\text{bits} = 960\,\text{Mbps}$

| 通道配置 | 單通道傳輸速率 (Bitrate/lane) | MIPI 差分時脈 (Clock Frequency) | 評估建議 |
| :--- | :--- | :--- | :--- |
| **2-Lane** | **$480\,\text{Mbps}$** | **$240\,\text{MHz}$** | **最佳解**！走線極少，240MHz 時脈溫和，極易布線與過認證。 |
| **4-Lane** | **$240\,\text{Mbps}$** | **$120\,\text{MHz}$** | 頻率極低但多耗用 4 根線，適合已有 4-lane 硬體的向下相容。 |

---

### 實戰比對 B：標準 $1920 \times 1080$ (1080p) @ 60Hz（RGB888 = 24 bpp, Clock $\approx 148.5$ MHz）
- 總頻寬需求 $= 148.5\,\text{MHz} \times 24\,\text{bits} \approx 3.564\,\text{Gbps}$

| 通道配置 | 單通道傳輸速率 (Bitrate/lane) | MIPI 差分時脈 (Clock Frequency) | 評估建議 |
| :--- | :--- | :--- | :--- |
| **2-Lane** | $\mathbf{\approx 1.78\,\text{Gbps&#125;&#125;$ | $\mathbf{\approx 891\,\text{MHz&#125;&#125;$ | **極限邊緣**！逼近 D-PHY v1.1 上限，PCB 佈線極易產生反射與干擾。 |
| **4-Lane** | $\mathbf{\approx 891\,\text{Mbps&#125;&#125;$ | $\mathbf{\approx 445\,\text{MHz&#125;&#125;$ | **業界標準配置**！時脈在 500MHz 以內，訊號品質與穩定度極高。 |

---

## 模組七：驅動工程師實戰 —— Linux 程式碼與設備樹（DTS）配置

在 Linux 系統中，如何向系統宣告使用的是 2-lane 還是 4-lane？

### 1. Panel C 語言驅動設定（如 [panel-jdi-lt070me05000.c](file:///d:/Firmware/HD309/code/2-lane-MIPI/Rpi5/panel-jdi-lt070me05000.c#L224)）
在探測函數 `probe` 中宣告通道數量：
```c
static int jdi_panel_probe(struct mipi_dsi_device *dsi)
{
    ...
    dsi->lanes = 2;              /* 設定為 2-Lane 模式 (若為 4-Lane 則改為 4) */
    dsi->format = MIPI_DSI_FMT_RGB888; /* 24-bit 顏色格式 */
    dsi->mode_flags = MIPI_DSI_MODE_VIDEO | 
                      MIPI_DSI_MODE_VIDEO_BURST |
                      MIPI_DSI_MODE_LPM;
    ...
}
```

### 2. 設備樹（Device Tree Overlay / DTS）綁定
透過節點的 `data-lanes` 屬性定義硬體腳位映射：

```dts
/* 2-Lane DTS 配置 */
panel_in: endpoint {
    remote-endpoint = <&dsi_out>;
    data-lanes = <1 2>;        /* 啟用 Data Lane 1 與 2 */
};

/* 4-Lane DTS 配置 */
panel_in: endpoint {
    remote-endpoint = <&dsi_out>;
    data-lanes = <1 2 3 4>;    /* 全部 4 條 Data Lane 啟用 */
};
```
當驅動載入時，底層的 DSI Host 控制器（如樹莓派 5 上的 RP1 / BCM2712 MIPI 模組）會讀取 `dsi->lanes`，自動算出分頻比率並配置 PLL，驅動對應數量的差分通道。

---

## 總結選型指南

| 比較維度 | 2-Lane（兩路） | 4-Lane（四路） |
| :--- | :--- | :--- |
| **實體訊號線數** | 6 條（1 組 Clk + 2 組 Data） | 10 條（1 組 Clk + 4 組 Data） |
| **FPC 接頭封裝** | 15-pin 緊湊型 | 22-pin ~ 30-pin 較寬型 |
| **PCB 繞線難度** | **低**（只需配長 3 組差分線） | **高**（需配長 5 組差分線，佔板面積大） |
| **最高適用解析度** | **480p, 720p, 800x600**, 1080p@30Hz | **1080p@60Hz, 2K (1440p), 4K@30Hz** |
| **同頻寬下的時脈** | 需跑更高頻率（EMI 較敏感） | 頻率減半（信號品質好、抗干擾強） |
