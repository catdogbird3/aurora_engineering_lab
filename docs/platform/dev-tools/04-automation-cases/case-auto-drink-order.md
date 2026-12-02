# 案例分享－自動化 Google 表單訂飲料

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`PFRhuzxiSnGCpnpkCcZ-uQ`）。
:::

## 一、為什麼要用 Google Apps Script？

* **自動化**：不必手動在介面上一題一題新增欄位
* **可複用**：程式碼維護一次，未來想改欄位或選項直接修正程式
* **程式化管理**：搭配 Google 雲端硬碟與試算表，串接更強大

---

## 二、先備條件

1. 擁有 Google 帳號
2. 進入 Google 雲端硬碟 → 「新增」→「其他」→「Google Apps Script」
3. 熟悉基本 JavaScript（變數、陣列、函式）

---

## 三、步驟 & 範例程式

### 1. 建立空白 Apps Script 專案

在 Code.gs 裡面貼上下面程式，並按一下執行（▶️），第一次會跳出「授權要求」，依提示同意即可。

```javascript
function createDrinkOrderForm() {
  // 1. 建立一張新表單
  var form = FormApp.create('創2 訂飲料表單')
    .setDescription('13:30 結單，大約 15:30 送達');

  // 2. 新增文字題：姓名
  form.addTextItem()
      .setTitle('姓名')
      .setRequired(true);

  // 3. 新增下拉題：部門
  form.addListItem()
      .setTitle('部門')
      .setChoiceValues([
        '管理部',
        '測試部',
        '控制部',
        '設計部'
      ])
      .setRequired(true);

  // 4. 新增下拉題：飲品（簡化版）
  var drinks = [
    '酪梨甘露 – L 90元',
    '番茄梅果 – L 75元 / 瓶 105元',
    '蜜桃奶茶 – L 60元'
  ];
  form.addListItem()
      .setTitle('請選擇飲品（含價格）')
      .setChoiceValues(drinks)
      .setRequired(true);

  // 5. 新增單選題：尺寸
  form.addMultipleChoiceItem()
      .setTitle('請選擇尺寸')
      .setChoiceValues(['L','瓶'])
      .setHelpText('若該飲品無瓶裝，請選 L')
      .setRequired(true);

  // 6. 新增選項題：甜度、冰量、加料、數量、備註
  form.addMultipleChoiceItem()
      .setTitle('甜度')
      .setChoiceValues(['無糖 0%','微糖 30%','半糖 50%','少糖 70%','正常糖 100%'])
      .setRequired(true);
  form.addMultipleChoiceItem()
      .setTitle('冰量')
      .setChoiceValues(['去冰','微冰','少冰','正常冰'])
      .setRequired(true);
  form.addCheckboxItem()
      .setTitle('加料（可複選）')
      .setChoiceValues(['波霸 (+$10)','椰果 (+$10)','仙草凍 (+$10)']);
  form.addTextItem()
      .setTitle('數量')
      .setHelpText('預設 1 杯可留空');
  form.addParagraphTextItem()
      .setTitle('備註／特殊需求');

  // 7. 執行後，在「執行記錄」（Logs）就能看到表單連結
  Logger.log('編輯網址：' + form.getEditUrl());
  Logger.log('填寫網址：' + form.getPublishedUrl());
}
```

---

## 四、常用語法說明

| 方法                         | 功能說明                |
| -------------------------- | ------------------- |
| `FormApp.create('標題')`     | 建立新表單               |
| `.setDescription('說明文字')`  | 設定表單描述              |
| `.addTextItem()`           | 新增「文字輸入題」           |
| `.addListItem()`           | 新增「下拉選單題」           |
| `.addMultipleChoiceItem()` | 新增「單選題」             |
| `.addCheckboxItem()`       | 新增「複選題」             |
| `.addParagraphTextItem()`  | 新增「段落文字輸入（多行）題」     |
| `.setTitle('題目標題')`        | 設定題目文字              |
| `.setRequired(true/false)` | 設為必填（或非必填）          |
| `.setChoiceValues([陣列])`   | 給單選/複選/下拉的所有選項      |
| `Logger.log(msg)`          | 印出訊息到「執行記錄」，可取回表單網址 |

---

## 五、後續擴充

* **動態陣列**：把 `drinks`、`toppings` 資料放在試算表，再用 Apps Script 讀試算表更新表單
* **回覆自動整理**：串接 Google 試算表，自動把回應寫到特定 Sheet
* **通知功能**：回應時自動寄信給訂購人或管理者

---

透過這份分享，新手小白就能掌握最核心的 Apps Script 表單語法，一行程式碼也能自動幫你完成千題萬題的表單建置！

有問題歡迎留言討論 😊
