# DAY2｜BLE 廣播的幾種型態 (Advertising Types)

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`1Vsn8v8dRqeQtqtTgOKDXQ`）。
:::

拆成兩層：
1️⃣ 先懂三個維度的概念
2️⃣ 再看 4 種 legacy advertising type 各是怎麼組合的

---

## 1. 三個關鍵維度

官方是用三個屬性來分類廣播類型：([Nordic Developer Academy][1])

1. **Connectable / Non-connectable（可連線 / 不可連線）**

   * *Connectable*：Central（例如手機）看到廣告後，可以發起 **連線請求**，進入 connection。
   * *Non-connectable*：就算手機看到這顆裝置，也**不能對它建立連線**，只能當路過資訊看板。

2. **Scannable / Non-scannable（可掃描 / 不可掃描）**

   * *Scannable*：Scanner 可以對廣告發 **scan request**，裝置會回一包 **scan response**，多給一點額外資料。
   * *Non-scannable*：不接受 scan request，看到的就只有那一包廣播本體。

3. **Directed / Undirected（定向 / 非定向）**

   * *Directed*：廣播裡面**指定目標裝置的位址**，是「我只在找某一台」，例如只發給之前配對過的 PC。
   * *Undirected*：廣播是給 **任何人都可以看到** 的，「有緣就來連」。

---

## 2. 四種 Legacy Advertising 類型

BLE legacy advertising 一共就 4 種組合（不是 8 種，很多組合規格沒開放）。Nordic 那頁有一張表，大概長這樣：([Nordic Developer Academy][1])

| 廣播類型              | Connectable | Scannable | Directed | 說人話版                        |
| ----------------- | ----------- | --------- | -------- | --------------------------- |
| `ADV_IND`         | ✅           | ✅         | ❌        | 最常見：可連線、也可被掃更多資料的「大家來認識我」模式 |
| `ADV_DIRECT_IND`  | ✅           | ❌         | ✅        | 只想**快速跟某一台**重新連線，不理其他人      |
| `ADV_SCAN_IND`    | ❌           | ✅         | ❌        | 只提供資訊、不讓連線，但可以掃描拿更多資料       |
| `ADV_NONCONN_IND` | ❌           | ❌         | ❌        | 純廣播、不能掃、不能連線 → 典型 beacon 模式 |

下面一個一個講：

---

### 2.1 `ADV_IND` – 一般連線用廣播（Connectable + Scannable + Undirected）

* **性質**：

  * 可連線 ✅
  * 可掃描 ✅
  * 非定向（任何 Scanner 都能看到）
* 用途：

  * 這是**預設、最常用**的廣播型態。([Nordic Developer Academy][1])
  * 例如你的一般 Peripheral（溫度計、遙控器、nRF DK）要讓手機找到、掃資料、再建立連線，基本上就是用 `ADV_IND`。
* 流程概念：

  1. 裝置定期發 `ADV_IND`
  2. 手機看到後，可以先送 scan request 拿 scan response（更多字串、UUID 等）
  3. 覺得 OK，再送 connect request 建立連線

---

### 2.2 `ADV_DIRECT_IND` – 快速指名再連線（Directed Connectable, Non-scannable）

* **性質**：

  * 可連線 ✅
  * 不可掃描 ❌
  * 定向 ✅
* 特色＆用途：

  * 廣播裡面含有**目標 Central 的位址**，就像在喊：「欸某某 PC，你來連，我只等你。」([Nordic Developer Academy][1])
  * 不接受 scan request，直接讓目標裝置來連，流程比較短 → **連線速度更快，也少一來一回**。
  * 典型例子：藍牙滑鼠斷線後想要**趕快重新連回原本的 PC**，不需要再被其他手機掃來掃去。([Nordic Developer Academy][1])
* 一句話：

  > 已經認識的兩個裝置，要「快速復合」的時候用它。

---

### 2.3 `ADV_SCAN_IND` – 只給你看，不給你連（Scannable, Non-connectable）

* **性質**：

  * 不可連線 ❌
  * 可掃描 ✅
  * 非定向
* 特色＆用途：

  * 裝置**不接受連線請求**，但接受 scan request，可以回一包 scan response。([Nordic Developer Academy][1])
  * 適合：「我只想當資料看板，讓大家掃一下多拿點資訊，但不要讓人來建立長連線」的情境。
  * 例如：簡單資訊展示、或你只想用廣播 + scan response 傳一點額外 metadata。
* 心法：

  > 有點像「只能問問題，但不能加好友」的廣播。

---

### 2.4 `ADV_NONCONN_IND` – 純 Beacon 模式（Non-connectable, Non-scannable）

* **性質**：

  * 不可連線 ❌
  * 不可掃描 ❌
  * 非定向
* 特色＆用途：

  * 只是一直播廣告資料，**完全不收任何封包**：

    * 不接受 scan request
    * 不接受 connect request
  * 因為不用切到接收模式，所以 **Radio 幾乎只會 TX，不 RX → 超省電**。([Nordic Developer Academy][1])
  * 典型情境：Beacon（iBeacon、Eddystone 那種），只丟 UUID / URL，讓附近的人「被動接收」，但永遠不跟任何裝置建立連線。([維基百科][2])
* 心法：

  > 完全單向廣播的「發射塔」，誰愛聽就自己來聽。

---

## 3. 實務上怎麼選？

可以用一個懶人邏輯表：

* **我要讓手機真的連上來控制 / 傳資料？**

  * ✅ 是 →

    * 只想給任何人連：用 **`ADV_IND`**
    * 只想讓「某一台已知裝置」飛快重連：用 **`ADV_DIRECT_IND`**
* **我只想廣播資料，不需要連線？**

  * ✅ 是 →

    * 還想讓別人掃描多拿一點資訊：**`ADV_SCAN_IND`**
    * 只要超省電、純 Beacon：**`ADV_NONCONN_IND`**

之後你在 nRF Connect SDK 裡設定 `bt_le_adv_param` 的時候看到 `BT_LE_ADV_IND / BT_LE_ADV_DIRECT_IND / BT_LE_ADV_SCAN_IND / BT_LE_ADV_NCONN_IND` 這些，就可以直接對應到上面這套思維，而不是死背名字。

[1]: https://academy.nordicsemi.com/courses/bluetooth-low-energy-fundamentals/lessons/lesson-2-bluetooth-le-advertising/topic/advertising-types/?utm_source=chatgpt.com "Advertising types - Nordic Developer Academy"
[2]: https://en.wikipedia.org/wiki/Bluetooth_Low_Energy_beacon?utm_source=chatgpt.com "Bluetooth Low Energy beacon"
