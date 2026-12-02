# Secure DFU Bootloader 小白教學

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`i255pLSWQeeZRuC_xdnDsA`）。
:::

## 2. 記憶體佈局與保護

```
|-------------------------------|
| 0x0000_0000 ── MBR 區 (4 KB)   |
| 0x0000_1000 ── Bootloader 區   |
| 0x00xx_xxxx ── 主應用程式區   |
|-------------------------------|
```

* **MBR (Master Boot Record)**：硬體保護區，MCU 上電後第一段執行程式。
* **Bootloader 區**：存放 DFU Bootloader 程式碼。
* **主應用區**：用戶最終的應用韌體。

### 為什麼要「鎖住」這些區塊？

* 防止韌體更新過程或其他程式錯誤，不小心把這些關鍵程式覆寫掉。
* 只要執行以下兩行，就能把它們設為「只讀」：

  ```c
  nrf_bootloader_flash_protect(0, MBR_SIZE, false);
  nrf_bootloader_flash_protect(BOOTLOADER_START_ADDR, BOOTLOADER_SIZE, false);
  ```

---

## 3. 日誌系統（Logging）— 看得見的除錯利器

```c
(void) NRF_LOG_INIT(nrf_bootloader_dfu_timer_counter_get);
NRF_LOG_DEFAULT_BACKENDS_INIT();
NRF_LOG_INFO("Inside main");
```

* **初始化**：登記時間戳函式與啟用後端（RTT / SWO）。
* **用途**：在 DFU 流程中，能透過工具（Segger RTT Viewer、SWO Terminal）看到更新進度與錯誤訊息。
* **關鍵點**：遇到錯誤前會呼叫 `NRF_LOG_FINAL_FLUSH()`，確保所有 log 都送出去。

---

## 4. 錯誤處理（Error Handling）— 讓系統「自我復原」

```c
#define APP_ERROR_CHECK(ERR) \
  do { if ((ERR) != NRF_SUCCESS) app_error_handler((ERR), __LINE__, (uint8_t *)__FILE__); } while (0)
```

1. **APP\_ERROR\_CHECK**：檢查函式回傳值，非成功就跳錯誤 handler。
2. **app\_error\_handler 系列**：輸出錯誤位置 → 呼叫 `on_error()`。
3. **on\_error()** 流程：

   * `NRF_LOG_FINAL_FLUSH()`：把 log 緩衝送完。
   * 偵錯版可觸發中斷點。
   * `NVIC_SystemReset()`：軟體重啟 MCU，恢復到安全狀態。

---

## 5. DFU 核心啟動與事件驅動

### 5.1 啟動 DFU 核心

```c
ret_val = nrf_bootloader_init(dfu_observer);
APP_ERROR_CHECK(ret_val);
```

* **作用**：初始化更新機制，設定傳輸通道（BLE/UART）、校驗、計時器。

### 5.2 DFU 事件回呼 `dfu_observer`

```c
static void dfu_observer(nrf_dfu_evt_type_t evt)
{
    switch(evt) {
    case NRF_DFU_EVT_DFU_INITIALIZED:
        // 點亮 LED0 表示就緒
        break;
    case NRF_DFU_EVT_TRANSPORT_ACTIVATED:
        // 切換到 LED1，並呼叫 stop_bootloader()
        break;
    case NRF_DFU_EVT_DFU_STARTED:
        // 實際寫入韌體時可更新進度
        break;
    case NRF_DFU_EVT_DFU_FAILED:
    case NRF_DFU_EVT_DFU_ABORTED:
        // 雙 LED 或回到就緒狀態提示錯誤/中止
        break;
    default:
        break;
    }
}
```

* **Observer Pattern**：集中在一個函式根據事件型別控制 LED、流程跳轉。

---

## 6. 跳轉到主應用（Application Start）

```c
nrf_bootloader_app_start();
```

1. **Vector Table Relocation**：把中斷表指向主應用的起始地址。
2. **關閉 Bootloader 周邊**：停止 Timer / 中斷 / transport。
3. **執行主程式**：從主應用的 ResetHandler 開始跑。

如果沒有發現 DFU 需求，就直接呼叫這行，讓韌體照常啟動。

---

## 7. 安全性與可靠性設計重點

| 重點       | 說明                        |
| -------- | ------------------------- |
| Flash 鎖定 | MBR + Bootloader 雙重鎖定，防覆寫 |
| 禁止反向工程   | License 條款禁止反編譯、修改二進制     |
| 簽章驗證     | 支援韌體簽名驗證，防止偽造韌體           |
| 超時機制     | 若無封包，計時器逾時自動中止，避免卡住       |
| 自動復原     | 遇錯誤自動重啟，減少現場維運困擾          |
| LED 提示   | 不同事件用不同 LED 顯示，直觀告知使用者狀態  |

---

## 8. 全流程一次看懂

```mermaid
flowchart TD
    A[MCU 上電] --> B[鎖定 MBR & Bootloader 區]
    B --> C[初始化 NRF_LOG]
    C --> D[呼叫 nrf_bootloader_init（dfu_observer）]
    D -->|無更新| E[nrf_bootloader_app_start（） → 跳主應用]
    D -->|有更新| F[等待 Host 透過 BLE/UART 啟動 DFU]
    F --> G[TRANSPORT_ACTIVATED → 呼叫 stop_bootloader（）]
    G --> H[進入 DFU 寫入流程]
    H --> I{DFU_SUCCESS?}
    I -->|是| E
    I -->|否| J[亮雙 LED 提示錯誤 → 自動重啟]
```

---

## 小結

1. **保護區塊**：確保引導程式與 MBR 不被改壞。
2. **日誌與錯誤**：方便開發者追蹤，系統可自動復原。
3. **DFU 核心 + Observer**：事件驅動更新流程，易於擴展。
4. **安全機制**：Flash 鎖定、簽章驗證、超時機制、禁止反編譯…保障韌體更新安全無虞。

至此，你已掌握 Secure DFU Bootloader 的結構、流程與重點設計。建議實際在開發板上搭配 RTT Viewer 測試一次，就能更快上手！若還有疑問，隨時提問。
