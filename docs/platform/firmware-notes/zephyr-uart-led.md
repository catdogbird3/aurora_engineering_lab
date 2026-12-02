# EX5｜UART 控制 LED 新手教程（Zephyr / nRF Connect SDK）

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`UNz6yJHoRFGLRCE2B9TJbg`）。
:::

> 目標：透過 **UART 非同步 API** 接收電腦鍵盤字元 `0/1/2`，對應切換 `led0/led1/led2`。支援多字元一次到貨（RX 事件一次來好幾個 byte），LED 以 Devicetree `alias` 取得。適用 nRF54L15 DK（或其他 Zephyr 支援板）。

---

## 1) 先備環境

* **nRF Connect SDK (NCS) v3.1.1**（含 Zephyr）
* **West** 與 **CMake / Ninja**
* VS Code 外掛（建議）

> 如果第一次 build 出現 `BOARD is not being defined`，記得在 build 指令加 `--board nrf54l15dk/nrf54l15/cpuapp --sysbuild`。

---

## 2) 專案結構（建議）

```
ex5_uart_led/
├─ CMakeLists.txt
├─ prj.conf
├─ src/
│  └─ main.c
└─ boards/（可選）
   └─ <你的板子>.overlay   # 若需要補 LED alias 或換 UART
```

**最簡 CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20.0)
find_package(Zephyr REQUIRED HINTS $ENV{ZEPHYR_BASE})
project(nrf_connect_sdk_fundamentals)

target_sources(app PRIVATE src/main.c)

```

---

## 3) `prj.conf`（關鍵 Kconfig）

```conf
# 基本 GPIO / UART
CONFIG_GPIO=y
CONFIG_SERIAL=y
CONFIG_UART_ASYNC_API=y

# 建議但非必須：除錯/列印
CONFIG_PRINTK=y
CONFIG_LOG=y
CONFIG_LOG_DEFAULT_LEVEL=3
```

> `CONFIG_SERIAL` 開啟序列子系統；`CONFIG_UART_ASYNC_API` 啟用非同步收發（會出現 `uart_callback` 與 `uart_rx_enable()`）。

---

## 4) Devicetree & LED alias（若板檔已內建可略過）

大多數 DK 已內建 `led0/led1/led2` alias，可以直接用。如果你是自訂板，建立 `boards/<board>.overlay`：

```dts
/ {
	aliases {
		led0 = &led_green_0;   // 依你的板檔命名
		led1 = &led_green_1;
		led2 = &led_green_2;
	};
};
```

> UART 裝置：範例用 **chosen console** 最穩（跨板通用）。若你確定板上有 `uart20` 也能改用 `DT_NODELABEL(uart20)`。

---

## 5) 完整 `main.c`

> 已整合你提供的程式並做微調：
>
> 1. 改用 `DT_CHOSEN(zephyr_console)`，跨板穩定。
> 2. `#include <string.h>` 以使用 `strlen()`。
> 3. RX 事件一次處理多 byte；字元範圍檢查更嚴謹。

```c
/*
 * Copyright (c) 2016 Intel Corporation
 * SPDX-License-Identifier: Apache-2.0
 */

#include <zephyr/kernel.h>
#include <zephyr/device.h>
#include <zephyr/devicetree.h>
#include <zephyr/drivers/gpio.h>
#include <zephyr/sys/printk.h>
#include <zephyr/drivers/uart.h>
#include <string.h>

#define SLEEP_TIME_MS 1000
#define RECEIVE_BUFF_SIZE 10
#define RECEIVE_TIMEOUT   100

/* 若 alias 不存在，給 {0}，port 會是 NULL，後面用來跳過 */
#define LED_SPEC(alias) GPIO_DT_SPEC_GET_OR(DT_ALIAS(alias), gpios, {0})

static const struct gpio_dt_spec leds[] = {
	LED_SPEC(led0),
	LED_SPEC(led1),
	LED_SPEC(led2),
};

/* 推薦用 chosen console；若確定是 uart20 可改成 DT_NODELABEL(uart20) */
static const struct device *const uart = DEVICE_DT_GET(DT_CHOSEN(zephyr_console));

static uint8_t tx_buf[] = {
	"nRF Connect SDK Fundamentals Course\r\n"
	"Press 0-2 on your keyboard to toggle LEDS 0-2 on your development kit\r\n"
};

static uint8_t rx_buf[RECEIVE_BUFF_SIZE] = {0};

static void uart_callback(const struct device *dev, struct uart_event *evt, void *user_data)
{
	ARG_UNUSED(dev);
	ARG_UNUSED(user_data);

	switch (evt->type) {
	case UART_RX_RDY: {
		const uint8_t *buf = evt->data.rx.buf + evt->data.rx.offset;
		size_t len = evt->data.rx.len;
		for (size_t j = 0; j < len; ++j) {
			uint8_t c = buf[j];
			/* 僅接受 '0'..'2' 之間且對應 leds[] 有效 index */
			if (c >= '0' && c < '0' + ARRAY_SIZE(leds)) {
				size_t idx = (size_t)(c - '0');
				if (leds[idx].port) {
					gpio_pin_toggle_dt(&leds[idx]);
				}
			}
		}
		break;
	}
	case UART_RX_DISABLED:
		/* 超時或停用後，重新啟動 RX */
		(void)uart_rx_enable(uart, rx_buf, sizeof(rx_buf), RECEIVE_TIMEOUT);
		break;
	default:
		break;
	}
}

static int leds_init(void)
{
	for (size_t i = 0; i < ARRAY_SIZE(leds); ++i) {
		const struct gpio_dt_spec *l = &leds[i];
		if (l->port == NULL) {
			continue; /* alias 不存在就略過 */
		}
		if (!device_is_ready(l->port)) {
			printk("Error: LED[%zu] device %s is not ready\n", i, l->port->name);
			return -ENODEV;
		}
		int ret = gpio_pin_configure_dt(l, GPIO_OUTPUT_INACTIVE);
		if (ret) {
			printk("Error %d: failed to configure LED[%zu] pin %u\n", ret, i, (unsigned)l->pin);
			return ret;
		}
	}
	return 0;
}

int main(void)
{
	int ret = 0;

	if (!device_is_ready(uart)) {
		printk("UART device not ready!\n");
		return 0; /* 或回傳負錯誤碼 */
	}

	ret = leds_init();
	if (ret) {
		printk("leds_init failed: %d\n", ret);
		return 0;
	}

	ret = uart_callback_set(uart, uart_callback, NULL);
	if (ret) {
		printk("uart_callback_set failed: %d\n", ret);
		return 0;
	}

	/* 先開 RX，再送歡迎字串（避免 RX 還沒開先錯過輸入） */
	ret = uart_rx_enable(uart, rx_buf, sizeof(rx_buf), RECEIVE_TIMEOUT);
	if (ret) {
		printk("uart_rx_enable failed: %d\n", ret);
		return 0;
	}

	ret = uart_tx(uart, tx_buf, strlen((const char *)tx_buf), SYS_FOREVER_US);
	if (ret) {
		printk("uart_tx failed: %d\n", ret);
		return 0;
	}

	while (1) {
		k_msleep(SLEEP_TIME_MS);
	}
}
```

---

## 6) Build / Flash 指令

```bash
# 乾淨重建（推薦）
west build -b nrf54l15dk/nrf54l15/cpuapp --sysbuild -p always -d build ex5_uart_led

# 燒錄
west flash -d build
```

> VS Code 使用 nRF Connect 外掛：在 **Build Configuration** 設 `nrf54l15dk/nrf54l15/cpuapp`，勾選 **Use sysbuild**，再點 **Build** / **Flash**。

---

## 7) 實機測試

1. 連上開發板的 **UART/Console**（通常 115200 8N1；依你的板檔）。
2. 上電後終端機會印出兩行提示字。
3. 在PC鍵盤上輸入 `0`、`1`、`2`，對應切換 `led0/1/2`。
4. 一次貼上多個字元（如 `01210`）也會逐字處理。

---

## 8) 常見坑位 & 快修

* **`BOARD is not being defined`**：build 指令加 `--board nrf54l15dk/nrf54l15/cpuapp --sysbuild`。
* **重複宣告**：不要在同一個 scope 寫兩次 `int ret`；第一次宣告後改用 `ret = ...`。
* **`return;` 無回傳值**：`main()` 是 `int`，請 `return 0;` 或回傳錯誤碼。
* **`uart20` 找不到**：改用 `DEVICE_DT_GET(DT_CHOSEN(zephyr_console))`，或確認你的板上真的有 `uart20`。
* **LED 沒反應**：

  * 檢查 `boards/*.overlay` 是否正確指到實體 LED。
  * 確認 `device_is_ready(l->port)` 有過。
  * 你的終端機不要開啟本地行編輯（有些會先緩衝，導致不即時送出）。

---

## 9) 進階挑戰（可選）

* **去彈跳／節流**：避免高頻切換時 LED 閃爍太快。
* **加入回顯**：收到字元後 `uart_tx()` 回傳 `OK` 或目前 LED 狀態。
* **支援更多指令**：例如 `a`=全部亮、`c`=全部滅、`t`=三顆輪流 toggle。
* **抽象化**：把 UART/LED 初始化與事件處理拆成模組，寫單元測試。

---

## 10) 小抄（API 關鍵點）

* `uart_callback_set(dev, cb, user)`：註冊非同步事件回呼。
* `uart_rx_enable(dev, buf, size, timeout)`：啟動 RX；timeout 到會收到 `UART_RX_DISABLED`。
* `UART_RX_RDY` 事件：`evt->data.rx.buf` / `offset` / `len` 取得本次進來的 bytes。
* `gpio_pin_configure_dt(&spec, GPIO_OUTPUT_INACTIVE)`：依 Devicetree 設定腳位為輸出。
* `gpio_pin_toggle_dt(&spec)`：切換輸出電平。

---
