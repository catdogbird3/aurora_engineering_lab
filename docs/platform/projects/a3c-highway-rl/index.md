# Project 4｜A3C 多智能體高速公路強化學習模擬

> 整合自 GitHub 專案 [`catdogbird3/A3C_Multi-Agent_Highway_Simulation`](https://github.com/catdogbird3/A3C_Multi-Agent_Highway_Simulation)

本專案在 **`highway-env`（`roundabout-v0` 圓環交通場景）** 中實作 **Asynchronous Advantage Actor-Critic（A3C）多執行緒非同步強化學習架構**（TensorFlow + Gymnasium），讓 AI 代理人透過多個平行環境 Worker 累積軌跡並學習在複雜高速公路圓環匯流車流中安全決策與最大化累積獎勵。

---

## 一、實機模擬動畫與訓練收斂趨勢

| 圓環匯流多車流模擬畫面 (`roundabout-v0`) | 250 Episodes 總獎勵訓練趨勢 |
| :---: | :---: |
| ![A3C 高速公路圓環模擬動畫](/projects/a3c-highway-rl/highway_sim.gif) | ![A3C Reward 訓練趨勢圖](/projects/a3c-highway-rl/reward_curve.png) |

---

## 二、架構與演算法設計

1. **雙頭 Actor-Critic 神經網路（`ActorCritic`）**：
   - 輸入經正規化預處理之 $5 \times 5 \times 1$ 觀測張量，經 `Flatten` 與兩層 `128` 維 `ReLU` 全連接層萃取特徵。
   - 輸出 **Policy Logits（動作機率分佈）** 與 **State Value（狀態價值評估）** 兩條分支。
2. **多執行緒非同步採樣 (`Worker`)**：
   - `A3C.train()` 同時啟動 4 個獨立的 `roundabout-v0` 模擬環境與 `Worker(threading.Thread)`。
   - 各 Worker 依 `tf.nn.softmax(logits)` 進行探索採樣（`max_steps = 500`），並將每回合 `total_reward` 寫入 `multiprocessing.Queue()` 彙整繪圖及輸出權重檔 `a3c_weights.h5`。
3. **推論驗證與上限評估 (`A3C_test.py` / `A3C_test_limit25.py`)**：
   - 載入 `a3c_weights.h5` 後採貪婪動作選擇 `np.argmax(logits)`，支援渲染駕駛模擬畫面與設定分數達標（`25` 分）自動截停驗證。

---

## 三、核心訓練與測試程式碼

::: code-group

```python [A3C.PY — 多執行緒強化學習訓練]
import os
os.environ["KMP_DUPLICATE_LIB_OK"] = "True"

import warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)

import threading
import multiprocessing
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers
import gymnasium as gym
import matplotlib.pyplot as plt


def register_roundabout_env():
    from gymnasium.envs.registration import register, registry
    if "roundabout-v0" not in registry:
        register(id="roundabout-v0", entry_point="highway_env.envs:RoundaboutEnv")


register_roundabout_env()
env_name = "roundabout-v0"
env = gym.make(env_name, render_mode="rgb_array")


class ActorCritic(tf.keras.Model):
    def __init__(self, num_actions: int):
        super().__init__()
        self.flatten = layers.Flatten()
        self.fc1 = layers.Dense(128, activation="relu")
        self.fc2 = layers.Dense(128, activation="relu")
        self.policy_logits = layers.Dense(num_actions)
        self.values = layers.Dense(1)

    def call(self, inputs):
        x = tf.convert_to_tensor(inputs, dtype=tf.float32)
        x = self.flatten(x)
        x = self.fc1(x)
        x = self.fc2(x)
        return self.policy_logits(x), self.values(x)


def preprocess(frame):
    if isinstance(frame, tuple):
        frame = frame[0]
    frame = frame.astype(np.float32) / 255.0
    if frame.ndim == 2:
        return np.expand_dims(frame, axis=2)
    return np.expand_dims(frame[:, :, 0], axis=2)


class Worker(threading.Thread):
    def __init__(self, env, global_model, optimizer, num_actions, num_episodes, rewards_queue, gamma=0.99, max_steps=500):
        super().__init__()
        self.env = env
        self.global_model = global_model
        self.optimizer = optimizer
        self.num_actions = num_actions
        self.num_episodes = num_episodes
        self.gamma = gamma
        self.local_model = ActorCritic(num_actions)
        self.local_model.build(input_shape=(None, 5, 5, 1))
        self.rewards_queue = rewards_queue
        self.max_steps = max_steps

    def run(self):
        for episode in range(self.num_episodes):
            state = preprocess(self.env.reset())
            done = False
            total_reward = 0.0
            step = 0
            while not done and step < self.max_steps:
                logits, _ = self.local_model(state[np.newaxis, :])
                action = np.random.choice(self.num_actions, p=tf.nn.softmax(logits).numpy()[0])
                next_state, reward, done, truncated, info = self.env.step(action)
                state = preprocess(next_state)
                total_reward += reward
                step += 1
            self.rewards_queue.put(total_reward)


class A3C:
    def __init__(self, env_name: str, num_actions: int, lr: float = 7e-4, num_episodes: int = 250):
        self.env_name = env_name
        self.num_actions = num_actions
        self.num_episodes = num_episodes
        self.optimizer = tf.keras.optimizers.Adam(learning_rate=lr)
        self.global_model = ActorCritic(num_actions)
        self.global_model.build(input_shape=(None, 5, 5, 1))
        self.rewards_queue = multiprocessing.Queue()

    def train(self):
        envs = [gym.make(self.env_name, render_mode="rgb_array") for _ in range(4)]
        workers = [
            Worker(e, self.global_model, self.optimizer, self.num_actions, self.num_episodes, self.rewards_queue)
            for e in envs
        ]
        for w in workers:
            w.start()
        for w in workers:
            w.join()

        all_rewards = []
        while not self.rewards_queue.empty():
            all_rewards.append(self.rewards_queue.get())

        plt.figure(figsize=(10, 5))
        plt.plot(range(len(all_rewards)), all_rewards)
        plt.xlabel("Episode")
        plt.ylabel("Total Reward")
        plt.title("Total Reward per Episode")
        plt.grid(True)
        plt.show()

        self.global_model.save_weights("a3c_weights.h5")
```

```python [A3C_test.py — 模型權重評估測試]
import gymnasium as gym
import highway_env  # noqa: F401
import numpy as np
from A3C import ActorCritic, preprocess, register_roundabout_env


def evaluate(env_name="roundabout-v0", weights_path="a3c_weights.h5", num_episodes=1):
    register_roundabout_env()
    env = gym.make(env_name, render_mode="rgb_array")
    model = ActorCritic(env.action_space.n)
    model.build(input_shape=(None, 5, 5, 1))
    model.load_weights(weights_path)

    for ep in range(num_episodes):
        state = preprocess(env.reset())
        done = False
        total_reward = 0.0
        while not done:
            logits, _ = model(state[np.newaxis, :])
            action = int(np.argmax(logits.numpy()[0]))
            next_state, reward, done, truncated, info = env.step(action)
            state = preprocess(next_state)
            total_reward += reward
        print(f"Test Episode {ep} Total Reward: {total_reward}")
    env.close()
```

:::

