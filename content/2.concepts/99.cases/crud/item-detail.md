---
title: "CRUD — Modal Detail Data"
type: concept
created: 2026-11-08
updated: 2026-11-08
tags: [vue, crud, modal, detail, view, options-api, composition-api]
related:
  - "index.md"
  - "item-index.md"
  - "../options-api-vs-composition.md"
  - "../composition-api.md"
  - "../reactivity-fundamentals.md"
  - "../component-events.md"
  - "../props.md"
  - "../teleport-dynamic-components.md"
status: active
priority: high
---



# CRUD — Modal Detail Data

Modal untuk melihat detail satu item secara read-only. Tidak ada form edit di sini.

## 1. Options API

```vue
<!-- src/components/items/ItemDetailModal.vue — Options API -->
<script>
import { itemApi } from '@/api/items'

export default {
  props: {
    show: { type: Boolean, default: false },
    modelValue: { type: Boolean, default: false },
    itemId: { type: [Number, String], default: null }
  },
  emits: ['update:show', 'closed'],
  data() {
    return {
      item: null,
      loading: false
    }
  },
  watch: {
    show(val) { if (val) this.loadItem() },
    itemId(newId) { if (newId && this.show) this.loadItem() }
  },
  methods: {
    async loadItem() {
      this.loading = true
      try {
        this.item = await itemApi.get(this.itemId)
      } catch (e) {
        alert('Gagal memuat detail: ' + e.message)
      } finally {
        this.loading = false
      }
    },
    close() {
      this.$emit('update:show', false)
      this.$emit('closed')
    }
  }
}
</script>

**Penjelasan Options API — `ItemDetailModal.vue`:**

- `props: itemId` — Menerima ID item yang akan dilihat dari komponen induk.
- `watch: show` — Saat modal dibuka, panggil `loadItem()` untuk mengambil data terbaru dari server.
- `watch: itemId` — Saat `itemId` berubah, panggil ulang `loadItem()` asalkan modal masih terbuka.
- `loadItem()` — Memanggil API `get(itemId)`, menyimpan hasil ke `this.item` untuk ditampilkan di template.
- Tidak ada form input dan tidak ada method `save()` karena ini hanya untuk melihat (read-only).
- `close()` — Menutup modal dengan emit `update:show(false)` dan `closed`.

<template>
  <teleport to="body">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded w-full max-w-md shadow-lg">
        <h2 class="text-lg font-bold mb-4">Detail Data</h2>
        <div v-if="loading" class="text-center">Memuat...</div>
        <div v-else-if="item" class="space-y-2">
          <p><strong>ID:</strong> {{ item.id }}</p>
          <p><strong>Nama:</strong> {{ item.name }}</p>
        </div>
        <div class="mt-6 flex justify-end">
          <button @click="close" class="px-4 py-2 bg-blue-600 text-white rounded">Tutup</button>
        </div>
      </div>
    </div>
  </teleport>
</template>

**Penjelasan template `ItemDetailModal.vue`:**

- `v-if="loading"` — Tampilkan teks "Memuat..." saat data masih diambil dari server.
- `v-else-if="item"` — Tampilkan detail item hanya setelah data berhasil dimuat.
- `<p><strong>ID:</strong> {{ item.id }}</p>` dan `<p><strong>Nama:</strong> {{ item.name }}</p>` — Menampilkan properti item secara read-only.
- Tombol Tutup — Memanggil `close()` untuk menutup modal.
```

## 2. Composition API (`<script setup>`)

```vue
<!-- src/components/items/ItemDetailModal.vue — Composition API -->
<script setup>
import { ref, watch } from 'vue'
import { itemApi } from '@/api/items'

const props = defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: Boolean, default: false },
  itemId: { type: [Number, String], default: null }
})
const emit = defineEmits(['update:show', 'closed'])

const item = ref(null)
const loading = ref(false)

async function loadItem() {
  loading.value = true
  try {
    item.value = await itemApi.get(props.itemId)
  } catch (e) {
    alert('Gagal memuat detail: ' + e.message)
  } finally {
    loading.value = false
  }
}

watch(() => props.show, (val) => { if (val) loadItem() })
watch(() => props.itemId, (newId) => { if (newId && props.show) loadItem() })

function close() {
  emit('update:show', false)
  emit('closed')
}
</script>

**Penjelasan Composition API — `ItemDetailModal.vue`:**

- `defineProps({ show, modelValue, itemId })` dan `defineEmits(['update:show', 'closed'])` — Deklarasi prop dan event.
- `ref(null)` dan `ref(false)` — State reaktif untuk data item dan status loading.
- `watch(() => props.show, ...)` dan `watch(() => props.itemId, ...)` — Memicu pemuatan ulang data saat modal dibuka atau ID item berubah.
- `close()` — Menutup modal via `emit()`.
- Tidak ada form input dan tidak ada method save karena ini hanya untuk melihat (read-only).

<template>
  <teleport to="body">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded w-full max-w-md shadow-lg">
        <h2 class="text-lg font-bold mb-4">Detail Data</h2>
        <div v-if="loading" class="text-center">Memuat...</div>
        <div v-else-if="item" class="space-y-2">
          <p><strong>ID:</strong> {{ item.id }}</p>
          <p><strong>Nama:</strong> {{ item.name }}</p>
        </div>
        <div class="mt-6 flex justify-end">
          <button @click="close" class="px-4 py-2 bg-blue-600 text-white rounded">Tutup</button>
        </div>
      </div>
    </div>
  </teleport>
</template>

**Penjelasan template `ItemDetailModal.vue`:**

- `v-if="loading"` — Tampilkan teks "Memuat..." saat data masih diambil dari server.
- `v-else-if="item"` — Tampilkan detail item hanya setelah data berhasil dimuat.
- `<p><strong>ID:</strong> {{ item.id }}</p>` dan `<p><strong>Nama:</strong> {{ item.name }}</p>` — Menampilkan properti item secara read-only.
- Tombol Tutup — Memanggil `close()` untuk menutup modal.
```
