# 用 C++ 實現回傳多個參數的解決方案！

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`Z9GyhmH0SouzjZrShZSSyg`）。
:::

在 C++ 的世界裡，函數（Function）就像一個自動販賣機：你投進去一些參數，它吐回一個結果。但如果你今天想要它一次吐出「兩罐飲料」呢？這篇教程會帶你從「為什麼不行」到「怎麼輕鬆搞定」。

---

## 為什麼不能直接 `return a, b;`？

在 Python 裡你可以寫 `return a, b`，但在 C++ 中，`return` 後面只能接「一個運算式」。
如果你寫 `return (a, b);`，這在 C++ 叫做**逗號運算子**，它只會回傳最後一個變數 `b`，前面的 `a` 會被無情地丟掉。

這裡有三種專業且常用的方法來解決這個問題：

---

## 方法一：使用 `struct` (最推薦：工程實務首選)
想像你拿一個禮物盒（struct），把要回傳的東西全部裝進去。這種方法最清楚，因為你可以給每個回傳值取名字。

* **適合場景**：回傳值有明確意義（例如：長與寬、最大值與最小值）。

```cpp
#include <iostream>

// 1. 定義一個結構
struct GameResult {
    double hp;
    double mp;
};

// 2. 函數回傳這個結構
GameResult updateStatus(double h, double m) {
    return {h - 10.5, m + 5.0}; // 直接用大括號打包
}

int main() {
    GameResult res = updateStatus(100, 50);
    std::cout << "剩餘血量: " << res.hp << ", 剩餘魔力: " << res.mp << std::endl;
    return 0;
}
```

---

## 方法二：使用 `std::pair` 或 `std::tuple` (最快速：現代化語法)
如果你懶得定義結構，C++ 提供了一種現成的「容器」來打包。搭配 C++17 的 **結構化綁定 (Structured Binding)**，寫起來就像 Python 一樣簡潔。

* **適合場景**：臨時需要回傳 2~3 個不相關的數值。

```cpp
#include <iostream>
#include <tuple> // 包含 tuple

std::tuple<double, double, int> calculate(double a, double b) {
    return {a / 2, b / 2, 1}; // 回傳三個不同類型的東西
}

int main() {
    // C++17 的大招：一次拆解所有回傳值
    auto [newA, newB, count] = calculate(100.0, 50.0);
    
    std::cout << "結果: " << newA << ", " << newB << ", 次數: " << count << std::endl;
    return 0;
}
```

---

## 方法三：傳址呼叫 (Pass by Reference) (最高效：底層與韌體開發常見)
這種方法不使用 `return` 回傳，而是直接「修改」你傳進去的變數。就像你把記事本交給老師，老師直接在上面改好還給你。

* **適合場景**：追求極致效能，或是在處理硬體暫存器、大量數據時。

```cpp
#include <iostream>

// 使用 & 符號，代表直接對原本的變數進行手術
void divideBoth(double &num1, double &num2) {
    num1 /= 2;
    num2 /= 2;
}

int main() {
    double x = 100, y = 80;
    divideBoth(x, y); // 執行完後，x 變成 50, y 變成 40
    std::cout << "x: " << x << ", y: " << y << std::endl;
}
```

---

## 總結與比較

| 方法 | 語法複雜度 | 可讀性 | 效能 | 推薦指數 |
| :--- | :--- | :--- | :--- | :--- |
| **`struct`** | 中（需定義結構） | **極高** | 高 | ⭐⭐⭐⭐⭐ |
| **`pair/tuple`** | 低 | 中 | 高 | ⭐⭐⭐⭐ |
| **`Reference`** | 極低 | 中 | **最高** | ⭐⭐⭐⭐ |
