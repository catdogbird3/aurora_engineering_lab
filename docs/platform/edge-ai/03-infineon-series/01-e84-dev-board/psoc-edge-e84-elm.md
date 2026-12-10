---
title: "PSOC™ Edge E84 本地端語言模型 (ELM) 零基礎實戰手冊"
description: "從 GitHub SAML SSO 授權、ModusToolbox 專案建立、64 MB Octal Flash Provisioning、燒錄到串口實測的完整一步步新手指南"
---

# PSOC™ Edge E84 本地端語言模型 (ELM) 零基礎實戰手冊

本教學帶你從零開始，在 Windows 環境於 **Infineon PSOC™ Edge E84 (`KIT_PSE84_EVAL_EPC2`)** 上跑起 **Nexus ELM（6.5M Edge Language Model）+ STT（Speech-to-Text）** 本地端對話 AI——完全離線、無需網路或雲端 API，直接在 MCU 與 Arm® Ethos™-U55 NPU 上執行。

![Nexus ELM 實機操作示範](/edge-ai/psoc-edge-elm/elm_demo.gif)

---

## 一、整個工作區資料夾結構總覽 (`ELM/`)

完成所有建置後，你的 `ELM` 工作區目錄結構如下：

| 目錄 / 檔案 | 說明 | 新手是否需手動修改 |
| :--- | :--- | :--- |
| `psoc-edge-stt-elm/` | 官方原始韌體範本（含 `CM33_s`、`CM33_ns`、`CM55` 與模型檔） | ❌ 保留作範本即可 |
| `elm_app/` | 透過 `project-creator-cli` 匯入產生的**完整可編譯專案** | ✅ 編譯與燒錄主目錄 |
| `elm_app/bsps/` | 板級支援包（含 `design.cyqspi` 與 `PSE84_SMIF.FLM`） | ❌ 自動產生 |
| `elm_app/build/` | 編譯輸出目錄（最終燒錄檔為 `app_combined.hex`） | ❌ 自動產生 |
| `mtb_shared/` | ModusToolbox 共用驅動與函式庫（FreeRTOS、TFLM、PDL 等） | ❌ 自動下載 |
| `epss_prov/` | **Octal Flash Provisioning 工作區**（金鑰、CSR、Policy） | ✅ 首次燒錄前必做 |
| `docs/` | 原廠操作與微調說明文件 | 📖 參考閱讀 |
| `config/`、`fixtures/`、`scripts/` | `nexus-web` GUI 與微調腳本設定 | ⚙️ 進階微調才需使用 |
| `start.ps1` / `start.sh` | Nexus Web UI 啟動腳本 | ▶️ 選用 |
| `demo/` | 本機實機錄製的示範動圖與教學影片 | 🎬 教學展示 |

> **安全提醒**：`epss_prov/keys/` 內的 `.pem` 私鑰與簽發憑證屬於開發環境機密資產，**切勿上傳至公開 GitHub**。

---

## 二、事前環境與軟體準備

開始前請確認已安裝下列工具（建議安裝於預設路徑或 `C:\Users\<YOUR_USER>\Infineon\Tools`）：

1. **ModusToolbox™ 3.7 或以上**（本教學實測為 `tools_3.9`）
2. **ModusToolbox™ Programming Tools 2.0**（內含 `mtb-programmer.exe` 與 `openocd.exe`）
3. **ModusToolbox™ Edge Protect Security Suite (EPSS) 2.3.0**（內含 `edgeprotecttools.exe`）
4. **ARM GNU Toolchain (`mtb-gcc-arm-eabi` 14.2.1)**
5. **Python + `pyserial`**（用於開啟串口終端機 `miniterm`，或改用 MobaXterm / Tera Term）
6. **硬體設定（`KIT_PSE84_EVAL_EPC2`）**：
   - `BOOT SW` 撥至 **HIGH / ON**
   - `J20` 與 `J21` 保持 **NC（未連接）**
   - USB-C 傳輸線接上板子的 **KitProg3（PROG）** 連接埠

---

## 三、Step 1：授權 GitHub SAML SSO 並 Clone 專案

> **路徑長度警告**：Windows 有 260 字元路徑上限（`MAX_PATH`）。請將專案放在**短路徑**（例如 `D:\Firmware\Infineon\ELM` 或 `C:\nexus\ELM`），避免編譯時出現 `file not found`。

### 1.1 若遇到 GitHub 403 / SAML SSO 錯誤
若 `git clone` 出現：
`The 'Infineon' organization has enabled or enforced SAML SSO. To access this repository, you must re-authorize the OAuth Application 'Git Credential Manager'.`

請依以下兩步解除：
1. 在瀏覽器登入 GitHub → **Settings → Applications → Authorized OAuth Apps → Git Credential Manager** → 確認 **Infineon** 組織已點選 **Authorize**。
2. 在終端機登出舊快取並重新登入（將 `<YOUR_GITHUB_ID>` 換成你的帳號）：
   ```powershell
   git-credential-manager github logout <YOUR_GITHUB_ID>
   git-credential-manager github login
   ```

### 1.2 Clone 官方專案
```powershell
git clone https://github.com/Infineon/nexus-conversational-ai-psoc-edge.git D:\Firmware\Infineon\ELM
```

---

## 四、Step 2：建立 ModusToolbox 專案並編譯韌體

`psoc-edge-stt-elm/` 只是專案範本，必須透過 `project-creator-cli` 匯入並補齊 BSP 與函式庫後才能編譯。

### 2.1 產生可編譯專案 `elm_app`
在 PowerShell 執行（請依實際工具版本調整路徑）：
```powershell
& "$env:USERPROFILE\ModusToolbox\tools_3.9\project-creator\project-creator-cli.exe" `
  --board-id KIT_PSE84_EVAL_EPC2 `
  --app-path D:\Firmware\Infineon\ELM\psoc-edge-stt-elm `
  --target-dir D:\Firmware\Infineon\ELM `
  --user-app-name elm_app `
  --use-modus-shell
```
完成後會自動生成 `elm_app/`、`elm_app/bsps/TARGET_APP_KIT_PSE84_EVAL_EPC2/` 與 `mtb_shared/`。

### 2.2 指定 GCC 工具鏈路徑
打開 `D:\Firmware\Infineon\ELM\elm_app\common_app.mk`，將 `CY_COMPILER_GCC_ARM_DIR` 指向本機的 `14.2.1/gcc`（注意使用正斜線 `/`）：
```makefile
CY_COMPILER_GCC_ARM_DIR?=C:/Users/<YOUR_USER>/Infineon/Tools/mtb-gcc-arm-eabi/14.2.1/gcc
```

### 2.3 編譯三核心韌體（CM33_s + CM33_ns + CM55）
使用 ModusToolbox 內建的 `modus-shell` 執行編譯：
```powershell
& "$env:USERPROFILE\ModusToolbox\tools_3.9\modus-shell\bin\bash.exe" -lc "cd /cygdrive/d/Firmware/Infineon/ELM/elm_app && make build -j8"
```
編譯成功後會產出最終合併燒錄檔：
- `D:\Firmware\Infineon\ELM\elm_app\build\app_combined.hex`
- Flash Loader：`D:\Firmware\Infineon\ELM\elm_app\bsps\TARGET_APP_KIT_PSE84_EVAL_EPC2\config\GeneratedSource\PSE84_SMIF.FLM`

---

## 五、Step 3：64 MB Octal Flash Provisioning（關鍵步驟！）

> **為什麼這一步一定要做？**
> 開發板出廠預設使用 **16 MB Quad SPI Flash**（Chip Select 1、資料寬度 4），而 ELM 模型與 STT 模型合計超過 12 MB，必須使用 **64 MB Octal SPI Flash**（Chip Select 0、資料寬度 8）。若未做 Octal Provisioning，即使燒錄成功也無法正常從外部 Flash 開機。

### 3.1 查詢晶片版本與 Lifecycle
將板子接上電腦，執行 `edgeprotecttools` 查詢晶片狀態：
```powershell
$EPT = "$env:USERPROFILE\Infineon\Tools\ModusToolbox-Edge-Protect-Security-Suite-2.3.0\tools\edgeprotecttools\bin\edgeprotecttools.exe"
& $EPT -t pse8xs2 device-info
```
請特別記下輸出中的 **Rev**（例如 `Rev.: 0x21 (B0)`）與 **Life Cycle**（例如 `DEVELOPMENT`）。
> **注意**：`edgeprotecttools` 預設針對 `b1` 版本；若你的板子是 **B0**，後續所有指令都必須加上 **`--rev b0`**。

### 3.2 初始化 EPSS 工作區與建立金鑰 / CSR
```powershell
mkdir D:\Firmware\Infineon\ELM\epss_prov
cd D:\Firmware\Infineon\ELM\epss_prov

# 1. 初始化工作區（若晶片為 B0 請加 --rev b0）
& $EPT -t pse8xs2 --rev b0 init

# 2. 建立兩組 OEM ECDSA-P256 金鑰對
& $EPT create-key --key-type ecdsa-p256 -o keys/private0.pem keys/public0.pem
& $EPT create-key --key-type ecdsa-p256 -o keys/private1.pem keys/public1.pem

# 3. 產生 Development 類型 CSR（--cert-type development 可保持板子未來仍可重複切換）
& $EPT -t pse8xs2 --rev b0 oem-csr `
  --public-key-0 keys/public0.pem `
  --public-key-1 keys/public1.pem `
  --sign-key-0 keys/private0.pem `
  --sign-key-1 keys/private1.pem `
  --oem "<YOUR_ORG_NAME>" `
  --project "Nexus_ELM" `
  --project-number "0001" `
  --cert-type development `
  -o packets/oem_csr.bin
```

### 3.3 透過 Infineon Signing Service 簽發憑證
1. 打開瀏覽器前往 **Infineon Edge Protect Signing Service**：`https://osts.infineon.com/epss/home` 並登入。
2. 點選 **`+ Upload New Certificate Request`**。
3. **MCU Revision** 選擇 **`PSOC Edge E8x2/E8x3/E8x5/E8x6`**。
4. 上傳剛剛產生的 `D:\Firmware\Infineon\ELM\epss_prov\packets\oem_csr.bin` 並送出。
5. 下載簽發後的 `.bin` 憑證，儲存為 `D:\Firmware\Infineon\ELM\epss_prov\keys\oem_cert.bin`。

### 3.4 修改 Policy 為 Octal Flash 並執行 Provisioning
編輯 `D:\Firmware\Infineon\ELM\epss_prov\policy\policy_oem_provisioning.json`，找到 `external_flash` 區塊並修改如下：
```json
"external_flash": {
  "smif_chip_select": { "value": 0 },
  "smif_data_width":  { "value": 8 },
  "smif_data_select": { "value": 0 }
}
```
接著執行寫入（一次性設定）：
```powershell
& $EPT -t pse8xs2 --rev b0 provision-device `
  -p policy/policy_oem_provisioning.json `
  --key keys/private0.pem `
  --ifx-oem-cert keys/oem_cert.bin
```
看到 **`PROVISIONING PASSED`** 即代表開發板已成功切換至 **64 MB Octal Flash** 模式！

> **如何切回 16 MB Quad Flash？**
> 若之後要跑預設為 Quad Flash 的其他專案（例如音訊 AEC），只要把上面 Policy 改回 `smif_chip_select: 1`、`smif_data_width: 4`，用同一組 `private0.pem` 與 `oem_cert.bin` 再執行一次 `provision-device` 即可。

---

## 六、Step 4：燒錄韌體至開發板

提供兩種燒錄方式（擇一即可）：

### 方法 A：CLI 指令燒錄（推薦）
```powershell
& "$env:USERPROFILE\ModusToolbox\tools_3.9\modus-shell\bin\bash.exe" -lc "cd /cygdrive/d/Firmware/Infineon/ELM/elm_app && make qprogram"
```
燒錄約需 3～4 分鐘，完成後會自動驗證並重啟開發板。

### 方法 B：使用 `mtb-programmer.exe` 圖形介面燒錄
1. 開啟 `C:\Infineon\Tools\ModusToolboxProgtools-2.0\mtb-programmer\mtb-programmer.exe`。
2. 選擇 **KitProg3** 裝置並點 **Connect**。
3. 點 **Open** 載入 `D:\Firmware\Infineon\ELM\elm_app\build\app_combined.hex`。
4. Flash Loader 選擇 `D:\Firmware\Infineon\ELM\elm_app\bsps\TARGET_APP_KIT_PSE84_EVAL_EPC2\config\GeneratedSource\PSE84_SMIF.FLM`。
5. 點 **Program** 開始燒錄。

---

## 七、Step 5：開啟串口並操作 ELM（文字 + STT 語音）

### 5.1 查詢正確的 COM Port
接上 KitProg3 USB 後，先確認 **KitProg3 Primary USB-UART** 對應的 COM Port 編號（本機範例為 `COM18`）：
```powershell
python -m serial.tools.list_ports -v
```

### 5.2 開啟串口終端機（`1000000` baud, `8N1`）
使用 Python `miniterm`（建議在**獨立 PowerShell 視窗**開啟，避免在 IDE 內建終端機 ConPTY 下 `--raw` 卡住）：
```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "python -m serial.tools.miniterm COM18 1000000 --eol CRLF --raw"
```
*(若使用 MobaXterm / Tera Term：選 Serial、`COM18`、Speed 手動填入 `1000000`、`8N1`、Flow control `None`。)*

### 5.3 實機操作與退出
1. 開啟後按一次開發板 **Reset** 鍵（或按 **Enter**），會看到：
   - `Initialising ELM engine ... OK (libifx_elm 1.0.0.1)`
   - `Initialising speech-to-text engine ... OK (libifx_stt 1.0.0.1)`
   - `Ready!` 與 `[You] You:` 提示字元。
2. **文字對話**：在 `You:` 後直接輸入英文提問（例如 `Tell me a short story about a brave little robot.`）按 **Enter**，裝置即會串流輸出故事與 `TTFT` / `Decode TPS` 數據。
3. **語音輸入（STT）**：按一下開發板 **`BTN1`** 開始錄音（對著板載 `MIC` 說英文），再按一次 **`BTN1`** 結束錄音，系統會自動轉文字並觸發 ELM 生成故事。
4. **正確退出**：
   - 先輸入 `quit` 按 Enter 結束板子對話迴圈（會印出 `Goodbye!`）。
   - 再切回**英文輸入法**按 **`Ctrl + ]`**（或直接關閉獨立視窗）即可退出 `miniterm`。

### 5.4 提示詞實測技巧：單字 vs 完整句子（6.49M 微模型特性）
實測發現，這顆 6.49M 參數的 INT4 微模型在輸入前會先串接系統提示詞與對話模板（單字輸入實際 `Prompt Tokens` 即達 `27`）：
- 若只輸入單字（例如 `bird` 或 `cat`），主題權重太低，模型容易滑回訓練集中最常見的故事開頭（例如 *Tim and Mr. Bear*）。
- 改輸入**完整句子**（例如 `Tell me a short story about a little blue bird.`，`Prompt Tokens = 38`）後，模型即可穩定圍繞小藍鳥生成完整故事（實測 `TTFT = 1.1s`、`Decode TPS = 13.18 tok/s`）。
- 若要重置多輪對話上下文或微調輸出收斂程度，可使用內建斜線指令：`/reset`、`/params`、`/set temperature 0.3`。

![ELM 單字與完整句子提示詞實測對比](/edge-ai/psoc-edge-elm/elm_prompt_comparison.png)

---

## 八、常見問題排解 (Troubleshooting)

| 問題現象 | 可能原因 | 解決方式 |
| :--- | :--- | :--- |
| `make build` 找不到 GCC 編譯器 | `common_app.mk` 未指定工具鏈路徑 | 確認 `CY_COMPILER_GCC_ARM_DIR` 已設為實際 `mtb-gcc-arm-eabi/14.2.1/gcc` |
| `edgeprotecttools` 報錯不支援目標或驗證失敗 | 晶片為 `B0` 但未加 `--rev b0` | 指令加上 `-t pse8xs2 --rev b0` |
| 燒錄完成但串口完全沒輸出或開機卡住 | 開發板仍處於出廠 **16 MB Quad Flash** 模式 | 依 **Step 3** 完成 **64 MB Octal Flash Provisioning** |
| 串口印出亂碼 | Baud rate 設成 `115200` | ELM 韌體預設為 **`1000000` baud (1 Mbps)** |
| `miniterm` 在 IDE 內建終端機卡死或 `Ctrl + ]` 無法退出 | ConPTY 下 `--raw`／`--exit-char 3` 衝突，或中文輸入法送出全形 `】` | 改用獨立 PowerShell 視窗／MobaXterm 開啟，退出時切回英文輸入法按 `Ctrl + ]` |
| 輸入單字（如 `bird`、`cat`）卻生成不相干故事 | 6.49M 微模型單字權重不足，被預設先驗蓋過 | 改用完整英文句子提示（例如 `Tell me a short story about a little blue bird.`）並適時使用 `/reset` |
