# Axios Interceptors — Instance, Request/Response Hook, Refresh Token JWT

> 

## Axios Interceptors

> **Urutan baca**: #46 axios dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13g. API Calls (Tahap 2).
> Sebelumnya: #45 fetch → [data-fetching-patterns](/concepts/learning/data-fetching-patterns) · Berikutnya: #47 apollo → [graphql-with-vue](/concepts/learning/graphql-with-vue) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa axios masih relevan kalau Nuxt sudah punya $fetch?**
Pertanyaan bagus — `$fetch` memang cukup untuk 90% kasus. Tapi ada satu pola
yang menjadi andalan axios: **interceptor**, jembatan yang dilewati semua
request. Di aplikasi dengan login (seperti AskVue), interceptor itulah yang
menyematkan token ke setiap request dan diam-diam memperpanjang token saat
kedaluwarsa — tanpa tiap komponen perlu tahu soal token. Halaman ini memakai
axios bukan karena trend, tapi karena satu fitur yang benar-benar dibutuhkan.

Catatan posisi: di Nuxt 4, `$fetch` (ofetch) adalah default dan native `fetch` selalu tersedia — axios **bukan** kebutuhan wajib. Alasan mempelajarinya di AskVue (Tahap 2) adalah satu mekanisme yang tak dimiliki keduanya secara setara: **interceptor global**, yang menjadi tulang punggung alur **refresh-token JWT** yang diimplementasikan proyek ini (lihat [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md) dan heyhao-app: interceptor 401 → refresh sekali → antrean replay).

## A. Dasar axios

### Instalasi & Impor

```bash
npm install axios
```

```ts
import axios, { isCancel, AxiosError } from 'axios'   // named export = re-export dari factory
import axios2 from 'axios'                            // default export juga valid
// hanya tersedia via require(): default export
const axiosCJS = require('axios')
```

### Membuat Instance dengan `baseURL`

```ts
import axios from 'axios'
import type { AxiosInstance } from 'axios'

// (a) instance — defaults-nya TERPISAH dari instance global axios
const api: AxiosInstance = axios.create({
  baseURL: 'https://reqres.in/api',
  timeout: 10_000,                       // selalu set di produksi
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: false,
  responseType: 'json',
  validateStatus: (s) => s >= 200 && s < 300,   // default; di luar ini → reject
})

// (b) defaults instance boleh diubah belakangan
api.defaults.timeout = 15_000
api.defaults.headers.common['X-Client'] = 'askvue'

// (c) JANGAN pakai defaults global bila membawa kredensial
// axios.defaults.headers.common['Authorization'] = token   // ikut terkirim ke SEMUA domain
```

### Field Request Config & Response Schema

```ts
// Request config (field yang paling sering dipakai)
await api.request({
  url: '/users/2',                 // relatif terhadap baseURL
  method: 'get',                   // get/post/put/patch/delete/head/options
  params: { page: 2 },             // → ?page=2 (serialisasi sendiri)
  data: { first_name: 'Eve' },     // body (objek otomatis JSON.stringify)
  headers: { Authorization: 'Bearer x' },
  timeout: 5000,
  signal: controller.signal,       // pembatalan modern
  responseType: 'json',            // 'json' | 'text' | 'blob' | 'arrayBuffer' | 'stream'
  withCredentials: false,
  transitional: { clarifyTimeoutError: false },
})

// Alih-alih method per-verb:
api.get('/users/2', { params: { page: 2 } })
api.post('/login', { email, password })
api.put('/users/2', body)
api.patch('/users/2', body)
api.delete('/users/2')
```

Response (schema default):

```ts
interface AxiosResponse<T = any> {
  data: T                 // body yang sudah diparse (JSON otomatis)
  status: number          // 200, 401, ...
  statusText: string
  headers: RawAxiosResponseHeaders | AxiosResponseHeaders
  config: InternalAxiosRequestConfig
  request: any            // XHR / http.ClientRequest
}
```

Aturan precedence penggabungan config: **library defaults → defaults instance → config per-request**. Pengecualian: `data` (body) tidak pernah di-inherit/di-merge dari defaults — selalu dari request itu sendiri.

### Bentuk `AxiosError`

```ts
import axios, { isAxiosError } from 'axios'

try {
  await api.get('/users/999')
} catch (err) {
  if (isAxiosError(err)) {
    // err.name       → 'AxiosError'
    // err.message    → ringkasan + status, mis. "Request failed with status code 401"
    // err.code       → 'ERR_BAD_REQUEST' | 'ERR_BAD_RESPONSE' | 'ECONNABORTED' |
    //                  'ERR_NETWORK' | 'ERR_CANCELED' | 'ERR_INVALID_URL' | ...
    // err.status     → 401 (v1.x)
    // err.response   → AxiosResponse | undefined
    // err.response?.data    → body error dari server ({ error: 'Invalid credentials' })
    // err.response?.status  → 401
    // err.config     → config request (hati-hati: bisa berisi header Authorization)
    // err.request    → objek transport (bila request terkirim tapi tak ada balasan)
    console.error(err.code, err.status, err.response?.data)
  }
}
```

Tiga kasus diagnostik yang dibedakan axios:

<table>
<thead>
  <tr>
    <th>
      Kondisi
    </th>
    
    <th>
      <code>
        error.response
      </code>
    </th>
    
    <th>
      <code>
        error.request
      </code>
    </th>
    
    <th>
      Penyebab umum
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Server menjawab di luar 2xx
    </td>
    
    <td>
      ada
    </td>
    
    <td>
      ada
    </td>
    
    <td>
      401/404/500 — baca <code>
        response.data
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Request terkirim, tak ada balasan
    </td>
    
    <td>
      undefined
    </td>
    
    <td>
      ada
    </td>
    
    <td>
      timeout (<code>
        ECONNABORTED
      </code>
      
      ), mati jaringan, CORS
    </td>
  </tr>
  
  <tr>
    <td>
      Gagal menyiapkan request
    </td>
    
    <td>
      undefined
    </td>
    
    <td>
      undefined
    </td>
    
    <td>
      URL salah (<code>
        ERR_INVALID_URL
      </code>
      
      ), <code>
        transformRequest
      </code>
      
       melempar
    </td>
  </tr>
</tbody>
</table>

Timeout: `timeout: 5000` → reject dengan `code === 'ECONNABORTED'` (set `transitional.clarifyTimeoutError: true` untuk mendapatkan `ETIMEDOUT` agar mudah dibedakan dari abort biasa).

### Pembatalan dengan `signal`

```ts
const controller = new AbortController()

const p = api.get('/slow', { signal: controller.signal })
// nanti, mis. di onBeforeUnmount:
controller.abort()

// error yang dihasilkan: err.code === 'ERR_CANCELED', dan axios.isCancel(err) === true
// CancelToken (legacy) sudah deprecated — jangan dipakai di kode baru
```

Di komponen Vue:

```vue
<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useApi } from '@/composables/useApi'

const api = useApi()
const users = ref(null)
let controller

async function load() {
  controller?.abort()
  controller = new AbortController()
  try {
    const { data } = await api.get('/users', { signal: controller.signal })
    users.value = data.data          // ReqRes membungkus: { page, data: [...] }
  } catch (err) {
    if (axios.isCancel(err)) return  // bukan error
    throw err
  }
}
onBeforeUnmount(() => controller?.abort())
</script>
```

## B. Interceptors

Interceptor = fungsi yang dijalankan **sebelum request dikirim** dan **sebelum response diterima** pengguna — mirip middleware Express.

### Request Interceptor

```ts
import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(
  function (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    // config.headers sudah instance AxiosHeaders — pakai .set(), bukan mutasi mentah
    const token = readToken()
    if (token) config.headers.set('Authorization', `Bearer ${token}`)

    // Idempotency key: hanya untuk permintaan non-idempoten (POST) — server boleh
    // meneruskan hasil pertama bila client mengulang request yang sama (retry/timeout)
    if (config.method === 'post' && !config.headers.has('Idempotency-Key')) {
      config.headers.set('Idempotency-Key', crypto.randomUUID())
    }

    config.headers.set('X-Request-Id', crypto.randomUUID())   // correlation id (logging)
    config.metadata = { startedAt: performance.now() }        // butuh augment type, lihat bagian G
    return config                                             // WAJIB return config
  },
  function (error) {
    return Promise.reject(error)                              // ke response error interceptor
  },
)
```

### Response Interceptor

```ts
api.interceptors.response.use(
  function (response) {
    // dipanggil untuk status 2xx (tepatnya yang lolos validateStatus)
    const ms = performance.now() - (response.config.metadata?.startedAt ?? 0)
    if (ms > 1000) console.warn(`[api] ${response.config.url} lambat: ${ms.toFixed(0)}ms`)
    return response                                           // WAJIB return response
  },
  function (error) {
    // dipanggil untuk status di luar 2xx, timeout, jaringan, atau throw dari interceptor lain
    if (axios.isCancel(error)) return Promise.reject(error)
    // jangan return undefined di sini — lihat pitfall #6
    return Promise.reject(error)
  },
)
```

### Meng-unwrap `response.data` di Interceptor

Pola umum agar pemanggil tidak perlu mendestruktur `const { data }`:

```ts
// (a) unwrap di interceptor — pemanggil menerima T langsung, bukan AxiosResponse<T>
api.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error),
)
const user = await api.get<User>('/users/2')     // bertipe User (dengan deklarasi module, lihat G)

// (b) alternatif tanpa mengubah makna interceptor: helper bertipe (sudah ada di bagian G)
async function getJSON<T>(url: string, cfg?: AxiosRequestConfig): Promise<T> {
  return (await api.get<T>(url, cfg)).data
}
```

Peringatan: setelah unwrap, **semua** kode pada instance itu menerima `data` saja — `response.status`/`response.headers` hilang dari pemanggil (masih bisa dibaca di interceptor sebelum unwrap). Untuk normalize error, gabungkan dengan cabang rejection yang memetakan status ke pesan ramah:

```ts
api.interceptors.response.use(
  (response) => response.data,                                   // unwrap data
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)      // senyap, jangan diubah
    const status = error.response?.status
    const message =
      status === 401 ? 'Sesi berakhir, silakan login ulang' :
      status === 403 ? 'Anda tidak punya akses' :
      status === 404 ? 'Data tidak ditemukan' :
      status && status >= 500 ? 'Server sedang bermasalah' :
      (error.response?.data as { message?: string })?.message ?? error.message
    return Promise.reject(Object.assign(new Error(message), { status, cause: error }))
  },
)
```

### `eject` & `clear`

```ts
const id = api.interceptors.request.use(fn)
api.interceptors.request.eject(id)          // lepas satu interceptor

const rid = api.interceptors.response.use(ok, fail)
api.interceptors.response.eject(rid)

api.interceptors.request.clear()            // lepas SEMUA request interceptor instance
api.interceptors.response.clear()
```

`eject` penting untuk: test (lepas interceptor yang tidak diuji), hot module replacement (mencegah penumpukan), dan teardown plugin di Nuxt.

### Urutan Eksekusi & Lapisan Adapter

Aturan resmi axios:

- **Request interceptor: LIFO** — yang terakhir dipasang, jalan pertama.
- **Response interceptor: FIFO** — yang pertama dipasang, jalan pertama.
- Setiap interceptor menerima hasil dari pendahulunya; hanya hasil terakhir yang dipakai.
- Bila fulfillment interceptor melempar, fulfillment berikutnya dilewati, rejection interceptor berikutnya yang jalan (persis semantik promise chain).

```ts
const instance = axios.create()
const log = (id) => (base) => { console.log(id); return base }

instance.interceptors.request.use(log('Request 1'))
instance.interceptors.request.use(log('Request 2'))
instance.interceptors.response.use(log('Response 1'))
instance.interceptors.response.use(log('Response 2'))

// Output request interceptor: "Request 2" lalu "Request 1"  (LIFO)
// [request benar-benar dikirim]
// Output response interceptor: "Response 1" lalu "Response 2"  (FIFO)
```

Opsional kedua/keempat: opsi `{ synchronous: true }` (request interceptor sinkron agar tak tertunda microtask), `{ runWhen: (config) => config.method === 'get' }` (jalankan hanya bila fungsi mengembalikan `true`).

**Adapter (penjelasan singkat):** axios tidak mengirim request sendiri — ia menyerahkannya ke *adapter* yang dipilih dari `config.adapter` (default: `'xhr'` di browser, `'http'`/`'https'` di Node, plus adapter `'fetch'` yang tersedia). Urutan satu request penuh:

```text
request interceptors → transformRequest → ADAPTER (kirim, terima balasan) → transformResponse → response interceptors → pemanggil
```

Karena interceptor berada di lapisan *sekeliling* adapter, mekanisme ini bekerja sama untuk semua transport — inilah yang membedakannya dari hook per-panggilan milik ofetch.

### Contoh Nyata: Interceptor untuk Logging, Timeout Global, dan Header

```ts
// lib/http.ts
import axios from 'axios'
import type { AxiosError } from 'axios'

export const http = axios.create({ baseURL: import.meta.env.VITE_API_BASE, timeout: 12_000 })

http.interceptors.request.use((config) => {
  config.headers.set('X-App-Version', __APP_VERSION__)
  return config
})

http.interceptors.response.use(
  (r) => r,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status
    const msg = error.response?.data?.message ?? error.message
    console.error(`[http] ${status ?? 'NETWORK'} ${error.config?.url}: ${msg}`)
    return Promise.reject(error)
  },
)
```

## C. Alur Refresh-Token JWT (Single-Flight)

Pola yang diimplementasikan AskVue: **401 → refresh sekali untuk semua → replay request asli → logout bila refresh gagal**. Dua jebakan yang harus dihindari: (1) banyak request 401 bersamaan memicu banyak refresh (token saling menggantikan → logout palsu), (2) endpoint refresh itu sendiri ikut di-interceptor → loop tanpa henti.

### Implementasi Lengkap (plain TS, tanpa framework)

```ts
// lib/auth-refresh.ts
import axios from 'axios'
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

export interface RefreshResult {
  accessToken: string
  refreshToken?: string
}

export interface AuthRefreshOptions {
  /** Panggil endpoint refresh. Boleh pakai axios instance TERPISAH (tanpa interceptor ini). */
  refresh: () => Promise<RefreshResult>
  /** Dipanggil sekali saat refresh gagal → buang sesi, pindah ke /login */
  onLogout: (reason: unknown) => void
  /** URL yang TIDAK boleh memicu refresh (refresh itu sendiri, login, register, logout) */
  skipPaths: string[]
  /** Timeout antrean, ms — bila lewat, pending request reject */
  queueTimeout?: number
}

export function attachRefreshTokenInterceptor(
  http: AxiosInstance,
  opts: AuthRefreshOptions,
): void {
  let isRefreshing = false
  let lastToken: string | null = null
  let pending: Array<{ resolve: (t: string) => void; reject: (e: unknown) => void }> = []

  const flush = (token: string) => {
    lastToken = token
    const queue = pending
    pending = []
    queue.forEach(({ resolve }) => resolve(token))
  }

  const rejectAll = (err: unknown) => {
    const queue = pending
    pending = []
    queue.forEach(({ reject }) => reject(err))
  }

  const shouldSkip = (url?: string) =>
    !url || opts.skipPaths.some((p) => url.includes(p))

  http.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as RetriableConfig | undefined
      const status = error.response?.status

      // 1. Bukan kandidat refresh → lewatkan apa adanya
      if (!original || status !== 401 || original._retry || shouldSkip(original.url)) {
        return Promise.reject(error)
      }

      // 2. Tandai request ini supaya tidak diretry dua kali
      original._retry = true
      lastToken = null

      // 3. Hanya ORANG PERTAMA yang refresh; sisanya menunggu
      if (!isRefreshing) {
        isRefreshing = true
        try {
          const next = await opts.refresh()
          flush(next.accessToken)
        } catch (err) {
          rejectAll(err)
          opts.onLogout(err)          // satu-satunya tempat logout dipanggil
          return Promise.reject(err)
        } finally {
          isRefreshing = false
        }
      }

      // 4. Dapatkan token baru (sudah tersedia → resolve seketika; belum → antre)
      let token: string
      if (lastToken) {
        token = lastToken
      } else {
        token = await new Promise<string>((resolve, reject) => {
          const entry = { resolve, reject }
          pending.push(entry)
          if (opts.queueTimeout) {
            setTimeout(() => {
              const i = pending.indexOf(entry)
              if (i >= 0) {
                pending.splice(i, 1)
                reject(new Error('Timeout menunggu refresh token'))
              }
            }, opts.queueTimeout)
          }
        })
      }

      // 5. Replay request asli dengan token baru
      original.headers.set('Authorization', `Bearer ${token}`)
      return http.request(original)
    },
  )
}
```

Pemakaian:

```ts
// lib/api.ts
import axios from 'axios'
import { attachRefreshTokenInterceptor } from './auth-refresh'

export const api = axios.create({ baseURL: '/api', timeout: 10_000 })

// Instance TERPISAH tanpa interceptor — kalau tidak, refresh call sendiri kena 401 loop
const auth = axios.create({ baseURL: '/api', timeout: 10_000 })

let accessToken: string | null = null
let refreshToken: string | null = null

attachRefreshTokenInterceptor(api, {
  skipPaths: ['/auth/login', '/auth/refresh', '/auth/logout'],
  refresh: async () => {
    const { data } = await auth.post('/auth/refresh', { refreshToken })
    accessToken = data.accessToken
    refreshToken = data.refreshToken ?? refreshToken   // rotasi refresh token
    return { accessToken, refreshToken }
  },
  onLogout: () => {
    accessToken = null
    refreshToken = null
    // panggil store/logout handler → router.push('/login')
  },
  queueTimeout: 8000,
})

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`)
  return config
})
```

Mengapa desainnya begini:

<table>
<thead>
  <tr>
    <th>
      Keputusan
    </th>
    
    <th>
      Alasan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Flag <code>
        isRefreshing
      </code>
      
       + array <code>
        pending
      </code>
    </td>
    
    <td>
      <strong>
        Single-flight
      </strong>
      
      : 5 request 401 serentak → 1 refresh, 5 replay. Tanpa ini, refresh ke-2 menerima token yang sudah dipakai/dirotasi → 401 → logout palsu
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        skipPaths
      </code>
      
       berisi endpoint refresh
    </td>
    
    <td>
      Mencegah loop: refresh gagal 401 → interceptor mencoba refresh lagi → loop
    </td>
  </tr>
  
  <tr>
    <td>
      Instance <code>
        auth
      </code>
      
       terpisah
    </td>
    
    <td>
      Lapisan kebersihan ekstra: refresh call tidak melewati interceptor yang sama sama sekali
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        original._retry = true
      </code>
    </td>
    
    <td>
      Bila replay punya 401 lagi (token valid tapi resource ditolak), jangan refresh lagi → reject ke pemanggil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        lastToken
      </code>
      
       di samping antrean
    </td>
    
    <td>
      Menutup race: request yang datang <strong>
        setelah
      </strong>
      
       refresh selesai tidak perlu menunggu timer
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        finally { isRefreshing = false }
      </code>
    </td>
    
    <td>
      Flag selalu dilepas, termasuk saat refresh melempar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onLogout
      </code>
      
       dipanggil tepat satu kali
    </td>
    
    <td>
      Semua pending di-reject lebih dulu, lalu sesi dibersihkan
    </td>
  </tr>
</tbody>
</table>

> Catatan ReqRes: `POST /api/login` ReqRes mengembalikan **token sesi tunggal** (`{ "token": "..." }`), tanpa pasangan refresh token. Pola di atas untuk backend sungguhan; ReqRes tetap berguna untuk memvalidasi bagian *login*, penyimpanan token, header `Bearer`, dan pemetaan 401 — lihat bagian D.

## D. Demo API ReqRes (AskVue: Auth JWT)

`https://reqres.in/` adalah REST API demo publik tanpa key untuk login/CRUD. Login sukses mengembalikan token; kasus gagal disengaja agar bisa diuji: **password salah → 401**, **field kurang → 400**. Endpoint yang relevan:

<table>
<thead>
  <tr>
    <th>
      Method & URL
    </th>
    
    <th>
      Body
    </th>
    
    <th>
      Sukses
    </th>
    
    <th>
      Gagal
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        POST /api/login
      </code>
    </td>
    
    <td>
      <code>
        { email, password }
      </code>
    </td>
    
    <td>
      <code>
        201 { token }
      </code>
    </td>
    
    <td>
      <code>
        401 { error: "Invalid credentials" }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        POST /api/register
      </code>
    </td>
    
    <td>
      <code>
        { email, password }
      </code>
    </td>
    
    <td>
      <code>
        201 { token }
      </code>
    </td>
    
    <td>
      <code>
        400 { error }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        POST /api/logout
      </code>
    </td>
    
    <td>
      <code>
        { token }
      </code>
    </td>
    
    <td>
      <code>
        204
      </code>
      
       (tanpa body)
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        GET /api/users/2
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        200 { data: {...} }
      </code>
    </td>
    
    <td>
      <code>
        404
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        GET /api/users?page=2
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        200 { page, data: [...] }
      </code>
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

Free tier dibatasi per IP; API key (header `x-api-key`) menaikkan limit — cek `reqres.in/api-docs` untuk status terkini.

```ts
// lib/reqres-auth.ts
import { http } from './http'          // axios instance

export interface LoginResponse { token: string }
export interface LoginPayload { email: string; password: string }

export async function login(payload: LoginPayload): Promise<string> {
  try {
    const { data } = await http.post<LoginResponse>('/login', payload)
    return data.token                   // ReqRes: { token: "QpwL5tke4Pnpja7X4" }
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      // pemetaan error 401 → pesan domain, bukan teks mentah axios
      throw new Error('Email atau password salah')
    }
    throw err
  }
}

export async function me(token: string) {
  const { data } = await http.get('/users/2', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data.data
}
```

### Menyimpan Token: Memory vs localStorage vs Cookie

<table>
<thead>
  <tr>
    <th>
      Tempat
    </th>
    
    <th>
      Bertahan reload?
    </th>
    
    <th>
      Terbaca JS (XSS)?
    </th>
    
    <th>
      Terkirim otomatis
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Variabel memory (<code>
        let token
      </code>
      
      )
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya, tapi hilang saat refresh tab
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Paling aman dari XSS persisten; pasangan alur refresh-token
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        localStorage
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      <strong>
        Ya — target utama XSS
      </strong>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Paling mudah; jangan simpan <em>
        refresh token
      </em>
      
       di sini
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        sessionStorage
      </code>
    </td>
    
    <td>
      Per-tab
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Sesi per tab; hilang saat tutup tab
    </td>
  </tr>
  
  <tr>
    <td>
      Cookie <code>
        HttpOnly; Secure; SameSite
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
    </td>
    
    <td>
      Ya (same-site)
    </td>
    
    <td>
      Paling aman; butuh backend; perhatikan CSRF & <code>
        credentials: 'include'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useCookie()
      </code>
      
       (Nuxt)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak bila <code>
        httpOnly: true
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Cara Nuxt untuk cookie; aman untuk SSR
    </td>
  </tr>
</tbody>
</table>

```ts
// PAS: access token di memory untuk pemakaian sehari-hari
let accessToken: string | null = null
export const getAccessToken = () => accessToken
export const setAccessToken = (t: string | null) => { accessToken = t }

// PAS (Nuxt): simpan di cookie httpOnly lewat server route, bukan localStorage
const cookie = useCookie('access_token', { httpOnly: true, secure: true, sameSite: 'lax' })

// SANGAT TIDAK DISARANKAN: refresh token di localStorage
localStorage.setItem('refreshToken', token)   // XSS sekali → sesi permanen dicuri
```

Pemakaian `Bearer`:

```ts
config.headers.set('Authorization', `Bearer ${accessToken}`)   // axios: AxiosHeaders.set
// native fetch setara:
// headers: { Authorization: `Bearer ${accessToken}` }
```

### Pemetaan Error → Toast

```ts
function toUserMessage(err: unknown): string {
  if (!axios.isAxiosError(err)) return 'Terjadi kesalahan tak terduga'
  if (err.code === 'ECONNABORTED') return 'Server lambat, coba lagi'
  if (err.code === 'ERR_NETWORK') return 'Tidak ada koneksi internet'
  if (axios.isCancel(err)) return ''                    // senyap
  const status = err.response?.status
  if (status === 401) return 'Sesi berakhir, silakan login ulang'
  if (status === 403) return 'Anda tidak punya akses'
  if (status === 404) return 'Data tidak ditemukan'
  if (status && status >= 500) return 'Server sedang bermasalah'
  return (err.response?.data as { message?: string })?.message ?? err.message
}
```

Peta ini sebaiknya hidup sekali dan dipakai dari global handler — detail pola error global di [error-handling](/concepts/learning/error-handling).

## E. Perbandingan: axios vs `$fetch`/ofetch vs native `fetch`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      axios
    </th>
    
    <th>
      <code>
        $fetch
      </code>
      
       (ofetch, default Nuxt)
    </th>
    
    <th>
      Native <code>
        fetch
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Ukuran (min+gzip)
    </td>
    
    <td>
      ±13 kB
    </td>
    
    <td>
      ±3 kB (sudah di bundle Nuxt)
    </td>
    
    <td>
      0
    </td>
  </tr>
  
  <tr>
    <td>
      Runtime
    </td>
    
    <td>
      Browser + Node (adapter)
    </td>
    
    <td>
      Browser, Node, workers
    </td>
    
    <td>
      Browser + Node 18+
    </td>
  </tr>
  
  <tr>
    <td>
      Error pada 4xx/5xx
    </td>
    
    <td>
      Reject otomatis
    </td>
    
    <td>
      Throw otomatis, body di <code>
        error.data
      </code>
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
      
       — cek <code>
        res.ok
      </code>
      
       manual
    </td>
  </tr>
  
  <tr>
    <td>
      Body JSON
    </td>
    
    <td>
      Otomatis <code>
        response.data
      </code>
    </td>
    
    <td>
      Otomatis (sudah diparse)
    </td>
    
    <td>
      Manual <code>
        res.json()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Interceptor global
      </strong>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — <code>
        request
      </code>
      
      /<code>
        response
      </code>
      
      , <code>
        eject
      </code>
      
      , <code>
        clear
      </code>
    </td>
    
    <td>
      Tidak global — 4 hook per opsi panggilan
    </td>
    
    <td>
      Tidak ada
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        baseURL
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Timeout
    </td>
    
    <td>
      Opsi (<code>
        ECONNABORTED
      </code>
      
      )
    </td>
    
    <td>
      Opsi
    </td>
    
    <td>
      <code>
        AbortSignal.timeout
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pembatalan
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
    
    <td>
      <code>
        signal
      </code>
    </td>
    
    <td>
      <code>
        signal
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Retry bawaan
    </td>
    
    <td>
      Tidak (plugin pihak ketiga)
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
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Streaming
    </td>
    
    <td>
      Adapter-dependent
    </td>
    
    <td>
      <code>
        responseType: 'stream'
      </code>
    </td>
    
    <td>
      <code>
        response.body
      </code>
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
      Ya (lewat <code>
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
      Auto-import Nuxt
    </td>
    
    <td>
      Tidak — pasang sendiri
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       (<code>
        $fetch
      </code>
      
       global)
    </td>
    
    <td>
      Ya (global)
    </td>
  </tr>
</tbody>
</table>

Kesimpulan praktis di Nuxt 4: default `$fetch`; pasang **axios** ketika butuh interceptor global (auth refresh, logging terpusat, korelasi request id, pemetaan error global) atau integrasi ekosistem yang menuntutnya. Jangan keduanya untuk kebutuhan yang sama dalam satu domain — pilih satu HTTP client per API client.

Perbandingan mekanisme hook:

<table>
<thead>
  <tr>
    <th>
      Mekanisme
    </th>
    
    <th>
      axios
    </th>
    
    <th>
      ofetch (<code>
        $fetch
      </code>
      
      )
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Titik jangkar
    </td>
    
    <td>
      Instance global, sebelum adapter
    </td>
    
    <td>
      Per-panggilan: <code>
        onRequest
      </code>
      
      , <code>
        onRequestError
      </code>
      
      , <code>
        onResponse
      </code>
      
      , <code>
        onResponseError
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Berlaku otomatis untuk semua request
    </td>
    
    <td>
      Ya (pada instance itu)
    </td>
    
    <td>
      Tidak — harus <code>
        ofetch.create()
      </code>
      
       / <code>
        createUseFetch
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Lepas satu hook
    </td>
    
    <td>
      <code>
        eject(id)
      </code>
    </td>
    
    <td>
      Tidak ada (buang instance)
    </td>
  </tr>
  
  <tr>
    <td>
      Ubah header
    </td>
    
    <td>
      <code>
        config.headers.set(...)
      </code>
    </td>
    
    <td>
      <code>
        options.headers.set(...)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Contoh Nuxt
    </td>
    
    <td>
      <code>
        app/plugins/api.ts
      </code>
      
       (bagian F)
    </td>
    
    <td>
      <code>
        useFetch(url, { onResponse })
      </code>
    </td>
  </tr>
</tbody>
</table>

```ts
// Setara interceptor response-401 milik axios, gaya ofetch (per panggilan)
await $fetch('/api/me', {
  onResponseError({ response }) {
    if (response.status === 401) navigateTo('/login')
  },
})
```

## F. Catatan Nuxt: Instance di Plugin + Composable

```ts
// app/plugins/api.ts
import axios, { type AxiosInstance } from 'axios'
import { attachRefreshTokenInterceptor } from '~/lib/auth-refresh'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()

  const api: AxiosInstance = axios.create({
    baseURL: config.public.apiBase as string,   // dari runtimeConfig, bukan hardcode
    timeout: 12_000,
    headers: { Accept: 'application/json' },
  })

  api.interceptors.request.use((cfg) => {
    // HANYA di client yang boleh membaca penyimpanan browser
    if (import.meta.client) {
      const token = useCookie('access_token').value
      if (token) cfg.headers.set('Authorization', `Bearer ${token}`)
    }
    // Di server: jangan tempel header user dari sumber server-independen.
    // Bila memang perlu (SSR mewarisi sesi), ambil dari request masuk:
    //   const headers = useRequestHeaders(['cookie'])
    return cfg
  })

  attachRefreshTokenInterceptor(api, {
    skipPaths: ['/auth/login', '/auth/refresh'],
    refresh: async () => { /* panggil via instance refresh terpisah */ throw new Error('TODO') },
    onLogout: () => { nuxtApp.callHook('auth:logout') },
  })

  return { provide: { api } }     // → nuxtApp.$api
})
```

```ts
// app/composables/useApi.ts
import type { AxiosInstance } from 'axios'

export function useApi(): AxiosInstance {
  const { $api } = useNuxtApp()
  return $api as AxiosInstance
}
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      apiBase: 'https://reqres.in/api',   // dioverride: NUXT_PUBLIC_API_BASE=...
    },
    // API key rahasia TANPA blok `public` → hanya terbaca di server:
    // apiKey: ''                         // dioverride: NUXT_API_KEY=...
  },
})
```

Aturan: **jangan pernah menaruh rahasia di kode atau di blok public** (blok `public` ikut ter-bundle ke browser). `baseURL`, `VITE_*`, dan `NUXT_PUBLIC_*` bersifat publik; API key/server token diletakkan di `runtimeConfig` non-public (atau env server) dan hanya dipakai dari `server/*` route / interceptor yang berjalan di server.

```vue
<script setup lang="ts">
// app/pages/login.vue
import axios from 'axios'

const api = useApi()
const email = ref('eve.holt@reqres.in')   // akun demo yang dipublikasikan ReqRes
const password = ref('')
const errorMessage = ref('')
const pending = ref(false)

async function onSubmit() {
  pending.value = true
  errorMessage.value = ''
  try {
    const { data } = await api.post<{ token: string }>('/login', {
      email: email.value,
      password: password.value,
    })
    const cookie = useCookie('access_token', { sameSite: 'lax', secure: true })
    cookie.value = data.token
    await navigateTo('/chat')
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      errorMessage.value = 'Email atau password salah'
    } else {
      errorMessage.value = 'Gagal terhubung ke server'
    }
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form @submit.prevent="onSubmit">
    <input v-model="email" type="email" required />
    <input v-model="password" type="password" required />
    <button :disabled="pending">{{ pending ? 'Masuk...' : 'Masuk' }}</button>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
  </form>
</template>
```

**Peringatan SSR:**

1. `localStorage` / `window` tidak ada di server — menyentuhnya di top-level module membuat `ReferenceError` dan/atau kebocoran state antar request. Bungkus dengan `import.meta.client` atau pindah ke `onMounted` (pola yang sama dengan sanitasi AskVue, lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks)).
2. Jangan menempel `Authorization` hasil baca `localStorage` pada request server-side: nilainya ada di browser, bukan di server, dan kode serupa yang menyimpan token di module scope bisa **membocorkan sesi antar pengguna** di server.
3. Untuk data user saat SSR, sumber kebenarannya adalah cookie request masuk (`useRequestHeaders(['cookie'])` / `useRequestFetch`), bukan penyimpanan client. Detail di [data-fetching-patterns](/concepts/learning/data-fetching-patterns) bagian Nuxt.

## G. TypeScript

### Generik pada Response & Helper Berbasis Schema

```ts
import type { AxiosResponse } from 'axios'

interface User { id: number; email: string; first_name: string }
interface Paginated<T> { page: number; total: number; data: T[] }

// (a) generic per panggilan
const { data } = await api.get<Paginated<User>>('/users', { params: { page: 1 } })
data.data[0].first_name        // ter-type penuh

// (b) bungkus jadi helper bertipe
async function getJSON<T>(url: string, init?: AxiosRequestConfig): Promise<T> {
  const res: AxiosResponse<T> = await api.get<T>(url, init)
  return res.data
}
const user = await getJSON<User>('/users/2')

// (c) perhatikan perangkap "await response.data dua kali"
// const wrong = await api.get<User>('/users/2')
// wrong.id            // SALAH — wrong bertipe AxiosResponse<User>
// wrong.data.id       // BENAR
```

### Module Augmentation untuk Config Kustom

```ts
// types/axios.d.ts — pastikan masuk "files"/include di tsconfig
import 'axios'

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** true → interceptor tidak menempel Authorization */
    skipAuth?: boolean
    metadata?: { startedAt?: number }
  }
}

export {}
```

```ts
api.interceptors.request.use((cfg) => {
  if (!cfg.skipAuth) {
    const token = getAccessToken()
    if (token) cfg.headers.set('Authorization', `Bearer ${token}`)
  }
  return cfg
})

// pemakaian
await api.post('/auth/login', body, { skipAuth: true })
```

### Memberi Tipe Instance `$api` di Nuxt

```ts
// types/nuxt.d.ts
import type { AxiosInstance } from 'axios'

declare module '#app' {
  interface NuxtApp { $api: AxiosInstance }
}
declare module 'vue' {
  interface ComponentCustomProperties { $api: AxiosInstance }
}
export {}
```

## H. Pitfall / Kesalahan Umum

### 1. Refresh berkali-kali saat banyak request 401 serentak

```ts
// SALAH: setiap 401 memanggil refresh sendiri — token dirotasi → 401 berantai → logout palsu
interceptors.response.use(ok, async (err) => {
  const t = await refresh()                 // 5 request = 5 refresh
  return retry(err.config, t)
})

// BENAR: single-flight (lihat bagian C) — flag isRefreshing + antrean pending
```

### 2. Menempel token saat SSR

```ts
// SALAH: localStorage tidak ada di server → crash / state bocor antar request
api.interceptors.request.use((cfg) => {
  cfg.headers.Authorization = `Bearer ${localStorage.getItem('token')}`
  return cfg
})

// BENAR: guard client + sumber yang sah untuk server
api.interceptors.request.use((cfg) => {
  if (import.meta.client) {
    const t = localStorage.getItem('token')          // atau useCookie
    if (t) cfg.headers.set('Authorization', `Bearer ${t}`)
  }
  return cfg
})
```

### 3. Menyimpan refresh token di `localStorage`

```ts
localStorage.setItem('refreshToken', r)   // SALAH — XSS mencuri sesi permanen
// BENAR: refresh token di cookie HttpOnly milik backend; access token di memory
```

### 4. Meng-interceptor panggilan refresh itu sendiri

```ts
// SALAH: /auth/refresh kena 401 → interceptor refresh lagi → infinite loop
api.interceptors.response.use(ok, handler401)

// BENAR: skipPaths / instance terpisah
attachRefreshTokenInterceptor(api, {
  skipPaths: ['/auth/login', '/auth/refresh', '/auth/logout'],
  refresh: () => auth.post('/auth/refresh', { refreshToken }).then((r) => r.data),
  onLogout: () => {},
})
```

### 5. Lupa `eject` → interceptor menumpuk (terutama saat HMR/test)

```ts
// SALAH: tiap hot-reload memasang interceptor baru → header Authorization kembar, log 5x
api.interceptors.request.use(fn)

// BENAR: simpan id dan eject, atau pasang sekali di plugin yang idempoten
const id = api.interceptors.request.use(fn)
afterEach(() => { api.interceptors.response.eject(id) })
```

### 6. Menelan error di response error interceptor

```ts
// SALAH: return undefined (atau response palsu) → pemanggil melihat resolve dengan undefined
api.interceptors.response.use(ok, (err) => {
  console.error(err)
  // tidak ada return → undefined
})

// BENAR: teruskan reject, atau lempar error domain yang sudah dimapping
api.interceptors.response.use(ok, (err) => {
  report(err)
  return Promise.reject(err)
})
```

### 7. `await` hasil axios sebagai data mentah

```ts
const data = await api.get('/users/2')     // SALAH: data = AxiosResponse
console.log(data.id)                       // undefined

const { data: user } = await api.get<User>('/users/2')   // BENAR
console.log(user.id)
```

### 8. `defaults.headers.common` membawa kredensial ke domain lain

```ts
axios.defaults.headers.common['Authorization'] = `Bearer ${t}`   // SALAH
// ikut terkirim ke analytics, CDN gambar, API pihak ketiga → kebocoran token

// BENAR: instance dengan baseURL tersedera + interceptor di instance itu
const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE })
api.interceptors.request.use(bindAuth)
```

### 9. Memakai `CancelToken` (deprecated)

```ts
const source = axios.CancelToken.source()   // SALAH: legacy
api.get('/x', { cancelToken: source.token })

const controller = new AbortController()    // BENAR
api.get('/x', { signal: controller.signal })
```

### 10. Lupa `timeout` → request menggantung selamanya

```ts
axios.create({ baseURL: '/api' })                 // SALAH: timeout 0 (tanpa batas)
axios.create({ baseURL: '/api', timeout: 10_000 })  // BENAR
// tangani err.code === 'ECONNABORTED' di pemetaan error
```

### 11. Token dibaca dari closure basi (stale closure)

```ts
const token = readToken()                     // SALAH: nilai dibuka SEKALI saat pemasangan
api.interceptors.request.use((cfg) => {
  cfg.headers.set('Authorization', `Bearer ${token}`)   // token lama terus dipakai setelah login ulang
  return cfg
})

// BENAR: baca di dalam interceptor, tepat sebelum request dikirim
api.interceptors.request.use((cfg) => {
  const token = readToken()                   // dipanggil ulang tiap request → selalu segar
  if (token && !cfg.skipAuth) cfg.headers.set('Authorization', `Bearer ${token}`)
  return cfg
})
```

Ciri-cirinya: request pertama sukses, request setelah refresh/logout masih membawa token lama.

### 12. Lupa `await` pada refresh → replay dengan token lama

```ts
// SALAH: refresh() tidak ditunggu — replay jalan sebelum token baru tersedia
original._retry = true
refresh()                                     // promise mengambang
original.headers.set('Authorization', `Bearer ${accessToken}`)  // masih token basi → 401 → reject
return http.request(original)

// BENAR: tunggu hasil refresh (atau antrean single-flight, bagian C)
const token = await waitUntilRefreshed()      // lastToken / antrean pending
original.headers.set('Authorization', `Bearer ${token}`)
return http.request(original)
```

`refresh()` tanpa `await`/`.catch` juga melempar *uncaught rejection* bila endpoint refresh gagal — logout tak pernah terpanggil.

### 13. Double `Content-Type` / menimpa header bawaan

```ts
// SALAH: instance sudah set 'Content-Type': 'application/json', lalu ditulis lagi per request
// dengan cara yang menduplikasi atau mengubah makna (mis. multipart jadi json)
api.post('/upload', formData, {
  headers: { 'Content-Type': 'application/json' },   // SALAH: FormData butuh multipart boundary
})

// BENAR: biarkan axios menentukan untuk FormData/URLSearchParams; hanya set bila perlu
api.post('/upload', formData)                        // Content-Type multipart otomatis
api.post('/login', body, {
  headers: { 'Content-Type': 'application/json' },  // oke — body memang JSON
})
// Atau hapus header eksplisit agar default instance menang:
api.post('/login', body, { headers: { 'Content-Type': undefined } })
```

`Content-Type` juga masuk daftar header yang tidak boleh diteruskan sembarangan (dilarang diubah pada mode `no-cors`); duplikasi header terjadi bila menulis objek headers mentah di atas `AxiosHeaders` instance — pakai `config.headers.set(...)`/`headers.delete(...)`.

## I. Perbandingan

Tabel besar axios vs `$fetch` vs native `fetch` ada di bagian E. Tambahan untuk keputusan arsitektur AskVue:

<table>
<thead>
  <tr>
    <th>
      Kebutuhan AskVue
    </th>
    
    <th>
      Pilihan
    </th>
    
    <th>
      Alasan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Login ReqRes + simpan token
    </td>
    
    <td>
      <code>
        $fetch
      </code>
      
       atau axios
    </td>
    
    <td>
      Sekali panggilan, tanpa state interceptor
    </td>
  </tr>
  
  <tr>
    <td>
      Refresh JWT + replay antrean
    </td>
    
    <td>
      <strong>
        axios
      </strong>
    </td>
    
    <td>
      Single-flight interceptor global jauh lebih bersih
    </td>
  </tr>
  
  <tr>
    <td>
      Streaming Pollinations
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
      Kendali penuh atas reader/decoder, lihat <a href="/concepts/learning/data-fetching-patterns">
        data-fetching-patterns
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Query Rick and Morty
    </td>
    
    <td>
      Apollo (#47)
    </td>
    
    <td>
      Bukan HTTP client biasa — cache GraphQL
    </td>
  </tr>
  
  <tr>
    <td>
      Cache list + invalidasi
    </td>
    
    <td>
      Vue Query (#48)
    </td>
    
    <td>
      Lapisan di atas HTTP client mana pun
    </td>
  </tr>
</tbody>
</table>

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
        axios.create(cfg)
      </code>
    </td>
    
    <td>
      <code>
        (config?: AxiosRequestConfig): AxiosInstance
      </code>
    </td>
    
    <td>
      Instance dengan defaults sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        instance.get/post/...
      </code>
    </td>
    
    <td>
      <code>
        (url, config?) => Promise<AxiosResponse<T>>
      </code>
    </td>
    
    <td>
      Generic <code>
        T
      </code>
      
       = tipe <code>
        data
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        config
      </code>
      
       utama
    </td>
    
    <td>
      <code>
        { baseURL, url, method, params, data, headers, timeout, signal, responseType, validateStatus, withCredentials }
      </code>
    </td>
    
    <td>
      <code>
        data
      </code>
      
       tidak pernah di-merge dari defaults
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        AxiosResponse<T>
      </code>
    </td>
    
    <td>
      <code>
        { data: T, status, statusText, headers, config, request }
      </code>
    </td>
    
    <td>
      <code>
        await res
      </code>
      
       ≠ <code>
        res.data
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        AxiosError
      </code>
    </td>
    
    <td>
      <code>
        { message, name, code, status, response, request, config, toJSON() }
      </code>
    </td>
    
    <td>
      Guard: <code>
        axios.isAxiosError(err)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        code
      </code>
      
       umum
    </td>
    
    <td>
      <code>
        ERR_BAD_REQUEST
      </code>
      
      , <code>
        ERR_BAD_RESPONSE
      </code>
      
      , <code>
        ECONNABORTED
      </code>
      
      , <code>
        ETIMEDOUT
      </code>
      
      , <code>
        ERR_NETWORK
      </code>
      
      , <code>
        ERR_CANCELED
      </code>
      
      , <code>
        ERR_INVALID_URL
      </code>
    </td>
    
    <td>
      <code>
        ERR_NETWORK
      </code>
      
       bisa berarti CORS
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        interceptors.request.use(onFulfilled, onRejected?, opts?)
      </code>
    </td>
    
    <td>
      → <code>
        number
      </code>
      
       (id)
    </td>
    
    <td>
      LIFO; <code>
        opts: { synchronous, runWhen }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        interceptors.response.use(onFulfilled, onRejected?)
      </code>
    </td>
    
    <td>
      → <code>
        number
      </code>
      
       (id)
    </td>
    
    <td>
      FIFO; 2xx → fulfilled
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        eject(id)
      </code>
      
       / <code>
        clear()
      </code>
    </td>
    
    <td>
      lepas satu / semua
    </td>
    
    <td>
      Wajib saat test & HMR
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        axios.isCancel(err)
      </code>
    </td>
    
    <td>
      boolean
    </td>
    
    <td>
      Cek pembatalan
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
        { signal }
      </code>
      
       → <code>
        abort()
      </code>
    </td>
    
    <td>
      <code>
        code: 'ERR_CANCELED'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        validateStatus
      </code>
    </td>
    
    <td>
      <code>
        (status: number) => boolean
      </code>
    </td>
    
    <td>
      Default <code>
        s >= 200 && s < 300
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        transitional.clarifyTimeoutError
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
      
       → <code>
        ETIMEDOUT
      </code>
      
       alih-alih <code>
        ECONNABORTED
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        redact: string[]
      </code>
    </td>
    
    <td>
      opsi config
    </td>
    
    <td>
      Menyensor header sensitif di <code>
        toJSON()
      </code>
      
      /log
    </td>
  </tr>
</tbody>
</table>

## K. Best Practices

1. **Selalu pakai instance axios.create({ baseURL })** untuk API aplikasi; jangan menyentuh `axios.defaults` global yang membawa kredensial.
2. **Tetapkan timeout di setiap instance** dan petakan `ECONNABORTED` ke pesan "server lambat" di lapisan error.
3. **Refresh token: single-flight + skip endpoint auth + instance terpisah** — tiga syarat wajib pola bagian C.
4. **Access token di memory, refresh token di cookie HttpOnly** — jangan refresh token di `localStorage`.
5. **Guard SSR**: baca token penyimpanan browser hanya di `import.meta.client` / `onMounted`; sumber token di server = cookie request masuk.
6. **Interceptor error wajib return Promise.reject(err)** — menelan error di interceptor membuat pemanggil menerima `undefined` yang lolos dari `try/catch`.
7. **eject interceptor yang dipasang di test/setup** agar tidak menumpuk antar kasus.
8. **Gunakan isAxiosError + err.status/err.response.data** untuk pemetaan error bertipe; jangan mem-parsing `err.message` sebagai API.
9. **headers.set() (AxiosHeaders), bukan headers.Authorization = mentah** — struktur internal axios v1 adalah class `AxiosHeaders`.
10. **Hindari CancelToken** — gunakan `AbortController`; ini juga menyelaraskan kode dengan native `fetch`.
11. **Perjelas pemisahan tanggung jawab**: axios interceptor untuk lintas-request (auth, logging, error global → [error-handling](/concepts/learning/error-handling)), composable Vue untuk state per-halaman (loading/error refs).
12. **Satu HTTP client per domain API** — campur axios + `$fetch` untuk endpoint yang sama membuat dua jalur refresh dan dua perilaku error.

## L. Sumber

Di-fetch sebelum menulis halaman ini:

- [https://axios-http.com/docs/intro](https://axios-http.com/docs/intro) — instalasi & import (default vs named export), request pertama, anjuran `timeout` di produksi. *URL di-redirect ke /pages/getting-started/first-steps.*
- [https://axios-http.com/docs/req_config](https://axios-http.com/docs/req_config) — field request config: `url`, `method`, `baseURL`, `allowAbsoluteUrls`, `headers`, `params`, `paramsSerializer`, `data`, `transformRequest`/`transformResponse`, `timeout`, `withCredentials`, `adapter` (xhr/http/fetch), `auth`, `responseType`, `signal`/`cancelToken`, `validateStatus` (default 200–299), `onUploadProgress`/`onDownloadProgress`, `maxContentLength`, `redact`. *Di-redirect ke /pages/advanced/request-config.*
- [https://axios-http.com/docs/response_schema](https://axios-http.com/docs/response_schema) — bentuk `AxiosResponse` (`data`, `status`, `statusText`, `headers`, `config`, `request`), field tambahan untuk respons gagal, membaca `response.data` bertipe. *Di-redirect ke /pages/advanced/response-schema.*
- [https://axios-http.com/docs/interceptors](https://axios-http.com/docs/interceptors) — sintaks `request.use`/`response.use`, `eject` & `clear`, flag `{ synchronous: true }`, `runWhen`, **urutan eksekusi (request LIFO, response FIFO)**, perilaku multiple interceptors. *Di-redirect ke /pages/advanced/interceptors.*
- [https://axios-http.com/docs/handling_errors](https://axios-http.com/docs/handling_errors) — tabel properti error (`message`, `name`, `stack`, `config`, `code`, `status`), daftar kode error (`ECONNABORTED`, `ETIMEDOUT`, `ERR_NETWORK`, `ERR_CANCELED`, `ERR_BAD_REQUEST`, `ERR_BAD_RESPONSE`, `ERR_INVALID_URL`, dll.), pola tiga cabang `error.response`/`error.request`/`error.message`, `validateStatus`, `transitional.clarifyTimeoutError`, `toJSON()`, `redact`. *Di-redirect ke /pages/advanced/error-handling.*
- [https://axios-http.com/docs/config_defaults](https://axios-http.com/docs/config_defaults) — `axios.defaults`, custom instance defaults, **urutan precedence** (library → instance → request), catatan `data` tidak di-inherit, peringatan `headers.common` terkirim ke semua domain. *Di-redirect ke /pages/advanced/config-defaults.*
- [https://reqres.in/](https://reqres.in/) — API demo publik: `POST /api/login` & `/api/register` menghasilkan token nyata, kegagalan disengaja (401 password salah, 400 field kurang), koleksi users/todos/orders/employees/posts, rate-limit per IP + API key, referensi `reqres.in/api-docs`
- [https://ofetch.unjs.io/](https://ofetch.unjs.io/) — kolom `$fetch` di tabel perbandingan: auto-throw `!response.ok`, `retry`/`retryStatusCodes`, `timeout`, `baseURL`, 4 interceptor per-panggilan, `ofetch.create`
- [https://nuxt.com/docs/4.x/getting-started/data-fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching) — `$fetch` untuk interaksi client-side, `useFetch`/`useAsyncData` untuk data awal (payload, dedupe), catatan `useRequestHeaders`/`useRequestFetch` untuk cookie SSR
- [https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) — kolom native `fetch`: opsi `signal`, `credentials`, `AbortController`, `res.ok`, `content-type`

Catatan URL: `https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_the_Fetch_API` mengembalikan **404** — jalur yang benar adalah `/Web/API/Fetch_API/Using_Fetch` (sudah di-fetch, tercantum di atas).

## Related

- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — #43–#45: native `fetch`, streaming, composable state machine, `useFetch` Nuxt
- [graphql-with-vue](/concepts/learning/graphql-with-vue) — #47 apollo: transport GraphQL di atas HTTP client mana pun
- [vue-query](/concepts/learning/vue-query) — #48 tanstack-query: cache & invalidasi di atas HTTP client mana pun
- [error-handling](/concepts/learning/error-handling) — pemetaan error global → toast, `onErrorCaptured`, handler global Vue/Nuxt
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — composable mengembalikan ref; `watch` untuk reaksi perubahan data auth
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — `onBeforeUnmount` untuk `controller.abort()`, `onMounted` untuk akses browser API
- [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md) — target implementasi: `app/plugins/api.ts`, `useApi()`, auth ReqRes, refresh JWT
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #46 dari 82 topik, seksi 13g. API Calls (praktik Tahap 2)
