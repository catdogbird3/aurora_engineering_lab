# Kyber-1024 會議金鑰建立與加解密驗證架構

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`bqs4jhwPRRmmz3vlU2mKEA`）。
:::

沒問題！我把整個系統切成兩段泳道：**(A) 會議金鑰建立（帶數位簽章的 Kyber-1024）**、**(B) 資料加解密與驗證（簽章＋HMAC＋錯誤更正＋時戳/Nonce）**。
下面是可直接貼用的 **Mermaid 泳道流程圖**（大多數平台可直接渲染）。渲染不到也給你**文字版重點**在最後。

---

### (A) 會議金鑰建立：Authenticated KEX（Kyber-1024, q=3329）

```mermaid
sequenceDiagram
    autonumber
    participant A as 發送端節點 A（FPGA）
    participant Net as 網路
    participant B as 接收端節點 B（FPGA）

    Note over A: 模組：<br/>Dilithium 簽章IP、Kyber-1024/NTT、TRNG/Nonce
    Note over B: 模組：<br/>Dilithium 驗章IP、Kyber-1024/NTT、TRNG/Nonce

    A->>A: 產生 Kyber-1024 金鑰對 (pk_A, sk_A)
    A->>A: 準備 M1 = (ID_A || pk_A || ts || nonceA || ctx)
    A->>A: Sig_A = Sign(SK_sig_A, H(M1))
    A->>Net: 傳送 {M1, Sig_A}
    Net-->>B: 轉送 {M1, Sig_A}

    B->>B: Verify(PK_sig_A, H(M1), Sig_A) 〈若失敗→丟棄/告警〉
    B->>B: 使用 pk_A 做 Kyber Encaps → 得 (ct_B, ss_B)
    B->>B: 準備 M2 = (ID_B || ct_B || ts || nonceB || ctx)
    B->>B: Sig_B = Sign(SK_sig_B, H(M2))
    B->>Net: 傳送 {M2, Sig_B}
    Net-->>A: 轉送 {M2, Sig_B}

    A->>A: Verify(PK_sig_B, H(M2), Sig_B) 〈若失敗→丟棄/告警〉
    A->>A: Kyber Decaps(ct_B, sk_A) → ss_A
    A->>A: KDF(ss_A) → 派生 K_enc | K_mac | K_aux
    B->>B: KDF(ss_B) → 派生 K_enc | K_mac | K_aux
    Note over A,B: 會議金鑰一致（MITM 無法插手）→ 進入資料期
```

---

### (B) 資料加解密與驗證：簽章＋HMAC＋ECC/Parity＋時戳/Nonce

```mermaid
sequenceDiagram
    autonumber
    participant A as 發送端節點 A（FPGA）
    participant Net as 網路
    participant B as 接收端節點 B（FPGA）

    Note over A: 模組：<br/>加密核心(用 K_enc)、HMAC(K_mac)、ECC/Hamming、簽章IP
    Note over B: 模組：<br/>驗章IP、HMAC 驗證、ECC/Parity 檢查、解密核心

    A->>A: 準備 payload（投票/控制訊息）
    A->>A: C = Encrypt(K_enc, payload, header)
    A->>A: mac = HMAC(K_mac, header || C || ts || nonce || ctr)
    A->>A: code = ECC_Encode(C || mac)   %% 可選：奇偶/漢明碼
    A->>A: Sig = Sign(SK_sig_A, H(header || code || ts || nonce || ctr))
    A->>Net: 傳送 {header, code, ts, nonce, ctr, Sig}
    Net-->>B: 轉送 {header, code, ts, nonce, ctr, Sig}

    B->>B: Verify(PK_sig_A, H(header || code || ts || nonce || ctr), Sig)
    alt 驗章失敗
        B->>B: 丟棄/告警（疑似 MITM）
    else 驗章通過
        B->>B: Anti-Replay 檢查(ts/nonce/ctr in window)
        B->>B: (C || mac) = ECC_Decode(code) 〈若錯誤不可修正→丟棄〉
        B->>B: 驗證 HMAC(K_mac, header || C || ts || nonce || ctr)
        alt HMAC 失敗
            B->>B: 丟棄/告警（資料被竄改）
        else HMAC 通過
            B->>B: payload = Decrypt(K_enc, C, header)
            B->>B: 上層處理（計票/回覆）
        end
    end
```

> 驗證順序固定：**驗章 → Anti-Replay（時戳/Nonce/計數器）→ ECC/Parity → HMAC → 解密**。
> 這樣可以最早把攻擊/壞包擋掉，省掉沒必要的解密計算。

---

## 關鍵欄位與派生小抄

* **Kyber-1024**：`q = 3329, n = 256, k = 4`；KEM 只拿來產生 **ss**，再用 `KDF(ss)` 派生：

  * `K_enc`（對稱加解密），`K_mac`（HMAC），`K_aux`（可給 SLAT/遮罩/IV）
* **被簽章內容（建議）**：`H(header || code || ts || nonce || ctr || context)`
  讓**身分、內容、時效**綁定在一起，MITM 沒簽章金鑰就無法偽造。
* **Anti-Replay**：接收端維護 **(ID, nonce/ctr) 視窗**；ts 超時或 ctr 倒退全部拒收。
* **ECC/Parity**：先修復傳輸位元錯誤，再去驗 HMAC（避免傳輸雜訊造成誤判）。

---

好了！我把 I/O 全部拿掉，只保留「加解密 + 驗證」核心，新增了一張 **純 Crypto Core（PL）** 的方塊架構圖，包含：

* KEM 核心（Kyber-1024 / NTT / SHAKE）
* 簽章/驗章 IP（如 Dilithium）
* KDF/金鑰管理、TRNG
* HMAC、Anti-Replay（時戳/Nonce/計數器）、ECC/漢明碼
* TX/RX 管線：**Sign → HMAC → Encrypt → ECC**（送出）/ **VerifySig → Anti-Replay → ECC Decode → Verify HMAC → Decrypt**（接收）

如果你還想要「Mermaid 版本」或「可直接貼進 LaTeX 的 TikZ 圖」，我也能幫你生一版文字稿 👍
爽！給你「**無 I/O 的加解密核心**」兩張 Mermaid 圖：

一張是**架構方塊圖**，一張是**TX/RX 管線泳道**。直接貼到支援 Mermaid 的地方就能渲染。

---



### 2) 加解密泳道（TX/RX 管線）

```mermaid
sequenceDiagram
  autonumber
  participant TX as TX 管線 (Core)
  participant RX as RX 管線 (Core)

  Note over TX: 事前：Kyber-1024 KEM → ss → KDF 派生 K_enc/K_mac<br/>簽章用長期 SK_sig
  TX->>TX: C = Encrypt(K_enc, payload, header)
  TX->>TX: mac = HMAC(K_mac, header||C||ts||nonce||ctr)
  TX->>TX: code = ECC_Encode(C||mac)
  TX->>TX: Sig = Sign(SK_sig, H(header||code||ts||nonce||ctr))
  TX-->>RX: Frame = {header, code, ts, nonce, ctr, Sig}

  Note over RX: 驗證順序固定：VerifySig → Anti-Replay → ECC → Verify HMAC → Decrypt
  RX->>RX: VerifySig(PK_sig, H(header||code||ts||nonce||ctr), Sig)
  RX->>RX: Anti-Replay 檢查(ts/nonce/ctr 視窗)
  RX->>RX: (C||mac) = ECC_Decode(code)
  RX->>RX: Verify HMAC(K_mac, header||C||ts||nonce||ctr)
  RX->>RX: payload = Decrypt(K_enc, C, header)
  RX-->>RX: 上層處理 / 計票
```

要我幫你轉成 **LaTeX TikZ** 版本也可以，直接可貼到論文的那種。
