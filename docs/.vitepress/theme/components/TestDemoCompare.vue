<script setup lang="ts">
import { ref } from 'vue'

const mode = ref<'before' | 'after'>('before')
</script>

<template>
  <div class="aurora-demo-box">
    <div class="aurora-demo-bar">
      <div class="aurora-demo-title">模擬測試終端機：Wi-Fi Driver 狀態機測試</div>
      <div class="aurora-demo-tabs">
        <button
          type="button"
          class="aurora-tab"
          :class="{ active: mode === 'before' }"
          @click="mode = 'before'"
        >
          BEFORE FIX（修正前）
        </button>
        <button
          type="button"
          class="aurora-tab"
          :class="{ active: mode === 'after' }"
          @click="mode = 'after'"
        >
          AFTER FIX（修正後）
        </button>
      </div>
    </div>

    <pre v-if="mode === 'before'" class="aurora-terminal"><code>$ ./build/test_wifi
=== BEFORE FIX ===
<span class="pass">[PASS]</span> WiFi initialization
<span class="pass">[PASS]</span> Normal connection
<span class="fail">[FAIL]</span> Reconnect after disconnect
  -> Expected state: WIFI_IDLE or WIFI_CONNECTING, got: WIFI_CONNECTED

2 passed, 1 failed (exit code: 1)</code></pre>

    <pre v-else class="aurora-terminal"><code>$ ./build/test_wifi
=== AFTER FIX ===
<span class="pass">[PASS]</span> WiFi initialization
<span class="pass">[PASS]</span> Normal connection
<span class="pass">[PASS]</span> Reconnect after disconnect

3 passed, 0 failed (exit code: 0)</code></pre>
  </div>
</template>

<style scoped>
.aurora-demo-box {
  margin: 18px 0;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--aurora-card-border);
  background: #0b1120;
  color: #e2e8f0;
}

.aurora-demo-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 16px;
  background: #111827;
  border-bottom: 1px solid #1f2937;
}

.aurora-demo-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #f8fafc;
}

.aurora-demo-tabs {
  display: flex;
  gap: 8px;
}

.aurora-tab {
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid #334155;
  background: transparent;
  color: #94a3b8;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.aurora-tab.active {
  border-color: #38bdf8;
  background: rgba(56, 189, 248, 0.16);
  color: #38bdf8;
}

.aurora-terminal {
  margin: 0;
  padding: 16px 18px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.88rem;
  line-height: 1.65;
  overflow-x: auto;
  background: transparent;
}

.pass {
  color: #34d399;
  font-weight: 700;
}

.fail {
  color: #fb7185;
  font-weight: 700;
}
</style>

