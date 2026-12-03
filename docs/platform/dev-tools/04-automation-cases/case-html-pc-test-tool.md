---
title: 打造 PC Tool 測試系統介面 (HTML)
---

> 示範如何使用 HTML/CSS/JS 打造測試流程控制介面範例


* HTML
* JavaScript
* 自動化測試



# 簡介

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`WFGCivNVT_uiBGZz0OWSmQ`）。
:::

本篇文章將以**範例程式碼**方式，示範如何設計一個前端測試控制介面，包含：

* 使用者登入/登出範例
* 測試項目自動滾動示範
* 全局成功率參數化
* 日誌匯出與清空功能
* 測試完成後欄位清理
* **進度條 (Progress Bar)** 示範

> 範例代碼僅供學習，已去除機密邏輯與專案細節。

## 目錄

1. [基本 HTML 結構](#基本-html-結構)
2. [JS 核心功能示例](#js-核心功能示例)

   * 自動滾動到當前項目
   * 成功率參數化
   * 日誌管理
   * 測試結束清理
   * 進度條示例
3. [CSS 快速樣式](#css-快速樣式)
4. [結語](#結語)

---

## 基本 HTML 結構

以下示範最基本的語法：

```html
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <title>測試系統範例</title>
  <link rel="stylesheet" href="./styles.css">
</head>
<body>
  <!-- 登入畫面樣板 -->
  <div id="loginScreen">
    <input id="userId" placeholder="工號" />
    <input id="password" type="password" placeholder="密碼" />
    <button id="loginBtn">登入</button>
  </div>

  <!-- 主畫面：測試項目清單 -->
  <ul id="testItemsList">
    <!-- JS 動態插入項目 -->
  </ul>

  <!-- 日誌區域 -->
  <div class="log-controls">
    <button id="exportLogBtn">匯出日誌</button>
    <button id="clearLogBtn">清空日誌</button>
  </div>
  <pre id="logArea"></pre>

  <!-- 進度條容器 -->
  <div class="progress-container">
    <div id="progressBar" class="progress-bar" style="width: 0%;"></div>
  </div>

  <script src="app.js"></script>
</body>
</html>
```

> **說明**：
>
> * `<div>` 是最通用的區塊元素。
> * 屬性 `id` 用來在 JavaScript 中用 `document.getElementById()` 抓取。
> * 屬性 `class` 對應 CSS 樣式。

---

## JS 核心功能示例

以下示例使用純前端語法，示範常見的測試流程控制技巧。

### 1. 自動滾動到當前項目

```js
function renderTestItems() {
  const list = document.getElementById('testItemsList');
  list.innerHTML = '';
  testItems.forEach((item, idx) => {
    const li = document.createElement('li');
    li.textContent = item.name;
    if (item.status === 'pending') li.classList.add('highlight');
    list.appendChild(li);

    // 滾動到中間
    if (item.status === 'pending') {
      li.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}
```

### 2. 成功率參數化

```js
// 全局設定：0.9 => 90% 成功率
const TEST_SUCCESS_RATE = 0.9;

function runSingleTest(item) {
  const pass = Math.random() < TEST_SUCCESS_RATE;
  item.status = pass ? 'success' : 'failure';
  renderTestItems();
}
```

### 3. 日誌管理

```js
let logs = [];
function addLog(category, message) {
  const time = new Date().toLocaleTimeString();
  const entry = `[${time}][${category}] ${message}`;
  logs.push(entry);
  document.getElementById('logArea').textContent += entry + '\n';
}

// 匯出日誌
function exportLog() {
  const blob = new Blob([logs.join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'test_log.txt';
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('exportLogBtn')
  .addEventListener('click', exportLog);

document.getElementById('clearLogBtn')
  .addEventListener('click', () => {
    logs = [];
    document.getElementById('logArea').textContent = '';
    addLog('系統', '日誌已清空');
});
```

### 4. 測試結束清理

```js
function finishAllTests() {
  addLog('系統', '所有測試完成');
  exportLog();
  // 清空掃描欄位
  document.getElementById('qrInput').value = '';
  document.getElementById('productSerial').value = '';
}
```

### 5. 進度條示例 (Progress Bar)

```js
// 更新進度條，percent 範圍 0~100
function updateProgress(percent) {
  const bar = document.getElementById('progressBar');
  bar.style.width = percent + '%';
}

// 模擬進度
function simulateProgress() {
  let pct = 0;
  const timer = setInterval(() => {
    if (pct > 100) {
      clearInterval(timer);
      addLog('系統', '進度完成');
      return;
    }
    updateProgress(pct);
    pct += 10; // 每次增加 10%
  }, 500);
}

// 在模擬燒錄時呼叫 simulateProgress()
```

> **基礎語法說明**：
>
> * `setInterval(fn, ms)`：每隔 `ms` 毫秒呼叫一次 `fn`。
> * `element.style.width`：動態修改元素寬度。
> * 關鍵在於先在 HTML 中建立好容器，再用 JS 修改其 `style`。

---

## CSS 快速樣式

```css
/* 高亮當前待測試項目 */
.highlight { background: yellow; }

/* 日誌區域 */
.log-controls { margin: 1em 0; }
#logArea {
  height: 200px;
  overflow-y: auto;
  background: #f4f4f4;
  padding: 0.5em;
}

/* 進度條樣式 */
.progress-container {
  width: 100%;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
  margin-top: 1em;
}
.progress-bar {
  height: 16px;
  background: #3a7bd5;
  width: 0%;
  transition: width 0.3s ease;
}
```

---

## 結語

本文以範例方式，示範核心功能實作要點，適合用於公司內部技術分享／研討。你可以基於此架構，擴充更多自動化邏輯、UI 動畫，以及後端資料串接。祝研討順利！
