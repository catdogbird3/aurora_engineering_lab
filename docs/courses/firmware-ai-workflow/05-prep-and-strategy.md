<script setup>
const prepItems = [
  { id: 'p1', label: '確認公司 VPN／遠端桌面可正常連線' },
  { id: 'p2', label: '確認個人筆電可依規定遠端操作公司電腦' },
  { id: 'p3', label: '確認公司電腦可 SSH 連線 Build Server' },
  { id: 'p4', label: '準備既有的 Build Command 或 Build Script' },
  { id: 'p5', label: '確認 ChatGPT、Codex、VS Code 可正常使用' },
  { id: 'p6', label: '確認公司是否允許 AI 存取原始碼及 Log' },
  { id: 'p7', label: '準備不含機密的測試專案' },
  { id: 'p8', label: '準備一個已知的 Bug 或 Compiler Error' },
  { id: 'p9', label: '確認燒錄檔格式及交付目錄' },
]

const preClassMessage = `你好～我有規劃一套進階 AI 韌體工程實戰課程（AI-Assisted Firmware Development & Remote Debugging）。

到時候會完整 Demo：

① Codex 自動分析大型專案
② AI 自動修改、編譯及 Debug
③ 自動建立 Test Case 與驗證
④ VS Code 遠端連線 Server
⑤ 遠端編譯及燒錄檔交付
⑥ Git 與 AI 自動化開發流程

想先確認一下，貴團隊的 Build Server 是 Linux 嗎？平常是用 Makefile、CMake 還是其他編譯工具？遠端連線是透過 VPN 還是遠端桌面呢？

另外也確認一下公司是否允許使用外部 AI 分析 Source Code，課堂上我們會先用非機密的測試專案來 Demo，這樣比較安心～

期待到時候一起交流進階實戰工作流😊`
</script>

# 課前準備、訊息與教學策略

## 13｜課前環境檢查清單

可逐項勾選確認，或點擊下方按鈕「**複製課前準備清單**」傳給學員或團隊成員：

<InteractiveChecklist
  storage-key="aurora-firmware-precheck-v1"
  title="課前環境檢查"
  copy-header="【課前環境檢查清單】請協助提前確認以下 9 項："
  copy-button-text="複製課前準備清單"
  :items="prepItems"
/>

---

## 14｜課前確認訊息範本

<PromptCard
  title="課前確認訊息範本"
  badge="Line / Message"
  button-label="複製課前訊息"
  :prompt="preClassMessage"
/>

---

## 16｜現場教學與導入策略

講師不需要特別去研究學員公司的底層硬體或專有 Driver 細節。**學員熟悉自家系統與韌體領域，講師熟悉 AI 工程工作流，雙方剛好是互補的。**

<div class="aurora-split-grid">
  <div class="aurora-panel">
    <h4>講師 / AI 工程端負責</h4>
    <ul>
      <li>AI Agent 操作</li>
      <li>Prompt Engineering</li>
      <li>自動化 Debug</li>
      <li>Context 管理</li>
      <li>測試與工作流設計</li>
    </ul>
  </div>
  <div class="aurora-panel">
    <h4>學員 / 韌體端負責</h4>
    <ul>
      <li>領域與 Driver 知識</li>
      <li>公司 Server 環境</li>
      <li>Toolchain 與 SDK</li>
      <li>硬體驗證</li>
      <li>公司權限及資安確認</li>
    </ul>
  </div>
</div>

### 資安與環境備案提醒

- 本講義以 **Linux Server、Makefile、SSH** 作為標準教學環境，實際導入時應依團隊的真實編譯系統與遠端連線政策微調。
- 工程師擁有遠端連線權限，**不等同於有權將公司機密交給外部 AI 或第三方閱覽**，這部分務必在課前分開向 IT／資安確認。
- **赴約或授課前最佳備案**：先在本地準備好 `labs/wifi-driver-demo/`（含刻意植入的 Bug、Git、Makefile、Test Case、`AGENTS.md` 及 `build.sh`）。這樣即使現場網路不穩、公司 Server 連不上，或公司不允許使用外部 AI，仍然有一套完整的實戰案例可以從頭 Demo 到尾，不會變成現場乾等環境排錯。

