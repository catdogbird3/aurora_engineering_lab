# 0) BLE 連線全貌

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`6b5VpDkAS-S36HieOXKr1w`）。
:::

* **兩個維度的角色**

  * **GAP（連線/掃描）**：Peripheral（被連）、Central（主動連）、Broadcaster（只廣播）、Observer（只掃描）
  * **GATT（資料模型）**：Server（提供服務/特徵）、Client（發出讀/寫/訂閱）
  * 同一裝置可同時扮演多個角色（例：Peripheral + GATT Server 最常見）
* **層級速覽**
  PHY ↔ Link Layer ↔ L2CAP ↔ ATT/GATT ↔ SMP（安全） ↔ 應用

---

# 1) 連線生命週期（Peripheral 與 Central）

## 1.1 Peripheral 典型流程

1. **設定廣告（Advertising）**

   * 選廣告型別（可連/可掃/不可連、Legacy/Extended、是否需白名單）
   * 填資料（名稱、服務 UUID、製造商資料、Tx Power…）
2. **開始廣播** → 等 Central 來連
3. **被連上** →（選配）協商 MTU、資料長度（DLE）、PHY（1M/2M/Coded）
4. **服務可用**：Client 啟用通知（寫入 CCCD），開始資料交換（Notify/Write/Read）
5. **連線參數更新**（interval/latency/timeout）以兼顧即時性與耗電
6. **斷線** → 重新廣告（或進入省電）

## 1.2 Central 典型流程

1. **掃描（Scanning）**：可被動（Passive）或主動（Active，會送 Scan Request）
2. 以條件篩選（名稱、RSSI、服務 UUID）→ **發起連線**
3. **服務發現**（Service Discovery）→ 找到目標 Service/Characteristic
4. **啟用通知**（寫 CCCD）→ 資料上行（Notify）/下行（Write/Write Without Resp）
5. 需要安全就**配對/加密/綁定**（見 §4）
6. **維護連線參數**；必要時重連、切 PHY、調 MTU

---

# 2) Advertising / Scanning 核心觀念

* **頻道**：37/38/39 三個主廣告頻道（避開 Wi-Fi 主通道），Extended 會再跳到副頻道發送更大資料。
* **Legacy vs Extended**

  * Legacy：**31 bytes** 廣告資料，最相容
  * Extended（5.0+）：資料可到 **255 bytes**、支援 **Periodic Advertising**（廣播節拍穩定、可同步）
* **廣告型別（常用）**

  * `ADV_IND`：可連 + 可掃（最常用）
  * `ADV_DIRECT_IND`：定向、加速連線（給已知 Central）
  * `ADV_NONCONN_IND`：不可連（純廣播）
  * `ADV_SCAN_IND`：可掃不可連
* **掃描模式**

  * Passive：不送 Scan Request（省電）
  * Active：若想看 **Scan Response**（擴充資料）就用 Active；手機 App 找裝置資訊常用
* **白名單 / Filter Accept List（FAL）**

  * 只接受名單內 Central 的連線或掃描；配合**綁定**可提升安全與配對體驗
  * 清綁或產線測試時，**名單為空就開放配對**，避免「掃不到」的窘境

**參數建議（起手式）**

* 廣告間隔：20–100 ms（使用者主動連線期）→ 後台節電期拉到 500–1000 ms
* 發射功率：廣告期低一點（-12 ~ -4 dBm），連線後可提高（0 ~ +4 dBm）

---

# 3) 連線參數（Connection Parameters）

* **Connection Interval**：連線事件週期（7.5 ms ~ 4 s，步進 1.25 ms）

  * 小 → 低延遲/高功耗；大 → 高延遲/低功耗
* **Slave Latency**：Peripheral 可**跳過**幾次連線事件（0~499）

  * 例：Interval=50 ms、Latency=4 → 可最多 250 ms 不回覆（仍保持連線）
* **Supervision Timeout**：看門狗（100 ms ~ 32 s）

  * 若連續無回應超過此時間，連線斷開（常用 2–6 s）

**實務配法**

* 即時互動：Interval 7.5–30 ms、Latency 0–4、Timeout 4–6 s
* 節電為主：Interval 50–200+ ms、Latency 10–30、Timeout 6–20 s

> Peripheral 可在連線後主動提出「**連線參數更新要求**」，但最終由 Central 決定是否接受。

---

# 4) 安全：Pairing / Bonding / Encryption（SMP）

* **Pairing（配對）**：建立暫時金鑰，完成加密
* **Bonding（綁定）**：把配對產生的金鑰存起來（下次可直接加密，不必重配）
* **Encryption（加密）**：連線上的保護狀態（配對/修復後進入加密）

**LE 安全模式（概念）**

* **Legacy** Just Works（無 MITM）、Passkey、OOB
* **LE Secure Connections（LESC）**：基於 ECDH，較安全
* **MITM**：Man-in-the-Middle 防護；要有 UI（顯示/輸入）或 OOB 資料才能真正達成
* **Key Distribution**：IRK（Identity Resolving Key）、LTK（Long Term Key）、CSRK（簽章）、Public/Static Address 等
* **隱私**：**RPA 可解析隨機地址**（Resolving Private Address）靠 IRK 解；可定期輪換地址降低追蹤風險

**白名單與修復（Repairing）**

* 綁定後的重連通常走 **加密修復**（不用重新配對）
* 若執行「清綁」（刪除金鑰）：

  * Peripheral 應**暫時不允許 repairing**，並**開放配對廣告**（白名單清空）
  * Central（手機）也要「忘記裝置」，避免用舊金鑰導致連不上

---

# 5) GATT（資料模型）與資料路徑

* **Service（服務）** → **Characteristic（特徵）** → **Descriptor（描述子）**

  * UUID：16-bit（SIG 分配）或 128-bit（自訂）
  * 權限：Read / Write / Notify / Indicate（Indicate 具 ACK）
  * **CCCD**（Client Characteristic Configuration Descriptor）：Client 寫入以**開啟通知/指示**
* **ATT MTU（最大傳輸單位）**

  * 預設 23 bytes，常見提高到 185/247（需雙方協商）
* **Data Length Extension（DLE）**

  * Link Layer 層面的 PDU 長度（ex: 27 → 251 bytes），常和 MTU 一起調
* **PHY**：1M（相容）、2M（高吞吐）、Coded S=2/S=8（遠距離、低速）

**吞吐小抄**（理論近似，實務受多因素影響）

* 1M PHY、MTU 247、DLE 251、Interval 7.5 ms、無干擾 → 約 600–800 kbps
* 2M PHY → 再往上（~1.2 Mbps 理論峰值）
* Coded PHY（長距）：吞吐顯著下降，但距離大幅提升

**方向建議**

* **上行資料**用 **Notify**（無 ack、低延遲），需要可靠就加應用層 ACK/重送
* **下行控制**用 **Write Without Response**（即時）或 **Write**（需 ack）
* 以序號/CRC/回覆窗口做**應用層協議**，避免遺失/重複

---

# 6) 參考實作（多平台最小骨架）

> 下列為「**設計重點**與流程」，不是拷貝即用的完整程式，但足夠對照任何 SDK 或系統。

## 6.1 Peripheral（泛化）

```c
// 1) BLE/電源/計時器初始化
ble_stack_enable();
timers_init();
power_init();

// 2) GATT 服務與特徵（含 CCCD）
gatt_init();          // 設想要的 ATT MTU
services_init();      // 建立 Service/Characteristic，綁定 data handler

// 3) Advertising 設定（名稱、服務 UUID、製造商資料…）
advertising_init(/* connectable, whitelist? */);

// 4) 開始廣告
advertising_start();

// 5) 事件回調
on_connected() {
  // (選配) 協商 MTU / DLE / PHY
  request_mtu(247);
  request_data_length(251);
  request_phy(AUTO_or_2M);

  // 提出連線參數更新（interval/latency/timeout）
  conn_params_update( /* balanced/power */ );
}

on_cccd_written() {
  // Client 啟用通知後，才開始送 Notify
}

on_disconnected() {
  // 清狀態、回廣告或省電
}
```

## 6.2 Central（泛化）

```c
// 1) 開掃描（可用名稱或服務 UUID 過濾）
scan_start(filter_by_name_or_uuid);

// 2) 發起連線
connect(device);

// 3) 服務發現 -> 找到目標特徵
discover_services();
find_characteristics(target_uuid);

// 4) 啟用通知（寫入 CCCD）
write_cccd_enable_notifications(char_hdl);

// 5) 收資料（Notify 回調）、寫命令（Write/Write NoRsp）
on_notification(data) { /* parse */ }
write_command(data);
```

## 6.3 Android（BluetoothGatt）關鍵點

* 用 `BluetoothLeScanner` 掃描 → `connectGatt()`
* 在 `onServicesDiscovered()` 找到特徵 → `setCharacteristicNotification()`
* **一定要** 同步寫入 CCCD（`BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE`）
* MTU：`requestMtu(185 or 517)`，回調 `onMtuChanged()` 後再用新的上限切封包
* 送資料：注意 **GATT 單工序列化**，下一筆必須等前一筆寫入完成回調

## 6.4 iOS（CoreBluetooth）關鍵點

* `CBCentralManager.scanForPeripherals` → `connect`
* `discoverServices / discoverCharacteristics`
* `setNotifyValue(true, for: characteristic)` 開通知
* 寫資料：`writeValue(_: for: type:)`（`.withoutResponse`/`.withResponse`）
* iOS 會做**服務快取**：改 GATT 佈局後需要「忘記裝置」或改 MAC/UUID 以清快取

## 6.5 Linux（BlueZ）/ 桌面

* `bluetoothctl`/`gatttool`（舊）或 `bluetoothd + btgatt-client` / DBus API
* nRF Sniffer + Wireshark 最好用來觀察封包

---

# 7) 能耗與效能的拿捏

* **吞吐優先**：2M PHY、短 interval（7.5–15 ms）、Latency 0、DLE/MTU 拉滿
* **省電優先**：長 interval（≥ 50 ms）、較大 Latency、適度降低 Tx Power、封包彙整
* **可靠性**：干擾環境降發射功率反而不妙；用白名單、修復加密快，能提升體驗

---

# 8) 除錯與測試

* **手機 App**：nRF Connect（Android/iOS）幾乎是必備
* **嗅探**：nRF Sniffer（Wireshark 插件）、Ellisys/Frontline（專業分析儀）
* **常見症狀 & 對策**

  * 掃不到：白名單限制 / 廣告間隔過大 / Tx 太低 / 裝置未廣告
  * 連上即斷：連線參數對方不接受 / Service Changed 舊快取 / 安全設定不匹配
  * 收不到 Notify：**忘了寫 CCCD** 或 OS 節流 / 佇列滿
  * 傳輸卡住：GATT **一次只跑一個動作**；等回調再發下一筆
  * 改了 GATT 配置卻怪怪的：請**刪除配對紀錄**、關閉/開啟藍牙、重啟 App 或裝置

---

# 9) 推薦起手參數（可直接落地）

* 廣告：20–60 ms（可連、可掃），名稱 + 16-bit 服務 UUID，Tx -8 dBm
* 首次連線：要求 MTU 185（或 247）、DLE 251、PHY AUTO（之後可嘗試 2M）
* 連線參數：Interval 30 ms、Latency 0–4、Timeout 5 s
* 資料面：下行指令用 Write NoRsp；上行用 Notify（附序號+ACK 以確保可靠）
* 安全：LESC + Just Works（無鍵盤顯示時），必要時用 Passkey / OOB；綁定後採白名單

---

# 10) 專有名詞小辭典（精簡版）

* **GAP**（Generic Access Profile）：連線/廣告/掃描/配對的規範
* **GATT**（Generic Attribute Profile）：以 Service/Characteristic 建模的資料層
* **ATT**：GATT 底層協議，操作「屬性（Attribute）」
* **Service / Characteristic / Descriptor**：服務 / 特徵 / 描述子（如 CCCD）
* **UUID**：識別服務/特徵的 ID，16-bit 或 128-bit
* **CCCD**：Client 寫入以開啟 Notify/Indicate 的描述子
* **Notify / Indicate**：無回應/有回應的上行推送
* **MTU**：ATT 最大傳輸單位（越大效率越好）
* **DLE**（Data Length Extension）：Link Layer PDU 長度擴展
* **PHY 1M / 2M / Coded**：物理層速率/編碼（Coded 有 S=2/S=8，遠距）
* **Connection Interval / Slave Latency / Supervision Timeout**：連線三參數
* **Pairing / Bonding / Encryption**：配對 / 綁定（存金鑰）/ 加密
* **LESC**：LE Secure Connections（更安全的配對流程）
* **IRK / LTK / CSRK**：解析身份金鑰 / 長期金鑰 / 簽章金鑰
* **RPA**：Resolvable Private Address（可解析的隨機地址，保護隱私）
* **Whitelist / Filter Accept List**：只接受名單內裝置的掃描/連線
* **Service Changed**：GATT 資料庫改變的提示機制（需 Client 重做快取）

---
