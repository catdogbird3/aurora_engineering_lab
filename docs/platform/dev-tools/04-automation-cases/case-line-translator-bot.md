# 案例分享－LINE Bot 多語系即時翻譯機器人

> 整合自 GitHub 專案 [`catdogbird3/line-translator-bot`](https://github.com/catdogbird3/line-translator-bot)

結合 **Flask Webhook**、**LINE Messaging API v3 SDK** 與 **Azure AI Translator REST API**，當群組或私聊成員傳送訊息時，自動擷取群組顯示名稱並即時翻譯為英文回傳至群組，適合跨語系工程團隊或海外協作群組溝通。

---

## 一、系統運作架構

1. **LINE Webhook 驗章 (`/callback`)**：驗證 `X-Line-Signature` 標頭，防止偽造請求。
2. **環境變數隔離金鑰**：全數憑證透過 `os.getenv(...)` 讀取（支援 Railway / Cloud Run / Docker Secrets），程式本體零硬編碼 Token。
3. **群組身份解析**：針對群組訊息呼叫 `get_group_member_profile(group_id, user_id)` 取得發言者 `display_name`。
4. **Azure Translator v3.0**：加入 `5,000` 字元保護上限與 `X-ClientTraceId`（UUID）請求追蹤，發生例外時回傳友善失敗提示避免 Webhook 崩潰。

---

## 二、核心實作程式碼（`app.py`）

```python
from flask import Flask, request, abort
import os
import requests
import uuid
from linebot.v3 import WebhookHandler
from linebot.v3.exceptions import InvalidSignatureError
from linebot.v3.messaging import (
    Configuration,
    ApiClient,
    MessagingApi,
    ReplyMessageRequest,
    TextMessage,
)
from linebot.v3.webhooks import MessageEvent, TextMessageContent

app = Flask(__name__)

# 所有 Token / Endpoint 均由環境變數安全注入
LINE_CHANNEL_ACCESS_TOKEN = os.getenv("LINE_CHANNEL_ACCESS_TOKEN")
LINE_CHANNEL_SECRET = os.getenv("LINE_CHANNEL_SECRET")
TRANSLATOR_KEY = os.getenv("TRANSLATOR_KEY")
TRANSLATOR_ENDPOINT = os.getenv("TRANSLATOR_ENDPOINT")
TRANSLATOR_LOCATION = os.getenv("TRANSLATOR_LOCATION")

if not all([LINE_CHANNEL_ACCESS_TOKEN, LINE_CHANNEL_SECRET, TRANSLATOR_KEY, TRANSLATOR_ENDPOINT, TRANSLATOR_LOCATION]):
    print("❌ ERROR: 環境變數未設定完整，請確認部署平台設定")
    raise SystemExit(1)

configuration = Configuration(access_token=LINE_CHANNEL_ACCESS_TOKEN)
handler = WebhookHandler(LINE_CHANNEL_SECRET)


@app.route("/callback", methods=["POST"])
def callback():
    """處理 LINE Webhook 事件與簽章驗證"""
    signature = request.headers["X-Line-Signature"]
    body = request.get_data(as_text=True)

    try:
        handler.handle(body, signature)
    except InvalidSignatureError:
        abort(400)
    except Exception as e:
        print(f"❌ Webhook Exception: {e}")
        abort(500)

    return "OK"


@handler.add(MessageEvent, message=TextMessageContent)
def handle_message(event):
    """收到文字訊息時翻譯並於對話框回覆"""
    try:
        user_id = event.source.user_id
        group_id = getattr(event.source, "group_id", None)
        user_message = event.message.text

        translated_text = translate_text(user_message)

        display_name = "用戶"
        if group_id:
            with ApiClient(configuration) as api_client:
                line_bot_api = MessagingApi(api_client)
                profile = line_bot_api.get_group_member_profile(group_id, user_id)
                display_name = profile.display_name

        reply_text = f"📢 {display_name} 說：{translated_text}"

        with ApiClient(configuration) as api_client:
            line_bot_api = MessagingApi(api_client)
            line_bot_api.reply_message(
                ReplyMessageRequest(
                    reply_token=event.reply_token,
                    messages=[TextMessage(text=reply_text)],
                )
            )
    except Exception as e:
        print(f"❌ Error in handle_message: {e}")


def translate_text(text: str) -> str:
    """使用 Azure Translator API 進行翻譯"""
    if len(text) > 5000:
        return "❌ 超過 5,000 字元限制，請分段翻譯！"

    constructed_url = TRANSLATOR_ENDPOINT.rstrip("/") + "/translate"
    params = {"api-version": "3.0", "to": ["en"]}
    headers = {
        "Ocp-Apim-Subscription-Key": TRANSLATOR_KEY,
        "Ocp-Apim-Subscription-Region": TRANSLATOR_LOCATION,
        "Content-type": "application/json",
        "X-ClientTraceId": str(uuid.uuid4()),
    }

    try:
        response = requests.post(constructed_url, params=params, headers=headers, json=[{"text": text}], timeout=10)
        response.raise_for_status()
        result = response.json()
        return result[0]["translations"][0]["text"]
    except Exception as e:
        print(f"❌ 翻譯 API 錯誤: {e}")
        return "翻譯失敗"


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port)
```

---

## 三、相依套件 (`requirements.txt`)

```text
flask
requests
line-bot-sdk
```

