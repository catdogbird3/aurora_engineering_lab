# nRF54L15 實戰教學：基於 nRF Connect SDK 的 MQTT 基礎實作

::: tip 互動學習配套工具（MQTT_COURSE）
開始撰寫 Zephyr MQTT 程式碼前，可先透過下方的 **MQTT 核心觀念互動式學習頁面** 快速熟悉 Broker、Topic、QoS 與 Pub/Sub 機制：
<div style="margin: 14px 0 8px; border-radius: 14px; overflow: hidden; border: 1.5px solid var(--aurora-card-border); background: var(--aurora-card-bg);">
  <iframe
    src="https://catdogbird3.github.io/MQTT_COURSE/"
    title="MQTT 核心觀念互動式學習頁面"
    style="width: 100%; height: 680px; border: 0; display: block;"
    loading="lazy"
  ></iframe>
</div>
若內嵌畫面無法顯示，請直接開啟：[MQTT 互動式學習頁面](https://catdogbird3.github.io/MQTT_COURSE/) · [GitHub Repo](https://github.com/catdogbird3/MQTT_COURSE)
:::

本教學將引導開發者在 Nordic nRF54L15 開發板上，使用 nRF Connect SDK (NCS) 與 Zephyr RTOS 實作 MQTT 客戶端。內容涵蓋專案配置、核心 API 使用，以及如何完成基礎的訊息發布 (Publish) 與訂閱 (Subscribe)。
1. 系統架構與硬體限制說明
nRF54L15 是一顆支援低功耗藍牙 (BLE) 與 802.15.4 的 SoC，本身不具備 Wi-Fi 模組。要讓開發板連接到公網的 MQTT Broker，通常採用以下兩種架構：
 * Thread 網路： 透過 OpenThread Border Router (OTBR) 作為閘道器，將 IPv6 封包轉發至網際網路。
 * 藍牙網關： 透過手機端 App 或專用 Gateway 轉發 MQTT-SN 協定。
本教學著重於 Zephyr 應用層的 MQTT 程式實作。在實際測試時，建議先於開發環境中使用 QEMU 模擬器，或搭配 Thread 閘道器進行連線。
2. 開發環境準備
 * 安裝核心工具： 下載並安裝 nRF Connect for Desktop。
 * 安裝 Toolchain： 開啟 Toolchain Manager，安裝最新版 nRF Connect SDK (NCS)。
 * 整合 IDE： 安裝 Visual Studio Code，並加入 nRF Connect for VS Code 擴充套件。
3. 專案設定檔 (prj.conf)
在 Zephyr RTOS 中，必須透過 prj.conf 啟用網路與 MQTT 子系統。請在專案根目錄的 prj.conf 中加入以下設定：
# 啟用網路基礎設施

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`3gQn_qEPRI6AmboK2q40Zw`）。
:::
```c
CONFIG_NETWORKING=y
CONFIG_NET_IPV4=y
CONFIG_NET_IPV6=y
```
# 啟用 Socket API (MQTT 依賴 Socket)
```c
CONFIG_NET_SOCKETS=y
```
# 啟用 MQTT 函式庫
```c
CONFIG_MQTT_LIB=y
CONFIG_MQTT_CLEAN_SESSION=y

# 記憶體與緩衝區設定 (根據需求調整)
```c
CONFIG_MAIN_STACK_SIZE=4096
CONFIG_HEAP_MEM_POOL_SIZE=2048
```
4. 核心程式碼實作 (C 語言)
4.1 引入標頭檔
在 main.c 中引入 Zephyr 網路與 MQTT 的必要標頭檔：
```c
#include <zephyr/kernel.h>
#include <zephyr/net/socket.h>
#include <zephyr/net/mqtt.h>
#include <string.h>
```
4.2 定義 MQTT 客戶端與緩衝區
定義全域變數以儲存 MQTT 客戶端狀態及收發緩衝區：
```c
#define BROKER_ADDR "test.mosquitto.org" // 測試用 Broker
#define BROKER_PORT 1883

static uint8_t rx_buffer[128];
static uint8_t tx_buffer[128];
static struct mqtt_client client_ctx;
static struct sockaddr_in broker;
```
4.3 初始化 MQTT 客戶端
實作初始化函式，設定 Client ID、Broker 位址與事件回呼函式 (Event Handler)：
```c
t_init(void)
{
    mqtt_client_init(&client_ctx);

    /* 設定 Broker IPv4 位址 */
    broker.sin_family = AF_INET;
    broker.sin_port = htons(BROKER_PORT);
    inet_pton(AF_INET, "91.121.93.94", &broker.sin_addr); // test.mosquitto.org 的 IP

    /* 客戶端基礎設定 */
    client_ctx.broker = &broker;
    client_ctx.evt_cb = mqtt_event_handler; // 綁定回呼函式
    client_ctx.client_id.utf8 = (uint8_t *)"nrf54_client";
    client_ctx.client_id.size = strlen("nrf54_client");
    client_ctx.password = NULL;
    client_ctx.user_name = NULL;
    client_ctx.protocol_version = MQTT_VERSION_3_1_1;

    /* 設定接收與發送的緩衝區 */
    client_ctx.rx_buf = rx_buffer;
    client_ctx.rx_buf_size = sizeof(rx_buffer);
    client_ctx.tx_buf = tx_buffer;
    client_ctx.tx_buf_size = sizeof(tx_buffer);
    client_ctx.transport.type = MQTT_TRANSPORT_NON_SECURE;
}
```
4.4 實作事件回呼函式 (Event Handler)
處理連線成功、斷線、接收訊息等非同步事件：
```c
void mqtt_event_handler(struct mqtt_client *const client, const struct mqtt_evt *evt)
{
    switch (evt->type) {
        case MQTT_EVT_CONNACK:
            if (evt->result != 0) {
                printk("MQTT 連線失敗: %d\n", evt->result);
            } else {
                printk("MQTT 連線成功！\n");
            }
            break;

        case MQTT_EVT_DISCONNECT:
            printk("MQTT 已斷線。\n");
            break;

        case MQTT_EVT_PUBLISH:
            printk("收到訂閱的主題訊息！\n");
            // 此處處理收到的 Payload 資料
            break;

        case MQTT_EVT_PUBACK:
            if (evt->result != 0) {
                printk("訊息發布失敗: %d\n", evt->result);
            } else {
                printk("訊息發布成功！\n");
            }
            break;

        default:
            printk("未處理的 MQTT 事件: %d\n", evt->type);
            break;
    }
}
```
4.5 建立連線與發布訊息 (Publish)
使用 API 建立連線，並封裝資料發送至指定 Topic：
```c
int publish_sensor_data(struct mqtt_client *client)
{
    struct mqtt_publish_param param;
    
    // 設定 Topic
    param.message.topic.qos = MQTT_QOS_0_AT_MOST_ONCE;
    param.message.topic.topic.utf8 = (uint8_t *)"sensor/data";
    param.message.topic.topic.size = strlen("sensor/data");
    
    // 設定 Payload (此處可替換為感測器或 AI 運算結果)
    param.message.payload.data = "AI Edge Inference: Success";
    param.message.payload.len = strlen(param.message.payload.data);
    
    param.message_id = sys_rand32_get();
    param.dup_flag = 0;
    param.retain_flag = 0;

    return mqtt_publish(client, &param);
}

int main(void)
{
    printk("啟動 nRF54L15 MQTT 客戶端...\n");
    
    mqtt_init();

    // 嘗試連接至 Broker
    int rc = mqtt_connect(&client_ctx);
    if (rc != 0) {
        printk("連線請求失敗: %d\n", rc);
        return 0;
    }

    // 主迴圈維持連線並處理收發事件
    while (1) {
        mqtt_input(&client_ctx);
        mqtt_live(&client_ctx);
        
        // 範例：每 5 秒發布一次測試訊息
        publish_sensor_data(&client_ctx);
        k_sleep(K_SECONDS(5));
    }
    return 0;
}
```
5. 編譯與執行
 * 在 VS Code 側邊欄的 nRF Connect 面板中，點擊 Add Build Configuration。
 * 選擇對應的 Board Target (例如 nrf54l15dk_nrf54l15_cpuapp)。
 * 點擊 Build 進行編譯。
 * 將開發板連接至電腦，點擊 Flash 進行燒錄。
 * 開啟序列埠終端機 (Serial Terminal) 即可查看連線狀態與 Log 輸出。
> 進階應用建議： 在完成基礎文字傳輸後，開發者可將上述 param.message.payload.data 替換為實際演算法 (如影像辨識、音訊量化模型) 的輸出指標，實現 Edge AI 到 Cloud 的數據傳輸架構。
>
