# 🔒 1. 為何 Kyber + HMAC 更安全？

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`hYdYmcunRFiZG17zlPKCcA`）。
:::


## <summary>▶ 安全動機與文獻佐證</summary>

- **量子抗性**：CRYSTALS‑Kyber 本身提供 IND‑CCA2 安全保證  
- **訊息完整性 & 身份認證**：HMAC (SHA‑256) 加在 封裝後密文  
  - 防止中間人竄改  
  - 驗證雙方身份  

## **文獻：**  
1. **Shen et al. (2023)**  
   “LIGKYX: A Quantum‑Resistant Identity Authentication and Key Agreement Scheme for UAV Networks Based on Kyber Algorithm”  
   - Kyber + HMAC 結合，使用 ProVerif 在 Dolev–Yao 模型形式驗證，證明能同時保證量子抗性、訊息完整性與雙方認證。  
   - 🔗 https://www.mdpi.com/2504-446X/8/8/359  

2. **RFC 9180 (HPKE)（Hybrid Public Key Encryption）**  
   - 定義：KEM (e.g. Kyber) → HKDF (HMAC‑Extract/Expand) → AEAD/MAC，建議在任何公鑰封裝協議之後，皆應用 HMAC‑based KDF 以確保輸出金鑰的完整性與安全性。  
   - 🔗 https://datatracker.ietf.org/doc/html/rfc9180  

   - 描述如何將 Kyber 類型的 KEM 結合 AEAD + HMAC 使用於 TLS/IoT

    《CRYSTALS-Kyber Reference Specification》（NIST）

   - 🔗 https://pq-crystals.org/kyber/

---

# 📊 2. 安全性比較表

| Feature                        | Kyber KEM Only       | Kyber + HMAC       |
|:-------------------------------|:---------------------|:-------------------|
| 抗量子安全 Quantum Resistance  | ✔ IND‑CCA2           | ✔ 同樣具備         |
| 訊息完整性 Message Integrity   | ✘                    | ✔ HMAC 驗證       |
| 身份驗證 Entity Authentication | ✘                    | ✔ HMAC 驗證       |
| MITM 防禦 MITM Protection      | 弱                   | 強                 |
| KDF 派生 Key Derivation        | —                    | ✔ HKDF (HMAC‑based)|
| 形式驗證 Formal Verification   | —                    | ✔ ProVerif (LIGKYX)|

---

#  🛠 3. FPGA‑Friendly SHA256/HMAC 模組設計

```verilog
module hmac_sha256 (
  input  wire        clk,
  input  wire        rst_n,
  input  wire [511:0] msg_block,
  input  wire [255:0] key,
  output reg  [255:0] hmac_out,
  output reg         valid
);
  // 1. 內外填充（ipad/opad）
  wire [511:0] ipad = {key ^ 256'h36363636_36363636_36363636_36363636,
                       256'h36363636_36363636_36363636_36363636};
  wire [511:0] opad = {key ^ 256'h5C5C5C5C_5C5C5C5C_5C5C5C5C_5C5C5C5C,
                       256'h5C5C5C5C_5C5C5C5C_5C5C5C5C_5C5C5C5C};

  // 2. SHA256 核心（64 輪 pipeline）
  wire [255:0] h1, h2;
  reg start1, start2;
  sha256_core core1 (
    .clk(clk), .rst_n(rst_n), .start(start1),
    .block({ipad, msg_block}), .digest(h1), .done()
  );
  sha256_core core2 (
    .clk(clk), .rst_n(rst_n), .start(start2),
    .block({opad, h1}), .digest(h2), .done(valid)
  );

  // 3. 控制流程
  always @(posedge clk) begin
    if (!rst_n) begin
      start1 <= 0; start2 <= 0; hmac_out <= 0;
    end else if (/* input ready */) begin
      start1 <= 1;
    end else if (core1.done) begin
      start1 <= 0; start2 <= 1;
    end else if (core2.done) begin
      start2 <= 0; hmac_out <= h2;
    end
  end
end module
```

Pipeline 分段：並行 ipad/opad 與 message

資源優化：BRAM 存 round constants，DSP 加速加法

Vivado HLS：C→RTL 快速迭代

# ⚙️ 4. Kyber / BIKE / HQC KEM 同功能比較

> arXiv：Evaluating Post‑Quantum Cryptographic Algorithms on Resource‑Constrained Devices
在樹莓派等 IoT 設備上評估 Kyber、BIKE、HQC 的效能與資源消耗。指出 Kyber 在執行時間、能耗等方面表現最佳，適用於 IoT 應用


。雖然這篇未直接包含 HMAC，但提供部署環境性能參考，可補足你的選擇分析。
https://arxiv.org/abs/2507.08312

```python

# pip install pypqc
from pqc.kem import kyber512, bike128, hqc128
import time

def bench(kem, name):
    t0 = time.time()
    pk, sk = kem.keypair()
    keygen = (time.time()-t0)*1000

    t1 = time.time()
    ct, ss1 = kem.encap(pk)
    encap = (time.time()-t1)*1000

    ss2 = kem.decap(ct, sk)
    assert ss1 == ss2

    return {
      "Algo": name,
      "PK": len(pk),
      "CT": len(ct),
      "KeyGen (ms)": keygen,
      "Encap (ms)": encap
    }

if __name__ == "__main__":
    for kem,name in [(kyber512,"Kyber‑512"),(bike128,"BIKE‑128"),(hqc128,"HQC‑128")]:
        r = bench(kem,name)
        print(f"{r['Algo']:<10} pk={r['PK']} ct={r['CT']} keygen={r['KeyGen (ms)']:.2f}ms encap={r['Encap (ms)']:.2f}ms")
```
## ▶ 實測結果表格範例
| Algorithm   | PK Size (bytes) | CT Size (bytes) | KeyGen (ms) | Encap (ms) | Security Level  |
|-------------|-----------------|-----------------|-------------|------------|-----------------|
| Kyber‑512   | 800             | 768             | xx.xx       | xx.xx      | NIST Level 1    |
| BIKE‑128    | 1540            | 1573            | yy.yy       | yy.yy      | NIST Round‑4    |
| HQC‑128     | 2249            | 4481            | zz.zz       | zz.zz      | NIST Round‑4    |


填值提示：依你執行結果填入 xx.xx, yy.yy, zz.zz
