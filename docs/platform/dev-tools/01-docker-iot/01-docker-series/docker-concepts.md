# Docker 完整概念介紹（新手也能一次看懂）

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`cf4oIOwRSk2_966h9JuP2g`）。
:::

## 1) Docker 到底是什麼？

Docker 是一套把「應用程式 + 依賴環境」打包起來、用**容器（container）**方式執行的工具。

你可以把它想成：

* **VM（虛擬機）**：一台完整的「新電腦」，連 OS 都重裝一份 → 重、慢、但隔離強
* **Container（容器）**：同一台電腦裡，用 OS 內建的隔離機制切出一個「獨立空間」 → 輕、快、啟動秒開

Docker 的精髓：

> 「我把環境跟程式一起封裝，你在哪跑都像在我電腦跑。」

---

## 2) Docker 三大角色：Image / Container / Registry

這三個是你每天會碰到的核心。

### Image（映像檔）

* 是「模板」，像一個可重現的檔案系統快照（含程式、套件、設定）
* 多半是**分層（layer）**的：每一層是一個改動（裝套件、複製檔案…）
* 好處：下載快、重用快、cache 很省時間

### Container（容器）

* 是 image 跑起來之後的「實例」
* 你在 container 內改動的檔案，預設只在 container 的「可寫層」
  → container 刪掉，**可寫層就消失**（所以資料要用 volume）

### Registry（倉庫）

* 放 image 的地方（例如公司私有倉庫、公開倉庫）
* 你 `pull` 就是從 registry 抓 image，`push` 就是把你做的 image 丟上去

---

## 3) Docker 背後怎麼隔離？（為什麼不用重開 OS）

容器不是魔法，它靠 Linux 內建兩大機制：

### Namespaces：把「視野」切開

容器裡看到的是自己的世界：

* PID namespace：只看到自己的行程（process）
* NET namespace：只看到自己的網路介面/連線
* MNT namespace：只看到自己的檔案系統掛載
* UTS namespace：自己的 hostname
* IPC namespace：共享記憶體/訊息隔離

### Cgroups：把「資源」限制住

容器最多能吃多少：

* CPU、Memory、I/O、PIDs… 都能限制
* 所以你可以讓某個服務不要暴走吃光整台機器

一句話：

> Namespace 隔離世界，Cgroups 管控資源。

---

## 4) Docker 的檔案系統：為什麼 image 那麼省？

Docker image 使用「分層檔案系統」（Union FS / OverlayFS 概念）：

* **底層（read-only layers）**：image 本體，不會被改
* **最上層（writable layer）**：container 的寫入都在這層

好處：

* 多個 container 可以共享同一個 image 的底層層級（超省空間）
* 更新時只下載差異 layer（快）

也因此你會遇到：

> container 刪了我資料也沒了
> 因為資料在 writable layer，不在永久儲存。

---

## 5) 資料怎麼保存？Volume / Bind mount 的差別

這是 Docker 最常踩雷的一點：**容器可隨時消失，但資料要永遠活著。**

### Bind mount（把主機資料夾直接掛進去）

* 優點：你主機改檔案，容器立刻看到（開發超方便）
* 缺點：權限/路徑/安全要自己管，主機目錄暴露比較多

### Named volume（Docker 管理的資料區）

* 優點：更穩、更好搬、比較不容易把主機搞壞
* 缺點：你要用 `docker volume` 去管理，不像資料夾那麼直覺

工程上常見策略：

* **開發**：bind mount（方便改 code）
* **資料庫/長期資料**：named volume（穩定）

---

## 6) Docker 網路怎麼走？（最常用 3 種）

### bridge（預設）

* Docker 自己建一個虛擬交換器
* 容器有自己的內網 IP
* 對外需要做 port mapping（`-p 8080:80` 這種）

### host（直接用主機網路）

* 容器跟主機共用網路堆疊
* 優點：效能好、設定簡單（ROS/多播/設備網路常用）
* 缺點：隔離性較低、port 容易衝突

### overlay（跨主機網路）

* 多台主機的容器像在同一張內網
* 需要叢集機制支撐（例如 swarm/k8s）

---

## 7) 裝置/硬體怎麼接進容器？（UART/USB/Camera/GPIO）

容器預設是隔離的，所以你要**明確授權**：

* 指定裝置：把 `/dev/ttyUSB0` 這類裝置透傳進去
* 權限：有時需要更高權限（尤其 GPIO、某些驅動）
* 安全原則：能給單一裝置就不要整個開最大權限

核心觀念就一句：

> Docker 不會「自動」讓你碰硬體，因為那很危險；你要自己決定要放哪些裝置進來。

---

## 8) 安全性你要有的觀念（不講會出事那種）

容器不像 VM 那樣隔離 Kernel，所以：

* 不要隨便用 `--privileged`（那等於把門拆了）
* 能用 `:ro`（唯讀）就用 `:ro`
* 能只放單一 `--device` 就不要放一整包
* 盡量不要用 root 跑服務（可用 user / drop capabilities）

安全的思路就是：

> 最小權限原則（Least Privilege）。

---

## 9) Docker 的生命週期（你每天會做的事）

你會一直重複這個流程：

1. 拉 image（pull）
2. 啟動 container（run / start）
3. 進去操作（exec）
4. 看 log（logs）
5. 停止（stop）
6. 需要保存成果 → 做成新 image（commit 或 Dockerfile build）
7. 需要搬家 → save/load 或 push/pull 到 registry

---

## 10) 什麼時候該用 Docker？什麼時候別用？

### 很適合 Docker

* 你想要環境一致（多人協作、跨電腦）
* 你要快速重建開發/測試環境
* 你要把服務拆成模組（例如 ROS node、backend、db）

### 不太適合（或要特別小心）

* 超依賴 GUI 桌面操作（也能做但麻煩）
* 需要極高隔離安全（可能要 VM/硬體隔離）
* 直接操作大量硬體、驅動很吃 host（要非常清楚權限與安全）

---

## 11) 一句話總結（超工程版）

* **Image**：環境模板（可重現）
* **Container**：跑起來的實例（可隨時刪）
* **Volume**：永久資料（真正的生命）
* **Network**：容器怎麼講話
* **Device/Permission**：容器能不能碰硬體

> 工程最佳實務：**環境進 image，程式與資料進 volume。**
> 容器只是「可丟棄的執行殼」。

---
