# 新手練功坊 Day 2｜Add Two Numbers

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`tGtAvUdER0yX2eTL7myWwA`）。
:::

年輕的程式旅人啊，請坐下，聽村裡的老長老給你講第二天的試煉：LeetCode 第二題「Add Two Numbers」的祕訣。泡壺熱茶，隨我走進這條魔法鏈表的小徑吧！

---
![image](https://hackmd.io/_uploads/BJB87qWOeg.png)


## 一、試煉故事

在古老的編程森林裡，兩位勇者各自持有一串神秘符文（鏈結串列），每個符文代表一位數字，且順序 **顛倒** 存放（最低位在最前頭）。他們需要合力，將這兩串符文相加，才可召喚出一股新的魔力串列。

> **勇者符文示例**
>
> * 勇者 A：$2 → 4 → 3$ （代表 342）
> * 勇者 B：$5 → 6 → 4$ （代表 465）
> * 合力之後：$7 → 0 → 8$（代表 807）

---

## 二、長老心法：步步為營

1. **設下虛擬起點**

   * 先造一顆「虛擬頭」（dummy），如同開啟魔法領域的傳送門，方便我們一路累積新符文。
2. **雙指同時探索**

   * 讓 `p` 指向 A 的串列，`q` 指向 B 的串列，並設一名助手 `curr` 走在 dummy 身後。
3. **進位魔法**

   * 當我們走過任一串列尚未到盡頭，就取出當前符文值 `x`、`y`（若已走完，則值為 0），再加上 `carry`（上次進位），化作 `sum`。
   * `carry = sum // 10`，將大於九的魔法攜帶到下一位；
   * 新符文值為 `sum % 10`，由 `curr.next` 承接，`curr` 再向前一步。
4. **終極進位**

   * 當雙指都走到盡頭，若 `carry` 還有餘力（>0），則再追加一枚新符文。
5. **返回魔法串列**

   * 從 `dummy.next` 啟程，你將看到合力之後，新的符文之路。

---

## 三、長老範例

### 3.1 全程詳解代碼-PYTHON

```python
# ——— 符文節點定義 ———
class ListNode:
    """
    class：定義一個「類別」ListNode，用以代表鏈結串列的節點。
    """
    def __init__(self, val=0, next=None):
        """
        def    ：宣告函式（method）。
        __init__：初始化方法，當你 new ListNode(...) 時會自動執行。
        self   ：指向當前物件實例，所有屬性都透過它存取。
        val=0  ：參數預設值，若未傳入就設為 0。
        next=None：預設下一個節點為 None（無節點）。
        """
        self.val = val      # 屬性賦值，把傳入的數字 val 存至節點的 val 屬性
        self.next = next    # 屬性賦值，將下一個節點引用存至 next 屬性

# ——— 相加函式 ———
def addTwoNumbers(l1: ListNode, l2: ListNode) -> ListNode:
    """
    def       ：定義函式名稱 addTwoNumbers。
    l1, l2    ：函式參數，皆為 ListNode 類型（型別提示）。
    -> ListNode：回傳值型別提示，表示回傳一個 ListNode。
    """
    dummy = ListNode(0)      # 變數 dummy：一個「虛擬頭」節點，起始不存實際數字
    curr, p, q = dummy, l1, l2
    # 多重賦值：一次將 dummy、l1、l2 分別存入 curr、p、q
    carry = 0                # 進位變數，初始化為 0

    # ——— 逐節點相加迴圈 ———
    while p or q:            # while 迴圈：只要 p!=None 或 q!=None，就持續執行
        x = p.val if p else 0  
        # 三元運算子：若 p 存在，取 p.val，否則 x=0
        y = q.val if q else 0
        total = x + y + carry
        # 四則運算：加法將兩位符文與進位合一

        carry = total // 10
        # 整數除法 //：取得商，作為下一次的進位值

        curr.next = ListNode(total % 10)
        # 取餘數 %：作為當前位的新符文，透過 curr.next 連接

        curr = curr.next
        # 指標前進：curr 指向新創的節點

        if p:                 # if 條件判斷：若 p 不為 None
            p = p.next        #   p 前進到下一個節點
        if q:
            q = q.next

    # ——— 最後可能殘留的進位 ———
    if carry:                
        curr.next = ListNode(carry)
        # 若 carry > 0，創造新節點存放

    return dummy.next       # return：回傳 dummy.next，跳過虛擬頭，得到結果鏈表
```

---

### 語法詳解與對應魔法意象

| 語法符號       | 功能說明        | 魔法意象                  |
| ---------- | ----------- | --------------------- |
| `class`    | 定義新物件類別     | 創造一種「符文」的結構範本         |
| `def`      | 定義函式或方法     | 為魔法陣法命名與成書            |
| `__init__` | 類別建構子       | 創世儀式，為每個符文節點注入初始能量    |
| `self`     | 類別實例自身      | 每張魔法符文自身的靈魂           |
| `=`        | 賦值          | 咒語的能量注入，將數值封存於符文      |
| `,`（逗號）    | 同時賦值、多重定義參數 | 一次呼喚多道魔法              |
| `while …:` | 迴圈結構        | 在魔法陣上不斷施法，直至條件不符為止    |
| `or`       | 邏輯或         | 只要其中一支魔法符文還沒消失，就繼續    |
| `if …:`    | 條件分支        | 巡視符文是否存在，若有則施加相應魔法    |
| `//`       | 整數除法        | 從總能量中提煉出「進位」的靈魂       |
| `%`        | 取餘          | 剔除過量能量，留下該位真正的符文值     |
| `None`     | Python 的空值  | 空無符文，魔法領域的「虛空」        |
| `return`   | 回傳結果        | 將最終的魔法符文串列呈現在勇者面前     |
| `#`        | 註解          | 咒語旁的口訣、備忘，對人類說明而不影響執行 |

---

### 補充語法教學

1. **型別提示（Type Hints）**

   * `l1: ListNode, l2: ListNode`、`-> ListNode`：可協助 IDE 檢查參數與回傳型別，但非強制執行。
2. **三元運算子**

   ```python
   x = p.val if p else 0
   ```

   等同：

   ```python
   if p:
       x = p.val
   else:
       x = 0
   ```
3. **多重賦值**

   ```python
   curr, p, q = dummy, l1, l2
   ```

   一次同時將三個變數設定，不用分三行寫。
4. **物件屬性存取**

   * `node.val`、`node.next`：取得或設定物件的欄位。
5. **None 與布林運算**

   * 在 Python 中，`None` 被視為 False；非空物件視為 True，可直接用於條件判斷。

---
好，那老長老這就再為你獻上 C++ 與 Java 版本的詳細語法拆解，讓三大語言的每一行咒語都一清二楚！

---

### 3.2 C++ 版本詳解

```cpp
// ——— 符文節點定義 ———
struct ListNode {
    int val;              // 節點儲存的數字
    ListNode *next;       // 指向下一個節點的指標

    ListNode(int x)       // 構造函式，用來初始化新節點
        : val(x), next(nullptr) {}  
    /* 
       : val(x)           // 初始化列表語法，把 x 賦值給 val
       , next(nullptr)    // 把 next 指向空（nullptr）
    */
};

class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        ListNode dummy(0);      // 虛擬頭節點，值設 0
        ListNode* curr = &dummy;// curr 指向 dummy，負責串接新節點
        int carry = 0;          // 進位變數

        // 只要 l1 或 l2 還有節點，就繼續
        while (l1 != nullptr || l2 != nullptr) {
            int x = (l1 != nullptr) ? l1->val : 0;
            // 三元運算：若 l1 有節點，取其 val，否則 0
            int y = (l2 != nullptr) ? l2->val : 0;
            int sum = x + y + carry;
            carry = sum / 10;     // 商作為新進位

            curr->next = new ListNode(sum % 10);
            // 取餘數 % 作當前位，new 分配新節點
            curr = curr->next;    // curr 前進

            if (l1) l1 = l1->next; // 指標前進
            if (l2) l2 = l2->next;
        }

        if (carry > 0) {
            // 若最後還有進位，補一節點
            curr->next = new ListNode(carry);
        }
        return dummy.next; // 回傳跳過 dummy 的結果
    }
};
```

#### C++ 主要語法解釋

| 語法符號                      | 功能說明                | 魔法意象           |
| ------------------------- | ------------------- | -------------- |
| `struct`                  | 定義「結構體」，可包含多個成員     | 為符文鑄造一個複合容器    |
| `int val;`                | 整數成員                | 存儲符文能量         |
| `ListNode *next;`         | 指標（pointer），指向同類型結構 | 指引到下一段魔法之路     |
| `ListNode(int x)`         | 構造函式                | 在創世時刻注入初始符文值   |
| `: val(x), next(nullptr)` | 初始化列表               | 立即為成員賦初值       |
| `class` / `public`        | 類別與存取控制             | 為魔法提供命名空間與公開接口 |
| `new`                     | 動態配置記憶體，回傳指標        | 召喚新符文節點於魔法空間   |
| `nullptr`                 | 空指標                 | 指向虛空           |
| `while (…)`               | 迴圈                  | 循環施法，直到條件不符    |
| `?:`                      | 三元運算子               | 快速決策符          |
| `/`                       | 除法                  | 從總能量提煉進位       |
| `%`                       | 取餘                  | 剔除多餘部分，保留當前符文  |
| `->`                      | 指標成員存取              | 用魔杖指向下一節點      |
| `return`                  | 回傳                  | 完成儀式，呈現最終魔法串列  |

---

### 3.3 Java 版本詳解

```java
// ——— 符文節點定義 ———
class ListNode {
    int val;           // 儲存數字
    ListNode next;     // 指向下一節點

    ListNode(int x) {  // 建構子
        val = x;       // 給 val 賦值
        next = null;   // next 預設為 null（空）
    }
}

public class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0);  // 虛擬頭
        ListNode curr = dummy;             // 串接指標
        int carry = 0;                     // 進位

        while (l1 != null || l2 != null) {
            int x = (l1 != null) ? l1.val : 0;
            int y = (l2 != null) ? l2.val : 0;
            int sum = x + y + carry;
            carry = sum / 10;

            curr.next = new ListNode(sum % 10);
            curr = curr.next;
            if (l1 != null) l1 = l1.next;
            if (l2 != null) l2 = l2.next;
        }

        if (carry > 0) {
            curr.next = new ListNode(carry);
        }
        return dummy.next;  // 回傳真實結果
    }
}
```

#### Java 主要語法解釋

| 語法符號                 | 功能說明                    | 魔法意象        |
| -------------------- | ----------------------- | ----------- |
| `class`              | 定義類別                    | 為符文建立藍圖     |
| `int`                | 原始資料型態——整數              | 符文的魔力容器     |
| `ListNode next;`     | 物件引用（reference），指向同類型物件 | 指引到下一法陣     |
| `ListNode(int x)`    | 建構子                     | 創世符文初始化     |
| `null`               | 空值                      | 虛空          |
| `public` / `private` | 存取修飾詞，控制外部是否可見          | 魔法等級：公開或隱藏  |
| `new`                | 建立新物件                   | 召喚全新符文節點    |
| `while (…)`          | 迴圈                      | 連續施法，直至條件結束 |
| `?:`                 | 三元運算子                   | 魔法中的快速判斷    |
| `/`                  | 除法                      | 進位之力提煉      |
| `%`                  | 取餘                      | 保留當前位符文     |
| `.`（點運算）             | 物件成員存取                  | 用魔杖點擊打開下一節點 |
| `return`             | 回傳                      | 儀式結束，顯現結果   |


## 四、時間空間複雜度

年輕的程式旅人，老長老教你如何一步步推導「Add Two Numbers」這道試煉的時間與空間複雜度。

---

### 定義問題規模

* 設第一串符文（鏈表）長度為 m，第二串為 n。
* 我們的迴圈「只要任一串未走完就繼續」，總共會執行 k 次，其中

  $$
    k = \max(m,\,n)
  $$

---

### 時間複雜度推導

1. **主迴圈：**
   每次迭代，我們做以下固定步驟：

   * 取值 `x = p.val if p else 0`、`y = q.val if q else 0` （O(1)）
   * 加法與整數除／取餘運算 `total = x+y+carry`、`carry = total//10`、`digit = total%10`（O(1)）
   * 指標移動與節點分配 `curr.next = ListNode(...)`、`curr = curr.next`、`p = p.next`、`q = q.next`（O(1)）

2. **迴圈次數：**
   迴圈最多跑 k 次（因為長度較長的那串決定了迭代次數）。

3. **總時間：**

   $$
     T(m,n) = k \times O(1) = O(k) = O\bigl(\max(m,n)\bigr)
   $$

4. **常數項：**
   加上最後一次可能的「殘留進位」檢查與節點創建，也是 O(1)，不改變整體階段。

---

### 空間複雜度推導

1. **輸出所需空間：**
   我們創造了一條新的符文串列，長度最多為 k+1（若最高位又產生一個進位節點）。

2. **輔助空間：**
   除了結果鏈表節點外，演算法只使用了固定數量的變數：`dummy`、`curr`、`p`、`q`、`carry`，共 O(1)。

3. **總空間：**

   * **附加空間（output excluded）**：O(1)
   * **包括輸出**：O(k)

---

### 結論

* **時間複雜度**：

  $$
    O\bigl(\max(m,n)\bigr)
  $$
* **輔助空間複雜度**（不包含結果串列）：

  $$
    O(1)
  $$
* **總空間複雜度**（含結果串列）：

  $$
    O\bigl(\max(m,n)\bigr)
  $$

---

### 老長老的囑咐

* 下次遇到遍歷兩結構的問題，都可同樣以「迭代次數×單次操作成本」的方法推導時間複雜度。
* 判斷空間時，先區分「輔助空間」與「輸出空間」，各自計算，才不會混淆。

願你符文試煉萬無一失！


至此，第二日的符文試煉便告一段落。願你在鏈表之森中游刃有餘，明日再與老長老分享你的新發現！


## 五、延伸魔法試煉

1. **正序符文相加**

   * 若符文的最高位在前，先將兩串反轉，或用「棧」輔助，再施展相同手法。
2. **三勇者符文合力**

   * 三串或更多串符文，加法一樣，將多個值同時累加，再管理 `carry`。
3. **大數陣列版**

   * 不用鏈表，用陣列儲存數字，模擬同樣的逐位相加。
4. **遞迴魔法**

   * 用後序遞迴至尾端，再自底向上處理加法與進位，感受呼叫堆疊之美。

---

## 六、老長老的囑咐

* **耐心**：逐節點相加如同細品茶湯，務必一步步來。
* **進位**：當遇到 `sum ≥ 10`，別忘帶著魔法進入下一輪。
* **練習**：多寫幾次，手感如同刻印符文，越刻越順手。
* **逐行揣摩**：遇到不熟的語法，先在 REPL（互動式提示字元）裡試試輸出結果。
* **多變形練習**：試著把 `while` 換成 `for`＋`itertools.zip_longest`，或改用 `stack` 做正序相加。
* **符文演練**：手動在紙上模擬一輪相加，理解 carry 是如何傳遞的。

年輕的旅人，今夜夢中可練習一次實作，明日再來與老長老分享收穫。祝你在 LeetCode 的森林中，馳騁無阻！
