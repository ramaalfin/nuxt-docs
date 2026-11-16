---
title: "CRUD — Pinia Store (State Global)"
type: concept
created: 2026-11-08
updated: 2026-11-08
tags: [vue, crud, pinia, state-management, store, options-api, composition-api]
related:
  - "index.md"
  - "item-index.md"
  - "../pinia-state-management.md"
  - "../options-api-vs-composition.md"
  - "../composition-api.md"
  - "../reactivity-fundamentals.md"
status: active
priority: medium
---



# CRUD — Pinia Store (State Global)

Jika state data perlu diakses oleh banyak komponen (bukan hanya halaman index), pindahkan ke Pinia store agar tidak perlu `props` / `emit` naik-turun terlalu banyak.

## Store

```js
// src/stores/itemStore.js
import { defineStore } from 'pinia'
import { itemApi } from '@/api/items'

export const useItemStore = defineStore('items', {
  state: () => ({
    items: [],
    loading: false,
    error: null
  }),
  getters: {
    itemCount: (state) => state.items.length
  },
  actions: {
    async fetchItems() {
      this.loading = true
      this.error = null
      try {
        this.items = await itemApi.list()
      } catch (e) {
        this.error = e.message
      } finally {
        this.loading = false
      }
    },
    async createItem(payload) {
      const created = await itemApi.create(payload)
      this.items.push(created)
      return created
    },
    async updateItem(id, payload) {
      const updated = await itemApi.update(id, payload)
      const idx = this.items.findIndex((i) => i.id === id)
      if (idx !== -1) this.items[idx] = updated
      return updated
    },
    async deleteItem(id) {
      await itemApi.remove(id)
      this.items = this.items.filter((i) => i.id !== id)
    }
  }
})
```

**Penjelasan Pinia Store:**

- `defineStore('items', {...})` — Membuat store Pinia dengan ID `'items'`. ID ini digunakan untuk mengakses store dari mana saja di aplikasi.
- `state` — Fungsi yang mengembalikan objek state awal (`items`, `loading`, `error`). Harus berupa fungsi agar setiap instance store punya salinan state sendiri (mirip `data()` di Options API).
- `getters` — Mirip `computed` di komponen. `itemCount` menghitung panjang array `items`, bisa dipakai di template tanpa memanggil fungsi.
- `actions` — Mirip `methods`, tapi untuk mengubah state. Bisa berupa `async`:
  - `fetchItems()` — Memuat daftar item dari API.
  - `createItem(payload)` — Menambah item baru, lalu langsung memasukkannya ke array `items` dengan `push()`.
  - `updateItem(id, payload)` — Mengubah item, lalu mencari index-nya di array dan menggantinya dengan data baru.
  - `deleteItem(id)` — Menghapus dari API, lalu menyaring array `items` agar item yang dihapus tidak lagi muncul.

## Penggunaan di Komponen

**Options API:**

```js
import { useItemStore } from '@/stores/itemStore'

export default {
  created() {
    const store = useItemStore()
    store.fetchItems()
  },
  computed: {
    items() { return useItemStore().items },
    loading() { return useItemStore().loading }
  }
}
```

**Penjelasan Penggunaan Pinia (Options API):**

- `useItemStore()` — Mendapatkan instance store. Di `created()`, dipanggil sekali untuk memuat data.
- `computed` — Membuat computed property yang proxy ke state store, agar template bisa pakai `{{ items }}` dan `{{ loading }}` langsung.

**Composition API (`<script setup>`):**

```js
import { useItemStore } from '@/stores/itemStore'

const store = useItemStore()

// di onMounted atau setup langsung
await store.fetchItems()

// template pakai langsung: store.items, store.loading
```

**Penjelasan Penggunaan Pinia (Composition API):**

- Di `<script setup>`, cukup panggil `useItemStore()` sekali di tingkat atas, lalu akses `store.items`, `store.loading`, dll. langsung di template karena Pinia state otomatis di-unwrap oleh Vue.

Pinia cocok untuk skala menengah-ke-besar atau saat banyak halaman perlu state data yang sama. Detail: [pinia-state-management](/concepts/learning/pinia-state-management).
