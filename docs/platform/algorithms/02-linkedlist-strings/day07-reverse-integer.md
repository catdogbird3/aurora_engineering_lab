# 新手練功坊 Day 7｜Reverse Integer

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`P2xtPWhESEi2FOjKczz3mQ`）。
:::

年輕的程式旅人啊，歡迎來到新手村的第七天試煉。
今天，長老要帶你面對一道看似簡單、卻常讓新手卡關的挑戰——**LeetCode 第七題「Reverse Integer」**。
先泡壺熱茶，咱們慢慢聊。

---

## 一、試煉故事

在古老的數字山谷裡，有一位數字工匠，每天的工作就是將王國稅收的數字倒過來記錄。
例如，稅收是 `123`，他會記成 `321`；如果是 `-456`，他會記成 `-654`。
不過，這位工匠的帳簿空間有限，只能記錄 **32 位元整數範圍**$-2^{31}$ ~ $2^{31} - 1$內的數字。
一旦倒轉的數字超出範圍，就只能寫成 `0`，以免帳簿爆炸。

---

## 二、題目描述

**中文題目**
給你一個 32 位元有號整數 `x`，請你回傳它倒序後的數值。
如果倒轉後的數字超出範圍，則回傳 `0`。

**原文題目**
Given a signed 32-bit integer `x`, return `x` with its digits reversed.
If reversing `x` causes the value to go outside the signed 32-bit integer range, return 0.

---

### 範例

```text
輸入：x = 123
輸出：321

輸入：x = -123
輸出：-321

輸入：x = 120
輸出：21
```

---

## 三、解題思路

1. **符號處理**

   * 先記住 `x` 的正負號，方便最後再還原。
2. **取絕對值並倒轉**

   * 將數字轉成字串反轉，或用數學方式一位位取餘數反轉。
3. **檢查範圍**

   * 若結果超過 $[-2^{31}, 2^{31} - 1]$，直接回傳 0。
4. **還原符號並回傳**。

---

## 四、範例程式碼

### Python（字串法）( 41 ms )

```python
class Solution:
    def reverse(self, x: int) -> int: 
        sign = -1 if x < 0 else 1
        rev = int(str(abs(x))[::-1])
        #（先取絕對值 abs(x)，再用字串切片 [::-1] 倒轉）
        if (sign == 1 and rev > 2**31 - 1) or (sign == -1 and rev > 2**31):
            return 0
        return sign * rev
```

---
### Python（數學法）( 35 ms )

```python
class Solution:
    def reverse(self, x: int) -> int:
        rev = 0
        sign = -1 if x < 0 else 1
        x = abs(x)
        
        while x != 0:
            pop = x % 10
            x //= 10
            
            # 溢位檢查（提前判斷）
            if sign == 1 and (rev > (2**31 - 1) // 10 or 
                              (rev == (2**31 - 1) // 10 and pop > 7)):
                return 0
            if sign == -1 and (rev > (2**31) // 10 or 
                               (rev == (2**31) // 10 and pop > 8)):
                return 0
            
            rev = rev * 10 + pop
        
        return sign * rev

```
### C++（數學法）

```cpp
class Solution {
public:
    int reverse(int x) {
        long rev = 0;
        while (x != 0) {
            rev = rev * 10 + x % 10;
            x /= 10;
        }
        if (rev < INT_MIN || rev > INT_MAX) return 0;
        return (int)rev;
    }
};
```

---

### Java（數學法）

```java
class Solution {
    public int reverse(int x) {
        long rev = 0;
        while (x != 0) {
            rev = rev * 10 + x % 10;
            x /= 10;
        }
        if (rev < Integer.MIN_VALUE || rev > Integer.MAX_VALUE) return 0;
        return (int) rev;
    }
}
```

---

## 五、時間與空間複雜度

* **時間複雜度**：\$O(\log\_{10} n)\$（因為每次處理一位數字）
* **空間複雜度**：

  * Python（字串法）：$O(k)$，$k$ 為位數
  * C++/Java（數學法）：$O(1)$

---

## 六、長老的叮嚀

* 用字串反轉在 Python 很快，但面試時有些考官喜歡數學法。
* 別忘了處理 **溢位**，這是題目隱藏的陷阱。
* 如果你用 C++/Java，要用 `long` 暫存，否則中途相乘會爆掉。

---

如果你願意，我可以幫你做一張符合這題「數字工匠倒轉數字」的魔法寫實意象圖，讓第七天的試煉更有沉浸感。
你要我直接幫你畫出來嗎？
