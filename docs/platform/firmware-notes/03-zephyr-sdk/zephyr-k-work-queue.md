# EX7-3｜高優先序別被重活綁死：k_work_queue 入門（含兩種作法比較）

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`YPITIuHOTCKYgoZi36RVRQ`）。
:::


## 目標

* 認識「**把不急、久耗時的工作**從高優先序 thread **轉交**給低優先序的 **workqueue**」這個典型 RTOS 手法。
* 用列印時間（本回合消耗 ms）觀察：offload 前後，兩條 thread 的公平性與延遲差異。

---

## 專案骨架與設定

### `prj.conf`（精簡即可）

```conf
CONFIG_PRINTK=y
CONFIG_THREAD_NAME=y
CONFIG_INIT_STACKS=y
CONFIG_THREAD_STACK_INFO=y
```

### `CMakeLists.txt`

```cmake
cmake_minimum_required(VERSION 3.20.0)
find_package(Zephyr REQUIRED HINTS $ENV{ZEPHYR_BASE})
project(ex_workqueue_basics)
target_sources(app PRIVATE src/main.c)
```

---

## 完整程式（可用開關切換兩種方法）

> 將 `#define USE_WORKQUEUE` 設為 `0` = 不 offload（Baseline）
> 設為 `1` = 使用 workqueue offload（建議）

```c
/* 
 * SPDX-License-Identifier: Apache-2.0
 * 說明：
 * - USE_WORKQUEUE=0：thread0 自己做 emulate_work()（不 offload）
 * - USE_WORKQUEUE=1：thread0 把 emulate_work() 丟給低優先序 workqueue
 */

#include <zephyr/kernel.h>
#include <zephyr/sys/printk.h>
#include <string.h>

/* === 開關：兩種方法切換 === */
#define USE_WORKQUEUE 1

/* === Stack 與優先序設定 === */
#define THREAD0_STACKSIZE       512
#define THREAD1_STACKSIZE       512
#define WORKQ_THREAD_STACK_SIZE 512

/* 數字越小優先序越高（2 > 3 > 4）*/
#define THREAD0_PRIORITY 2
#define THREAD1_PRIORITY 3
#define WORKQ_PRIORITY   4

/* === Workqueue 所需的 Stack 與實體 === */
#if USE_WORKQUEUE
static K_THREAD_STACK_DEFINE(offload_wq_stack, WORKQ_THREAD_STACK_SIZE);
static struct k_work_q offload_work_q;   /* 初始為 0 即可 */
#endif

/* === 模擬「不急但久耗時」的工作 ===
 * 使用 volatile 免得被最佳化；這段會吃 CPU 一段時間（約數十毫秒，視晶片與 -O 等級而異）
 */
static inline void emulate_work(void)
{
    for (volatile int i = 0; i < 300000; i++) {
        /* busy loop */
    }
}

/* ===（僅在 USE_WORKQUEUE=1 時）把工作包成 k_work，交給 workqueue 執行 === */
#if USE_WORKQUEUE
struct work_info {
    struct k_work work;
    char name[25];   /* 範例欄位，實務上可放 debug 名稱 */
} my_work;

static void offload_function(struct k_work *item)
{
    ARG_UNUSED(item);
    emulate_work();  /* 真正的重活在這裡執行，但此時跑在「低優先序」的 workqueue thread 上 */
}
#endif

/* === thread0：高優先序 ===
 * Baseline：自己做 emulate_work()
 * Offload ：提交 k_work 到低優先序 workqueue
 */
static void thread0(void)
{
    /* 量測：本回合 thread0 花了多久（越短越不易「堵住」別人） */
    int64_t ts, dt;

#if USE_WORKQUEUE
    /* 1) 啟動自訂 workqueue（給它專屬 stack 與最低優先序） */
    k_work_queue_start(&offload_work_q,
                       offload_wq_stack,
                       K_THREAD_STACK_SIZEOF(offload_wq_stack),
                       WORKQ_PRIORITY,
                       NULL);

    /* 2) 初始化 work item 與對應處理函式 */
    strcpy(my_work.name, "Thread0 emulate_work()");
    k_work_init(&my_work.work, offload_function);
#endif

    while (1) {
        ts = k_uptime_get();

#if USE_WORKQUEUE
        /* 把重活交給低優先序 workqueue，thread0 本回合很快就能讓出 CPU */
        k_work_submit_to_queue(&offload_work_q, &my_work.work);
#else
        /* 不 offload：自己做重活，較長時間占著 CPU */
        emulate_work();
#endif

        dt = k_uptime_delta(&ts);
        printk("thread0 yielding this round in %lld ms\n", dt);

        /* 留一點空檔，讓 scheduler 安排其他工作；也避免高優先序長時間「黏著」CPU */
        k_msleep(20);
    }
}

/* === thread1：低優先序，持續執行相同 emulate_work() 觀察公平性 === */
static void thread1(void)
{
    int64_t ts, dt;

    while (1) {
        ts = k_uptime_get();
        emulate_work();                     /* 一樣做重活，但此 thread 優先序較低 */
        dt = k_uptime_delta(&ts);

        printk("thread1 yielding this round in %lld ms\n", dt);
        k_msleep(20);
    }
}

/* 建立兩條 thread（立即啟動，起始延遲 0） */
K_THREAD_DEFINE(thread0_id, THREAD0_STACKSIZE, thread0, NULL, NULL, NULL,
                THREAD0_PRIORITY, 0, 0);
K_THREAD_DEFINE(thread1_id, THREAD1_STACKSIZE, thread1, NULL, NULL, NULL,
                THREAD1_PRIORITY, 0, 0);

/* main() 不是必要，留空即可（或放初始化記錄） */
int main(void)
{
    printk("workqueue tutorial start. USE_WORKQUEUE=%d\n", USE_WORKQUEUE);
    return 0;
}
```

---

## 逐段解釋「為什麼」

### 1) 為什麼要設不同優先序？

* RTOS 調度規則：**數字越小，優先序越高**。
* 我們刻意設定 `thread0`（2）比 `thread1`（3）**更高**，模擬「高優先序可能霸佔 CPU」的真實情境。

### 2) `emulate_work()` 是什麼？

* 它是一段**忙迴圈**（busy loop），**不會主動讓出 CPU**，用來模擬「壓縮、演算法、寫檔前處理…」這類久耗時、非即時的工作。
* 放在高優先序裡會讓低優先序很難排到時間。

### 3) 為什麼需要自訂 workqueue？

* Zephyr 內建 system workqueue，但**實務常會自訂一條**、**給更低的優先序**，把不急的事丟進去；
* 這樣高優先序 thread 只做「發任務」的快事，不會綁死 CPU。

### 4) `k_work_queue_start()` 的四個關鍵參數

* `&offload_work_q`：你的 workqueue 實體。
* `offload_wq_stack` + `K_THREAD_STACK_SIZEOF(...)`：**專屬 stack**，避免和別的 thread 打架。
* `WORKQ_PRIORITY`：把它設**最低優先序**，確保它不會搶走即時性。
* `NULL`：進階設定（如名稱、時間片），入門用不到。

### 5) `k_work_init()` ＆ `k_work_submit_to_queue()`

* `k_work_init(&my_work.work, offload_function)`：把「要做的事」綁定到 `offload_function()`。
* `k_work_submit_to_queue(&offload_work_q, &my_work.work)`：**提交任務**，實際執行將在 **workqueue 的 thread** 中進行。

### 6) `k_uptime_delta()` 為何好用？

* 用來量測「本回合 thread 花了多久」，可觀察 offload 前後差異。
* Offload 後 `thread0` 幾乎立刻結束（可能 0–1ms），`thread1` 則會比較穩定得到時間片。

### 7) `k_msleep(20)` 的角色

* 在 cooperative 調度（或時間片很長）情況下，主動**讓出 CPU**，讓 scheduler 排其它工作。
* 也避免「高優先序永遠醒著」，造成低優先序飢餓（starvation）。

---

## 兩種方法的差異與選擇

| 面向              | 不 offload（thread0 直接做） | offload 到 workqueue         |
| --------------- | ---------------------- | --------------------------- |
| `thread0` 回合時間  | 較長（被重活拖住）              | **很短**（只負責提交任務）             |
| `thread1` 被壓制程度 | **高**（常搶不到 CPU）        | **低**（較公平）                  |
| 系統回應性           | 易被高優先序長任務拉高延遲          | **更可預期**，高優先序多半能即時回應        |
| 記憶體成本           | 較低                     | 需要多一條 workqueue 的 **stack** |
| 程式複雜度           | 較簡單                    | 稍增（work item/queue）         |
| 適用情境            | 「所有事都很快」或「只有單一任務」      | **有重活、不急**、希望提升整體公平性與流暢度    |

**實務建議**：

* **ISR / 高優先序 thread**：只做**短小**的「收/發信號、丟任務、更新旗標」。
* **重活（編解碼、壓縮、批次處理、寫檔）**：包成 `k_work` → 丟到**較低優先序**的 workqueue。

---

## 常見錯誤與排雷

1. **忘了 start workqueue**：沒呼叫 `k_work_queue_start()` 就 `k_work_submit...` → 任務不會跑。
2. **workqueue 優先序設太高**：變成跟高優先序搶 CPU，違背 offload 初衷。
3. **work 還在跑就又重複提交**：同一個 `k_work` 未完成就重投，會被忽略；需要排隊請用 `k_work_delayable` 或不同 `k_work` 物件。
4. **stack 太小**：看到 HardFault/怪重啟，先把 `WORKQ_THREAD_STACK_SIZE` 調大測試。
5. **在 work handler 內阻塞太久**：雖然它低優先序，但也可能堆積；必要時再切更細或用 message queue 分流。

---

## 建置與執行（nRF54L15 DK 範例）

```bash
west build -b nrf54l15dk/nrf54l15/cpuapp --sysbuild -p always -d build
west flash -d build
```

> Terminal會印出：
>
> * **不 offload**：
> `thread0`/`thread1` 單回合常見 20ms + emulate_work 的耗時；使得`thread1` 常被擠壓。
> ![不 offload](https://academy.nordicsemi.com/wp-content/uploads/2022/03/Lesson7_Exer3_Diagram.png)
> 其輸出在Terminal結果如下：

```Terminal
*** Booting nRF Connect SDK ***
*** Using Zephyr OS ***
thread0 yielding this round in 23 ms
thread0 yielding this round in 24 ms
thread1 yielding this round in 50 ms
thread0 yielding this round in 23 ms
thread0 yielding this round in 23 ms
thread1 yielding this round in 50 ms
thread0 yielding this round in 24 ms
thread0 yielding this round in 23 ms
thread1 yielding this round in 50 ms
thread0 yielding this round in 23 ms
```
> * **offload**：`thread0` 幾乎 0–1ms 就結束一回合去睡；`thread1` 時間更穩定。
> ![offload](https://sp-ao.shortpixel.ai/client/to_webp,q_glossy,ret_img,w_1536/https://academy.nordicsemi.com/wp-content/uploads/2023/11/Ex_3_offloading_work_2_v2-Copy-1536x1118.png)
> > 其輸出在Terminal結果如下：

```Terminal
*** Booting nRF Connect SDK ***
*** Using Zephyr OS ***
thread0 yielding this round in 0 ms
thread0 yielding this round in 0 ms
thread1 yielding this round in 26 ms
thread0 yielding this round in 0 ms
thread0 yielding this round in 0 ms
thread1 yielding this round in 26 ms
thread0 yielding this round in 0 ms
thread0 yielding this round in 0 ms
thread1 yielding this round in 27 ms
thread0 yielding this round in 0 ms
thread0 yielding this round in 0 ms
thread1 yielding this round in 27 ms
thread0 yielding this round in 0 ms
thread0 yielding this round in 0 ms
```
---
本文參考
https://academy.nordicsemi.com/courses/nrf-connect-sdk-fundamentals/lessons/lesson-7-multithreaded-applications/topic/exercise-3-7/
> [time=Fri, Dec 5, 2025 11:48 AM]
