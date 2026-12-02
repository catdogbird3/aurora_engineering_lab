目標是：**你的電腦先假裝成 IoT 裝置，連上 AWS IoT Core，然後在 AWS Console 看到它送上來的資料。** AWS IoT Core 本身包含 device gateway 和 message broker；如果你要做 publish / subscribe，最直覺就是走 MQTT。AWS 官方的 quick connect 教學也是用「電腦可當裝置」的方式入門，整體大約 15–20 分鐘。 ([AWS 文檔][1])

---

# AWS 部署 IoT 新手教程

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`N-_0h5v6TSayx_Gdrnq6Hw`）。
:::

## 你今天要做的事

流程長這樣：

```text
你的電腦（Python）
   ↓  MQTT over TLS
AWS IoT Core
   ↓
AWS Console 的 MQTT Test Client
```

AWS IoT Core 裝置連線常見做法是用 **X.509 client certificate + TLS**；憑證必須先註冊到 AWS IoT，狀態也要是 `ACTIVE`，才能正常通訊。 ([AWS 文檔][2])

---

## Step 0：先準備好

你需要：

* 一個 AWS 帳號
* 一個固定 Region（例如 `ap-northeast-1`）
* 一台電腦
* Python 3.8 以上

AWS IoT Device SDK for Python v2 的 quick setup 要求是 **Python 3.8+**，安裝方式是 `pip install awsiotsdk`。 ([GitHub][3])

---

## Step 1：建立 Thing

進到 **AWS IoT Core** 後，建立一個 Thing。
名稱你可以先取：

```text
demo-device-01
```

AWS 官方文件有提醒：**Thing name 在同一個帳號與 Region 內必須唯一**。如果你之前做過一次教學又想重跑，舊的 Thing 沒刪掉，就要換新名字。 ([AWS 文檔][1])

---

## Step 2：建立憑證並下載檔案

到 **Security → Certificates → Create**，選 **One-click certificate creation**。
接著把這些檔案下載下來：

* device certificate
* private key
* public key
* Amazon Root CA 1

AWS 官方說明很明確：建立後要把 certificate / public key / private key 下載到安全位置，而且 client certificate 建好後要記得 **Activate**。 ([AWS 文檔][4])

---

## Step 3：把 Thing 與 Policy 掛到憑證上

建立好憑證後，接下來做兩件事：

1. **Attach thing**
2. **Attach policy**

在 **Certificates** 頁面找到剛剛那張憑證，點選功能選單後可以分別掛上 Thing 與 Policy。AWS 官方文件就是這個流程。 ([AWS 文檔][5])

---

## Step 4：先做一份最小可用 Policy

你現在只需要讓裝置能：

* 連線到 broker
* 發送資料到固定 topic

可以先建立這份最小範例：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["iot:Connect"],
      "Resource": [
        "arn:aws:iot:ap-northeast-1:123456789012:client/demo-device-01"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["iot:Publish"],
      "Resource": [
        "arn:aws:iot:ap-northeast-1:123456789012:topic/demo/device01"
      ]
    }
  ]
}
```

你要把裡面的：

* `ap-northeast-1`
* `123456789012`
* `demo-device-01`

都換成你自己的值。
AWS 官方 policy 範例也有示範 `iot:Connect` 對應 `client/...`、`iot:Publish` 對應 `topic/...` 的寫法。 ([AWS 文檔][6])

---

## Step 5：取得你的 IoT Endpoint

你的裝置要連的不是通用網址，而是 **你的帳號 + 你的 Region 專屬 endpoint**。
最常用的做法是用 AWS CLI 查：

```bash
aws iot describe-endpoint --endpoint-type iot:Data-ATS
```

AWS 官方說明指出，`iot:Data-ATS` 是推薦的 endpoint 類型；而且第一次呼叫 `DescribeEndpoint` 時，會建立屬於你帳號的唯一 endpoint，之後再查會回同一個值。 ([AWS 文檔][7])

你查到的結果會長這樣：

```text
abc123defghijk-ats.iot.ap-northeast-1.amazonaws.com
```

---

## Step 6：先開 MQTT Test Client 等資料

到 **AWS IoT Core → Test → MQTT test client**。
先訂閱這個 topic：

```text
demo/device01
```

AWS 官方文件指出，MQTT test client 可以用來 **訂閱、發布、監看與排查裝置連線問題**。 ([AWS 文檔][1])

---

## Step 7：本機安裝 Python SDK

### Windows

```bash
python -m pip install awsiotsdk
```

### macOS / Linux

```bash
python3 -m pip install awsiotsdk
```

這是 AWS IoT Device SDK for Python v2 官方提供的 quick setup 安裝方式。 ([GitHub][3])

---

## Step 8：整理你的資料夾

建立一個資料夾，例如：

```text
aws-iot-demo/
```

裡面放：

```text
aws-iot-demo/
├─ device.py
├─ AmazonRootCA1.pem
├─ device.pem.crt
└─ private.pem.key
```

---

## Step 9：寫一支最小可跑的 Python 程式

把下面內容存成 `device.py`：

```python
import json
import time
from awscrt import io, mqtt
from awsiot import mqtt_connection_builder

# ===== 改成你自己的設定 =====
ENDPOINT = "你的-ats-endpoint"
CLIENT_ID = "demo-device-01"
TOPIC = "demo/device01"

ROOT_CA = "AmazonRootCA1.pem"
CERT = "device.pem.crt"
KEY = "private.pem.key"
# ===========================

event_loop_group = io.EventLoopGroup(1)
host_resolver = io.DefaultHostResolver(event_loop_group)
client_bootstrap = io.ClientBootstrap(event_loop_group, host_resolver)

mqtt_connection = mqtt_connection_builder.mtls_from_path(
    endpoint=ENDPOINT,
    cert_filepath=CERT,
    pri_key_filepath=KEY,
    client_bootstrap=client_bootstrap,
    ca_filepath=ROOT_CA,
    client_id=CLIENT_ID,
    clean_session=False,
    keep_alive_secs=30,
)

print("Connecting to AWS IoT Core...")
connect_future = mqtt_connection.connect()
connect_future.result()
print("Connected!")

try:
    count = 0
    while True:
        payload = {
            "device_id": CLIENT_ID,
            "temperature": 25 + (count % 5),
            "humidity": 60 + (count % 10),
            "ts": int(time.time())
        }

        mqtt_connection.publish(
            topic=TOPIC,
            payload=json.dumps(payload),
            qos=mqtt.QoS.AT_LEAST_ONCE
        )

        print("Published:", payload)
        count += 1
        time.sleep(5)

except KeyboardInterrupt:
    print("Disconnecting...")
    disconnect_future = mqtt_connection.disconnect()
    disconnect_future.result()
    print("Disconnected.")
```

這支程式的重點只有三個：

1. 用 **憑證 + 私鑰 + Root CA** 建立 TLS 連線
2. 連到你的 **Data-ATS endpoint**
3. 每 5 秒 publish 一筆 JSON 到 `demo/device01`

AWS 官方 SDK 提供的 Python 連線方向就是走這種裝置端 SDK 模式。 ([GitHub][8])

---

## Step 10：執行

在資料夾內執行：

### Windows

```bash
python device.py
```

### macOS / Linux

```bash
python3 device.py
```

如果成功，你本機會看到：

```text
Connecting to AWS IoT Core...
Connected!
Published: {'device_id': 'demo-device-01', 'temperature': 25, 'humidity': 60, 'ts': 1700000000}
```

同時 AWS Console 的 MQTT Test Client 也會看到 topic `demo/device01` 持續收到資料。MQTT test client 本來就是官方推薦拿來觀察第一台裝置 publish 訊息的工具。 ([AWS 文檔][1])

---

# 最常卡住的 5 個點

## 1) 憑證沒啟用

如果 certificate 不是 `ACTIVE`，裝置不能正常通訊。AWS 官方明確列出 X.509 certificate 必須已註冊、為 `ACTIVE`、且未過期。 ([AWS 文檔][2])

## 2) Policy 沒掛上去

憑證建立完不代表有權限，還要 attach policy。 ([AWS 文檔][4])

## 3) Thing 沒掛到憑證

這一步忘了做，後面很多基於 Thing 的權限規則就會對不起來。 ([AWS 文檔][5])

## 4) Endpoint 填錯

請用你自己的 `iot:Data-ATS` endpoint，不要亂複製別人的。這個 endpoint 是 **帳號與 Region 專屬**。 ([AWS 文檔][9])

## 5) Topic 名稱不一致

你程式 publish 的 topic 和 MQTT test client 訂閱的 topic 要完全一致，例如都用：

```text
demo/device01
```

---


---

你要的話，我下一則可以直接接著幫你做：

**「Raspberry Pi 版 AWS IoT Core 新手教程」**
或
**「ESP32 / nRF52 連 AWS IoT Core 的 MQTT 教程」**

[1]: https://docs.aws.amazon.com/iot/latest/developerguide/iot-gs.html "Getting started with AWS IoT Core tutorials - AWS IoT Core"
[2]: https://docs.aws.amazon.com/iot/latest/developerguide/x509-client-certs.html "X.509 client certificates - AWS IoT Core"
[3]: https://github.com/aws/aws-iot-device-sdk-python-v2/blob/main/documents/PREREQUISITES.md "aws-iot-device-sdk-python-v2/documents/PREREQUISITES.md at main · aws/aws-iot-device-sdk-python-v2 · GitHub"
[4]: https://docs.aws.amazon.com/iot/latest/developerguide/device-certs-create.html "Create AWS IoT client certificates - AWS IoT Core"
[5]: https://docs.aws.amazon.com/iot/latest/developerguide/attach-to-cert.html "Attach a thing or policy to a client certificate - AWS IoT Core"
[6]: https://docs.aws.amazon.com/iot/latest/developerguide/connect-and-pub.html?utm_source=chatgpt.com "Connect and publish policy examples - AWS IoT Core"
[7]: https://docs.aws.amazon.com/iot/latest/developerguide/example_iot_DescribeEndpoint_section.html "Use DescribeEndpoint with an AWS SDK or CLI - AWS IoT Core"
[8]: https://github.com/aws/aws-iot-device-sdk-python-v2?utm_source=chatgpt.com "AWS IoT Device SDK for Python v2"
[9]: https://docs.aws.amazon.com/general/latest/gr/iot-core.html?utm_source=chatgpt.com "AWS IoT Core endpoints and quotas - AWS General Reference"
