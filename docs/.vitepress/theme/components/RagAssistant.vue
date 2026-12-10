<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'
import { data as ragData, type RagChunk } from '../rag.data'

const chunks = ragData.chunks
const latestArticle = ragData.latestArticle

const WORKER_URL = 'https://aurora-rag-proxy.catdogbird3.workers.dev'

const { page } = useData()
const router = useRouter()

const isOpen = ref(false)
const useAi = ref(true)
const input = ref('')
const isLoading = ref(false)
const scrollEl = ref<HTMLElement | null>(null)

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  citations?: RagChunk[]
  badge?: string
}

const messages = ref<ChatMessage[]>([])

const SYNONYM_MAP: Record<string, string[]> = {
  藍牙: ['ble', 'bluetooth', 'advertising', 'ant+'],
  ble: ['藍牙', 'advertising', 'pdu', 'dfu'],
  佇列: ['queue', 'k_work_queue', 'ring', 'buffer'],
  互斥鎖: ['mutex', 'semaphore', 'race', '同步'],
  同步: ['mutex', 'semaphore', 'thread', 'synchronization'],
  聽聲辨位: ['seld', 'doa', 'salsa', 'dcase', '音訊'],
  seld: ['聽聲辨位', 'doa', 'salsa', '聲學'],
  體感: ['handgesturegame', 'hailo', '手勢', 'npu'],
  燒錄: ['dfu', 'bootloader', 'nrfjprog', 'flash', 'isp', 'iap'],
  中斷: ['isr', 'freertos', 'queue'],
  強化學習: ['a3c', 'highway', 'roundabout', 'actor'],
  翻譯: ['line', 'translator', 'webhook'],
}

function tokenizeQuery(q: string): string[] {
  const lower = q.toLowerCase().trim()
  const rawTokens = lower
    .split(/[\s,，。？！?!、/|:：;；()（）「」\[\]]+/)
    .filter((t) => t.length >= 2)

  // Add CJK 2-grams so Chinese phrases without spaces match cleanly
  const cjkRuns = lower.match(/[\u4e00-\u9fff]{2,}/g) || []
  const cjkBigrams: string[] = []
  for (const run of cjkRuns) {
    for (let i = 0; i < run.length - 1; i++) {
      cjkBigrams.push(run.slice(i, i + 2))
    }
  }

  const expanded = new Set<string>([...rawTokens, ...cjkBigrams])
  for (const t of [...expanded]) {
    if (SYNONYM_MAP[t]) {
      for (const s of SYNONYM_MAP[t]) expanded.add(s)
    }
  }
  return [...expanded]
}

function searchChunks(query: string, topK = 5, excludePath?: string): RagChunk[] {
  const tokens = tokenizeQuery(query)
  if (!tokens.length) return []

  const scored = chunks
    .filter((c) => !excludePath || !c.url.startsWith(excludePath))
    .map((c) => {
      const tLow = c.title.toLowerCase()
      const sLow = c.section.toLowerCase()
      const dLow = c.domain.toLowerCase()
      const bLow = c.snippet.toLowerCase()
      let score = 0
      for (const tok of tokens) {
        if (tLow.includes(tok)) score += 6
        if (sLow.includes(tok)) score += 4
        if (dLow.includes(tok)) score += 3
        if (bLow.includes(tok)) score += 1.5
      }
      return { c, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)

  // Deduplicate by page title so results span diverse notes
  const picked: RagChunk[] = []
  const seenUrl = new Set<string>()
  for (const item of scored) {
    const base = item.c.url.split('#')[0]
    if (seenUrl.has(base)) continue
    seenUrl.add(base)
    picked.push(item.c)
    if (picked.length >= topK) break
  }
  return picked
}

const currentPathClean = computed(() => {
  const rel = page.value?.relativePath || ''
  if (!rel || rel === 'index.md') return '/'
  if (rel.endsWith('/index.md')) return '/' + rel.slice(0, -'index.md'.length)
  return '/' + rel.replace(/\.md$/, '')
})

const relatedNotes = computed<RagChunk[]>(() => {
  const title = page.value?.title || 'AI 實戰講義 韌體 BLE Edge AI'
  return searchChunks(title, 3, currentPathClean.value)
})

const quickPrompts = [
  '目前最新文章與發布日期？',
  'BLE 封包與 DFU 學習路線？',
  'FreeRTOS 與 Zephyr 筆記差異？',
  'HandGestureGame 如何壓低延遲？',
]

function pushLatestArticleReply() {
  if (!latestArticle) return
  messages.value.push({
    id: `a-${Date.now()}`,
    role: 'assistant',
    text: `目前最新文章為 **${latestArticle.title}**，最新發布日期為 \`${latestArticle.date}\`，點擊下方卡片即可閱讀：`,
    citations: [
      {
        id: 'latest-article',
        domain: latestArticle.domain,
        tone: latestArticle.tone,
        title: latestArticle.title,
        section: `最新發布日期：${latestArticle.date}`,
        url: latestArticle.url,
        snippet: '',
      },
    ],
    badge: '最新文章資訊',
  })
  scrollToBottom()
}

function scrollToBottom() {
  nextTick(() => {
    if (scrollEl.value) {
      scrollEl.value.scrollTop = scrollEl.value.scrollHeight
    }
  })
}

function formatMessageHtml(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>')
}

function openChunk(url: string) {
  router.go(withBase(url))
  if (typeof window !== 'undefined' && window.innerWidth < 640) {
    isOpen.value = false
  }
}

async function askQuestion(preset?: string) {
  const q = (preset ?? input.value).trim()
  if (!q || isLoading.value) return
  if (!preset) input.value = ''

  messages.value.push({
    id: `u-${Date.now()}`,
    role: 'user',
    text: q,
  })
  scrollToBottom()

  const isLatestQuery = /最新(文章|發布|更新|一篇|筆記|日期)/.test(q)
  if (isLatestQuery && latestArticle && !useAi.value) {
    pushLatestArticleReply()
    return
  }

  const hits = searchChunks(q, 5)
  if (!hits.length) {
    if (isLatestQuery && latestArticle) {
      pushLatestArticleReply()
      return
    }
    messages.value.push({
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: '目前在知識庫中沒有找到完全相符的筆記段落，可以試著換成英文關鍵字（例如 `BLE`、`FreeRTOS`、`NPU`、`MQTT`、`A3C`）再搜尋看看！',
      badge: '本地檢索',
    })
    scrollToBottom()
    return
  }

  if (!useAi.value) {
    messages.value.push({
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: `已從全站 ${chunks.length} 個知識區塊中為你找出最相關的 ${hits.length} 篇筆記，點擊下方卡片即可跳轉閱讀：`,
      citations: hits,
      badge: '極速本地 RAG',
    })
    scrollToBottom()
    return
  }

  isLoading.value = true
  try {
    const contextText = hits
      .map(
        (h, i) =>
          `[${i + 1}] 領域：${h.domain}｜標題：${h.title}（章節：${h.section}）\n摘要：${h.snippet}`
      )
      .join('\n\n')

    const latestContext = latestArticle
      ? `\n\n【站內最新文章資訊】\n目前最新文章為「${latestArticle.title}」（領域：${latestArticle.domain}），最新發布日期為 ${latestArticle.date}。`
      : ''

    const prompt = `你是 Aurora Engineering Lab 的技術知識雲小助手（使用繁體中文，語氣親切精簡）。
請嚴格根據以下檢索到的站內筆記片段回答使用者問題，不要捏造未出現的數據或連結；最後可建議使用者閱讀對應編號的來源筆記。${latestContext}

【使用者問題】
${q}

【站內檢索筆記片段】
${contextText}`

    const payload = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.35, maxOutputTokens: 900 },
    })

    let resp: Response | null = null
    let lastStatus = 0
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 20000)
      try {
        resp = await fetch(WORKER_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          signal: controller.signal,
        })
      } finally {
        clearTimeout(timer)
      }
      lastStatus = resp.status
      if (resp.ok || (resp.status !== 503 && resp.status !== 429)) {
        break
      }
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 900))
      }
    }

    if (!resp || !resp.ok) {
      throw new Error(`HTTP ${lastStatus || 0}`)
    }

    const data = await resp.json()
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') || ''

    if (!reply.trim()) {
      throw new Error('Empty model response')
    }

    messages.value.push({
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: reply.trim(),
      citations: hits,
      badge: 'Groq RAG',
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    const isBusy = msg.includes('503') || msg.includes('429')
    // Graceful fallback when Gemini upstream is busy (503/429) or running on localhost (CORS)
    messages.value.push({
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: isBusy
        ? `目前 Groq 模型處於尖峰忙碌中（${msg}），已自動切換為 **本地知識檢索結果**，點擊下方來源卡片即可直接查看：`
        : `目前 AI 生成代理暫時未回應（例如本機預覽網域受 CORS 保護或網路逾時），已自動切換為 **本地知識檢索結果**，點擊下方來源卡片即可直接查看：`,
      citations: hits,
      badge: '本地檢索備援',
    })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}
</script>

<template>
  <div class="aurora-rag-root">
    <!-- Floating Trigger Bubble (Bottom-Right) -->
    <button
      type="button"
      class="aurora-rag-fab"
      :class="{ open: isOpen }"
      :title="isOpen ? '收合知識雲小助手' : '開啟 Aurora 知識雲 AI 檢索'"
      @click="isOpen = !isOpen"
    >
      <span class="rag-fab-icon">{{ isOpen ? '✕' : '✨' }}</span>
      <span class="rag-fab-label">{{ isOpen ? '收合視窗' : '知識雲 RAG' }}</span>
    </button>

    <!-- Floating RAG Chat & Retrieval Panel -->
    <Transition name="rag-pop">
      <div v-if="isOpen" class="aurora-rag-panel" role="dialog" aria-label="Aurora 知識雲 AI 檢索視窗">
        <div class="rag-head">
          <div class="rag-head-left">
            <span class="rag-bird-badge">🐣</span>
            <div>
              <div class="rag-title">Aurora 知識雲 RAG</div>
              <div class="rag-sub">已索引 {{ chunks.length }} 個技術知識塊</div>
            </div>
          </div>
          <button
            type="button"
            class="rag-mode-btn"
            :class="{ active: useAi }"
            @click="useAi = !useAi"
            title="切換：Groq AI 總結 vs 純本地極速檢索"
          >
            {{ useAi ? '🤖 AI 總結' : '⚡ 純檢索' }}
          </button>
        </div>

        <button
          v-if="latestArticle"
          type="button"
          class="rag-latest-bar"
          :title="`點擊閱讀最新文章：${latestArticle.title}`"
          @click="openChunk(latestArticle.url)"
        >
          <div class="rag-latest-row">
            <span class="rag-latest-pill">NEW</span>
            <span class="rag-latest-text">
              目前最新文章為 <strong>{{ latestArticle.title }}</strong>
            </span>
          </div>
          <div class="rag-latest-meta">
            <span>最新發布日期：{{ latestArticle.date }}</span>
            <span class="rag-latest-go">立即閱讀 →</span>
          </div>
        </button>

        <div ref="scrollEl" class="rag-body">
          <!-- Welcome / Context-Aware Related Notes -->
          <div v-if="!messages.length" class="rag-welcome">
            <p class="rag-welcome-txt">
              零碎筆記交給我整理！輸入問題即可跨領域檢索 <strong>AI 實戰講義、韌體 BLE、SELD、自動化案例與週報</strong>。
            </p>

            <div v-if="relatedNotes.length" class="rag-rel-box">
              <div class="rag-sec-label">🔗 本頁延伸相關筆記</div>
              <button
                v-for="rel in relatedNotes"
                :key="rel.id"
                type="button"
                class="rag-cite-card"
                @click="openChunk(rel.url)"
              >
                <div class="rag-cite-top">
                  <span class="rag-cite-domain" :data-tone="rel.tone">{{ rel.domain }}</span>
                  <span class="rag-cite-go">前往 →</span>
                </div>
                <div class="rag-cite-title">{{ rel.title }}</div>
                <div class="rag-cite-sec">{{ rel.section }}</div>
              </button>
            </div>

            <div class="rag-quick-box">
              <div class="rag-sec-label">💡 試著問我</div>
              <div class="rag-quick-list">
                <button
                  v-for="qp in quickPrompts"
                  :key="qp"
                  type="button"
                  class="rag-quick-pill"
                  @click="askQuestion(qp)"
                >
                  {{ qp }}
                </button>
              </div>
            </div>
          </div>

          <!-- Conversation Stream -->
          <div v-else class="rag-msgs">
            <div v-for="m in messages" :key="m.id" class="rag-msg" :class="m.role">
              <div v-if="m.badge" class="rag-msg-badge">{{ m.badge }}</div>
              <div class="rag-msg-text" v-html="formatMessageHtml(m.text)" />
              <div v-if="m.citations?.length" class="rag-cite-list">
                <button
                  v-for="c in m.citations"
                  :key="c.id"
                  type="button"
                  class="rag-cite-card"
                  @click="openChunk(c.url)"
                >
                  <div class="rag-cite-top">
                    <span class="rag-cite-domain" :data-tone="c.tone">{{ c.domain }}</span>
                    <span class="rag-cite-go">開啟段落 →</span>
                  </div>
                  <div class="rag-cite-title">{{ c.title }}</div>
                  <div class="rag-cite-sec">{{ c.section }}</div>
                </button>
              </div>
            </div>

            <div v-if="isLoading" class="rag-msg assistant">
              <div class="rag-msg-badge">Groq RAG</div>
              <div class="rag-loading">正在檢索知識塊並統整重點… ✨</div>
            </div>
          </div>
        </div>

        <form class="rag-foot" @submit.prevent="askQuestion()">
          <input
            v-model="input"
            type="text"
            class="rag-input"
            placeholder="問任何筆記或關鍵字 (如 BLE DFU / NPU)..."
            :disabled="isLoading"
          />
          <button type="submit" class="rag-send" :disabled="isLoading || !input.trim()">
            送出
          </button>
        </form>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.aurora-rag-root {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 65;
}

.aurora-rag-fab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1.5px solid var(--aurora-card-border);
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.92), rgba(20, 184, 166, 0.92));
  color: #ffffff;
  font-weight: 800;
  font-size: 13.5px;
  cursor: pointer;
  box-shadow: 0 12px 28px -8px rgba(13, 148, 136, 0.55);
  backdrop-filter: blur(10px);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.aurora-rag-fab:hover {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 16px 32px -8px rgba(13, 148, 136, 0.7);
}

.aurora-rag-fab.open {
  background: var(--aurora-card-bg);
  color: var(--vp-c-text-1);
}

.aurora-rag-panel {
  position: fixed;
  right: 22px;
  bottom: 74px;
  width: min(396px, calc(100vw - 28px));
  height: min(540px, calc(100vh - 110px));
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  border: 1.5px solid var(--aurora-card-border);
  background: rgba(246, 252, 251, 0.92);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: 0 24px 56px -14px rgba(10, 30, 38, 0.45);
  overflow: hidden;
}

.dark .aurora-rag-panel {
  background: rgba(12, 26, 34, 0.90);
}

.rag-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 15px;
  border-bottom: 1px solid var(--aurora-card-border);
  background: rgba(20, 184, 166, 0.08);
}

.rag-head-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rag-bird-badge {
  width: 34px;
  height: 34px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 18px;
  background: var(--vp-c-brand-soft);
  border: 1px solid var(--aurora-card-border);
}

.rag-title {
  font-size: 14.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  line-height: 1.25;
}

.rag-sub {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.rag-mode-btn {
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  border: 1px solid var(--aurora-card-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.rag-mode-btn.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
}

.rag-latest-bar {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  text-align: left;
  padding: 9px 14px;
  border: none;
  border-bottom: 1px solid var(--aurora-card-border);
  background: rgba(14, 165, 233, 0.08);
  cursor: pointer;
  transition: background 0.16s ease;
}

.rag-latest-bar:hover {
  background: rgba(14, 165, 233, 0.14);
}

.rag-latest-row {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.rag-latest-pill {
  flex-shrink: 0;
  margin-top: 1px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.04em;
  background: linear-gradient(135deg, #0ea5e9, #14b8a6);
  color: #ffffff;
}

.rag-latest-text strong {
  color: var(--vp-c-text-1);
  font-weight: 800;
}

.rag-latest-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--vp-c-text-2);
}

.rag-latest-go {
  font-family: var(--vp-font-family-base);
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.rag-body {
  flex: 1;
  overflow-y: auto;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rag-welcome-txt {
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.rag-sec-label {
  font-size: 12px;
  font-weight: 800;
  color: var(--vp-c-brand-1);
  margin-bottom: 7px;
}

.rag-rel-box {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 12px;
}

.rag-quick-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.rag-quick-pill {
  padding: 6px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  border: 1px solid var(--aurora-card-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
  text-align: left;
  transition: all 0.16s ease;
}

.rag-quick-pill:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.rag-msgs {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rag-msg {
  max-width: 92%;
  padding: 10px 13px;
  border-radius: 15px;
  font-size: 13px;
  line-height: 1.6;
}

.rag-msg.user {
  align-self: flex-end;
  background: linear-gradient(135deg, #0ea5e9, #14b8a6);
  color: #ffffff;
  font-weight: 600;
  border-bottom-right-radius: 4px;
}

.rag-msg.assistant {
  align-self: flex-start;
  width: 100%;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--aurora-card-border);
  color: var(--vp-c-text-1);
  border-bottom-left-radius: 4px;
}

.rag-msg-badge {
  display: inline-block;
  margin-bottom: 5px;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.rag-msg-text {
  white-space: normal;
  word-break: break-word;
}

.rag-msg-text :deep(code) {
  padding: 1px 5px;
  border-radius: 5px;
  font-size: 11.5px;
  background: rgba(148, 163, 184, 0.16);
  font-family: var(--vp-font-family-mono);
}

.rag-cite-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 9px;
}

.rag-cite-card {
  display: block;
  width: 100%;
  text-align: left;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
  cursor: pointer;
  transition: border-color 0.16s ease, transform 0.16s ease;
}

.rag-cite-card:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}

.rag-cite-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3px;
}

.rag-cite-domain {
  font-size: 10.5px;
  font-weight: 800;
  color: var(--vp-c-brand-1);
}

.rag-cite-go {
  font-size: 11px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.rag-cite-title {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.rag-cite-sec {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.rag-loading {
  font-size: 12.5px;
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.rag-foot {
  display: flex;
  gap: 8px;
  padding: 11px 12px;
  border-top: 1px solid var(--aurora-card-border);
  background: rgba(20, 184, 166, 0.05);
}

.rag-input {
  flex: 1;
  min-width: 0;
  padding: 8px 12px;
  border-radius: 12px;
  border: 1.5px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
  color: var(--vp-c-text-1);
  font-size: 13px;
  outline: none;
}

.rag-input:focus {
  border-color: var(--vp-c-brand-1);
}

.rag-send {
  padding: 0 14px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #0ea5e9, #14b8a6);
  color: #ffffff;
  font-weight: 800;
  font-size: 13px;
  cursor: pointer;
}

.rag-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.rag-pop-enter-active,
.rag-pop-leave-active {
  transition: opacity 0.2s ease, transform 0.22s ease;
}

.rag-pop-enter-from,
.rag-pop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.96);
}
</style>

