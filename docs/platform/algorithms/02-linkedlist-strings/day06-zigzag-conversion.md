# 新手練功坊 Day 6｜Zigzag Conversion

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`lCWrkulGTZWf2UPpoM63mw`）。
:::

年輕的程式旅人啊，今日我們將踏入**邏輯與資料結構交錯的迷宮**，挑戰 **LeetCode 第六題「Zigzag Conversion」**。
來，端起茶盞，聽老長老慢慢道來這段曲折如溪流的試煉。

---
![image](https://hackmd.io/_uploads/Bkrk7f5ulx.png)

## 一、試煉故事

在古老的**符文書院**中，記錄智慧的文字必須經過「之字形陣」的轉換，才能顯示出真正的意義。
你將獲得一段原始的咒文（字串）與陣列高度（行數），需要將其依照「Z」字形路徑重新排列，再讀出最終的咒文。

這種書寫方式就像水流在山谷間曲折流動：

* 從上往下流（直線下降）
* 再折返向上（斜線上升）
* 重複這個模式直到文字耗盡

---

## 二、題目說明（中文＋原文）

**題目**

> 將一個字串按照給定的行數，以從上往下、再斜向上的 Z 字形排列，然後按行讀取排列後的字串。

**原文**

> The string is written in a zigzag pattern on a given number of rows.
> Then read line by line.

**範例**

輸入：

```text
s = "PAYPALISHIRING", numRows = 3
```

Z字形排列：

```
P   A   H   N
A P L S I I G
Y   I   R
```

輸出：

```text
"PAHNAPLSIIGYIR"
```

---

## 三、思路解析

1. **觀察 Z 字形規律**

   * 假設 `numRows = 3`，排列路徑為：
     下 → 斜上 → 下 → 斜上 …
   * 每個字元會依序分配到對應的行。

2. **使用多行暫存陣列**

   * 建立 `numRows` 個字串，分別存放每一行的字元。
   * 用一個指標追蹤目前行號，並用方向變數控制向下或向上。

3. **合併結果**

   * 最後將所有行的字元依序串接成最終輸出。

---

## 四、Python 範例

```python
class Solution:
    def convert(self, s: str, numRows: int) -> str:
        if numRows == 1 or numRows >= len(s):
            return s
        
        rows = [""] * numRows 
        #把 [""] 重複 numRows 次，變成一個長度為 numRows 的空字串清單。
        #print(rows)  # ["", "", ""]
        cur_row, step = 0, 1
        
        for ch in s:
            rows[cur_row] += ch
            if cur_row == 0:
                step = 1
            elif cur_row == numRows - 1:
                step = -1
            cur_row += step
        
        return "".join(rows)

# 測試
print(Solution().convert("PAYPALISHIRING", 3))  # PAHNAPLSIIGYIR
```

---

## 五、C++ 範例

```cpp
class Solution {
public:
    string convert(string s, int numRows) {
        if (numRows == 1 || numRows >= s.size()) return s;
        
        vector<string> rows(numRows);
        int curRow = 0;
        bool goingDown = false;
        
        for (char c : s) {
            rows[curRow] += c;
            if (curRow == 0 || curRow == numRows - 1) goingDown = !goingDown;
            curRow += goingDown ? 1 : -1;
        }
        
        string result;
        for (string &row : rows) result += row;
        return result;
    }
};
```

---

## 六、Java 範例

```java
class Solution {
    public String convert(String s, int numRows) {
        if (numRows == 1 || numRows >= s.length()) return s;
        
        StringBuilder[] rows = new StringBuilder[numRows];
        for (int i = 0; i < numRows; i++) rows[i] = new StringBuilder();
        
        int curRow = 0;
        boolean goingDown = false;
        
        for (char c : s.toCharArray()) {
            rows[curRow].append(c);
            if (curRow == 0 || curRow == numRows - 1) goingDown = !goingDown;
            curRow += goingDown ? 1 : -1;
        }
        
        StringBuilder result = new StringBuilder();
        for (StringBuilder row : rows) result.append(row);
        return result.toString();
    }
}
```

---

## 七、時間與空間複雜度

* **時間複雜度**：$O(n)$
  每個字元只處理一次
* **空間複雜度**：$O(n)$
  需要額外儲存每行字元

---

## 八、長老的提醒

> 年輕的旅人啊，這題雖然看似只是簡單的字串重排，但真正的關鍵在於**掌握行號的流動規律**。
> 若能將這種「之字形」的循環模式內化，你在面對其他序列重組問題時，也能舉一反三。

---
