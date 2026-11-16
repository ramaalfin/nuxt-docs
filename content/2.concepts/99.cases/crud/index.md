---
title: "CRUD Data Management — Kasus Implementasi"
type: concept
created: 2026-11-08
updated: 2026-11-08
tags: [vue, crud, data-management, table, modal, options-api, composition-api, routing, pinia, axios, case-study]
sources:
  - https://vuejs.org/guide/scaling-up/routing.html
  - https://vuejs.org/api/options-state
  - https://vuejs.org/api/options-composition
  - https://vuejs.org/guide/essentials/component-basics.html
related:
  - "../options-api-vs-composition.md"
  - "../composition-api.md"
  - "../reactivity-fundamentals.md"
  - "../lifecycle-hooks.md"
  - "../data-fetching-patterns.md"
  - "../component-events.md"
  - "../props.md"
  - "../teleport-dynamic-components.md"
  - "../single-file-components.md"
  - "../pinia-state-management.md"
  - "../axios-interceptors.md"
  - "../../learning/askvue-vue-roadmap.md"
status: active
priority: high
---



# CRUD Data Management — Kasus Implementasi

Halaman ini adalah **kumpulan implementasi CRUD lengkap** (Create, Read, Update, Delete) di Vue, disajikan dalam **dua gaya API berdampingan**: Options API dan Composition API.

Semua operasi CRUD menggunakan **modal/popup** (via `<teleport>`) supaya pengguna tidak keluar dari halaman index saat menambah, mengubah, melihat detail, atau konfirmasi hapus.

## Daftar Isi Kasus

| File            | Isi                                                               |
| --------------- | ----------------------------------------------------------------- |
| [item-index](/concepts/cases/crud/item-index)  | Halaman utama — tabel data + kontrol modal visibility             |
| [item-add](/concepts/cases/crud/item-add)    | Modal Tambah data (form baru)                                     |
| [item-edit](/concepts/cases/crud/item-edit)   | Modal Edit data (form ubah)                                       |
| [item-detail](/concepts/cases/crud/item-detail) | Modal Detail data (lihat read-only)                               |
| [item-delete](/concepts/cases/crud/item-delete) | Modal Konfirmasi Hapus                                            |
| [pinia-store](/concepts/cases/crud/pinia-store) | Pinia store — state global untuk data yang dibuka banyak komponen |

## Data Model & Service API

Asumsikan endpoint REST sederhana:

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/api/items` | Daftar semua data |
| `POST` | `/api/items` | Tambah data baru |
| `GET` | `/api/items/:id` | Detail satu data |
| `PUT` / `PATCH` | `/api/items/:id` | Ubah data |
| `DELETE` | `/api/items/:id` | Hapus data |

Contoh service dengan `fetch` native (detail lengkap di tiap file kasus):

```js
// src/api/items.js
export const itemApi = {
  async list() {
    const res = await fetch('/api/items')
    return res.json()
  },
  async get(id) {
    const res = await fetch(`/api/items/${id}`)
    return res.json()
  },
  async create(payload) {
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    return res.json()
  },
  async update(id, payload) {
    const res = await fetch(`/api/items/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    return res.json()
  },
  async remove(id) {
    await fetch(`/api/items/${id}`, { method: 'DELETE' })
  }
}
```

**Penjelasan snippet `fetch` native:**

- `list()` — Mengambil daftar semua item dengan `GET /api/items`, lalu mengembalikan body sebagai JSON.
- `get(id)` — Mengambil satu item berdasarkan ID dengan `GET /api/items/:id`.
- `create(payload)` — Mengirim data baru dengan `POST`. Header `Content-Type` diatur sebagai JSON, dan `payload` diubah menjadi string JSON di `body`.
- `update(id, payload)` — Mengubah item existing dengan `PUT /api/items/:id`, body berisi `payload` dalam bentuk JSON.
- `remove(id)` — Menghapus item dengan `DELETE /api/items/:id`. Tidak perlu membaca response karena hanya butuh konfirmasi terhapus.
- Semua fungsi menggunakan `async/await` agar kode asynchronous tertulis seperti synchronous.

### Custom Fetch dengan Axios (Instance + Interceptor)

Selain `fetch` native, Anda bisa menggunakan Axios dengan instance terpusat dan interceptor untuk token auth, base URL, dan error handling terpusat:

```js
// src/api/client.js
import axios from 'axios'

export const apiClient = axios.create({
  baseURL: 'https://api.example.com',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor: sertakan token Bearer dari localStorage
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}, (error) => Promise.reject(error))

// Response interceptor: tangani 401, 500, dll. secara terpusat
apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      // arahkan ke halaman login atau coba refresh token
    }
    return Promise.reject(error)
  }
)

**Penjelasan Axios client:**

- `axios.create()` — Membuat instance Axios terpisah dengan konfigurasi default (`baseURL` dan header JSON), sehingga tidak perlu menulis ulang URL penuh di setiap pemanggilan API.
- **Request interceptor** — Sebelum request dikirim, interceptor ini memeriksa apakah ada token di `localStorage`. Jika ada, token ditambahkan ke header `Authorization: Bearer <token>` agar server tahu siapa pengguna yang meminta data.
- **Response interceptor** — Setelah response diterima, interceptor ini memeriksa status error. Jika status `401` (Unauthorized / token kedaluwarsa), bisa diarahkan ke halaman login atau mencoba refresh token. Error dilempar kembali agar pemanggilan API bisa tangkap dengan `catch`.

```

```js
// src/api/items.js (dengan Axios)
import { apiClient } from './client'

export const itemApi = {
  async list() {
    const res = await apiClient.get('/items')
    return res.data
  },
  async get(id) {
    const res = await apiClient.get(`/items/${id}`)
    return res.data
  },
  async create(payload) {
    const res = await apiClient.post('/items', payload)
    return res.data
  },
  async update(id, payload) {
    const res = await apiClient.put(`/items/${id}`, payload)
    return res.data
  },
  async remove(id) {
    await apiClient.delete(`/items/${id}`)
  }
}
```

**Penjelasan Axios itemApi:**

- Sama fungsinya dengan versi `fetch` native, tapi menggunakan `apiClient` (Axios instance) alih-alih `fetch` global.
- `res.data` — Axios secara otomatis mem-parsing body JSON, jadi hasil response langsung ada di `.data` tanpa perlu `.json()`.
- `apiClient.post('/items', payload)` — Axios otomatis mengatur header `Content-Type: application/json` dan mengubah objek menjadi JSON, tidak perlu `JSON.stringify` manual.
- Lebih ringkas dan cocok untuk proyek yang sudah memasang Axios sebagai dependensi.

Detail interceptor (refresh token JWT, single-flight, error global) ada di [axios-interceptors](/concepts/learning/axios-interceptors).

## Router (Vue Router)

```js
// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import ItemIndex from '@/views/ItemIndex.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'ItemIndex', component: ItemIndex }
  ]
})
```

**Penjelasan Vue Router:**

- `createRouter()` — Membuat instance router Vue.
- `createWebHistory()` — Menggunakan history mode HTML5 (URL bersih tanpa `#`).
- `routes` — Mendefinisikan satu route: path `/` (halaman utama) menggunakan komponen `ItemIndex.vue`. Jika ingin halaman terpisah untuk tambah/edit/detail, tambahkan route baru di sini.

Jika ingin halaman terpisah (bukan modal), tambahkan route untuk `/items/create`, `/items/:id/edit`, dan `/items/:id/detail`. Lihat routing lengkap di [nuxt-routing-middleware](/concepts/learning/nuxt-routing-middleware) (Nuxt) atau dokumentasi Vue Router resmi.

## Routing ke Konsep & Sumber Terkait

Berikut adalah peta halaman wiki yang relevan dengan implementasi di atas:

| Aspek CRUD | Halaman Wiki | Keterangan |
|------------|-------------|------------|
| Perbandingan gaya API | [options-api-vs-composition](/concepts/learning/options-api-vs-composition) | Options API vs Composition API lengkap |
| Composition API detail | [composition-api](/concepts/learning/composition-api) | `setup()`, `<script setup>`, composables |
| Reaktivitas state | [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) | `ref`, `reactive`, `computed`, `watch` |
| Lifecycle fetch data | [lifecycle-hooks](/concepts/learning/lifecycle-hooks) | `created`/`onMounted` untuk fetch awal |
| Pola fetch API | [data-fetching-patterns](/concepts/learning/data-fetching-patterns) | REST, fetch native, `$fetch`, useFetch |
| Komunikasi parent-child | [component-events](/concepts/learning/component-events) | `$emit`, `defineEmits`, `v-model:show` |
| Props validasi | [props](/concepts/learning/props) | Deklarasi props, type, default, required |
| Modal portal | [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components) | `<teleport>` untuk popup di body |
| SFC structure | [single-file-components](/concepts/learning/single-file-components) | `<template>`, `<script>`, `<style>` |
| State global (Pinia) | [pinia-state-management](/concepts/learning/pinia-state-management) | Store global untuk data yang dibuka banyak komponen |
| HTTP client (Axios) | [axios-interceptors](/concepts/learning/axios-interceptors) | Instance Axios + interceptor auth & error handling |

## Catatan Penting (Pitfall)

1. **Options API**: deklarasikan semua properti state di `data()` (termasuk placeholder `null`/`''`) agar Vue membuatnya reaktif. Tidak boleh menambahkan properti baru ke `this` di luar `data()` dan mengharapkannya reaktif.
2. **Composition API**: gunakan `.value` pada `ref` di dalam `<script>`, namun di `<template>` auto-unwrap otomatis.
3. **Teleport**: modal diletakkan di `<teleport to="body">` supaya tidak terpotong oleh `overflow: hidden` atau `z-index` induk.
4. **v-model:show**: gunakan `modelValue` prop + `emit('update:show', ...)` agar modal bisa dikendalikan dari induk.
5. **Fetch di `watch`**: saat `show` atau `itemId` berubah, panggil ulang `loadItem()` agar data segar saat modal dibuka.
