# 新手練功坊 Day 8｜String to Integer (atoi)

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`2gc480oDTVG6wjBsf0xi2A`）。
:::

年輕的程式旅人啊，坐下來喝口靈芝茶。今天是第八天的試煉——要把一串「含雜訊的符文」轉成整數。這題考的是**規則細節與邊界判斷**，很多勇者都敗在溢位與符號處理上。讓長老一步一步帶你闖關。



## 一、任務說明（題目重點）

把字串 `s` 依下列規則轉成 32 位元有號整數（int）：

1. **忽略前導空白**（`' '`）。
2. 之後**可選**一個符號：`'+'` 或 `'-'`。
3. **連續讀取數字**（0–9），直到遇到非數字就停止。
4. 若第一個有效字元不是數字（也不是可選的單一符號），回傳 `0`。
5. 結果超出範圍就**夾逼**到區間：

   * `INT_MIN = -2^31 = -2147483648`
   * `INT_MAX =  2^31 - 1 = 2147483647`

---

## 二、故事版小劇場

鐵匠鋪外的告示牌被風沙模糊，上頭寫了「   -00419gold」。
你的任務是用「數字萃取魔法」只取出**有效的整數**。
三位小助手會幫忙——

* **除塵精靈**：負責清掉前面的空白。
* **符號侍從**：看第一個是不是 `+` 或 `-`。
* **數字工匠**：一路累加數字，遇到雜訊（字母/空白/符號）就收工。超過上限就**即刻夾逼**，別讓魔力暴衝（溢位）。

---

## 三、範例速查

| 輸入 `s`              |          輸出 | 解釋                  |
| ------------------- | ----------: | ------------------- |
| `"42"`              |          42 | 直接讀數字               |
| `"   -42"`          |         -42 | 忽略空白再讀 `-` 與數字      |
| `"4193 with words"` |        4193 | 讀到空白前的英文字就停         |
| `"words and 987"`   |           0 | 首個有效字元不是符號/數字       |
| `"-91283472332"`    | -2147483648 | 小於 `INT_MIN`，夾逼     |
| `"+-12"`            |           0 | `+` 後緊接 `-` 非合法數字起始 |
| `"  +0 123"`        |           0 | `+0` 之後遇空白即停，結果為 0  |

---

## 四、解法思路（一步一步）

設常數：`INT_MAX = 2147483647`，`INT_MIN = -2147483648`。

步驟：

1. 令 `i = 0`，**跳過前導空白**。
2. 若 `s[i]` 是 `+`/`-`，記錄 `sign = +1/-1`，`i++`。
3. 令 `ans = 0`，**循環讀取數字**：

   * 將 `digit = ord(s[i]) - ord('0')`
   * **溢位前檢查（關鍵）**
     在加入新位數前如果：

     * `ans > INT_MAX // 10`，或
     * `ans == INT_MAX // 10` 且 `digit > 7`（因為 INT\_MAX 尾數是 7）
       則：

       * 若 `sign == 1` 回 `INT_MAX`
       * 若 `sign == -1` 回 `INT_MIN`
   * 否則安全：`ans = ans * 10 + digit`
4. 回傳 `sign * ans`。

> 這段「**事先判斷**」比「先乘加再檢查」更安全（避免語言整數溢位）。

---

## 五、Python 範例（清爽版）

```python
class Solution:
    def myAtoi(self, s: str) -> int:
        INT_MAX, INT_MIN = 2**31 - 1, -2**31
        i, n = 0, len(s)

        # 1) 跳過前導空白
        while i < n and s[i] == ' ':
            i += 1

        # 若已無字元
        if i == n:
            return 0

        # 2) 處理符號
        sign = 1
        if s[i] in ['+', '-']:
            sign = -1 if s[i] == '-' else 1
            i += 1

        # 3) 讀取數字 + 溢位檢查
        ans = 0
        while i < n and s[i].isdigit():
            digit = ord(s[i]) - ord('0')

            # 溢位預檢查
            if ans > (2**31 - 1) // 10 or (ans == (2**31 - 1) // 10 and digit > 7):
                return (2**31 - 1) if sign == 1 else (-2**31)

            ans = ans * 10 + digit
            i += 1

        return sign * ans
```

---

## 六、C++ 實作（嚴謹邊界）

```cpp
class Solution {
public:
    int myAtoi(string s) {
        const int INT_MAXV = 2147483647;
        const int INT_MINV = -2147483648;

        int i = 0, n = s.size();

        // 1) skip spaces
        while (i < n && s[i] == ' ') i++;

        // 2) sign
        int sign = 1;
        if (i < n && (s[i] == '+' || s[i] == '-')) {
            sign = (s[i] == '-') ? -1 : 1;
            i++;
        }

        // 3) digits with overflow check
        long ans = 0; // 用 long 暫存更安心（仍做預檢）
        while (i < n && isdigit(s[i])) {
            int d = s[i] - '0';

            if (ans > INT_MAXV / 10 || (ans == INT_MAXV / 10 && d > 7)) {
                return sign == 1 ? INT_MAXV : INT_MINV;
            }

            ans = ans * 10 + d;
            i++;
        }
        ans *= sign;
        if (ans > INT_MAXV) return INT_MAXV;
        if (ans < INT_MINV) return INT_MINV;
        return (int)ans;
    }
};
```

---

## 七、Java 實作（標準寫法）

```java
class Solution {
    public int myAtoi(String s) {
        int INT_MAX = 2147483647;
        int INT_MIN = -2147483648;

        int i = 0, n = s.length();

        // 1) skip spaces
        while (i < n && s.charAt(i) == ' ') i++;

        // 2) sign
        int sign = 1;
        if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) {
            sign = (s.charAt(i) == '-') ? -1 : 1;
            i++;
        }

        // 3) digits with overflow check
        int ans = 0;
        while (i < n && Character.isDigit(s.charAt(i))) {
            int d = s.charAt(i) - '0';

            if (ans > INT_MAX / 10 || (ans == INT_MAX / 10 && d > 7)) {
                return sign == 1 ? INT_MAX : INT_MIN;
            }

            ans = ans * 10 + d;
            i++;
        }
        return sign * ans;
    }
}
```

---

## 八、為什麼「7」是關鍵？

因為 `INT_MAX = 2147483647` 的**個位數是 7**。
當 `ans == INT_MAX // 10`（也就是 214748364），下一位 `digit` 只能 ≤ 7（對正數）；
若是負數，對稱地會被夾到 `INT_MIN`。

---

## 九、常見陷阱彙整

* `"+-12"`：符號**只能有一個**，而且緊接著必須是數字，否則回 `0`。
* `"  +0 123"`：讀到 `+0` 後，下一個是空白 → **停止**，結果為 `0`。
* `"00000-42a1234"`：數字串遇 `-`（非數字）立刻停，前面的 `00000` 只等於 `0`。
* `"  -2147483649"`：小於 `INT_MIN`，回 `-2147483648`。
* 空字串或全空白：回 `0`。

---

## 十、複雜度

* **時間**：`O(n)`，只掃一遍字串。
* **空間**：`O(1)`，常數額外空間。

---

## 十一、一步演練（帶你走一次）

以 `s = "   -00419gold"`：

1. 跳空白 → 指到 `'-'`，`sign = -1`。
2. 讀數字：`0 → 0 → 4 → 1 → 9`，遇到 `g` 停。
3. 累積過程：`0 → 0 → 4 → 41 → 419`。
4. 套上 `sign`：`-419`，在範圍內，回傳 `-419`。

---

小勇者，今天你學會了**如何在雜訊中取數**，也學會與溢位魔獸周旋。
收下這把「**溢位預檢**」的短劍，接下來的試煉會更穩當！
