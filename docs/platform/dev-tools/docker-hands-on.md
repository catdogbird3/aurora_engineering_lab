目標：

> ✅ 新手從 0 → 能建立 ROS2 Docker 開發環境
> ✅ 能接 Raspberry Pi / UART / USB / Camera
> ✅ 能保存資料、不怕 container 消失
> ✅ 能備份整個開發成果移機

這份是 **工程實務版 Docker 新手村**。

---

# Docker 實戰新手村（落地實作版）

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`V8fQU_8dTzqx3Gnco98h-A`）。
:::

# 0️⃣ 最終你會完成什麼

完成後你將能：

```
PC / Raspberry Pi
        │
        ▼
Docker Container (ROS2)
        │
 ┌──────┼─────────┐
 │      │         │
UART   Camera    GPIO
 │      │         │
Motor  Sensor   LiDAR
```

並且做到：

* container 重開資料還在
* 可以直接控制硬體
* 可以整包帶去別台電腦跑

---

# 1️⃣ 安裝 Docker（Ubuntu / Raspberry Pi）

## 更新系統

```bash
sudo apt update
sudo apt upgrade -y
```

## 安裝 Docker

```bash
curl -fsSL https://get.docker.com | sh
```

## 讓目前使用者不用 sudo

```bash
sudo usermod -aG docker $USER
```

重新登入或：

```bash
newgrp docker
```

測試：

```bash
docker run hello-world
```

成功 = Docker OK ✅

---

# 2️⃣ Docker 核心概念（超短版）

| 名稱        | 是什麼    |
| --------- | ------ |
| Image     | 系統模板   |
| Container | 正在跑的環境 |
| Volume    | 永久資料   |
| Network   | 容器網路   |

一句話理解：

> Image 是 ISO，Container 是開機後的電腦。

---

# 3️⃣ 建立 ROS2 開發環境（第一個容器）

## 下載 ROS2

```bash
docker pull ros:humble
```

---

## 建立開發容器（⭐標準模板）

直接複製可用：

```bash
docker run -it \
--name ros2_dev \
--network host \
-v ~/ros2_ws:/workspace \
ros:humble
```

### 這行做了什麼

| 參數             | 功能     |
| -------------- | ------ |
| -it            | 互動模式   |
| --name         | 容器名稱   |
| --network host | 使用主機網路 |
| -v             | 資料永久保存 |

---

## 進入 container

之後不用重建：

```bash
docker start ros2_dev
docker exec -it ros2_dev bash
```

---

# 4️⃣ 建立 ROS2 Workspace（容器內）

```bash
mkdir -p /workspace/src
cd /workspace
colcon build
```

資料實際存在：

```
主機 ~/ros2_ws
```

➡ container 刪掉也不會消失。

---

# 5️⃣ 查看 Docker 狀態（每天會用）

## 查看執行中

```bash
docker ps
```

## 查看全部

```bash
docker ps -a
```

## 查看 image

```bash
docker images
```

---

# 6️⃣ Log 與 Debug（工程師必會）

## 看 log

```bash
docker logs ros2_dev
```

## 即時監看

```bash
docker logs -f ros2_dev
```

---

# 7️⃣ 讓 Container 使用硬體（🔥重點）

Docker 預設 **不能碰硬體**。

你必須手動開權限。

---

## 7.1 UART / USB 裝置

先確認裝置：

```bash
ls /dev/ttyUSB*
```

建立 container：

```bash
docker run -it \
--name ros2_dev \
--device /dev/ttyUSB0:/dev/ttyUSB0 \
--network host \
-v ~/ros2_ws:/workspace \
ros:humble
```

現在 container 可以：

```bash
ls /dev/ttyUSB0
```

---

## 7.2 Camera

```bash
--device /dev/video0:/dev/video0
```

---

## 7.3 GPIO（Raspberry Pi）

最簡單方式：

```bash
--privileged
```

完整：

```bash
docker run -it \
--privileged \
--network host \
-v ~/ros2_ws:/workspace \
ros:humble
```

---

# 8️⃣ Docker Network（多容器通訊）

## 建立專用網路

```bash
docker network create ros_net
```

啟動容器：

```bash
docker run -it --network ros_net ros:humble
```

容器可直接用名稱互 ping：

```
ping other_container
```

---

# 9️⃣ Volume（資料不消失的關鍵）

## 方法1（最常用）

```bash
-v ~/project:/workspace
```

主機與 container 同步。

---

## 方法2（Docker 管理）

```bash
docker volume create ros_data
```

```bash
-v ros_data:/workspace
```

適合 production。

---

# 10️⃣ 保存你的開發成果（🔥超重要）

假設你已經裝好很多套件。

---

## Step1：把 container 存成 image

```bash
docker commit ros2_dev my_ros2:v1
```

---

## Step2：輸出成檔案

```bash
docker save -o my_ros2.tar my_ros2:v1
```

得到：

```
my_ros2.tar
```

---

## Step3：另一台電腦載入

```bash
docker load -i my_ros2.tar
```

直接可跑。

---

# 11️⃣ 真正工程流程（推薦）

日常流程：

```
pull image
   ↓
run container
   ↓
mount workspace
   ↓
開發
   ↓
commit
   ↓
save 備份
```

---

# 12️⃣ 新手 90% 會遇到的錯誤

---

## ❌ container 一開就關

原因：

```
沒有互動模式
```

解法：

```bash
-it /bin/bash
```

---

## ❌ Permission denied (USB)

```bash
sudo chmod 666 /dev/ttyUSB0
```

或加入 dialout group。

---

## ❌ ROS topic 看不到

幾乎都是：

```
沒有 --network host
```

---

## ❌ 資料消失

你沒有使用 `-v`

---

# 13️⃣ 建議的最佳模板（直接收藏 ⭐⭐⭐⭐⭐）

```bash
docker run -it \
--name ros2_dev \
--network host \
--privileged \
--device /dev/ttyUSB0 \
--device /dev/video0 \
-v ~/ros2_ws:/workspace \
ros:humble
```

這一行 ≈ 90% Robotics Docker 環境。

---

# 14️⃣ 下一步（進階工程等級）

當你熟了以後應該升級到：

* Dockerfile（自動建 image）
* docker compose（一次開多服務）
* GPU container
* CI/CD build image
* OTA container deployment

---

# 🎯 真正工程師等級建議（很重要）

不要把 Docker 當 VM。

Docker 的哲學：

> container 可以隨時死，但資料永遠活著。

所以：

* **code → volume**
* **環境 → image**
* **執行 → container**

三者分離。

---
