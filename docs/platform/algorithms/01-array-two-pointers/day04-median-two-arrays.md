# Day4 試煉：LeetCode #4 — 兩個排序陣列的中位數（Median of Two Sorted Arrays）

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`E3b4AA87Say84SjY7Qlmqg`）。
:::

年輕的程式旅人啊，今日我們修練更精巧的心法：以**二分切分**在兩個已排序陣列中找出**中位數**。端穩你的法杖（鍵盤），一步一步走就能通關。
![image](https://hackmd.io/_uploads/HyjeH_V_ll.png)

---

## 一、題目

**中文**：給定兩個已排序整數陣列 `nums1`、`nums2`，回傳兩者合併後的**中位數**（可為小數）。
**English**：Given two sorted arrays `nums1` and `nums2`, return the **median** of the two sorted arrays.

* 期望時間複雜度：`O(log (m+n))`
* 至少一個陣列非空

### 範例

```
nums1=[1,3], nums2=[2]        → 2.0
nums1=[1,2], nums2=[3,4]      → 2.5
nums1=[],    nums2=[1]        → 1.0
nums1=[0,0], nums2=[0,0]      → 0.0
```

---

## 二、兩條修煉路線

### 路線A：合併指標法（好懂）

像合併排序的 merge，一路前進直到走到中位數位置即可。

* 時間 `O(m+n)`、空間 `O(1)`（只用指標與計數）

### 路線B：二分切分法（正宗）

在較短的陣列上做二分，找**切分點** `i`，搭配另一陣列切分點 `j`，使得：

* 左半元素數量 = 右半（或多 1，用於奇數長度）
* 且 `max(left) ≤ min(right)`
  一旦成立，中位數可直接由邊界值組合求得。
* 時間 `O(log min(m,n))`、空間 `O(1)`

---

## 三、心法講解（圖像化邏輯）

令 `A=nums1`, `B=nums2`，確保 `len(A) ≤ len(B)`。
設 `i` 為 `A` 的切點、`j=(m+n+1)//2 - i` 為 `B` 的切點。定義四個邊界（越界用 ±∞）：

* `Aleft=A[i-1]`（i==0 ⇒ -∞）、`Aright=A[i]`（i==m ⇒ +∞）
* `Bleft=B[j-1]`（j==0 ⇒ -∞）、`Bright=B[j]`（j==n ⇒ +∞）

**判斷是否切對：**
若 `Aleft ≤ Bright` 且 `Bleft ≤ Aright` → 切分正確。
否則：

* `Aleft > Bright` → `i` 太大，往左縮
* `Bleft > Aright` → `i` 太小，往右放

**取中位數：**

* 總長奇數：`max(Aleft, Bleft)`
* 總長偶數：`(max(Aleft, Bleft) + min(Aright, Bright)) / 2`

---

## 四、易踩陷阱與邊界

* 一邊空陣列：±∞ 邊界自然處理
* 元素大量重複：不影響，因為只比邊界大小
* 回傳型別：偶數長度需回傳浮點數

---

## 五、程式碼

### Python（二分切分）

```python
def findMedianSortedArrays(nums1, nums2):
    A, B = nums1, nums2
    m, n = len(A), len(B)
    if m > n:
        A, B, m, n = B, A, n, m

    total = m + n
    half = (total + 1) // 2

    lo, hi = 0, m
    import math
    NEG, POS = -math.inf, math.inf

    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i

        Aleft  = A[i-1] if i > 0 else NEG
        Aright = A[i]   if i < m else POS
        Bleft  = B[j-1] if j > 0 else NEG
        Bright = B[j]   if j < n else POS

        if Aleft <= Bright and Bleft <= Aright:
            if total % 2:
                return float(max(Aleft, Bleft))
            return (max(Aleft, Bleft) + min(Aright, Bright)) / 2.0
        elif Aleft > Bright:
            hi = i - 1
        else:
            lo = i + 1

    raise ValueError("Invalid input")
```

### C++（二分切分）

```cpp
#include <bits/stdc++.h>
using namespace std;

double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
    vector<int> A = nums1, B = nums2;
    int m = A.size(), n = B.size();
    if (m > n) { swap(A, B); swap(m, n); }

    int total = m + n, half = (total + 1) / 2;
    int lo = 0, hi = m;
    const int NEG = INT_MIN, POS = INT_MAX;

    while (lo <= hi) {
        int i = (lo + hi) / 2;
        int j = half - i;

        int Aleft  = (i > 0) ? A[i-1] : NEG;
        int Aright = (i < m) ? A[i]   : POS;
        int Bleft  = (j > 0) ? B[j-1] : NEG;
        int Bright = (j < n) ? B[j]   : POS;

        if (Aleft <= Bright && Bleft <= Aright) {
            if (total % 2) return (double)max(Aleft, Bleft);
            return (max(Aleft, Bleft) + min(Aright, Bright)) / 2.0;
        } else if (Aleft > Bright) {
            hi = i - 1;
        } else {
            lo = i + 1;
        }
    }
    throw runtime_error("Invalid input");
}
```

### Java（二分切分）

```java
class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        int[] A = nums1, B = nums2;
        int m = A.length, n = B.length;
        if (m > n) { int[] t=A; A=B; B=t; int tt=m; m=n; n=tt; }

        int total = m + n, half = (total + 1) / 2;
        int lo = 0, hi = m;
        final int NEG = Integer.MIN_VALUE, POS = Integer.MAX_VALUE;

        while (lo <= hi) {
            int i = (lo + hi) / 2;
            int j = half - i;

            int Aleft  = (i > 0) ? A[i-1] : NEG;
            int Aright = (i < m) ? A[i]   : POS;
            int Bleft  = (j > 0) ? B[j-1] : NEG;
            int Bright = (j < n) ? B[j]   : POS;

            if (Aleft <= Bright && Bleft <= Aright) {
                if ((total & 1) == 1) return (double)Math.max(Aleft, Bleft);
                return ((double)Math.max(Aleft, Bleft) + (double)Math.min(Aright, Bright)) / 2.0;
            } else if (Aleft > Bright) {
                hi = i - 1;
            } else {
                lo = i + 1;
            }
        }
        throw new IllegalArgumentException("Invalid input");
    }
}
```

---

## 六、複雜度推導（為何是 `O(log min(m,n))`）

只在較短陣列長度 `m` 上做二分，每步常數時間檢查邊界，迭代約 `log2(m)` 次；空間只用常數變數 → `O(1)`。

---

## 七、手算演練（再扎一針記憶點）

* `A=[1,3], B=[2]`：總長3（奇），`i=1,j=1`
  左側最大 `max(1,2)=2` → `2.0`
* `A=[1,2], B=[3,4]`：總長4（偶），`i=1,j=1`
  左側最大 `3`，右側最小 `2` → `(3+2)/2=2.5`

---

想不想再加一版「**合併指標法**」的三語言簡潔寫法，或我幫你做一張**切分示意圖**輔助記憶？說一聲就加上！
