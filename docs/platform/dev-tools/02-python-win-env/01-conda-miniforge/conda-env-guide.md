# Conda 環境管理詳細教學筆記

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`b-GdgZ-OR4isVPkqkK22tw`）。
:::

## Conda 環境管理詳細教學--新手攻略ing

這份筆記將手把手帶你完成：

1. 查看與管理環境
2. 匯出環境（產生 YAML 檔）
3. 還原環境（透過 YAML 安裝）
4. 更新與移除環境
5. 常見問題與解決技巧

---

### 一、查看與管理環境

1. **列出所有環境**

   ```bash
   conda env list        # 或 conda info --envs
   ```

   你會看到：

   ```text
   base                  *  C:\Users\你的帳號\anaconda3
   myenv                    D:\專案\環境資料夾\.conda
   ```

   * `*` 表示目前正在使用的環境。
   * 可使用路徑或名稱來標記環境。

2. **創建新環境（可選）**

   ```bash
   conda create -n myenv python=3.10 numpy pandas
   ```

   * `-n myenv`：環境名稱是 `myenv`；
   * `python=3.10 numpy pandas`：同時安裝 Python 3.10、NumPy、Pandas。

3. **啟動／切換環境**

   ```bash
   conda activate myenv
   # 或者使用路徑：
   conda activate D:/專案/環境資料夾/.conda
   ```

4. **列出環境內安裝的套件**

   ```bash
   conda list
   ```

   * 會顯示所有套件名稱與版本，幫助你確認安裝內容。

---

### 二、匯出環境（產生 `environment.yml`）
若你的專案已經在某環境中完成設定，想分享給別人或備份：

1. **進入專案資料夾**

   ```bash
   cd D:/專案/環境資料夾/        # 根據你的資料夾路徑調整
   ```

2. **啟動該環境**

   ```bash
   conda activate ./.conda    # 或 conda activate myenv
   ```

3. **匯出完整環境**

   ```bash
   conda env export --prefix . > environment.yml
   ```

   或者使用環境名稱：

   ```bash
   conda env export -n myenv > environment.yml
   ```

   > `environment.yml` 會包含：環境名稱、channels、所有依賴套件及版本。

4. **匯出精簡版（僅手動安裝過的套件）**

   ```bash
   conda env export --from-history > environment_history.yml
   ```

   > 文件只列出你透過 `conda install` 或 `pip install` 安裝的套件，檔案更精簡。

---

### 三、還原環境（透過 YAML 安裝）

在新電腦或新資料夾，透過剛才產出的 `environment.yml`，即可重現相同環境：

1. **將 `environment.yml` 複製到新機器**

   * 使用 Git、雲端硬碟或檔案複製。
2. **進入該資料夾**

   ```bash
   cd /path/to/project
   ```
3. **創建環境**

   ```bash
   conda env create -f environment.yml
   ```

   > Conda 將自動讀取 YAML 內容，建立同名環境並安裝所有套件。
4. **啟動新環境**

   ```bash
   conda activate <environment_name>
   ```
5. **驗證安裝**

   ```bash
   conda list
   ```

---

### 四、更新與移除環境

1. **以 `environment.yml` 更新現有環境**

   ```bash
   conda env update -f environment.yml  # 更新套件或新增依賴
   ```
2. **移除環境**

   * 依名稱移除：

     ```bash
     conda env remove -n myenv
     ```
   * 依路徑移除：

     ```bash
     conda env remove --prefix D:/專案/.conda
     ```

---

### 五、常見問題與解決技巧

* **找不到 channels 或相依性衝突**：

  ```bash
  conda env create -f environment.yml --override-channels
  ```

  手動編輯 `environment.yml` 中的 `channels:` 區塊，只保留必要來源。

* **環境太大、不想備份全部套件**：

  * 使用 `--from-history` 匯出精簡版。
  * 或手動刪除 YAML 中不需的套件行。

* **離線安裝**：

  * 在能上網的機器上，使用 `conda pack` 打包環境，移到無網路機器解壓即可。

* **快速檢查環境**：

  ```bash
  conda info --envs   # 列出環境與路徑
  conda list          # 列出當前環境套件
  ```

---

> 完整掌握後，你就能輕鬆管理、分享、備份與還原 Conda 環境！
