<script setup>
const prompt02 = `目前 Wi-Fi 斷線後無法自動重新連線。

請先重現問題，分析狀態機與相關程式碼，必要時加入 Debug Log。

建立可重現的 Test Case，確認修正前測試失敗，再進行最小範圍修改。自行執行編譯與測試，最多迭代五次。

若仍失敗或需要硬體操作，停止並回報。

最後提供 Root Cause、Git Diff、Build Result、Test Result 與剩餘風險。不得修改正式分支或部署。`
</script>

# DEMO 3–4：Wi-Fi Driver Debug 與測試

## 06｜DEMO 3：Wi-Fi Driver 自動 Debug

課前刻意準備一個有 Bug 的 C 語言專案（可直接使用本儲存庫附帶的 `labs/wifi-driver-demo`），模擬 **Wi-Fi 斷線後無法重新連線**。

::: info 教學說明
以下為教學用的簡化狀態機，並非任何實際產品的 Driver。
:::

<ArchitectureDiagram kind="state-machine" />

```c
typedef enum {
    WIFI_IDLE,
    WIFI_CONNECTING,
    WIFI_CONNECTED,
    WIFI_ERROR
} wifi_state_t;

static wifi_state_t state = WIFI_IDLE;

void wifi_connect(void)
{
    state = WIFI_CONNECTING;
}

void wifi_on_connected(void)
{
    state = WIFI_CONNECTED;
}

void wifi_on_disconnected(void)
{
    // BUG: Missing state transition
}

void wifi_process(void)
{
    if (state == WIFI_IDLE) {
        wifi_connect();
    }
}
```

當 Wi-Fi 斷線時，`wifi_on_disconnected()` 未重置狀態，導致狀態仍然停留在 `WIFI_CONNECTED`，因此 `wifi_process()` 不會重新觸發連線。

### AI 自動 Debug 工作流程

<PromptCard
  title="Prompt 02｜自主 Debug"
  badge="Auto Debug Loop"
  button-label="複製 Prompt"
  :prompt="prompt02"
/>

這段是整個工作流中最關鍵的轉折點：讓學員親眼看到 AI 操作 Terminal、建立重現測試、讀取錯誤訊息、做最小範圍修改，再重新執行編譯與測試的閉環過程。

### DEMO 3 操作畫面模擬（自動重現與最小修改閉環）

![DEMO 3 Wi-Fi Driver 自動 Debug 與閉環驗證示意](/courses/firmware-ai-workflow/demo3_wifi_auto_debug.gif)

---

## 07｜DEMO 4：Test Case 與 AI Debug 的結合

實務上最常遇到的問題是：**要使用 Test Case 驗證，還是直接使用 AI Debug？**

進階工程做法是**兩者結合**：先讓 AI 自己建立可重現的 Test Case（確保修正前確實失敗），再利用同一組 Test Case 驗證自己的修正。

| Test ID | 測試情境 | 預期結果 |
| --- | --- | --- |
| `TC01` | Wi-Fi 初始化 | 正常進入連線流程 |
| `TC02` | 正常連線 | `CONNECTED` |
| `TC03` | AP 突然斷線 | 進入重連流程 |
| `TC04` | 密碼錯誤 | 正確回報錯誤 |
| `TC05` | AP 暫時消失 | 依策略重試 |
| `TC06` | 連續斷線 100 次 | 無異常狀態 |
| `TC07` | 連線逾時 | Timeout Recovery |
| `TC08` | 重複觸發 Callback | 狀態維持正確 |

### 預期 DEMO 畫面（模擬）

可點擊切換「修正前 / 修正後」的測試結果輸出：

<TestDemoCompare />

![DEMO 4 Test Case 驅動回歸測試與實機邊界示意](/courses/firmware-ai-workflow/demo4_test_case_loop.gif)

### 測試框架與實機邊界

- 可依實際專案選用 **Unity Test Framework**、**CppUTest**、**GoogleTest** 或既有測試框架。
- ::: warning 務必強調的工程限制
  **Mock Test 通過，不代表實際 Wi-Fi RF、硬體時序、Interrupt、DMA 都沒有問題**，這些仍必須交由實機環境驗證。
  :::

## 實戰模擬專案 {#實戰模擬專案}

以下為完整的演練專案 `labs/wifi-driver-demo/` 原始碼，可直接切換分頁瀏覽並點擊右上角一鍵複製：

::: code-group

<<< ../../../labs/wifi-driver-demo/src/wifi_driver.h{c} [src/wifi_driver.h]

<<< ../../../labs/wifi-driver-demo/src/wifi_driver.c [src/wifi_driver.c]

<<< ../../../labs/wifi-driver-demo/src/main.c [src/main.c]

<<< ../../../labs/wifi-driver-demo/tests/test_wifi.c [tests/test_wifi.c]

<<< ../../../labs/wifi-driver-demo/Makefile [Makefile]

<<< ../../../labs/wifi-driver-demo/build.sh [build.sh]

<<< ../../../labs/wifi-driver-demo/AGENTS.md [AGENTS.md]

:::

### 本機或遠端 Server 執行方式

```bash
chmod +x build.sh
./build.sh
make test
```

