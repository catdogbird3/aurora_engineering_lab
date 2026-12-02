# nRF52832 Bootloader / App / SoftDevice 燒錄教學

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`RnPKvisdSgWEjY1prygaIQ`）。
:::


這份文件是給第一次接手 nRF52832 專案韌體燒錄流程的人使用。

目標是讓你理解：

- 為什麼要分成 `SoftDevice`、`Bootloader`、`App`、`Settings`
- 為什麼要用 `.jlink` 和 `.bat`
- 為什麼路徑盡量用相對路徑
- 實際燒錄時每一步在做什麼

---

## 1. 先建立整體觀念

在 `nRF52` 系列裡，完整系統通常不是只有一個 `app.hex`。

完整可開機、可 DFU 的系統通常包含 4 個部分：

1. `SoftDevice`
   這是 Nordic / ANT 提供的 BLE 或 ANT 協議堆疊。
   沒有它，很多 BLE / ANT 功能都不能跑。

2. `Bootloader`
   這是開機最先執行的程式。
   它負責決定：
   - 要不要直接跳進主程式
   - 要不要停在 DFU 模式
   - 要不要接受 OTA / DFU 更新

3. `Application`
   這就是主程式，也就是你的 專案 app。

4. `Bootloader Settings`
   這是一頁特殊設定資料。
   Bootloader 會用它判斷：
   - 現在的 app 是不是有效
   - app 版本是多少
   - bootloader 版本是多少
   - CRC / 驗證資訊對不對

如果少了 `settings.hex`，很常出現的現象就是：

- 板子一上電就停在 bootloader
- 不按按鍵也進 DFU
- bootloader 認為 app 無效

---

## 2. 為什麼要用 `.jlink` 檔

`.jlink` 是給 `J-Link Commander` 用的命令腳本。

你可以把它想成：

「把平常手動在 J-Link 視窗裡打一行一行命令的流程，存成一個檔案。」

這樣做的好處是：

- 不容易打錯命令
- 每次燒錄流程一致
- 新人接手也能直接照用
- 可以搭配 `.bat` 一鍵執行

---

## 3. 為什麼還要有 `.bat`

`.bat` 是 Windows 的批次檔。

它的作用通常不是直接燒錄韌體內容，而是：

- 切到正確資料夾
- 呼叫 `JLink.exe`
- 把 `.jlink` 命令檔交給它執行
- 執行完先停住，讓你看結果

換句話說：

- `.jlink` 负责「燒錄內容」
- `.bat` 负责「啟動流程」

---

## 4. 為什麼建議用相對路徑

相對路徑的意思是：

不要把路徑寫死成某一台電腦的完整磁碟位置，而是從「腳本所在位置」開始找檔案。

例如：

```text
.\ANT_s332_nrf52832_6.1.1\ANT_s332_nrf52832_6.1.1.hex
```

這代表：

- 從目前資料夾開始
- 進入 `ANT_s332_nrf52832_6.1.1`
- 找 `ANT_s332_nrf52832_6.1.1.hex`

這樣做的好處是：

- 整個資料夾搬到別的磁碟時，比較不用改腳本
- 同一份腳本可以在不同電腦上重用
- 路徑比較短，可讀性更好

---

## 5. 建議的資料夾觀念

假設你的腳本放在 專案 根目錄：

```text
Project
|- flash_s332_boot_app_settings.bat
|- flash_s332_boot_app_settings.jlink
|- ANT_s332_nrf52832_6.1.1
|  \- ANT_s332_nrf52832_6.1.1.hex
|- nRF5_SDK_17.1.0_ddde560
   \- ...
```

那麼 `.jlink` 裡就很適合寫相對路徑。

---

## 6. 燒錄前要先準備好什麼

在執行燒錄腳本之前，請先確認這些檔案真的存在：

1. `SoftDevice hex`
2. `Bootloader hex`
3. `Application hex`
4. `Bootloader settings hex`

以目前 專案 為例，這 4 個檔案分別是：

```text
.\ANT_s332_nrf52832_6.1.1\ANT_s332_nrf52832_6.1.1.hex
.\nRF5_SDK_17.1.0_ddde560\examples\dfu\secure_bootloader\pca10040_s332_ble\ses\Output\Release\Exe\secure_bootloader_ble_s332_pca10040.hex
.\nRF5_SDK_17.1.0_ddde560\examples\multiprotocol\ble_ant_uart\pca10040\s332\ses\Output\Release\Exe\_ble_ant_uart_pca10040_s332.hex
.\nRF5_SDK_17.1.0_ddde560\examples\dfu\secure_bootloader\pca10040_s332_ble\ses\Output\Release\Exe\bootloader_settings.hex
```

---

## 7. 新手最推薦的使用方式

最穩的做法是分成兩個檔：

### `flash_s332_boot_app_settings.jlink`

這個檔負責真正的燒錄命令。

### `flash_s332_boot_app_settings.bat`

這個檔負責呼叫 `JLink.exe` 來執行上面的 `.jlink`。

---

## 8. `.bat` 基本模板

下面是一份很適合新手使用的 `.bat` 模板：

```bat
@echo off
cd /d "%~dp0"

echo Working dir: %cd%
echo Start flashing...

"D:\Software\SEGGER\JLink_V794i\JLink.exe" -CommandFile ".\flash_s332_boot_app_settings.jlink"

echo.
echo Done.
pause
```

### 這份 `.bat` 在做什麼

`@echo off`
不把每一行命令都顯示出來，畫面比較乾淨。

`cd /d "%~dp0"`
切換到這個 `.bat` 自己所在的資料夾。
這是相對路徑能正常工作的關鍵。

`echo Working dir: %cd%`
把目前資料夾印出來，方便檢查。

`"D:\Software\SEGGER\JLink_V794i\JLink.exe" -CommandFile ".\flash_s332_boot_app_settings.jlink"`
執行 `JLink.exe`，並把 `.jlink` 命令檔交給它。

`pause`
執行完暫停，避免視窗一閃而過。

---

## 9. 建議的完整 `.jlink` 範例

```text
device nRF52832_xxAA
si SWD
speed 4000
r
h
erase
loadfile .\ANT_s332_nrf52832_6.1.1\ANT_s332_nrf52832_6.1.1.hex
loadfile .\nRF5_SDK_17.1.0_ddde560\examples\dfu\secure_bootloader\pca10040_s332_ble\ses\Output\Release\Exe\secure_bootloader_ble_s332_pca10040.hex
loadfile .\nRF5_SDK_17.1.0_ddde560\examples\multiprotocol\ble_ant_uart\pca10040\s332\ses\Output\Release\Exe\ble_ant_uart_pca10040_s332.hex
loadfile .\nRF5_SDK_17.1.0_ddde560\examples\dfu\secure_bootloader\pca10040_s332_ble\ses\Output\Release\Exe\bootloader_settings.hex
r
g
exit
```

---

## 10. 實際燒錄流程怎麼理解

這份腳本的整體流程是：

1. 連到 `nRF52832`
2. 選擇 `SWD` 介面
3. 先把晶片 reset / halt
4. 清空舊韌體
5. 先燒 `SoftDevice`
6. 再燒 `Bootloader`
7. 再燒 `App`
8. 最後補上 `Bootloader Settings`
9. 重新啟動

這個順序的重點是：

- `SoftDevice` 要先存在
- `Bootloader` 要先於 app 能理解系統結構
- `Settings` 要和目前 app 對應

---

## 11. 常見問題

### 11.1 為什麼不按按鍵也會進 DFU

通常是以下原因之一：

- `settings.hex` 沒有燒
- bootloader 覺得 app 無效
- app 位址和 bootloader 分區不匹配

### 11.2 為什麼手機掃不到 DFU 名稱

先確認：

- 真的已經進 DFU
- bootloader 有開始 BLE advertising
- 用的是 `nRF Connect Scanner`，不是手機系統藍牙設定頁

### 11.3 為什麼要 `erase`

因為舊的 bootloader / app / settings 很容易互相干擾。
在做完整系統燒錄時，整顆清空最乾淨。

---

## 12. 逐行說明

下面是 `.jlink` 內容的逐行說明。

```text
device nRF52832_xxAA
```

指定目標晶片型號。

```text
si SWD
```

指定使用 `SWD` 當作燒錄與除錯介面。

```text
speed 4000
```

設定 J-Link 和晶片溝通的速度為 `4000 kHz`。

```text
r
```

重設晶片。

```text
h
```

讓 CPU 暫停，方便後續擦除與燒錄。

```text
erase
```

清空整顆晶片內容。

```text
loadfile .\ANT_s332_nrf52832_6.1.1\ANT_s332_nrf52832_6.1.1.hex
```

燒入 `S332 SoftDevice`。

```text
loadfile .\nRF5_SDK_17.1.0_ddde560\examples\dfu\secure_bootloader\pca10040_s332_ble\ses\Output\Release\Exe\secure_bootloader_ble_s332_pca10040.hex
```

燒入 `Bootloader`。

```text
loadfile .\nRF5_SDK_17.1.0_ddde560\examples\multiprotocol\ble_ant_uart\pca10040\s332\ses\Output\Release\Exe\ble_ant_uart_pca10040_s332.hex
```

燒入 `App`。

```text
loadfile .\nRF5_SDK_17.1.0_ddde560\examples\dfu\secure_bootloader\pca10040_s332_ble\ses\Output\Release\Exe\bootloader_settings.hex
```

燒入 `Bootloader Settings`，讓 bootloader 能辨認目前 app。

```text
r
```

燒錄完成後再次重設晶片。

```text
g
```

讓 CPU 開始執行。

```text
exit
```

關閉 `J-Link Commander`。

---

## 13. 一句話總結

這份 `.jlink` 腳本的本質就是：

「把 `SoftDevice + Bootloader + App + Settings` 依正確順序一次燒進去，然後讓板子重新開機。」
