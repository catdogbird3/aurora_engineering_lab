# 韌體開發技術筆記

這裡彙整了嵌入式與韌體工程實務筆記，並完整收錄來自 HackMD 的 **21 篇公開技術教學**，涵蓋 RTOS、MCU 週邊驅動、顯示時序、Bootloader 與 BLE 藍牙開發。

## 核心工程原則

- **狀態機防呆設計**：所有外部事件 Callback（如斷線、逾時、錯誤）都應明確定義狀態轉移與退避策略。
- **Build Script 可觀測性**：使用 `set -euo pipefail` 搭配 `tee logs/build.log`，避免管線後面成功而遮蔽編譯錯誤的 Exit Code。
- **Mock Test 與實機界線**：Host 端單元測試能快速驗證狀態邏輯，但 RF、中斷時序、DMA 與硬體暫存器行為仍必須透過實機驗證。
- **版本與交付紀錄**：每次產出 `firmware.bin` 應同時附帶 `.sha256`、`build.log`、`test_report.txt` 與 `version.txt`。

> 延伸閱讀：[DEMO 3：Wi-Fi Driver 自動 Debug](/courses/firmware-ai-workflow/02-wifi-debug-test)

---

## MCU、RTOS 與驅動實戰（14 篇）

- [嵌入式與驅動開發：MIPI 技術與 Linux DRM 顯示時序全指南](/platform/firmware-notes/mipi-linux-drm)
- [觸控技術新手寶典：自電容 (CSD) 與互電容 (CSX) 完全解析](/platform/firmware-notes/touch-csd-csx)
- [NXP i.MX RT700 終極新手開發指南 (VS Code 篇)](/platform/firmware-notes/nxp-imx-rt700-vscode)
- [樹莓派 5 輸出穩定 1MHz 方波教程 (PWM、CPCLK)](/platform/firmware-notes/rpi5-pwm-1mhz)
- [為什麼會需要 volatile 跟 static？](/platform/firmware-notes/c-volatile-static)
- [記憶體與緩衝區設定（根據需求調整）](/platform/firmware-notes/memory-buffer-config)
- [ISR → 丟 Queue → Task 處理（FreeRTOS 新手教程）](/platform/firmware-notes/freertos-isr-queue-task)
- [Ring Buffer、UART、I2C、SPI、I2S、USB](/platform/firmware-notes/comm-interfaces-ringbuffer)
- [Thread Synchronization（執行緒同步）](/platform/firmware-notes/thread-synchronization)
- [EX8.2 競態條件的視覺化及使用 Mutex 解法](/platform/firmware-notes/race-condition-mutex)
- [EX7-3｜高優先序別被重活綁死：k_work_queue 入門](/platform/firmware-notes/zephyr-k-work-queue)
- [EX5｜UART 控制 LED 新手教程（Zephyr / nRF Connect SDK）](/platform/firmware-notes/zephyr-uart-led)
- [Nuvoton ICP、ISP、IAP 三者差異](/platform/firmware-notes/nuvoton-icp-isp-iap)
- [Secure DFU Bootloader 小白教學](/platform/firmware-notes/secure-dfu-bootloader)

## BLE 藍牙與 nRF52832 系列（7 篇）

- [DAY1｜藍牙（BLE）新手完全入門指南](/platform/firmware-notes/ble-day1-intro)
- [DAY2｜BLE 廣播的幾種型態 (Advertising Types)](/platform/firmware-notes/ble-day2-advertising)
- [DAY3｜Bluetooth Address 藍牙位址](/platform/firmware-notes/ble-day3-address)
- [DAY4｜藍牙 BLE 封包結構](/platform/firmware-notes/ble-day4-packet)
- [BLE 藍牙低功耗連線新手教程](/platform/firmware-notes/ble-connection-intro)
- [nRF52832 從零開始建構 ANT+ 教學](/platform/firmware-notes/nrf52832-ant-plus)
- [nRF52832 Bootloader / App / SoftDevice 燒錄教學](/platform/firmware-notes/nrf52832-bootloader-flash)
