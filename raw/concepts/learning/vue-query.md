# TanStack Vue Query — Cache Server State dengan queryKey

> 

## TanStack Vue Query — Cache Server State (#48 tanstack-query)

> **Urutan baca**: #48 tanstack-query dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13g. API Calls (Tahap 2).
> Sebelumnya: #47 apollo → [graphql-with-vue](/concepts/learning/graphql-with-vue) · Berikutnya: #49 forms → [forms-validation](/concepts/learning/forms-validation) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa butuh library untuk fetch data, bukan fetch biasa?**`fetch` memang mudah — tapi coba ingat: loading state, cache, tombol refresh,
mencegah double-fetch, state basi saat kembali ke halaman... semuanya Anda
tulis sendiri, tiap komponen, dan gaya bisa beda-beda lagi. Vue Query mengambil
alih pekerjaan repetitif itu: data pernah diambil? pakai dulu dari cache;
kapan harus fetch ulang? ada aturannya. Inilah wujud "komponen + routing +
state management" era modern: **server state** punya pengelola sendiri
(lihat [pinia-state-management](/concepts/learning/pinia-state-management) untuk client state).

`@tanstack/vue-query` (dulu "Vue Query") adalah library **server state**: fetching, caching, sinkronisasi, dan update data dari server. Halaman ini mencakup: kenapa perlu (vs fetch manual di `onMounted`), instalasi di Nuxt 4, API `useQuery` lengkap (`queryKey`, `queryFn`, `staleTime`/`gcTime`, `enabled`, `select`, `placeholderData`), `useMutation` + invalidation + optimistic update, pola invalidasi, SSR/hydration, kapan **tidak** memakainya (vs `useAsyncData`), pitfall, quick reference, dan best practices.

---

## A. Masalah yang Diselesaikan

### A.1 Server State ≠ Client State

Mengutip dokumentasi resmi, server state itu **persisten di lokasi yang tidak Anda kuasai**, diakses secara asinkron, **dimiliki bersama** (bisa diubah pihak lain), dan bisa menjadi **tidak sinkron**. Server state menuntut jawaban untuk daftar ini: caching, dedupe banyak request jadi satu, background refetch, tahu kapan data basi, update secepat mungkin, pagination/lazy loading, garbage collection, dan memoisasi hasil (structural sharing).

Client state (form, UI toggle, theme) berbeda — itu milik Vue dan [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

### A.2 Pola Manual Tanpa Library

```vue
<script setup>
import { ref, onMounted } from 'vue'
const todos = ref([]), loading = ref(true), error = ref(null)

onMounted(async () => {                       // lihat [[lifecycle-hooks]]
  loading.value = true
  try {
    todos.value = await fetch('/api/todos').then(r => r.json())
  } catch (e) { error.value = e }
  finally { loading.value = false }
})
</script>
```

Yang **tidak** terselesaikan oleh pola di atas:

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Fetch manual
    </th>
    
    <th>
      <code>
        useQuery
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Cache hasil
    </td>
    
    <td>
      Tidak ada — buka tab/layar lain = fetch ulang
    </td>
    
    <td>
      Ada, per <code>
        queryKey
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dedupe 2 komponen minta resource sama
    </td>
    
    <td>
      2 request
    </td>
    
    <td>
      1 request, 2 pembaca
    </td>
  </tr>
  
  <tr>
    <td>
      Data basi → refetch otomatis
    </td>
    
    <td>
      Manual (<code>
        refetch
      </code>
      
       sendiri)
    </td>
    
    <td>
      <code>
        staleTime
      </code>
      
       + auto refetch saat mount/focus/reconnect
    </td>
  </tr>
  
  <tr>
    <td>
      Stale-while-revalidate
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Tampil data lama, segarkan di background
    </td>
  </tr>
  
  <tr>
    <td>
      Refetch saat window difokuskan
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      <code>
        refetchOnWindowFocus
      </code>
      
       (default aktif)
    </td>
  </tr>
  
  <tr>
    <td>
      Retry gagal
    </td>
    
    <td>
      Manual
    </td>
    
    <td>
      3× exponential backoff (default)
    </td>
  </tr>
  
  <tr>
    <td>
      Setelah mutasi, list ikut update
    </td>
    
    <td>
      Panggil fetch ulang manual
    </td>
    
    <td>
      <code>
        invalidateQueries({ queryKey })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Memory
    </td>
    
    <td>
      State menumpuk di komponen
    </td>
    
    <td>
      <code>
        gcTime
      </code>
      
       garbage collect
    </td>
  </tr>
  
  <tr>
    <td>
      Status halus
    </td>
    
    <td>
      <code>
        loading
      </code>
      
       saja
    </td>
    
    <td>
      <code>
        isPending
      </code>
      
       vs <code>
        isFetching
      </code>
      
       vs <code>
        isError
      </code>
      
       vs <code>
        isSuccess
      </code>
    </td>
  </tr>
</tbody>
</table>

### A.3 Contoh Dasar

```vue
<script setup>
import { useQuery } from '@tanstack/vue-query'

const { isPending, isError, data, error } = useQuery({
  queryKey: ['todos'],
  queryFn: () => fetch('/api/todos').then(r => r.json()),
})
</script>

<template>
  <span v-if="isPending">Loading...</span>
  <span v-else-if="isError">Error: {{ error.message }}</span>
  <ul>
    <li v-for="todo in data" :key="todo.id">{{ todo.title }}</li>
  </ul>
</template>
```

---

## B. Instalasi di Nuxt 4

### B.1 Paket

```bash
npm i @tanstack/vue-query
# devtools (opsional)
npm i @tanstack/vue-query-devtools
```

Inisialisasi dasar (app Vue murni / Vite):

```js
import { VueQueryPlugin } from '@tanstack/vue-query'
app.use(VueQueryPlugin)
```

Dengan konfigurasi global:

```js
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,   // 5 menit dianggap segar
      gcTime: 10 * 60 * 1000,     // 10 menit inactive lalu dibuang
      refetchOnWindowFocus: false,// matikan kalau tidak relevan
      retry: 1,
    },
    mutations: { retry: 0 },
  },
})

app.use(VueQueryPlugin, { queryClient })
```

### B.2 Plugin Nuxt 4 (SSR: QueryClient per-request + hydrate)

Dari guide SSR resmi Vue Query (disesuaikan Nuxt 4). Simpan sebagai `plugins/vue-query.ts`:

```ts
import type { DehydratedState, VueQueryPluginOptions } from '@tanstack/vue-query'
import {
  VueQueryPlugin,
  QueryClient,
  hydrate,
  dehydrate,
} from '@tanstack/vue-query'
import { defineNuxtPlugin, useState } from '#imports'

export default defineNuxtPlugin((nuxt) => {
  const vueQueryState = useState<DehydratedState | null>('vue-query')

  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 5000 } },
  })
  const options: VueQueryPluginOptions = { queryClient }

  nuxt.vueApp.use(VueQueryPlugin, options)

  if (import.meta.server) {
    nuxt.hooks.hook('app:rendered', () => {
      vueQueryState.value = dehydrate(queryClient)
    })
  }

  if (import.meta.client && vueQueryState.value !== null) {
    hydrate(queryClient, vueQueryState.value)
  }
})
```

Poin kritis:

- **QueryClient dibuat di dalam handler plugin** → satu instance per request di server. Satu instance global bersama = state bocor antar user (aturan sama dengan `useState` di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
- **dehydrate di hook app:rendered** — setelah HTML dirender, cache di-serialize ke `useState('vue-query')` (payload Nuxt).
- **hydrate di client** — cache terisi sebelum komponen mount, jadi tidak ada flash loading / refetch ganda.
- Prefetch dilakukan per halaman dengan `onServerPrefetch(async () => { await suspense() })`.

### B.3 Caveat Server vs Client

<table>
<thead>
  <tr>
    <th>
      Isu
    </th>
    
    <th>
      Perilaku
    </th>
    
    <th>
      Mitigasi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        gcTime
      </code>
      
       di server
    </td>
    
    <td>
      Default <code>
        Infinity
      </code>
      
       (menjaga cache hidup → boros memori)
    </td>
    
    <td>
      Set <code>
        gcTime
      </code>
      
       kecil di server, atau panggil <code>
        queryClient.clear()
      </code>
      
       setelah dehydrate
    </td>
  </tr>
  
  <tr>
    <td>
      Query error saat SSR
    </td>
    
    <td>
      <strong>
        Tidak ikut dehydrate
      </strong>
      
       → klien anggap belum pernah dimuat (loading state)
    </td>
    
    <td>
      Pakai <code>
        queryClient.query()
      </code>
      
       manual + handle error untuk render error page
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        staleTime: 0
      </code>
      
       (default)
    </td>
    
    <td>
      Query dianggap basi sejak <code>
        dataUpdatedAt
      </code>
      
       server → refetch lagi saat hydrate
    </td>
    
    <td>
      Naikkan <code>
        staleTime
      </code>
      
       bila markup di-cache di CDN
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        suspense()
      </code>
      
       query disabled
    </td>
    
    <td>
      <strong>
        Memblok render
      </strong>
      
       di server
    </td>
    
    <td>
      Jangan await <code>
        suspense()
      </code>
      
       bila <code>
        enabled
      </code>
      
       false
    </td>
  </tr>
  
  <tr>
    <td>
      Query client-only
    </td>
    
    <td>
      <code>
        server: false
      </code>
      
       di <code>
        useAsyncData
      </code>
      
       / <code>
        enabled: false
      </code>
    </td>
    
    <td>
      Tangani <code>
        isPending
      </code>
      
       sendiri
    </td>
  </tr>
</tbody>
</table>

### B.4 Devtools

```bash
npm i @tanstack/vue-query-devtools
```

```vue
<script setup>
import { VueQueryDevtools } from '@tanstack/vue-query-devtools'
</script>
<template>
  <h1>App</h1>
  <VueQueryDevtools />          <!-- floating mode; hanya dibundel saat development -->
</template>
```

Opsi: `initialIsOpen`, `buttonPosition` (`bottom-right` default), `position`, `client`, `theme` (`system` default), `errorTypes` (simulasi error), `shadowDOMTarget`. Alternatif: integrasi ke Vue Devtools resmi lewat `app.use(VueQueryPlugin, { enableDevtoolsV6Plugin: true })`.

---

## C. `useQuery` — API Lengkap

### C.1 Signature & Overload

```ts
useQuery(options, queryClient?)
useQuery(options: MaybeRefOrGetter<UseQueryOptions>, queryClient?)
```

- `options` boleh **objek biasa**, **ref**, atau **getter reaktif** `() => ({ ... })`.
- Argumen kedua `queryClient` opsional — bila tidak diisi, memakai client dari `VueQueryPlugin`.
- Overload `DefinedInitialQueryOptions` (ada `initialData`) → `data` tidak pernah `undefined`; overload tanpa `initialData` → `data` bisa `undefined`.

**Reaktivitas opsi (penting, dari docs):**

- `queryKey` reaktif lewat `ref`, getter, atau elemen key berupa `ref`.
- `enabled` reaktif otomatis (ref / plain / getter).
- Opsi lain dibaca **sekali** bila di-pass sebagai nilai biasa; tetap reaktif bila berupa `ref`/`computed`.
- Bila **seluruh options** adalah getter `() => ({...})`, semua isi objek ikut re-evaluasi.

```vue
<script setup>
import { useQuery } from '@tanstack/vue-query'
const props = defineProps({ id: Number, staleTime: Number })

const { data } = useQuery(() => ({
  queryKey: ['post', props.id],
  queryFn: () => fetchPost(props.id),
  staleTime: props.staleTime,     // ikut reaktif karena seluruh options getter
}))
</script>
```

### C.2 `queryKey` — Desain Kunci Cache

Aturan: **array di level atas**, serializable via `JSON.stringify`, dan **unik untuk data itu**.

```js
useQuery({ queryKey: ['todos'], ... })                       // list, sederhana
useQuery({ queryKey: ['todo', 5], ... })                     // 1 entitas
useQuery({ queryKey: ['todo', 5, { preview: true }], ... })  // + opsi
useQuery({ queryKey: ['todos', { status: 'done', page: 1 }], ... })
```

**Hashing deterministik**: urutan properti objek **tidak** berpengaruh — `['todos', { status, page }]` dianggap sama dengan `['todos', { page, status }]` (dan key berisi `undefined` juga dianggap sama). Tapi **urutan elemen array berpengaruh**: `['todos', status, page]` ≠ `['todos', page, status]`.

**Semua dependensi variabel WAJIB masuk key:**

```ts
import type { Ref } from 'vue'

function useTodos(todoId: Ref<string>) {
  return useQuery({
    queryKey: ['todos', todoId],              // ref ditaruh langsung di array
    queryFn: () => fetchTodoById(todoId.value),
  })
}
```

Kenapa: key bertindak sebagai **dependency** query. Variabel yang berubah tapi tidak ada di key → cache tidak pernah miss dengan benar, refetch otomatis tidak terjadi, dan data dua screen bisa tidak konsisten.

Hierarki yang disarankan (untuk invalidasi berjenjang):

```js
['todos']                                  // prefix → semua list todos
['todos', { status: 'done' }]              // filtered
['todos', { status: 'done' }, { page: 2 }] // spesifik
['todo', 5]                                // detail
```

Baca juga catatan `key` serupa pada `useAsyncData` Nuxt (bagian G) — konsepnya sama, beda pada invalidasi.

### C.3 `queryFn` — Signature & Context

```ts
queryFn: (context: QueryFunctionContext) => Promise<TQueryFnData>
// context: { queryKey, signal, meta }
```

```js
useQuery({
  queryKey: ['todos', { page }],
  queryFn: async ({ queryKey, signal, meta }) => {
    const [, { page }] = queryKey
    const res = await fetch(`/api/todos?page=${page}`, { signal })  // abort saat unmount
    if (!res.ok) throw new Error(`HTTP ${res.status}`)              // wajib throw utk isError
    return res.json()
  },
})
```

- **Error harus dilempar** (throw) — `fetch` yang hanya `!res.ok` tidak otomatis menghasilkan `isError`.
- `signal` = `AbortSignal` bawaan untuk membatalkan request.
- `skipToken` menonaktifkan query secara type-safe: `queryFn: postId != null ? () => fetchPost(postId) : skipToken`.

### C.4 Return Values

<table>
<thead>
  <tr>
    <th>
      Properti
    </th>
    
    <th>
      Tipe
    </th>
    
    <th>
      Arti
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        data
      </code>
    </td>
    
    <td>
      <code>
        TData | undefined
      </code>
    </td>
    
    <td>
      Hasil query (setelah <code>
        select
      </code>
      
       bila ada)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        error
      </code>
    </td>
    
    <td>
      <code>
        TError | null
      </code>
    </td>
    
    <td>
      Error terakhir (setelah retry habis)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        status
      </code>
    </td>
    
    <td>
      <code>
        'pending' | 'error' | 'success'
      </code>
    </td>
    
    <td>
      Status cache
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        isPending
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      Tidak ada data untuk ditampilkan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        isError
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      Fetch terakhir gagal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        isSuccess
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      Ada data sukses
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        isFetching
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      <strong>
        Ada request HTTP yang sedang jalan
      </strong>
      
       (bisa saat background)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        isLoading
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      <code>
        isPending && isFetching
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        isStale
      </code>
      
       / <code>
        isFresh
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      Data melewati <code>
        staleTime
      </code>
      
       atau belum
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        refetch()
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Paksa fetch ulang; return <code>
        Promise<{ data, error }>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        fetchStatus
      </code>
    </td>
    
    <td>
      <code>
        'fetching' | 'paused' | 'idle'
      </code>
    </td>
    
    <td>
      Status jaringan, terpisah dari <code>
        status
      </code>
      
       (cache)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        suspense()
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Dipakai untuk prefetch saat SSR: <code>
        await suspense()
      </code>
    </td>
  </tr>
</tbody>
</table>

Perbedaan kunci **isPending vs isFetching**:

- `isPending`: belum ada data → tampilkan skeleton.
- `isFetching`: ada request jalan (mis. background refetch) tapi data lama masih tampil → tampilkan indikator kecil, **jangan** ganti list dengan skeleton.

```vue
<span v-if="isPending">Memuat...</span>
<span v-else-if="isFetching">Menyegarkan...</span>
```

`status` digunakan saat butuh tiga cabang eksplisit:

```vue
<span v-if="status === 'pending'">Loading...</span>
<span v-else-if="status === 'error'">Error: {{ error.message }}</span>
<h1 v-else>{{ data.title }}</h1>
```

### C.5 Opsi Inti: `staleTime`, `gcTime`, Refetch

Dari **Important Defaults** dan guide **Caching**:

<table>
<thead>
  <tr>
    <th>
      Opsi
    </th>
    
    <th>
      Default
    </th>
    
    <th>
      Arti
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        staleTime
      </code>
    </td>
    
    <td>
      <code>
        0
      </code>
    </td>
    
    <td>
      Data <strong>
        langsung dianggap basi
      </strong>
      
       → tiap mount/focus/reconnect memicu refetch
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        gcTime
      </code>
      
       (dulu <code>
        cacheTime
      </code>
      
      )
    </td>
    
    <td>
      <code>
        5 menit
      </code>
    </td>
    
    <td>
      Query <strong>
        inactive
      </strong>
      
       (tanpa observer) → dihapus dari cache setelah durasi ini
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        refetchOnWindowFocus
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      Refetch saat window difokuskan (bila stale)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        refetchOnMount
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      Refetch saat komponen baru mount (bila stale)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        refetchOnReconnect
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      Refetch saat jaringan pulih
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        refetchInterval
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      Polling periodik (independen dari <code>
        staleTime
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        retry
      </code>
    </td>
    
    <td>
      <code>
        3
      </code>
      
       (exponential backoff)
    </td>
    
    <td>
      Gagal → coba lagi 3× sebelum <code>
        isError
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        structuralSharing
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      Referensi data dipertahankan bila isi tidak berubah
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        placeholderData
      </code>
    </td>
    
    <td>
      <code>
        undefined
      </code>
    </td>
    
    <td>
      Data sementara sebelum query pertama selesai
    </td>
  </tr>
</tbody>
</table>

Pola `staleTime`:

```js
staleTime: 0                          // selalu segar (default) → refetch storm bila banyak mount
staleTime: 2 * 60 * 1000              // 2 menit dianggap fresh, tidak ada refetch
staleTime: Infinity                   // tak pernah refetch otomatis; invalidateQueries tetap bekerja
staleTime: 'static'                   // tak pernah refetch BAHKAN saat di-invalidate
```

Pembedaan `'static'` vs `Infinity` (v5): keduanya mencegah refetch berbasis staleness, tetapi `'static'` lebih ketat — `invalidateQueries()` tidak berpengaruh padanya, dan `refetchOnMount`/`refetchOnWindowFocus`/`refetchOnReconnect` bernilai `"always"` juga diblokir. Pakai `'static'` untuk data yang mustahil berubah selama app jalan (feature flag boot, permission, tabel referensi).

**Siklus hidup cache (guide Caching, default staleTime: 0 + gcTime 5 menit):**

1. Komponen pertama mount `['todos']` → hard loading, request jaringan.
2. Selesai → data di-cache, langsung dianggap basi.
3. Komponen kedua mount key sama → **data cache tampil segera**, lalu tetap fetch ulang di background; keduanya `isFetching` berubah bersama.
4. Semua observer unmount → timer `gcTime` mulai.
5. Sebelum `gcTime` habis, ada mount lagi → cache dipakai, background refresh.
6. Tidak ada observer selama `gcTime` → query dihapus (garbage collected).

### C.6 Dependent Query & `enabled`

```vue
<script setup>
import { useQuery } from '@tanstack/vue-query'
const props = defineProps({ postId: Number | undefined })

const { data, isLoading, isError, error } = useQuery({
  queryKey: ['post', props.postId],
  queryFn: () => fetchPost(props.postId),
  enabled: () => props.postId != null,     // getter reaktif
})
</script>

<template>
  <span v-if="props.postId == null">Pilih postingan</span>
  <span v-else-if="isLoading">Loading...</span>
  <span v-else-if="isError">Error: {{ error.message }}</span>
  <h1 v-else>{{ data?.title }}</h1>
</template>
```

Catatan docs: untuk query yang bisa disabled, pakai **isLoading** (bukan `isPending`) — `isPending` tetap `true` selama query disabled, sehingga spinner muncul padahal belum ada niat memuat.

`skipToken` = alternatif type-safe:

```js
import { skipToken, useQuery } from '@tanstack/vue-query'

useQuery(() => {
  const postId = props.postId
  return {
    queryKey: ['post', postId],
    queryFn: postId != null ? () => fetchPost(postId) : skipToken,
  }
})
```

`refetch()` tidak berfungsi selama `queryFn` = `skipToken` — bila butuh trigger manual, pakai `enabled: false`.

### C.7 `select` — Transformasi Tanpa Mengubah Cache

```js
const { data, isPending, isError, error } = useQuery({
  queryKey: ['posts'],
  queryFn: fetchPosts,
  select: (posts) => posts.length,     // cache tetap menyimpan Post[] penuh
})
```

`select` berjalan di level komponen: nilai tersimpan tidak berubah, `data` lokal berupa hasil transformasi. Cocok untuk turunan ringan; transformasi berat/punya efek samping jangan di sini.

### C.8 `placeholderData` vs `keepPreviousData`

```vue
<script setup>
import { ref } from 'vue'
import { keepPreviousData, useQuery } from '@tanstack/vue-query'

const page = ref(0)
const { data, isPlaceholderData, isError, error } = useQuery({
  queryKey: ['posts', page],
  queryFn: () => fetchPosts(page.value),
  placeholderData: keepPreviousData,      // tampilkan data halaman sebelumnya
})
</script>

<template>
  <span v-if="isError">Error: {{ error.message }}</span>
  <template v-else>
    <ul><li v-for="p in data" :key="p.id">{{ p.title }}</li></ul>
    <button :disabled="isPlaceholderData" @click="page++">Berikutnya</button>
  </template>
</template>
```

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      <code>
        placeholderData
      </code>
      
       (default <code>
        undefined
      </code>
      
      )
    </th>
    
    <th>
      <code>
        keepPreviousData
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Peran
    </td>
    
    <td>
      Data sementara <strong>
        sebelum query pertama
      </strong>
      
       selesai
    </td>
    
    <td>
      Data query <strong>
        sebelumnya
      </strong>
      
       tetap tampil saat key berubah
    </td>
  </tr>
  
  <tr>
    <td>
      Saat key berganti
    </td>
    
    <td>
      kosong → loading
    </td>
    
    <td>
      data lama tetap ada
    </td>
  </tr>
  
  <tr>
    <td>
      Deteksi
    </td>
    
    <td>
      <code>
        isPlaceholderData === true
      </code>
    </td>
    
    <td>
      <code>
        isPlaceholderData === true
      </code>
      
       juga
    </td>
  </tr>
  
  <tr>
    <td>
      Kasus
    </td>
    
    <td>
      skeleton ringan
    </td>
    
    <td>
      paginasi/filters (anti-kedip)
    </td>
  </tr>
</tbody>
</table>

Nilai lain: `initialData` (+ `initialDataUpdatedAt`) untuk menanam data dari query lain:

```js
useQuery({
  queryKey: ['post', props.postId],
  queryFn: () => fetchPost(props.postId),
  initialData: () => queryClient.getQueryData(['posts'])?.find(p => p.id === props.postId),
  initialDataUpdatedAt: () => queryClient.getQueryState(['posts'])?.dataUpdatedAt,
})
```

`initialDataUpdatedAt` membuat pengukuran `staleTime` dihitung dari waktu data list diambil (bukan dari "sekarang").

---

## D. `useMutation`

### D.1 Signature, State, dan `mutate` vs `mutateAsync`

```ts
useMutation(options, queryClient?)
// options boleh objek / ref / getter
```

State: `idle` (`isIdle`) → `pending` (`isPending`) → `success` (`isSuccess`) / `error` (`isError`). Field: `data`, `error`, `variables`, `submittedAt`, `reset()`, `mutate`, `mutateAsync`, `isPaused`.

```vue
<script setup>
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import axios from 'axios'

const queryClient = useQueryClient()

const addMutation = useMutation({
  mutationFn: (newTodo) => axios.post('/todos', newTodo),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
})

function onAdd() {
  addMutation.mutate('Item', {
    onError: (error) => console.error('Gagal menambah:', error),   // callback per-panggilan
  })
}
</script>

<template>
  <div v-if="addMutation.isPending.value">Menambahkan...</div>
  <div v-else>
    <div v-if="addMutation.isError.value">Terjadi kesalahan: {{ addMutation.error.value.message }}</div>
    <button @click="onAdd">Tambah</button>
  </div>
</template>
```

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      <code>
        mutate(vars, cb?)
      </code>
    </th>
    
    <th>
      <code>
        mutateAsync(vars, cb?)
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Return
    </td>
    
    <td>
      <code>
        void
      </code>
    </td>
    
    <td>
      <code>
        Promise<TData>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Untuk
    </td>
    
    <td>
      trigger + callback di opsi
    </td>
    
    <td>
      <code>
        await
      </code>
      
      , <code>
        try/catch
      </code>
      
      , <code>
        Promise.all
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Error
    </td>
    
    <td>
      diarahkan ke <code>
        onError
      </code>
    </td>
    
    <td>
      <strong>
        melempar
      </strong>
      
       → wajib <code>
        try/catch
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Callback per-panggilan
    </td>
    
    <td>
      <code>
        onSuccess
      </code>
      
      /<code>
        onError
      </code>
      
      /<code>
        onSettled
      </code>
      
       argumen ke-2
    </td>
    
    <td>
      sama
    </td>
  </tr>
</tbody>
</table>

**Callback dua level** (dari reference v5): hook-level (lewat `options`) fire untuk **setiap** pemanggilan; per-call (argumen ke-2 `mutate`) fire hanya untuk panggilan terakhir. Callback per-panggilan **tidak jalan bila komponen unmount sebelum mutasi selesai**.

```js
useMutation({
  mutationFn: addTodo,
  onSuccess: () => { /* selalu jalan pertama */ },
})
mutate(todo, {
  onSuccess: () => { /* jalan kedua, hanya panggilan terakhir & komponen masih mount */ },
})
```

`mutateAsync` cocok bila butuh semua promise:

```js
try {
  await Promise.all(todos.map(t => mutation.mutateAsync(t)))
} catch (e) { console.error(e) }
// bila tiap mutasi bisa gagal independen → Promise.allSettled
```

Callback boleh return `Promise` → di-`await` sebelum callback berikutnya (`onSuccess` → `onSettled` berurutan).

### D.2 Invalidation — Menyegarkan Query Setelah Mutasi

```js
const queryClient = useQueryClient()

useMutation({
  mutationFn: addTodo,
  onSuccess: async () => {
    await queryClient.invalidateQueries({ queryKey: ['todos'] })
    // atau beberapa: Promise.all([...invalidate(['todos']), ...invalidate(['reminders'])])
  },
})
```

Mekanisme `invalidateQueries`:

1. Query ditandai **stale** (menimpa konfigurasi `staleTime`).
2. Bila query sedang aktif dirender `useQuery`, ia **di-refetch di background**.

Karena `invalidateQueries` melakukan **prefix matching**, `['todos']` mencocokkan `['todos']`, `['todos', { page: 1 }]`, dst. `await` promise-nya bila ingin mutasi tetap `isPending` sampai refetch selesai (default: refetch berjalan asynchronous).

**Tabel pola invalidasi:**

<table>
<thead>
  <tr>
    <th>
      Skenario
    </th>
    
    <th>
      Pemanggilan
    </th>
    
    <th>
      Efek
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Semua query
    </td>
    
    <td>
      <code>
        invalidateQueries()
      </code>
    </td>
    
    <td>
      Seluruh cache jadi stale
    </td>
  </tr>
  
  <tr>
    <td>
      Semua list todos
    </td>
    
    <td>
      <code>
        invalidateQueries({ queryKey: ['todos'] })
      </code>
    </td>
    
    <td>
      Prefix match
    </td>
  </tr>
  
  <tr>
    <td>
      Persis satu key
    </td>
    
    <td>
      <code>
        invalidateQueries({ queryKey: ['todos'], exact: true })
      </code>
    </td>
    
    <td>
      <code>
        ['todos', {page:1}]
      </code>
      
       <strong>
        tidak
      </strong>
      
       kena
    </td>
  </tr>
  
  <tr>
    <td>
      Filter spesifik
    </td>
    
    <td>
      <code>
        invalidateQueries({ queryKey: ['todos', { type: 'done' }] })
      </code>
    </td>
    
    <td>
      Hanya key yang cocok
    </td>
  </tr>
  
  <tr>
    <td>
      Granular
    </td>
    
    <td>
      <code>
        invalidateQueries({ predicate: q => ... })
      </code>
    </td>
    
    <td>
      Fungsi per <code>
        Query
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Setelah create todo
    </td>
    
    <td>
      <code>
        invalidateQueries({ queryKey: ['todos'] })
      </code>
      
       di <code>
        onSuccess
      </code>
      
      /<code>
        onSettled
      </code>
    </td>
    
    <td>
      List re-fetch
    </td>
  </tr>
  
  <tr>
    <td>
      Setelah update 1 entitas
    </td>
    
    <td>
      <code>
        invalidateQueries({ queryKey: ['todo', id] })
      </code>
    </td>
    
    <td>
      Detail + (bila key prefix dipakai) list
    </td>
  </tr>
  
  <tr>
    <td>
      Tanpa network
    </td>
    
    <td>
      <code>
        queryClient.setQueryData(key, updater)
      </code>
    </td>
    
    <td>
      Update lokal saja
    </td>
  </tr>
  
  <tr>
    <td>
      Batalkan refetch berjalan
    </td>
    
    <td>
      <code>
        queryClient.cancelQueries({ queryKey })
      </code>
    </td>
    
    <td>
      Wajib sebelum optimistic update
    </td>
  </tr>
  
  <tr>
    <td>
      Buang dari cache
    </td>
    
    <td>
      <code>
        queryClient.removeQueries({ queryKey })
      </code>
    </td>
    
    <td>
      Tidak refetch
    </td>
  </tr>
</tbody>
</table>

### D.3 Optimistic Update + Rollback

Dua pendekatan resmi (guide optimistic-updates):

**1. Lewat UI** (tanpa menyentuh cache) — pakai `variables` milik mutation selama `isPending`:

```vue
<script setup>
const addTodoMutation = useMutation({
  mutationFn: (newTodo) => axios.post('/api/data', { text: newTodo }),
  onSettled: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
})
const { isPending, variables, mutate, isError } = addTodoMutation
</script>

<template>
  <ul>
    <li v-for="todo in todos" :key="todo.id">{{ todo.text }}</li>
    <li v-if="isPending" style="opacity: .5">{{ variables }}</li>
    <li v-else-if="isError" style="color: red">
      {{ variables }} <button @click="mutate(variables)">Coba lagi</button>
    </li>
  </ul>
</template>
```

`variables` tidak dihapus saat error → masih bisa dipakai untuk tombol retry. Untuk akses lintas komponen, beri `mutationKey` lalu baca dengan `useMutationState({ filters: { mutationKey: ['addTodo'], status: 'pending' }, select: m => m.state.variables })`.

**2. Lewat cache (dengan rollback)** — `onMutate` mengembalikan konteks yang dikirim ke `onError`/`onSettled`:

```js
const queryClient = useQueryClient()

const updateMutation = useMutation({
  mutationFn: updateTodo,
  onMutate: async (newTodo) => {
    await queryClient.cancelQueries({ queryKey: ['todos'] })   // batalkan refetch berjalan
    const previousTodos = queryClient.getQueryData(['todos'])  // snapshot
    queryClient.setQueryData(['todos'], (old) => [...(old ?? []), newTodo])  // optimis
    return { previousTodos }                                    // → jadi onMutateResult
  },
  onError: (_err, _newTodo, onMutateResult) => {                // ROLLBACK
    queryClient.setQueryData(['todos'], onMutateResult?.previousTodos)
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: ['todos'] }), // selalu validasi ulang
})
```

Versi dengan `context.client` (guide memakai signature `(newTodo, context)` → `context.client.setQueryData(...)`): sama saja nilainya dengan `useQueryClient()`, hanya lebih eksplisit. **Tidak ada callback onCancel di v5** — pembatalan dilakukan eksplisit dengan `await ...cancelQueries(...)` di `onMutate`, dan fungsi rollback dikembalikan sebagai nilai `onMutate`.

`optimisticResponse` ala Apollo **tidak ada** di Vue Query — polanya selalu `setQueryData` manual.

### D.4 Opsi & Perilaku Lain

<table>
<thead>
  <tr>
    <th>
      Opsi
    </th>
    
    <th>
      Fungsi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        mutationFn(vars)
      </code>
    </td>
    
    <td>
      Wajib; <code>
        POST/PUT/DELETE
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        mutationKey
      </code>
    </td>
    
    <td>
      ID mutasi (untuk <code>
        useMutationState
      </code>
      
      , persist, global state)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onMutate(vars)
      </code>
    </td>
    
    <td>
      Snapshot + update optimis; return → <code>
        onMutateResult
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onSuccess(data, vars, onMutateResult, ctx)
      </code>
    </td>
    
    <td>
      Setelah sukses
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onError(err, vars, onMutateResult, ctx)
      </code>
    </td>
    
    <td>
      Setelah gagal (rollback di sini)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onSettled(data, err, vars, onMutateResult, ctx)
      </code>
    </td>
    
    <td>
      Sukses/gagal, tempat <code>
        invalidateQueries
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        retry
      </code>
    </td>
    
    <td>
      Default <strong>
        0
      </strong>
      
       (mutasi tidak di-retry otomatis)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        scope: { id }
      </code>
    </td>
    
    <td>
      Serialisasi mutasi dengan scope sama (antrean)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        meta
      </code>
    </td>
    
    <td>
      Data arbitrer
    </td>
  </tr>
</tbody>
</table>

Catatan penting dari docs: mutasi default berjalan **paralel**; untuk serial gunakan `scope.id` (mutasi berikutnya `isPaused` sampai antrean kosong).

---

## E. Kapan TIDAK Memakai Vue Query — Decision Table

Nuxt sudah membawa `useAsyncData`/`useFetch` yang menyelesaikan sebagian besar masalah (payload SSR, dedupe per key, refetch). Lihat [graphql-with-vue](/concepts/learning/graphql-with-vue) bagian F untuk perbandingan lintas gaya API.

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      <code>
        useAsyncData
      </code>
      
       / <code>
        useFetch
      </code>
      
       (Nuxt)
    </th>
    
    <th>
      Vue Query
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Ambil data sekali per halaman (SEO)
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       — bawaan, tanpa plugin
    </td>
    
    <td>
      Bisa, tapi butuh dehydrate/hydrate manual
    </td>
  </tr>
  
  <tr>
    <td>
      Banyak komponen baca resource sama
    </td>
    
    <td>
      Key bersama (<code>
        key: 'users'
      </code>
      
      ) + <code>
        useNuxtData
      </code>
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       — observer banyak, satu fetch
    </td>
  </tr>
  
  <tr>
    <td>
      Stale-while-revalidate / background refetch
    </td>
    
    <td>
      <code>
        refresh()
      </code>
      
       manual / <code>
        watch
      </code>
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       — <code>
        staleTime
      </code>
      
      , focus/reconnect
    </td>
  </tr>
  
  <tr>
    <td>
      Invalidation berjenjang setelah CRUD
    </td>
    
    <td>
      <code>
        refreshNuxtData(key)
      </code>
      
       (tahu semua key)
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       — prefix match
    </td>
  </tr>
  
  <tr>
    <td>
      Optimistic update
    </td>
    
    <td>
      Tidak ada bawaan
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       — <code>
        onMutate
      </code>
      
       + rollback
    </td>
  </tr>
  
  <tr>
    <td>
      Dedupe request navigasi
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       (payload per key, otomatis)
    </td>
    
    <td>
      Cache di client (perlu hydrate)
    </td>
  </tr>
  
  <tr>
    <td>
      Polling / refetchInterval
    </td>
    
    <td>
      Manual <code>
        setInterval
      </code>
      
       + <code>
        watch
      </code>
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       — <code>
        refetchInterval
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Retry + backoff
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Query GraphQL (normalized entity cache)
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Tidak juga → pakai Apollo
    </td>
  </tr>
  
  <tr>
    <td>
      Bobot & kompleksitas
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       (tanpa dependensi)
    </td>
    
    <td>
      +1 library + plugin
    </td>
  </tr>
  
  <tr>
    <td>
      Server state vs client state separation
    </td>
    
    <td>
      campur dengan payload
    </td>
    
    <td>
      <strong>
        Menang
      </strong>
      
       — konsep eksplisit
    </td>
  </tr>
</tbody>
</table>

**Aturan praktis:**

1. Halaman Nuxt standar, 1 request per halaman → `useAsyncData`/`useFetch`.
2. Data dipakai lintas komponen + butuh segar otomatis + ada banyak mutasi → **Vue Query**.
3. Backend GraphQL dengan kebutuhan sinkronisasi entitas → [graphql-with-vue](/concepts/learning/graphql-with-vue) (Apollo).
4. State klien (form, theme, auth token) → [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) / `useState` / Pinia — **bukan** Vue Query.

Vue Query **bisa dipakai bersama** `useAsyncData` (mis. `useAsyncData` untuk SSR-critical, Vue Query untuk data interaktif), tapi jangan menumpuk dua cache untuk resource yang sama tanpa alasan.

---

## F. SSR / Hydration Ringkas

- Server: prefetch dengan `onServerPrefetch(async () => { await suspense() })` (atau `queryClient.query(...)`), lalu `dehydrate(queryClient)` disimpan ke `useState('vue-query')` (lihat B.2).
- Client: `hydrate(queryClient, state)` — query yang sudah ada di cache **hanya ditimpa bila data lebih baru**; jika tidak, dilewati diam-diam.
- Hanya query **sukses** yang ikut dehydrate; query error dianggap belum pernah dimuat.
- Staleness dihitung dari `dataUpdatedAt` (waktu server) — `staleTime: 0` membuat hampir semua query di-refetch saat hydrate.
- Server: `gcTime` default `Infinity`; set non-`Infinity` berarti Anda bertanggung jawab membersihkan cache (panggil `queryClient.clear()` setelah dehydrate).
- `suspense()` query yang `enabled: false` selamanya → **memblok render di server**; beri guard.

Ini erat kaitannya dengan diskusi hydration di [lifecycle-hooks](/concepts/learning/lifecycle-hooks) dan aturan SSR Nuxt di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

---

## G. Perbandingan: Vue Query vs `useAsyncData`/`useFetch` vs Apollo Cache

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Vue Query
    </th>
    
    <th>
      <code>
        useAsyncData
      </code>
      
       / <code>
        useFetch
      </code>
    </th>
    
    <th>
      Apollo <code>
        InMemoryCache
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Paradigma
    </td>
    
    <td>
      Cache per <code>
        queryKey
      </code>
      
       (tidak ternormalisasi)
    </td>
    
    <td>
      Cache per <code>
        key
      </code>
      
       + payload Nuxt
    </td>
    
    <td>
      <strong>
        Normalized
      </strong>
      
       per entitas (<code>
        Todo:5
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Identitas data
    </td>
    
    <td>
      Array key yang Anda tentukan
    </td>
    
    <td>
      String key (auto dari URL/lokasi)
    </td>
    
    <td>
      <code>
        __typename
      </code>
      
       + <code>
        id
      </code>
      
       / <code>
        keyFields
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Update lintas komponen
    </td>
    
    <td>
      Ya, selama key sama/prefix
    </td>
    
    <td>
      Ya, selama key sama
    </td>
    
    <td>
      Ya, <strong>
        lintas query berbeda
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Refetch otomatis
    </td>
    
    <td>
      <code>
        staleTime
      </code>
      
       + focus/reconnect/mount
    </td>
    
    <td>
      <code>
        watch
      </code>
      
       / <code>
        refresh
      </code>
      
       manual
    </td>
    
    <td>
      <code>
        fetchPolicy
      </code>
      
       (<code>
        cache-and-network
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Invalidasi
    </td>
    
    <td>
      <code>
        invalidateQueries
      </code>
      
       prefix + <code>
        exact
      </code>
      
       + <code>
        predicate
      </code>
    </td>
    
    <td>
      <code>
        refreshNuxtData(key)
      </code>
    </td>
    
    <td>
      <code>
        refetchQueries
      </code>
      
       / <code>
        update
      </code>
      
       / entitas otomatis
    </td>
  </tr>
  
  <tr>
    <td>
      Mutasi
    </td>
    
    <td>
      <code>
        useMutation
      </code>
      
       + <code>
        onMutate
      </code>
      
       rollback
    </td>
    
    <td>
      <code>
        $fetch.post
      </code>
      
       + <code>
        refresh
      </code>
    </td>
    
    <td>
      <code>
        useMutation
      </code>
      
       + <code>
        optimisticResponse
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Real-time
    </td>
    
    <td>
      <code>
        refetchInterval
      </code>
      
       / SSE manual
    </td>
    
    <td>
      manual
    </td>
    
    <td>
      <code>
        useSubscription
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Status
    </td>
    
    <td>
      <code>
        isPending
      </code>
      
      /<code>
        isFetching
      </code>
      
      /<code>
        isError
      </code>
      
      /<code>
        isSuccess
      </code>
    </td>
    
    <td>
      <code>
        status
      </code>
      
      : <code>
        idle
      </code>
      
      |<code>
        pending
      </code>
      
      |<code>
        success
      </code>
      
      |<code>
        error
      </code>
    </td>
    
    <td>
      <code>
        loading
      </code>
      
      /<code>
        error
      </code>
      
      /<code>
        networkStatus
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      SSR
    </td>
    
    <td>
      Plugin + <code>
        dehydrate
      </code>
      
      /<code>
        hydrate
      </code>
    </td>
    
    <td>
      <strong>
        Otomatis
      </strong>
      
       (payload)
    </td>
    
    <td>
      <code>
        prefetch
      </code>
      
       + <code>
        __APOLLO_STATE__
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Retry
    </td>
    
    <td>
      Ya (default 3 query, 0 mutasi)
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Via link (retry link)
    </td>
  </tr>
  
  <tr>
    <td>
      Error throw di queryFn
    </td>
    
    <td>
      Wajib throw
    </td>
    
    <td>
      <code>
        error
      </code>
      
       ref dari <code>
        $fetch
      </code>
    </td>
    
    <td>
      <code>
        errorPolicy
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kerumutan
    </td>
    
    <td>
      Sedang
    </td>
    
    <td>
      <strong>
        Rendah
      </strong>
    </td>
    
    <td>
      Tinggi (konsep cache)
    </td>
  </tr>
  
  <tr>
    <td>
      Terbaik untuk
    </td>
    
    <td>
      Data interaktif sering dibaca ulang
    </td>
    
    <td>
      Halaman Nuxt / SEO
    </td>
    
    <td>
      Backend GraphQL
    </td>
  </tr>
</tbody>
</table>

---

## H. Pitfall / Kesalahan Umum

### 1. `queryKey` salah/mutable → cache tidak pernah hit

```js
// SALAH: objek baru tiap render dianggap key berbeda? TIDAK — hashing menormalkan
// TAPI elemen berupa objek tanpa serialisasi jelas (Date, class) membuat key tak stabil
useQuery({ queryKey: [{ filter }], ... })

// LEBIH BAHAYA: dependensi tidak masuk key
useQuery({ queryKey: ['todos'], queryFn: () => fetchTodos(userId) })   // userId hilang!
useQuery({ queryKey: ['todos', userId], queryFn: () => fetchTodos(userId.value) })  // BENAR
```

Gejala: dua user/tab memakai data yang sama persis, atau refetch tidak pernah terjadi saat parameter berubah.

### 2. Memutasi array `queryKey` (push/splice)

```js
const key = ['todos', { page: 1 }]
key.push(extra)                              // SALAH: mutasi in-place
useQuery({ queryKey: key, ... })             // key berubah diam-diam tanpa reaktivitas

useQuery({ queryKey: ['todos', page.value], ... })   // BENAR: array baru tiap evaluasi
// atau: queryKey: computed(() => ['todos', filters.value])
```

`queryKey` harus **immutable value**; buat baru setiap kali berubah agar watcher Vue mendeteksinya.

### 3. `staleTime: 0` (default) + banyak mount → refetch storm

```text
10 komponen mount dalam 1 detik, semua ['todos'] dengan staleTime 0
→ data tampil dari cache, tapi SEMUA memicu refetch background
```

Fix: set `staleTime` global yang masuk akal (`defaultOptions.queries.staleTime`), atau matikan `refetchOnWindowFocus` bila tidak relevan.

### 4. Memakai `data` sebelum mount / lupa `undefined`

```js
const { data } = useQuery({ queryKey: ['todos'], queryFn })
data.value.map(...)                 // SALAH: data.value undefined saat pending
data.value?.map(...) ?? []          // BENAR
```

`isPending`/`status === 'pending'` adalah penjaga resminya; alternatif `initialData` untuk menghindari `undefined`.

### 5. Query tak terbatas tanpa batas `gcTime`

Query dengan key unik per entitas (mis. `['todo', id]` untuk ratusan id) yang tidak pernah di-invalidasi menumpuk sampai `gcTime` (5 menit) lalu di-GC — masih membebani memori selama jendela itu. Fix: `gcTime` lebih pendek untuk query sekali-lihat, `removeQueries` setelah selesai, atau pertahankan `staleTime` panjang supaya tetap dipakai ulang.

### 6. Lupa memasukkan seluruh dependensi ke `queryKey`

```js
const search = ref(''), page = ref(1)
useQuery({
  queryKey: ['todos', page],                     // SALAH: search hilang
  queryFn: () => fetchTodos({ search: search.value, page: page.value }),
})
useQuery({
  queryKey: ['todos', { search, page }],         // BENAR (ref di dalam objek key)
  queryFn: () => fetchTodos({ search: search.value, page: page.value }),
})
```

Tanpa itu, ganti `search` tidak menghasilkan entri cache baru → user melihat hasil lama.

### 7. `queryFn` tidak melempar error → `isError` tidak pernah `true`

```js
queryFn: async () => {
  const res = await fetch('/api/todos')
  return res.json()                    // 500 pun dianggap "sukses" (body error JSON)
}
queryFn: async ({ signal }) => {
  const res = await fetch('/api/todos', { signal })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)   // BENAR
  return res.json()
}
```

Juga: `retry` default 3 berarti error baru terlihat setelah beberapa detik — atur `retry: 1` bila UI harus cepat menampilkan gagal.

### 8. `enabled: false` + `isPending` → spinner selamanya

`isPending` `true` selama query disabled. Pakai `isLoading` (`isPending && isFetching`) untuk state memuat, atau render cabang "belum ada input" terlebih dulu.

### 9. Invalidasi key tidak cocok (exact vs prefix)

```js
invalidateQueries({ queryKey: ['todos'] })                 // kena ['todos', {page:1}]
invalidateQueries({ queryKey: ['todos'], exact: true })    // hanya ['todos'] persis
useQuery({ queryKey: ['Todos'], ... })                     // beda huruf besar-kecil = beda key!
```

Key case-sensitive dan harus konsisten di seluruh aplikasi — pertimbangkan query key factory.

### 10. Mutasi sukses tapi list tidak berubah

`invalidateQueries` tidak dipanggil, atau dipanggil tanpa `await` sehingga Anda membaca state sebelum refresh selesai. Letakkan di `onSettled` (fire baik sukses maupun gagal) dan `await` promise-nya bila urutan penting.

---

## I. Quick Reference

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Signature ringkas
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        useQuery(options, client?)
      </code>
    </td>
    
    <td>
      <code>
        { data, error, isPending, isError, isSuccess, isFetching, isLoading, status, refetch, ... }
      </code>
    </td>
    
    <td>
      <code>
        options
      </code>
      
       objek/ref/getter
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryKey
      </code>
    </td>
    
    <td>
      <code>
        readonly unknown[]
      </code>
    </td>
    
    <td>
      Array wajib; hashing deterministik; urutan array berpengaruh
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryFn
      </code>
    </td>
    
    <td>
      <code>
        ({ queryKey, signal, meta }) => Promise<T>
      </code>
    </td>
    
    <td>
      Harus <code>
        throw
      </code>
      
       saat gagal
    </td>
  </tr>
  
  <tr>
    <td>
      Opsi query utama
    </td>
    
    <td>
      <code>
        enabled
      </code>
      
      , <code>
        staleTime
      </code>
      
      , <code>
        gcTime
      </code>
      
      , <code>
        placeholderData
      </code>
      
      , <code>
        select
      </code>
      
      , <code>
        refetchOnWindowFocus
      </code>
      
      , <code>
        refetchInterval
      </code>
      
      , <code>
        retry
      </code>
      
      , <code>
        initialData
      </code>
      
      , <code>
        initialDataUpdatedAt
      </code>
    </td>
    
    <td>
      <code>
        staleTime: 'static'
      </code>
      
       = anti-invalidate
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        skipToken
      </code>
    </td>
    
    <td>
      sentinel ganti <code>
        queryFn
      </code>
    </td>
    
    <td>
      Type-safe disable; <code>
        refetch()
      </code>
      
       tidak berfungsi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useMutation(options, client?)
      </code>
    </td>
    
    <td>
      <code>
        { mutate, mutateAsync, isPending, isError, isSuccess, data, error, variables, reset, ... }
      </code>
    </td>
    
    <td>
      State: idle/pending/success/error
    </td>
  </tr>
  
  <tr>
    <td>
      Callback mutasi
    </td>
    
    <td>
      <code>
        onMutate
      </code>
      
       → return ke <code>
        onError
      </code>
      
      /<code>
        onSettled
      </code>
    </td>
    
    <td>
      Argumen ke-2 <code>
        mutate
      </code>
      
       = callback per-panggilan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryClient.invalidateQueries({ queryKey, exact?, predicate? })
      </code>
    </td>
    
    <td>
      → <code>
        Promise
      </code>
    </td>
    
    <td>
      Prefix match; menandai stale + refetch aktif
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryClient.setQueryData(key, updater)
      </code>
    </td>
    
    <td>
      lokal
    </td>
    
    <td>
      Tanpa network (optimistic/patch)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryClient.cancelQueries({ queryKey })
      </code>
    </td>
    
    <td>
      batalkan
    </td>
    
    <td>
      Wajib sebelum update optimis
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryClient.getQueryData(key)
      </code>
    </td>
    
    <td>
      snapshot
    </td>
    
    <td>
      Untuk rollback
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryClient.removeQueries
      </code>
      
       / <code>
        clear()
      </code>
    </td>
    
    <td>
      buang
    </td>
    
    <td>
      Cleanup server setelah dehydrate
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        dehydrate(client)
      </code>
      
       / <code>
        hydrate(client, state)
      </code>
    </td>
    
    <td>
      SSR
    </td>
    
    <td>
      Hanya query sukses ikut dehydrate
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        VueQueryPlugin
      </code>
      
       + <code>
        QueryClient
      </code>
    </td>
    
    <td>
      <code>
        app.use(VueQueryPlugin, { queryClient })
      </code>
    </td>
    
    <td>
      Nuxt: plugin per-request
    </td>
  </tr>
  
  <tr>
    <td>
      Devtools
    </td>
    
    <td>
      <code>
        <VueQueryDevtools />
      </code>
      
       dari <code>
        @tanstack/vue-query-devtools
      </code>
    </td>
    
    <td>
      Hanya bundel saat development
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        mutationKey
      </code>
      
       + <code>
        useMutationState
      </code>
    </td>
    
    <td>
      baca status mutasi lintas komponen
    </td>
    
    <td>
      Untuk optimistic UI lintas komponen
    </td>
  </tr>
</tbody>
</table>

---

## J. Best Practices

1. **Set staleTime global yang wajar** (5–60 detik atau lebih) — menekan refetch storm dan membuat pengalaman "instant" tanpa mengorbankan kesegaran.
2. **Rancang queryKey berjenjang** — `['resource', filterObj]`; semua dependensi fungsi query **wajib** ada di key; jangan mutasi array key.
3. **Immutability key** — objek key baru (`computed`/getter), bukan `push`/edit in-place.
4. **Bedaan isPending vs isFetching** di UI — skeleton vs indikator refresh; data lama tetap tampil selama background refetch.
5. **queryFn wajib melempar error** dan memakai `signal` untuk pembatalan; sesuaikan `retry` untuk kasus error klien (4xx jangan di-retry 3×).
6. **Invalidasi lewat onSettled** — menjamin cache disegarkan baik saat mutasi sukses maupun gagal; `await` bila urutan berpengaruh.
7. **Optimistic update wajib snapshot + rollback** — `cancelQueries` → `getQueryData` → `setQueryData` → return snapshot → pulihkan di `onError` → `invalidateQueries` di `onSettled`.
8. **Pakai placeholderData: keepPreviousData untuk paginasi/filter** — hilangkan kedip; tandai tombol dengan `isPlaceholderData`.
9. **enabled untuk dependent query**; jangan andalkan `isPending` (pakai `isLoading`) bila query bisa disabled.
10. **SSR Nuxt: QueryClient baru tiap request**, `dehydrate` setelah render, `hydrate` di client, `gcTime`/`queryClient.clear()` di server agar memori terkendali.
11. **Jangan pakai Vue Query untuk state klien** (form, theme, token) — itu domain `ref`/`useState`/Pinia (rujuk [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
12. **Kalau hanya butuh fetch per halaman + payload SSR**, `useAsyncData`/`useFetch` lebih sederhana — lihat tabel keputusan bagian E.
13. **Aktifkan devtools saat debugging** cache/invalidasi; pastikan devtools tidak masuk production bundle.

---

## Sumber

Di-fetch sebelum menulis halaman ini:

- [https://tanstack.com/query/v5/docs/framework/vue/overview](https://tanstack.com/query/v5/docs/framework/vue/overview) — motivasi server state, daftar tantangan caching/dedupe/GC/structural sharing
- [https://tanstack.com/query/v5/docs/framework/vue/installation](https://tanstack.com/query/v5/docs/framework/vue/installation) — `npm i @tanstack/vue-query`, `VueQueryPlugin`, pemakaian `<script setup>`
- [https://tanstack.com/query/v5/docs/framework/vue/reference/functions/useQuery](https://tanstack.com/query/v5/docs/framework/vue/reference/functions/useQuery) — overload (defined/undefined `initialData`), reaktivitas `queryKey`/`enabled`, contoh `select`, `skipToken`, `keepPreviousData`, `initialDataUpdatedAt`
- [https://tanstack.com/query/v5/docs/framework/vue/reference/functions/useMutation](https://tanstack.com/query/v5/docs/framework/vue/reference/functions/useMutation) — signature, callback per-panggilan vs hook-level, contoh invalidasi & optimistic rollback
- [https://tanstack.com/query/v5/docs/framework/vue/guides/query-keys](https://tanstack.com/query/v5/docs/framework/vue/guides/query-keys) — array key, hashing deterministik, urutan array, kewajiban dependensi di key
- [https://tanstack.com/query/v5/docs/framework/vue/guides/mutations](https://tanstack.com/query/v5/docs/framework/vue/guides/mutations) — state mutasi, `reset`, side-effect callbacks, `mutateAsync`, retry, persist, `scope`
- [https://tanstack.com/query/v5/docs/framework/vue/guides/query-invalidation](https://tanstack.com/query/v5/docs/framework/vue/guides/query-invalidation) — `invalidateQueries`, prefix match, `exact`, `predicate`
- [https://tanstack.com/query/v5/docs/framework/vue/guides/invalidations-from-mutations](https://tanstack.com/query/v5/docs/framework/vue/guides/invalidations-from-mutations) — pola invalidasi dari `onSuccess`
- [https://tanstack.com/query/v5/docs/framework/vue/guides/optimistic-updates](https://tanstack.com/query/v5/docs/framework/vue/guides/optimistic-updates) — dua pendekatan (`variables` di UI vs cache + rollback), `onMutate` → `onMutateResult`
- [https://tanstack.com/query/v5/docs/framework/vue/guides/caching](https://tanstack.com/query/v5/docs/framework/vue/guides/caching) — siklus hidup query, `gcTime` 5 menit, `staleTime` 0, background refetch, inactive queries
- [https://tanstack.com/query/v5/docs/framework/vue/guides/important-defaults](https://tanstack.com/query/v5/docs/framework/vue/guides/important-defaults) — default `staleTime`/`gcTime`/`retry`/`refetchOnWindowFocus`, `staleTime: 'static'` vs `Infinity`
- [https://tanstack.com/query/v5/docs/framework/vue/guides/ssr](https://tanstack.com/query/v5/docs/framework/vue/guides/ssr) — plugin Nuxt (dehydrate/hydrate via `useState`), `onServerPrefetch` + `suspense`, hanya query sukses ikut dehydrate, `gcTime: Infinity` di server, `queryClient.clear()`
- [https://tanstack.com/query/v5/docs/framework/vue/devtools](https://tanstack.com/query/v5/docs/framework/vue/devtools) — `@tanstack/vue-query-devtools`, `VueQueryDevtools`, `enableDevtoolsV6Plugin`
- [https://nuxt.com/docs/4.x/getting-started/data-fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching) — `useFetch`/`useAsyncData`/`$fetch`, key, reactive key, `watch`, `refresh`/`execute`, `status`, `lazy`/`server:false`
- [https://nuxt.com/docs/4.x/getting-started/state-management](https://nuxt.com/docs/4.x/getting-started/state-management) — `useState`, peringatan `export const state = ref()`, Pinia

Catatan URL (koreksi setelah verifikasi):

- `https://tanstack.com/query/v5/docs/framework/vue/useQuery` (tanpa `reference/functions/`) → **404**. Jalur benar: `/docs/framework/vue/reference/functions/useQuery` (dan `.../useMutation`).
- `https://tanstack.com/query/v5/docs/framework/vue/guides/invalidating-requests` → **404**; juga `/docs/guides/invalidating-requests` dan `/docs/framework/react/guides/invalidating-requests` → **404**. Jalur guide invalidasi yang valid di v5: `/docs/framework/vue/guides/query-invalidation` dan `/docs/framework/vue/guides/invalidations-from-mutations` (tercantum di atas).
- `https://tanstack.com/query/v5/docs/framework/vue/overview` sempat mengembalikan *transport error* pada percobaan pertama, lalu **valid** saat diulang (dicatat di sumber).
- Dokumentasi guides Vue Query tidak memiliki halaman `staleTime` tersendiri; default `staleTime`/`gcTime` dibahas di `guides/important-defaults` dan `guides/caching` (keduanya di-fetch).

## Related

- [graphql-with-vue](/concepts/learning/graphql-with-vue) — topik #47: Apollo Client, cache ternormalisasi, perbandingan GraphQL vs REST
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`/`computed` yang menopang `data`, `isPending`, `queryKey` reaktif; pemisahan state klien vs server
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — `onMounted` vs library fetch; `onServerPrefetch` untuk SSR Vue Query
- [error-handling](/concepts/learning/error-handling) — menampilkan `error` dari `useQuery`/`useMutation` di UI, pola retry
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #48 dari 82 topik, seksi 13g. API Calls (Tahap 2)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — jalur belajar Vue secara menyeluruh
- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — #43–#45 (`api-calls`, `api-styles`, `fetch`) · [axios-interceptors](/concepts/learning/axios-interceptors) — #46 axios
