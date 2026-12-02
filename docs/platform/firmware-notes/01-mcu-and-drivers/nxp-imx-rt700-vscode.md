# NXP i.MX RT700 終極新手開發指南 (VS Code 篇)

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`olGCZkm1QEqwykFNilJ9Og`）。
:::

這份教學專為初次接觸 NXP i.MX RT700 系列的開發者設計。我們將帶您避開所有常見的「踩坑點」（包含 Git 長路徑下載失敗等），用最快速的方式在 VS Code 建立並燒錄您的第一個專案。

---

## 步驟一：安裝基礎環境

1. **下載 VS Code**：確保您的電腦已安裝最新版的 [Visual Studio Code](https://code.visualstudio.com/)。
2. **安裝擴充套件**：在 VS Code 的 Extensions (延伸模組) 中搜尋並安裝 **`MCUXpresso for VS Code`**。
3. **完成相依套件安裝**：安裝完成後，左側會多出一個 NXP 的專屬圖示 (藍色 X 標誌)。點擊後，系統會自動在背景安裝 CMake、Git 等工具，請耐心等待其完成。

---

## 步驟二：下載專屬 SDK (避開 Git 長路徑地雷)

⚠️ **注意**：強烈建議**不要**使用 VS Code 預設的 Remote (GitHub) 匯入功能，因為 NXP 的檔案數量龐大且路徑極深，極易在 Windows 上引發解壓縮失敗。

**💡 快速匯入法 (Local Archive)**
1. 打開瀏覽器，前往 [NXP MCUXpresso SDK Builder 網站](https://mcuxpresso.nxp.com/)。
2. 登入後，點擊 **Build your SDK**，搜尋並選擇 **`MIMXRT700-EVK`**。
3. 點擊 **Build SDK**：
   - Host OS 選擇 `Windows`
   - Toolchain 選擇 `MCUXpresso for VS Code` (或 `GCC ARM Embedded`)
4. 點擊 **Download SDK**，您會得到一個幾百 MB 的 `.zip` 壓縮檔，請記住它的位置。

---

## 步驟三：在 VS Code 匯入 SDK

1. 回到 VS Code，點擊左側 NXP 圖示進入 **MCUXpresso** 面板。
2. 在左側 QUICKSTART PANEL 中，點擊 **`Import Repository`**。
3. 畫面上方切換到 **`LOCAL ARCHIVE`** 頁籤。
4. 填寫欄位：
   - **Archive**: 點擊 Browse，選擇剛剛下載的 ZIP 檔。
   - **Name**: 自訂一個名稱，例如 `RT700_SDK`。
   - **Location**: 選擇一個硬碟中空的資料夾來解壓縮 (例如 `D:\NXP_SDK`)。
5. 點擊 **Import**，一秒即可瞬間匯入完成！

---

## 步驟四：開啟您的第一個專案 (Hello World)

1. 在左側 QUICKSTART PANEL 中，點擊 **`Import Example from Repository`**。
2. 在 **Template** 搜尋框中輸入：`hello_world`。
3. 您會看到許多版本，建議選擇：
   - **`demo_apps/hello_world_cm33_core0`** (標準版，由 Debug 孔輸出訊息)
   - **`demo_apps/hello_world_virtual_com_cm33_core0`** (需額外接第二條 USB 線，將板子轉為獨立 COM Port)
4. 在下方的 **Toolchain** 欄位，選擇 `arm-none-eabi-gcc` 以消除紅字錯誤。
5. 點擊 **Import** 建立專案。

---

## 步驟五：解決 Windows 260 字元路徑限制 (MAX_PATH 地雷)

當匯入的專案名稱過長（例如 `dev_composite_hid_audio_unified_freertos`）時，Windows 常會因為路徑超過 260 字元，導致在深層目錄產生 `.su` (Stack Usage) 或是 `.d` 暫存檔時編譯崩潰 (`cannot open ... for writing`)。

**💡 終極解法 (雙管齊下)：**

1. **匯入時縮短專案名稱**：
   在 Import Example 視窗中，找到下方的 **`Name:`** 欄位，把預設的超長名稱手動刪除，改為極短的名稱（例如 `usb_audio`）。
2. **修改 CMake 內部目標名稱 (最有效)**：
   打開專案內的 `CMakeLists.txt`，將 `project(...)` 括號內的超長專案名稱直接改短，例如 `project(usb_audio LANGUAGES "ASM" "C" "CXX")`。
3. **停用 `.su` 檔產生 (釜底抽薪)**：
   - 點擊 VS Code 左側的放大鏡 (Search)，搜尋字串：**`-fstack-usage`**。
   - 在 SDK 底層的 `mcux_config.cmake` 或 `common.cmake` 檔案中找到這串字，並將其**直接刪除或註解掉**。
   - 修改完成後，回到專案按右鍵選擇 **`Clean Project`**，再重新 Build 即可完美通關！

---

## 步驟六：編譯與燒錄 (Build & Flash)

專案建立後，會在左側的 **PROJECTS** 列表看到您的專案名稱。

1. **編譯 (Build)**：
   - 將滑鼠移到專案名稱上，點擊右側浮現的 **「三個直立小方塊」** 圖示 (Build)。
   - 底下終端機會開始跑進度，這時系統才會真正將 SDK 的原始碼 (如 `hello_world.c`) 連結進專案中。
   ![image](https://hackmd.io/_uploads/r1MAk1RHGe.png)

2. **燒錄 (Debug)**：
   - 確保板子已接上 USB (Debug 孔)。
   - 將滑鼠移到專案名稱上，點擊 **「蟲蟲圖示」** (Debug)。
   - *(若彈出 Windows 防火牆警告，請直接點擊「取消」，不影響本地燒錄)*。
   ![image](https://hackmd.io/_uploads/r1EzlkCSfx.png)
   ![image](https://hackmd.io/_uploads/S1ZjIk0rfe.png)
3. **執行程式**：
   - 燒錄完成後，畫面會進入除錯模式，並暫停在 `main()` 函數的起始處。
   - 點擊畫面上方浮動工具列的 **「藍色播放鍵 (Continue)」**，或按鍵盤 **`F5`** 讓程式開跑。

---

## 步驟七：查看輸出結果 (Serial Monitor)

1. 在 VS Code 底部的面板中，切換到 **`SERIAL MONITOR`** 頁籤。
2. 確保 **Port** 選擇正確的 COM Port (例如 `COM10 - MCU-Link VCom Port`)。
3. 確保 **Baud rate** 設定為 **`115200`**。
4. 如果一切順利，您就會在畫面中看到感動的 **`hello world.`** 輸出！

*(💡 提示：如果沒看到字，可能是錯過了開機印出的那一瞬間，只要點擊上方浮動工具列的「綠色重新啟動 🔄」按鈕，再印一次就能捕捉到了。)*
