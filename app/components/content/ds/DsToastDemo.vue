<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="flex flex-wrap gap-2">
      <button class="ds-btn ds-btn--secondary" @click="push('success')">Toast sukses</button>
      <button class="ds-btn ds-btn--secondary" @click="push('error')">Toast error</button>
      <button class="ds-btn ds-btn--secondary" @click="push('warning')">Toast warning</button>
    </div>

    <Teleport to="body">
      <div class="ds-toast-stack" aria-live="polite">
        <div v-for="t in toasts" :key="t.id" class="ds-toast" :class="`ds-toast--${t.type}`">
          <span>{{ t.message }}</span>
          <button class="ds-toast__close" aria-label="Tutup notifikasi" @click="remove(t.id)">×</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
interface Toast { id: number; type: 'success' | 'error' | 'warning'; message: string }
const toasts = ref<Toast[]>([])
let seq = 0

const messages: Record<Toast['type'], string> = {
  success: 'Produk berhasil disimpan.',
  error: 'Gagal menyimpan. Periksa koneksi Anda.',
  warning: 'Stok hampir habis.',
}

function push(type: Toast['type']) {
  const id = ++seq
  toasts.value.push({ id, type, message: messages[type] })
  setTimeout(() => remove(id), 4000)
}
function remove(id: number) {
  toasts.value = toasts.value.filter(t => t.id !== id)
}
</script>
