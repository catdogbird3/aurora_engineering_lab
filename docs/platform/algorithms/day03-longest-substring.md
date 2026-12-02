# 新手練功坊 Day 3｜Longest Substring Without Repeating Characters

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`5sc6eSn_S5WQVTSKz4kzvA`）。
:::

年輕的程式旅人啊，請坐下，聽村裡的老長老給你講第三天的試煉：LeetCode 第三題「無重複字符的最長子串」的祕訣。泡壺熱茶，隨我漫步在這條滑動視窗的魔法小徑吧！

---
<p align ="center">
	<img src="https://hackmd.io/_uploads/rkylzq-Olg.png)" height="400" >
</p>

## 一、試煉故事

在古老的編程森林裡，每塊踏石上都刻著一個符文（字符），卻不得重複踏上同一符文，否則整條石徑就要重來。你要找到一段「最長的無重複符文路徑」，才能通過長老的考驗。

> **踏石符文示例**
>
> * 石徑：`a → b → c → a → b → c → b → b`
> * 最長穩定路徑：`a → b → c`（長度 3）

---

## 二、長老心法：步步為營

1. **設下滑動之門**

   * 先定義兩枚指針 `left`、`right` 為窗口邊界，並用一個空集合 `window` 記錄當前踏過的符文。
2. **右指探索，左指隨行**

   * 讓 `right` 自 0 開始向前，遇新符文就加入 `window`。
3. **遇重複即收縮**

   * 若 `s[right]` 已在 `window` 中，便讓 `left` 前進並移除 `window` 中對應符文，直到重複消除。
4. **更新最長路徑**

   * 每次移動完 `right`，計算當前窗口長度 `right – left + 1`，並更新 `maxLen`。
5. **結束即收穫**

   * 當 `right` 走遍全路後，`maxLen` 即為你破解試煉的鑰匙。

---

## 三、長老範例

### 3.1 全程詳解代碼 — Python

```python
def lengthOfLongestSubstring(s: str) -> int:
    """
    def       ：定義函式 lengthOfLongestSubstring
    s: str    ：輸入字符串
    -> int    ：回傳最長無重複子串長度
    """
    window = set()      # 窗口內的符文集合
    left = 0            # 窗口左指針
    maxLen = 0          # 最長路徑長度

    for right, ch in enumerate(s):
        # enumerate：同時取得索引與字符
        while ch in window:
            # 若遇重複，收縮左指針並移除符文
            window.remove(s[left])
            left += 1
        window.add(ch)
        # 更新最長長度
        maxLen = max(maxLen, right - left + 1)

    return maxLen
```

---

#### 語法詳解與對應魔法意象

| 語法符號          | 功能說明      | 魔法意象      |
| ------------- | --------- | --------- |
| `set()`       | 创建空集合     | 開啟符文窗口    |
| `left = 0`    | 初始化左指針    | 窗口入口      |
| `for … in …`  | 迴圈遍歷      | 步步前進      |
| `enumerate()` | 同時取得索引與字符 | 同時掌握位置與符文 |
| `while …:`    | 收縮迴圈      | 收起冗餘符文    |
| `remove()`    | 集合中刪除元素   | 消除重複咒語    |
| `add()`       | 集合中加入元素   | 招喚新符文     |
| `max()`       | 取兩者最大值    | 挑選最佳路徑    |
| `return`      | 回傳結果      | 呈現最終成果    |

---

#### 補充語法教學

1. **enumerate**

   ```python
   for idx, ch in enumerate(s):
       # idx：字符位置；ch：字符本身
   ```
2. **集合操作**

   * `x in window`：O(1) 平均檢查
   * `window.remove(x)`、`window.add(x)`：O(1) 平均刪除與加入
3. **雙指針模式**

   * 利用左右指針協調移動，避免 O(n²) 的暴力檢查。

---

### 3.2 C++ 版本詳解

```cpp
#include <string>
#include <unordered_set>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_set<char> window;
        int left = 0, maxLen = 0;
        for (int right = 0; right < s.size(); ++right) {
            // 遇重複即收縮
            while (window.count(s[right])) {
                window.erase(s[left]);
                ++left;
            }
            window.insert(s[right]);
            maxLen = max(maxLen, right - left + 1);
        }
        return maxLen;
    }
};
```

| 語法符號                  | 功能說明   | 魔法意象   |
| --------------------- | ------ | ------ |
| `unordered_set<char>` | 哈希集合   | 迅速檢查符文 |
| `count()`             | 檢測是否存在 | 窗口監視   |
| `erase()`             | 刪除元素   | 消除重複符文 |
| `insert()`            | 加入元素   | 招聚新符文  |
| `max()`               | 取最大值   | 最長需選   |

---

### 3.3 Java 版本詳解

```java
import java.util.HashSet;
import java.util.Set;

public class Solution {
    public int lengthOfLongestSubstring(String s) {
        Set<Character> window = new HashSet<>();
        int left = 0, maxLen = 0;
        for (int right = 0; right < s.length(); right++) {
            while (window.contains(s.charAt(right))) {
                window.remove(s.charAt(left));
                left++;
            }
            window.add(s.charAt(right));
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}
```

| 語法符號                 | 功能說明   | 魔法意象   |
| -------------------- | ------ | ------ |
| `HashSet<Character>` | 哈希集合   | 守護符文窗口 |
| `contains()`         | 檢測是否存在 | 窗口監視   |
| `remove()`           | 刪除元素   | 消除重複符文 |
| `add()`              | 加入元素   | 招聚新符文  |
| `Math.max()`         | 取最大值   | 挑選最長通路 |

---

## 四、時間空間複雜度

年輕的程式旅人，老長老教你如何推導此試煉的複雜度。

---

### 定義問題規模

* 設字符串長度為 \$n\$，故總共迭代 \$n\$ 次。

---

### 時間複雜度推導

1. **每次迭代操作：**

   * 檢查或刪除/加入集合 O(1)
   * 指針移動與計算 O(1)
2. **迴圈次數：**

   * `right` 從 0 到 $n-1$，共 $n$ 次
3. **總時間：**

   $$
     T(n) = n \times O(1) = O(n)
   $$

---

### 空間複雜度推導

1. **輔助空間：**

   * 窗口集合最多存放 \$n\$ 個不同字符 → O(n)
   * 其他指針與變數為固定數量 → O(1)
2. **總空間：**

   * **輔助空間**（不含輸出）：O(n)
   * **若包含輸出結構**（結果子串）：亦為 O(n)

---

### 結論

* **時間複雜度**：\$O(n)\$
* **輔助空間複雜度**：\$O(n)\$

---

## 五、延伸魔法試煉

1. **固定字符集優化**

   * 若字符集大小有限（ASCII），可用長度固定的陣列取代集合，降空間常數。
2. **二分查找 + 哈希**

   * 用滑動窗口結合二分長度，更快定位最長無重複子串。
3. **標記陣列實現**

   * 用「上次出現位置」陣列直接跳過重複，實現 O(n) 無 while 收縮。
4. **變體問題**

   * 最長重複子串、K 次重複允許的最長子串等，皆可套用滑動窗口。

---

## 六、老長老的囑咐

* **耐心觀察**：每次收縮左指針，便是驅散重複魔咒的關鍵。
* **多練習**：手寫滑動窗口，強化指針協調的手感。
* **理解結構**：將「集合」想像成魔法陣，確保無重複即安全通過。
* **拆解推導**：遇到複雜問題，先定義左右指針，再審視何時擴／收，條理分明。

願你在滑動視窗的魔法小徑上，一路無阻，收穫最長的無重複子串！明日，再與老長老共品新試煉。
