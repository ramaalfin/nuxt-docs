<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="space-y-6">
      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">STATS — 4 KOLOM</p>
        <div class="ds-stats__grid">
          <div v-for="s in stats" :key="s.label" class="ds-stat">
            <div class="ds-stat__value">{{ s.value }}</div>
            <div class="ds-stat__label">{{ s.label }}</div>
          </div>
        </div>
      </div>

      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">STATS — 3 KOLOM</p>
        <div class="ds-stats__grid" style="grid-template-columns: repeat(3, 1fr); max-width: 36rem;">
          <div v-for="s in stats.slice(0, 3)" :key="s.label" class="ds-stat">
            <div class="ds-stat__value">{{ s.value }}</div>
            <div class="ds-stat__label">{{ s.label }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const stats = [
  { value: '500+', label: 'Produk terkirim' },
  { value: '120', label: 'Klien puas' },
  { value: '15 thn', label: 'Pengalaman' },
  { value: '4.9/5', label: 'Rating klien' },
]
</script>
