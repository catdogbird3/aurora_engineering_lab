---
title: Day 10｜Regular Expression Matching（萬用匹配）
---

年輕的程式旅人啊，歡迎來到新手村第十天的試煉！今天的符文有點「頑皮」——牠叫做**萬用匹配**。拿穩你的法杖，我這位長老就帶你拆解 LeetCode #10 的祕術。


![image](https://hackmd.io/_uploads/HJ1I6FhFlg.png)


## 一、題目（中英對照）

> **10. Regular Expression Matching**
> 給你字串 `s` 與樣式 `p`，請判斷 **整個** `s` 是否能被 `p` 完全匹配。
> 樣式規則僅包含兩個特殊字元：
>
> * `.` 代表任意**一個**字元
> * `*` 代表其**前一個**元素可出現 **0 次或多次**
>   回傳 `True/False`。

**範例**

* `s = "aa", p = "a"` → `False`（`"a"` 只能配一個 `a`）
* `s = "aa", p = "a*"` → `True`（`a*` 可以匹配多個 `a`）
* `s = "ab", p = ".*"` → `True`（`.` 任意一字，`*` 多次，等於「任意字串」）
* `s = "aab", p = "c*a*b"` → `True`（`c*` 取 0 次、`a*` 取 2 次，最後 `b` 配 `b`）
* `s = "mississippi", p = "mis*is*p*."` → `False`

---

## 二、解法總覽（兩條路，一樣安全通關）

### 路線 A：遞迴 + 記憶化（Top-Down）

核心觀念 `dp(i, j)`：判斷 `s[i:]` 能否匹配 `p[j:]`

1. **結束條件**：`j == len(p)` ⇒ 回傳 `i == len(s)`（樣式結束時，字串也要結束）
2. **首字是否匹配**：`first = i < len(s) and (p[j] == s[i] or p[j] == '.')`
3. **看下一格是否為 `*`**：

   * 若 `p[j+1] == '*'`：

     * **跳過這組**（0 次）：`dp(i, j+2)`
     * **吃掉一個字元**（>=1 次）：`first and dp(i+1, j)`
       二者其一為真即可
   * 否則：`first and dp(i+1, j+1)`

> 時間複雜度：`O(n*m)`（有記憶化）
> 空間複雜度：`O(n*m)`（遞迴深度 + 記憶表）

### 路線 B：動態規劃（Bottom-Up）

`dp[i][j]` 表示 `s[i:]` 是否能匹配 `p[j:]`，由尾端往前填：

* 初始化：`dp[len(s)][len(p)] = True`
* **預處理能匹配空字串的樣式**：如 `a*b*c*`

  * 對 `j` 從尾到頭：若 `p[j+1]=='*'` 則 `dp[len(s)][j] = dp[len(s)][j+2]`
* 轉移：

  * 若 `p[j+1]=='*'`：`dp[i][j] = dp[i][j+2] or (first and dp[i+1][j])`
  * 否則：`dp[i][j] = first and dp[i+1][j+1]`

---

## 三、Python 範例（遞迴 + 記憶化，清爽好懂）

```python
from functools import lru_cache

class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        @lru_cache(None)
        def dp(i: int, j: int) -> bool:
            # 若樣式已耗盡，字串也必須完全耗盡

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`pqyzr70qRkiYS3wRic0OJw`）。
:::
            if j == len(p):
                return i == len(s)

            # 當前字元是否匹配
            first = i < len(s) and (p[j] == s[i] or p[j] == '.')

            # 看下一格是否為 '*'
            if j + 1 < len(p) and p[j + 1] == '*':
                # 0 次 或 (至少 1 次且可繼續吃)
                return dp(i, j + 2) or (first and dp(i + 1, j))
            else:
                # 一般前進一格
                return first and dp(i + 1, j + 1)

        return dp(0, 0)
```

### 小測試

```python
print(Solution().isMatch("aa", "a"))          # False
print(Solution().isMatch("aa", "a*"))         # True
print(Solution().isMatch("ab", ".*"))         # True
print(Solution().isMatch("aab", "c*a*b"))     # True
print(Solution().isMatch("mississippi", "mis*is*p*."))  # False
```

---

## 四、常見坑位（長老小叮嚀）

1. `*` **只作用於前一個元素**，不是萬能星；`*` 不能單獨存在最前端。
2. **必須整串匹配**，不是子字串找得到就算（題目要求 full match）。
3. 預處理 `空字串` 與像 `a*b*c*` 這種樣式很關鍵（DP 版）。
4. `.*` 很強，但也只是「任意多個任意字元」，仍要注意**收尾是否剛好用完**。

---

## 五、擴充：C++ / Java（可作為對照）

**C++（Top-Down 記憶化）**

```cpp
class Solution {
public:
    string s, p;
    vector<vector<int>> memo; // -1: unknown, 0: false, 1: true

    bool dp(int i, int j) {
        if (j == p.size()) return i == s.size();
        if (memo[i][j] != -1) return memo[i][j];

        bool first = (i < s.size() && (p[j] == s[i] || p[j] == '.'));
        bool ans;
        if (j + 1 < p.size() && p[j + 1] == '*') {
            ans = dp(i, j + 2) || (first && dp(i + 1, j));
        } else {
            ans = first && dp(i + 1, j + 1);
        }
        return memo[i][j] = ans ? 1 : 0;
    }

    bool isMatch(string S, string P) {
        s = S; p = P;
        memo.assign(s.size() + 1, vector<int>(p.size() + 1, -1));
        return dp(0, 0);
    }
};
```

**Java（Top-Down 記憶化）**

```java
class Solution {
    String s, p;
    Boolean[][] memo;

    boolean dp(int i, int j) {
        if (j == p.length()) return i == s.length();
        if (memo[i][j] != null) return memo[i][j];

        boolean first = (i < s.length() && (p.charAt(j) == s.charAt(i) || p.charAt(j) == '.'));
        boolean ans;
        if (j + 1 < p.length() && p.charAt(j + 1) == '*') {
            ans = dp(i, j + 2) || (first && dp(i + 1, j));
        } else {
            ans = first && dp(i + 1, j + 1);
        }
        return memo[i][j] = ans;
    }

    public boolean isMatch(String S, String P) {
        s = S; p = P;
        memo = new Boolean[s.length() + 1][p.length() + 1];
        return dp(0, 0);
    }
}
```

---

## 六、複雜度回顧

* **時間**：`O(n*m)`（有記憶化或 DP）
* **空間**：`O(n*m)`（備忘錄/表格；遞迴還有呼叫堆疊）

---

好極了，小勇者！長老就把**Bottom-Up 表格法**一次補齊，讓你從另一條路也能穩穩通關。🧙‍♂️

---

# Bottom-Up 動態規劃（表格法）

**定義**
`dp[i][j]`：表示字串後綴 `s[i:]` 能否匹配樣式後綴 `p[j:]`。
我們從「尾巴」往前填表，因為 `*` 會看前一個元素。

**初始化**

* `dp[len(s)][len(p)] = True`（空字串配空樣式）
* 對能匹配空字串的樣式做預處理（如 `a*b*c*`）：
  若 `p[j+1] == '*'`，則 `dp[len(s)][j] = dp[len(s)][j+2]`

**轉移**

* 計算 `first = (i < len(s)) and (p[j] == s[i] or p[j] == '.')`
* 若 `j+1 < len(p)` 且 `p[j+1] == '*'`：
  `dp[i][j] = dp[i][j+2] or (first and dp[i+1][j])`
  （0 次，或吃掉一個 `s[i]` 之後仍能匹配）
* 否則：
  `dp[i][j] = first and dp[i+1][j+1]`

---

## Python 程式碼（Bottom-Up）

```python
class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        n, m = len(s), len(p)
        dp = [[False] * (m + 1) for _ in range(n + 1)]
        dp[n][m] = True  # 空配空

        # 預處理可配空字串的樣式：a*, a*b*, ...
        for j in range(m - 2, -1, -1):
            if j + 1 < m and p[j + 1] == '*':
                dp[n][j] = dp[n][j + 2]

        # 由尾向前填
        for i in range(n - 1, -1, -1):
            for j in range(m - 1, -1, -1):
                first = (p[j] == s[i] or p[j] == '.')
                if j + 1 < m and p[j + 1] == '*':
                    dp[i][j] = dp[i][j + 2] or (first and dp[i + 1][j])
                else:
                    dp[i][j] = first and dp[i + 1][j + 1]

        return dp[0][0]
```

---

## 迷你步進範例

`s = "aab"`, `p = "c*a*b"`
直覺：`c*` 取 0 次，`a*` 取兩次，再用 `b` 配 `b` → `True`

表格關鍵格：

* `dp[3][6] = True`（空配空）
* 預處理：`p="c* a* b"`

  * `dp[3][0] = dp[3][2]`（`c*` 可為空）
  * `dp[3][2] = dp[3][4]`（`a*` 可為空）
* 向前填時：

  * 在 `j=4`（字元 `b`），`i=2`（字元 `b`）：字元相同 → 用對角 `dp[3][5]` 推真。
  * 在 `j=2`（`a*`），`i=1/0`：可「吃」a 多次，最終銜接到 `j=4` 的真值。
  * 整體回推至 `dp[0][0] = True`。

> 小技巧：遇到 `*` 時，**先試 0 次**（`j+2`），再試「吃一個」保持 `j` 不動（因為還能再吃）。

---

## 易錯提醒

1. `*` 只作用在**前一個元素**（含 `.`），不能單獨存在最前。
2. 需**整串完全匹配**，不是子字串符合就算。
3. 預處理尾端「可配空」的樣式（`a*b*c*`）很重要。
4. `.*` 很猛，但也要注意最後是否剛好用完字串與樣式。

---

想看成「表格可視化步進圖」或要我再補 **C++/Java 的 Bottom-Up** 寫法嗎？長老可以直接幫你補上。
