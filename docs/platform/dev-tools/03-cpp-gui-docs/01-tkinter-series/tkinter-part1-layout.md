# Tkinter 版面配置完整講義

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`qjE_ulEGRQe_h9cAqYCi8A`）。
:::

## 1. Tkinter 是什麼？

`Tkinter` 是 Python 內建的 GUI 套件，用來做視窗程式。
你可以用它建立：

* 視窗
* 文字標籤
* 按鈕
* 輸入框
* 分區介面
* 分頁介面

最基本的 Tkinter 視窗長這樣：

```python
import tkinter as tk

window = tk.Tk()
window.title("GUI")
window.geometry("380x400")
window.resizable(False, False)

window.mainloop()
```

---

# 2. 元件建立了，為什麼還看不到？

很多新手一開始最容易卡這裡。

例如：

```python
import tkinter as tk

window = tk.Tk()

label = tk.Label(window, text="Hello")
button = tk.Button(window, text="Click")

window.mainloop()
```

這段程式雖然有建立 `Label` 和 `Button`，
但是你會發現 **畫面是空白的**。

原因是：

**你只建立了元件，還沒有把元件放到視窗上。**

所以 Tkinter 需要你再多做一步：
使用 **版面配置管理器（geometry manager）**。

Tkinter 常見的版面配置方式有三種：

* `pack()`
* `grid()`
* `place()`

其中你現在最重要的是先學：

* `pack()`
* `grid()`

---

# 3. pack() 是什麼？

## 3.1 基本概念

`pack()` 是最簡單的排版方式。
它的概念很像：

**把元件一個一個塞進容器裡，Tkinter 幫你自動排。**

例如：

```python
import tkinter as tk

window = tk.Tk()
window.title("Pack Demo")
window.geometry("300x200")

label = tk.Label(window, text="這是文字")
label.pack()

button = tk.Button(window, text="按我")
button.pack()

window.mainloop()
```

畫面會像這樣：

```text
這是文字
[按我]
```

---

## 3.2 pack() 的作用

`pack()` 會做兩件事：

1. 把元件顯示到視窗上
2. 自動幫你安排位置

如果你沒寫 `pack()`，元件就不會出現在畫面上。

---

## 3.3 pack() 常見用法

### 最基本

```python
widget.pack()
```

### 加上下間距

```python
widget.pack(pady=10)
```

### 加左右間距

```python
widget.pack(padx=10)
```

### 指定靠左或靠右

```python
widget.pack(side="left")
widget.pack(side="right")
```

### 撐滿水平方向

```python
widget.pack(fill="x")
```

### 撐滿垂直方向

```python
widget.pack(fill="y")
```

### 撐滿整個剩餘空間

```python
widget.pack(fill="both", expand=True)
```

---

## 3.4 pack() 範例

```python
import tkinter as tk

window = tk.Tk()
window.geometry("300x200")

tk.Label(window, text="標題").pack(pady=10)
tk.Button(window, text="按鈕1").pack(pady=5)
tk.Button(window, text="按鈕2").pack(pady=5)

window.mainloop()
```

---

## 3.5 pack() 適合什麼情境？

適合：

* 簡單上下排列
* 簡單左右排列
* 小型練習 GUI
* 介面不複雜的情況

---

# 4. grid() 是什麼？

## 4.1 基本概念

`grid()` 是把畫面想成一個表格。
你要把元件放進：

* 第幾列 `row`
* 第幾欄 `column`

它很像 Excel 座位表。

基本語法：

```python
widget.grid(row=列號, column=欄號)
```

---

## 4.2 grid() 範例

```python
import tkinter as tk

window = tk.Tk()
window.title("Grid Demo")
window.geometry("300x150")

tk.Label(window, text="帳號").grid(row=0, column=0)
tk.Entry(window).grid(row=0, column=1)

tk.Label(window, text="密碼").grid(row=1, column=0)
tk.Entry(window, show="*").grid(row=1, column=1)

window.mainloop()
```

畫面大概像：

```text
帳號 [_______]
密碼 [_______]
```

---

## 4.3 grid() 常用參數

### row / column

指定列與欄

```python
widget.grid(row=0, column=1)
```

---

### padx / pady

控制外部留白

```python
widget.grid(row=0, column=0, padx=10, pady=10)
```

---

### sticky

控制元件在格子裡靠哪邊

```python
widget.grid(row=0, column=0, sticky="w")
```

常見值：

* `"w"` 靠左
* `"e"` 靠右
* `"n"` 靠上
* `"s"` 靠下

也可以組合：

* `"we"` 左右撐開
* `"ns"` 上下撐開
* `"nsew"` 四方向撐滿

---

### columnspan

跨欄

```python
widget.grid(row=0, column=0, columnspan=2)
```

表示橫跨兩欄。

---

### rowspan

跨列

```python
widget.grid(row=0, column=0, rowspan=2)
```

---

## 4.4 grid() 實用表單範例

```python
import tkinter as tk

window = tk.Tk()
window.title("Login")
window.geometry("320x180")

tk.Label(window, text="帳號").grid(row=0, column=0, padx=10, pady=10, sticky="e")
tk.Entry(window).grid(row=0, column=1, padx=10, pady=10)

tk.Label(window, text="密碼").grid(row=1, column=0, padx=10, pady=10, sticky="e")
tk.Entry(window, show="*").grid(row=1, column=1, padx=10, pady=10)

tk.Button(window, text="登入").grid(row=2, column=0, columnspan=2, pady=20)

window.mainloop()
```

---

## 4.5 grid() 適合什麼情境？

適合：

* 表單
* 左右欄位對齊
* 比較整齊的介面
* 有列欄結構的排版

---

# 5. pack() 與 grid() 的差別

## pack()

像排隊：

* 一個接一個
* 自動往上往下或左右排
* 快速、簡單

## grid()

像坐表格座位：

* 可以明確指定位置
* 比較整齊
* 更適合表單與控制面板

---

# 6. 超重要：不要在同一個容器混用 pack() 和 grid()

這點超常考，也超常踩雷。

例如這樣不行：

```python
import tkinter as tk

window = tk.Tk()

tk.Label(window, text="Hello").pack()
tk.Button(window, text="Click").grid(row=0, column=0)

window.mainloop()
```

因為同一個 `window` 裡混用了 `pack()` 跟 `grid()`。

---

## 正確做法

**同一個父容器只能用一種排版方式。**

但你可以這樣：

* `window` 用 `pack()`
* `frame1` 裡用 `grid()`
* `frame2` 裡用 `pack()`

因為它們是不同容器。

---

# 7. Frame 是什麼？

`Frame` 是 Tkinter 裡的「區塊容器」。

你可以把它想成：

* 一個小盒子
* 一個版面區塊
* 一個子畫面

你可以把視窗切成多塊，每塊放不同元件。

---

## 7.1 同一頁分兩塊區域

```python
import tkinter as tk

window = tk.Tk()
window.title("Frame Demo")
window.geometry("400x300")

top_frame = tk.Frame(window)
top_frame.pack(pady=20)

bottom_frame = tk.Frame(window)
bottom_frame.pack(pady=20)

tk.Label(top_frame, text="上方區域").pack()
tk.Button(top_frame, text="按鈕1").pack()

tk.Label(bottom_frame, text="下方區域").pack()
tk.Button(bottom_frame, text="按鈕2").pack()

window.mainloop()
```

---

## 7.2 左右分區

```python
import tkinter as tk

window = tk.Tk()
window.geometry("500x300")

left_frame = tk.Frame(window, width=150)
left_frame.pack(side="left", fill="y")

right_frame = tk.Frame(window)
right_frame.pack(side="right", fill="both", expand=True)

tk.Label(left_frame, text="左側功能區").pack(pady=10)
tk.Button(left_frame, text="連線").pack(pady=5)

tk.Label(right_frame, text="右側顯示區").pack(pady=10)
tk.Entry(right_frame).pack(pady=5)

window.mainloop()
```

---

# 8. 同一頁顯示 vs 分頁顯示

這裡很多人會混。

## 同一頁顯示

是指：

* 所有東西都在同一個畫面
* 用 `Frame` 切區域

例如：

* 上面控制區
* 下面 Log 區
* 左邊按鈕區
* 右邊資訊區

### 適合

* 工具面板
* 控制介面
* Log 顯示介面

---

## 分頁顯示

是指：

* 一次只看一頁
* 點標籤切換內容
* 用 `ttk.Notebook`

### 適合

* 設定頁
* 主功能頁
* 資訊頁
* 多功能分類顯示

---

# 9. 分頁介面 Notebook

Tkinter 做分頁通常會用 `ttk.Notebook`。

---

## 9.1 基本分頁範例

```python
import tkinter as tk
from tkinter import ttk

window = tk.Tk()
window.title("Notebook Demo")
window.geometry("400x300")

notebook = ttk.Notebook(window)
notebook.pack(fill="both", expand=True)

tab1 = tk.Frame(notebook)
tab2 = tk.Frame(notebook)

notebook.add(tab1, text="首頁")
notebook.add(tab2, text="設定")

tk.Label(tab1, text="這是第一頁").pack(pady=20)
tk.Button(tab1, text="按我").pack()

tk.Label(tab2, text="這是第二頁").pack(pady=20)
tk.Entry(tab2).pack()

window.mainloop()
```

---

## 9.2 Notebook 的核心邏輯

### 建立分頁容器

```python
notebook = ttk.Notebook(window)
```

### 建立每個分頁內容

```python
tab1 = tk.Frame(notebook)
tab2 = tk.Frame(notebook)
```

### 把頁面加入 Notebook

```python
notebook.add(tab1, text="首頁")
notebook.add(tab2, text="設定")
```

---

## 9.3 切到指定分頁

```python
notebook.select(1)
```

表示切到第 2 個分頁。

---

## 9.4 取得目前分頁索引

```python
current = notebook.index(notebook.select())
print(current)
```

---

# 10. 假分頁：同一視窗切換不同畫面

有時你不想用真正的頁籤，但想做「頁面切換感」，可以用 `Frame` 搭配顯示/隱藏。

常見方法：

* `pack_forget()`
* `grid_forget()`

---

## 10.1 假分頁範例

```python
import tkinter as tk

window = tk.Tk()
window.geometry("400x300")

frame1 = tk.Frame(window)
frame2 = tk.Frame(window)

def show_frame1():
    frame2.pack_forget()
    frame1.pack(fill="both", expand=True)

def show_frame2():
    frame1.pack_forget()
    frame2.pack(fill="both", expand=True)

tk.Button(window, text="頁面1", command=show_frame1).pack(side="left")
tk.Button(window, text="頁面2", command=show_frame2).pack(side="left")

tk.Label(frame1, text="這是頁面1").pack(pady=30)
tk.Label(frame2, text="這是頁面2").pack(pady=30)

show_frame1()

window.mainloop()
```

---

# 11. 你的原始程式可以怎麼理解？

你原本的程式：

```python
import tkinter as tk

if __name__ == "__main__":

    window = tk.Tk()
    window.title('GUI_Practice')
    window.geometry('380x640')
    window.resizable(False,False)
    
    def test_btn_click():
        print('test')

    test_txt = tk.Label(window, text='test')
    test_txt.pack()

    test_btn = tk.Button(window, text='test', command=test_btn_click)
    test_btn.pack()

    window.mainloop()
```

---

## 11.1 逐行解釋

### 建立主視窗

```python
window = tk.Tk()
```

### 設定標題

```python
window.title('GUI_Practice')
```

### 設定大小

```python
window.geometry('380x640')
```

### 禁止縮放

```python
window.resizable(False,False)
```

### 建立按鈕功能

```python
def test_btn_click():
    print('test')
```

### 建立文字標籤

```python
test_txt = tk.Label(window, text='test')
```

### 顯示標籤

```python
test_txt.pack()
```

### 建立按鈕

```python
test_btn = tk.Button(window, text='test', command=test_btn_click)
```

### 顯示按鈕

```python
test_btn.pack()
```

### 啟動事件迴圈

```python
window.mainloop()
```

---

# 12. Tkinter 版面配置學習地圖

如果你現在剛入門，建議照這個順序學：

## 第一階段：基礎元件

* `Tk()`
* `Label`
* `Button`
* `Entry`

## 第二階段：版面配置

* `pack()`
* `grid()`

## 第三階段：容器觀念

* `Frame`
* 同頁分區

## 第四階段：多頁介面

* `ttk.Notebook`
* 假分頁切換

---

# 13. 常見錯誤整理

## 錯誤 1：建立元件但沒顯示

```python
label = tk.Label(window, text="Hi")
```

少了：

```python
label.pack()
```

或：

```python
label.grid(...)
```

---

## 錯誤 2：同一容器混用 pack 與 grid

同一個 `window` 或同一個 `frame` 裡不要混。

---

## 錯誤 3：以為 Frame 是新視窗

不是。
`Frame` 只是視窗裡的一個區塊。

---

## 錯誤 4：把 Notebook 當 Frame 用

`Notebook` 是分頁容器，裡面通常放 `Frame` 當每個分頁。

---

# 14. 最推薦的新手實戰範例

這份把你目前學到的概念整合在一起：

* 主視窗
* Frame 分區
* 左右區塊
* grid 排版
* 按鈕事件

```python
import tkinter as tk

def on_test():
    print("test")

window = tk.Tk()
window.title("Tkinter Practice")
window.geometry("500x300")
window.resizable(False, False)

left_frame = tk.Frame(window, padx=20, pady=20)
left_frame.pack(side="left", fill="y")

right_frame = tk.Frame(window, padx=20, pady=20)
right_frame.pack(side="right", fill="both", expand=True)

tk.Label(left_frame, text="控制區").pack(pady=10)
tk.Button(left_frame, text="測試按鈕", command=on_test).pack(pady=10)

tk.Label(right_frame, text="帳號").grid(row=0, column=0, padx=10, pady=10, sticky="e")
tk.Entry(right_frame).grid(row=0, column=1, padx=10, pady=10)

tk.Label(right_frame, text="密碼").grid(row=1, column=0, padx=10, pady=10, sticky="e")
tk.Entry(right_frame, show="*").grid(row=1, column=1, padx=10, pady=10)

tk.Button(right_frame, text="登入").grid(row=2, column=0, columnspan=2, pady=20)

window.mainloop()
```

這份很適合你拿來繼續改，慢慢做成自己的 GUI 工具。

---

# 15. 重點總整理

## pack()

* 最簡單
* 自動排版
* 適合簡單上下/左右排列

## grid()

* 表格式排版
* 適合輸入框、表單、整齊介面

## Frame

* 視窗中的區塊
* 用來切版面
* 適合同頁分區

## Notebook

* 分頁介面
* 適合一頁一頁切換

## 重要原則

* 同一個容器裡不要混用 `pack()` 和 `grid()`
* 元件建立後要記得 `.pack()` 或 `.grid()`
* `Frame` 不是新視窗，是區塊容器

---

# 16. 一句話記憶版

* `pack()`：排隊站好
* `grid()`：坐表格座位
* `Frame`：把畫面切成區塊
* `Notebook`：做成頁籤分頁

---
