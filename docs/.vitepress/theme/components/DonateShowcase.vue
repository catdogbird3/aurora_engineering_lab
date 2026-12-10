<script setup lang="ts">
import { ref } from 'vue'

interface DonateTier {
  id: string
  badge: string
  icon: string
  title: string
  priceNtd: number
  desc: string
  perks: string[]
  featured?: boolean
  // 綠界審核通過後，將對應的 ECPay 個人收款連結貼入此處即可啟用跳轉
  ecpayUrl: string
}

const tiers: DonateTier[] = [
  {
    id: 'coffee',
    badge: '小額支持',
    icon: '☕',
    title: '請作者喝一杯飲品',
    priceNtd: 30,
    desc: '感謝每一份鼓勵，支持站長持續整理免費開源的韌體、BLE 與 Edge AI 實戰筆記。',
    perks: [
      '數位內容贊助（無實體商品寄送）',
      '支持每週 Edge AI 論文與技術日報更新',
      '新台幣計價 · 綠界 ECPay 安全結帳',
    ],
    ecpayUrl: 'https://p.ecpay.com.tw/DF8BA02',
  },
  {
    id: 'cloud',
    badge: '最受歡迎',
    icon: '⚡',
    title: '贊助知識雲與開發實驗',
    priceNtd: 60,
    desc: '協助分攤開發板實驗環境、圖床與自動化腳本維護，讓技術手冊保持零門檻公開。',
    perks: [
      '數位內容贊助（無實體商品寄送）',
      '支持更多開發板（PSOC™ Edge / Nuvoton / OpenMV）實測筆記',
      '新台幣計價 · 信用卡 / ATM / 超商代碼',
    ],
    featured: true,
    ecpayUrl: 'https://p.ecpay.com.tw/DB4503C',
  },
  {
    id: 'deep',
    badge: '深度支持',
    icon: '🚀',
    title: '深度專題與開源專案贊助',
    priceNtd: 100,
    desc: '支持完整端到端專題撰寫（含可編譯範例程式、SVG 架構圖與完整除錯流程）。',
    perks: [
      '數位內容贊助（無實體商品寄送）',
      '優先許願想看的技術主題或除錯實戰案例',
      '新台幣計價 · 綠界 ECPay 安全結帳',
    ],
    ecpayUrl: 'https://p.ecpay.com.tw/14B584B',
  },
]

const pendingNotice = ref('')

function handleSponsorClick(tier: DonateTier) {
  if (tier.ecpayUrl) {
    window.open(tier.ecpayUrl, '_blank', 'noopener,noreferrer')
    pendingNotice.value = ''
    return
  }
  pendingNotice.value = `「${tier.title}（NT$${tier.priceNtd}）」綠界 ECPay 金流連結審核開通中，核准後即會開放線上結帳！`
}
</script>

<template>
  <section class="aurora-donate-wrap">
    <div class="aurora-donate-grid">
      <article
        v-for="tier in tiers"
        :key="tier.id"
        class="aurora-donate-card"
        :class="{ featured: tier.featured }"
      >
        <div class="donate-card-top">
          <span class="donate-icon">{{ tier.icon }}</span>
          <span class="donate-badge">{{ tier.badge }}</span>
        </div>

        <h3 class="donate-title">{{ tier.title }}</h3>

        <div class="donate-price-row">
          <span class="donate-currency">NT$</span>
          <span class="donate-price">{{ tier.priceNtd }}</span>
          <span class="donate-unit">/ 單次贊助</span>
        </div>

        <p class="donate-desc">{{ tier.desc }}</p>

        <ul class="donate-perks">
          <li v-for="perk in tier.perks" :key="perk">✓ {{ perk }}</li>
        </ul>

        <button
          type="button"
          class="donate-btn"
          :class="{ active: Boolean(tier.ecpayUrl) }"
          @click="handleSponsorClick(tier)"
        >
          {{ tier.ecpayUrl ? `前往綠界贊助 NT$${tier.priceNtd} →` : `綠界收款 NT$${tier.priceNtd}（審核開通中）` }}
        </button>
      </article>
    </div>

    <p v-if="pendingNotice" class="donate-notice" role="status">
      {{ pendingNotice }}
    </p>
  </section>
</template>

<style scoped>
.aurora-donate-wrap {
  margin: 24px 0 28px;
}

.aurora-donate-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 18px;
}

.aurora-donate-card {
  display: flex;
  flex-direction: column;
  padding: 22px 20px;
  border-radius: 16px;
  border: 1px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.aurora-donate-card:hover {
  transform: translateY(-3px);
  border-color: var(--vp-c-brand-1);
}

.aurora-donate-card.featured {
  border-color: rgba(20, 184, 166, 0.55);
  box-shadow: 0 10px 28px rgba(14, 165, 233, 0.12);
}

.donate-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.donate-icon {
  font-size: 26px;
  line-height: 1;
}

.donate-badge {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.donate-title {
  margin: 0 0 10px;
  font-size: 17px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  border-top: none;
  padding-top: 0;
}

.donate-price-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 12px;
}

.donate-currency {
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.donate-price {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.donate-unit {
  font-size: 12px;
  color: var(--aurora-text-muted);
}

.donate-desc {
  margin: 0 0 14px;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.donate-perks {
  margin: 0 0 18px;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
  color: var(--aurora-text-muted);
  flex: 1;
}

.donate-btn {
  width: 100%;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.donate-btn.active,
.donate-btn:hover {
  background: linear-gradient(135deg, #0ea5e9, #14b8a6);
  color: #ffffff;
  border-color: transparent;
}

.donate-notice {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(20, 184, 166, 0.35);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 13.5px;
}
</style>

