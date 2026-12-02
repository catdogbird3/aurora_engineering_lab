# 基於 FPGA 之 Crystal-Kyber 演算法之實現

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`nvjEFD2CSD-Q8DXYh8Ll8Q`）。
:::

```verilog
// =============================================================================
// FPGA 实现：抗量子多方投票系统
// 模块扩展：SHA3-256 摘要、噪声采样、Kyber KEM、CKA（Burmester-Desmedt）、投票控制器
// =============================================================================

// -----------------------------------------------------------------------------
// kyber_keygen.v：Kyber 密钥生成模块
// - SHA3-256 (Keccak) 摘要
// - 噪声采样（中心二项分布）
// - 多项式采样与 NTT 变换
// -----------------------------------------------------------------------------
module kyber_keygen(
    input  wire         clk,       // 时钟信号
    input  wire         rst_n,     // 复位（低有效）
    input  wire         start,     // 启动生成
    output reg  [255:0] pubkey,    // 公钥输出
    output reg  [255:0] privkey,   // 私钥输出
    output reg          done       // 生成完成标志
);
    // 状态定义
    localparam IDLE    = 3'd0,
               ABSORB  = 3'd1,
               SAMPLE  = 3'd2,
               NTT     = 3'd3,
               OUTPUT  = 3'd4;
    reg [2:0] state, next_state;    // 当前/下一个状态

    // SHA3 核心信号
    reg          sha3_start;       // SHA3 摘要启动
    wire         sha3_ready;       // SHA3 完成标志
    wire [1599:0] sha3_digest;     // SHA3 摘要输出
    reg  [127:0] seed;             // 128 位随机种子

    // 噪声采样器阵列
    wire [12:0] noise_poly [0:255];
    genvar i;
    for (i = 0; i < 256; i = i+1) begin : NOISE_SAMPLER_INST
        noise_sampler u_noise(
            .clk(clk), .rst_n(rst_n), .start(state==SAMPLE),
            .seed(seed), .index(i), .noise(noise_poly[i]), .ready()
        );
    end

    // NTT 核心实例化，用于对噪声进行 NTT 变换
    wire [15:0] ntt_in, ntt_out;
    wire        ntt_ready;         // NTT 完成标志
    reg  [7:0]  ntt_addr;          // NTT 地址计数
    ntt_core #(.Q(3329), .N(256)) u_ntt(
        .clk(clk), .rst_n(rst_n), .start(state==NTT && ntt_addr==0),
        .din(ntt_in), .dout(ntt_out), .ready(ntt_ready)
    );

    // SHA3-256 核心（占位）
    sha3_core u_sha3(
        .clk(clk), .rst_n(rst_n), .start(sha3_start),
        .msg_in({16{seed}}),          // 吸收种子
        .digest(sha3_digest), .ready(sha3_ready)
    );

    // 状态机：状态转移
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) state <= IDLE;
        else state <= next_state;
    end
    always @* begin
        next_state = state;
        case (state)
            IDLE:    if (start)        next_state = ABSORB;    // 开始摘要
            ABSORB: if (sha3_ready)    next_state = SAMPLE;    // 摘要完成，进入采样
            SAMPLE: if (/* 噪声采样完成 */) next_state = NTT;
            NTT:    if (ntt_ready)     next_state = OUTPUT;    // NTT 完成，输出密钥
            OUTPUT:                  next_state = IDLE;      // 完成后返回空闲
        endcase
    end

    // 输出逻辑
    always @(posedge clk) begin
        if (!rst_n) begin
            done <= 1'b0;
        end else begin
            case (state)
                ABSORB: begin
                    sha3_start <= 1'b1;                 // 启动 SHA3 摘要
                    seed       <= sha3_digest[127:0];   // 取摘要低 128 位为种子
                end
                SAMPLE: begin
                    sha3_start <= 1'b0;                 // 关闭摘要
                    // 噪声采样器生成 noise_poly
                end
                OUTPUT: begin
                    // 打包公钥与私钥输出
                    pubkey  <= sha3_digest[255:0];
                    privkey <= {noise_poly[0], noise_poly[1], noise_poly[2], noise_poly[3]};
                    done <= 1'b1;                       // 完成标志
                end
                default: done <= 1'b0;
            endcase
        end
    end
endmodule


// -----------------------------------------------------------------------------
// kyber_encap.v：Kyber 封装模块
// - 根据公钥生成密文与共享密钥
// -----------------------------------------------------------------------------
module kyber_encap(
    input  wire         clk, rst_n, start,
    input  wire [255:0] pubkey,         // 输入公钥
    output reg  [255:0] ciphertext,    // 输出密文
    output reg  [127:0] shared_secret, // 输出共享密钥
    output reg          done           // 完成标志
);
    // 状态定义
    localparam IDLE   = 2'd0,
               ENC    = 2'd1,
               OUTPUT = 2'd2;
    reg [1:0] state;

    // 内部信号
    reg [127:0] m;       // 随机消息
    wire [127:0] ss;     // KEM 核心输出共享密钥
    wire [255:0] ct;     // KEM 核心输出密文
    // 实例化 KEM 核心
    kyber_kem_core u_kem(
        .clk(clk), .rst_n(rst_n), .start(state==ENC),
        .pubkey(pubkey), .message(m),
        .ciphertext(ct), .shared_secret(ss), .ready()
    );

    // 状态机
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) state <= IDLE;
        else case (state)
            IDLE:   if (start) begin m <= $random; state <= ENC; end  // 随机生成消息 m
            ENC:    if (u_kem.ready) state <= OUTPUT;               // KEM 封装完成
            OUTPUT: state <= IDLE;                                 // 返回空闲
        endcase
    end
    // 输出阶段
    always @(posedge clk) begin
        if (state==OUTPUT) begin
            ciphertext    <= u_kem.ciphertext;     // 接收密文
            shared_secret <= u_kem.shared_secret;  // 接收共享密钥
            done <= 1'b1;
        end else done <= 1'b0;
    end
endmodule


// -----------------------------------------------------------------------------
// kyber_decaps.v：Kyber 解封模块
// - 根据私钥与密文恢复共享密钥
// -----------------------------------------------------------------------------
module kyber_decaps(
    input  wire         clk, rst_n, start,
    input  wire [255:0] privkey,         // 输入私钥
    input  wire [255:0] ciphertext,     // 输入密文
    output reg  [127:0] shared_secret,  // 输出共享密钥
    output reg          done            // 完成标志
);
    reg [1:0] state;
    localparam IDLE=0, DEC=1, OUT=2;
    wire [127:0] ss;
    // 实例化 KEM 解封核心
    kyber_kem_core u_kem_dec(
        .clk(clk), .rst_n(rst_n), .start(state==DEC),
        .privkey(privkey), .ciphertext(ciphertext),
        .shared_secret(ss), .ready()
    );
    // 状态机
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) state<=IDLE;
        else case (state)
            IDLE: if(start) state<=DEC;                   // 开始解封
            DEC:  if(u_kem_dec.ready) state<=OUT;         // 解封完成
            OUT:  state<=IDLE;                           // 返回空闲
        endcase
    end
    // 输出阶段
    always @(posedge clk) begin
        if(state==OUT) begin shared_secret<=ss; done<=1; end
        else done<=0;
    end
endmodule


// -----------------------------------------------------------------------------
// cka_protocol.v：Burmester-Desmedt 群组密钥协议
// -----------------------------------------------------------------------------
module cka_protocol(
    input  wire        clk, rst_n, start,
    input  wire [127:0] my_value,      // 本地值
    input  wire [127:0] neighbor_val,  // 邻居值（环网中的下一节点）
    output reg  [127:0] group_key,     // 输出群组密钥
    output reg         done           // 完成标志
);
    // 状态定义
    reg [1:0] state;
    localparam IDLE=0, ROUND1=1, ROUND2=2, OUT=3;
    reg [127:0] A, B;
    // 状态机
    always @(posedge clk or negedge rst_n) begin
        if(!rst_n) state<=IDLE;
        else case(state)
            IDLE:   if(start) state<=ROUND1;     // 启动协议
            ROUND1: state<=ROUND2;               // 第一轮
            ROUND2: state<=OUT;                  // 第二轮
            OUT:    state<=IDLE;                 // 完成后返回
        endcase
    end
    // 计算流程
    always @(posedge clk) begin
        case(state)
            ROUND1: begin
                A <= my_value * neighbor_val;   // 环乘运算
            end
            ROUND2: begin
                B <= A * neighbor_val;
            end
            OUT: begin
                group_key <= B ^ my_value;      // 异或生成最终群组密钥
                done <= 1'b1;
            end
            default: done<=0;
        endcase
    end
endmodule


// -----------------------------------------------------------------------------
// voting_controller.v：投票控制器（加解密与计票）
// -----------------------------------------------------------------------------
module voting_controller(
    input  wire         clk, rst_n, start,
    input  wire [127:0] shared_key,    // 共享密钥
    input  wire [7:0]   vote_in,       // 明文投票值[0..255]
    output reg  [15:0]  cipher_vote,   // 加密后投票值
    output reg  [15:0]  tally_out,     // 累计票数输出
    output reg          done           // 完成标志
);
    // 简单 XOR 加解密示例
    reg [15:0] enc;
    reg [15:0] tally;
    always @(posedge clk or negedge rst_n) begin
        if(!rst_n) begin tally<=0; done<=0; end
        else if(start) begin
            enc <= vote_in ^ shared_key[7:0];        // 使用密钥低 8 位进行异或
            tally <= tally + (enc[0]?1:0);           // 对加密后最低位计票
            cipher_vote <= enc;                      // 输出加密投票
            tally_out <= tally;                      // 输出当前累计
            done <= 1'b1;                            // 完成
        end else done<=0;
    end
endmodule


// -----------------------------------------------------------------------------
// noise_sampler.v：中心二项分布噪声采样器
// -----------------------------------------------------------------------------
module noise_sampler(
    input  wire        clk, rst_n, start,
    input  wire [127:0] seed,            // 随机种子
    input  wire [7:0]   index,           // 多项式系数索引
    output reg  [12:0]  noise,           // 输出噪声值
    output reg         ready            // 完成标志
);
    // LFSR 随机位产生，然后计数
    reg [31:0] lfsr;
    integer i;
    always @(posedge clk or negedge rst_n) begin
        if(!rst_n) begin lfsr<=seed[31:0]; ready<=0; end
        else if(start) begin
            noise<=0;
            for(i=0;i<12;i=i+1) begin
                lfsr <= {lfsr[30:0], lfsr[31]^lfsr[21]};
                noise <= noise + lfsr[0];            // 统计 12 个随机位的 1 的数量
            end
            ready<=1;                              // 完成
        end else ready<=0;
    end
endmodule


// -----------------------------------------------------------------------------
// sha3_core.v：SHA3-256 (Keccak) 摘要核心（占位）
// -----------------------------------------------------------------------------
module sha3_core(
    input  wire        clk, rst_n, start,
    input  wire [1599:0] msg_in,           // 输入消息
    output reg  [1599:0] digest,           // 输出摘要
    output reg         ready              // 完成标志
);
    // 占位：请替换为 Keccak-f[1600] 完整实现
    always @(posedge clk or negedge rst_n) begin
        if(!rst_n) begin ready<=0; digest<=0; end
        else if(start) begin
            digest <= msg_in ^ 160'hDEADBEEF;  // 示例混合操作
            ready  <= 1;
        end else ready<=0;
    end
endmodule

```
