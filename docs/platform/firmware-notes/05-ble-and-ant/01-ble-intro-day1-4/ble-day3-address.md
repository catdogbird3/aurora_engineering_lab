# DAY3｜Bluetooth Address 藍牙位址

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`Go1ch6hPRpuoZyR19wbsjw`）。
:::

我把這一頁當成「**藍牙門牌號入門**」來講：

---

## 1. 為什麼每顆 BLE 裝置都需要地址？

* 每一個 Bluetooth LE 裝置，都有一個 **48-bit 的地址**（6 bytes，長得像 `AA:BB:CC:DD:EE:FF`）。([Nordic Developer Academy][1])
* 中心端要找你、連你、配對你，都靠這一串地址識別你，就像網路卡的 MAC 位址一樣。

---

## 2. 大架構：先分 Public / Random

官方把藍牙地址先分成兩大類：

1. **Public address（公開地址）**
2. **Random address（隨機地址）**

Random 裡面又再切：

* **Static** vs **Private（會變）**
* Private 又分 **Resolvable** vs **Non-resolvable**

但實際上，裝置真正「拿來用」的類型只有這四種：

1. Public address
2. Random static address
3. Random private resolvable
4. Random private non-resolvable

---

## 3. 四種實際會用到的地址型態

### 3.1 Public address（公開地址）

* **誰給的？**

  * 在工廠就被燒進去，由廠商向 **IEEE 申請地址區段**，保證全球唯一。
* **會不會變？**

  * 不會，**裝置一生固定不變**。
* **缺點**：

  * 要付 IEEE 費用、而且地址是固定的 → 容易被長期追蹤。

很多人會把它叫 **Bluetooth MAC address**，因為跟以太網 / Wi-Fi 用的是同一個 IEEE pool。

---

### 3.2 Random static address（隨機靜態地址）

* **誰決定？**

  * 你自己可以設定（在晶片內寫死），或是開機時生成一次。
* **規則**：

  * 開機後就固定，**不能在 runtime 中亂換**。
* **優點**：

  * 不用跟 IEEE 申請，也不收費 → **低成本替代 Public**。
* 實務上：

  * Nordic 課程也說：**所有 BLE 裝置一定要有 public 或 random static 其中之一**，而 random static 在 IoT 裡超常見。
你可以把它當成：

> 「我自己取的一個固定門牌號，只要我不亂改，就很像專屬 MAC。」

---

### 3.3 Random private address（隨機私有地址）—會變的那種

這類地址是為了 **避免被追蹤、保護隱私** 用的，會定期更換。
又分兩種：

#### (a) Resolvable Random Private Address（可解析）

* 特點：

  * 表面上會一直變，但對「有鑰匙的人」來說是可以解的。
* 使用ㄧ：身份解析金鑰**IRK（Identity Resolving Key）**

  * 裝置跟可信任的對象（例如配對過的手機）共享一把 IRK。
  * 每次要換地址時，用 IRK 產生新的 random private address。
  * 手機收到這串新的地址時，用 IRK 算一算，就能「解碼」知道：

    > 啊，這其實是那台原本的裝置，只是換了一套偽裝。
* 真正的身份（Public 或 Random static）還存在，只是被「遮住」而已。

#### (b) Non-resolvable Random Private Address（不可解析）

* 特點：

  * 地址會換，而且**沒人有鑰匙可以把它還原成真實身份**。
* 用途：

  * 純粹是防追蹤，想當完全匿名的發射源。
* 官方也說：**不太常用**。

---

## 4. 總結表

| 型態                                | 會不會變         | 需不需要 IEEE | 可不可以解出真身份   | 常見用途              |
| --------------------------------- | ------------ | --------- | ----------- | ----------------- |
| **Public**                        | 不會變          | ✅ 要       | 不需要解，本來就真實  | 高階裝置、需要正式 MAC 的產品 |
| **Random static**                 | 開機可改，run 中不變 | ❌ 不用      | 本身就是「固定身分」  | 普通 IoT 裝置最常用的主地址  |
| **Resolvable random private**     | 會定期變         | ❌ 不用      | ✅ 用 IRK 可解出 | 既要防追蹤又要讓配對過的裝置認得你 |
| **Non-resolvable random private** | 會定期變         | ❌ 不用      | ❌ 完全不可解     | 偶爾用於匿名廣播、防追蹤      |

---


[1]: https://academy.nordicsemi.com/courses/bluetooth-low-energy-fundamentals/lessons/lesson-2-bluetooth-le-advertising/topic/bluetooth-address/ "Bluetooth address - Nordic Developer Academy"
