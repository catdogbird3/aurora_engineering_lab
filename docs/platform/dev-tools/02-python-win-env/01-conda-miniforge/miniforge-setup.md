# Miniforge 環境架設指南：完全避開 Anaconda 商用授權風險

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`wKRNfDTpS7ygn7ubSMamyQ`）。
:::

本指南旨在幫助開發者快速安裝 **Miniforge**，這是一個完全免費、開源且預設使用 **conda-forge** 頻道的環境管理工具，適合在企業環境中替代 Anaconda 使用。

---

## 1. 為什麼選擇 Miniforge？
* **完全免費**：不受 Anaconda 公司針對 200 人以上企業的收費限制。
* **社群維護**：預設使用 `conda-forge` 頻道，套件更新速度快且相依性管理更優。
* **輕量化**：只包含最核心的套件，不會安裝大量無用的預設軟體。

---

## 2. 下載與安裝

### 下載連結
請至 [Miniforge Release Stats](https://tooomm.github.io/github-release-stats/?username=conda-forge&repository=miniforge) 找到對應版本下載：
* **Windows 使用者**：選擇 `Miniforge3-Windows-x86_64.exe`。

### 安裝注意事項
1. **Install for**：建議選擇 `Just Me`。
2. **Advanced Options**：
   * **強烈建議勾選**：`Add Miniforge3 to my PATH environment variable`。這能讓你在任何命令提示字元 (CMD) 或 PowerShell 直接使用 `conda` 指令。
   * **建議勾選**：`Register Miniforge3 as my default Python`。

---

## 3. 初始設定 (必做)

安裝完成後，請打開 **Miniforge Prompt** (或 Windows Terminal)，執行以下指令確保徹底封鎖商用頻道：

```bash
# 1. 確保優先使用 conda-forge
conda config --add channels conda-forge

# 2. 徹底禁用 Anaconda 的預設收費頻道 (defaults)
conda config --set channel_priority strict
conda config --add channels nodefaults

# 3. 檢查設定結果
conda config --show channels
```
