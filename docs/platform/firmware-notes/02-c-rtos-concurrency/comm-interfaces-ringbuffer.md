# 嵌入式通訊協議完整入門指南

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄，並整合 [Ring-Buffer-Teaching](https://github.com/catdogbird3/Ring-Buffer-Teaching) 互動教學實驗室（原文 ID：`5j7JFP3tRXWwe8Zy2pP_oQ`）。
:::

<div style="margin: 16px 0; border-radius: 16px; overflow: hidden; border: 1.5px solid var(--aurora-card-border); background: var(--aurora-card-bg);">
  <iframe
    src="https://catdogbird3.github.io/Ring-Buffer-Teaching/"
    title="Ring Buffer Teaching Interactive Lab"
    style="width: 100%; height: 760px; border: 0; display: block;"
    loading="lazy"
  ></iframe>
</div>

> 若內嵌畫面無法顯示，請直接開啟互動教學：[Ring Buffer Teaching](https://catdogbird3.github.io/Ring-Buffer-Teaching/) · [GitHub 原始碼](https://github.com/catdogbird3/Ring-Buffer-Teaching)

（含封包格式、常見問題與實務解法）

本篇從嵌入式資料流的整體架構開始，完整說明
**Ring Buffer、UART、I2C、SPI、I2S、USB** 的：

* 資料框架（Frame / 封包結構）
* 實務常見問題
* 工程解決方式
* 排錯思維

目標是建立「完整系統觀」，而不是只記規格。

---

# 一、嵌入式資料流的全貌

在嵌入式系統中，資料通常遵循這條路徑：

```
外部設備 → 通訊協議 → MCU 周邊硬體 → ISR / DMA → Buffer → 主程式邏輯
```

關鍵分工：

* **通訊協議**：負責資料搬運
* **Buffer（通常是 Ring Buffer）**：負責暫存與解耦
* **主程式 / Task**：負責解析與邏輯處理

理解這個資料流，是排錯的基礎。

---

# 二、Ring Buffer（環形緩衝區）

## 1. 結構

核心變數：

```
writeIdx
readIdx
count
```

基本操作：

```c
buffer[writeIdx] = data;
writeIdx = (writeIdx + 1) % SIZE;
count++;
```

```c
data = buffer[readIdx];
readIdx = (readIdx + 1) % SIZE;
count--;
```

---

## 2. 使用目的

* ISR 不做重運算
* 解決資料流速度不一致
* 固定記憶體使用
* O(1) 操作效率

---

## 3. 常見問題

### Overflow

* ISR 推資料太快
* 主程式消費太慢

**解法**

* 使用 DMA
* 擴大 buffer
* Flow control

---

# 三、UART

## 1. UART Frame（以 8N1 為例）

<div style="text-align: center;"><img src="https://makerpro.cc/wp-content/uploads/2019/12/UART2.png"></div>
```
Idle(1) | Start(0) | D0 D1 D2 D3 D4 D5 D6 D7 | Stop(1)
```

* LSB first
* 無時鐘線（非同步）

---

## 2. 封包設計（UART 無天然封包）

常見自訂格式：

```
[SOF][LEN][PAYLOAD][CRC]
```

或

```
固定長度封包
```

---

## 3. 常見問題

### 資料亂碼

原因：

* 鮑率誤差
* Parity / Stop 不一致
* 時鐘誤差

解法：

* 量測 bit time
* 使用外部晶振
* 降低鮑率

---

### 資料遺失

原因：

* Overrun
* ISR 太慢

解法：

* ISR 只推入 Ring Buffer
* 使用 DMA

---

### 黏包 / 切包錯誤

解法：

* 使用長度欄位
* 使用分隔符
* 使用 CRC 驗證

---

# 四、I2C
<div style="text-align: center;"><img src="https://makeryan.wordpress.com/wp-content/uploads/2017/04/e89ea2e5b995e5bfabe785a7-2017-04-30-e4b88be58d8811-31-14.png?w=365&h=192"></div>
## 1. I2C 基本框架

### Write

```
S | Addr + W | ACK | Data | ACK | P
```

### Read

```
S | Addr + W | ACK | Reg | ACK
Sr | Addr + R | ACK | Data | NACK | P
```

---

## 2. 特性

* 兩條線：SCL / SDA
* 同步
* 多從設備
* 每 byte 都有 ACK

---

## 3. 常見問題

### Bus 卡死（SDA stuck low）

原因：

* Slave reset 中斷傳輸
* Stop 未送出

解法：

* 手動 toggle SCL 9 次
* 重新送 Stop
* 初始化時做 bus clear

---

### NACK

原因：

* 位址錯誤（7-bit / 8-bit 混淆）
* 上電延遲不足
* Pull-up 不正確

解法：

* 確認位址格式
* 加上電延遲
* 檢查阻值

---

### 雜訊導致錯誤

解法：

* 降速
* 加 CRC
* 強化佈線

---

# 五、SPI
<div style="text-align: center;"><img src="https://hackmd.io/_uploads/rJRUFZBFbl.png"></div>

## 1. SPI 交易結構

SPI 沒有固定封包，通常由協議定義：

```
CS low
[CMD][ADDR][DATA...]
CS high
```

---

## 2. 關鍵設定

* CPOL
* CPHA
* Bit order
* Clock speed

---

## 3. 常見問題

### 全 0xFF / 0x00

原因：

* SPI mode 錯
* CS 時序錯
* MISO 浮動

解法：

* 確認 Mode 0/3
* 確保 CS 包住整段傳輸
* 檢查 MISO tri-state

---

### 資料位移錯誤

原因：

* 時鐘太快
* setup/hold 不足

解法：

* 降頻
* 加 series resistor

---

# 六、I2S（數位音訊）

## 1. I2S Frame

訊號：

* BCLK
* LRCLK（左右聲道）
* SD

典型：

```
LRCLK=0 → Left channel
LRCLK=1 → Right channel
```

MSB first
I2S 標準：資料延遲 1 bit

---

## 2. 常見問題

### 左右聲道錯誤

原因：

* WS 極性錯
* 格式錯（I2S vs Left-Justified）

解法：

* 對照 datasheet
* 用固定音訊測試

---

### 爆音 / 斷音

原因：

* DMA underflow
* 時鐘不穩

解法：

* 使用 double buffer
* 提升任務優先權

---

# 七、USB

## 1. USB 分層

USB 通訊結構：

```
Transaction → Transfer → Endpoint
```

---

## 2. Transaction 結構

```
Token | Data | Handshake
```

* IN / OUT / SETUP
* DATA0 / DATA1
* ACK / NAK / STALL

---

## 3. Control Transfer

三階段：

1. Setup
2. Data
3. Status

Setup Packet 8 bytes：

```
bmRequestType
bRequest
wValue
wIndex
wLength
```

---

## 4. 常見問題

### 無法 Enumerate

原因：

* 描述符錯
* EP0 處理錯
* 硬體 pull-up 問題

解法：

* 從最小描述符開始
* 用 USB analyzer 檢查
* 確認 SET_ADDRESS 處理正確

---

### 傳輸不穩

原因：

* NAK 過多
* buffer 太小

解法：

* 使用 double buffer
* 正確選 transfer type（Bulk / Interrupt / Iso）

---

# 八、自訂封包設計建議

建議格式：

```
[SOF][VER][TYPE][LEN][PAYLOAD][CRC]
```

設計原則：

* SOF 用特殊值
* LEN 避免黏包
* CRC 防干擾
* Sequence number 可重送

---

# 九、排錯思維模型

遇到問題時，按層檢查：

1. 硬體層（線 / 電壓 / 接地）
2. 時序層（Clock / Mode / 極性）
3. 協議層（封包格式 / ACK）
4. 緩衝層（Overflow / Underflow）
5. 應用層（解析邏輯）

---

# 十、協議選擇總結

| 協議   | 線數 | 同步  | 速度 | 用途              |
| ---- | -- | --- | -- | --------------- |
| UART | 2  | 非同步 | 低  | Debug / 模組      |
| I2C  | 2  | 同步  | 中  | 感測器             |
| SPI  | 4+ | 同步  | 高  | Flash / Display |
| I2S  | 3  | 同步  | 中  | 音訊              |
| USB  | 4  | 同步  | 極高 | 外部設備            |

---

# 核心結論

1. 通訊協議只是資料搬運工具
2. Buffer 是穩定系統的關鍵
3. 封包設計決定系統可靠性
4. 多數問題來自時序與硬體層
5. 排錯要分層思考

掌握這些觀念後，任何新協議（CAN、Ethernet、BLE、RS485）都能用相同思維拆解。

---

如果需要，我可以再幫你補：

* DMA + Ring Buffer + 協議整合實戰架構圖
* RTOS 架構下的通訊設計
* 面試強化版本（工程師答題邏輯）
* 或做成完整教學投影片架構

你想往哪個方向進階？
