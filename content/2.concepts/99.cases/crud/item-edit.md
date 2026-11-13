---
title: "CRUD — Modal Edit Data"
type: concept
created: 2026-11-08
updated: 2026-11-08
tags: [vue, crud, modal, edit, update, options-api, composition-api]
related:
  - "index.md"
  - "item-index.md"
  - "item-detail.md"
  - "../options-api-vs-composition.md"
  - "../composition-api.md"
  - "../reactivity-fundamentals.md"
  - "../component-events.md"
  - "../props.md"
  - "../teleport-dynamic-components.md"
status: active
priority: high
---



# CRUD — Modal Edit Data

Modal untuk mengubah data yang sudah ada. Saat dibuka, akan memuat detail item terlebih dahulu melalui API `get/:id`.

## 1. Options API

```vue
<!-- src/components/items/ItemEditModal.vue — Options API -->
<script>
import { itemApi } from '@/api/items'

export default {
  props: {
    show: { type: Boolean, default: false },
    modelValue: { type: Boolean, default: false },
    itemId: { type: [Number, String], default: null }
  },
  emits: ['update:show', 'saved', 'closed'],
  data() {
    return {
      form: { name: '' },
      loading: false,
      item: null
    }
  },
  watch: {
    show(val) {
      if (val) this.loadItem()
    },
    itemId(newId) {
      if (newId && this.show) this.loadItem()
    }
  },
  methods: {
    async loadItem() {
      this.loading = true
      try {
        this.item = await itemApi.get(this.itemId)
        this.form = { name: this.item.name }
      } catch (e) {
        alert('Gagal memuat detail: ' + e.message)
      } finally {
        this.loading = false
      }
    },
    async save() {
      this.loading = true
      try {
        await itemApi.update(this.itemId, this.form)
        this.$emit('saved')
        this.$emit('update:show', false)
      } catch (e) {
        alert('Gagal menyimpan: ' + e.message)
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

**Penjelasan Options API — `ItemEditModal.vue`:**

- `props: itemId` — Menerima ID item yang akan diedit dari komponen induk. Tipe bisa `Number` atau `String`, default `null`.
- `watch: show` — Saat modal dibuka (`show` jadi `true`), panggil `loadItem()` untuk mengambil data terbaru dari server.
- `watch: itemId` — Saat `itemId` berubah (misal pengguna klik item berbeda tanpa menutup modal), panggil ulang `loadItem()` asalkan modal masih terbuka.
- `loadItem()` — Memanggil API `get(itemId)`, menyimpan hasil ke `this.item`, lalu mengisi `this.form.name` dengan data yang sudah ada agar form terisi otomatis.
- `save()` — Memanggil API `update(itemId, form)` untuk menyimpan perubahan. Jika sukses, emit `saved` dan tutup modal.

<template>
  <teleport to="body">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded w-full max-w-md shadow-lg">
        <h2 class="text-lg font-bold mb-4">Edit Data</h2>
        <div v-if="loading" class="text-center">Memuat...</div>
        <div v-else-if="item" class="mb-4">
          <label class="block text-sm">Nama</label>
          <input v-model="form.name" class="mt-1 w-full border p-2 rounded" />
        </div>
        <div class="flex justify-end gap-2">
          <button @click="close" class="px-4 py-2 bg-gray-200 rounded">Batal</button>
          <button @click="save" :disabled="loading" class="px-4 py-2 bg-blue-600 text-white rounded">
            {{ loading ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </teleport>
</template>

**Penjelasan template `ItemEditModal.vue`:**

- `v-if="loading"` — Tampilkan teks "Memuat..." saat data masih diambil dari server.
- `v-else-if="item"` — Tampilkan form input hanya setelah data berhasil dimuat.
- `v-model="form.name"` — Dua arah binding antara input teks dan `form.name`, terisi otomatis dari data item yang diambil.
- `:disabled="loading"` — Tombol Simpan non-aktif selama proses simpan berlangsung.
- `{{ loading ? 'Menyimpan...' : 'Simpan' }}` — Teks tombol berubah sesuai status.
```

## 2. Composition API (`<script setup>`)

```vue
<!-- src/components/items/ItemEditModal.vue — Composition API -->
<script setup>
import { ref, watch } from 'vue'
import { itemApi } from '@/api/items'

const props = defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: Boolean, default: false },
  itemId: { type: [Number, String], default: null }
})
const emit = defineEmits(['update:show', 'saved', 'closed'])

const form = ref({ name: '' })
const item = ref(null)
const loading = ref(false)

async function loadItem() {
  loading.value = true
  try {
    item.value = await itemApi.get(props.itemId)
    form.value = { name: item.value.name }
  } catch (e) {
    alert('Gagal memuat detail: ' + e.message)
  } finally {
    loading.value = false
  }
}

watch(() => props.show, (val) => { if (val) loadItem() })
watch(() => props.itemId, (newId) => { if (newId && props.show) loadItem() })

async function save() {
  loading.value = true
  try {
    await itemApi.update(props.itemId, form.value)
    emit('saved')
    emit('update:show', false)
  } catch (e) {
    alert('Gagal menyimpan: ' + e.message)
  } finally {
    loading.value = false
  }
}

function close() {
  emit('update:show', false)
  emit('closed')
}
</script>

**Penjelasan Composition API — `ItemEditModal.vue`:**

- `defineProps({ show, modelValue, itemId })` dan `defineEmits(['update:show', 'saved', 'closed'])` — Deklarasi prop dan event.
- `ref({ name: '' })`, `ref(null)`, `ref(false)` — State reaktif untuk form, data item, dan status loading.
- `watch(() => props.show, ...)` dan `watch(() => props.itemId, ...)` — Memicu pemuatan ulang data saat modal dibuka atau ID item berubah.
- `save()` — Memanggil `itemApi.update(props.itemId, form.value)` lalu emit `saved` dan `update:show(false)`.
- `close()` — Menutup modal via `emit()`.

<template>
  <teleport to="body">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded w-full max-w-md shadow-lg">
        <h2 class="text-lg font-bold mb-4">Edit Data</h2>
        <div v-if="loading" class="text-center">Memuat...</div>
        <div v-else-if="item" class="mb-4">
          <label class="block text-sm">Nama</label>
          <input v-model="form.name" class="mt-1 w-full border p-2 rounded" />
        </div>
        <div class="flex justify-end gap-2">
          <button @click="close" class="px-4 py-2 bg-gray-200 rounded">Batal</button>
          <button @click="save" :disabled="loading" class="px-4 py-2 bg-blue-600 text-white rounded">
            {{ loading ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </teleport>
</template>

**Penjelasan template `ItemEditModal.vue`:**

- `v-if="loading"` — Tampilkan teks "Memuat..." saat data masih diambil dari server.
- `v-else-if="item"` — Tampilkan form input hanya setelah data berhasil dimuat.
- `v-model="form.name"` — Dua arah binding antara input teks dan `form.name`, terisi otomatis dari data item yang diambil.
- `:disabled="loading"` — Tombol Simpan non-aktif selama proses simpan berlangsung.
- `{{ loading ? 'Menyimpan...' : 'Simpan' }}` — Teks tombol berubah sesuai status.
```
