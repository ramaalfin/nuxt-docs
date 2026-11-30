<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <button class="ds-btn ds-btn--primary" @click="open = true">Buka dialog</button>

    <Teleport to="body">
      <div v-if="open" class="ds-dialog-overlay" @click.self="open = false">
        <div class="ds-dialog" role="dialog" aria-modal="true" aria-labelledby="demo-dialog-title">
          <h3 class="ds-dialog__title" id="demo-dialog-title">Hapus produk?</h3>
          <p class="ds-dialog__text">
            "Meja Bar Jati" akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.
          </p>
          <div class="ds-dialog__actions">
            <button class="ds-btn ds-btn--ghost" @click="open = false">Batal</button>
            <button class="ds-btn ds-btn--danger" @click="open = false">Hapus</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const open = ref(false)

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
watch(open, (v) => {
  if (v) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>
