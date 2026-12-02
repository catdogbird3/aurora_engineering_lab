# 樹莓派 5 輸出穩定 1MHz 方波教程

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`rmhoAEIBQDGnxCKRfRPHDg`）。
:::

## 前言：Pi 5 的架構特殊性

樹莓派 5 和前代不同，GPIO 不再直接由 BCM 晶片控制，而是透過 **RP1** 這顆新的 I/O 晶片。這導致許多舊方法（pigpio、直接寫 `/dev/mem`）無法使用。本教程介紹兩種在 Pi 5 上實際可行的方式。

---

## 方法一：硬體 PWM（快速、簡單）

適合對波形品質要求不高的場合（例如一般邏輯訊號、LED 控制等）。

### 前置設定

編輯 `/boot/firmware/config.txt`，在 `[all]` 區塊加入：

```
dtoverlay=pwm-2chan,pin=12,func=4
```

存檔後重開機。

### 輸出 1MHz

```bash
# 匯出 PWM 0
echo 0 | sudo tee /sys/class/pwm/pwmchip0/export

# 設定週期為 1000ns（等於 1MHz）
echo 1000 | sudo tee /sys/class/pwm/pwmchip0/pwm0/period

# 設定工作週期 50%（500ns）
echo 500 | sudo tee /sys/class/pwm/pwmchip0/pwm0/duty_cycle

# 啟用輸出
echo 1 | sudo tee /sys/class/pwm/pwmchip0/pwm0/enable
```

執行後，用示波器量測 **GPIO 12（Pin 32）**。

**關閉輸出：**
```bash
echo 0 | sudo tee /sys/class/pwm/pwmchip0/pwm0/enable
```

> **注意：** PWM 在高頻下波形可能有 ringing（震盪），若出現此問題，在訊號線串接一顆 **33Ω～100Ω 電阻**（靠近 Pi 端）即可改善。

### ⚠️ 為什麼跟著設定後，從示波器量到的是 980kHz 而不是 1MHz？

這是 RP1 PWM 硬體的**時鐘量化**問題。

RP1 PWM 的基礎時鐘是 **50MHz**，每個 tick = 20ns。當你設定 `period=1000ns`：

```
1000ns ÷ 20ns = 50 ticks
```

但 RP1 PWM 的 period 暫存器有 **+1 的偏移**（實際週期 = N+1 ticks）：

```
51 ticks × 20ns = 1020ns → 1 ÷ 1020ns ≈ 980kHz
```

**修正方式：把 period 設為 980ns 來補償偏移**

```bash
echo 0   | sudo tee /sys/class/pwm/pwmchip0/export
echo 980 | sudo tee /sys/class/pwm/pwmchip0/pwm0/period
echo 490 | sudo tee /sys/class/pwm/pwmchip0/pwm0/duty_cycle
echo 1   | sudo tee /sys/class/pwm/pwmchip0/pwm0/enable
```

計算過程：
```
980ns ÷ 20ns = 49 ticks → 49+1 = 50 ticks × 20ns = 1000ns = 1MHz ✓
```

> **提醒：** 這個 +1 偏移的行為可能因 kernel 版本不同而有差異，若對頻率精度要求高，建議改用方法二（PIO）。

---

## 方法二：RP1 PIO（乾淨、穩定，適合感測器時鐘）

PIO（Programmable I/O）是 RP1 晶片內建的硬體狀態機，輸出時鐘極為穩定，波形乾淨，**適合作為感測器時鐘訊號**。

### 前置需求：確認系統版本夠新

PIO 功能需要夠新的 RP1 firmware 才能運作。先更新系統：

```bash
sudo apt update
sudo apt full-upgrade -y
sudo reboot
```

重開機後確認 PIO 可用：

```bash
ls /dev/pio0
```

若看到 `/dev/pio0` 就代表 PIO 可用。若沒有，請確認更新是否完整。

### 建立程式

將以下程式存為 `~/gpclk_pio.c`：

```c
#include <stdio.h>
#include <stdint.h>
#include <fcntl.h>
#include <unistd.h>
#include <string.h>
#include <sys/ioctl.h>
#include <misc/rp1_pio_if.h>

int main() {
    int fd = open("/dev/pio0", O_RDWR);
    if (fd < 0) { perror("open /dev/pio0"); return 1; }

    // 清理並重新 claim SM0
    struct rp1_pio_sm_set_enabled_args dis = { .mask = 1, .enable = 0 };
    ioctl(fd, PIO_IOC_SM_SET_ENABLED, &dis);
    struct rp1_pio_sm_claim_args unclaim = { .mask = 1 };
    ioctl(fd, PIO_IOC_SM_UNCLAIM, &unclaim);
    ioctl(fd, PIO_IOC_CLEAR_INSTR_MEM, NULL);

    struct rp1_pio_sm_claim_args claim = { .mask = 1 };
    if (ioctl(fd, PIO_IOC_SM_CLAIM, &claim) < 0) { perror("claim"); return 1; }

    // 設定 GPIO4 為 PIO 功能
    struct rp1_gpio_init_args ginit = { .gpio = 4 };
    ioctl(fd, PIO_IOC_GPIO_INIT, &ginit);
    struct rp1_gpio_set_function_args gfunc = { .gpio = 4, .fn = RP1_GPIO_FUNC_PIO };
    ioctl(fd, PIO_IOC_GPIO_SET_FUNCTION, &gfunc);

    // PIO 程式：
    // 指令 0：set pindirs, 1（設定 GPIO4 為輸出，只執行一次）
    // 指令 1：set pins, 1  （high）
    // 指令 2：set pins, 0  （low）
    // wrap 自動從指令 2 回到指令 1，不佔用 cycle
    struct rp1_pio_add_program_args prog;
    memset(&prog, 0, sizeof(prog));
    prog.num_instrs = 3;
    prog.origin = 0;
    prog.instrs[0] = 0xe081;  // set pindirs, 1
    prog.instrs[1] = 0xe001;  // set pins, 1
    prog.instrs[2] = 0xe000;  // set pins, 0
    if (ioctl(fd, PIO_IOC_ADD_PROGRAM, &prog) < 0) { perror("add_program"); return 1; }

    // 初始化 SM0
    struct rp1_pio_sm_init_args init;
    memset(&init, 0, sizeof(init));
    init.sm = 0;
    init.initial_pc = 0;
    // clkdiv=100：RP1 PIO 時鐘 200MHz / 100 = 2MHz
    // loop = 指令1 + 指令2 = 2 cycles @ 2MHz = 1MHz
    init.config.clkdiv    = (100 << 16);
    // wrap_top=2, wrap_bottom=1：loop 在指令 1~2 之間
    init.config.execctrl  = (2 << 12) | (1 << 7);
    init.config.shiftctrl = 0;
    // set_count=1, set_base=GPIO4
    init.config.pinctrl   = (1 << 26) | (4 << 5);
    if (ioctl(fd, PIO_IOC_SM_INIT, &init) < 0) { perror("sm_init"); return 1; }

    // 啟動
    struct rp1_pio_sm_set_enabled_args en = { .mask = 1, .enable = 1 };
    if (ioctl(fd, PIO_IOC_SM_SET_ENABLED, &en) < 0) { perror("enable"); return 1; }

    printf("GPIO4 (Pin 7) 正在輸出 1MHz 方波，按 Enter 停止...\n");
    getchar();

    dis.enable = 0;
    ioctl(fd, PIO_IOC_SM_SET_ENABLED, &dis);
    ioctl(fd, PIO_IOC_SM_UNCLAIM, &unclaim);
    close(fd);
    return 0;
}
```

### 編譯與執行

```bash
gcc -o ~/gpclk_pio ~/gpclk_pio.c
sudo ~/gpclk_pio
```

執行後，用示波器量測 **GPIO 4（Pin 7）**。

---

## 腳位對照

| 方法 | GPIO | 實體 Pin | 說明 |
|------|------|----------|------|
| PWM  | GPIO 12 | Pin 32 | 需要 `config.txt` 設定 |
| PIO  | GPIO 4  | Pin 7  | 程式內直接指定 |

---

## 兩種方法比較

| | PWM | PIO |
|---|---|---|
| 波形品質 | 普通（可能有 ringing）| 乾淨 |
| 設定難度 | 低 | 中 |
| 需要更新系統 | 否 | 是 |
| 適用場合 | 一般用途 | 感測器時鐘 |
| 開機自動啟動 | 是（設定後） | 需另外設定 service |

---

## 常見問題

**Q：執行 PIO 程式時出現 `claim: Connection timed out`？**
重開機後重試。若持續發生，請確認系統已完整更新（`sudo apt full-upgrade`）。

**Q：沒有 `/dev/pio0`？**
RP1 firmware 版本太舊，請執行 `sudo apt full-upgrade && sudo reboot`。

**Q：量到的頻率是 666kHz 而不是 1MHz？**
PIO 程式的 loop 多了一個 `jmp` 指令（3 cycles），請確認使用本教程的程式版本（用 wrap 取代 jmp）。

**Q：PWM 量到的是 980kHz 而不是 1MHz？**
RP1 PWM 有 +1 tick 偏移，將 `period` 改為 `980`、`duty_cycle` 改為 `490` 即可修正。詳見方法一的說明。

**Q：PWM 波形有 ringing？**
在 GPIO 輸出腳和感測器之間串接一顆 **33Ω～100Ω 電阻**，或改用 PIO 方法。
