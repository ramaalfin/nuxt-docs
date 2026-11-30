# Data Fetching Patterns

> 

## Data Fetching Patterns

> **Urutan baca**: #43 api-calls, #44 api-styles, #45 fetch dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13g. API Calls (Tahap 2).
> Sebelumnya: #42 options-api → [options-api-vs-composition](/concepts/learning/options-api-vs-composition) · Berikutnya: #46 axios → [axios-interceptors](/concepts/learning/axios-interceptors) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa mengambil data di Vue punya banyak sekali cara?**
Karena setiap era menambah lapisan: `fetch` native (dasar), axios (interceptor),
GraphQL (pertanyaan presisi), Vue Query (cache), `useAsyncData` Nuxt (SSR-aware).
Memilih tanpa paham perbedaannya = memakai palu untuk semua sekrup. Halaman ini
memetakan gaya-gaya itu dari yang paling primitif sampai paling terurus, dengan
alasan memilih masing-masing — sekaligus menjelaskan kenapa di AskVue
digabungkan beberapa sekaligus (dan kenapa itu bukan tumpukan ribet, melainkan
pembagian tugas yang jelas).

Tiga topik digabung di sini karena berjalan berurutan: **#43 api-calls** = *di mana* dan *kapan* memanggil API dari komponen Vue, **#44 api-styles** = *bentuk kontrak* API-nya (REST vs GraphQL vs RPC), **#45 fetch** = *alat* bawaan browser untuk mengeksekusinya (plus streaming `ReadableStream` yang dipakai AskVue untuk Pollinations).

## A. Kapan & Di Mana Fetch

### Tiga Kandidat Penempatan Fetch di Vue

```vue
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

// (1) FETCH DI onMounted — hanya jalan di browser
const data = ref(null)
const loading = ref(false)
const error = ref(null)
let controller

onMounted(async () => {
  controller = new AbortController()
  loading.value = true
  try {
    const res = await fetch('/api/posts', { signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    data.value = await res.json()
  } catch (err) {
    error.value = err
  } finally {
    loading.value = false
  }
})
onBeforeUnmount(() => controller?.abort())   // wajib: batalkan saat unmount
</script>

<template>
  <p v-if="loading">Loading...</p>
  <p v-else-if="error">Gagal: {{ error.message }}</p>
  <ul v-else-if="data"><li v-for="p in data" :key="p.id">{{ p.title }}</li></ul>
</template>
```

```vue
<script setup>
// (2) TOP-LEVEL await DI setup() — butuh <Suspense> sebagai induk
//     Vue melempar warning bila komponen async dipakai tanpa Suspense:
//     "<Suspense> ... an async default component ... requires a <Suspense> boundary"
import { ref } from 'vue'
const posts = ref(null)

const res = await fetch('/api/posts')        // setup menunggu di sini
posts.value = await res.json()
</script>

<template><li v-for="p in posts" :key="p.id">{{ p.title }}</li></template>
```

```vue
<script setup>
// (3) LEWAT COMPOSABLE — pola yang direkomendasikan docs Vue
import { usePosts } from '@/composables/usePosts'
const { data, error, loading, reload } = usePosts()
</script>
```

Composable = fungsi yang membungkus *stateful logic* agar bisa dipakai ulang. Docs Vue mencontohkan persis kasus ini (`useFetch` versi vanilla): `data` + `error` sebagai `ref`, dipanggil sinkron di `<script setup>`. Dua aturan penting dari dokumentasi composable:

- Composable hanya boleh dipanggil di `<script setup>` / `setup()`, **secara sinkron** — agar Vue tahu instance aktif (untuk mendaftarkan lifecycle hook & watcher yang auto-stop saat unmount). Satu-satunya tempat boleh `await` sebelum memanggil composable adalah `<script setup>` (compiler mengembalikan konteks instance).
- Efek samping yang menyentuh DOM (listener, dan secara tidak langsung fetch yang menulis state yang dirender) harus dipertimbangkan terhadap SSR: gunakan hook pasca-mount `onMounted()` yang **hanya dipanggil di browser**.

```ts
// composables/usePosts.ts — versi yang menerima URL reaktif (docs Vue, 3.3+)
import { ref, watchEffect, toValue, onScopeDispose } from 'vue'
import type { Ref } from 'vue'

export function usePosts(url: string | Ref<string> | (() => string)) {
  const data = ref(null)
  const error = ref(null)
  const loading = ref(false)
  let controller: AbortController | null = null

  watchEffect(() => {
    controller?.abort()                 // batalkan request sebelumnya
    controller = new AbortController()
    const current = controller          // snapshot — jangan baca setelah await
    data.value = null
    error.value = null
    loading.value = true

    fetch(toValue(url), { signal: current.signal })   // toValue() DI DALAM watchEffect
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => { data.value = json })
      .catch((err) => { if (err.name !== 'AbortError') error.value = err })
      .finally(() => { if (!current.signal.aborted) loading.value = false })
  })

  onScopeDispose(() => controller?.abort())
  return { data, error, loading }
}
```

`toValue(src)` (Vue 3.3) menormalkan ref/getter/string → nilai, dan **harus dipanggil di dalam** `watchEffect` agar dependensi reaktifnya ikut ter-track: ganti URL → efek re-run → refetch.

### Tabel Strategi: SSR, Loading, Caching

<table>
<thead>
  <tr>
    <th>
      Strategi
    </th>
    
    <th>
      Aman SSR?
    </th>
    
    <th>
      Loading state
    </th>
    
    <th>
      Caching / dedupe
    </th>
    
    <th>
      Kapan dipakai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        onMounted(() => fetch())
      </code>
    </td>
    
    <td>
      <strong>
        Tidak memakai SSR
      </strong>
      
       — tidak pernah jalan di server, HTML awal kosong
    </td>
    
    <td>
      Manual (<code>
        ref
      </code>
      
      )
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      Data butuh browser (scroll, geolocation); Nuxt <code>
        server: false
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Top-level <code>
        await
      </code>
      
       di <code>
        setup()
      </code>
      
       (wajib <code>
        <Suspense>
      </code>
      
      )
    </td>
    
    <td>
      Ya — server menunggu
    </td>
    
    <td>
      Implisit lewat <code>
        <Suspense>
      </code>
      
       + <code>
        <slot #fallback>
      </code>
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      Vue murni + router yang mendukung async component
    </td>
  </tr>
  
  <tr>
    <td>
      Composable vanilla (<code>
        ref
      </code>
      
       + <code>
        watchEffect
      </code>
      
      )
    </td>
    
    <td>
      Hanya bila dipanggil di server lewat <code>
        onServerPrefetch
      </code>
      
      /plugin
    </td>
    
    <td>
      Manual
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      SPA Vue + Vite, tanpa Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Nuxt <code>
          useFetch
        </code>
        
         / <code>
          useAsyncData
        </code>
      </strong>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — hasil masuk payload lalu di-hydrate
    </td>
    
    <td>
      <code>
        status
      </code>
      
       (<code>
        idle/pending/success/error
      </code>
      
      )
    </td>
    
    <td>
      Key + payload hydration
    </td>
    
    <td>
      Default di Nuxt 4
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt <code>
        $fetch
      </code>
      
       saja di <code>
        setup()
      </code>
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
      
       — server fetch sekali, client fetch ulang
    </td>
    
    <td>
      Manual
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      <strong>
        Hanya
      </strong>
      
       untuk interaksi berbasis event di client
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watch(source, cb)
      </code>
      
       + fetch
    </td>
    
    <td>
      Tergantung hook-nya
    </td>
    
    <td>
      Manual
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      Refetch saat input berubah (search, <code>
        route.params.id
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onServerPrefetch(() => fetch())
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Manual
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      Vue SSR polos tanpa Nuxt
    </td>
  </tr>
</tbody>
</table>

### Kenapa "Fetch di `onMounted`" Merusak SSR (Nuxt)

`onMounted` **tidak dipanggil saat render server** — hook ini hanya hidup di browser. Konsekuensinya, bukan error, melainkan SSR-nya jadi sia-sia:

1. HTML yang dikirim ke crawler berisi state awal (`null`, "Loading...") → SEO buruk, LCP lambat, *content flash* saat hydrate.
2. Data **tidak pernah masuk payload** `useNuxtApp().payload` → setelah hydrate browser harus fetch ulang → dua kerja (satu render server yang percuma + satu request jaringan nyata).
3. Kode lain di `<script setup>` yang membaca data saat komponen dibuat tetap melihat `undefined`, karena fetch baru mulai setelah DOM terpasang.
4. `<Suspense>` tidak tahu-menahu soal request ini → navigasi dianggap selesai padahal data belum ada.

```vue
<script setup>
// SALAH untuk halaman yang butuh SEO — server mengirim "Loading..."
const posts = ref(null)
onMounted(async () => { posts.value = await $fetch('/api/posts') })
</script>

<script setup>
// BENAR — server menunggu, data ikut terkirim di HTML + payload
const { data: posts, status } = await useFetch('/api/posts')
</script>
```

Pengecualian sah: data yang memang hanya ada di browser (token dari `localStorage`, hasil `window.matchMedia`, posisi scroll) — untuk itu `onMounted` justru tempatnya, lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks) dan pola sanitasi AskVue (DOMPurify di client).

## B. API Styles: REST vs GraphQL vs RPC (#44)

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      REST
    </th>
    
    <th>
      GraphQL
    </th>
    
    <th>
      RPC (JSON-RPC / gRPC-web / tRPC)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Paradigma
    </td>
    
    <td>
      Resource + HTTP verb
    </td>
    
    <td>
      Satu endpoint, query terdeklarasi
    </td>
    
    <td>
      <em>
        Action
      </em>
      
       / <em>
        function call
      </em>
    </td>
  </tr>
  
  <tr>
    <td>
      Bentuk request
    </td>
    
    <td>
      <code>
        GET /users/2
      </code>
    </td>
    
    <td>
      <code>
        POST /graphql
      </code>
      
       <code>
        { query, variables }
      </code>
    </td>
    
    <td>
      <code>
        POST /rpc/UserGet
      </code>
      
       <code>
        { id }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Bentuk response
    </td>
    
    <td>
      Selalu bentuk resource
    </td>
    
    <td>
      Persis seperti field yang diminta
    </td>
    
    <td>
      Hasil fungsi
    </td>
  </tr>
  
  <tr>
    <td>
      Over/under-fetching
    </td>
    
    <td>
      Sering (endpoint terlalu besar/kecil)
    </td>
    
    <td>
      Tidak ada (client pilih field)
    </td>
    
    <td>
      Tidak ada (kontrak per aksi)
    </td>
  </tr>
  
  <tr>
    <td>
      Versioning
    </td>
    
    <td>
      <code>
        /v1
      </code>
      
      , <code>
        /v2
      </code>
    </td>
    
    <td>
      Schema evolution (tambah field aman)
    </td>
    
    <td>
      Nama aksi baru
    </td>
  </tr>
  
  <tr>
    <td>
      Caching HTTP
    </td>
    
    <td>
      Bawaan (cache header, CDN)
    </td>
    
    <td>
      Rumit (perlu persisted query/CDN khusus)
    </td>
    
    <td>
      Rumit
    </td>
  </tr>
  
  <tr>
    <td>
      Navigasi <em>
        introspeksi
      </em>
    </td>
    
    <td>
      Perlu banyak round-trip
    </td>
    
    <td>
      Introspeksi + graph traversal
    </td>
    
    <td>
      Tidak ada
    </td>
  </tr>
  
  <tr>
    <td>
      Contoh di AskVue
    </td>
    
    <td>
      Wikipedia REST, ReqRes, Pollinations, Nominatim
    </td>
    
    <td>
      Rick and Morty GraphQL (topik #47 apollo)
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

**Kapan masing-masing cocok:**

- **REST** — default untuk resource CRUD klasik, public API, caching di CDN, dan saat konsumennya banyak klien tak dikenal. Ini yang dipakai mayoritas fitur AskVue.
- **GraphQL** — frontend butuh bentuk data yang berubah-ubah per layar, banyak relasi di-join dalam satu round-trip, atau tim punya satu graph schema yang dijaga ketat. Coincase: N+1 query, cache HTTP manual, ukuran payload tanpa disiplin.
- **RPC** — aksi bernuansa *command* (`sendInvoice`, `inviteUser`) yang tidak punya representasi resource jelas, atau end-to-end type-sharing (tRPC). gRPC-web butuh binary + tooling khusus.

```ts
// REST: resource-centric
const user = await fetch('https://reqres.in/api/users/2').then(r => r.json())

// GraphQL: satu POST, query menentukan bentuk response
const gql = await fetch('https://rickandmortyapi.com/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: `query ($id: ID!) { character(id: $id) { id name status } }`,
    variables: { id: 1 },
  }),
}).then(r => r.json())
// gql.data.character → { id, name, status } saja

// RPC / action-centric
const ok = await fetch('https://api.example.com/rpc/sendMessage', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ json: '2.0', method: 'sendMessage', params: { text: 'hi' }, id: 1 }),
}).then(r => r.json())
```

Detail implementasi GraphQL di Vue (Apollo Client, `useQuery`) masuk topik #47 apollo — lihat [graphql-with-vue](/concepts/learning/graphql-with-vue); tabel di atas cukup untuk memilih gaya API.

## C. Native `fetch` (#45)

### Opsi Permintaan

```ts
const res = await fetch('/api/todos', {
  method: 'POST',                       // default 'GET'
  headers: {                            // objek ATAU Headers instance
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`,
  },
  body: JSON.stringify({ title: 'Baca docs' }),  // stream; boleh string/FormData/Blob/URLSearchParams
  signal: controller.signal,            // AbortSignal untuk pembatalan
  credentials: 'same-origin',           // 'omit' | 'same-origin' (default) | 'include'
  mode: 'cors',                         // 'cors' | 'same-origin' | 'no-cors'
  cache: 'no-store',
  redirect: 'follow',
  keepalive: false,
})
```

Aturan body: `GET`/`HEAD` tidak boleh punya `body` (browser melempar error); request body adalah *stream* sehingga **satu Request hanya boleh dikirim sekali** — kalau perlu dua kali, panggil `request.clone()` lebih dulu.

### Model Error: `fetch` TIDAK Menolak pada 4xx/5xx

Ini kesalahan paling umum. `fetch()` hanya *reject* untuk **network error** (mati internet, DNS gagal, CORS ditolak). Respons `404`, `500`, `401` tetap *fulfilled* dengan `Response` berstatus error.

```ts
// SALAH — 500 dianggap sukses, .json() melempar SyntaxError yang menyesatkan
const res = await fetch('/api/posts')
const json = await res.json()          // 500 HTML → "Unexpected token < in JSON"

// BENAR — pola res.ok (status 200–299)
async function getJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) {
    let detail = ''
    try { detail = (await res.text()).slice(0, 200) } catch { /* body kosong */ }
    throw new Error(`HTTP ${res.status} ${res.statusText} — ${detail}`)
  }
  if (res.status === 204) return undefined as T
  const ct = res.headers.get('content-type') ?? ''
  if (!ct.includes('application/json')) {
    throw new TypeError(`Bukan JSON: ${ct}`)
  }
  return res.json() as Promise<T>
}
```

`res.ok` = `status` berada di rentang 200. `res.status` = kode numerik. Cek `content-type` sebelum `.json()` karena method body melempar exception bila formatnya tak cocok.

### Membatalkan Request: `AbortController`

```ts
let controller: AbortController | null = null

async function search(q: string) {
  controller?.abort()                       // batalkan yang lama
  controller = new AbortController()
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
      signal: controller.signal,
    })
    return await res.json()
  } catch (err) {
    if (err.name === 'AbortError') return   // pembatalan: BUKAN error
    throw err
  }
}
```

Pembatalan memicu `AbortError` (`DOMException` dengan `name === 'AbortError'`). Selalu tangani terpisah supaya tak muncul toast error palsu — pola ini dipakai di [error-handling](/concepts/learning/error-handling).

### Pola Timeout

`fetch` tidak punya opsi `timeout` bawaan. Dua cara:

```ts
// (a) AbortSignal.timeout() — modern, auto-abort setelah N ms
const res = await fetch('/api/slow', { signal: AbortSignal.timeout(5000) })
// error: TimeoutError (name === 'TimeoutError'), bukan AbortError

// (b) Gabungan timeout + cancel manual via AbortSignal.any (2023+)
const timeout = AbortSignal.timeout(5000)
const combined = AbortSignal.any([timeout, controller.signal])
const res2 = await fetch('/api/slow', { signal: combined })

// (c) Fallback untuk runtime lama
function fetchWithTimeout(url: string, ms: number, init: RequestInit = {}) {
  const c = new AbortController()
  const t = setTimeout(() => c.abort(), ms)
  return fetch(url, { ...init, signal: c.signal }).finally(() => clearTimeout(t))
}
```

### Guard Respons Basi (Stale Response) dengan Request ID

Balasan bisa datang tidak berurutan. Kunci dengan counter:

```ts
const data = ref(null)
let requestId = 0

async function load(id: number) {
  const mine = ++requestId                 // penanda request ini
  const res = await fetch(`/api/users/${id}`)
  const json = await res.json()
  if (mine !== requestId) return           // ada request lebih baru → buang
  data.value = json
}
```

Alternatif: selalu `abort()` request lama (bagian sebelumnya) — keduanya menyelesaikan masalah yang sama.

### Jebakan `fetch` Lain

- **Double fetch**: di Nuxt, `$fetch` di top-level `setup()` jalan **dua kali** (server untuk render HTML, client saat hydrate) karena tak ada mekanisme payload. Solusi: `useFetch`/`useAsyncData`, atau pindahkan ke handler event.
- **Double fetch pada watcher**: `watch(q, cb, { immediate: true })` **plus** memanggil `cb()` manual di bawahnya = dua request di awal. Pilih salah satu.
- Body **stream** tak bisa dibaca dua kali → `.json()` kedua pada `Response` yang sama melempar. Kloning dulu (`res.clone()`) bila body perlu dua konsumen (mis. caching service worker).
- `.json()` pada respons kosong (`204`, body `""`) melempar `SyntaxError`. Cek status dulu.
- `credentials` default `same-origin` — cookie tidak ikut untuk cross-origin kecuali `include` **dan** server mengirim `Access-Control-Allow-Credentials` + origin eksplisit (bukan `*`).

## D. Streaming: Token per Token dengan `ReadableStream`

Respons `fetch` berupa `ReadableStream`: `response.body` → `.getReader()` → loop `read()` sampai `done`. Inilah yang dipakai AskVue untuk **streaming jawaban Pollinations** (goal Tahap 2 di [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md)) — teks muncul sedikit demi sedikit alih-alih menunggu seluruh respons.

### Contoh Utuh: `<script setup>` Menampung Chunks

```vue
<script setup>
import { ref, onBeforeUnmount } from 'vue'

const prompt = ref('')
const output = ref('')          // ref<string> yang menumpuk tiap chunk
const status = ref('idle')      // idle | streaming | done | error
const error = ref(null)
let controller = null

async function send() {
  controller?.abort()
  controller = new AbortController()
  output.value = ''
  status.value = 'streaming'
  error.value = null

  try {
    const res = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai',
        messages: [{ role: 'user', content: prompt.value }],
        stream: true,
      }),
      signal: controller.signal,
    })
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)

    const reader = res.body.getReader()       // kunci stream ke reader ini
    const decoder = new TextDecoder()         // Uint8Array → string (UTF-8)

    while (true) {
      const { value, done } = await reader.read()
      if (done) break                         // stream selesai
      output.value += decoder.decode(value, { stream: true })  // akumulasi chunk
    }
    output.value += decoder.decode()          // flush sisa byte
    status.value = 'done'
  } catch (err) {
    if (err.name === 'AbortError') { status.value = 'done'; return }
    error.value = err
    status.value = 'error'
  }
}

function stop() { controller?.abort() }
onBeforeUnmount(() => controller?.abort())
</script>

<template>
  <textarea v-model="prompt" />
  <button @click="send" :disabled="status === 'streaming'">Kirim</button>
  <button @click="stop">Stop</button>
  <pre>{{ output }}</pre>
</template>
```

Kunci teknis:

- `reader.read()` mengembalikan `{ value: Uint8Array | undefined, done: boolean }` — `done: true` berarti tak ada data lagi.
- `TextDecoder` **wajib** dipakai (body = mentah bytes), dan `{ stream: true }` mencegah potongan karakter multibyte (emoji, aksara) terpotong di batas chunk. Pemanggilan terakhir tanpa opsi melakukan flush.
- Alternatif lebih ringkas: `for await (const chunk of res.body)` (ReadableStream iterable), atau `res.body.pipeThrough(new TextDecoderStream())` lalu iterasi.

### Bentuk Data: Raw Chunks vs SSE

Banyak endpoint LLM (gaya OpenAI) membungkus tiap baris sebagai **Server-Sent Events** berformat `data: {...}\n\n` di dalam body biasa. Parser kecil sudah cukup:

```ts
const decoder = new TextDecoder()
const reader = res.body.getReader()
let buffer = ''

while (true) {
  const { value, done } = await reader.read()
  if (done) break
  buffer += decoder.decode(value, { stream: true })

  const lines = buffer.split('\n')
  buffer = lines.pop() ?? ''               // sisa parsial → simpan untuk iterasi berikutnya

  for (const raw of lines) {
    const line = raw.trim()
    if (!line.startsWith('data:')) continue
    const payload = line.slice(5).trim()
    if (payload === '[DONE]') return
    const delta = JSON.parse(payload).choices?.[0]?.delta?.content ?? ''
    output.value += delta
  }
}
```

`buffer` + `lines.pop()` adalah pola wajib: satu chunk bisa berhenti di tengah-tengah JSON.

### Skeleton Composable `useChatStream`

```ts
// composables/useChatStream.ts
import { ref, onScopeDispose, type Ref } from 'vue'

export type StreamStatus = 'idle' | 'streaming' | 'done' | 'error'
export interface ChatMessage { role: 'user' | 'assistant'; content: string }

export interface UseChatStreamOptions {
  url: string
  buildBody?: (messages: ChatMessage[]) => unknown
  sse?: boolean            // true → parse baris "data: "
}

export function useChatStream(options: UseChatStreamOptions) {
  const content: Ref<string> = ref('')
  const status: Ref<StreamStatus> = ref('idle')
  const error: Ref<Error | null> = ref(null)

  let controller: AbortController | null = null

  async function send(messages: ChatMessage[]) {
    controller?.abort()
    controller = new AbortController()
    content.value = ''
    error.value = null
    status.value = 'streaming'

    try {
      const res = await fetch(options.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options.buildBody?.(messages) ?? { messages, stream: true }),
        signal: controller.signal,
      })
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })

        if (!options.sse) { content.value += chunk; continue }

        buffer += chunk
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data:')) continue
          const payload = line.slice(5).trim()
          if (payload === '[DONE]') continue
          try { content.value += JSON.parse(payload).choices?.[0]?.delta?.content ?? '' }
          catch { content.value += payload }   // server non-standar: pakai apa adanya
        }
      }
      status.value = 'done'
    } catch (err) {
      if (err.name === 'AbortError') { status.value = 'done'; return }
      error.value = err instanceof Error ? err : new Error(String(err))
      status.value = 'error'
    }
  }

  function stop() { controller?.abort() }
  onScopeDispose(stop)      // auto-stop saat composable owner unmount

  return { content, status, error, send, stop }
}
```

Pemakaian:

```vue
<script setup>
import { ref } from 'vue'
import { useChatStream } from '@/composables/useChatStream'

const messages = ref([{ role: 'user', content: 'Halo' }])
const { content, status, send, stop } = useChatStream({
  url: 'https://text.pollinations.ai/openai',
  sse: true,
})
</script>
```

### Backpressure & Pembatalan

- **Backpressure otomatis**: loop `await reader.read()` hanya mengambil chunk berikutnya setelah yang sekarang diproses. Bila konsumen lambat (render berat), stream menahan data di antrian internal sesuai *queuing strategy* (`highWaterMark`) — asal Anda tidak menampung seluruh respons ke memori.
- **Jangan buffer tanpa batas**: `output.value += ...` pada jawaban ratusan KB aman untuk teks, tetapi untuk data besar proseslah *incremental* (mis. tulis per baris) atau batasi panjang maksimum.
- **Pembatalan dua lapis**: `controller.abort()` membatalkan request/jaringan **dan** membuat `read()` yang tertunda melempar `AbortError`. Bila ingin berhenti membaca tanpa membatalkan koneksi, gunakan `reader.cancel()` lalu `reader.releaseLock()`.
- Setelah loop selesai, reader tetap "memegang" stream sampai `releaseLock()` — aman dibiarkan bila `Response` langsung dibuang, tapi `releaseLock()` membuatnya eksplisit.
- Abort di komponen: `onBeforeUnmount(() => controller?.abort())`, di composable: `onScopeDispose`.

### Perbandingan: `fetch` + `ReadableStream` vs `EventSource`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        fetch
      </code>
      
       + <code>
        ReadableStream
      </code>
    </th>
    
    <th>
      <code>
        EventSource
      </code>
      
       (SSE bawaan)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Method HTTP
    </td>
    
    <td>
      GET/POST/semua, body bebas
    </td>
    
    <td>
      <strong>
        GET saja
      </strong>
      
      , tanpa body
    </td>
  </tr>
  
  <tr>
    <td>
      Header kustom (<code>
        Authorization
      </code>
      
      )
    </td>
    
    <td>
      Bebas
    </td>
    
    <td>
      <strong>
        Tidak bisa
      </strong>
      
       (harus lewat cookie/query)
    </td>
  </tr>
  
  <tr>
    <td>
      Parsing
    </td>
    
    <td>
      Manual (<code>
        TextDecoder
      </code>
      
      , split <code>
        data:
      </code>
      
      )
    </td>
    
    <td>
      Otomatis (<code>
        onmessage
      </code>
      
      , <code>
        event.data
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Reconnect otomatis
    </td>
    
    <td>
      Tidak — bangun sendiri
    </td>
    
    <td>
      Ya, bawaan browser (<code>
        retry:
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Format
    </td>
    
    <td>
      Apapun (JSON lines, teks mentah, binary)
    </td>
    
    <td>
      Hanya format SSE
    </td>
  </tr>
  
  <tr>
    <td>
      Kontrol per item
    </td>
    
    <td>
      Penuh (bisa skip/pause)
    </td>
    
    <td>
      Terbatas
    </td>
  </tr>
  
  <tr>
    <td>
      Dipakai AskVue
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — Pollinations via POST
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Alternatif Nuxt
    </td>
    
    <td>
      <code>
        $fetch(url, { responseType: 'stream' })
      </code>
    </td>
    
    <td>
      <code>
        useEventSource
      </code>
      
       (VueUse)
    </td>
  </tr>
</tbody>
</table>

Contoh `EventSource` untuk melengkapi gambaran:

```ts
// hanya GET + tanpa header — karenanya Pollinations yang dibungkus POST memakai fetch
const es = new EventSource('/api/tokens')
es.onmessage = (e) => { output.value += e.data }
es.onerror = () => es.close()
// pastikan es.close() di onBeforeUnmount
```

## E. Mesin Status Loading/Error/Success + Retry

Pola 3-kondisi (visual) dengan empat nilai status, dibungkus composable:

```ts
// composables/useAsyncResource.ts
import { ref, onScopeDispose, type Ref } from 'vue'

export type ResourceStatus = 'idle' | 'loading' | 'success' | 'error'

export interface AsyncResourceOptions { immediate?: boolean; retries?: number }

export function useAsyncResource<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  opts: AsyncResourceOptions = {},
) {
  const data: Ref<T | undefined> = ref(undefined)
  const error: Ref<Error | null> = ref(null)
  const status: Ref<ResourceStatus> = ref(opts.immediate === false ? 'idle' : 'loading')

  let controller: AbortController | null = null

  async function load(): Promise<void> {
    controller?.abort()
    controller = new AbortController()
    status.value = 'loading'
    error.value = null
    try {
      data.value = await withRetry(fetcher, {
        retries: opts.retries ?? 0,
        signal: controller.signal,
      })
      status.value = 'success'
    } catch (err) {
      if (err.name === 'AbortError') return
      error.value = err instanceof Error ? err : new Error(String(err))
      status.value = 'error'
    }
  }

  function reset() {
    controller?.abort()
    data.value = undefined
    error.value = null
    status.value = 'idle'
  }

  if (opts.immediate !== false) void load()
  onScopeDispose(() => controller?.abort())

  return {
    data, error, status,
    isLoading: () => status.value === 'loading',
    load, reset,
  }
}
```

Retry dengan **exponential backoff + jitter**, hanya untuk permintaan idempoten (GET/HEAD):

```ts
interface RetryOptions { retries?: number; baseDelay?: number; signal?: AbortSignal }

const IDEMPOTENT = new Set(['GET', 'HEAD'])

async function withRetry<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  { retries = 3, baseDelay = 300, signal }: RetryOptions = {},
): Promise<T> {
  let lastErr: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    try {
      return await fn(signal ?? new AbortController().signal)
    } catch (err) {
      lastErr = err
      const status = (err as { status?: number }).status
      // jangan retry 4xx (kecuali 408/429) — pasti gagal lagi
      if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) throw err
      if (attempt === retries) break
      const delay = baseDelay * 2 ** attempt + Math.random() * 100   // jitter
      await new Promise((r) => setTimeout(r, delay))
    }
  }
  throw lastErr
}
```

`ofetch` (`$fetch` Nuxt) membangun pola ini bawaan: `retry`, `retryDelay`, `retryStatusCodes` default `408, 409, 425, 429, 500, 502, 503, 504`, dengan **default retry: 1 untuk GET saja** — metode `POST`/`PUT`/`PATCH`/`DELETE` tidak di-retry agar tak ada efek samping ganda. `ofetch` juga sudah **melempar error otomatis saat response.ok === false** (beda dengan native `fetch`).

## F. Nuxt 4: `useFetch` vs `useAsyncData` vs `$fetch` vs `useRequestFetch`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        $fetch
      </code>
      
       (ofetch)
    </th>
    
    <th>
      <code>
        useFetch
      </code>
    </th>
    
    <th>
      <code>
        useAsyncData
      </code>
    </th>
    
    <th>
      <code>
        useRequestFetch
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Bentuk
    </td>
    
    <td>
      Util global
    </td>
    
    <td>
      Composable (bungkus <code>
        useAsyncData
      </code>
      
       + <code>
        $fetch
      </code>
      
      )
    </td>
    
    <td>
      Composable serbaguna
    </td>
    
    <td>
      Turunan <code>
        $fetch
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dedupe per key
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya — key otomatis (URL + options + lokasi kode)
    </td>
    
    <td>
      Ya — argumen pertama sebagai key
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Key eksplisit
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        { key: 'x' }
      </code>
    </td>
    
    <td>
      <code>
        ('x', handler)
      </code>
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Payload hydration (SSR → client)
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
    </td>
    
    <td>
      Tidak (fungsinya forwarding header)
    </td>
  </tr>
  
  <tr>
    <td>
      Blokir navigasi (<code>
        <Suspense>
      </code>
      
      )
    </td>
    
    <td>
      Tidak ada mekanisme
    </td>
    
    <td>
      Ya (kecuali <code>
        lazy
      </code>
      
      )
    </td>
    
    <td>
      Ya (kecuali <code>
        lazy
      </code>
      
      )
    </td>
    
    <td>
      Ikut composable pemanggil
    </td>
  </tr>
  
  <tr>
    <td>
      Refetch saat ref berubah
    </td>
    
    <td>
      Manual
    </td>
    
    <td>
      <code>
        watch: [...]
      </code>
      
       / opsi reaktif
    </td>
    
    <td>
      <code>
        watch: [...]
      </code>
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        status
      </code>
      
       ref
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      <code>
        idle/pending/success/error
      </code>
    </td>
    
    <td>
      Sama
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Proxy header & cookie user saat SSR
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Otomatis (relative URL)
    </td>
    
    <td>
      Tidak, kecuali handler pakai <code>
        useRequestFetch
      </code>
    </td>
    
    <td>
      <strong>
        Ya, tugasnya itu
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan pakai
    </td>
    
    <td>
      Handler event di client (<code>
        POST
      </code>
      
       submit, aksi tombol)
    </td>
    
    <td>
      Fetch data awal halaman yang sederhana
    </td>
    
    <td>
      Query kompleks: multi-<code>
        $fetch
      </code>
      
      , SDK CMS GraphQL, resolver buatan sendiri
    </td>
    
    <td>
      <code>
        useAsyncData
      </code>
      
       yang butuh cookie/header user
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup lang="ts">
// $fetch — untuk interaksi SETELAH ada event (aman, sekali jalan)
async function submit() {
  await $fetch('/api/todos', { method: 'POST', body: { title: form.value } })
}

// useFetch — data awal halaman, otomatis aman SSR + payload
const { data: posts, status, error, refresh } = await useFetch('/api/posts')

// useAsyncData — gabungkan beberapa request jadi satu payload
const { data } = await useAsyncData('dashboard', async (_nuxt, { signal }) => {
  const [posts, profile] = await Promise.all([
    $fetch('/api/posts', { signal }),
    $fetch('/api/me', { signal }),
  ])
  return { posts, profile }
})

// useRequestFetch — teruskan cookie user ke API internal saat SSR
const requestFetch = useRequestFetch()
const { data: me } = await useAsyncData(() => requestFetch('/api/me'))
</script>
```

**Catatan penting dari docs Nuxt 4:**

- `await` pada `useFetch` **tidak** mengubah HTML hasil SSR (server selalu menunggu via `<Suspense>`); `await` hanya menentukan apakah kode sesudahnya boleh mengandalkan `data` dan apakah **navigasi client-side diblokir**. Tanpa `await`, tangani `status` sendiri.
- `lazy: true` (`useLazyFetch` / `useLazyAsyncData`) = navigasi tidak ditahan; `server: false` = fetch hanya di client (data baru tersedia **setelah hydrate**, `data` tetap `undefined` di dalam `<script setup>`).
- Key dibagikan antar komponen → `data`/`error`/`status` ikut berbagi referensi. Opsi `handler`, `transform`, `pick`, `deep`, `default`, `getCachedData` **wajib konsisten** untuk key yang sama; `server`, `lazy`, `immediate`, `dedupe`, `watch` boleh beda.
- `useFetch` dan `useAsyncData` adalah **nama reserved** (di-transform compiler) — jangan menamai fungsi sendiri begitu; pakai `createUseFetch` / `createUseAsyncData`. Jangan juga impor `useFetch` dari `@vueuse/core` di proyek Nuxt (hasilnya `string`, bukan JSON).
- **Payload** di-serialisasi dengan `devalue` (mendukung `Date`, `Map`, `Set`, `RegExp`, `ref`) untuk data antar server → client; data dari `server/api` memakai `JSON.stringify`. Bila `experimental.payloadExtraction` aktif, `getCachedData` default membaca `nuxtApp.payload.data[key]` saat hydrate.
- Rendering: di **universal rendering**, kode `setup()` berjalan di server *dan* diulang di client saat hydrate; di **client-side rendering** (`ssr: false`) tidak ada server yang menunggu. Detail di halaman rendering Nuxt (bagian Sumber).
- `fetch` native masih **sah** di Nuxt untuk: request dari handler event di client, request ke domain ketiga yang tak perlu ikut payload, sumber non-JSON (blob, stream gambar), dan kode yang memang client-only.

```ts
// Masih native fetch ketika: respons bukan JSON / butuh kontrol stream mentah
const blob = await fetch('https://reqres.in/api/users/2').then(r => r.blob())
const text = await fetch('https://text.pollinations.ai/prompt/halo').then(r => r.text())
```

### Tabel Keputusan Singkat: Alat Mana yang Dipakai

<table>
<thead>
  <tr>
    <th>
      Situasi
    </th>
    
    <th>
      Pilih
    </th>
    
    <th>
      Alasan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Data awal halaman, harus ada di HTML/SEO
    </td>
    
    <td>
      <code>
        useFetch
      </code>
    </td>
    
    <td>
      Server menunggu, payload ikut terkirim, key dedupe
    </td>
  </tr>
  
  <tr>
    <td>
      Data awal tapi jangan blokir navigasi
    </td>
    
    <td>
      <code>
        useLazyFetch
      </code>
      
       (<code>
        useFetch
      </code>
      
       + <code>
        lazy: true
      </code>
      
      )
    </td>
    
    <td>
      <code>
        status
      </code>
      
       diatur sendiri; <code>
        await
      </code>
      
       tidak menahan navigasi client
    </td>
  </tr>
  
  <tr>
    <td>
      Handler kompleks (multi-request, SDK CMS, GraphQL client)
    </td>
    
    <td>
      <code>
        useAsyncData(key, handler)
      </code>
    </td>
    
    <td>
      Bungkus <code>
        Promise.all
      </code>
      
      /SDK apa pun, satu payload
    </td>
  </tr>
  
  <tr>
    <td>
      Aksi berbasis event (submit tombol, mutasi)
    </td>
    
    <td>
      <code>
        $fetch
      </code>
    </td>
    
    <td>
      Tidak butuh payload/dedupe; lempar error non-2xx otomatis
    </td>
  </tr>
  
  <tr>
    <td>
      Hanya di browser (<code>
        server: false
      </code>
      
      ), data non-SEO
    </td>
    
    <td>
      <code>
        useFetch({ server: false, lazy: true })
      </code>
      
       atau native fetch
    </td>
    
    <td>
      Tak ada gunanya menunggu di server
    </td>
  </tr>
  
  <tr>
    <td>
      Bukan JSON / kontrol penuh atas stream (SSE, blob, unduhan)
    </td>
    
    <td>
      native <code>
        fetch
      </code>
      
       + <code>
        ReadableStream
      </code>
    </td>
    
    <td>
      <code>
        response.body.getReader()
      </code>
      
      , lihat bagian D
    </td>
  </tr>
  
  <tr>
    <td>
      Cookie/header user diteruskan saat SSR
    </td>
    
    <td>
      <code>
        useRequestFetch
      </code>
    </td>
    
    <td>
      Tugasnya itu; <code>
        useFetch
      </code>
      
       relatif URL juga otomatis
    </td>
  </tr>
</tbody>
</table>

### Server Routes Nitro: Proxy & CORS

Browser menolak fetch lintas origin tanpa izin server (CORS). Docs Nuxt `server` menunjukkan dua jalur keluar:

1. **Server route sebagai proxy** — taruh endpoint di `server/api/*` (`defineEventHandler`), lalu dari komponen panggil URL relatif. Request jadi same-origin (bebas CORS), dan rahasia (API key) tinggal di server:

```ts
// server/api/wiki/[term].ts — proxy ke API eksternal, key tak pernah sampai ke browser
export default defineEventHandler(async (event) => {
  const term = getRouterParam(event, 'term')
  const key = useRuntimeConfig().wikiApiKey          // rahasia → runtimeConfig, bukan kode/klien
  const data = await $fetch(`https://api.example.com/search?q=${encodeURIComponent(term)}`, {
    headers: { 'X-Api-Key': key },
  })
  return data                                          // json/text/html/stream — bebas dipilih Nitro
})
```

```vue
<script setup>
// komponen: same-origin, tanpa header CORS
const { data: hasil } = await useFetch(() => `/api/wiki/${encodeURIComponent(q.value)}`)
</script>
```

1. **Header CORS lewat routeRules** — bila memang harus melayani klien lain:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/api/**': { cors: true },        // menambahkan header CORS untuk semua route /api
    '/api/upload': { cors: true, headers: { 'Access-Control-Allow-Methods': 'GET,POST' } },
  },
})
```

Catatan: `routeRules` hanya mengatur **server Anda**; API pihak ketiga yang tidak mengirim `Access-Control-Allow-Origin` tetap tak bisa dipanggil langsung dari browser — proxy-kan lewat `server/api/*` (atau atur server aslinya).

### Pola Permintaan: Waterfall vs Paralel, Pagination, Optimistic UI

**Waterfall vs Promise.all** — tiga request berurutan yang tidak saling bergantung memboroskan RTT (tiap langkah menunggu penuh):

```ts
// SALAH: waterfall — 3 × RTT
const user = await $fetch('/api/me')
const posts = await $fetch('/api/posts')
const notifications = await $fetch('/api/notifications')

// BENAR: paralel — 1 × RTT
const [user, posts, notifications] = await Promise.all([
  $fetch('/api/me'),
  $fetch('/api/posts'),
  $fetch('/api/notifications'),
])
```

Di Nuxt, gabungkan paralel di dalam satu `useAsyncData` agar tetap satu payload + satu key:

```vue
<script setup lang="ts">
const { data, status } = await useAsyncData('dashboard', async (_nuxt, { signal }) => {
  const [user, posts] = await Promise.all([
    $fetch('/api/me', { signal }),
    $fetch('/api/posts', { signal }),
  ])
  return { user, posts }
})
</script>
```

Waterfall **hanya sah** bila data berikutnya benar-benar mengandung data sebelumnya (`posts` butuh `user.id` → filter di query, bukan dua round-trip kalau bisa digabung endpoint).

**Pagination** — dua gaya utama:

```ts
// (a) offset/page — cocok untuk useFetch reaktif
const page = ref(1)
const { data: hasil } = await useFetch('/api/users', {
  query: { page },            // ref → Nuxt watch otomatis saat `page` berubah
  watch: [page],
})

// (b) cursor/infinite — akumulasi di client, tanpa refetch data lama
const items = ref([]); const cursor = ref(null); const loading = ref(false)
async function loadMore() {
  if (loading.value) return
  loading.value = true
  try {
    const res = await $fetch('/api/items', { query: { cursor: cursor.value } })
    items.value.push(...res.data)          // akumulasi
    cursor.value = res.nextCursor ?? null  // null → habis
  } finally { loading.value = false }
}
// IntersectionObserver / v-intersect di footer list → loadMore()
```

**Optimistic UI (teaser)** — tampilkan hasil sebelum server mengonfirmasi, siapkan rollback:

```ts
async function toggleLike(post) {
  const prev = post.liked
  post.liked = !post.liked; post.likes += prev ? -1 : 1   // optimistis dulu
  try {
    await $fetch(`/api/posts/${post.id}/like`, { method: 'POST' })
  } catch (err) {
    post.liked = prev; post.likes += prev ? 1 : -1          // rollback
    throw err                                                // → handler error global
  }
}
```

Untuk pola yang lebih kuat (invalidate per-mutasi, retry, antrean offline) dibutuhkan lapisan cache klien — topik #48 tanstack-query → [vue-query](/concepts/learning/vue-query) (ringkas di bagian G).

### Contoh Lengkap Halaman dengan Status + Refresh

```vue
<script setup lang="ts">
const keyword = ref('')
const {
  data: users,
  status,
  error,
  refresh,
} = await useFetch(() => '/api/users', {
  query: { q: keyword.value },
  watch: [keyword],          // ubah keyword → refetch otomatis
  lazy: true,                // jangan blokir navigasi
})

function retry() { void refresh() }
</script>

<template>
  <input v-model="keyword" placeholder="Cari user..." />
  <p v-if="status === 'pending'">Memuat...</p>
  <p v-else-if="status === 'error'">
    Gagal: {{ error?.statusMessage ?? error }}
    <button @click="retry">Coba lagi</button>
  </p>
  <ul v-else-if="users">
    <li v-for="u in users.data" :key="u.id">{{ u.first_name }} {{ u.last_name }}</li>
  </ul>
</template>
```

## G. Caching & Invalidasi (topik #48 tanstack-query → [vue-query](/concepts/learning/vue-query))

Nuxt `useFetch`/`useAsyncData` menyediakan **dedupe per key + payload sekali-baca**, tetapi *bukan* cache klien yang hidup-lama: tidak ada `staleTime`, invalidasi per-mutasi, optimistik UI, atau pause saat offline.

Kebutuhan itu dipegang **TanStack Vue Query** (roadmap #48 tanstack-query; halaman `vue-query` **belum ada** di wiki):

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Nuxt <code>
        useAsyncData
      </code>
    </th>
    
    <th>
      Vue Query
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Dedupe request kembar
    </td>
    
    <td>
      Key
    </td>
    
    <td>
      <code>
        queryKey
      </code>
      
       + <code>
        queryHash
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Data awal dari server
    </td>
    
    <td>
      Payload
    </td>
    
    <td>
      <code>
        prefetchQuery
      </code>
      
       / hydration
    </td>
  </tr>
  
  <tr>
    <td>
      Fresh-while-stale
    </td>
    
    <td>
      <code>
        getCachedData
      </code>
      
       manual
    </td>
    
    <td>
      <code>
        staleTime
      </code>
      
       / <code>
        gcTime
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Invalidate setelah mutasi
    </td>
    
    <td>
      <code>
        refreshNuxtData(key)
      </code>
    </td>
    
    <td>
      <code>
        invalidateQueries({ queryKey })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Optimistik update
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      <code>
        setQueryData
      </code>
      
       + rollback
    </td>
  </tr>
  
  <tr>
    <td>
      Retry/backoff
    </td>
    
    <td>
      <code>
        retry
      </code>
      
       di ofetch
    </td>
    
    <td>
      <code>
        retry
      </code>
      
       bawaan + <code>
        retryDelay
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Polling/refetch on focus
    </td>
    
    <td>
      <code>
        watch
      </code>
      
       manual
    </td>
    
    <td>
      <code>
        refetchInterval
      </code>
      
      , <code>
        refetchOnWindowFocus
      </code>
    </td>
  </tr>
</tbody>
</table>

Prinsip pemilihan: data yang **dibutuhkan untuk render pertama** → `useFetch`; data yang **berinteraksi banyak** (tombol refresh, pagination, mutasi, form submit lalu invalidate) → Vue Query; aksi satu-kali tanpa state → `$fetch`.

## H. Pitfall / Kesalahan Umum

### 1. Fetch hanya di `onMounted` untuk halaman yang butuh SSR

```vue
<script setup>
const posts = ref(null)
onMounted(async () => { posts.value = await $fetch('/api/posts') })   // SALAH (Nuxt)
</script>

<script setup>
const { data: posts } = await useFetch('/api/posts')                  // BENAR
</script>
```

### 2. Lupa `res.ok` — error 500 dianggap data

```ts
const res = await fetch('/api/posts')
const list = await res.json()          // SALAH: 500 HTML → SyntaxError membingungkan
if (!res.ok) throw new Error(`HTTP ${res.status}`)   // BENAR: lempar lebih dulu
```

### 3. Tanpa pembatalan → race & memory leak

```ts
watch(id, async (v) => {                                // SALAH: request lama tetap jalan
  data.value = await fetch(`/api/items/${v}`).then(r => r.json())
})
watch(id, (v, _o, onCleanup) => {                       // BENAR
  const c = new AbortController()
  fetch(`/api/items/${v}`, { signal: c.signal })
    .then(r => r.json())
    .then(j => { data.value = j })
  onCleanup(() => c.abort())
})
```

### 4. Balasan paralel saling menimpa (race condition)

```ts
// SALAH: dua request paralel menulis data.value tanpa urutan terjamin
loadProfile(); loadSettings()   // yang terakhir selesai menang — bukan yang terbaru

// BENAR: request id
let seq = 0
async function guarded(loader) {
  const mine = ++seq
  const result = await loader()
  if (mine === seq) data.value = result
}
```

### 5. `.json()` pada body kosong / non-JSON

```ts
const res = await fetch('/api/logout', { method: 'POST' })
await res.json()                                   // SALAH: 204 / body "" → SyntaxError
const text = await res.text()
const json = text ? JSON.parse(text) : null        // BENAR
```

### 6. `Content-Type` salah → server baca body kosong

```ts
fetch('/api/login', {                               // SALAH: header tak ada, body jadi teks mentah
  method: 'POST', body: JSON.stringify(credentials),
})
fetch('/api/login', {                               // BENAR
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(credentials),
})
// Catatan: header Content-Type dilarang diubah bila mode: 'no-cors'
```

### 7. Menganggap JSON selalu tersedia

```ts
const ct = res.headers.get('content-type') ?? ''
if (!ct.includes('application/json')) {            // BENAR: cek dulu
  const html = await res.text()
  throw new TypeError(`Respons bukan JSON (${ct}): ${html.slice(0, 120)}`)
}
```

### 8. Retry pada permintaan non-idempoten

```ts
await withRetry(() => fetch('/api/pay', { method: 'POST', body }))  // SALAH: bisa dobel charge
// BENAR: retry hanya GET/HEAD, atau sertakan idempotency-key
if (IDEMPOTENT.has(method)) await withRetry(...)
```

### 9. `await` ganda pada `Response` yang sama

```ts
const res = await fetch('/api/file')
await res.json()      // SALAH kalau dipanggil lagi: body sudah terkonsumsi ("Body used")
const res2 = await fetch('/api/file')
const a = await res.clone().json()   // BENAR: klone sebelum dibaca dua kali
const b = await res.json()
```

### 10. Memanggil composable setelah `await` / di luar `setup`

```ts
onMounted(async () => { await something(); useFetch('/api/x') })   // SALAH: instance tak aktif
const { data } = useFetch('/api/x')                                // BENAR: sinkron di setup
// Alternatif: panggil composable dari dalam <script setup> setelah await — compiler memulihkan konteks
```

### 11. `await` hilang pada `fetch` — promise mengambang & state tak pernah terisi

```ts
// SALAH: tak ada await → error lewat tanpa tertangkap, `loading` langsung jadi false
function load() {
  loading.value = true
  fetch('/api/posts').then((r) => r.json()).then((j) => { data.value = j })
  loading.value = false          // berjalan SEBELUM respons datang
}

// BENAR: async/await + try/finally
async function load() {
  loading.value = true
  try {
    const r = await fetch('/api/posts')
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    data.value = await r.json()
  } finally {
    loading.value = false        // baru sekarang, setelah respons selesai
  }
}
```

Uncaught rejection dari promise yang tidak di-`await` muncul sebagai error di console (dan di Nuxt dapat memicu handler error global) tanpa konteks yang jelas.

### 12. Fetch client-only → hydration mismatch & `data` masih `undefined`

```vue
<script setup>
// SALAH: server:false / fetch di onMounted → server render "Loading...",
// lalu client mengisi data → teks berbeda (hydration mismatch), TTFB membingungkan
const { data } = await useFetch('/api/posts', { server: false })
</script>

<script setup>
// BENAR: data dirender identik di server & client
const { data, status } = await useFetch('/api/posts')   // server ikut fetch
</script>
```

Aturan: **nilai yang dirender harus dari sumber identik server & client**. Bila memang harus client-only, jangan merender hasilnya sebelum `status === 'success'` — pakai `<ClientOnly>` / `v-if="status === 'success'"` agar HTML server tidak menjanjikan isi yang belum ada (baca juga [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) bagian hydration).

### 13. Stream tak dibatasi → buffer memori tanpa batas

```ts
// SALAH: semua chunk ditampung tanpa batas — respons 500 MB membunuh tab
for await (const chunk of res.body) buffer += decoder.decode(chunk, { stream: true })

// BENAR: proses inkremental + batas keras
const MAX = 1_000_000                       // 1 juta karakter
let consumed = 0
for await (const chunk of res.body) {
  consumed += chunk.length
  if (consumed > MAX) { await reader.cancel(); throw new Error('Respons terlalu besar') }
  process(chunk)                             // tulis per baris / per item, jangan simpan semuanya
}
```

Sama untuk `output.value += chunk` pada composable streaming (bagian D): aman untuk jawaban teks biasa, tetapi tetap pasang limit + `reader.cancel()`/`controller.abort()` saat unmount.

### 14. CORS — fetch lintas origin ditolak sebelum respons terbaca

```ts
// SALAH: browser mengirim preflight lalu memblokir respons API pihak ketiga
const res = await fetch('https://api.example.com/data')   // TypeError: Failed to fetch
// (yang tolak adalah BROWSER klien; server asli mungkin sudah menjawab 200)

// BENAR (1): lewati server Anda — server route Nuxt jadi proxy (same-origin)
const res = await fetch('/api/proxy-data')

// BENAR (2): server asli mengirim CORS yang benar:
//   Access-Control-Allow-Origin: https://app.example.com   (bukan '*' bila credentials: include)
//   + Access-Control-Allow-Methods /-Headers sesuai kebutuhan, siapkan jawaban preflight OPTIONS
```

Ciri khas CORS: `error.response`/`res.status` tidak pernah ada — hanya `TypeError` tanpa detail. Jangan dispatch ke 404-handler; periksa dulu apakah URL lintas origin dan siapa yang harus mengizinkan. (Di axios, kondisi ini muncul sebagai `ERR_NETWORK` tanpa `error.response`, lihat [axios-interceptors](/concepts/learning/axios-interceptors).)

## I. Perbandingan

### Native `fetch` vs `$fetch` (ofetch) vs axios

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Native <code>
        fetch
      </code>
    </th>
    
    <th>
      <code>
        $fetch
      </code>
      
       / ofetch
    </th>
    
    <th>
      axios
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Bundling
    </td>
    
    <td>
      0 byte (bawaan)
    </td>
    
    <td>
      3 kB-ish, ada di Nuxt
    </td>
    
    <td>
      ±13 kB min+gzip
    </td>
  </tr>
  
  <tr>
    <td>
      Runtime
    </td>
    
    <td>
      Browser + Node 18+
    </td>
    
    <td>
      Browser, Node, workers
    </td>
    
    <td>
      Browser + Node (adapter)
    </td>
  </tr>
  
  <tr>
    <td>
      Error pada 4xx/5xx
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
      
       — harus <code>
        res.ok
      </code>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — otomatis throw, body di <code>
        error.data
      </code>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — reject, <code>
        error.response
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Parse JSON
    </td>
    
    <td>
      Manual <code>
        res.json()
      </code>
    </td>
    
    <td>
      Otomatis
    </td>
    
    <td>
      Otomatis <code>
        response.data
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Interceptor
    </td>
    
    <td>
      Tidak ada
    </td>
    
    <td>
      4 hook per panggilan (<code>
        onRequest
      </code>
      
       dsb.)
    </td>
    
    <td>
      <strong>
        Global
      </strong>
      
       request/response + <code>
        eject
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Retry bawaan
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya (<code>
        retry
      </code>
      
      , <code>
        retryStatusCodes
      </code>
      
      )
    </td>
    
    <td>
      Tidak (perlu plugin)
    </td>
  </tr>
  
  <tr>
    <td>
      Timeout
    </td>
    
    <td>
      <code>
        AbortSignal.timeout
      </code>
    </td>
    
    <td>
      Opsi <code>
        timeout
      </code>
    </td>
    
    <td>
      Opsi <code>
        timeout
      </code>
      
       (<code>
        ECONNABORTED
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Pembatalan
    </td>
    
    <td>
      <code>
        AbortController
      </code>
    </td>
    
    <td>
      <code>
        signal
      </code>
      
       + <code>
        AbortSignal.timeout
      </code>
    </td>
    
    <td>
      <code>
        signal
      </code>
      
       / <code>
        CancelToken
      </code>
      
       (legacy)
    </td>
  </tr>
  
  <tr>
    <td>
      Streaming
    </td>
    
    <td>
      <code>
        response.body
      </code>
    </td>
    
    <td>
      <code>
        responseType: 'stream'
      </code>
    </td>
    
    <td>
      Lewat adapter
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        baseURL
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
  </tr>
  
  <tr>
    <td>
      Payload hydration Nuxt
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       (lewat <code>
        useFetch
      </code>
      
      )
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Dipelajari di
    </td>
    
    <td>
      #45 fetch
    </td>
    
    <td>
      Nuxt default
    </td>
    
    <td>
      #46 axios → <a href="/concepts/learning/axios-interceptors">
        axios-interceptors
      </a>
    </td>
  </tr>
</tbody>
</table>

### REST vs GraphQL vs RPC

Lihat tabel bagian B. Ringkas: **REST** untuk resource + caching, **GraphQL** untuk graph relasi + kontrak field per klien, **RPC** untuk aksi/command bernuansa pemanggilan fungsi.

## J. Quick Reference

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Signature (ringkas)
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
        fetch(url, init)
      </code>
    </td>
    
    <td>
      <code>
        fetch(input: string | Request, init?: RequestInit): Promise<Response>
      </code>
    </td>
    
    <td>
      Default GET; reject hanya network error
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        init
      </code>
      
       utama
    </td>
    
    <td>
      <code>
        { method, headers, body, signal, credentials, mode, cache, redirect }
      </code>
    </td>
    
    <td>
      <code>
        body
      </code>
      
       dilarang di GET/HEAD
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        res.ok
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
      
       — status 200–299
    </td>
    
    <td>
      Wajib dicek manual
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        res.status
      </code>
      
       / <code>
        res.headers
      </code>
    </td>
    
    <td>
      <code>
        number
      </code>
      
       / <code>
        Headers
      </code>
    </td>
    
    <td>
      <code>
        headers.get('content-type')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        res.json()
      </code>
      
       / <code>
        .text()
      </code>
      
       / <code>
        .blob()
      </code>
      
       / <code>
        .formData()
      </code>
      
       / <code>
        .arrayBuffer()
      </code>
    </td>
    
    <td>
      <code>
        (): Promise<...>
      </code>
    </td>
    
    <td>
      Sekali pakai; <code>
        clone()
      </code>
      
       bila dobel
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        AbortController
      </code>
    </td>
    
    <td>
      <code>
        new AbortController()
      </code>
      
       → <code>
        signal
      </code>
      
      , <code>
        abort()
      </code>
    </td>
    
    <td>
      Throw <code>
        AbortError
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        AbortSignal.timeout(ms)
      </code>
    </td>
    
    <td>
      <code>
        AbortSignal
      </code>
      
       otomatis
    </td>
    
    <td>
      Throw <code>
        TimeoutError
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        AbortSignal.any([a, b])
      </code>
    </td>
    
    <td>
      gabungan sinyal
    </td>
    
    <td>
      Timeout + cancel manual
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        res.body.getReader()
      </code>
    </td>
    
    <td>
      <code>
        ReadableStreamDefaultReader
      </code>
    </td>
    
    <td>
      <code>
        read()
      </code>
      
       → <code>
        { value, done }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        new TextDecoder()
      </code>
    </td>
    
    <td>
      decode <code>
        Uint8Array
      </code>
      
       → <code>
        string
      </code>
    </td>
    
    <td>
      <code>
        { stream: true }
      </code>
      
       antar chunk
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        for await (const c of res.body)
      </code>
    </td>
    
    <td>
      iterasi async
    </td>
    
    <td>
      Alternatif loop reader
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useFetch(url, opts)
      </code>
    </td>
    
    <td>
      Nuxt → <code>
        AsyncData
      </code>
    </td>
    
    <td>
      Key otomatis, payload, <code>
        status
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useAsyncData(key, handler, opts)
      </code>
    </td>
    
    <td>
      Nuxt → <code>
        AsyncData
      </code>
    </td>
    
    <td>
      Untuk handler kompleks / multi-fetch
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        $fetch(url, opts)
      </code>
    </td>
    
    <td>
      ofetch
    </td>
    
    <td>
      Client event; auto-throw non-2xx; <code>
        retry
      </code>
      
       bawaan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useRequestFetch()
      </code>
    </td>
    
    <td>
      wrapper <code>
        $fetch
      </code>
    </td>
    
    <td>
      Proxy header+cookie user saat SSR
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useLazyFetch
      </code>
      
       / <code>
        useLazyAsyncData
      </code>
    </td>
    
    <td>
      = <code>
        lazy: true
      </code>
    </td>
    
    <td>
      Navigasi tak ditahan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        AsyncData
      </code>
      
       return
    </td>
    
    <td>
      <code>
        { data, error, status, pending, refresh, execute, clear }
      </code>
    </td>
    
    <td>
      <code>
        status
      </code>
      
      : <code>
        idle/pending/success/error
      </code>
    </td>
  </tr>
</tbody>
</table>

## K. Best Practices

1. **Tentukan dulu apakah data dibutuhkan saat render pertama** — ya → `useFetch`/`useAsyncData` (Nuxt) atau `<Suspense>` (Vue murni); tidak → handler event dengan `$fetch`/native `fetch`.
2. **Selalu cek res.ok (atau pakai $fetch yang melempar sendiri)** — jangan pernah menganggap respons = sukses.
3. **Selalu sediakan jalur pembatalan** — `AbortController` + `onBeforeUnmount`/`onScopeDispose`/`onCleanup`; ini sekaligus menyelesaikan race condition.
4. **Pisahkan status eksplisit** (`idle`/`loading`/`success`/`error`) dalam composable, jangan andalkan `data === null` (data valid bisa null).
5. **Validasi content-type sebelum .json()** dan tangani body kosong (`204`) secara khusus.
6. **Retry hanya permintaan idempoten** dengan exponential backoff + jitter; hentikan lebih awal pada 4xx.
7. **Streaming untuk output panjang** — `response.body.getReader()` + `TextDecoder`, akumulasi ke `ref<string>`, lindungi dengan `buffer` untuk format SSE, dan batalkan saat unmount.
8. **Jangan menumpuk logika fetch di komponen** — ekstrak ke composable bersih yang mengembalikan objek berisi ref (bukan `reactive()`) agar destructure tetap reaktif, sesuai konvensi docs Vue.
9. **Di Nuxt, jangan memanggil $fetch di top-level setup()** untuk data render-awal (double fetch + hydration bocor); `useFetch` menangani payload.
10. **Jangan menamai composable milik sendiri useFetch/useAsyncData** di Nuxt — nama reserved; pakai `createUseFetch`.
11. **Kecilkan payload dengan pick/transform** — ini tidak mengurangi data yang diambil, tapi mengurangi yang ditransfer lewat payload.
12. **Sadari batas cache framework** — begitu ada invalidasi per-mutasi/polling/optimistik, naikkan ke TanStack Vue Query (topik #48, halaman belum ada).

## L. Sumber

Di-fetch sebelum menulis halaman ini:

- [https://vuejs.org/guide/reusability/composables](https://vuejs.org/guide/reusability/composables) — composable sebagai pembungkus stateful logic, `useFetch` contoh, `toValue()` di dalam `watchEffect`, aturan pemanggilan sinkron, side effect + SSR, konvensi `use*` & return ref
- [https://vuejs.org/guide/essentials/lifecycle.html](https://vuejs.org/guide/essentials/lifecycle.html) — hook dipanggil sinkron saat setup, `onMounted` hanya setelah DOM siap, larangan daftar hook di callback tertunda
- [https://nuxt.com/docs/4.x/getting-started/data-fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching) — kebutuhan `useFetch`/`useAsyncData` vs `$fetch` (double fetch + payload), perilaku `await`, `lazy`, `server:false`, key & shared state, `watch`, computed URL, `immediate:false`, `pick`/`transform`, serialisasi `devalue`, resep SSE via POST + `TextDecoderStream`, `Promise.all` paralel
- [https://nuxt.com/docs/4.x/api/composables/use-fetch](https://nuxt.com/docs/4.x/api/composables/use-fetch) — signature, parameter (`key`, `dedupe`, `getCachedData`, `enabled`, `serialize`, `middleware`, `timeout`), return values & `status`, reactive key/options, warning nama reserved & impor VueUse
- [https://nuxt.com/docs/4.x/api/composables/use-async-data](https://nuxt.com/docs/4.x/api/composables/use-async-data) — handler `(_nuxtApp, { signal })`, key, `watch`, reactive key, abort manual via `refresh({ signal })`, opsi yang wajib konsisten, side-effect-free
- [https://nuxt.com/docs/4.x/api/composables/use-request-fetch](https://nuxt.com/docs/4.x/api/composables/use-request-fetch) — forwarding header/cookie user saat SSR, daftar header yang tidak boleh diteruskan, perilaku seperti `$fetch` di client
- [https://nuxt.com/docs/4.x/api/composables/use-lazy-async-data](https://nuxt.com/docs/4.x/api/composables/use-lazy-async-data) — `lazy: true` wrapper, navigasi tidak ditahan, contoh handling `status`
- [https://nuxt.com/docs/4.x/api/composables/use-lazy-fetch](https://nuxt.com/docs/4.x/api/composables/use-lazy-fetch) — `useLazyFetch` = `useFetch` + `lazy: true`, signature identik, `status` idle/pending/success/error, warning: `await` tidak menunggu data saat client navigation
- [https://nuxt.com/docs/4.x/getting-started/server](https://nuxt.com/docs/4.x/getting-started/server) — server engine Nitro, `defineEventHandler` untuk endpoint `server/api/*` (return json/text/html/stream), hot module replacement, universal deployment, `routeRules` termasuk `cors: true` untuk header CORS di `/api/**`
- [https://nuxt.com/docs/4.x/guide/concepts/rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering) — universal rendering & hydration (kode setup jalan di server dan client), client-side rendering, hybrid rendering/route rules, batasan API server vs browser
- [https://ofetch.unjs.io/](https://ofetch.unjs.io/) — `$fetch`/ofetch: auto-throw saat `!response.ok` + `error.data`, auto-retry & `retryStatusCodes` (default `retry: 1` hanya GET), `timeout`, `baseURL`, `query`, 4 interceptor (`onRequest`, `onRequestError`, `onResponse`, `onResponseError`), `ofetch.create`, `ofetch.raw`/`.native`, `responseType: 'stream'`, augment `FetchOptions`
- [https://axios-http.com/docs/intro](https://axios-http.com/docs/intro) — dipakai untuk kolom axios di tabel perbandingan (instalasi, import, contoh request pertama, anjuran `timeout` produksi)
- [https://reqres.in/](https://reqres.in/) — API demo publik: `POST /api/login` & `/api/register` dengan token nyata, kasus gagal disengaja (401 password salah, 400 field kurang), koleksi `users`/`todos`/`orders`/`employees`/`posts`, referensi `reqres.in/api-docs`
- [https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams) — `response.body.getReader()`, `read()` → `{ done, value }`, pola `pump`, `for await...of`, pembatalan via `AbortController`, `pipeThrough`/`TextDecoderStream`, `tee()`, `releaseLock()`/`cancel()`
- [https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) — opsi `method`/`headers`/`body`/`mode`/`credentials`, pola `res.ok`, `Request`/`clone()`, `AbortController`, `AbortSignal`, membaca body (json/text/blob), `content-type` check, streaming + `TextDecoderStream`, locked/disturbed stream, contoh baca per baris
- [https://developer.mozilla.org/en-US/docs/Web/API/Response/body](https://developer.mozilla.org/en-US/docs/Web/API/Response/body) — `Response.body` berupa `ReadableStream` (readable byte stream) atau `null`; dasar polling `getReader()` untuk streaming respons

Catatan URL: `https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_the_Fetch_API` mengembalikan **404** — jalur yang benar adalah `/Web/API/Fetch_API/Using_Fetch` (sudah di-fetch, tercantum di atas). Halaman `https://axios-http.com/docs/interceptors`, `/docs/handling_errors`, dan `/docs/config_defaults` di-redirect ke jalur baru `/pages/advanced/*` — dipakai di halaman [axios-interceptors](/concepts/learning/axios-interceptors).

## Related

- [axios-interceptors](/concepts/learning/axios-interceptors) — #46 axios: instance, interceptor global, alur refresh-token JWT, ReqRes login
- [graphql-with-vue](/concepts/learning/graphql-with-vue) — #47 apollo: pilihan gaya API dibahas di bagian B
- [vue-query](/concepts/learning/vue-query) — #48 tanstack-query: kebutuhan cache/invalidasi dibahas di bagian G
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`, `watch`, `onScopeDispose`, composable mengembalikan ref agar destructure tetap reaktif
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — `onMounted` (client-only) vs `onServerPrefetch`, cleanup saat unmount
- [error-handling](/concepts/learning/error-handling) — pemetaan error global, toast, `onErrorCaptured`, sanitasi konten dari API
- [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md) — target implementasi: `composables/useChatStream`, proxy Pollinations, auth ReqRes
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #43–#45 dari 82 topik, seksi 13g. API Calls (praktik Tahap 2)
