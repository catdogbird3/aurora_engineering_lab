<script setup>
const prompt03 = `請執行現有 Build Script，檢查 Exit Code 與 Compiler Log。

如果編譯失敗，分析錯誤原因並提出最小修改，在核准的測試分支修正後重新編譯。

最多迭代五次。不得更換 Toolchain、刪除測試、關閉警告或修改正式分支來規避錯誤。

最後回報 Build Result、修改內容及產物位置。`
</script>

# DEMO 5–7：遠端 SSH、自動編譯與交付

## 08｜DEMO 5：遠端連線開發環境

當工程師出差、外出或無法進辦公室處理突發故障時，這套遠端開發工作流能直接派上用場。

### 工具選擇

| 工具 | 用途 |
| --- | --- |
| 公司 VPN | 進入公司核准的網路 |
| Remote Desktop | 操作公司電腦 |
| OpenSSH | 操作 Linux Server |
| VS Code Remote SSH | 遠端閱讀及編輯專案 |
| `tmux` | 避免 SSH 中斷造成工作階段消失 |
| SCP / SFTP | 傳輸編譯產物 |
| Git | 版本控制 |

### Step 1：確認公司電腦能連上 Server

在公司工作電腦的 Terminal 執行：

```bash
ssh dev@build-server
```

登入後確認環境：

```bash
hostname
whoami
pwd
git --version
gcc --version
```

### Step 2：設定 VS Code Remote SSH

安裝 **Remote - SSH** Extension，並依公司提供的連線資訊設定 SSH Config：

```ssh-config
Host company-build
    HostName build-server
    User dev
    Port 22
```

接著使用 VS Code 的 Command Palette：

`Remote-SSH: Connect to Host` → 選擇 `company-build`。

### Step 3：確認 AI Agent 的執行位置

::: danger 關鍵檢查點
VS Code 可以遠端開啟檔案，**不代表 AI Agent 的所有指令都一定在遠端執行**。
:::

讓 Agent 先執行以下指令，確認它所在的主機、工作目錄及 Git 狀態：

```bash
hostname
pwd
git status
```

同時務必確認 Agent 是否會將程式碼或 Log 傳送到外部模型服務，須符合公司資安規範。

### Step 4：使用 `tmux` 保持編譯工作階段

```bash
tmux new -s firmware-build
```

執行編譯後，可按下 `Ctrl+B`，再按 `D` 暫離（Detach）工作階段；重新連線時輸入：

```bash
tmux attach -t firmware-build
```

即使在外部網路不穩，也不會因為 SSH 斷線而中斷編譯流程。

### DEMO 5 操作畫面模擬（Remote-SSH 與 tmux 工作階段）

![DEMO 5 VPN Remote-SSH 連線與 tmux 防斷線示意](/courses/firmware-ai-workflow/demo5_remote_ssh_tmux.gif)

---

## 09｜DEMO 6：AI 自動編譯 Firmware

假設測試專案使用 `Makefile`，建立一個 `build.sh`：

```bash
#!/usr/bin/env bash

set -euo pipefail

mkdir -p logs

echo "[BUILD] Start"

make -j4 2>&1 | tee logs/build.log

echo "[BUILD] Success"

git rev-parse HEAD > logs/version.txt
```

執行權限與測試：

```bash
chmod +x build.sh
./build.sh
```

::: tip 為什麼要教 `set -euo pipefail`？
如果沒有 `pipefail`，當 `make -j4` 編譯失敗、但後面的 `tee logs/build.log` 正常寫入並回傳 `0` 時，整個管線會被誤判為 `Build Success`，導致 AI 與人眼都漏掉錯誤。
:::

<PromptCard
  title="Prompt 03｜自動編譯與修正"
  badge="Remote Build Loop"
  button-label="複製 Prompt"
  :prompt="prompt03"
/>

### DEMO 6 操作畫面模擬（pipefail 攔截與最小修補）

![DEMO 6 遠端 build.sh pipefail 攔截錯誤與 AI 修補示意](/courses/firmware-ai-workflow/demo6_remote_build.gif)

---

## 10｜DEMO 7：燒錄檔自動交付

端到端燒錄檔自動化交付七步驟流程：

<ArchitectureDiagram kind="delivery" />

### Build Server 產生 Checksum

```bash
cd build
sha256sum firmware.bin > firmware.bin.sha256
```

### 在公司工作電腦接收並驗證

```bash
scp company-build:/project/build/firmware.bin .
scp company-build:/project/build/firmware.bin.sha256 .
```

- **Linux 環境驗證**：

```bash
sha256sum -c firmware.bin.sha256
```

- **Windows 環境驗證**：可使用 PowerShell 的 `Get-FileHash` 計算並比對 SHA-256。

### 建議交付目錄設計

```text
Release/
└── WiFi_Hotfix/
    ├── firmware.bin
    ├── firmware.bin.sha256
    ├── build.log
    ├── test_report.txt
    ├── version.txt
    └── CHANGELOG.md
```

::: info 為什麼要打包完整交付目錄？
讓負責燒錄的同仁明確知道這個 `.bin` 對應哪個 Commit 版本、修改了什麼內容、以及通過了哪些測試，而不是收到一個來路不明的單一二進位檔。
:::

### DEMO 7 操作畫面模擬（跨主機 SCP 交付與 SHA-256 校驗）

![DEMO 7 燒錄檔 SHA-256 校驗與 SCP 自動交付示意](/courses/firmware-ai-workflow/demo7_artifact_delivery.gif)

