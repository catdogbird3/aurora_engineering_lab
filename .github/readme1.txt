處理時間為 8s

我看完 Peter 的對話紀錄了。他的需求其實不是一般的 ChatGPT 教學，而是希望建立一套 AI Agent × 韌體開發 × 遠端編譯 × 自動化 Debug 的工程工作流。

他已經會使用 ChatGPT、Codex、Git、VS Code，也有一台 32 GB RAM、1 TB SSD 的新筆電，所以基本操作不用再花太多時間教。他真正想看的是，你如何讓 AI 從單純的程式碼顧問，進化成能實際操作開發環境的工程助手。

尤其是他提到的 Wi-Fi Driver 故障事件，就是這次客製化教學最適合使用的核心案例。

### Peter 專屬進階 AI 工程實戰講義

課程主題：AI-Assisted Firmware Development & Remote Debugging

建議安排 120～150 分鐘，以實際操作為主，理論為輔。整堂課圍繞同一個 Wi-Fi Driver 故障案例，不要把各種 AI 工具拆開來各自介紹。

### 01｜課程需求與學習目標

| Peter 的需求     | 現場教學內容                   |
| ------------- | ------------------------ |
| 進階 ChatGPT 操作 | Context Engineering、任務拆解 |
| AI 自動修改 Code  | Codex Agent              |
| AI 自動 Debug   | Terminal、Log、迭代修正        |
| Test Case 驗證  | 自動生成與執行測試                |
| 個人電腦連公司電腦     | 公司核准的 VPN／遠端桌面           |
| 連接公司 Server   | SSH、VS Code Remote SSH   |
| 遠端編譯 Firmware | Build Script、Toolchain   |
| 交付燒錄檔         | Artifact、SCP、Checksum    |
| 增加履歷競爭力       | AI 工程自動化實績               |

### 02｜最終要完成的系統架構

建議架構：實際連線方式依公司 IT 政策調整。

這個架構中，遠端連線、AI Debug、自動編譯是三個不同的技術問題，最後才把它們串起來。

### 03｜現場 DEMO 課程表

### 講師教學進度

0/8

環境確認與需求盤點

10 min

ChatGPT 與 Codex 進階操作

15 min

AI 閱讀大型專案

15 min

Wi-Fi Driver 自動 Debug

25 min

Test Case 自動生成

20 min

遠端 SSH 與編譯

25 min

燒錄檔自動交付

15 min

Git、回滾與履歷應用

15 min

預計總時間140 分鐘

### 04｜DEMO 1：ChatGPT 與 Codex 的專業用法

### 先教他工具的分工

| 功能          | ChatGPT | Codex Agent |
| ----------- | ------- | ----------- |
| 架構討論        | 適合      | 可以          |
| 技術分析        | 適合      | 可以          |
| 掃描專案        | 視檔案存取能力 | 適合          |
| 修改多個檔案      | 視工作環境   | 適合          |
| 執行 Terminal | 視工作環境   | 適合          |
| 自動編譯        | 視工作環境   | 適合          |
| 自動迭代 Debug  | 視工作環境   | 適合          |

### 現場操作

開啟 VS Code，進入測試專案，啟動 Codex，先不要讓 AI 修改程式。

Prompt 01｜建立專案理解

 複製

請先以唯讀方式分析目前專案，不要修改任何檔案。

找出專案架構、程式進入點、Wi-Fi Driver 初始化流程、連線狀態機、Build System、Toolchain、測試方式及可能的風險。

將結果整理成 ARCHITECTURE.md 的草稿，等待我確認後再寫入。

這個 DEMO 是要讓他看到，AI 可以先理解整個專案，而不只是分析單一 Function。

### 05｜DEMO 2：建立 AI 專案規則 AGENTS.md

這個我認為很值得教他，因為長期維護韌體專案時，不應該每次都重新向 AI 解釋開發規範。

```markdown
# Firmware Development Rules

## Coding Rules
- Follow the existing coding style.
- Do not modify public APIs without approval.
- Avoid unnecessary refactoring.
- Preserve hardware register settings.

## Build Rules
- Use the existing build script.
- Check the build exit code.
- Record all compiler errors.

## Debug Rules
- Reproduce the issue before modifying code.
- Add targeted debug logs when necessary.
- Identify the root cause.
- Apply the smallest possible fix.

## Validation
- Run existing tests.
- Add regression tests.
- Report tests that require real hardware.

## Security
- Do not upload proprietary source code.
- Do not access credentials or private keys.
- Do not deploy or flash without approval.
```

把它放在測試專案的根目錄，讓支援此規則檔的 Codex 在執行任務時參考。

### 06｜DEMO 3：Wi-Fi Driver 自動 Debug

建議你刻意準備一個有 Bug 的 C 語言專案，模擬 Wi-Fi 斷線後無法重新連線。

以下是教學用的簡化狀態機，並不是 Peter 公司實際的 Driver。

```c
typedef enum {
    WIFI_IDLE,
    WIFI_CONNECTING,
    WIFI_CONNECTED,
    WIFI_ERROR
} wifi_state_t;

static wifi_state_t state = WIFI_IDLE;

void wifi_connect(void)
{
    state = WIFI_CONNECTING;
}

void wifi_on_connected(void)
{
    state = WIFI_CONNECTED;
}

void wifi_on_disconnected(void)
{
    // BUG: Missing state transition
}

void wifi_process(void)
{
    if (state == WIFI_IDLE) {
        wifi_connect();
    }
}
```

當 Wi-Fi 斷線時，狀態仍然停留在 `WIFI_CONNECTED`，因此不會重新觸發連線。

### AI 自動 Debug 工作流程

Prompt 02｜自主 Debug

 複製

目前 Wi-Fi 斷線後無法自動重新連線。

請先重現問題，分析狀態機與相關程式碼，必要時加入 Debug Log。

建立可重現的 Test Case，確認修正前測試失敗，再進行最小範圍修改。自行執行編譯與測試，最多迭代五次。

若仍失敗或需要硬體操作，停止並回報。

最後提供 Root Cause、Git Diff、Build Result、Test Result 與剩餘風險。不得修改正式分支或部署。

這段應該會是 Peter 最有興趣的部分。你可以直接讓他看 AI 操作 Terminal、讀取錯誤訊息、修改程式，再重新執行測試的過程。

### 07｜DEMO 4：Test Case 與 AI Debug 的結合

Peter 有特別問過你，是使用 Test Case 驗證，還是直接使用 AI Debug。

其實進階做法是兩者結合：讓 AI 自己建立 Test Case，再利用 Test Case 驗證自己的修正。

| Test ID | 測試情境          | 預期結果             |
| ------- | ------------- | ---------------- |
| TC01    | Wi-Fi 初始化     | 正常進入連線流程         |
| TC02    | 正常連線          | CONNECTED        |
| TC03    | AP 突然斷線       | 進入重連流程           |
| TC04    | 密碼錯誤          | 正確回報錯誤           |
| TC05    | AP 暫時消失       | 依策略重試            |
| TC06    | 連續斷線 100 次    | 無異常狀態            |
| TC07    | 連線逾時          | Timeout Recovery |
| TC08    | 重複觸發 Callback | 狀態維持正確           |

### 預期 DEMO 畫面（模擬）

BEFORE FIX

\[PASS\] WiFi initialization

\[PASS\] Normal connection

\[FAIL\] Reconnect after disconnect

AFTER FIX

\[PASS\] WiFi initialization

\[PASS\] Normal connection

\[PASS\] Reconnect after disconnect

3 passed, 0 failed

可以依他的專案選擇 Unity Test Framework、CppUTest、GoogleTest 或原有測試框架。

要特別說明，Mock Test 通過不代表實際 Wi-Fi RF、硬體時序、Interrupt、DMA 都沒有問題，這些仍需要實機驗證。

### 08｜DEMO 5：遠端連線開發環境

這是他在機場遇到問題時，最想實現的功能。

### 工具選擇

| 工具                 | 用途                |
| ------------------ | ----------------- |
| 公司 VPN             | 進入公司核准的網路         |
| Remote Desktop     | 操作公司電腦            |
| OpenSSH            | 操作 Linux Server   |
| VS Code Remote SSH | 遠端閱讀及編輯專案         |
| tmux               | 避免 SSH 中斷造成工作階段消失 |
| SCP / SFTP         | 傳輸編譯產物            |
| Git                | 版本控制              |

### Step 1：確認公司電腦能連上 Server

在公司工作電腦的 Terminal 執行：

```bash
ssh peter@build-server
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

安裝 Remote - SSH Extension，並依公司提供的連線資訊設定 SSH Config。

```ssh-config
Host company-build
    HostName build-server
    User peter
    Port 22
```

接著使用 VS Code 的 Command Palette：

`Remote-SSH: Connect to Host`

選擇 `company-build`。

### Step 3：確認 AI Agent 的執行位置

這個非常重要，因為 VS Code 可以遠端開啟檔案，不代表 AI Agent 的所有指令都一定在遠端執行。

讓 Agent 執行：

```bash
hostname
pwd
git status
```

確認它所在的主機、工作目錄及 Git 狀態。

另外也要確認 Agent 是否會將程式碼或 Log 傳送到外部模型服務。

### Step 4：使用 tmux 保持編譯工作階段

```bash
tmux new -s firmware-build
```

執行編譯後，可以按下 `Ctrl+B`，再按 `D` 離開工作階段。

重新連線時：

```bash
tmux attach -t firmware-build
```

這樣即使 Peter 在外面網路不穩，也比較不容易因 SSH 斷線而中斷工作。

### 09｜DEMO 6：AI 自動編譯 Firmware

假設測試專案使用 Makefile，建立一個 `build.sh`。

```bash
#!/usr/bin/env bash

set -euo pipefail

mkdir -p logs

echo "[BUILD] Start"

make -j4 2>&1 | tee logs/build.log

echo "[BUILD] Success"

git rev-parse HEAD > logs/version.txt
```

執行：

```bash
chmod +x build.sh
./build.sh
```

`pipefail` 的用途也可以順便教他，避免 `make` 編譯失敗，但因為後面的 `tee` 成功而被誤判為 Build Success。

Prompt 03｜自動編譯與修正

 複製

請執行現有 Build Script，檢查 Exit Code 與 Compiler Log。

如果編譯失敗，分析錯誤原因並提出最小修改，在核准的測試分支修正後重新編譯。

最多迭代五次。不得更換 Toolchain、刪除測試、關閉警告或修改正式分支來規避錯誤。

最後回報 Build Result、修改內容及產物位置。

### 10｜DEMO 7：燒錄檔自動交付

Peter 最終希望做到：

1

AI 修正 Wi-Fi Driver

2

Server 自動編譯

3

自動測試與驗證

4

產生 Firmware Binary

5

建立版本資訊與 Checksum

6

傳送至公司電腦指定目錄

7

通知同仁進行燒錄測試

在 Build Server 產生 Checksum：

```bash
cd build
sha256sum firmware.bin > firmware.bin.sha256
```

在公司工作電腦執行：

```bash
scp company-build:/project/build/firmware.bin .
scp company-build:/project/build/firmware.bin.sha256 .
```

Linux 環境可使用：

```bash
sha256sum -c firmware.bin.sha256
```

Windows 則可以使用 PowerShell 的 `Get-FileHash` 計算並比對 SHA-256。

建議交付目錄設計如下：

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

讓同仁知道這個燒錄檔是什麼版本、修改了什麼、哪些測試已經通過，而不是只收到一個來路不明的 `.bin`。

### 11｜DEMO 8：Git 版本控制與緊急修復

既然 Peter 已經會 Git，就不用再教基本概念，直接教他如何搭配 AI 進行 Hotfix。

```bash
git status
git switch -c hotfix/wifi-reconnect
```

AI 完成修改後：

```bash
git diff
git diff --check
git status
```

人工確認後才 Commit：

```bash
git add <reviewed-files>
git commit -m "Fix WiFi reconnect state transition"
```

如果同事改壞了程式，也可以教他使用 `git bisect` 找出導致問題的 Commit，搭配可重現的測試腳本進行定位。

不要讓 AI 直接修改正式分支、Force Push 或自行發布量產版本。

### 12｜進階：AI 自動化成熟度

Lv.1　AI 問答助手

解釋語法、分析單一 Function

Lv.2　AI Coding Assistant

推測目前

生成程式碼、協助修改

Lv.3　AI Coding Agent

操作專案、Terminal、Build

Lv.4　AI Debug Agent

自動重現、修正、測試與迭代

Lv.5　AI Engineering Workflow

課程目標

串接遠端環境、驗證、版本與交付

依照他的描述，我推測他目前大約在 Level 2～3，而他想學的是 Level 4～5。

### 13｜上課前請 Peter 準備的東西

課前環境檢查

0/9

確認公司 VPN／遠端桌面可正常連線

確認個人筆電可依規定遠端操作公司電腦

確認公司電腦可 SSH 連線 Build Server

準備既有的 Build Command 或 Build Script

確認 ChatGPT、Codex、VS Code 可正常使用

確認公司是否允許 AI 存取原始碼及 Log

準備不含機密的測試專案

準備一個已知的 Bug 或 Compiler Error

確認燒錄檔格式及交付目錄

 複製準備清單給 Peter

### 14｜可以直接傳給 Peter 的課前訊息

大哥～我有針對你上次提到的 Wi-Fi Driver 問題規劃一套進階 AI 工程實戰教學。

到時候會 Demo：

① Codex 自動分析大型專案
② AI 自動修改、編譯及 Debug
③ 自動建立 Test Case 與驗證
④ VS Code 遠端連線 Server
⑤ 遠端編譯及燒錄檔交付
⑥ Git 與 AI 自動化開發流程

想先確認一下，你們公司的 Server 是 Linux 嗎？平常是用 Makefile、CMake 還是其他編譯工具？遠端連線是透過 VPN 還是遠端桌面呢？

另外也確認一下公司是否允許使用外部 AI 分析 Source Code，我們可以先用非機密的測試專案來 Demo，這樣比較安心～

到時候一起交流進階玩法😊

### 15｜如何轉化成履歷競爭力

他有提到想換工作，也希望能在履歷上呈現專業 AI 使用能力。

等他真的完成上述工作流後，就可以將實績寫成：

AI-Assisted Firmware Engineering

* Integrated AI coding agents into firmware development and debugging workflows.

* Established automated build and regression testing processes.

* Implemented remote firmware development and controlled artifact delivery.

* Applied AI-assisted root cause analysis and Git-based hotfix management.

如果能再量化 Debug 時間、編譯成功率、測試覆蓋率及人工操作時間的改善，就更有說服力。

### 16｜我建議你現場採用的教學策略

你不需要特別去研究 Peter 公司的 Wi-Fi Driver 底層技術。他熟悉 Wi-Fi，你熟悉 AI 工程開發，剛好是互補的。

### 你負責

AI Agent 操作

Prompt Engineering

自動化 Debug

Context 管理

測試與工作流設計

### Peter 負責

Wi-Fi Driver 知識

公司 Server 環境

Toolchain 與 SDK

硬體驗證

公司權限及資安確認

目前這份講義是依照他的對話需求規劃的，Linux Server、Makefile、SSH 都是暫定教學環境，尚未確認他公司的實際配置，也沒有在他的電腦上實測過。另外，他表示自己有遠端連線權限，但這不等同於有權將公司機密交給外部 AI 或第三方閱覽，這部分要分開確認。

我最推薦你在赴約前，自己先建立一套 Wi-Fi Driver 模擬專案，刻意植入幾個 Bug，搭配 Git、Makefile、Test Case、AGENTS.md 及自動化 Build Script。

這樣即使餐廳網路不穩、公司 Server 連不上，或公司不允許使用外部 AI，你仍然有一套完整的實戰案例可以教，而不是現場兩個人一起研究為什麼環境跑不起來 😂
