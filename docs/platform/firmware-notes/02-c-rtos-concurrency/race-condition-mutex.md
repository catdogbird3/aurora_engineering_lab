# EX8.2 競態條件的視覺化及使用 Mutex 解法

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`IbpnzKdnQwyqoPlPDXNrwg`）。
:::

先來試試看下方的 **Race Condition 互動視覺化實驗室**，直觀觀察兩條執行緒對共享變數執行非原子 `counter++` 時為何會出錯：

<div style="margin: 16px 0; border-radius: 16px; overflow: hidden; border: 1.5px solid var(--aurora-card-border); background: var(--aurora-card-bg);">
  <iframe
    src="https://catdogbird3.github.io/Race_Condition/"
    title="Race Condition Interactive Visualizer"
    style="width: 100%; height: 780px; border: 0; display: block;"
    loading="lazy"
  ></iframe>
</div>

> 若內嵌畫面無法顯示，請直接開啟互動實驗室：[Race Condition Visualizer](https://catdogbird3.github.io/Race_Condition/) · [GitHub 原始碼](https://github.com/catdogbird3/Race_Condition)

再來拆開這個練習，一步一步看它到底在玩什麼把戲 🤓

這個頁面在講的是 **多執行緒 + 共享變數 + race condition + mutex 解法**。我照順序說：

---

## 1. 這個範例在做什麼？

官方說明：

* 建立 **兩個 thread（thread0 / thread1）**，
* 這兩個 thread 都會去跑同一個 `shared_code_section()`，
* 這裡面會操作兩個共享變數：`increment_count` 跟 `decrement_count`，
* 設計目標是：**兩個變數的和永遠要等於 `COMBINED_TOTAL`（例如 40）**。

然後系統設定成：

```c
#define THREAD0_PRIORITY 4
#define THREAD1_PRIORITY 4
```

兩個 thread **同優先順序**，加上啟用 **time slicing = 10ms**，也就是 scheduler 會在兩個 thread 中輪流切換。

---

## 2. 程式邏輯在做什麼？

### 2.1 共享變數與常數

```c
#define COMBINED_TOTAL   40
int32_t increment_count = 0;
int32_t decrement_count = COMBINED_TOTAL;
```

設計概念：

* 一開始：

  * `increment_count = 0`
  * `decrement_count = 40`
  * 所以 `0 + 40 = 40` ✅

### 2.2 `shared_code_section()` 核心邏輯

裡面大概是這樣：

```c
increment_count += 1;
increment_count = increment_count % COMBINED_TOTAL;

decrement_count -= 1;
if (decrement_count == 0) {
    decrement_count = COMBINED_TOTAL;
}
```

直白講：

* `increment_count` 每次 +1
* 如果到 40，就用 `% COMBINED_TOTAL` 把它變回 0（0~39 循環）
* `decrement_count` 每次 -1
* 如果變成 0，就重設成 40（1~40 循環）

如果**只有一個 thread**，每次呼叫 `shared_code_section()`，兩個變數會這樣走：

| Call 次數 | increment_count | decrement_count | 和  |
| ------- | --------------- | --------------- | -- |
| 初始      | 0               | 40              | 40 |
| 1       | 1               | 39              | 40 |
| 2       | 2               | 38              | 40 |
| ...     | ...             | ...             | 40 |

所以它在註解說，只要邏輯正確，就要滿足：

> `increment_count + decrement_count == COMBINED_TOTAL` 永遠為真。

為了檢查這個 invariant，它在 `shared_code_section()` 後面又加了一段檢查：

```c
if (increment_count + decrement_count != COMBINED_TOTAL) {
    printk("Race condition happend!\n");
    printk("Increment_count (%d) + Decrement_count (%d) = %d \n",
           increment_count, decrement_count, (increment_count + decrement_count));
    k_msleep(400 + sys_rand32_get() % 10);
}
```

只有**出錯的時候**才會印 log。

---

## 3. 為什麼一開始沒事？（只有 thread0 使用）

一開始範例是這樣：

```c
void thread0(void)
{
    printk("Thread 0 started\n");
    while (1) {
        shared_code_section();
    }
}

void thread1(void)
{
    printk("Thread 1 started\n");
    while (1) {
        //shared_code_section();   // 先註解掉
    }
}
```

這時候只有 `thread0` 在呼叫 `shared_code_section()`，
所以 **沒有其他 thread 會同時來動這兩個變數**。

結果：

* sum 一直維持 40，
* if 條件永遠是 false，
* 終端機只會看到：

```text
*** Booting nRF Connect SDK ***
Thread 0 started
Thread 1 started
```

沒有 race condition log 被印出來。
---

## 4. 為什麼一開放 thread1 就爆？（本質是 race condition）

接著照步驟，把 `thread1` 也改成會呼叫 `shared_code_section()`：

```c
void thread1(void)
{
    printk("Thread 1 started\n");
    while (1) {
        shared_code_section();
    }
}
```

這時候輸出變成這樣：

```text
*** Booting nRF Connect SDK ***
Thread 0 started
Thread 1 started
Race condition happend!
Increment_count (6) + Decrement_count (35) = 41
Race condition happend!
Increment_count (7) + Decrement_count (34) = 41
...
Race condition happend!
Increment_count (0) + Decrement_count (1) = 1
...
```

你會看到總和有時變成 41，有時甚至變 1（0+1），完全超出預期。
**關鍵原因：`shared_code_section()` 不是原子操作，兩個 thread 會中途打架。**

### 4.1 想像一下實際發生什麼事（簡化版 step-by-step）

假設目前：

```text
increment_count = 5
decrement_count = 35
（所以 sum = 40）
```

現在 thread0 跟 thread1 都在 while(1) 一直跑 `shared_code_section()`。

#### 可能的交錯順序：

1. **thread0 執行到：**

   ```c
   increment_count += 1;   // 從 5 變成 6
   ```

   這時記憶體：

   * `increment_count = 6`
   * `decrement_count = 35`

2. scheduler 說：「來，換 thread1 上場」

3. **thread1 執行完整的 `shared_code_section()`：**

   * `increment_count += 1;` → 6 → 7
   * `% COMBINED_TOTAL` 不變 → 7
   * `decrement_count -= 1;` → 35 → 34
   * `decrement_count != 0`，所以不 reset

   此時記憶體變成：

   * `increment_count = 7`
   * `decrement_count = 34`
   * sum = 41（已經壞掉了，**但 thread0 還不知道**）

4. scheduler 又切回 **thread0**，它接著從剛剛中斷後的程式位置繼續（也就是已經做完 `increment_count += 1;` 之後）：

   * `increment_count = increment_count % COMBINED_TOTAL;` → 7 % 40 → 7
   * `decrement_count -= 1;` → 34 → 33
   * `decrement_count != 0`，不 reset

   現在：

   * `increment_count = 7`
   * `decrement_count = 33`
   * sum = 40（**又剛好回到 40**）

但注意：

* 在 thread1 執行完那一次時，sum 已經變成 41，
* 所以在 thread1 裡面做 `if (inc + dec != 40)` 的時候，就會觸發「Race condition happend!」那段 printk。

也就是說：

> **兩個 thread 共用同一組變數，操作的時候中途被 scheduler 插隊，所以整個 “+1 / -1 / reset” 的「組合動作」被拆成別的 thread 也插一腳的複雜交錯，導致 sum 短暫變錯。**

更誇張的情況是，交錯得更尷尬時，會出現：

```text
increment_count (0) + decrement_count (1) = 1
```

這代表某次執行，兩邊邏輯剛好「重複 reset / 多扣 / 多加」之類交錯，
把和直接打爆成 1。

---

## 5. 為什麼要用 mutex？（原理）

官方解釋得很直白：

> 這就是典型的「多執行緒共享資源」導致的 race condition。
> 解法是：用 **mutex** 來保護 critical section（`shared_code_section()` 裡面對共享變數的操作），
> 確保「同一時間只會有一個 thread 在執行這段程式碼」。

### 5.1 Zephyr 裡的 mutex 怎麼用？

1. 先定義一個 mutex：

   ```c
   K_MUTEX_DEFINE(test_mutex);
   ```

2. 在 `shared_code_section()` 開頭鎖住 mutex：

   ```c
   k_mutex_lock(&test_mutex, K_FOREVER);
   ```

3. 在 if 判斷前解鎖（或你也可以包整個函式）：

   ```c
   k_mutex_unlock(&test_mutex);
   ```

概念上就變成：

```c
void shared_code_section(void)
{
    k_mutex_lock(&test_mutex, K_FOREVER);

    // === 這裡是 critical section ===
    increment_count += 1;
    increment_count = increment_count % COMBINED_TOTAL;

    decrement_count -= 1;
    if (decrement_count == 0) {
        decrement_count = COMBINED_TOTAL;
    }
    // === critical section 結束 ===

    k_mutex_unlock(&test_mutex);

    if (increment_count + decrement_count != COMBINED_TOTAL) {
        // 印 race condition log
    }
}
```

### 5.2 加了 mutex 之後會發生什麼事？

* 如果 **thread0** 已經拿到 `test_mutex`：

  * 它在跑 `shared_code_section()` 的時候，
  * **thread1 呼叫 `k_mutex_lock()` 會被 block（睡覺）**，
  * 直到 thread0 `k_mutex_unlock()` 釋放 mutex，thread1 才能進來。

* 所以：

  * 任何時刻最多只有 **一個 thread** 能改 `increment_count` / `decrement_count`，
  * `+1 / -1 / reset` 這一組操作變成「不可被插隊」的原子區塊（雖然 CPU 指令上還是多條，但 scheduler 不會讓另一個 thread 在中途執行這段），
  * sum 就不會短暫變壞，log 也不會再印。

官方也說：

> 加上 mutex 之後，輸出會跟只開 thread0 時一樣 —— 不會再看到任何 "Race condition happend!" 的訊息。
---

## 6. 小整理（順一下觀念）

你可以這樣記：

1. **核心概念：**

   * `increment_count` + `decrement_count` 應該一直都是 `COMBINED_TOTAL`。
   * 這個「不變條件（invariant）」就是用來檢查有沒有 race condition。

2. **為什麼單一 thread OK？**

   * 沒有人跟它搶，程式邏輯被完整執行，順序固定 → 不會出錯。

3. **為什麼兩個 thread 就爆？**

   * Zephyr 的 scheduler 可以在任意時刻（尤其是 time slicing 時）切換 thread。
   * `shared_code_section()` 裡的操作不是「一行 = 一顆原子指令」；
     中間可以被切換到另一個 thread，造成「你算一半，我來插隊再算一半」，
     讓兩個 thread 對同一個變數做了不一致的組合操作 → sum 歪掉。

4. **mutex 解決什麼？**

   * 把 `shared_code_section()` 變成一個「同時間只能一個人進去」的房間。
   * 其他 thread 想進來會被卡在門口（lock blocked），
   * 直到裡面那個人（某個 thread）`unlock` 出來，下一個才能進去。
   * 變數操作就不會被交錯 → race condition 消失。

---

如果你有把官方的 `l8_e2` 或 `l8_e2_sol` 專案抓下來在 VS Code 跑，
你可以：

* 先 **把 mutex 的部份註解掉**，看 log 一直跳 Race condition；
* 再把 `k_mutex_lock / unlock` 加回來，重 build → log 就安靜了。


[1]: https://academy.nordicsemi.com/courses/nrf-connect-sdk-fundamentals/lessons/lesson-8-thread-synchronization/topic/exercise-2-8/ "Exercise 2 – Mutexes - Nordic Developer Academy"
