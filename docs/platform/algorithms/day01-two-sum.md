# 新手練功坊 Day 1｜Two Sum

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`KPy5svBaQ12_ao4Yhba1_g`）。
:::

---

## 一、問題描述

> 給定一個整數陣列 `nums` 和一個目標值 `target`，請你在該陣列中找出 **和為目標值** 的那 **兩個** 數字，並返回它們的索引。
> 你可以假設每種輸入只會有一個答案。但陣列中同一元素在答案里不能重複出現。
> 你可以以任意順序返回答案。


![image](https://hackmd.io/_uploads/BkYdNdNOlx.png)


**範例**

```text
輸入：nums = [2, 7, 11, 15], target = 9  
輸出：[0, 1]  
原因：nums[0] + nums[1] == 9
```

---

## 二、暴力破解（Brute Force）

### 1. 思路

最直觀的做法，就是**兩層迴圈**暴力檢查所有可能的配對：

```python
def two_sum_bruteforce(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i+1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    # 按題意不會走到這裡
```

### 2. 複雜度

* **時間複雜度**：O(n²)，當 n 趨近 10⁵ 時，執行時間會非常長。
* **空間複雜度**：O(1)，只使用常數級額外空間。

> **何時可用？**
>
> * n 很小（幾千以內）或僅作演算法概念演示時可行，但面對大資料集就會超時。

---

## 三、優化思路：一次遍歷 + 哈希表（Hash Map）

### 1. 核心想法

* 每遇到一個數字 `x = nums[i]`，我們只需知道「還缺哪個數字 y 」，使得 `x + y = target`。
* 由此可得：`y = target - x`。
* 若能在 O(1) 時間內查詢到 `y` 是否已在「之前」出現過，就能 **一次遍歷** 解題。

### 2. 演算法步驟

1. **準備**：建立空的哈希表 `seen = {}`，用來存放「數值 → 下標」。
2. **遍歷陣列**（從左到右）：

   * 計算配對所需：

     ```python
     needed = target - nums[i]
     ```
   * 在哈希表查詢 `needed`：

     * 若存在於 `seen` 中 → 直接回傳 `[seen[needed], i]`。
     * 否則 → 把當前數字與下標記入：

       ```python
       seen[ nums[i] ] = i
       ```
3. **結束**：理論上一定會在遍歷中回傳答案。

> 🔗 哈希表原理可參考：[淺談 Hash/Hashtable 與 HashMap](https://rickbsr.medium.com/%E6%B7%BA%E8%AB%87-hash-hashtable-%E8%88%87-hashmap-4e5f5e5d36da)

### 3. 代碼示例（Python）

```python
def two_sum(nums, target):
    seen = {}  # 哈希表：數值 → 下標
    for i, x in enumerate(nums):
        needed = target - x
        if needed in seen:
            # 找到解，回傳之前記錄的下標與當前下標
            return [seen[needed], i]
        # 尚未見過，記錄當前值與下標
        seen[x] = i
    # 題目保證有解，不會到這裡
```

### 4. 執行流程示意

以 `nums = [2, 7, 11, 15]`, `target = 9` 為例：

| 步驟 | i | x = nums\[i] | needed = 9 − x | seen    | 動作                |
| -- | - | ------------ | -------------- | ------- | ----------------- |
| 1  | 0 | 2            | 7              | `{}`    | 7 不在 → 記錄 `{2:0}` |
| 2  | 1 | 7            | 2              | `{2:0}` | 2 在 → 回傳 `[0,1]`  |

### 5. 複雜度分析

* **時間複雜度**：O(n)（單次遍歷，哈希查詢/插入均攤 O(1)）。
* **空間複雜度**：O(n)（哈希表最壞情況存下 n 個鍵值對）。

---

## 四、理解關鍵點

1. **為何用哈希表？**

   * 能即時查詢「某數字是否已出現」並拿到它的下標。

2. **為何只存「之前」的元素？**

   * 確保不重複用到同一位置；每次查詢都只看左邊。

3. **一次遍歷的巧妙**

   * 每掃描到一筆資料，就立刻檢查「有無解」並同時「加入哈希表」，避免回頭。

---

## 五、小結

| 方法   | 時間複雜度 | 空間複雜度 | 優缺點               |
| ---- | ----- | ----- | ----------------- |
| 暴力破解 | O(n²) | O(1)  | 實作簡單，但大 n 時絕對超時   |
| 哈希表法 | O(n)  | O(n)  | 高效簡潔，面對大資料量也能輕鬆應對 |

---

## 六、語法小教室：`enumerate`

在 Python 中，`enumerate` 是迴圈中同時取得「下標」與「值」的利器。

### 1. `enumerate` 是什麼？

* 回傳 `(index, value)` 的迭代器，省去手動維護計數器的麻煩。

### 2. 語法

```python
enumerate(iterable, start=0)
```

| 參數       | 說明                          |
| -------- | --------------------------- |
| iterable | 任意可迭代物件（list、tuple、string…） |
| start    | 下標起始值（預設 0，可改為 1、100…）      |

### 3. 基本範例

```python
fruits = ['apple','banana','cherry']
for idx, fruit in enumerate(fruits):
    print(idx, fruit)
# 0 apple
# 1 banana
# 2 cherry
```

```python
# 從 1 開始編號
for idx, fruit in enumerate(fruits, start=1):
    print(idx, fruit)
# 1 apple
# 2 banana
# 3 cherry
```

### 4. 轉成列表查看

```python
list(enumerate(fruits))
# [(0,'apple'), (1,'banana'), (2,'cherry')]

list(enumerate(fruits, start=100))
# [(100,'apple'), (101,'banana'), (102,'cherry')]
```

### 5. 應用場景與注意事項

* **何時用？**
  需要同時取得索引與值，例如 Two Sum 中要拿到「元素的值」與「它在原陣列中的位置」。
* **別在迴圈中修改 iterable**：若邊迭代邊增減元素，索引可能對不上。

---

## 七、跨語言示例：Two Sum 實作

下面針對 **Two Sum** 問題，分別以 Python、C、C++、Java 四種語言給出完整示例。

---

### 7.1 Python（哈希表法）

```python
def two_sum(nums, target):
    seen = {}  # 哈希表：數值 → 索引
    for i, x in enumerate(nums):
        needed = target - x
        if needed in seen:
            return [seen[needed], i]
        seen[x] = i
    # 題意保證有解
```

---

### 7.2 C（暴力破解法）

```c
#include <stdio.h>

int* two_sum(int* nums, int n, int target, int* returnSize) {
    static int result[2];
    *returnSize = 2;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                result[0] = i;
                result[1] = j;
                return result;
            }
        }
    }
    return NULL;  // 理論上不會到這
}

int main(void) {
    int nums[] = {2, 7, 11, 15};
    int n = sizeof(nums) / sizeof(nums[0]);
    int returnSize;
    int* res = two_sum(nums, n, 9, &returnSize);
    printf("[%d, %d]\n", res[0], res[1]);
    return 0;
}
```

* **說明**：

  * `two_sum` 回傳靜態陣列指標以避免費用者管理記憶體。
  * 雙層迴圈檢查所有組合，時間 O(n²)、空間 O(1)。

---

### 7.3 C++（哈希表法）

```cpp
#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int,int> seen;  // 值 → 索引
    for (int i = 0; i < nums.size(); ++i) {
        int needed = target - nums[i];
        if (seen.count(needed)) {
            return { seen[needed], i };
        }
        seen[nums[i]] = i;
    }
    return {};  // 題意保證有解
}

int main() {
    vector<int> nums = {2, 7, 11, 15};
    auto res = twoSum(nums, 9);
    cout << "[" << res[0] << ", " << res[1] << "]\n";
    return 0;
}
```

* **說明**：

  * 使用 `unordered_map` 做 O(1) 平均查詢。
  * 時間 O(n)、空間 O(n)。

---

### 7.4 Java（哈希表法）

```java
import java.util.HashMap;
import java.util.Map;

public class TwoSum {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer,Integer> seen = new HashMap<>();  // 值 → 索引
        for (int i = 0; i < nums.length; i++) {
            int needed = target - nums[i];
            if (seen.containsKey(needed)) {
                return new int[]{ seen.get(needed), i };
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }

    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15};
        int[] res = twoSum(nums, 9);
        System.out.printf("[%d, %d]%n", res[0], res[1]);
    }
}
```

* **說明**：

  * `HashMap` 提供 O(1) 平均查詢與插入。
  * 時間 O(n)、空間 O(n)。

---

### 小結

| 語言     | 解法    | 核心資料結構          | 時間複雜度 | 空間複雜度 |
| ------ | ----- | --------------- | ----- | ----- |
| Python | 哈希表法  | `dict`          | O(n)  | O(n)  |
| C      | 暴力破解法 | 無（雙迴圈）          | O(n²) | O(1)  |
| C++    | 哈希表法  | `unordered_map` | O(n)  | O(n)  |
| Java   | 哈希表法  | `HashMap`       | O(n)  | O(n)  |

掌握以上各語言的 Two Sum 範例，便能靈活應用到其他需要「快速查詢配對」的場景。若有疑問或想看更多變形題，隨時提問！

---

### 長老寄語

> 「演算法如武學，方法眾多：
>
> * 暴力破解：剛學時就像『蠻力』一招，可速成；
> * 哈希表法：深入理解資料結構後的『內功心法』，效率拔群。
>   多練習、多思考，才能在 LeetCode 江湖中無往不利！」
