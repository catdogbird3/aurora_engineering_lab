# 韌體開發技術筆記（根目錄）

這裡彙整嵌入式與韌體工程實務筆記，並完整收錄來自 HackMD 的 **21 篇公開技術教學**，依技術領域拆分為五大子目錄：

- **MCU、顯示與驅動開發**：MIPI / Linux DRM、CSD/CSX 觸控、NXP i.MX RT700、Raspberry Pi 5 PWM
- **C 語言、RTOS 與多執行緒**：`volatile`/`static`、記憶體配置、Ring Buffer 與通訊介面、FreeRTOS ISR→Queue→Task、執行緒同步與 Mutex
- **Zephyr / nRF Connect SDK**：UART 控制 LED、`k_work_queue` 工作佇列
- **Bootloader 與燒錄架構**：Nuvoton ICP/ISP/IAP、Secure DFU Bootloader、nRF52832 燒錄流程
- **BLE 藍牙與 ANT+ 無線通訊**：BLE 入門 Day 1–4、低功耗連線、ANT+ 建構

> 延伸閱讀：[AI 韌體實戰講義：Wi-Fi Driver 自動 Debug](/courses/firmware-ai-workflow/02-wifi-debug-test)

---

## 📁 MCU、顯示與驅動開發（4 篇）

- [嵌入式與驅動開發：MIPI 技術與 Linux DRM 顯示時序全指南](/platform/firmware-notes/mipi-linux-drm)
- [觸控技術新手寶典：自電容 (CSD) 與互電容 (CSX) 完全解析](/platform/firmware-notes/touch-csd-csx)
- [NXP i.MX RT700 終極新手開發指南 (VS Code 篇)](/platform/firmware-notes/nxp-imx-rt700-vscode)
- [樹莓派 5 輸出穩定 1MHz 方波教程 (PWM、CPCLK)](/platform/firmware-notes/rpi5-pwm-1mhz)

## 📁 C 語言、RTOS 與多執行緒（6 篇）

- [為什麼會需要 volatile 跟 static？](/platform/firmware-notes/c-volatile-static)
- [記憶體與緩衝區設定（根據需求調整）](/platform/firmware-notes/memory-buffer-config)
- [Ring Buffer、UART、I2C、SPI、I2S、USB](/platform/firmware-notes/comm-interfaces-ringbuffer)
- [ISR → 丟 Queue → Task 處理（FreeRTOS 新手教程）](/platform/firmware-notes/freertos-isr-queue-task)
- [Thread Synchronization（執行緒同步）](/platform/firmware-notes/thread-synchronization)
- [EX8.2 競態條件的視覺化及使用 Mutex 解法](/platform/firmware-notes/race-condition-mutex)

## 📁 Zephyr / nRF Connect SDK（2 篇）

- [EX5｜UART 控制 LED 新手教程（Zephyr / nRF Connect SDK）](/platform/firmware-notes/zephyr-uart-led)
- [EX7-3｜高優先序別被重活綁死：k_work_queue 入門](/platform/firmware-notes/zephyr-k-work-queue)

## 📁 Bootloader 與燒錄架構（3 篇）

- [Nuvoton ICP、ISP、IAP 三者差異](/platform/firmware-notes/nuvoton-icp-isp-iap)
- [Secure DFU Bootloader 小白教學](/platform/firmware-notes/secure-dfu-bootloader)
- [nRF52832 Bootloader / App / SoftDevice 燒錄教學](/platform/firmware-notes/nrf52832-bootloader-flash)

## 📁 BLE 藍牙與 ANT+ 無線通訊（6 篇）

- [DAY1｜藍牙（BLE）新手完全入門指南](/platform/firmware-notes/ble-day1-intro)
- [DAY2｜BLE 廣播的幾種型態 (Advertising Types)](/platform/firmware-notes/ble-day2-advertising)
- [DAY3｜Bluetooth Address 藍牙位址](/platform/firmware-notes/ble-day3-address)
- [DAY4｜藍牙 BLE 封包結構](/platform/firmware-notes/ble-day4-packet)
- [BLE 藍牙低功耗連線新手教程](/platform/firmware-notes/ble-connection-intro)
- [nRF52832 從零開始建構 ANT+ 教學](/platform/firmware-notes/nrf52832-ant-plus)

