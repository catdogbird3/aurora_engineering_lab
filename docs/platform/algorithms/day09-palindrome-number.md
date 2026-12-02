# 新手練功坊 Day 9｜Palindrome Number

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`n_jKNTlXS7qCvqENzxvgvw`）。
:::

年輕的程式旅人啊，歡迎回到新手村第九天的試煉！
今天長老要帶你到「鏡湖」邊練功——凡是在湖面倒影前後一致的數字，皆為**回文數**。我們的任務，就是判斷一個整數是不是回文。
![image](https://hackmd.io/_uploads/S1oyCtnYee.png)

---

## 題目（中英對照）

**中文**：給定一個整數 `x`，若 `x` 是回文整數，回傳 `true`；否則回傳 `false`。
**English**: Given an integer `x`, return `true` if `x` is a palindrome, and `false` otherwise.
**Follow-up**: Could you solve it without converting the integer to a string?

**範例**

* `x = 121` → `true`
* `x = -121` → `false`（負號讓左右不對稱）
* `x = 10` → `false`（結尾是 0，開頭不是 0）
* `x = 0` → `true`

---

## 思路總覽

1. **字串法（入門）**：把整數轉字串，檢查是否等於反轉字串。簡單好寫，但沒回覆 follow-up。
2. **只反轉一半（推薦）**：用數學把「後半段」反轉成 `rev`，當 `rev >= x` 時停止，再比對：

   * 偶數位：`x == rev`
   * 奇數位：`x == rev // 10`（中間位可忽略）

### 為什麼要「只反轉一半」？

* 避免整數溢位、也少做一半工作。
* 一遇到以下情況可**直接判 `false`**：
  `x < 0` 或 `x % 10 == 0 且 x != 0`（尾數為 0 的正數無法回文，除非就是 0）

---

## 半反轉法：手把手演練

以 `x = 12321` 為例：

* 初始：`x=12321, rev=0`
* 取尾數疊到 `rev`：

  1. `rev=1, x=1232`
  2. `rev=12, x=123`
  3. `rev=123, x=12`（停！因為 `rev >= x`）
* 奇數位比對：`x == rev // 10` → `12 == 12` ✅

`x = 10`：

* 一開始就命中規則：`x % 10 == 0 且 x != 0` → `false`

---

## 時間與空間複雜度

* **時間**：`O(log10 n)`（處理位數）
* **空間**：`O(1)`（半反轉法），`O(k)`（字串法，k 為位數）

---

## 常見陷阱

* 忘記處理負數（必為 `false`）。
* 忘記處理尾數為 0 的情況（除 0 本身外必為 `false`）。
* 反轉整數時的溢位風險（半反轉法可避開）。

---

## 程式碼實作

### Python — 方法一：字串法（易懂版本）

```python
class Solution:
    def isPalindrome(self, x: int) -> bool:
        s = str(x)
        return s == s[::-1]
```

### Python — 方法二：只反轉一半（推薦，Follow-up）

```python
class Solution:
    def isPalindrome(self, x: int) -> bool:
        # 負數 or (尾數為0且不是0本身) 直接False
        if x < 0 or (x % 10 == 0 and x != 0):
            return False

        rev = 0  # 反轉的後半段
        while x > rev:
            rev = rev * 10 + x % 10
            x //= 10

        # 偶數位：x == rev；奇數位：x == rev//10
        return x == rev or x == rev // 10
```

### C++ — 只反轉一半

```cpp
class Solution {
public:
    bool isPalindrome(int x) {
        if (x < 0 || (x % 10 == 0 && x != 0)) return false;

        int rev = 0;
        while (x > rev) {
            rev = rev * 10 + x % 10;
            x /= 10;
        }
        return (x == rev) || (x == rev / 10);
    }
};
```

### Java — 只反轉一半

```java
class Solution {
    public boolean isPalindrome(int x) {
        if (x < 0 || (x % 10 == 0 && x != 0)) return false;

        int rev = 0;
        while (x > rev) {
            rev = rev * 10 + x % 10;
            x /= 10;
        }
        return x == rev || x == rev / 10;
    }
}
```

---

## 測試用例（自行快速驗證）

* `121 → true`
* `-121 → false`
* `10 → false`
* `0 → true`
* `1221 → true`
* `1231 → false`

---

勇者啊，今日在鏡湖前的修煉到此告一段落。
