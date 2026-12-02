# 在 Windows 上開始使用 profile.ps1

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`AJ8XuPQGRbeIaJZpJIn8ug`）。
:::

要在 Windows 上開始使用 `profile.ps1`，你可以把它想像成 PowerShell 的「自動執行檔」。每當你開啟 PowerShell 時，它會先跑一遍這個檔案裡的指令。

以下是針對新手的快速入門教學：

---

### 1. 檢查你的 Profile 路徑
PowerShell 預設已經幫你定義好了路徑，但檔案通常**還不存在**。請在 PowerShell 輸入：
```powershell
$PROFILE
```
你會看到類似 `C:\Users\你的名字\Documents\PowerShell\Microsoft.PowerShell_profile.ps1` 的路徑。

---

### 2. 建立設定檔
如果這是你第一次設定，請執行以下指令來自動建立資料夾與檔案：
```powershell
if (!(Test-Path -Path $PROFILE)) {
  New-Item -ItemType File -Path $PROFILE -Force
}
```

---

### 3. 開始編輯
你可以直接用 Notepad（記事本）開啟它：
```powershell
notepad $PROFILE
```
或者使用 VS Code：
```powershell
code $PROFILE
```

---

### 4. 推薦加入的常用功能
在打開的空白檔案中，你可以貼上以下範例來提升效率：

#### A. 設定別名 (Alias)
讓常用的指令變短。例如，用 `g` 代替 `git`，用 `..` 回到上層目錄：
```powershell
Set-Alias -Name g -Value git
function GoUp { cd .. }
Set-Alias -Name .. -Value GoUp
```

#### B. 自訂歡迎詞
每次打開視窗時，顯示一點個人風格或目前的日期：
```powershell
Write-Host "Hello! 今天是 $(Get-Date -Format 'yyyy-MM-dd')" -ForegroundColor Cyan
```

#### C. 常用路徑快捷鍵
如果你經常要切換到某個很深的專案資料夾，可以寫成 Function：
```powershell
function work { cd "C:\Users\YourName\Documents\Projects" }
```

---

### 5. 儲存並生效
儲存檔案後，回到 PowerShell 執行以下指令讓設定立即生效（或者直接重開 PowerShell）：
```powershell
. $PROFILE
```
*(注意：前面有一個「點」加上空格)*

---

### ⚠️ 重要：解決「禁止執行腳本」的問題
如果你看到紅字報錯，說「此系統上已停用指令碼執行」，這是 Windows 的安全保護。請以**管理員身分**開啟 PowerShell 並執行：
```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```
選 `[Y] 是` 即可。

---

### 進階小技巧
*   **模組化**：如果你安裝了像 `Oh My Posh` 這樣的終端機美化工具，通常也是把啟動指令寫在 `profile.ps1` 裡。
*   **跨平台**：如果你同時使用 PowerShell 5.1 (藍色視窗) 和 PowerShell 7 (黑色視窗)，它們的 `$PROFILE` 路徑是不一樣的，記得分別設定或做軟連結。
