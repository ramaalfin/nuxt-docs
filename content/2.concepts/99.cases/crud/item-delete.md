---
title: "CRUD — Modal Konfirmasi Hapus"
type: concept
created: 2026-11-08
updated: 2026-11-08
tags: [vue, crud, modal, delete, confirm, options-api, composition-api]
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



# CRUD — Modal Konfirmasi Hapus

Modal untuk konfirmasi sebelum menghapus data. Saat konfirmasi, akan memanggil API `DELETE /api/items/:id`.

## 1. Options API

```vue
<!-- src/components/items/ItemDeleteModal.vue — Options API -->
<script>
import { itemApi } from '@/api/items'

export default {
  props: {
    show: { type: Boolean, default: false },
    modelValue: { type: Boolean, default: false },
    itemId: { type: [Number, String], default: null }
  },
  emits: ['update:show', 'deleted', 'closed'],
  data() {
    return {
      deleting: false
    }
  },
  methods: {
    async confirm() {
      this.deleting = true
      try {
        await itemApi.remove(this.itemId)
        this.$emit('deleted')
        this.$emit('update:show', false)
      } catch (e) {
        alert('Gagal menghapus: ' + e.message)
      } finally {
        this.deleting = false
      }
    },
    close() {
      this.$emit('update:show', false)
      this.$emit('closed')
    }
  }
}
</script>

**Penjelasan Options API — `ItemDeleteModal.vue`:**

- `props: itemId` — Menerima ID item yang akan dihapus dari komponen induk.
- `emits: ['deleted']` — Event khusus yang dipancarkan setelah data berhasil dihapus, agar induk tahu untuk me-refresh tabel.
- `confirm()` — Memanggil API `remove(itemId)`. Jika sukses, emit `deleted` dan tutup modal. `deleting` digunakan untuk menombol tombol selama proses penghapusan berlangsung.
- `close()` — Menutup modal dengan emit `update:show(false)` dan `closed`.

<template>
  <teleport to="body">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded w-full max-w-md shadow-lg">
        <h2 class="text-lg font-bold text-red-700 mb-4">Konfirmasi Hapus</h2>
        <p class="mb-6">Yakin ingin menghapus data ini?</p>
        <div class="flex justify-end gap-2">
          <button @click="close" class="px-4 py-2 bg-gray-200 rounded">Batal</button>
          <button @click="confirm" :disabled="deleting" class="px-4 py-2 bg-red-600 text-white rounded">
            {{ deleting ? 'Menghapus...' : 'Hapus' }}
          </button>
        </div>
      </div>
    </div>
  </teleport>
</template>

**Penjelasan template `ItemDeleteModal.vue`:**

- `<h2 class="text-red-700">` — Judul berwarna merah untuk menunjukkan tindakan berbahaya (hapus).
- `<p class="mb-6">Yakin ingin menghapus data ini?</p>` — Pesan konfirmasi sebelum menghapus.
- Tombol Batal — Memanggil `close()` untuk menutup modal tanpa menghapus.
- Tombol Hapus — Memanggil `confirm()`, non-aktif saat `deleting` bernilai `true`, teks berubah menjadi "Menghapus..." selama proses berlangsung.
```

## 2. Composition API (`<script setup>`)

```vue
<!-- src/components/items/ItemDeleteModal.vue — Composition API -->
<script setup>
import { ref } from 'vue'
import { itemApi } from '@/api/items'

const props = defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: Boolean, default: false },
  itemId: { type: [Number, String], default: null }
})
const emit = defineEmits(['update:show', 'deleted', 'closed'])

const deleting = ref(false)

async function confirm() {
  deleting.value = true
  try {
    await itemApi.remove(props.itemId)
    emit('deleted')
    emit('update:show', false)
  } catch (e) {
    alert('Gagal menghapus: ' + e.message)
  } finally {
    deleting.value = false
  }
}

function close() {
  emit('update:show', false)
  emit('closed')
}
</script>

**Penjelasan Composition API — `ItemDeleteModal.vue`:**

- `defineProps({ show, modelValue, itemId })` dan `defineEmits(['update:show', 'deleted', 'closed'])` — Deklarasi prop dan event.
- `ref(false)` — State reaktif untuk status penghapusan (`deleting`).
- `confirm()` — Memanggil `itemApi.remove(props.itemId)`. Jika sukses, emit `deleted` dan `update:show(false)`. `deleting.value` digunakan untuk menombol tombol selama proses berlangsung.
- `close()` — Menutup modal via `emit()`.

<template>
  <teleport to="body">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded w-full max-w-md shadow-lg">
        <h2 class="text-lg font-bold text-red-700 mb-4">Konfirmasi Hapus</h2>
        <p class="mb-6">Yakin ingin menghapus data ini?</p>
        <div class="flex justify-end gap-2">
          <button @click="close" class="px-4 py-2 bg-gray-200 rounded">Batal</button>
          <button @click="confirm" :disabled="deleting" class="px-4 py-2 bg-red-600 text-white rounded">
            {{ deleting ? 'Menghapus...' : 'Hapus' }}
          </button>
        </div>
      </div>
    </div>
  </teleport>
</template>

**Penjelasan template `ItemDeleteModal.vue`:**

- `<h2 class="text-red-700">` — Judul berwarna merah untuk menunjukkan tindakan berbahaya (hapus).
- `<p class="mb-6">Yakin ingin menghapus data ini?</p>` — Pesan konfirmasi sebelum menghapus.
- Tombol Batal — Memanggil `close()` untuk menutup modal tanpa menghapus.
- Tombol Hapus — Memanggil `confirm()`, non-aktif saat `deleting` bernilai `true`, teks berubah menjadi "Menghapus..." selama proses berlangsung.
```
