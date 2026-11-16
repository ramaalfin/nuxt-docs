---
title: "CRUD — Modal Tambah Data"
type: concept
created: 2026-11-08
updated: 2026-11-08
tags: [vue, crud, modal, add, create, options-api, composition-api]
related:
  - "index.md"
  - "item-index.md"
  - "item-edit.md"
  - "../options-api-vs-composition.md"
  - "../composition-api.md"
  - "../reactivity-fundamentals.md"
  - "../component-events.md"
  - "../props.md"
  - "../teleport-dynamic-components.md"
status: active
priority: high
---



# CRUD — Modal Tambah Data

Modal untuk menambahkan data baru. Digunakan dari halaman index melalui tombol "+ Tambah Data".

## 1. Options API

```vue
<!-- src/components/items/ItemAddModal.vue — Options API -->
<script>
import { itemApi } from '@/api/items'

export default {
  props: {
    show: { type: Boolean, default: false },
    modelValue: { type: Boolean, default: false }  // untuk v-model:show
  },
  emits: ['update:show', 'saved', 'closed'],
  data() {
    return {
      form: { name: '' },   // placeholder — wajib deklarasi di data()
      submitting: false
    }
  },
  watch: {
    show(val) {
      if (val) this.resetForm()
    }
  },
  methods: {
    resetForm() { this.form = { name: '' } },
    async save() {
      this.submitting = true
      try {
        await itemApi.create(this.form)
        this.$emit('saved')
        this.$emit('update:show', false)
      } catch (e) {
        alert('Gagal menyimpan: ' + e.message)
      } finally {
        this.submitting = false
      }
    },
    close() {
      this.$emit('update:show', false)
      this.$emit('closed')
    }
  }
}
</script>

**Penjelasan Options API — `ItemAddModal.vue`:**

- `props: show` — Menerima nilai boolean dari induk untuk menentukan apakah modal terbuka atau tertutup.
- `props: modelValue` — Prop standar Vue untuk `v-model:show`. Jika induk menulis `v-model:show="showAdd"`, nilai `showAdd` diinduk akan disinkronkan dengan `modelValue` di sini.
- `emits` — Mendeklarasikan event yang bisa dipancarkan ke induk: `update:show` (untuk sinkronisasi `v-model`), `saved` (notifikasi berhasil disimpan), `closed` (notifikasi modal ditutup).
- `data()` — State lokal modal: `form` berisi data input (placeholder `name: ''`), `submitting` menandakan apakah proses simpan sedang berjalan.
- `watch: show` — Saat prop `show` berubah menjadi `true` (modal dibuka), panggil `resetForm()` agar form kosong dan tidak ada sisa data sebelumnya.
- `save()` — Mengirim data ke API `create()`. Jika sukses, emit `saved` dan `update:show(false)` untuk memberitahu induk. Jika gagal, tampilkan alert error. `submitting` digunakan untuk menombol tombol saat proses berjalan.
- `close()` — Menutup modal dengan emit `update:show(false)` dan `closed`.

<template>
  <teleport to="body">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded w-full max-w-md shadow-lg">
        <h2 class="text-lg font-bold mb-4">Tambah Data</h2>
        <div class="mb-4">
          <label class="block text-sm">Nama</label>
          <input v-model="form.name" class="mt-1 w-full border p-2 rounded" />
        </div>
        <div class="flex justify-end gap-2">
          <button @click="close" class="px-4 py-2 bg-gray-200 rounded">Batal</button>
          <button @click="save" :disabled="submitting" class="px-4 py-2 bg-blue-600 text-white rounded">
            {{ submitting ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </teleport>
</template>

**Penjelasan template `ItemAddModal.vue`:**

- `<teleport to="body">` — Memindahkan elemen modal ke bawah `<body>` agar tidak terkena batasan `overflow: hidden` atau `z-index` dari elemen induk. Modal akan muncul di layar penuh dengan posisi tepat.
- `v-if="show"` — Modal hanya dirender saat `show` bernilai `true`.
- `v-model="form.name"` — Dua arah binding antara input teks dan `form.name`. Jika pengguna mengetik, `form.name` terupdate otomatis.
- `:disabled="submitting"` — Tombol Simpan non-aktif saat data sedang dikirim ke API, mencegah double submit.
- `{{ submitting ? 'Menyimpan...' : 'Simpan' }}` — Teks tombol berubah dinamis sesuai status proses.
```

## 2. Composition API (`<script setup>`)

```vue
<!-- src/components/items/ItemAddModal.vue — Composition API -->
<script setup>
import { ref, watch } from 'vue'
import { itemApi } from '@/api/items'

const props = defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: Boolean, default: false }
})
const emit = defineEmits(['update:show', 'saved', 'closed'])

const form = ref({ name: '' })   // ref — reaktif otomatis
const submitting = ref(false)

watch(() => props.show, (val) => { if (val) form.value = { name: '' } })

async function save() {
  submitting.value = true
  try {
    await itemApi.create(form.value)
    emit('saved')
    emit('update:show', false)
  } catch (e) {
    alert('Gagal menyimpan: ' + e.message)
  } finally {
    submitting.value = false
  }
}

function close() {
  emit('update:show', false)
  emit('closed')
}
</script>

**Penjelasan Composition API — `ItemAddModal.vue`:**

- `defineProps` — Mendeklarasikan prop yang diterima dari induk (`show`, `modelValue`).
- `defineEmits` — Mendeklarasikan event yang bisa dipancarkan (`update:show`, `saved`, `closed`).
- `ref({ name: '' })` — State reaktif untuk form input. Di `<script>`, diakses lewat `form.value`.
- `watch(() => props.show, ...)` — Memantau perubahan prop `show`. Saat jadi `true`, reset form ke nilai awal.
- `save()` — Logika simpan sama dengan versi Options API, tapi menggunakan `emit()` alih-alih `this.$emit()`.
- `close()` — Menutup modal via `emit()`.

<template>
  <teleport to="body">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded w-full max-w-md shadow-lg">
        <h2 class="text-lg font-bold mb-4">Tambah Data</h2>
        <div class="mb-4">
          <label class="block text-sm">Nama</label>
          <input v-model="form.name" class="mt-1 w-full border p-2 rounded" />
        </div>
        <div class="flex justify-end gap-2">
          <button @click="close" class="px-4 py-2 bg-gray-200 rounded">Batal</button>
          <button @click="save" :disabled="submitting" class="px-4 py-2 bg-blue-600 text-white rounded">
            {{ submitting ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </teleport>
</template>

**Penjelasan template `ItemAddModal.vue` (Composition API):**

Template identik dengan versi Options API di atas. Karena menggunakan `<script setup>`, variabel `form` dan `submitting` dapat diakses langsung di template tanpa `this`, dan `ref` otomatis di-unwrap oleh Vue.

Catatan penting: di Options API, semua properti state **wajib dideklarasi di `data()`** (misal `name: ''`) agar Vue tahu dan membuatnya reaktif. Lihat aturan lengkap di [options-api-vs-composition](/concepts/learning/options-api-vs-composition) bagian `data()` dan [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).
