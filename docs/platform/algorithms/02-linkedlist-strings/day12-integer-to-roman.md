# 新手練功坊 Day 12｜Integer to Roman

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`u485qRIRQpKh_0HmVlv2RQ`）。
:::

勇者，歡迎回到魔法新手村！🧙‍♂️✨
第12關的石門上寫著一串古老符文：**把阿拉伯數字化為羅馬聖文**。長老我帶你**從零到通關**，用故事把觀念刻進腦袋，一路解鎖三招法術、完整範例、常見陷阱與練功題。出發！

---

## 第一幕：符文的來歷（規則鋪陳）

在羅馬王國，六枚「主符」與六對「減法符」能拼出 1\~3999 的一切數字：

* 主符（由大到小）：
  `M=1000, D=500, C=100, L=50, X=10, V=5, I=1`
* 減法對（遇到 4 與 9 的咒式）：
  `CM=900, CD=400, XC=90, XL=40, IX=9, IV=4`

**王國法典**（你要背的重點）：

1. **大在前小在後**相加；
2. 出現「4、9」時，用**小減大**：IV, IX, XL, XC, CD, CM；
3. 同符連續最多三次（III、XXX、CCC、MMM）；
4. 題目範圍：`1 ≤ num ≤ 3999`。

---

## 第二幕：新手法術——貪心之刃

**咒語**：從最大值往下掃，能放就放，放完餘數再往下。

### 走一回真實副本：`num = 1994`

* ≥1000：放 `M` → 剩 994
* ≥900：放 `CM` → 剩 94
* ≥90：放 `XC` → 剩 4
* ≥4：放 `IV` → 剩 0
  收工：`MCMXCIV`

### 程式（Python）

```python
class Solution:
    def intToRoman(self, num: int) -> str:
        pairs = [
            (1000,"M"), (900,"CM"), (500,"D"), (400,"CD"),
            (100,"C"),  (90,"XC"),  (50,"L"), (40,"XL"),
            (10,"X"),   (9,"IX"),   (5,"V"),  (4,"IV"),
            (1,"I")
        ]
        ans = []
        for val, sym in pairs:
            if num == 0: break
            cnt, num = divmod(num, val)
            if cnt: ans.append(sym * cnt)
        return "".join(ans)
```

**為何靈驗？**
因為每一步都選**當前位階**的最短合法寫法（特別是 900/400…），保證局部最優不破壞下一位，最後得到最短且唯一的羅馬字串。

---

## 第三幕：長老密技——四宮格對位術（分位表）

把數字拆成**千、百、十、個**四宮格，各位直接「查表拼接」，速度快、碼又短。

```python
class Solution:
    def intToRoman(self, num: int) -> str:
        M = ["", "M", "MM", "MMM"]  # 0~3000
        C = ["", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"]
        X = ["", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"]
        I = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"]
        return M[num//1000] + C[(num%1000)//100] + X[(num%100)//10] + I[num%10]
```

**觀念小詩**：

> 千位看 M 表，百十個看 C/X/I 表；
> 表內早備好「4、9」減法咒，拿了就貼不會錯。

---

## 第四幕：觀念升華——動態鑄符術（不背表也能寫）

把位階視為三組基底：

* (I,V,X) 代表 1、5、10
* (X,L,C) 代表 10、50、100
* (C,D,M) 代表 100、500、1000

對每一位數字 `d`（0~~9）：「0空、1~~3連 I、4=IV、5=V、6\~8=V後補 I、9=IX」，百位/十位只是把字母換成對應組合。

```python
class Solution:
    def intToRoman(self, num: int) -> str:
        base = [(1,'I','V','X'), (10,'X','L','C'), (100,'C','D','M')]
        parts = []
        parts.append('M' * (num // 1000))  # 千位：0~3 個 M
        num %= 1000
        for val, one, five, ten in reversed(base):  # 先百、再十、再個
            d = num // val
            num %= val
            if d <= 3: parts.append(one * d)
            elif d == 4: parts.append(one + five)
            elif d <= 8: parts.append(five + one * (d - 5))
            else: parts.append(one + ten)
        return "".join(parts)
```

---

## 第五幕：魔法範例集（帶你跑幾次）

* `3  → III`（連三下 I）
* `4  → IV`（4 用減法）
* `8  → VIII`（V 後補三 I）
* `9  → IX`（9 用減法）
* `58 → LVIII`（50=L，8=VIII）
* `1994 → MCMXCIV`（剛跑過）
* `3999 → MMMCMXCIX`（題目上限）

---

## 第六幕：常見陷阱的解咒

1. **以為 4/9 都是連續**：不是 `IIII`、`VIIII`，而是 `IV`、`IX`。
2. **忘記 40/90/400/900**：要用 `XL、XC、CD、CM`。
3. **想寫 0 或 >3999**：標準題目不考，若延伸到更大需另定規 （上劃線=×1000 等）。
4. **重複四次**：同符最多三連；需要就用減法。

---

## 第七幕：複雜度占卜

* 兩種主流寫法（貪心 / 分位表）都只掃**固定 13 個符對或固定 4 宮格**：
  **時間 O(1)**、**空間 O(1)**（結果長度有限）。

---

## 第八幕：練功小試煉

請你不用跑程式，**口算**轉成羅馬：

1. `47`
2. `944`
3. `2024`
4. `2749`

> 參考解（對答案用）：
>
> 1. `XLVII`（40=XL, 7=VII）
> 2. `CMXLIV`（900=CM, 40=XL, 4=IV）
> 3. `MMXXIV`（2000=MM, 20=XX, 4=IV）
> 4. `MMDCCXLIX`（2000=MM, 700=DCC, 40=XL, 9=IX）

---

## 第九幕：村長老的臨門一腳

太好啦，勇者～長老把第12關的**C++**與**Java**兩種常用解法（貪心 & 分位表）都備好，帶你把符文刻進武器上！🧙‍♂️✨

---

## C++ 版本

### ① 貪心法（最大能放就放）

```cpp
class Solution {
public:
    string intToRoman(int num) {
        static const vector<pair<int,string>> table = {
            {1000,"M"}, {900,"CM"}, {500,"D"}, {400,"CD"},
            {100,"C"},  {90,"XC"},  {50,"L"},  {40,"XL"},
            {10,"X"},   {9,"IX"},   {5,"V"},   {4,"IV"},
            {1,"I"}
        };
        string res;
        for (auto &[val, sym] : table) {
            if (num == 0) break;
            int cnt = num / val;
            if (cnt) res.append(cnt, '\0'), res.replace(res.size()-cnt, cnt, string(cnt, sym[0]));
            // 上面兩行等價：res += string(cnt, sym); 只是 string(cnt, sym) 不支援直接用 string 重複串；改寫如下：
            // 更直觀寫法（推薦）：
            // while (num >= val) { res += sym; num -= val; }
            num %= val;
        }
        return res;
    }
};
```

> 小提醒：上面那段 append/replace 太炫了😂，**面試/實戰建議**改回直觀版：

```cpp
class Solution {
public:
    string intToRoman(int num) {
        static const vector<pair<int,string>> table = {
            {1000,"M"}, {900,"CM"}, {500,"D"}, {400,"CD"},
            {100,"C"},  {90,"XC"},  {50,"L"},  {40,"XL"},
            {10,"X"},   {9,"IX"},   {5,"V"},   {4,"IV"},
            {1,"I"}
        };
        string res;
        for (auto &p : table) {
            while (num >= p.first) {
                res += p.second;
                num -= p.first;
            }
        }
        return res;
    }
};
```

### ② 分位映射（千/百/十/個位查表）

```cpp
class Solution {
public:
    string intToRoman(int num) {
        static const string M[] = {"", "M", "MM", "MMM"};
        static const string C[] = {"", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"};
        static const string X[] = {"", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"};
        static const string I[] = {"", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"};
        return M[num/1000] + C[(num%1000)/100] + X[(num%100)/10] + I[num%10];
    }
};
```

---

## Java 版本

### ① 貪心法（最大能放就放）

```java
class Solution {
    public String intToRoman(int num) {
        int[] vals = {1000,900,500,400,100,90,50,40,10,9,5,4,1};
        String[] syms = {"M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"};
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < vals.length; i++) {
            while (num >= vals[i]) {
                sb.append(syms[i]);
                num -= vals[i];
            }
            if (num == 0) break;
        }
        return sb.toString();
    }
}
```

### ② 分位映射（千/百/十/個位查表）

```java
class Solution {
    public String intToRoman(int num) {
        String[] M = {"", "M", "MM", "MMM"};
        String[] C = {"", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"};
        String[] X = {"", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"};
        String[] I = {"", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"};
        return M[num/1000] + C[(num%1000)/100] + X[(num%100)/10] + I[num%10];
    }
}
```

---

## 小抄（快速驗證）

* `3 → III`
* `4 → IV`
* `58 → LVIII`
* `1994 → MCMXCIV`
* `3999 → MMMCMXCIX`

## 複雜度占卜

* 固定表長（13 個符對或 4 宮格），**時間 O(1)**、**空間 O(1)**。
