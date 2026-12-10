---
title: "PSOC™ Edge E84 語者辨識 (Voice ID) 零基礎實戰手冊"
description: "從專案隔離建置、LLVM 工具鏈設定、16 MB Quad Flash Provisioning、燒錄到多人語者註冊與喚醒辨識的完整一步步指南"
---

# PSOC™ Edge E84 語者辨識 (Voice ID) 零基礎實戰手冊

本教學延續上一篇 [PSOC™ Edge E84 本地端語言模型 (ELM) 零基礎實戰手冊](/platform/edge-ai/03-infineon-series/01-e84-dev-board/psoc-edge-e84-elm)，帶你在 Windows 環境於 **Infineon PSOC™ Edge E84（`KIT_PSE84_EVAL_EPC2`）** 建立獨立的 **DEEPCRAFT™ Voice Assistant + Voice ID（語者辨識）** 專案——支援本地端離線多人聲紋註冊（最多 6 人）、喚醒詞偵測、語者 ID 驗證與自然語言指令解析。

![PSOC Edge E84 語者辨識實機操作示範](/edge-ai/psoc-edge-voice-id/voice_id_demo.gif)

---

## 一、與 ELM 專案的關鍵差異與資料夾結構總覽 (`Speaker_Recognition/`)

為了避免與先前的 `ELM/` 專案互相覆寫 `epss_prov/` Policy 與 `mtb_shared/` 函式庫，建議將語者辨識專案放在獨立目錄（例如 `C:\nexus\Speaker_Recognition`）：

| 比較項目 | 上一篇：`ELM` (`elm_app`) | 本篇：`Speaker_Recognition` (`voice_id_app`) |
| :--- | :--- | :--- |
| **編譯工具鏈** | `GCC_ARM`（14.2.1） | **`LLVM_ARM`（19.1.5）** 或 `ARM`（6.22），**不支援 `GCC_ARM`** |
| **外部 Flash 模式** | **64 MB Octal SPI Flash**（CS0 / 寬度 8） | **16 MB Quad SPI Flash**（CS1 / 寬度 4） |
| **串口鮑率 (Baud)** | `1000000` baud (`8N1`) | **`115200` baud (`8N1`)** |
| **非揮發儲存** | 僅模型唯讀 XIP | LittleFS 寫入外部 Flash 保存聲紋向量 |

建置完成後的目錄結構如下：

| 目錄 / 檔案 | 說明 | 新手是否需手動修改 |
| :--- | :--- | :--- |
| `voice_id_app/` | 透過 `project-creator-cli` 產生的三核心可編譯專案 | ✅ 啟用 `CONFIG_VOICE_ID` 與編譯器路徑 |
| `voice_id_app/build/` | 編譯輸出目錄（最終合併燒錄檔 `app_combined.hex`） | ❌ 自動產生 |
| `mtb_shared/` | ModusToolbox 共用驅動與語音／ML 函式庫 | ❌ 自動下載 |
| `epss_prov/` | **獨立的 16 MB Quad Flash Provisioning 工作區** | ✅ 若板子曾切為 Octal Flash 則必做 |
| `demo/` | 本機示範 GIF 與錄製展示素材 | 🎬 教學展示 |

> **安全提醒**：`epss_prov/keys/` 內的 `.pem` 私鑰與簽發憑證屬於開發環境機密資產，**切勿上傳至公開 GitHub**。

---

## 二、事前環境與軟體準備

開始前請確認已安裝下列工具（其中工具 1～3 與 5 與 ELM 手冊相同）：

1. **ModusToolbox™ 3.8 或以上**（本教學實測為 `tools_3.9`）
2. **ModusToolbox™ Programming Tools 2.0**（內含 `mtb-programmer.exe` 與 `openocd.exe`）
3. **ModusToolbox™ Edge Protect Security Suite (EPSS) 2.3.0**（內含 `edgeprotecttools.exe`）
4. **LLVM Embedded Toolchain for Arm v19.1.5**（`LLVM-ET-Arm-19.1.5-Windows-x86_64`，免費開源免授權；Voice ID 預編譯函式庫 `voiceid_llvm.a` / `voiceid_arm.a` 僅支援 LLVM 或 Arm Compiler，不支援 GCC）
5. **Python + `pyserial`**（用於開啟串口終端機 `miniterm`，或改用 MobaXterm / Tera Term）
6. **硬體設定（`KIT_PSE84_EVAL_EPC2`）**：
   - `BOOT SW` 撥至 **HIGH / ON**
   - `J20` 與 `J21` 保持 **NC（未連接）**（預設使用板載 PDM 麥克風 `P8_5` / `P8_6`）
   - USB-C 傳輸線接上板子的 **KitProg3（PROG）** 連接埠

---

## 三、Step 1：建立 ModusToolbox 專案並啟用 Voice ID

> **路徑長度警告**：Windows 有 260 字元路徑上限（`MAX_PATH`）。請使用短路徑（例如 `C:\nexus\Speaker_Recognition`）。

### 1.1 透過 `project-creator-cli` 下載與建立 `voice_id_app`
在 PowerShell 執行：
```powershell
mkdir C:\nexus\Speaker_Recognition
& "$env:USERPROFILE\ModusToolbox\tools_3.9\project-creator\project-creator-cli.exe" `
  --board-id KIT_PSE84_EVAL_EPC2 `
  --app-id mtb-example-psoc-edge-voice-assistant-deploy `
  --target-dir C:\nexus\Speaker_Recognition `
  --user-app-name voice_id_app `
  --use-modus-shell
```
完成後會自動建立 `voice_id_app/` 與獨立的 `mtb_shared/`。

### 1.2 啟用語者辨識功能 (`CONFIG_VOICE_ID`)
打開 `C:\nexus\Speaker_Recognition\voice_id_app\common.mk`，將預設關閉的 `CONFIG_VOICE_ID` 改為 `ENABLED`：
```makefile
# 預設為 Smart_Lights_Demo、TOOLCHAIN=LLVM_ARM、USE_AUDIO_ENHANCEMENT=ENABLED
CONFIG_VOICE_ID=ENABLED
```

### 1.3 指定 LLVM 工具鏈路徑
打開 `C:\nexus\Speaker_Recognition\voice_id_app\common_app.mk`，取消註解並將 `CY_COMPILER_LLVM_ARM_DIR` 指向本機 LLVM 安裝目錄（注意使用正斜線 `/`）：
```makefile
CY_COMPILER_LLVM_ARM_DIR?=C:/llvm/LLVM-ET-Arm-19.1.5-Windows-x86_64
```

### 1.4 編譯三核心韌體（CM33_s + CM33_ns + CM55）
使用 ModusToolbox 內建的 `modus-shell` 執行編譯：
```powershell
& "$env:USERPROFILE\ModusToolbox\tools_3.9\modus-shell\bin\bash.exe" -lc "cd /cygdrive/c/nexus/Speaker_Recognition/voice_id_app && make build -j8"
```
編譯成功後會於 `SMIF0MEM1`（16 MB Quad Flash）區段打包產出約 **4.4 MB** 的合併映像檔：
- 燒錄檔：`C:\nexus\Speaker_Recognition\voice_id_app\build\app_combined.hex`
- Flash Loader：`C:\nexus\Speaker_Recognition\voice_id_app\bsps\TARGET_APP_KIT_PSE84_EVAL_EPC2\config\GeneratedSource\PSE84_SMIF.FLM`

---

## 四、Step 2：獨立 EPSS 工作區與 16 MB Quad Flash Provisioning

> **為什麼需要獨立的 `epss_prov/`？**
> 如果你的開發板先前為了執行 `ELM` 已切換為 **64 MB Octal Flash**（CS0、寬度 8），直接燒錄預設編譯在 `SMIF0MEM1`（CS1、寬度 4）的 `voice_id_app` 會無法開機。在 `Speaker_Recognition/` 下建立獨立 `epss_prov/`，即可隨時無衝突地在兩種 Flash 模式之間來回切換。

### 2.1 初始化獨立工作區
```powershell
$EPT = "$env:USERPROFILE\Infineon\Tools\ModusToolbox-Edge-Protect-Security-Suite-2.3.0\tools\edgeprotecttools\bin\edgeprotecttools.exe"
mkdir C:\nexus\Speaker_Recognition\epss_prov
cd C:\nexus\Speaker_Recognition\epss_prov

# 若晶片為 B0（例如 Rev.: 0x21 (B0)）請加上 --rev b0
& $EPT -t pse8xs2 --rev b0 init
```
初始化生成的 `policy\policy_oem_provisioning.json` 預設即為 **16 MB Quad Flash** 設定：
```json
"external_flash": {
  "smif_chip_select": { "value": 1 },
  "smif_data_width":  { "value": 4 },
  "smif_data_select": { "value": 0 }
}
```

### 2.2 匯入或建立金鑰並寫入 Quad Flash Policy
- 若你之前已為同一塊開發板申請過 Development OEM 憑證，直接將原本的 `keys\*.pem` 與 `keys\oem_cert.bin` 複製到 `C:\nexus\Speaker_Recognition\epss_prov\keys\` 即可沿用，**不需重新送簽**。
- 若是全新開發板，請依 [ELM 手冊 Step 3](/platform/edge-ai/03-infineon-series/01-e84-dev-board/psoc-edge-e84-elm) 產生金鑰並透過 Infineon Signing Service 簽發 `oem_cert.bin`。

接著執行寫入：
```powershell
& $EPT -t pse8xs2 --rev b0 provision-device `
  -p policy/policy_oem_provisioning.json `
  --key keys/private0.pem `
  --ifx-oem-cert keys/oem_cert.bin
```
看到 **`PROVISIONING PASSED`** 即代表開發板已成功切回 **16 MB Quad SPI Flash** 模式！

---

## 五、Step 3：燒錄韌體至開發板

### 方法 A：CLI 指令燒錄（推薦）
```powershell
& "$env:USERPROFILE\ModusToolbox\tools_3.9\modus-shell\bin\bash.exe" -lc "cd /cygdrive/c/nexus/Speaker_Recognition/voice_id_app && make qprogram"
```
實測約 **30～40 秒** 即可完成寫入與校驗並自動重啟。

### 方法 B：使用 `mtb-programmer.exe` 圖形介面燒錄
1. 開啟 `C:\Infineon\Tools\ModusToolboxProgtools-2.0\mtb-programmer\mtb-programmer.exe`。
2. 選擇 **KitProg3** 並點 **Connect**。
3. 載入 `C:\nexus\Speaker_Recognition\voice_id_app\build\app_combined.hex`。
4. Flash Loader 選擇 `PSE84_SMIF.FLM`，點 **Program** 完成燒錄。

---

## 六、Step 4：串口實機操作（語者註冊、喚醒與辨識）

### 4.1 查詢 COM Port 並開啟終端機（`115200` baud, `8N1`）
先查詢 KitProg3 Primary USB-UART 編號（以下以 `COM<X>` 為例）：
```powershell
python -m serial.tools.list_ports -v
```
開啟獨立 PowerShell 視窗連線（注意鮑率為 **`115200`**）：
```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "python -m serial.tools.miniterm COM<X> 115200 --eol CRLF --raw"
```

### 4.2 開機初始化（首次開機注意事項）
按一下開發板 **Reset** 鍵後：
- 首次啟動時，`ifx_storage_read()` 會自動在外部 Flash 格式化 4 MB LittleFS 分區（`Formatting the block device...`），這段大約需要 **10～20 秒**，請耐心等待初始化完成。
- 初始化完成後會看到 `Voice Assistant initialized!`、`Enrolled Users: 0`、`Available Slots: 6`，且板載**藍色 LED 常亮**（代表進入等待喚醒詞狀態）。

### 4.3 按鍵與語音操作流程

1. **註冊語者（Enroll）**：
   - 按一下 **`USER BTN2`**，串口會顯示 `Voice ID - Enrolling User [0], Speak for approx ~ 10 seconds`。
   - 對著板載麥克風**連續、自然、不留白地說英文約 10 秒**（建議連續唸英文句子或指令），收滿 5 組 embeddings 後會自動存檔並印出 `Voice ID - User [0] enrolled.`。
   - 若要測試**多人辨識**，可再按一次 **`USER BTN2`** 由第二位測試者錄入 `User [1]`（最多支援 6 位，斷電後仍保留於 LittleFS）。
2. **語音喚醒與語者辨識（Verify）**：
   - 說出喚醒詞 **`"OK Infineon"`**，串口會印出 `Wake-word detected!`（藍燈轉為呼吸）。
   - **不要停頓超過 1 秒**，緊接著說出 `Smart_Lights_Demo` 清單中的英文指令，例如：
     - `switch on lights in the kitchen`
     - `turn on all lights`
     - `turn off lights in the living room`
   - 系統會同步輸出語者與指令解析結果：
     ```text
     Voice ID - Verifying User...
     Voice ID - Detected user is [0]
     Command detected: switch on lights in the kitchen

     Intent name: TurnOnLights
     Variable values: kitchen
     ```
3. **Push-To-Talk 快速測試（`USER BTN1`）**：
   - 按一下 **`USER BTN1`** 可跳過喚醒詞直接說指令，適合用來快速驗證麥克風收音與指令辨識是否正常。
4. **清除所有已註冊語者**：
   - 同時按下 **`USER BTN1` + `USER BTN2`**，即可清空所有已存檔的語者資料。
5. **安全退出串口**：
   - 切回英文輸入法後按 **`Ctrl + ]`** 即可退出 `miniterm`。

---

## 七、實測踩坑與常見問題排解 (Troubleshooting)

| 問題現象 | 可能原因 | 解決方式 |
| :--- | :--- | :--- |
| 編譯報錯 `supports only Arm and LLVM compilers` | 沿用了 ELM 的 `GCC_ARM` 設定 | 依 **Step 1.3** 改用 `TOOLCHAIN=LLVM_ARM` 並設定 `CY_COMPILER_LLVM_ARM_DIR` |
| 燒錄完成但串口完全沒輸出或卡住 | 板子仍處於先前 ELM 的 **64 MB Octal Flash** 模式 | 依 **Step 2** 在 `Speaker_Recognition\epss_prov` 執行 Quad Flash Provisioning（`CS1` / 寬度 `4`） |
| 串口顯示亂碼 | 沿用了 ELM 的 `1000000` baud | `voice_id_app` 預設鮑率為 **`115200` baud** |
| 喊 `"OK Infineon"` 後出現 `Pre Silence Timeout!` 或 `Command Timeout!` | 喚醒後停頓太久，或指令不在 82 句清單內（例如說成單數 `the light`） | 喊完喚醒詞後立即連續說出完整複數句型（如 `switch on lights in the kitchen` 或 `turn on all lights`） |
| 註冊後仍常判定 `Unknown user detected` | 註冊 10 秒期間留白過多，或喚醒後講話太短導致 3 秒（`48240` samples）驗證窗內多為靜音 | 清除後重新於正常講話距離**連續不斷句**錄滿 10 秒；喚醒後接較長的完整英文指令 |
| 按 `USER BTN1` 說指令也毫無反應 | 板載麥克風被遮蔽、或硬體曾改接為外接 J2 麥克風腳位 | 確認 `J20` 與 `J21` 為 NC 並對著板載 PDM 麥克風（`P8_5`/`P8_6`）測試 |
