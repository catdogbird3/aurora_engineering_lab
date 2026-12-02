# Day11－第11題：盛最多水的容器（LeetCode 11）

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`AxzVP19WSaKqV6d0bf-chw`）。
:::
![image](https://hackmd.io/_uploads/r1-9aY3Klx.png)
村長老開講📜：
想像你站在兩道魔法牆前（每根柱子是牆高度），選兩面牆當作容器的左右邊，倒進「法力之水」。能盛的水量＝兩牆之間的距離 × 較矮那面牆的高度。問題是——在所有成對牆中，哪一對能裝最多水？


---

## 題目重述

給定陣列 `height[i]` 代表第 `i` 根牆的高度（寬度皆為 1），找出兩根牆 `L`、`R`，使得：

```
水量 = (R - L) * min(height[L], height[R])
```

最大。

---

## 關鍵直覺（雙指針 Two Pointers）

* 先把左右指針放在最外側 `L=0`、`R=n-1`。
* 目前的面積＝寬 `R-L` × 短邊高度 `min(h[L], h[R])`。
* 接下來要想：要向內縮哪邊？**永遠縮短的那一邊（較矮的邊）**。

  * 因為面積受「短邊」限制；若移動較高的邊，寬度變窄且短邊不變（或更矮），不可能變好。
  * 移動較矮的邊，才有機會遇到更高的牆，讓「短邊高度」提升，抵銷寬度變窄的損失。

> 這個策略保證不會錯過最佳解，是這題的精髓。

---

## 步驟（演算法）

1. `L=0, R=n-1, ans=0`
2. 當 `L < R`：

   * `cur = (R - L) * min(height[L], height[R])`
   * `ans = max(ans, cur)`
   * 若 `height[L] < height[R]`，`L += 1`，否則 `R -= 1`
3. 回傳 `ans`

---

## 例子走一次（村口木樁）

`height = [1,8,6,2,5,4,8,3,7]`

* L=0(1), R=8(7) → 面積 = 8 \* 1 = 8 → 移動較矮 L→1
* L=1(8), R=8(7) → 面積 = 7 \* 7 = 49 → 移動較矮 R←7
* L=1(8), R=7(3) → 面積 = 6 \* 3 = 18 → R←6
* L=1(8), R=6(8) → 面積 = 5 \* 8 = 40 → （相等時隨意一邊）R←5
* L=1(8), R=5(4) → 面積 = 4 \* 4 = 16 → R←4
* L=1(8), R=4(5) → 面積 = 3 \* 5 = 15 → R←3
* L=1(8), R=3(2) → 面積 = 2 \* 2 = 4  → R←2
* L=1(8), R=2(6) → 面積 = 1 \* 6 = 6  → R←1 停
  最大為 **49**。

---

## 複雜度

* 時間：`O(n)`（每根柱最多被指針訪問一次）
* 空間：`O(1)`

---

## 程式碼模版

### Python

```python
from typing import List

class Solution:
    def maxArea(self, height: List[int]) -> int:
        L, R = 0, len(height) - 1
        ans = 0
        while L < R:
            h = min(height[L], height[R])
            ans = max(ans, h * (R - L))
            if height[L] < height[R]:
                L += 1
            else:
                R -= 1
        return ans
```

### C++

```cpp
#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    int maxArea(vector<int>& height) {
        int L = 0, R = (int)height.size() - 1;
        int ans = 0;
        while (L < R) {
            int h = min(height[L], height[R]);
            ans = max(ans, h * (R - L));
            if (height[L] < height[R]) ++L;
            else --R;
        }
        return ans;
    }
};
```

---

## 常見陷阱 & 小撇步

* ❌ 兩兩暴力枚舉 `O(n^2)`，在 n 大時會超時。
* ⚠️ 相等高度時移動任一邊都可（習慣選右邊或左邊即可，結果不受影響）。
* ✅ 若想加速常數時間，可在移動時跳過明顯不可能更好的高度（例如內縮時連續遇到更矮的），但標準解已夠快。

---

## 練功加碼（理解為什麼對）

* 面積由「短邊」決定。固定左右距離，換更高的短邊才可能提升面積。
* 內縮長邊不會提升短邊高度的上限，還會縮小寬度，因此沒有意義。
* 故：每一步去掉不可能參與最佳解的組合，線性時間找到全局最佳。

—

村長老叮嚀：
這題是雙指針經典代表。學會「由決定因素下手移動指針」的思路，後續很多題（例如接雨水、移動窗口）都會更順手。下一關見！🧙‍♂️💧
