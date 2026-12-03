# 案例分享－TOEIC 介係詞互動記憶訓練器

> 整合自 GitHub 專案 [`catdogbird3/Preposition_memory_trainer`](https://github.com/catdogbird3/Preposition_memory_trainer)

一套純前端、免後端的 **TOEIC Part 5 介係詞固定搭配（Preposition Collocation）互動練習器**，以輕量化單頁應用（HTML / CSS / JS）實作快速刷題與字詞搭配強化記憶。

---

## 即時互動訓練頁面

<div style="margin: 16px 0; border-radius: 16px; overflow: hidden; border: 1.5px solid var(--aurora-card-border); background: var(--aurora-card-bg);">
  <iframe
    src="https://catdogbird3.github.io/Preposition_memory_trainer/"
    title="Preposition Memory Trainer"
    style="width: 100%; height: 700px; border: 0; display: block;"
    loading="lazy"
  ></iframe>
</div>

> 若內嵌畫面無法顯示，請直接開啟互動工具：[Preposition Memory Trainer](https://catdogbird3.github.io/Preposition_memory_trainer/) · [GitHub Repo](https://github.com/catdogbird3/Preposition_memory_trainer)

---

## 核心設計亮點

- **介係詞分群記憶法**：依常用介係詞（`in / on / at / for / to / by / with` 等）歸納商務英文固定搭配，看到動詞／名詞關鍵字即可秒選正確介係詞。
- **零伺服器部署**：單一 `index.html` 即可透過 GitHub Pages 或本機瀏覽器執行，方便碎片時間高頻率複習。
- **可擴充路線圖**：可隨時於靜態題庫陣列擴增題組，並支援延伸加入間隔複習（Spaced Repetition）與 `localStorage` 錯題本機制。

