# tblr 套件快速上手：用最自然的方式排好表格

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`QdFqtGDOSFSXTOtChAXpCA`）。
:::

嘿，還在為表格的對齊和跨頁傷腦筋嗎？跟我一起用 `tabularray` 的 `tblr` / `longtblr` 環境，讓表格排版變得簡單又好看！


<div align="center">
  <img src="https://hackmd.io/_uploads/B1sUQ_gdlg.png" alt="可爱小插图" />
</div>


---

## 1. 載入你需要的套件

在導言區（\documentclass 之後、\begin{document} 之前）複製貼上：

```latex
\usepackage[margin=1in]{geometry}  % 調整頁邊距
\usepackage{float}                 % [H] 可以把表格固定在那裡
\usepackage{tabularray}           % 主要功能都在這裡
\UseTblrLibrary{booktabs}         % 想要更漂亮的橫線再加這行
```

這幾行就夠我們開始做表格啦！

---

## 2. 簡單表格示範：`tblr`

來看看最基本的範例：

```latex
\begin{table}[H]
  \centering\scriptsize
  \begin{tblr}{
    width    = \linewidth,          % 表格撐滿全文寬度
    colspec  = { |Q[l,m,3]|Q[l,m,7]| },  % 3:7 的欄寬比例
    rowsep   = 2pt,                 % 單元格上下留 2pt 空間
    row{all} = {ht=4ex},            % 每行最低高度 4ex
    row{1}   = {font=\bfseries,c,m}, % 第一行（表頭）加粗＋置中
    hlines, vlines                  % 自動畫橫線＆豎線
  }
    欄位A  & 欄位B（示範自動換行） \\
    資料1  & 一段比較長的文字，看看它會怎麼自動換行並垂直置中。 \\
  \end{tblr}
\end{table}
```

* `Q[l,m,3]`：可換行、左對齊(`l`)、垂直置中(`m`)、權重 3
* 欄寬用 `3:7` 分配，讓右邊有更多空間顯示文字

---

## 3. 欄寬比例怎麼調？

假設你想要三欄排版，比例 1:5:1，只要這樣設定：

```latex
colspec = { Q[c,m,1]|Q[l,m,5]|Q[c,m,1] }
```

* 第一欄拿 1 份、第二欄拿 5 份、第三欄拿 1 份
* 權重相加就是總列寬的分割方式

---

## 4. 單元格跨行（rowspan）

有時候左邊標題要跨幾列才好看？用 `\SetCell`：

```latex
\SetCell[r=3]{c,m}{跨三列標題} & 第一列內容 \\
                                 & 第二列內容 \\
                                 & 第三列內容 \\
```

`r=3` 表示跨 3 列，`c,m` 代表水平＋垂直置中

---

## 5. 表格太長？用 `longtblr` 跨頁就搞定

如果一張表跑不完要跨頁，`longtblr` 幫你自動分段、重複表頭：

```latex
\begin{longtblr}[
  caption = {跨頁示例},
  label   = {tab:longtblr_demo},
  rowhead = 1,    % 每頁重複顯示第一行當表頭
]{
  width   = \linewidth,
  colspec = { Q[c,m,1]|Q[l,m,9] },
  hlines, vlines
}
… 很多行資料 …
\end{longtblr}
```

* `rowhead=1` 會在每頁自動重畫表頭，不用自己寫 `\endfirsthead`

---

## 6. 小結

* **自動換行**＋**垂直置中**：用 `Q[…,m]`
* **欄寬比例**：調 `colspec` 裡的權重
* **跨行 (rowspan)**：`\SetCell[r=…, …]{…}`
* **跨頁**：把 `tblr` 換成 `longtblr`，加上 `rowhead`

用最少的指令，就能把表格做好又穩定。趕快拿去試試看吧！
