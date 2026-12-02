# 通用的程式命名規則教學

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`2HuqhEUBRo-9CFydI5mrLQ`）。
:::

命名這件事，核心其實很簡單：

**名字不是寫給電腦看的，是寫給人看的。**

電腦只在乎能不能執行，
但你、同事、未來三天後已經失憶的自己，會很在乎：

* 這個東西是什麼？
* 它拿來幹嘛？
* 跟別的變數差在哪？

所以好命名 = **看得懂、猜得到、風格一致**。

---

# 1. 命名的目標是什麼？

一個好的名稱，應該做到這三件事：

## 1）看名字就知道它是什麼

例如：

```text
age
userName
batteryLevel
```

看到就大概知道意思。

---

## 2）看名字就知道它拿來做什麼

例如：

```text
retryCount
isConnected
totalPrice
```

這些名稱不只表示資料內容，還暗示了用途。

---

## 3）在同一份專案裡風格一致

不要今天寫：

```text
userName
UserAge
battery_level
TOTALprice
```

這種像四個不同宇宙的人一起寫的。

應該統一風格，這樣整份程式才乾淨。

---

# 2. 最基本的命名原則

這些幾乎所有語言都適用。

## 原則 1：名稱要有意義

不要寫：

```text
a
x
tmp
data
test
```

除非情境非常明確，不然這些都很空泛。

改成：

```text
userAge
motorSpeed
sensorValue
connectionState
```

這樣比較像人類語言。

---

## 原則 2：不要太短，也不要太長

太短：

```text
n
t
val
```

看不懂。

太長：

```text
theTotalNumberOfStudentsWhoAreCurrentlyWaitingForRegistration
```

這又太浮誇，像在寫小說。

所以最好是：

* **夠清楚**
* **不要囉嗦**

例如：

```text
studentCount
waitListCount
registrationTotal
```

---

## 原則 3：避免模糊名稱

像這些很危險：

```text
data
info
value
temp
flag
```

它們不是不能用，而是太模糊。

例如 `data` 到底是哪種資料？
`flag` 到底是哪個狀態？
`temp` 是暫存？溫度？臨時檔？

更好的寫法：

```text
sensorData
userInfo
adcValue
isPaired
temperatureCelsius
```

---

## 原則 4：名稱要反映型態或角色

看名字最好就能猜到它是什麼類型的東西。

例如：

* 布林值：`isReady`, `hasError`, `canRetry`
* 數量：`userCount`, `retryCount`
* 狀態：`connectionState`, `motorMode`
* 時間：`startTime`, `timeoutMs`

這很重要，因為好名字會讓你少看很多註解。

---

## 原則 5：保持一致

如果你決定用 `userName`，後面就不要又出現：

```text
user_name
UserName
username
```

除非專案本來有明確規範，不然同一個概念應該盡量固定寫法。

---

# 3. 常見命名風格

這些不是對錯問題，是**風格選擇**。重點是統一。

---

## 1）camelCase

第一個字小寫，後面單字首字母大寫。

```text
userName
totalPrice
batteryLevel
motorSpeed
```

常見於：

* Java
* JavaScript
* C#
* 很多一般變數 / 函式命名

---

## 2）PascalCase

每個單字首字母都大寫。

```text
UserName
TotalPrice
BatteryManager
MotorController
```

常見於：

* 類別名稱
* 型別名稱
* 某些框架元件名稱

---

## 3）snake_case

全部小寫，用底線分隔。

```text
user_name
total_price
battery_level
motor_speed
```

常見於：

* Python
* C 專案
* Linux / embedded 風格
* 檔名

---

## 4）SCREAMING_SNAKE_CASE

全部大寫，用底線分隔。

```text
MAX_BUFFER_SIZE
DEFAULT_TIMEOUT_MS
UART_BAUDRATE
```

常見於：

* 常數
* 巨集
* 固定設定值

---

# 4. 不同類型的名稱，怎麼取比較好？

這個很實用，因為你平常不是只命名變數而已。

---

## 1）變數名稱

變數通常代表「某個值」。

好例子：

```text
age
temperature
batteryLevel
userName
retryCount
```

避免：

```text
a
x1
data
thing
```

---

## 2）布林值名稱

布林值最好一看就知道是 **true / false** 類型。

建議開頭：

* `is`
* `has`
* `can`
* `should`
* `enable` / `enabled`

例如：

```text
isConnected
hasError
canRetry
shouldUpdate
isCharging
```

這種名字讀起來很自然：

* `isConnected == true`
* `hasError == false`

超順。

---

## 3）函式名稱

函式通常表示「做一件事」，所以建議用**動詞開頭**。

例如：

```text
readData
sendPacket
updateStatus
calculateTotal
connectDevice
```

不要取成太像名詞：

```text
data
packet
status
```

因為函式是動作，不是物品。

---

## 4）類別 / 模組名稱

類別通常表示「一種角色或物件」，建議用**名詞**。

例如：

```text
User
BatteryManager
MotorController
DeviceConfig
SensorReader
```

---

## 5）常數名稱

常數代表固定不變的值，建議讓它看起來很明顯。

例如：

```text
MAX_RETRY_COUNT
DEFAULT_TIMEOUT_MS
PI
ADC_REFERENCE_VOLTAGE
```

這樣別人一看就知道：
喔，這不是一般變數，別亂改。

---

## 6）集合 / 陣列 / 清單

如果是一堆資料，名稱最好能表達「複數」或集合感。

例如：

```text
users
studentList
errorMessages
sensorValues
deviceQueue
```

不要明明是陣列，名字還像單一物件：

```text
user
message
value
```

不然很容易誤解。

---

# 5. 好命名 vs 壞命名

## 壞命名

```text
a
temp
data
flag
value
test1
abc
```

問題：

* 太短
* 太模糊
* 沒語意
* 不知道用途

---

## 好命名

```text
userAge
temporaryFilePath
sensorData
isFactoryMode
adcValue
unitTestResult
deviceAddress
```

優點：

* 看得懂
* 有場景
* 有角色
* 猜得到用途

---

# 6. 什麼時候可以用短名字？

不是完全不能用短名字。
有些情境短名字反而合理。

## 可以接受的情況

### 1）簡單迴圈計數器

```text
i
j
k
```

這是公認可接受的。

---

### 2）數學公式或很短的區域邏輯

例如：

```text
x
y
z
n
```

如果你在寫數學演算法、座標、矩陣，這些通常可以接受。

---

## 不建議的情況

如果是重要業務資料，就不要偷懶。

例如不要這樣：

```text
n = 25
f = true
t = 3000
```

改成：

```text
studentCount = 25
isFinished = true
timeoutMs = 3000
```

直接從「神秘代碼」進化成「人類可閱讀」。

---

# 7. 常見地雷

這些真的很常踩。

---

## 地雷 1：同義不同寫

例如同一專案裡同時出現：

```text
userName
username
user_name
nameOfUser
```

很亂。

---

## 地雷 2：用縮寫但沒人看得懂

像：

```text
cfg
msg
btn
tmp
rx
tx
```

有些縮寫可以接受，但前提是團隊都懂。

像嵌入式常見的 `rx`, `tx`, `adc`, `cfg` 可能還行，
但如果縮到只剩你自己看得懂，那就是在埋雷。

---

## 地雷 3：名稱跟用途不符

例如：

```text
userList
```

結果裡面不是 list，只是一個使用者物件。

或：

```text
isUpdate
```

這名字很怪，不知道是「正在更新」還是「是否要更新」。

更自然的寫法：

```text
isUpdating
shouldUpdate
```

---

## 地雷 4：過度依賴註解救命名

如果你要寫：

```text
int x; // 這是馬達目前轉速
```

那你其實應該直接命名成：

```text
int motorSpeed;
```

好的命名能減少很多沒必要的註解。

---

# 8. 一套新手最穩的通用命名建議

如果你現在還沒有團隊規範，先用這套很穩。

## 變數

用 `camelCase` 或 `snake_case`，二選一就好。

例如：

```text
userAge
batteryLevel
retryCount
```

或

```text
user_age
battery_level
retry_count
```

---

## 布林值

用這些開頭：

```text
isConnected
hasError
canRetry
shouldSave
```

---

## 函式

用動詞開頭：

```text
readConfig
saveFile
connectDevice
sendMessage
```

---

## 類別

用 `PascalCase`：

```text
UserManager
BatteryMonitor
MotorController
```

---

## 常數

用全大寫底線：

```text
MAX_BUFFER_SIZE
DEFAULT_RETRY_COUNT
```

---

# 9. 命名時可以問自己的 7 個問題

每次取名卡住時，拿這份 checklist 很有用。

1. 這名字看得出它是什麼嗎？
2. 這名字看得出它拿來幹嘛嗎？
3. 這名字會不會太短？
4. 這名字會不會太長？
5. 這名字和同專案其他寫法一致嗎？
6. 這名字是不是容易誤解？
7. 這個名稱若三個月後再看，我還看得懂嗎？

如果第 7 題答案是「不一定」，那通常就該重取了。

---

# 10. 一句話總結

**好命名不是華麗，是讓人不用猜。**

所以通用命名規則的精華就是：

* 用有意義的字
* 讓名稱反映用途
* 布林值像問句
* 函式像動作
* 類別像角色
* 常數要明顯
* 整個專案風格一致

---

# 11. 給新手的簡易範例

## 不推薦

```text
a = 18
data = 150.99
flag = true
tmp = "Aurora"
```

## 推薦

```text
age = 18
totalPrice = 150.99
isConnected = true
userName = "Aurora"
```

---
