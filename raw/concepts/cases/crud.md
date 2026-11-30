# CRUD Data Management — Kasus Implementasi

Halaman ini adalah **kumpulan implementasi CRUD lengkap** (Create, Read, Update, Delete) di Vue, disajikan dalam **dua gaya API berdampingan**: Options API dan Composition API.

Semua operasi CRUD menggunakan **modal/popup** (via `<teleport>`) supaya pengguna tidak keluar dari halaman index saat menambah, mengubah, melihat detail, atau konfirmasi hapus.

## Daftar Isi Kasus

<table>
<thead>
  <tr>
    <th>
      File
    </th>
    
    <th>
      Isi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-index">
        item-index
      </a>
    </td>
    
    <td>
      Halaman utama — tabel data + kontrol modal visibility
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-add">
        item-add
      </a>
    </td>
    
    <td>
      Modal Tambah data (form baru)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-edit">
        item-edit
      </a>
    </td>
    
    <td>
      Modal Edit data (form ubah)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-detail">
        item-detail
      </a>
    </td>
    
    <td>
      Modal Detail data (lihat read-only)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-delete">
        item-delete
      </a>
    </td>
    
    <td>
      Modal Konfirmasi Hapus
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/pinia-store">
        pinia-store
      </a>
    </td>
    
    <td>
      Pinia store — state global untuk data yang dibuka banyak komponen
    </td>
  </tr>
</tbody>
</table>

## Data Model & Service API

Asumsikan endpoint REST sederhana:

<table>
<thead>
  <tr>
    <th>
      Method
    </th>
    
    <th>
      Endpoint
    </th>
    
    <th>
      Keterangan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        GET
      </code>
    </td>
    
    <td>
      <code>
        /api/items
      </code>
    </td>
    
    <td>
      Daftar semua data
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        POST
      </code>
    </td>
    
    <td>
      <code>
        /api/items
      </code>
    </td>
    
    <td>
      Tambah data baru
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        GET
      </code>
    </td>
    
    <td>
      <code>
        /api/items/:id
      </code>
    </td>
    
    <td>
      Detail satu data
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        PUT
      </code>
      
       / <code>
        PATCH
      </code>
    </td>
    
    <td>
      <code>
        /api/items/:id
      </code>
    </td>
    
    <td>
      Ubah data
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        DELETE
      </code>
    </td>
    
    <td>
      <code>
        /api/items/:id
      </code>
    </td>
    
    <td>
      Hapus data
    </td>
  </tr>
</tbody>
</table>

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

**Penjelasan snippet fetch native:**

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

<table>
<thead>
  <tr>
    <th>
      Aspek CRUD
    </th>
    
    <th>
      Halaman Wiki
    </th>
    
    <th>
      Keterangan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Perbandingan gaya API
    </td>
    
    <td>
      <a href="/concepts/learning/options-api-vs-composition">
        options-api-vs-composition
      </a>
    </td>
    
    <td>
      Options API vs Composition API lengkap
    </td>
  </tr>
  
  <tr>
    <td>
      Composition API detail
    </td>
    
    <td>
      <a href="/concepts/learning/composition-api">
        composition-api
      </a>
    </td>
    
    <td>
      <code>
        setup()
      </code>
      
      , <code>
        <script setup>
      </code>
      
      , composables
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktivitas state
    </td>
    
    <td>
      <a href="/concepts/learning/reactivity-fundamentals">
        reactivity-fundamentals
      </a>
    </td>
    
    <td>
      <code>
        ref
      </code>
      
      , <code>
        reactive
      </code>
      
      , <code>
        computed
      </code>
      
      , <code>
        watch
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Lifecycle fetch data
    </td>
    
    <td>
      <a href="/concepts/learning/lifecycle-hooks">
        lifecycle-hooks
      </a>
    </td>
    
    <td>
      <code>
        created
      </code>
      
      /<code>
        onMounted
      </code>
      
       untuk fetch awal
    </td>
  </tr>
  
  <tr>
    <td>
      Pola fetch API
    </td>
    
    <td>
      <a href="/concepts/learning/data-fetching-patterns">
        data-fetching-patterns
      </a>
    </td>
    
    <td>
      REST, fetch native, <code>
        $fetch
      </code>
      
      , useFetch
    </td>
  </tr>
  
  <tr>
    <td>
      Komunikasi parent-child
    </td>
    
    <td>
      <a href="/concepts/learning/component-events">
        component-events
      </a>
    </td>
    
    <td>
      <code>
        $emit
      </code>
      
      , <code>
        defineEmits
      </code>
      
      , <code>
        v-model:show
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Props validasi
    </td>
    
    <td>
      <a href="/concepts/learning/props">
        props
      </a>
    </td>
    
    <td>
      Deklarasi props, type, default, required
    </td>
  </tr>
  
  <tr>
    <td>
      Modal portal
    </td>
    
    <td>
      <a href="/concepts/learning/teleport-dynamic-components">
        teleport-dynamic-components
      </a>
    </td>
    
    <td>
      <code>
        <teleport>
      </code>
      
       untuk popup di body
    </td>
  </tr>
  
  <tr>
    <td>
      SFC structure
    </td>
    
    <td>
      <a href="/concepts/learning/single-file-components">
        single-file-components
      </a>
    </td>
    
    <td>
      <code>
        <template>
      </code>
      
      , <code>
        <script>
      </code>
      
      , <code>
        <style>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      State global (Pinia)
    </td>
    
    <td>
      <a href="/concepts/learning/pinia-state-management">
        pinia-state-management
      </a>
    </td>
    
    <td>
      Store global untuk data yang dibuka banyak komponen
    </td>
  </tr>
  
  <tr>
    <td>
      HTTP client (Axios)
    </td>
    
    <td>
      <a href="/concepts/learning/axios-interceptors">
        axios-interceptors
      </a>
    </td>
    
    <td>
      Instance Axios + interceptor auth & error handling
    </td>
  </tr>
</tbody>
</table>

## Catatan Penting (Pitfall)

1. **Options API**: deklarasikan semua properti state di `data()` (termasuk placeholder `null`/`''`) agar Vue membuatnya reaktif. Tidak boleh menambahkan properti baru ke `this` di luar `data()` dan mengharapkannya reaktif.
2. **Composition API**: gunakan `.value` pada `ref` di dalam `<script>`, namun di `<template>` auto-unwrap otomatis.
3. **Teleport**: modal diletakkan di `<teleport to="body">` supaya tidak terpotong oleh `overflow: hidden` atau `z-index` induk.
4. **v-model:show**: gunakan `modelValue` prop + `emit('update:show', ...)` agar modal bisa dikendalikan dari induk.
5. **Fetch di watch**: saat `show` atau `itemId` berubah, panggil ulang `loadItem()` agar data segar saat modal dibuka.
