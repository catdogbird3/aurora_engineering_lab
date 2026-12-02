# 💻 兼顧共用與隱私：Windows 開機自動封鎖隱私網站教學

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`V5BS4zN3TJSf3sFhAjUYQg`）。
:::

### 💡 本教程達成的效果

1. 家人/小孩可以繼續使用你的 Windows 帳號，並在瀏覽器上觀看無廣告的 YouTube。
2. 只要任何人嘗試開啟 Google 相簿、Gmail 或雲端硬碟，瀏覽器會直接顯示「無法連上這個網站」，看起來就像網路斷線或 Google 伺服器故障。
3. 每次電腦開機時，系統會自動在背景執行鎖定，完全無痕、沒有任何黑畫面或警告視窗。
4. 你自己需要使用時，只需花 3 秒鐘執行腳本輸入密碼解鎖，用完後一鍵再次鎖定。

---

## 第一步：準備 Python 腳本

請在電腦的 **`D:\python\`** 資料夾中（若無此資料夾請自行建立），建立一個名為 **`block_privacy.py`** 的文字檔案，並將以下程式碼完整複製貼上後存檔：

```python
import platform
import os
import sys

# 判斷作業系統路徑
if platform.system() == 'Windows':
    hosts_path = r"C:\Windows\System32\drivers\etc\hosts"
else:
    hosts_path = "/etc/hosts"

# 雙重防護：同時阻擋 IPv4 和 IPv6 通道
redirect_ip_v4 = "127.0.0.1"
redirect_ip_v6 = "::1"

# ⚠️ 注意：hosts 檔案只能辨識「純網域」，絕對不能加上 http:// 或任何斜線路徑
websites_to_block = [
    "photos.google.com",
    "drive.google.com",
    "mail.google.com"
]

def block_websites():
    try:
        with open(hosts_path, 'r+') as file:
            content = file.read()
            for site in websites_to_block:
                # 檢查並寫入 IPv4 規則
                if f"{redirect_ip_v4} {site}" not in content:
                    file.write(f"{redirect_ip_v4} {site}\n")
                # 檢查並寫入 IPv6 規則
                if f"{redirect_ip_v6} {site}" not in content:
                    file.write(f"{redirect_ip_v6} {site}\n")
        print("✅ 成功：已封鎖 Google 相簿與信箱！")
    except PermissionError:
        print("❌ 錯誤：權限不足。請以「系統管理員身分」執行命令提示字元 (CMD)。")

def unblock_websites():
    try:
        with open(hosts_path, 'r+') as file:
            lines = file.readlines()
            file.seek(0)
            for line in lines:
                # 如果該行沒有包含我們要阻擋的網站，就保留寫入
                if not any(site in line for site in websites_to_block):
                    file.write(line)
            file.truncate() # 清除剩餘的舊內容
        print("✅ 成功：已解除封鎖！")
    except PermissionError:
        print("❌ 錯誤：權限不足。請以「系統管理員身分」執行命令提示字元 (CMD)。")

if __name__ == '__main__':
    # 接收排程器的背景執行指令 (開機自動靜默執行，不呼叫 pause 以免卡住)
    if len(sys.argv) > 1 and sys.argv[1] == 'block':
        block_websites()
        sys.exit()

    # 手動執行時的選單介面
    print("="*30)
    print(" 隱私守門員 - Hosts 修改工具")
    print("="*30)
    print("1. 🔒 封鎖隱私網站 (家人要用電腦前)")
    print("2. 🔓 解除封鎖網站 (你自己要用時)")
    print("="*30)
    
    choice = input("請選擇你要執行的動作 (1 或 2): ")

    if choice == '1':
        block_websites()
        input("\n處理完成，請按 Enter 鍵關閉視窗...")
    elif choice == '2':
        unblock_websites()
        input("\n處理完成，請按 Enter 鍵關閉視窗...")
    else:
        print("輸入無效。")
        input("\n請按 Enter 鍵關閉視窗...")

```

*注意：儲存檔案時，請確保文字編輯器的編碼選擇 **UTF-8**，以防中文註解變成亂碼。*

---

## 第二步：解除瀏覽器的阻擋限制（核心步驟）

現代瀏覽器預設會繞過系統底層的設定。必須將該功能關閉，防護網才會生效。

### 1. 關閉 Chrome 的安全 DNS

1. 打開 Chrome，點擊右上角「三個點」➔「**設定**」。
2. 點選左側「**隱私權和安全性**」➔「**安全性**」。
3. 往下滾動找到「**使用安全 DNS**」，將其**關閉（切換為灰色）**。

### 2. 清除瀏覽器深層快取

1. 在 Chrome 網址列輸入 `chrome://net-internals/#dns` 並按下 Enter。
2. 點擊畫面中的 **「Clear host cache」** 按鈕 2-3 次。
3. 將所有的 Chrome 視窗**完全關閉**。

---

## 第三步：設定 Windows 開機自動無痕鎖定

利用 Windows 內建的「工作排程器」，讓電腦在開機時自動以最高權限執行鎖定，且不會跳出任何黑色視窗。

1. **開啟工具：** 按下鍵盤 `Win` 鍵，搜尋「**工作排程器**」並開啟。
2. **建立新工作：** 在右側動作面板，點選「**建立工作...**」。
3. **【一般】標籤頁設定：**
* **名稱：** 輸入 `SystemNetworkUpdate`（或任何看起來像系統內建的名稱，防家人起疑）。
* **安全性選項：** 勾選「**以最高權限執行**」（此為避開權限跳窗的關鍵）。


4. **【觸發程序】標籤頁設定：**
* 點選「新增」。
* 開始工作選擇「**登入時**」，其餘保持預設，點擊確定。


5. **【動作】標籤頁設定：**
* 點選「新增」，動作保持「啟動程式」。
* **程式或指令碼：** 輸入 `pythonw`（使用 pythonw 可以在背景完全隱形執行）。
* **新增引數 (選項)：** 輸入 `"D:\python\block_privacy.py" block`（務必加上引號與空格後方的 block）。
* 點擊確定。


6. **【條件】標籤頁設定：**
* 取消勾選「只有在電腦使用 AC 電源時才啟動這個工作」，確保筆電沒插電時也能防護。


7. **儲存：** 點選確定儲存。若系統要求輸入密碼，請輸入你的 Windows 開機密碼（若無密碼則留空直接按確定）。

8. **重新開機** 

---

## 第四步：日常操作手冊

日常生活中，你只需要照著以下邏輯操作，即可完美維持隱私邊界：

### 🔒 當家人要使用電腦時

你不需要做任何事。因為在每次開機或重新登入時，系統就已經自動把大門鎖上了。家人打開 Chrome 可以順暢看 YouTube，但點進 Google 相簿或 Gmail 只會看到網路連線失敗。

### 🔓 當你自己需要使用隱私網站時

1. 點擊 Windows 開始功能表，搜尋 **`cmd`**（命令提示字元）。
2. 對著「命令提示字元」點擊右鍵，選擇「**以系統管理員身分執行**」。
3. 輸入指令：`python "D:\python\block_privacy.py"` 並按下 Enter。
4. 畫面上會出現選單，輸入 **`2`** 並按下 Enter。
5. **結果：** 網頁防護解除，你可以正常瀏覽你的相簿與信箱。

### 🔒 離開電腦、重新鎖上

在你準備把電腦移交回給家人前，有兩種方式重新鎖上：

* **方法 A (最快)：** 直接**重新開機**或**登出帳戶**，排程器會再次全自動鎖定。
* **方法 B (不關機鎖定)：** 再次以「系統管理員身分」打開 `cmd` 執行該程式，輸入 **`1`** 並按下 Enter，即可瞬間再度關上大門。

---

### 🛠️ 常見疑難排解

* **問題：輸入 2 解除封鎖後，網頁還是打不開？**
* *原因：* 電腦快取還留著斷線的記憶。
* *解法：* 以管理員身分打開 `cmd`，輸入 `ipconfig /flushdns` 並按 Enter 清除快取，再重新整理網頁即可。


* **問題：重開機後發現相簿沒有被自動鎖住？**
* *原因：* 系統找不到 `pythonw` 的路徑。
* *解法：* 打開工作排程器，編輯該工作的【動作】，將「程式或指令碼」欄位中的 `pythonw` 改為你電腦中 Python 安裝的絕對路徑（例如：`C:\Users\你的使用者名稱\AppData\Local\Programs\Python\Python310\pythonw.exe`）。
