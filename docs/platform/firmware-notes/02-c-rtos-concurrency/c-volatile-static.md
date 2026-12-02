下面用「**從問題出發 → 語言概念 → 實務範式 → 決策清單**」的方式，系統化把 `volatile`、`static`，以及它們在 **ISR、中斷、DMA、多執行緒/RTOS 同步**中的角色一次講清楚。最後也會附上**速查表**和**常見誤區**，方便你之後回頭查。

---

# 0）為什麼會需要 `volatile` 跟 `static`？

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`eASsK2xOQVmdhjFTvzfAvg`）。
:::

在一般桌面程式裡，很多變數的變化都很單純：
「我寫進去什麼，之後就照我的流程被讀出來。」

但在嵌入式世界，事情通常沒那麼乖。

你常常會遇到這些狀況：

* **硬體暫存器的值會自己變**
  例如 UART 收到資料、Timer 到點、ADC 轉換完成，對應的暫存器內容都可能被硬體更新。
* **中斷（ISR）會突然插進來改變某個旗標**
  主程式還在跑，ISR 已經偷偷把某個狀態改掉了。
* **DMA 會在 CPU 沒碰它的情況下搬資料**
  CPU 以為記憶體內容沒變，但 DMA 早就寫進去了。
* **RTOS 裡有多個執行緒共享資料**
  你以為只有自己在改，結果另一個 thread 也正在改。

所以嵌入式程式常常有兩大核心問題：

## 問題一：這個值「什麼時候」可能改變？

也就是：

* 它是不是可能被**硬體**改？
* 是不是可能被**ISR**改？
* 是不是可能被**DMA / 另一核心 / 另一執行緒**改？

這一類問題，主要關心的是：
**編譯器能不能假設這個值不會變？**

這就是 `volatile` 要處理的事。

---

## 問題二：這個值要「活多久」、能被「誰看到」？

也就是：

* 這個變數是不是只在函式裡暫時用一下？
* 還是它要在多次呼叫之間保留狀態？
* 它是不是只想給本檔案用，不想被其他 `.c` 檔碰到？

這一類問題，主要關心的是：

* **生命週期（storage duration）**
* **作用範圍（scope）**
* **連結性（linkage）**

這就是 `static` 主要在處理的事。

---

## 一句話先抓重點

* `volatile` 處理的是：**這個值的存取行為要不要每次都真的去記憶體/暫存器拿**
* `static` 處理的是：**這個東西要活多久、以及它能不能被別的檔案看到**

它們不是同一類東西，但在嵌入式裡常常同時出現，所以很容易被混在一起。

---

# 1）先建立 C 語言的三個觀念座標

要真正看懂 `volatile` 和 `static`，先把 C 裡三個容易混在一起的概念拆開：

## 1. 型別限定詞（type qualifier）

這類是用來描述「**這個物件該怎麼被存取**」的。

常見有：

* `const`：我不能透過這個名稱去修改它
* `volatile`：每次都要真的讀/寫，不要偷做最佳化
* `const volatile`：我不能改，但它可能被別人改

這一類比較像是在描述：
**存取規則**

---

## 2. 儲存期（storage duration）

這是在描述：
**這個變數活多久**

常見三種：

### 自動儲存期（automatic storage duration）

通常是函式裡面一般的區域變數。

```c
void foo(void) {
    int x = 0;
}
```

`x` 在進入 `foo()` 時建立，離開 `foo()` 就消失。
通常放在 **stack（堆疊）**。

---

### 靜態儲存期（static storage duration）

在程式啟動時就存在，直到程式結束才消失。

例如：

```c
static int counter;
int global_value;
```

這類通常放在 `.data` 或 `.bss`。

---

### 動態儲存期（dynamic storage duration）

用 `malloc()` / `free()` 管理，放在 heap。

嵌入式常用得比較保守，尤其在資源有限或要求穩定的系統中。

---

## 3. 連結性（linkage）

這是在描述：
**這個名字能不能被其他檔案看到**

### 外部連結（external linkage）

其他 `.c` 檔可以透過 `extern` 使用。

```c
int g_count;
```

---

### 內部連結（internal linkage）

只有這個 `.c` 檔看得到。

```c
static int s_count;
```

這就是 `static` 在檔案層最重要的用途之一：
**做模組封裝**

---

# 2）`volatile` 到底是什麼？

## 核心意思

`volatile` 是在告訴編譯器：

> 這個物件的值可能在你看不到的地方被改變，所以你每次要用它時，都要真的去讀；每次要寫它時，也真的要寫出去，不要自己腦補它不會變。

換句話說，它是在約束**編譯器最佳化行為**，不是在增加 CPU 的同步能力。

---

## 為什麼需要它？

因為編譯器很聰明，會做很多最佳化。
例如你寫：

```c
while (!flag) {
}
```

如果編譯器認為 `flag` 在這段程式中不可能被別人改，它可能會把 `flag` 只讀一次，然後優化成：

```c
if (!flag) {
    while (1) {
    }
}
```

這樣就炸了。因為如果 `flag` 是 ISR 會去改的旗標，那主程式永遠不會重新讀它，自然就永遠跳不出去。

所以這時候你要寫成：

```c
volatile bool flag;
```

讓編譯器知道：
「欸，這個東西你不能偷懶，每次都給我重讀。」

---

# 3）`volatile` 最典型的三種使用場景

## 3.1 記憶體對映硬體暫存器（MMIO）

這是 `volatile` 最經典、最標準的用途。

```c
#define REG_STATUS (*(volatile uint32_t *)0x40000010)

while ((REG_STATUS & DONE_BIT) == 0) {
}
```

這種暫存器的值可能是硬體自己更新的。
如果不用 `volatile`，編譯器可能會認為：

* `REG_STATUS` 這個值沒有被程式修改
* 那我讀一次就好啦

然後就把輪詢搞壞。

所以**只要是 MMIO register，幾乎都要有 `volatile`**。

---

## 3.2 ISR 會改的共享旗標

這是嵌入式初學者最常碰到的場景。

```c
static volatile bool data_ready = false;

void UART_ISR(void) {
    data_ready = true;
}

int main(void) {
    while (!data_ready) {
    }

    // 處理資料
}
```

這裡 `data_ready` 會被 ISR 改，所以主程式不能假設它不變。
因此需要 `volatile`。

---

## 3.3 DMA 或硬體背景寫入的記憶體

例如 DMA 幫你把 ADC 資料搬進 buffer：

```c
static volatile uint16_t adc_buf[128];
```

如果 CPU 在某個時候去看這個 buffer，而 DMA 可能已經在背景更新它，那編譯器也不能假設這塊記憶體是穩定不變的。

不過這邊要注意：
**DMA 問題不一定只靠 `volatile` 就夠。**
很多平台還會涉及 cache coherency、memory barrier、cache invalidate/clean 等議題。
也就是說，`volatile` 只是「不要把讀寫優化掉」，但不保證快取一致性。

---

# 4）`volatile` 能做什麼，不能做什麼？

這邊超重要，因為很多人會把 `volatile` 當成萬用同步神器，結果踩坑。

## `volatile` 能保證的事

它主要保證：

* 編譯器不會把對它的讀寫隨便省略
* 編譯器不會把它當成不變值快取在暫存器裡太久
* 每次使用時，會比較傾向真的去記憶體/暫存器讀寫

---

## `volatile` 不能保證的事

### 1. 不保證原子性（atomicity）

例如：

```c
volatile int x;
x++;
```

`x++` 不代表是一個不可分割的動作。
它通常還是會拆成：

1. 讀 `x`
2. 加一
3. 寫回去

如果這中間被 ISR 或另一執行緒插進來，就可能發生競態。

---

### 2. 不保證互斥（mutual exclusion）

`volatile` 不是鎖。
它不能防止兩個上下文同時改同一份資料。

---

### 3. 不保證執行順序就是你想像的同步順序

它會限制某些最佳化，但不等於完整的記憶體排序機制。
若牽涉多核心、DMA、cache、弱記憶體模型，還需要：

* `atomic`
* memory barrier
* 平台專屬同步指令

---

## 所以一句話記住

`volatile` 的本質是：

> **告訴編譯器：這個值不穩定，別亂優化。**

不是：

> **幫你處理執行緒同步。**

這兩件事差很多，真的差很多。

---

# 5）`static` 到底是什麼？

`static` 比較麻煩，因為它在不同位置有不同效果。
但其實可以整理成兩大類。

---

## 5.1 用在檔案作用域：限制只在本檔可見

```c
static int s_error_count;
static void driver_reset(void);
```

這表示：

* `s_error_count` 只有這個 `.c` 檔能看到
* `driver_reset()` 也只有這個 `.c` 檔能呼叫

這種用途非常適合做**模組封裝**。

例如：

### uart_driver.c

```c
static uint8_t rx_state;
static void parse_byte(uint8_t b) {
    // ...
}
```

### uart_driver.h

```c
void uart_init(void);
void uart_poll(void);
```

外部使用者只能透過 `.h` 提供的 API 操作，不能直接摸你的內部狀態。
這樣模組比較乾淨，也比較不容易被別人亂改壞。

---

## 5.2 用在函式內區域變數：讓值跨呼叫保留

```c
void debounce_step(bool raw)
{
    static uint8_t stable_cnt = 0;

    if (raw) {
        stable_cnt++;
    }
}
```

一般區域變數每次呼叫都重新建立、重新消失。
但加了 `static` 之後，這個變數：

* 不放 stack
* 不會每次函式結束就消失
* 下一次呼叫時，會保留上次的值

這很適合拿來做：

* 去彈跳狀態記錄
* 狀態機內部狀態保存
* 函式內部計數器
* 不想外露但又要跨呼叫保留的暫存狀態

---

# 6）`static` 的實務價值不只是「保留值」

很多人學 `static` 只記得「函式裡加 `static` 會保留值」，但其實在嵌入式裡，它還有幾個很務實的用途。

## 6.1 降低 stack 壓力

如果你在函式裡宣告大陣列：

```c
void foo(void) {
    uint8_t buf[1024];
}
```

這 1024 bytes 會吃 thread stack。
在 RTOS 裡，stack 通常很 precious，亂吃很容易爆。

如果你改成：

```c
static uint8_t buf[1024];
```

它就不放 stack，而是放到靜態區段（`.bss` / `.data`）。

這對嵌入式來說很常見。

但代價是：

* 它不再是 thread-local
* 可能被多處共用
* 需要自己注意 thread safety

---

## 6.2 封裝不想外露的表格/常數

```c
static const uint16_t sine_table[256] = {
    // ...
};
```

這表示：

* 這是一張常數表
* 只有本檔案會用
* 不需要暴露給別的 `.c`

這樣 API 比較乾淨，也避免 namespace 被污染。

---

## 6.3 封裝 helper function

```c
static int crc_calc(const uint8_t *buf, size_t len)
{
    // ...
}
```

如果這個函式只是模組內部的實作細節，就不該暴露出去。
加 `static` 可以防止其他檔案誤用，也避免符號衝突。

---

# 7）`static` 跟 `volatile` 可以一起用嗎？

可以，而且超常見。

## 最典型例子：ISR 共享旗標

```c
static volatile bool g_rx_done = false;
```

這表示：

* `static`：這個變數只在本 `.c` 檔可見
* `volatile`：它可能被 ISR 或硬體異步改變，每次都要真的讀

這組合在驅動層、裸機程式裡很常見。

---

# 8）常見宣告要怎麼讀懂？

這邊很多人會被 C 宣告語法搞到頭昏，我直接幫你拆。

---

## 8.1 `volatile int *p;`

意思是：

> `p` 是一個指向 `volatile int` 的指標

也就是：
**指標指到的資料是 volatile**

```c
volatile int *p = REG_ADDR;
```

通常用來指向硬體暫存器或會被外部更新的資料。

---

## 8.2 `int * volatile p;`

意思是：

> `p` 這個指標本身是 volatile

也就是：

* 指標裡存的位址值可能自己變
* 但它指向的資料本身不一定是 volatile

這比較少見，但在某些特殊硬體情境會出現。

---

## 8.3 `const volatile uint32_t status;`

意思是：

* `volatile`：值可能被外部更新
* `const`：你不能透過這個名稱去修改它

這非常適合形容：

> **硬體會改，但軟體只能讀的狀態暫存器**

---

# 9）實務範式一：ISR 與主程式共享資料

這是最常見的現場問題。

---

## 9.1 簡單旗標：可以用 `volatile`

如果 ISR 只是通知主程式「有事發生了」，而且資料操作非常簡單，常見寫法是：

```c
static volatile bool rx_done = false;

void UART_ISR(void)
{
    rx_done = true;
}

void main_loop(void)
{
    while (!rx_done) {
    }
    rx_done = false;

    // 處理事件
}
```

這種寫法**能動**，但有幾個問題：

* 忙等，浪費 CPU
* 不省電
* 如果事件可能連續來，單一 bool 可能丟事件
* 若讀寫不只是一個簡單布林值，就容易有競態

所以它比較適合：

* 裸機
* 非 RTOS
* 非常簡單的同步需求

---

## 9.2 複雜共享資料：不能只靠 `volatile`

例如 ISR 在更新一個結構體：

```c
typedef struct {
    uint16_t len;
    uint8_t buf[64];
} packet_t;

static volatile packet_t pkt;
```

這不表示主程式讀它就安全。
因為結構體更新可能不是原子的，ISR 可能寫到一半，主程式就讀了。

這時候你通常需要：

* 關中斷保護臨界區
* 雙 buffer
* queue / ring buffer
* atomic 狀態切換

也就是說：

> `volatile` 只能提醒你「它可能會變」，不能保證你讀到的是一致的完整資料。

---

# 10）實務範式二：DMA

DMA 是 `volatile` 常見又常被誤解的地方。

假設 DMA 把資料寫進 buffer：

```c
static volatile uint8_t rx_buf[256];
```

你加 `volatile` 的目的是讓編譯器不要把對 `rx_buf` 的讀取優化掉。
但這仍然不代表你萬無一失，因為真實系統可能還有：

* cache 沒同步
* buffer 尚未寫完就開始讀
* DMA 完成旗標還沒確認
* 多核心記憶體排序問題

實務上常常會搭配：

* DMA done interrupt
* cache invalidate/clean
* barrier
* buffer ownership 狀態機

所以 DMA 的重點通常不是只有「加不加 volatile」，而是：

> **CPU 何時可以安全讀這塊記憶體？**

---

# 11）實務範式三：RTOS / Zephyr 多執行緒同步

這邊是很多人從裸機轉 RTOS 最容易卡住的點。

## 裸機思維

「我有個旗標被 ISR 改，所以我用 `volatile`。」

## RTOS 正統思維

「這不是單純變數問題，這是**同步問題**。」

也就是說，你真正要解的是：

* 如何喚醒等待中的 task？
* 如何讓多個 task 安全共享資料？
* 如何保證計數/旗標更新是原子的？

這時候 `volatile` 就不是主角了，RTOS 核心原語才是主角。

---

# 12）在 Zephyr / RTOS 裡更推薦的做法

## 12.1 通知事件：用 semaphore

如果 ISR 只是通知 task「資料來了」：

```c
K_SEM_DEFINE(rx_sem, 0, 1);

void UART_ISR(void)
{
    k_sem_give(&rx_sem);
}

void uart_task(void)
{
    k_sem_take(&rx_sem, K_FOREVER);
    // 處理資料
}
```

比 `volatile bool` 好在哪？

* task 會睡眠，不忙等
* 更省電
* 語意更清楚：這是「事件通知」
* 比較不容易漏掉同步問題

---

## 12.2 傳資料：用 queue / msgq / fifo

如果不只是通知，而是要傳實際資料，就不要只靠一個旗標。

應改用：

* `k_msgq`
* `k_fifo`
* ring buffer
* mailbox

這樣不只知道「有資料」，還知道「資料是什麼」。

---

## 12.3 原子計數/位元旗標：用 atomic

如果你需要的是：

* 計數器
* bit flag set/clear
* 原子狀態切換

就用 `atomic`。

```c
#include <zephyr/sys/atomic.h>

static atomic_t dropped_cnt = ATOMIC_INIT(0);

void ISR(void)
{
    atomic_inc(&dropped_cnt);
}
```

這比 `volatile int` 安全很多。
因為 `atomic_inc()` 的語意是不可分割更新，`volatile` 完全做不到這件事。

---

## 12.4 保護共享資料：用 mutex

如果多個執行緒都要改同一個共享結構：

```c
static struct k_mutex lock;

k_mutex_lock(&lock, K_FOREVER);
/* 修改共享資料 */
k_mutex_unlock(&lock);
```

這才是在解**互斥問題**。

不是加 `volatile` 假裝世界和平。

---

# 13）一句話記住 RTOS 心法

你可以把它背成這樣：

* **通知/喚醒** → `semaphore` / `queue`
* **互斥** → `mutex`
* **計數/狀態位元** → `atomic`
* **硬體暫存器或必要輪詢** → `volatile`

這樣分類會比死背 `volatile`、`static` 更實用。

---

# 14）決策清單：看到一個變數時，怎麼判斷？

這邊我幫你整理成實務思考流程。

---

## Step 1：這個值會不會被「我流程之外的東西」改？

例如：

* 硬體暫存器
* ISR
* DMA
* 另一核心
* 另一執行緒

### 如果會

先想：

* 是否需要 `volatile`？
* 但這是不是其實是同步問題？

也就是說：

* **只是要避免編譯器誤優化** → `volatile`
* **還涉及誰先誰後、能不能同時改、資料是否一致** → `atomic / mutex / semaphore / queue`

---

## Step 2：這是「通知事件」還是「共享資料」？

這一步很重要。

### 如果只是通知「有事發生」

* 裸機：`volatile flag` 可以勉強接受
* RTOS：優先用 `semaphore`

### 如果是共享資料內容

* 不要只靠 `volatile`
* 應考慮臨界區、mutex、queue、雙 buffer

---

## Step 3：這個東西要不要只給本檔案知道？

如果你不希望別的 `.c` 檔直接碰它，就用檔案層 `static`。

```c
static uint8_t rx_state;
static void parser_reset(void);
```

這是很好的模組設計習慣。

---

## Step 4：這個值要不要跨呼叫保留？

如果需要，就考慮函式內 `static`：

```c
void debounce_step(bool raw)
{
    static uint8_t stable_cnt;
}
```

但也要注意：

* 它不是 thread-local
* 多執行緒呼叫同一函式時，這個變數是共用的

---

## Step 5：讀取順序是否很重要？

某些硬體寄存器或多核心同步情境裡，除了 `volatile` 以外，還需要 barrier：

* `atomic_thread_fence(...)`
* 架構相關 barrier（例如 ARM 的 DMB/DSB/ISB）
* 作業系統/平台提供的同步 API

因為 `volatile` 不等於完整的 memory ordering。

---

# 15）常見錯誤與地雷區

## 地雷 1：以為 `volatile` 可以解 race condition

不能。

```c
volatile int count;
count++;
```

這仍然不是安全的共享遞增。
因為讀、改、寫仍可能被打斷。

---

## 地雷 2：以為 `volatile` 等於 thread-safe

也不是。

`volatile` 只是防止編譯器亂優化。
它不會幫你鎖住共享資源。

---

## 地雷 3：在 ISR 裡做太重的事

ISR 最好快進快出。
通常做法是：

* ISR 設旗標 / give semaphore
* 真正處理資料放到 thread/task

不要在 ISR 裡大搬資料、大量運算、拿 mutex。

---

## 地雷 4：在 ISR 裡用 mutex

大部分 RTOS 不允許 ISR 直接用一般 mutex。
因為 mutex 可能會阻塞，而 ISR 不能睡眠等待。

ISR 應該做的是：

* `k_sem_give()`
* `k_msgq_put()`（視 API 是否支援 ISR）
* 設 atomic flag
* 排程 deferred work

---

## 地雷 5：函式內 `static` 不是 thread-safe

很多人會寫：

```c
int next_id(void)
{
    static int id = 0;
    return id++;
}
```

單執行緒沒事，多執行緒就可能翻車。
因為這個 `static id` 是所有呼叫者共用的。

---

## 地雷 6：大 buffer 改成 `static` 雖然省 stack，但要注意共享問題

這招很常用，但副作用是：

* 所有人都在用同一塊記憶體
* 重入性消失
* 多執行緒不安全

所以這不是白嫖，是拿 stack 換同步負擔。

---

## 地雷 7：把 `volatile` 加滿天飛

有些人遇到怪問題就開始亂撒 `volatile`，像在灑鹽驅魔。
這通常不是好習慣，因為：

* 會讓程式效能變差
* 會隱藏真正的同步設計問題
* 會讓程式意圖變模糊

原則是：

> **只在真的會被外部非同步改動的物件上用 `volatile`。**

---

# 16）速查表

| 情境              | 推薦做法                          | 原因                 |
| --------------- | ----------------------------- | ------------------ |
| 硬體記憶體對映暫存器      | `volatile` / `volatile const` | 值可能被硬體改，不能被快取      |
| ISR 設旗標，主程式輪詢   | `static volatile`             | 可行，但只適合簡單情境        |
| ISR 通知 task 有事件 | `k_sem_give()` / queue        | 比 busy-wait 更正統    |
| 多執行緒共享結構資料      | `k_mutex`                     | 解決互斥問題             |
| 原子計數、bit flag   | `atomic_t`                    | 解決不可分割更新問題         |
| 變數/函式只給本檔案用     | 檔案層 `static`                  | 做模組封裝              |
| 函式內要保留上次狀態      | 區域 `static`                   | 跨呼叫保留值             |
| 常數表不想外露         | `static const`                | 封裝 + 唯讀            |
| DMA 更新 buffer   | 常見需 `volatile` + 同步機制         | 只靠 `volatile` 通常不夠 |

---

# 17）兩個對照小例子

## 範例 A：能跑，但比較土法煉鋼

```c
static volatile bool rx_done = false;

void UART_ISR(void)
{
    rx_done = true;
}

void uart_task(void)
{
    while (!rx_done) {
        // 忙等，CPU 一直空轉
    }

    rx_done = false;
    // 處理資料
}
```

### 問題

* 忙等耗 CPU
* 不省電
* 單一旗標可能漏事件
* 不適合 RTOS 風格

---

## 範例 B：比較像正規軍

```c
K_SEM_DEFINE(rx_sem, 0, 1);

void UART_ISR(void)
{
    k_sem_give(&rx_sem);
}

void uart_task(void)
{
    k_sem_take(&rx_sem, K_FOREVER);
    // 處理資料
}
```

### 好處

* task 可以睡眠
* ISR 只做通知，乾淨俐落
* 同步語意明確
* 比較容易擴充

---

# 18）最後濃縮成一段最好記的結論

你可以把這整件事記成下面這套：

## `volatile`

回答的是：

> **這個值可能會在我沒注意時被改嗎？**

如果答案是會，而且你需要每次都真的去讀/寫它，那就考慮 `volatile`。

典型對象：

* 硬體暫存器
* ISR 共享旗標
* DMA 更新的資料區
* 特定輪詢狀態

但它**不是同步工具**。

---

## `static`

回答的是：

> **這個變數/函式要活多久？要不要只給這個檔案知道？**

典型用途：

* 檔案層封裝
* 函式內保留狀態
* 大 buffer 移出 stack
* 不外露的常數表與 helper function

---

## 真正的同步問題要靠什麼？

不是靠 `volatile`，而是靠：

* `semaphore`
* `queue`
* `mutex`
* `atomic`
* 臨界區
* memory barrier

---
