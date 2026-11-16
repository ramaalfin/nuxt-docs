---
title: "CRUD — Halaman Index / Tabel Data"
type: concept
created: 2026-11-08
updated: 2026-11-08
tags: [vue, crud, table, index, options-api, composition-api]
related:
  - "index.md"
  - "item-add.md"
  - "item-edit.md"
  - "item-detail.md"
  - "item-delete.md"
  - "../options-api-vs-composition.md"
  - "../composition-api.md"
  - "../reactivity-fundamentals.md"
  - "../lifecycle-hooks.md"
status: active
priority: high
---



# CRUD — Halaman Index / Tabel Data

Halaman utama menampilkan daftar data dalam tabel, dengan tombol aksi untuk Detail, Edit, dan Hapus. Semua operasi dibuka dalam **modal** (popup) sehingga pengguna tidak keluar dari halaman ini.

## 1. Options API

```vue
<!-- src/views/ItemIndex.vue — Options API -->
<script>
import { ref } from 'vue'
import { itemApi } from '@/api/items'
import ItemAddModal from '@/components/items/ItemAddModal.vue'
import ItemEditModal from '@/components/items/ItemEditModal.vue'
import ItemDetailModal from '@/components/items/ItemDetailModal.vue'
import ItemDeleteModal from '@/components/items/ItemDeleteModal.vue'

export default {
  components: {
    ItemAddModal,
    ItemEditModal,
    ItemDetailModal,
    ItemDeleteModal
  },
  data() {
    return {
      items: [],        // daftar data untuk tabel
      loading: false,
      error: null,
      showAdd: false,   // kontrol visibility modal Tambah
      showEdit: false,  // kontrol visibility modal Edit
      showDetail: false,// kontrol visibility modal Detail
      showDelete: false,// kontrol visibility modal Hapus
      editingId: null,  // id item yang diedit
      detailId: null,   // id item yang dilihat detail
      deletingId: null  // id item yang akan dihapus
    }
  },
  created() {
    this.fetchItems()
  },
  methods: {
    async fetchItems() {
      this.loading = true
      this.error = null
      try {
        this.items = await itemApi.list()
      } catch (e) {
        this.error = 'Gagal memuat data: ' + e.message
      } finally {
        this.loading = false
      }
    },
    openAdd() { this.showAdd = true },
    openEdit(id) {
      this.editingId = id
      this.showEdit = true
    },
    openDetail(id) {
      this.detailId = id
      this.showDetail = true
    },
    openDelete(id) {
      this.deletingId = id
      this.showDelete = true
    },
    async handleSaved() {
      await this.fetchItems()     // refresh tabel setelah tambah/edit
      this.showAdd = false
      this.showEdit = false
    },
    async handleDeleted() {
      await this.fetchItems()     // refresh tabel setelah hapus
      this.showDelete = false
    }
  }
}
</script>

**Penjelasan Options API — `<script>`:**

- `components` — Mendaftarkan 4 komponen modal agar bisa dipakai di template.
- `data()` — Mendeklarasikan semua state reaktif: daftar `items`, status `loading`/`error`, visibilitas 4 modal (`showAdd`, `showEdit`, `showDetail`, `showDelete`), dan ID item yang sedang diedit/dilihat/dihapus. Semua wajib dideklarasi di sini agar Vue membuatnya reaktif.
- `created()` — Hook lifecycle yang dipanggil saat instance dibuat. Di sini memanggil `fetchItems()` untuk memuat data saat halaman pertama kali muncul.
- `methods` — Berisi fungsi-fungsi:
  - `fetchItems()` — Memanggil API `list()`, menyimpan hasil ke `this.items`, menangani error, dan selalu matikan `loading` di `finally`.
  - `openAdd/openEdit/openDetail/openDelete(id)` — Mengatur ID yang relevan dan membuka modal yang sesuai dengan mengubah `showX = true`.
  - `handleSaved()` — Setelah data disimpan (tambah/edit), memuat ulang tabel dan menutup modal tambah/edit.
  - `handleDeleted()` — Setelah data dihapus, memuat ulang tabel dan menutup modal konfirmasi.

<template>
  <div class="p-6">
    <h1 class="text-xl font-semibold mb-4">Manajemen Data</h1>

    <!-- Tombol Tambah -->
    <button @click="openAdd" class="mb-4 px-4 py-2 bg-blue-600 text-white rounded">
      + Tambah Data
    </button>

    <!-- Tabel -->
    <table class="min-w-full border border-gray-200">
      <thead>
        <tr class="bg-gray-50">
          <th class="border p-2">ID</th>
          <th class="border p-2">Nama</th>
          <th class="border p-2">Aksi</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id" class="border-t">
          <td class="border p-2">{{ item.id }}</td>
          <td class="border p-2">{{ item.name }}</td>
          <td class="border p-2 space-x-2">
            <button @click="openDetail(item.id)" class="text-xs px-2 py-1 bg-gray-100 rounded">Detail</button>
            <button @click="openEdit(item.id)" class="text-xs px-2 py-1 bg-yellow-100 rounded">Edit</button>
            <button @click="openDelete(item.id)" class="text-xs px-2 py-1 bg-red-100 text-red-700 rounded">Hapus</button>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-if="error" class="mt-2 text-red-600">{{ error }}</p>

    <!-- Modal Tambah -->
    <ItemAddModal
      v-model:show="showAdd"
      @saved="handleSaved"
    />

    <!-- Modal Edit -->
    <ItemEditModal
      v-model:show="showEdit"
      :item-id="editingId"
      @saved="handleSaved"
      @closed="showEdit = false"
    />

    <!-- Modal Detail -->
    <ItemDetailModal
      v-model:show="showDetail"
      :item-id="detailId"
      @closed="showDetail = false"
    />

    <!-- Modal Hapus -->
    <ItemDeleteModal
      v-model:show="showDelete"
      :item-id="deletingId"
      @deleted="handleDeleted"
      @closed="showDelete = false"
    />
  </div>
</template>

**Penjelasan Options API — `<template>`:**

- `v-for="item in items"` — Loop setiap item dalam array dan buat satu baris tabel. `:key="item.id"` penting agar Vue bisa melacak identitas setiap baris saat data berubah.
- Tombol Detail/Edit/Hapus — Memanggil fungsi `openX(item.id)` saat diklik, masing-masing membuka modal yang sesuai.
- `v-model:show="showAdd"` — Dua arah binding antara prop `show` di modal dan variabel `showAdd` di induk. Jika `showAdd` berubah jadi `true`, modal terbuka; jika modal ditutup, `showAdd` jadi `false`.
- `@saved="handleSaved"` — Memanggil `handleSaved()` di induk saat modal emit event `saved` (setelah berhasil menyimpan).
- `:item-id="editingId"` — Meneruskan ID item yang akan diedit ke modal Edit.
- `@closed` — Menutup modal secara eksplisit dari sisi induk saat emit event `closed`.
```

## 2. Composition API (`<script setup>`)

```vue
<!-- src/views/ItemIndex.vue — Composition API -->
<script setup>
import { ref, onMounted } from 'vue'
import { itemApi } from '@/api/items'
import ItemAddModal from '@/components/items/ItemAddModal.vue'
import ItemEditModal from '@/components/items/ItemEditModal.vue'
import ItemDetailModal from '@/components/items/ItemDetailModal.vue'
import ItemDeleteModal from '@/components/items/ItemDeleteModal.vue'

// State reaktif
const items = ref([])
const loading = ref(false)
const error = ref(null)

// Kontrol modal
const showAdd = ref(false)
const showEdit = ref(false)
const showDetail = ref(false)
const showDelete = ref(false)
const editingId = ref(null)
const detailId = ref(null)
const deletingId = ref(null)

// Fungsi
async function fetchItems() {
  loading.value = true
  error.value = null
  try {
    items.value = await itemApi.list()
  } catch (e) {
    error.value = 'Gagal memuat data: ' + e.message
  } finally {
    loading.value = false
  }
}

function openAdd() { showAdd.value = true }
function openEdit(id) { editingId.value = id; showEdit.value = true }
function openDetail(id) { detailId.value = id; showDetail.value = true }
function openDelete(id) { deletingId.value = id; showDelete.value = true }

async function handleSaved() {
  await fetchItems()
  showAdd.value = false
  showEdit.value = false
}

async function handleDeleted() {
  await fetchItems()
  showDelete.value = false
}

onMounted(fetchItems)
</script>

**Penjelasan Composition API — `<script setup>`:**

- `ref()` — Membuat state reaktif di Composition API. Semua variabel (`items`, `loading`, `showAdd`, dll.) dibungkus dalam `ref()` agar perubahan terdeteksi Vue.
- Di dalam `<script>`, mengakses nilai ref lewat `.value` (contoh: `items.value`, `loading.value`).
- Fungsi-fungsi ditulis sebagai fungsi biasa (bukan di dalam `methods`), lebih fleksibel dan mudah dipindahkan ke composable nanti.
- `onMounted(fetchItems)` — Hook lifecycle Composition API yang setara dengan `created`/`mounted` di Options API. Dipanggil setelah komponen dipasang ke DOM, di sini memuat data awal.

<template>
  <div class="p-6">
    <h1 class="text-xl font-semibold mb-4">Manajemen Data</h1>

    <button @click="openAdd" class="mb-4 px-4 py-2 bg-blue-600 text-white rounded">
      + Tambah Data
    </button>

    <table class="min-w-full border border-gray-200">
      <thead>
        <tr class="bg-gray-50">
          <th class="border p-2">ID</th>
          <th class="border p-2">Nama</th>
          <th class="border p-2">Aksi</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id" class="border-t">
          <td class="border p-2">{{ item.id }}</td>
          <td class="border p-2">{{ item.name }}</td>
          <td class="border p-2 space-x-2">
            <button @click="openDetail(item.id)" class="text-xs px-2 py-1 bg-gray-100 rounded">Detail</button>
            <button @click="openEdit(item.id)" class="text-xs px-2 py-1 bg-yellow-100 rounded">Edit</button>
            <button @click="openDelete(item.id)" class="text-xs px-2 py-1 bg-red-100 text-red-700 rounded">Hapus</button>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-if="error" class="mt-2 text-red-600">{{ error }}</p>

    <ItemAddModal v-model:show="showAdd" @saved="handleSaved" />
    <ItemEditModal v-model:show="showEdit" :item-id="editingId" @saved="handleSaved" @closed="showEdit = false" />
    <ItemDetailModal v-model:show="showDetail" :item-id="detailId" @closed="showDetail = false" />
    <ItemDeleteModal v-model:show="showDelete" :item-id="deletingId" @deleted="handleDeleted" @closed="showDelete = false" />
  </div>
</template>

**Penjelasan Composition API — `<template>`:**

- Template sama dengan versi Options API, bedanya di sini variabel diakses langsung (tanpa `this`) dan `.value` tidak perlu ditulis di template karena Vue otomatis unwrap `ref` di template.
- `v-for="item in items"` — Loop setiap item dalam array dan buat satu baris tabel. `:key="item.id"` penting agar Vue bisa melacak identitas setiap baris saat data berubah.
- Tombol Detail/Edit/Hapus — Memanggil fungsi `openX(item.id)` saat diklik, masing-masing membuka modal yang sesuai.
- `v-model:show="showAdd"` — Dua arah binding antara prop `show` di modal dan variabel `showAdd` di induk.
- `@saved="handleSaved"` — Memanggil `handleSaved()` di induk saat modal emit event `saved`.
- `:item-id="editingId"` — Meneruskan ID item yang akan diedit ke modal Edit.
- `@closed` — Menutup modal secara eksplisit dari sisi induk saat emit event `closed`.
```

Perbandingan mendalam antara kedua gaya ada di [options-api-vs-composition](/concepts/learning/options-api-vs-composition) dan [composition-api](/concepts/learning/composition-api).
