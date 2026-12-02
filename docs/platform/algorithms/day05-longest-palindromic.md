# 新手練功坊 Day 5｜Longest Palindromic Substring

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`ziQCm97LQO-sYxZQXUy1TA`）。
:::

「傳說，這面鏡子能看穿一切咒文中的對稱之美，只要你能在咒文中找到最長、最完美的對稱符文，鏡子就會為你開啟通往下一個試煉的門。」

微風拂過，你感覺鏡面像水波般晃動，仿佛正在等待你將咒文低語其中——
今晚，你的試煉，就是找出那最長的迴文子字串。

---
![image](https://hackmd.io/_uploads/Hy-QBGUOgg.png)


## 一、試煉故事

在古老的魔法森林深處，矗立著一面「回音之鏡」。
它能映照出任何咒文中最長的一段對稱符文（迴文）。
唯有找到那段**正讀反讀皆相同**的最長符文，鏡子才會回應你。

> **迴文示例**
>
> * 咒文：「babad」 → 「bab」 或 「aba」
> * 咒文：「cbbd」 → 「bb」
> * 咒文：「a」 → 「a」

---

## 二、長老心法：兩大修行法門

1. **中心擴展法**（Expand Around Center）

   * 以每個字元或字元間隙為中心，向左右同時擴展，直到不再對稱。
   * 適合只想找最長迴文的情況，實作簡潔。
2. **動態規劃法**（Dynamic Programming, DP）

   * 用二維陣列 `dp[i][j]` 紀錄子字串是否為迴文。
   * 適合需要分析所有迴文子字串的情況。

---

## 三、長老範例

### 3.1 Python 範例

#### 中心擴展法

```python
class Solution:
    def longestPalindrome(self, s: str) -> str:
        if len(s) < 2:
            return s

        def expand(l: int, r: int) -> tuple[int, int]:
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1
                r += 1
            return l + 1, r - 1

        start, end = 0, 0
        for i in range(len(s)):
            l1, r1 = expand(i, i)
            l2, r2 = expand(i, i + 1)
            if r1 - l1 > end - start:
                start, end = l1, r1
            if r2 - l2 > end - start:
                start, end = l2, r2
        return s[start:end + 1]
```

#### 動態規劃法

```python
class Solution:
    def longestPalindrome(self, s: str) -> str:
        n = len(s)
        if n < 2:
            return s
        dp = [[False] * n for _ in range(n)]
        start, max_len = 0, 1

        for i in range(n):
            dp[i][i] = True

        for L in range(2, n + 1):
            for i in range(n - L + 1):
                j = i + L - 1
                if s[i] == s[j] and (L == 2 or dp[i + 1][j - 1]):
                    dp[i][j] = True
                    if L > max_len:
                        start, max_len = i, L
        return s[start:start + max_len]
```

---

### 3.2 C++ 範例

#### 中心擴展法

```cpp
class Solution {
public:
    string longestPalindrome(string s) {
        int n = s.size(), start = 0, end = 0;
        auto expand = [&](int l, int r) {
            while (l >= 0 && r < n && s[l] == s[r]) {
                --l; ++r;
            }
            return pair<int,int>(l + 1, r - 1);
        };
        for (int i = 0; i < n; ++i) {
            auto [l1, r1] = expand(i, i);
            auto [l2, r2] = expand(i, i + 1);
            if (r1 - l1 > end - start) { start = l1; end = r1; }
            if (r2 - l2 > end - start) { start = l2; end = r2; }
        }
        return s.substr(start, end - start + 1);
    }
};
```

#### 動態規劃法

```cpp
class Solution {
public:
    string longestPalindrome(string s) {
        int n = s.size();
        vector<vector<bool>> dp(n, vector<bool>(n, false));
        int start = 0, maxLen = 1;

        for (int i = 0; i < n; ++i) dp[i][i] = true;

        for (int L = 2; L <= n; ++L) {
            for (int i = 0; i <= n - L; ++i) {
                int j = i + L - 1;
                if (s[i] == s[j] && (L == 2 || dp[i + 1][j - 1])) {
                    dp[i][j] = true;
                    if (L > maxLen) { start = i; maxLen = L; }
                }
            }
        }
        return s.substr(start, maxLen);
    }
};
```

---

### 3.3 Java 範例

#### 中心擴展法

```java
class Solution {
    public String longestPalindrome(String s) {
        int n = s.length();
        int start = 0, end = 0;

        for (int i = 0; i < n; i++) {
            int[] a = expand(s, i, i);
            int[] b = expand(s, i, i + 1);
            if (a[1] - a[0] > end - start) { start = a[0]; end = a[1]; }
            if (b[1] - b[0] > end - start) { start = b[0]; end = b[1]; }
        }
        return s.substring(start, end + 1);
    }

    private int[] expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            l--; r++;
        }
        return new int[]{l + 1, r - 1};
    }
}
```

#### 動態規劃法

```java
class Solution {
    public String longestPalindrome(String s) {
        int n = s.length();
        boolean[][] dp = new boolean[n][n];
        int start = 0, maxLen = 1;

        for (int i = 0; i < n; i++) dp[i][i] = true;

        for (int L = 2; L <= n; L++) {
            for (int i = 0; i <= n - L; i++) {
                int j = i + L - 1;
                if (s.charAt(i) == s.charAt(j) && (L == 2 || dp[i + 1][j - 1])) {
                    dp[i][j] = true;
                    if (L > maxLen) { start = i; maxLen = L; }
                }
            }
        }
        return s.substring(start, start + maxLen);
    }
}
```

---

## 四、時間與空間複雜度推導

1. **中心擴展法**

   * 時間：每個中心最多 O(n) 擴展，共 2n-1 個中心 → O(n²)
   * 空間：O(1)
2. **動態規劃法**

   * 時間：O(n²) 填表
   * 空間：O(n²) 儲存 dp

---

## 五、延伸魔法試煉

1. **統計所有迴文數量**：稍改 DP 即可計數。
2. **在線判斷**：利用 Manacher’s Algorithm 將時間降到 O(n)。
3. **多語言挑戰**：將中心擴展與 DP 用 JavaScript、Go 或 Rust 實作。

---

## 六、老長老的囑咐

* 善用邊界條件判斷，避免溢出或少判。
* 中心擴展法簡潔，DP 更直觀且功能多。
* 若要面試快速解題，中心擴展通常足夠。
