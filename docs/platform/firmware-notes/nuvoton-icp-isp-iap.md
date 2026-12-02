* **ICP**＝用外部燒錄器（SWD/JTAG）在電路板上「離線式」燒錄。
* **ISP**＝把晶片切到「開機載入器/ISP 模式」，由外部主機（UART/USB/CAN…）透過通訊線「在線」燒錄。
* **IAP**＝在你的應用程式執行期間，由程式自己呼叫 Flash 控制器去改寫 Flash（自我更新/寫資料）。

---

# 三者差異（快速表）

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`c5RdYTNyR92oOzJX3jVCnw`）。
:::

| 名稱  | 全名                         | 誰在主導寫入                               | 透過什麼                   | 典型用途                   | 優點                       | 風險/限制                              |
| --- | -------------------------- | ------------------------------------ | ---------------------- | ---------------------- | ------------------------ | ---------------------------------- |
| ICP | In-Circuit Programming     | 外部燒錄器（Nu-Link、J-Link…）               | SWD/JTAG 腳位            | 產線初次燒錄、救磚、改 CONFIG/讀保護 | 權限最高、最穩、可全擦/寫任何區含 CONFIG | 需要保留 SWD 腳位；量產時須接治具                |
| ISP | In-System Programming      | 外部主機 + 晶片內建（ROM/LDROM）ISP Bootloader | UART/USB/I²C/SPI/CAN 等 | 客戶端更新、維修、量產線「線上」燒韌體    | 不用接 SWD；可透過產品現有介面升級      | 需能進入 ISP 模式；能寫哪些區取決於 Bootloader 設計 |
| IAP | In-Application Programming | 你的 App（呼叫 FMC/Flash Controller）      | 直接操作晶片內部 FMC           | 寫入參數/日誌、出廠旗標、OTA（自刷自己） | 不用重開到 ISP；可細粒度寫指定頁       | 不能擦到正在跑的區；要做斷電保護、關中斷、頁/字對齊等細節      |

---

# 放到你的專案怎麼選

* **你現在要的「三站測試成功碼」**：選 **IAP**。因為是由 App 在測試結束後自行把 0x31（49）寫入固定頁面；不必跳模式、不影響現場作業。
* **產線初燒、救磚、改 Config/啟用讀保護**：選 **ICP**（SWD）。
* **量產線或售後韌體更新（走 UART/USB）**：選 **ISP**（進 ISP 模式由上位機刷 APROM）。

---

# 再多一點實務眉角（以新唐 M0A23 為例）

### IAP（你的情境）

* 程式步驟：`Unlock → ISPEN+APUEN → Page Erase(必要時) → Program(寫 word/半頁) → Busy/Verify → 關 ISP → Lock`
* 要點：

  * **不要在 II/PR 擦頁**（只寫 1→0），避免清掉 SI 已寫的旗標。
  * **關中斷**或確保寫入期間不會跳到在同一頁的程式。
  * **頁/字對齊**（依裝置規格，常見 512B/頁、32bit/word）。
  * 做**斷電保護**：寫前後加簽章/版本號、兩區輪替，避免中斷時資料半寫。

### ISP

* 常見做法：上電或軟體觸發「進 ISP 模式」（看 Boot Select/引腳或魔術值+重啟），PC 端工具透過 **UART/USB** 下命令，Bootloader 負責擦/寫/校驗。
* 優點：不需要 SWD 接頭就能更新；缺點：能否寫 LDROM/CONFIG 取決於 Bootloader 能力與安全設定。

### ICP

* 透過 **SWD** 直接控制 Flash（外部燒錄器介面），權限最高，量產最穩。
* 可做：**Mass erase、改 Config/讀保護、校驗**；適合初燒/維修/解鎖。

---

# 專案裡的對應名詞

* 你看到的 **FMC / ISPCTL** 就是晶片的 **Flash Memory Controller** 控制暫存器。IAP 會把 `ISPEN`、`APUEN` 打開，然後下 **READ/PROGRAM/PAGE\_ERASE** 這類指令完成寫入。
* 「ISP 模式」則是讓 CPU 跑到 **ISP/Bootloader**（通常放在 ROM/LDROM）去接收外部主機的指令。「ICP」則是外部燒錄器直接掌控。

---
