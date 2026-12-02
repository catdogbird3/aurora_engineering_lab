# 藍牙（BLE）新手完全入門指南

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`Iqm0pahWRtGAgmtF_0c21A`）。
:::

> 目標：讓第一次接觸藍牙的人，能在 1～2 小時內從 0 到能看懂 log、改設定、抓到資料。

![Uploading file..._kej55gcmd](https://lh3.googleusercontent.com/proxy/p96oTafsL1L1lAXGPr2t5cL9hCwk7PcUzhFe814VwkT65dWo0z9Y7GAKrBcmPOVNSlpNQpeVq7tJO9zeuT_FjsembOyOv0yt46bqUOF7qtICTQn-QeSwKgtJxpeJY9E)
圖一、BLE概念圖 引用自  [BLE技术揭秘](http://doc.iotxx.com/BLE%E6%8A%80%E6%9C%AF%E6%8F%AD%E7%A7%98)

![image alt](https://www.analog.com/cn/_/media/analog/en/landing-pages/technical-articles/understanding-architecture-bluetooth-low-energy-stack/fig-03.svg?w=435"title")
圖二、兩裝置BLE傳輸方向示意圖 引用自 [nalog](https://www.analog.com/cn/_/media/analog/en/landing-pages/technical-articles/understanding-architecture-bluetooth-low-energy-stack/fig-03.svg?w=435)

---

## 1) 藍牙是什麼？為什麼有「BLE」？

### 1. 什麼是 Bluetooth Low Energy（BLE）？

  * 傳統的 Bluetooth Classic：最常見在耳機、喇叭、車用音響。特色：

        資料量大（例如音樂串流）

        功耗相對高，但都插電或常常充電，所以 OK。
        Nordic Developer Academy

  * Bluetooth Low Energy（BLE）：從 Bluetooth 4.0 開始加入的新路線，主要是為了低功耗 IoT 裝置設計，比如穿戴設備、感測器、智慧鎖。這些裝置常常要：

        小電池撐很久（幾個月甚至好幾年）

        每次只丟一點點資料（例如溫度、心率、一個開關狀態）
        Nordic Developer Academy

所以簡單一句話：

    Bluetooth Classic：適合傳很多資料（音樂、音訊）。
    Bluetooth LE：適合傳少量資料但要超省電的 IoT 裝置。

* BLE 的重要版本與特色（超簡表）：

  * **4.0**：BLE 初登場（GATT/GAP）。
  * **4.2**：**LE Secure Connections（LESC）**、Data Length Extension（更大資料包）。
  * **5.0**：**2M PHY**（更快）、**Coded PHY**（更遠）。
  * **5.1**：方向測距（AOA/AOD）。
  * **5.2**：Isochronous（LE Audio）、EATT 等。

---

## 2) 兩大觀念：GAP 與 GATT

* **GAP（Generic Access Profile）**：

  * 管理「廣播/掃描/連線」這些「如何相遇」的規則。
  * 角色：**Peripheral**（外設，像小裝置）與 **Central**（主機，像手機）。
* **GATT（Generic Attribute Profile）**：

  * 管理「資料怎麼取用」的架構。
  * **Service（服務）** → 由多個 **Characteristic（特徵值）**組成。
  * 每個特徵值有 **屬性**：Read / Write / Notify / Indicate。
  * 透過 **Handle** 與 **UUID**（16-bit 或 128-bit）識別。

> 一句話記：**GAP 負責交朋友，GATT 負責聊天。**

---
## 3) BLE 協定堆疊總覽：

BLE 協定堆疊總覽分為三大塊(對照圖一)：

  * **3.1**：應用層（Application）

  * **3.2**：主機（Host）

  * **3.3**：控制器（Controller）

  * **3.4**：中間用 HCI（Host Controller Interface） 分隔，代表兩邊可以是不同晶片或不同模組。
---
###  **3.1**：應用層（Application）

        就是 user app / firmware：

        Profiles、Services、Characteristics

        你自己的邏輯（測電池、控制馬達、發通知…）。


        對韌體工程師來說：

        你多半是呼叫 Nordic / Zephyr 提供的 API，不用自己去碰 PHY 裡的調變。

###  **3.2**：主機層（Host）—「資料怎麼被看待與交換」

#### **L2CAP（邏輯鏈結控制與調適協定）**
    
    幫上層「封包拆包 + 多工」，像是藍牙世界的高速公路匝道。下層只管 Radio 封包，上層只看到整理好的資料流。

#### **SMP（Security Manager Protocol）**
    
    負責 配對、加密、金鑰交換；之後在 nRF Connect App 看到「Pair / Bond」都是在跟 SMP 打交道。

#### **ATT（Attribute Protocol）**
    
    在 BLE 裡，一切的資料都被當成一個一個 Attribute（屬性）；ATT 就是「怎麼讀 / 寫這些屬性」的基本規則（Read / Write / Notify…）。

#### **GATT（Generic Attribute Profile）**

    建立在 ATT 上面，定義「一組組服務」要怎麼被組織；例如：Heart Rate Service 裡放哪些 Characteristic、UUID 怎麼排。

#### **GAP（Generic Access Profile）**

    負責裝置如何「看見彼此、建立連線」：廣告 / 掃描 / 連線、裝置名稱、可見性、角色（Central / Peripheral）。

在 nRF Connect SDK 裡，這一整坨 Host 其實是 Zephyr Bluetooth Host 實作好的，提供給你 C API 呼叫。

    
###  **3.3**：控制器層（Controller）—「Radio 怎麼真正動作」

圖一下面「控制器」那塊，裡面只有兩個主角：

#### 1) PHY（物理層）：
    做的事包括：把 bit 轉成「在 2.4 GHz 頻段上怎麼調變」、選 channel、
    
    負責發射和接收不同 PHY 模式（1M、2M、Coded PHY）會影響範圍、資料率。

#### 2) LL（Link Layer，鏈路層）

    負責 Radio 的工作模式與狀態機，例如：

    Standby / Advertising / Scanning / Initiating / Connection

    決定：

    1. 什麼時候發廣播封包

    2. 連線之後 connection interval、多久重傳一次、睡多久。

在 nRF Connect SDK 中，控制器通常是 SoftDevice Controller（建議用這個），專門為 nRF52 / nRF53 / nRF54 系列優化；另一個選擇是 Zephyr Controller，但官方建議還是 SoftDevice。
Nordic Developer Academy
## 4) BLE 一次完整流程：

1. **外設（Peripheral）廣播**：喊「我在這裡」並附上名稱/公司自訂資料。
2. **主機（Central）掃描**：看到廣播→決定是否連線。
3. **建立連線**：雙方變成一對一管道。
4. **服務發現（Service Discovery）**：主機把對方有什麼服務/特徵值掃一遍。
5. **訂閱 Notify**（可選）：要即時資料就訂閱通知。
6. **收發資料**：Read/Write/Notify。
7. **斷線**：節能或任務完成就拜拜。

---

## 5) 廣播（Advertising）

* **頻道**：37/38/39 三個廣播頻道（避免 Wi‑Fi）。
* **間隔**：`20 ms ~ 10.24 s`（常見 20~1000ms）。越短越容易被掃到，但越耗電。
* **長度**：經典廣播最多 **31 bytes**，可搭配 **Scan Response** 再放 31 bytes。
* **內容**：

  * 裝置名稱（Complete/Shortened Local Name）
  * 服務 UUID 清單（告訴別人你會什麼）
  * **Manufacturer Specific Data**（放自家格式，前兩B是公司 ID）
  * 旗標（LE Only / Discoverable …）

**新手建議**：先把「名稱 + Manufacturer Data」放進去，主機端掃描時就能靠這些資訊辨識。

---

## 6) 連線參數（Connection Parameters）

* **Connection Interval**：兩次連線事件的間隔（例如 7.5 ~ 4000 ms）。
* **Slave Latency**：外設可跳過幾次連線事件（省電）。
* **Supervision Timeout**：超時未互動就斷線（100 ms ~ 32 s，常見 4~6 s）。

**影響：**

* 間隔越短 → 延遲低、吞吐高、耗電高。
* Latency 越大 → 外設更省電，但中央收到資料變慢。

**常用組合（參考）**：

* 互動快（例如 UART 類）：「7.5~30 ms、latency 0、timeout 4–6 s」。
* 低頻感測上報：「100–1000 ms、latency 4–30、timeout 6–10 s」。

---

## 7) 常見名詞快速懂

* **MTU**：單次上層資料最大長度（ATT MTU，預設 23，可協商到 247 甚至更大）。
* **PHY**：1M（通用）、2M（更快）、Coded S=2/8（更遠但速率較低）。

| 模式                  | 有效資料速率*      | 調變／編碼特性                                                      | 對通訊距離的影響              | 對功耗的影響                         | 適合的情境與說明                                     |
| ------------------- | ------------ | ------------------------------------------------------------ | --------------------- | ------------------------------ | -------------------------------------------- |
| **PHY 概念**          | 依模式而定        | PHY 是 **物理層無線電規格**，定義藍牙 LE 發射器使用的調變與編碼方式。不同方案會影響 **吞吐量、錯誤率** | 調變／編碼越「保守」，距離通常越遠     | 資料傳輸時間越短，Radio 開機時間越少，越省電      | 設計時就是在「**資料速率 vs 距離 vs 電池壽命**」三者之間做取捨        |
| **1M PHY**          | **1 Mbps**   | 經典 BLE PHY，所有 BLE 裝置都支援                                      | **中等距離**，一般連線預設使用     | **中等功耗**                       | 兩裝置剛連線時預設模式。大多數一般感測器、控制應用都夠用                 |
| **2M PHY**          | **2 Mbps**   | 資料率加倍，封包在空中的時間變短                                             | 接收靈敏度較差 → **距離變短**    | Radio 開啟時間較短 → **更省電（同資料量）**   | 適合「距離不遠、但想多傳一點資料又要省電」的裝置，例如穿戴裝置靠近手機          |
| **Coded PHY – S=2** | **500 kbps** | 每 1 bit 用 **2 個 symbol** 表示，加入編碼來更好地修正封包錯誤                   | 比 1M PHY **更遠**       | 傳同樣資料要更多時間 → **較耗電**（但換到更穩、更遠） | 適合需要比 1M 再遠一點、但還要有一定資料量的應用                   |
| **Coded PHY – S=8** | **125 kbps** | 每 1 bit 用 **8 個 symbol** 表示，容錯能力更強                           | 三者之中 **距離最遠**，可達長距離通訊 | 傳輸時間最長 → **最耗電**（同資料量下）        | 適合「距離優先」的感測和控制，例如建築物內長距離、地窖、農場等低頻率回報的 IoT 裝置 |


* **RSSI**：訊號強度指標（dBm）。
* **DLE（Data Length Extension）**：允許一次包更多資料。

> 粗估吞吐：在 1M PHY、MTU=247、連線間隔 7.5ms、單連線事件多包傳輸時，實測常見 **~100–200 kbps**；不開 DLE/MTU、只 20B 時會低很多（個位數到十幾 kbps）。

---

## 8) 配對、連線、綁定（Bonding）

* **連線（Connection）**：暫時建立資料管道，不一定安全。
* **配對（Pairing）**：建立本次會話的加密金鑰。
* **綁定（Bonding）**：把金鑰存起來，下次可直接用（省去重配）。
* **LESC（LE Secure Connections）**：BLE 4.2 起的更安全機制，用 ECDH 產生金鑰。
* **MITM 防護**：

  * **Just Works**（無 MITM）
  * **Passkey / Numeric Comparison**（有 MITM，需要輸入或確認）

> 新手建議：
>
> * 若裝置無螢幕/按鍵 → 多半走 **LESC + Just Works**（安全性中等）。
> * 有螢幕/按鍵 → 考慮 **LESC + Numeric Comparison/Passkey**，達到更高等級保護。

---

## 9) GATT 設計心法（以遙控器為例）

* **現成標準服務**：

  * **Battery Service**：回報電量。
  * **Device Information Service**：廠牌、韌體版本。
* **自訂服務（Custom Service）**：

  * `ButtonState`（Notify）：按鍵事件上報。
  * `LEDControl`（Write）：手機控制裝置 LED。
  * `Serial/UART` 類資料：可用 **Nordic UART Service（NUS）** 快速上手。

**命名與 UUID**：

* 若非 SIG 標準 → 使用 **128-bit UUID**，避免與別人撞名。

**屬性設計**：

* 只讀狀態 → `Read`
* 寫入控制 → `Write` / `Write Without Response`
* 即時上報 → `Notify`（記得 Client 端要寫 CCCD 開通知）

---

## 10) 新手實作路線圖（以 nRF5 SDK 為例）

1. **開機**：初始化 log、電源管理、定時器、GPIO。
2. **啟用 SoftDevice**：`nrf_sdh_enable_request()`。
3. **設定 BLE 參數**：`nrf_sdh_ble_default_cfg_set()`、`nrf_sdh_ble_enable()`。
4. **GAP**：裝置名稱、連線參數（min/max interval、latency、timeout）。
5. **GATT**：`nrf_ble_gatt_init()`、設定 MTU（可選）。
6. **Service**：初始化 NUS / Battery / 自訂服務，註冊 `data_handler`。
7. **Advertising**：名稱、Manufacturer Data、服務 UUID；啟動廣播。
8. **事件處理**：

   * `BLE_GAP_EVT_CONNECTED/DISCONNECTED`
   * `BLE_GATTS_EVT_SYS_ATTR_MISSING`
   * `BLE_GAP_EVT_SEC_PARAMS_REQUEST`（安全）
   * `BLE_GAP_EVT_PHY_UPDATE_REQUEST`
9. **資料路徑**：NUS `BLE_NUS_EVT_RX_DATA` 收資料、`ble_nus_data_send()` 回資料。
10. **配對/綁定**（可選）：用 Peer Manager 管理金鑰與白名單。
11. **省電**：調整連線參數、廣播間隔、睡眠策略。

> 看到 log 出現「Connected」「ATT MTU updated」與手機能收發 NUS，就代表基本打通了。

---

## 11) 常用工具

* **nRF Connect**（iOS/Android/Windows/macOS）：掃描、連線、讀寫、開 Notify、錄封包。
* **LightBlue**（iOS/Android）：快速驗證 GATT。
* **Segger RTT / UART Log**：在韌體端打 log。
* **功耗量測**：Nordic PPK II 或電源分析儀。
* （進階）**協定分析儀**：Ellisys、Teledyne LeCroy。

---

## 12) 常見問題（FAQ）

**Q1. 手機掃不到裝置？**

* 確認有在廣播、間隔不要太長（先用 100–200ms）。
* 名稱或 Manufacturer Data 是否正確填入？
* 距離/遮蔽物、金屬外殼、電池沒電。

**Q2. 為什麼收不到 Notify？**

* 手機端（Central）記得要**寫入 CCCD=0x0001**（開 Notify）。
* 伺服器端有無 `Notify` 權限、是否真的有送 `ble_nus_data_send()`？

**Q3. 連得上但常斷？**

* Timeout 太短（調到 4–6s）。
* 雜訊干擾、天線效能差、睡眠策略過 aggressive。

**Q4. 吞吐太低？**

* 開 **MTU/DLE**、調短 **Connection Interval**、改 **2M PHY**。
* 用 `Write Without Response` + pipeline；或以通知批量送。

**Q5. 會一直跳出配對視窗？**

* 你在做需要加密/驗證的操作；若不需要，可改為非加密屬性或延後到用戶動作時再觸發。

---

## 13) 安全快速指南

* 若裝置無螢幕/輸入 → **LESC + Just Works**，降低被動竊聽風險。
* 有輸入/顯示 → **LESC + Numeric Comparison/Passkey**（有 MITM）。
* 使用**可解析隨機地址（RPA）**保護隱私（IRK）。
* 僅在需要時才開啟可被連線或配對流程。

---

## 14) 範例：自訂遙控器 GATT 設計

```
Custom Remote Service (128-bit UUID)
├─ ButtonState Char (Notify)
│   └─ CCCD
├─ LEDControl Char (Write Without Response)
└─ Version Char (Read)
```

* 工作流程：

  1. 手機連線 → 服務發現。
  2. 手機對 `ButtonState` 寫 CCCD 開通知。
  3. 裝置按鍵後送 Notify；手機寫 `LEDControl` 控燈。

---

## 15) 你可能會用到的數值速查

* **廣播**：100–200 ms 初學友善；工廠掃描可更短（40–60 ms）。
* **連線**：7.5–30 ms（互動快）；100–500 ms（省電型）。
* **Timeout**：4–6 s 常見。
* **TX Power**：0 ~ +4 dBm 常見（視國規與硬體）。
* **RSSI**：>-70 dBm 連線通常穩；<-90 dBm 容易掉。

---

## 16) 小辭典（超短版）

* **Peripheral/Central**：外設/主機。
* **GAP/GATT**：相遇/聊天。
* **Service/Characteristic**：功能/參數。
* **Notify/Indicate**：主動上報（Indicate 需對端確認）。
* **MTU/DLE/PHY**：一次傳多、包更大、換更快或更遠。
* **Pairing/Bonding/LESC**：配對/存金鑰/更安全的配對。

---



### 附錄：流程示意

```
[Peripheral 開廣播] --(ADV)--> [Central 掃描]
       |                          |
       +----<-- 建立連線 ------->-+
                     |
               [Service Discovery]
                     |
        [Write CCCD 開 Notify]
                     |
        [Notify/Read/Write 傳輸]
                     |
                 [斷線省電]
```

---
