# 1. 這份要學什麼？

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`BfxL_aVaStKbafw-lE4tyQ`）。
:::

這份會補你做 GUI 最常用的幾個核心：

* `Label` 文字顯示
* `Button` 按鈕
* `Entry` 單行輸入框
* `Text` 多行文字框
* `Checkbutton` 核取方塊
* `Radiobutton` 單選按鈕
* `Combobox` 下拉選單
* `messagebox` 跳出提示視窗
* 事件綁定
* 變數控制
* 小型實戰範例

這些學完，你就不只是「會開視窗」，而是已經能做出像樣的小工具了。

---

# 2. Tkinter GUI 的基本骨架

先把基本結構記熟：

```python
import tkinter as tk

window = tk.Tk()
window.title("我的GUI")
window.geometry("400x300")

window.mainloop()
```

---

## 2.1 這三行的意思

### 建立主視窗

```python
window = tk.Tk()
```

### 設定標題

```python
window.title("我的GUI")
```

### 設定大小

```python
window.geometry("400x300")
```

### 啟動 GUI 事件循環

```python
window.mainloop()
```

`mainloop()` 就像 GUI 的心跳。
沒有它，視窗會一閃而過，像剛出場就下班。

---

# 3. Label：文字標籤

`Label` 用來顯示文字。

```python
import tkinter as tk

window = tk.Tk()

label = tk.Label(window, text="Hello Tkinter")
label.pack()

window.mainloop()
```

---

## 3.1 常用參數

```python
label = tk.Label(
    window,
    text="Hello",
    font=("Arial", 16),
    fg="blue",
    bg="yellow",
    width=20,
    height=2
)
```

### 參數說明

* `text`：顯示的文字
* `font`：字型與大小
* `fg`：文字顏色
* `bg`：背景顏色
* `width`：寬度
* `height`：高度

---

## 3.2 範例

```python
import tkinter as tk

window = tk.Tk()
window.geometry("300x200")

label = tk.Label(window, text="這是標題", font=("Arial", 18), fg="white", bg="green")
label.pack(pady=20)

window.mainloop()
```

---

# 4. Button：按鈕

按鈕最重要的是 `command`。

```python
import tkinter as tk

window = tk.Tk()

def click_btn():
    print("按鈕被按了")

button = tk.Button(window, text="按我", command=click_btn)
button.pack()

window.mainloop()
```

---

## 4.1 核心觀念

這裡：

```python
command=click_btn
```

是把函式「交給按鈕」，不是立刻執行。

### 正確

```python
command=click_btn
```

### 錯誤

```python
command=click_btn()
```

因為後者會在程式啟動時就直接執行。

---

## 4.2 按鈕外觀常用參數

```python
button = tk.Button(
    window,
    text="送出",
    command=click_btn,
    width=15,
    height=2,
    bg="lightblue",
    fg="black"
)
```

---

# 5. Entry：單行輸入框

`Entry` 用來輸入一行文字，例如帳號、密碼、名稱。

```python
import tkinter as tk

window = tk.Tk()

entry = tk.Entry(window)
entry.pack()

window.mainloop()
```

---

## 5.1 取得輸入內容

```python
import tkinter as tk

window = tk.Tk()

def show_text():
    data = entry.get()
    print(data)

entry = tk.Entry(window)
entry.pack(pady=10)

button = tk.Button(window, text="取得內容", command=show_text)
button.pack()

window.mainloop()
```

---

## 5.2 清空輸入框

```python
entry.delete(0, tk.END)
```

意思是從第 0 個字刪到最後。

---

## 5.3 預設文字

```python
entry.insert(0, "預設內容")
```

---

## 5.4 密碼模式

```python
entry = tk.Entry(window, show="*")
```

輸入的字會顯示成 `*`。

---

# 6. Text：多行文字框

如果你要顯示 Log、備註、很多文字，就用 `Text`。

```python
import tkinter as tk

window = tk.Tk()
window.geometry("400x300")

text_box = tk.Text(window, width=40, height=10)
text_box.pack()

window.mainloop()
```

---

## 6.1 寫入文字

```python
text_box.insert(tk.END, "Hello\n")
text_box.insert(tk.END, "這是第二行\n")
```

---

## 6.2 讀取文字

```python
content = text_box.get("1.0", tk.END)
print(content)
```

### `"1.0"` 是什麼？

意思是：

* 第 1 行
* 第 0 個字元位置

---

## 6.3 清空 Text

```python
text_box.delete("1.0", tk.END)
```

---

## 6.4 Log 範例

```python
import tkinter as tk

window = tk.Tk()
window.geometry("400x300")

def add_log():
    text_box.insert(tk.END, "新增一筆訊息\n")

text_box = tk.Text(window, width=40, height=10)
text_box.pack(pady=10)

btn = tk.Button(window, text="新增Log", command=add_log)
btn.pack()

window.mainloop()
```

---

# 7. Checkbutton：核取方塊

適合「可勾可不勾」的選項。

例如：

* 是否自動連線
* 是否儲存 Log
* 是否啟用通知

---

## 7.1 基本寫法

```python
import tkinter as tk

window = tk.Tk()

check_var = tk.IntVar()

check_btn = tk.Checkbutton(window, text="啟用功能", variable=check_var)
check_btn.pack()

window.mainloop()
```

---

## 7.2 取得勾選狀態

```python
def show_check():
    print(check_var.get())
```

如果有勾選通常會是 `1`，沒勾是 `0`。

---

## 7.3 範例

```python
import tkinter as tk

window = tk.Tk()

check_var = tk.IntVar()

def show_status():
    print("目前狀態:", check_var.get())

check_btn = tk.Checkbutton(window, text="自動儲存", variable=check_var)
check_btn.pack(pady=10)

btn = tk.Button(window, text="查看狀態", command=show_status)
btn.pack()

window.mainloop()
```

---

# 8. Radiobutton：單選按鈕

適合多選一。

例如：

* 模式 A / 模式 B / 模式 C
* 公制 / 英制
* 手動 / 自動

---

## 8.1 基本概念

多個 `Radiobutton` 要共用同一個變數。

```python
import tkinter as tk

window = tk.Tk()

radio_var = tk.StringVar(value="A")

tk.Radiobutton(window, text="模式A", variable=radio_var, value="A").pack()
tk.Radiobutton(window, text="模式B", variable=radio_var, value="B").pack()
tk.Radiobutton(window, text="模式C", variable=radio_var, value="C").pack()

window.mainloop()
```

---

## 8.2 取得目前選擇

```python
print(radio_var.get())
```

---

## 8.3 範例

```python
import tkinter as tk

window = tk.Tk()

radio_var = tk.StringVar(value="A")

def show_mode():
    print("目前模式:", radio_var.get())

tk.Radiobutton(window, text="模式A", variable=radio_var, value="A").pack()
tk.Radiobutton(window, text="模式B", variable=radio_var, value="B").pack()
tk.Radiobutton(window, text="模式C", variable=radio_var, value="C").pack()

tk.Button(window, text="確認", command=show_mode).pack(pady=10)

window.mainloop()
```

---

# 9. Combobox：下拉選單

這個在工具介面超常用。
像：

* 選 COM Port
* 選裝置名稱
* 選模式
* 選波特率

`Combobox` 來自 `ttk`。

---

## 9.1 基本範例

```python
import tkinter as tk
from tkinter import ttk

window = tk.Tk()

combo = ttk.Combobox(window, values=["COM1", "COM2", "COM3"])
combo.pack(pady=10)
combo.current(0)

window.mainloop()
```

---

## 9.2 取得選擇結果

```python
print(combo.get())
```

---

## 9.3 設為唯讀

```python
combo = ttk.Combobox(window, values=["A", "B", "C"], state="readonly")
```

這樣使用者不能亂打，只能選。

---

## 9.4 範例

```python
import tkinter as tk
from tkinter import ttk

window = tk.Tk()

def show_select():
    print("你選的是:", combo.get())

combo = ttk.Combobox(window, values=["模式1", "模式2", "模式3"], state="readonly")
combo.pack(pady=10)
combo.current(0)

btn = tk.Button(window, text="確認", command=show_select)
btn.pack()

window.mainloop()
```

---

# 10. messagebox：跳出提示視窗

這個超實用，像：

* 成功提示
* 錯誤訊息
* 警告
* 確認視窗

---

## 10.1 常用種類

```python
from tkinter import messagebox
```

### 資訊視窗

```python
messagebox.showinfo("提示", "操作成功")
```

### 警告視窗

```python
messagebox.showwarning("警告", "請先輸入資料")
```

### 錯誤視窗

```python
messagebox.showerror("錯誤", "連線失敗")
```

### 確認視窗

```python
result = messagebox.askyesno("確認", "確定要離開嗎？")
print(result)
```

---

## 10.2 範例

```python
import tkinter as tk
from tkinter import messagebox

window = tk.Tk()

def show_msg():
    messagebox.showinfo("提示", "按鈕按下去啦")

btn = tk.Button(window, text="跳出訊息", command=show_msg)
btn.pack(pady=30)

window.mainloop()
```

---

# 11. Tkinter 變數控制

Tkinter 有自己的變數型態，常見有：

* `StringVar()`
* `IntVar()`
* `DoubleVar()`
* `BooleanVar()`

這些很適合拿來綁定元件狀態。

---

## 11.1 StringVar 範例

```python
import tkinter as tk

window = tk.Tk()

name_var = tk.StringVar()

entry = tk.Entry(window, textvariable=name_var)
entry.pack()

def show_name():
    print(name_var.get())

btn = tk.Button(window, text="顯示", command=show_name)
btn.pack()

window.mainloop()
```

---

## 11.2 設定值

```python
name_var.set("Aurora")
```

---

# 12. 事件綁定 bind()

除了按鈕 `command`，Tkinter 也可以用 `bind()` 監聽事件。

像：

* 按鍵
* 滑鼠點擊
* Enter 鍵
* 滑鼠移入移出

---

## 12.1 Enter 鍵範例

```python
import tkinter as tk

window = tk.Tk()

def on_enter(event):
    print("你按了 Enter")

entry = tk.Entry(window)
entry.pack(pady=20)
entry.bind("<Return>", on_enter)

window.mainloop()
```

---

## 12.2 滑鼠點擊範例

```python
import tkinter as tk

window = tk.Tk()

def mouse_click(event):
    print("滑鼠點了座標:", event.x, event.y)

label = tk.Label(window, text="點我看看", bg="lightblue", width=20, height=3)
label.pack(pady=20)
label.bind("<Button-1>", mouse_click)

window.mainloop()
```

---

# 13. GUI 常見操作流程

你之後做工具時，邏輯通常是這樣：

1. 建立元件
2. 使用者輸入資料
3. 按按鈕觸發函式
4. 從 `Entry` / `Combobox` 取值
5. 執行邏輯
6. 把結果顯示到 `Label` 或 `Text`

這就是 GUI 的基本工作流。

---

# 14. 實戰範例 1：輸入名字後顯示問候

```python
import tkinter as tk
from tkinter import messagebox

window = tk.Tk()
window.title("問候程式")
window.geometry("300x200")

def say_hello():
    name = entry.get()
    if name == "":
        messagebox.showwarning("提醒", "請先輸入名字")
    else:
        result_label.config(text=f"Hello, {name}!")

tk.Label(window, text="請輸入名字").pack(pady=10)

entry = tk.Entry(window)
entry.pack(pady=5)

tk.Button(window, text="送出", command=say_hello).pack(pady=10)

result_label = tk.Label(window, text="")
result_label.pack(pady=10)

window.mainloop()
```

---

## 14.1 這裡的新重點：`config()`

你可以用：

```python
result_label.config(text="新內容")
```

來改變元件內容。

這超常用。

---

# 15. 實戰範例 2：簡單登入畫面

```python
import tkinter as tk
from tkinter import messagebox

window = tk.Tk()
window.title("Login")
window.geometry("300x200")

def login():
    user = entry_user.get()
    pwd = entry_pwd.get()

    if user == "admin" and pwd == "1234":
        messagebox.showinfo("成功", "登入成功")
    else:
        messagebox.showerror("失敗", "帳號或密碼錯誤")

tk.Label(window, text="帳號").pack(pady=5)
entry_user = tk.Entry(window)
entry_user.pack()

tk.Label(window, text="密碼").pack(pady=5)
entry_pwd = tk.Entry(window, show="*")
entry_pwd.pack()

tk.Button(window, text="登入", command=login).pack(pady=15)

window.mainloop()
```

---

# 16. 實戰範例 3：小型設定面板

這個比較像你未來工具會用到的風格。

```python
import tkinter as tk
from tkinter import ttk, messagebox

window = tk.Tk()
window.title("設定面板")
window.geometry("350x250")

def submit():
    port = combo_port.get()
    auto = check_var.get()
    mode = radio_var.get()

    msg = f"COM Port: {port}\n自動連線: {auto}\n模式: {mode}"
    messagebox.showinfo("設定結果", msg)

tk.Label(window, text="選擇 COM Port").pack(pady=5)

combo_port = ttk.Combobox(window, values=["COM1", "COM2", "COM3"], state="readonly")
combo_port.pack(pady=5)
combo_port.current(0)

check_var = tk.IntVar()
tk.Checkbutton(window, text="啟用自動連線", variable=check_var).pack(pady=5)

radio_var = tk.StringVar(value="模式A")
tk.Radiobutton(window, text="模式A", variable=radio_var, value="模式A").pack()
tk.Radiobutton(window, text="模式B", variable=radio_var, value="模式B").pack()

tk.Button(window, text="送出", command=submit).pack(pady=15)

window.mainloop()
```

---

# 17. 實戰範例 4：簡易 Log 視窗

這個也很實用。

```python
import tkinter as tk

window = tk.Tk()
window.title("Log Demo")
window.geometry("400x300")

def add_log():
    text_log.insert(tk.END, "收到一筆新資料\n")
    text_log.see(tk.END)

def clear_log():
    text_log.delete("1.0", tk.END)

tk.Button(window, text="新增Log", command=add_log).pack(pady=5)
tk.Button(window, text="清空Log", command=clear_log).pack(pady=5)

text_log = tk.Text(window, width=45, height=12)
text_log.pack(pady=10)

window.mainloop()
```

---

## 17.1 `see(tk.END)` 是什麼？

這行的作用是讓捲動條自動移到最後一行。
很適合做即時訊息顯示。

---

# 18. 常見新手錯誤總整理

## 錯誤 1：忘記 `mainloop()`

視窗會直接消失。

---

## 錯誤 2：忘記 `pack()` 或 `grid()`

元件建立了，但畫面空空的。

---

## 錯誤 3：`command=函式()`

這樣會在程式啟動時直接執行。
應該寫：

```python
command=函式名
```

---

## 錯誤 4：同一個容器混用 `pack()` 和 `grid()`

很容易直接報錯。

---

## 錯誤 5：用 `Entry` 想顯示很多行文字

多行請用 `Text`。

---

## 錯誤 6：`Text.get()` 的位置寫錯

要記得是：

```python
text_box.get("1.0", tk.END)
```

不是跟 `Entry` 一樣的 `.get()` 用法。

---

# 19. 你現在最推薦的練習順序

建議你照這個順序玩：

## 第一關

* `Label`
* `Button`
* `Entry`

## 第二關

* `command`
* `.get()`
* `.config()`

## 第三關

* `Text`
* `messagebox`

## 第四關

* `Checkbutton`
* `Radiobutton`
* `Combobox`

## 第五關

* `Frame`
* `Notebook`
* 版面整理

這樣會很順，不會一下就掉進 GUI 地獄副本。

---

# 20. 一份綜合小範例

這個把多個元件串在一起，當成你的小抄版。

```python
import tkinter as tk
from tkinter import ttk, messagebox

window = tk.Tk()
window.title("Tkinter 綜合練習")
window.geometry("400x450")

def submit():
    name = entry_name.get()
    port = combo_port.get()
    auto = check_var.get()
    mode = radio_var.get()
    note = text_note.get("1.0", tk.END).strip()

    if name == "":
        messagebox.showwarning("提醒", "請輸入名字")
        return

    result = (
        f"名字: {name}\n"
        f"Port: {port}\n"
        f"自動連線: {auto}\n"
        f"模式: {mode}\n"
        f"備註: {note}"
    )
    messagebox.showinfo("結果", result)

tk.Label(window, text="名字").pack(pady=5)
entry_name = tk.Entry(window)
entry_name.pack(pady=5)

tk.Label(window, text="Port").pack(pady=5)
combo_port = ttk.Combobox(window, values=["COM1", "COM2", "COM3"], state="readonly")
combo_port.pack(pady=5)
combo_port.current(0)

check_var = tk.IntVar()
tk.Checkbutton(window, text="啟用自動連線", variable=check_var).pack(pady=5)

radio_var = tk.StringVar(value="A")
tk.Radiobutton(window, text="模式A", variable=radio_var, value="A").pack()
tk.Radiobutton(window, text="模式B", variable=radio_var, value="B").pack()

tk.Label(window, text="備註").pack(pady=5)
text_note = tk.Text(window, width=35, height=6)
text_note.pack(pady=5)

tk.Button(window, text="送出", command=submit).pack(pady=15)

window.mainloop()
```

---

# 21. 最後總整理

## 顯示文字

用 `Label`

## 按下執行功能

用 `Button`

## 單行輸入

用 `Entry`

## 多行文字 / Log

用 `Text`

## 勾選功能

用 `Checkbutton`

## 多選一

用 `Radiobutton`

## 下拉選單

用 `Combobox`

## 跳出提示

用 `messagebox`

## 改畫面上的文字

用 `.config()`

## 取得輸入內容

* `Entry` 用 `.get()`
* `Text` 用 `.get("1.0", tk.END)`

---
