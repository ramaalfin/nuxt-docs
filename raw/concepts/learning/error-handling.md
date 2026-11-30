# Error Handling di Vue

> 

## Error Handling di Vue

> **Urutan baca**: #73 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 6. App Configurations (Tahap 4).
> Sebelumnya: #72 debugging → [vue-debugging](/concepts/learning/vue-debugging) · Berikutnya: #74 vitest → [vue-testing](/concepts/learning/vue-testing) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa error di Vue perlu ditangani khusus?**
Di aplikasi besar, error tidak bisa diandalkan muncul di console satu-satu
— ada yang terjadi di async callback, ada yang di promise yang tidak di-await,
ada yang di komponen dalam pohon dalam. Tanpa handler global, semuanya mengambang
dan pengguna hanya melihat layar kosong. Vue menyediakan lapis demi lapis:
`app.config.errorHandler` untuk seluruh aplikasi, `onErrorCaptured` per
komponen, dan pola error boundary. Di AskVue semuanya dirangkai menjadi
toast + log — lihat praktiknya di [vue-debugging](/concepts/learning/vue-debugging).

Vue menyediakan beberapa API untuk menangkap dan manage error di berbagai level: global (aplikasi), component, dan async operations. Prinsip desainnya berlapis: error ditangkap di komponen tempat ia terjadi → propagasi ke atas lewat `errorCaptured` hooks → terakhir sampai ke `app.config.errorHandler` global.

## 1. Global Error Handler

### app.config.errorHandler

Menangkap semua unhandled errors yang terjadi di dalam component tree:

```js
import { createApp } from 'vue'

const app = createApp(App)

app.config.errorHandler = (err, instance, info) => {
  // err        → Error object yang terjadi
  // instance   → Component Vue tempat error terjadi
  // info       → String berisi execution context

  console.error('Error:', err.message)
  console.error('Component:', instance?.$options?.name)
  console.error('Context:', info)

  // Kirim ke logging service
  logToService(err, info)
}

app.mount('#app')
```

Signature resmi (TypeScript):

```ts
app.config.errorHandler?: (
  err: unknown,
  instance: ComponentPublicInstance | null,
  info: string
) => void
```

Penting:

- Harus di-set **sebelum** `app.mount()` (lakukan semua konfigurasi app dulu).
- `instance` bisa `null` (mis. error di luar konteks komponen).
- Sumber error yang **bisa** ditangkap: component renders, **event handlers** (termasuk `@click`), lifecycle hooks, `setup()`, watchers, custom directive hooks, transition hooks.
- Perilaku default bila handler tidak diset: development → error di-re-throw (supaya menonjol); production → hanya di-log ke console (dampak minimal ke user). Atur dengan `app.config.throwUnhandledErrorInProduction` (lihat bagian Production).
- Di production, argumen `info` berupa **kode pendek**, bukan string lengkap — pemetaan kode→string ada di [Production Error Code Reference](https://vuejs.org/error-reference/#runtime-errors).

#### Parameter `info`

Parameter `info` adalah string yang memberitahu execution context:

```text
info values:
  "render function"     → Error saat rendering/template
  "setup function"      → Error di dalam setup()
  "watcher"             → Error di dalam watch/watchEffect
  "mounted hook"        → Error di dalam onMounted
  "vnode hook"          → Error di dalam lifecycle vnode hook
  "directive hook"      → Error di dalam custom directive hook
  "transition hook"     → Error di dalam transition callbacks
  "async component"     → Error saat load lazy component
```

Selain itu error di **event handler** (mis. fungsi yang dipanggil `@click`) juga masuk ke handler dengan info konteks event yang sesuai — jadi `errorHandler` global adalah tempat tunggal untuk seluruh error runtime yang lolos dari try/catch lokal.

### app.config.warnHandler

Menangkap semua Vue warnings (hanya di development mode):

```js
app.config.warnHandler = (msg, instance, trace) => {
  // msg    → Warning message dari Vue
  // instance → Component yang menyebabkan warning
  // trace  → Component tree trace (parent → child)

  console.warn('Vue Warning:', msg)
  console.warn('Component trace:', trace)

  // Kirim ke monitoring
  trackWarning(msg, trace)
}
```

#### Contoh Output `trace`

```text
"<Root> → <ParentComponent> → <ChildComponent>"
```

Trace ini sangat membantu untuk menemukan component mana yang menyebabkan warning.

Catatan penting:

- Warning Vue **hanya ada di development** — `warnHandler` diabaikan di production (semua pengecekan warning sudah di-strip dari bundle).
- Fungsinya utamanya untuk **debug session** (menyaring noise agar fokus ke warning tertentu); semua warning seharusnya dibereskan di development, bukan disembunyikan permanen.
- `warnHandler` menangkap warning, **bukan** error — jangan menggunakannya sebagai pengganti `errorHandler`.

### app.config.performance (pelengkap)

Bukan error API, tapi relevan untuk quality: set `app.config.performance = true` di development mengaktifkan performance markers (init, compile, render, patch) di Chrome DevTools timeline. Hanya bekerja di development mode dan browser yang mendukung `performance.mark`.

## 2. Component-Level Error Handling

### onErrorCaptured

Hook yang dipanggil saat error terjadi di dalam child component tree:

```vue
<script setup>
import { onErrorCaptured, ref } from 'vue'

const error = ref(null)

onErrorCaptured((err, instance, info) => {
  error.value = { message: err.message, info }

  // Return false untuk stop error propagation ke parent
  return false
})
</script>

<template>
  <div v-if="error" class="error-boundary">
    <h2>Something went wrong</h2>
    <p>{{ error.message }}</p>
    <button @click="error = null">Retry</button>
  </div>
  <slot v-else />
</template>
```

Signature resmi:

```ts
type ErrorCapturedHook = (
  err: unknown,
  instance: ComponentPublicInstance | null,
  info: string
) => boolean | void
```

Sumber error yang bisa di-capture sama dengan `errorHandler`: renders, event handlers, lifecycle hooks, `setup()`, watchers, directive hooks, transition hooks.

#### Semantik propagasi (aturan resmi)

1. **Default**: error tetap dikirim ke `app.config.errorHandler` bila didefinisikan — supaya reporting analytics tetap terpusat walaupun sudah ditangkap komponen.
2. **Bubbling bottom-to-top**: jika ada beberapa `errorCaptured` di rantai parent, **semuanya** dipanggil untuk error yang sama, berurutan dari yang paling dalam ke paling luar (mirip bubbling event DOM).
3. **return false = "sudah ditangani, jangan lanjut"** — mencegah `errorCaptured` lain **dan** `app.config.errorHandler` dipanggil untuk error ini. Gunakan hanya saat komponen memang men-display fallback UI-nya sendiri.
4. **Hook-nya sendiri melempar error** → error baru DAN error asli dikirim ke `app.config.errorHandler` (error handler tidak boleh crash diam-diam).
5. **Jangan render konten yang menyebabkan error** di state error — kalau error state masih merender konten bermasalah yang sama, komponen masuk infinite render loop.

#### Options API: `errorCaptured`

Setara Options API dari `onErrorCaptured` (dokumentasi: [Options: Lifecycle](https://vuejs.org/api/options-lifecycle#errorcaptured)):

```js
export default {
  errorCaptured(err, instance, info) {
    if (shouldHandle(err)) {
      this.uiError = err
      return false // stop propagation
    }
    // return undefined → error tetap lanjut ke atas
  }
}
```

Aturan propagasi identik dengan Composition API.

### Options API + Composition API: kapan dipanggil

`onErrorCaptured` harus dipanggil **sinkron** di phase setup (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks)). Ia menangkap error dari descendant — bukan error di komponen itu sendiri pada saat setup-nya sendiri gagal (error setup sendiri langsung naik ke atas tanpa melewati hook-nya sendiri).

#### Caveat async setup()

Pada komponen dengan `setup()` async (top-level `await`), Vue **tetap mencoba render template** walaupun `setup()` melempar error — yang bisa memicu error kedua (template mengakses properties yang tidak ada dari setup context gagal). Saat men-capture komponen seperti ini, siapkan handler untuk **kedua** gelombang error (setup failure datang lebih dulu).

#### Caveat penggantian child di dalam `<Suspense>`

Mengganti child component yang error di kedalaman `<Suspense>` bisa menyebabkan hydration mismatch di SSR. Praktik yang disarankan: pisahkan logic yang bisa throw dari `setup()` child ke fungsi terpisah, jalankan di `setup()` parent dengan `try/catch`, lalu hanya render child bila aman.

#### Error Boundary Pattern

```vue
<!-- ErrorBoundary.vue -->
<script setup>
import { ref, onErrorCaptured } from 'vue'

const error = ref(null)
const reset = () => { error.value = null }

onErrorCaptured((err) => {
  error.value = err
  return false // Stop propagation
})
</script>

<template>
  <div>
    <div v-if="error">
      <slot name="error" :error="error" :reset="reset" />
    </div>
    <slot v-else />
  </div>
</template>
```

```vue
<!-- Penggunaan -->
<ErrorBoundary>
  <template #error="{ error, reset }">
    <div class="error-panel">
      <p>Error: {{ error.message }}</p>
      <button @click="reset">Coba lagi</button>
    </div>
  </template>

  <RiskyComponent />
</ErrorBoundary>
```

Pattern ini setara dengan konsep error boundary di React, tapi manual (Vue tidak punya built-in boundary selain Nuxt's `<NuxtErrorBoundary>` — lihat bagian Nuxt).

## 3. Async Error Handling

### Error di event handler vs di luar Vue

```js
// ✅ Error di event handler DOM DITANGKAP app.config.errorHandler
// <button @click="handleClick">
function handleClick() {
  throw new Error('boom') // → errorHandler(err, instance, 'in event handler')
}

// ❌ Error di setTimeout/callback eksternal BYPASS Vue error handlers
setTimeout(() => {
  someAsyncFunction().catch(err => {
    // Ini TIDAK akan ditangkap oleh app.config.errorHandler
  })
}, 1000)
```

### Unhandled Promise Rejections

```js
// ❌ Error di setTimeout BYPASS Vue error handlers
setTimeout(() => {
  someAsyncFunction().catch(err => {
    // Ini TIDAK akan ditangkap oleh app.config.errorHandler
  })
}, 1000)

// ✅ Handle sendiri
async function safeOperation() {
  try {
    await someAsyncFunction()
  } catch (err) {
    // Tangkap sendiri, atau kirim ke errorHandler manual
    app.config.errorHandler(err, null, 'async operation')
  }
}
```

### Watchers: sinkron vs async

```js
import { watch, watchEffect } from 'vue'

// ✅ Callback sinkron — error masuk ke errorHandler / errorCaptured
watch(count, (newVal) => {
  JSON.parse(newVal) // throw → ditangkap Vue ("watcher")
})

// ⚠️ Callback async — error SETELAH await menjadi unhandled rejection
watch(count, async (newVal) => {
  const res = await fetch(`/api/${newVal}`)
  res.json() // rejection di sini TIDAK melewati Vue error pipeline
})

// ✅ Fix: try/catch di dalam callback async
watch(count, async (newVal) => {
  try {
    const res = await fetch(`/api/${newVal}`)
    await res.json()
  } catch (err) {
    app.config.errorHandler(err, null, 'watcher')
  }
})

// watchEffect: error sinkron ter-capture; sama aturannya bila async
watchEffect(() => {
  // sync errors → captured
})
```

### Global Promise Rejection Handler

```js
// Tangkap unhandled rejections (outside Vue)
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled rejection:', event.reason)
  event.preventDefault() // Prevent console error
})
```

## 4. Strategi App-Level vs Component-Level

<table>
<thead>
  <tr>
    <th>
      Kapan
    </th>
    
    <th>
      Pakai
    </th>
    
    <th>
      Alasan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Satu tempat logging/reporting seluruh app
    </td>
    
    <td>
      <code>
        app.config.errorHandler
      </code>
    </td>
    
    <td>
      Selalu terakhir menerima semua error yang tidak di-<code>
        return false
      </code>
      
      -kan
    </td>
  </tr>
  
  <tr>
    <td>
      Error pada area UI spesifik (widget, panel)
    </td>
    
    <td>
      <code>
        onErrorCaptured
      </code>
      
       + error boundary
    </td>
    
    <td>
      Fallback lokal, app tetap jalan
    </td>
  </tr>
  
  <tr>
    <td>
      Operasi yang bisa gagal (fetch, parse)
    </td>
    
    <td>
      <code>
        try/catch
      </code>
      
       lokal
    </td>
    
    <td>
      Kontrol penuh, bisa retry/cleanup
    </td>
  </tr>
  
  <tr>
    <td>
      Error yang "disebabkan" oleh input user (404, validasi)
    </td>
    
    <td>
      Throw error domain (Nuxt: <code>
        createError
      </code>
      
      )
    </td>
    
    <td>
      Bukan bug — UX menanganinya sebagai state
    </td>
  </tr>
  
  <tr>
    <td>
      Menyaring warning dev
    </td>
    
    <td>
      <code>
        app.config.warnHandler
      </code>
    </td>
    
    <td>
      Debugging, bukan error handling
    </td>
  </tr>
</tbody>
</table>

Rekomendasi berlapis (defense in depth):

1. `try/catch` untuk operasi yang Anda tahu bisa gagal dan bisa ditangani lokal.
2. Error boundary (`onErrorCaptured`) per region UI kritis (mis. area chat, editor).
3. `errorHandler` global sebagai jaring pengaman terakhir **sekaligus** titik terpadu reporting — jangan menggantikan (1) dan (2) dengannya.

## 5. Production Error Handling

```js
// Error handler yang berbeda untuk production
if (import.meta.env.PROD) {
  app.config.errorHandler = (err, instance, info) => {
    // Production: kirim ke error tracking service
    Sentry.captureException(err, {
      component: instance?.$options?.name,
      context: info
    })
  }
} else {
  app.config.errorHandler = (err, instance, info) => {
    // Development: log detail untuk debugging
    console.group('Vue Error')
    console.error('Error:', err)
    console.error('Component:', instance?.$options?.name)
    console.error('Info:', info)
    console.error('Stack:', err.stack)
    console.groupEnd()
  }
}
```

Poin production:

- **info berubah jadi kode pendek** di production (mis. string lengkap → kode 1-2 karakter); petakan via [error reference](https://vuejs.org/error-reference/#runtime-errors) saat membaca laporan.
- **Sourcemaps**: agar stack trace production bisa di-trace ke source, build dengan sourcemaps dan upload ke service (Sentry, Bugsnag, dst). Integrasi resmi tersedia untuk [Sentry](https://docs.sentry.io/platforms/javascript/guides/vue/) dan [Bugsnag](https://docs.bugsnag.com/platforms/javascript/vue/).
- **app.config.throwUnhandledErrorInProduction = true** — default production hanya me-log error tanpa melempar; jika Anda ingin error tetap di-throw supaya tertangkap global `window.onerror` / monitoring yang hook ke uncaught exceptions, set flag ini.
- **Development-only code harus di-strip**: pastikan build memakai production build Vue (`vue.runtime.esm-bundler.js` + `NODE_ENV=production`), supaya pengecekan dev tidak memperlambat production — lihat [template-compilation](/concepts/learning/template-compilation) dan [Production Deployment](https://vuejs.org/guide/best-practices/production-deployment).
- Error di `onErrorCaptured`/`errorHandler` **bukan** pengganti error boundary UX: di production, user tetap perlu fallback UI yang jelas, bukan layar kosong.

## 6. Error Handling di Nuxt

Nuxt adalah full-stack framework — sumber error bertambah: Vue lifecycle (SSR & CSR), startup app, Nitro server lifecycle, dan chunk loading.

### `error.vue` — halaman error global

Customisasi halaman error dengan menambah `app/error.vue` (bukan di `pages/` — ini bukan route, jangan pakai `definePageMeta`):

```vue
<!-- app/error.vue -->
<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const handleError = () => clearError({ redirect: '/' })
</script>

<template>
  <div>
    <h1>{{ error?.status }}</h1>
    <p>{{ error?.message }}</p>
    <button @click="handleError">Clear errors</button>
  </div>
</template>
```

Interface `NuxtError`:

```ts
interface NuxtError {
  status: number
  fatal: boolean
  unhandled: boolean
  statusText?: string
  data?: unknown
  cause?: unknown
  statusCode: number    // legacy alias status
  statusMessage?: string // legacy alias statusText
}
```

Halaman error dirender saat fatal error (unhandled error di server, atau `fatal: true` di client). Layout bisa dipakai di `error.vue` via `<NuxtLayout name="...">`. Field custom harus diletakkan di `data` (field lain hilang).

### createError / showError / useError / clearError

```ts
// createError — buat error object; direkomendasikan untuk DThrow
function createError(err: string | {
  cause?, data?, message?, name?, stack?, status?, statusText?, fatal?
}): Error

// showError — trigger full-screen error page dari mana pun (client),
// atau di server: middleware, plugins, setup()
function showError(err: string | Error | { status?, statusText? }): Error

// useError — ref global error yang sedang ditangani (SSR-friendly, reactive)
function useError(): Ref<NuxtError | undefined>

// clearError — clear error + opsional redirect
function clearError(options?: { redirect?: string }): Promise<void>
```

Perilaku `throw createError(...)`:

- **Server-side**: memicu full-screen error page (bisa di-clear dengan `clearError`).
- **Client-side**: melempar non-fatal error untuk ditangani sendiri; set `fatal: true` bila ingin full-screen error page.

```vue
<!-- pages/movies/[slug].vue -->
<script setup lang="ts">
const route = useRoute()
const { data } = await useFetch(`/api/movies/${route.params.slug}`)

if (!data.value) {
  throw createError({
    status: 404,
    statusText: 'Page Not Found',
  })
}
</script>
```

`showError` memanggil hook `app:error`; `clearError` me-reset state `useError()` dan memanggil `app:error:cleared`.

### Vue error hooks di Nuxt

```ts
// plugins/error-handler.ts
export default defineNuxtPlugin((nuxtApp) => {
  // Global Vue error handler — menerima SEMUA Vue error,
  // termasuk yang sudah ditangkap komponen
  nuxtApp.vueApp.config.errorHandler = (error, instance, info) => {
    // handle error, e.g. report to a service
  }

  // Hook Nuxt, berbasis onErrorCaptured
  nuxtApp.hook('vue:error', (error, instance, info) => {
    // handle error, e.g. report to a service
  })
})
```

Perbedaan: `vueApp.config.errorHandler` = handler Vue murni (seperti SPA biasa); `vue:error` = hook Nuxt yang bisa didaftarkan di banyak plugin (hookable — multiple listeners). Untuk plugin error handler lain, lihat [plugins docs](https://nuxt.com/docs/4.x/directory-structure/app/plugins).

### Startup errors & app:error

Nuxt memanggil hook `app:error` untuk error startup, termasuk: menjalankan plugins, hook `app:created`/`app:beforeMount`, rendering Vue app ke HTML (SSR), mounting app (client), hook `app:mounted`.

### Route middleware & server errors

- Error yang di-throw di middleware (throw 401/403, dll) memicu perilaku error Nuxt (error page / JSON tergantung context).
- Error di server routes/middleware Nitro mengembalikan JSON response — untuk error page, gunakan pola `createError` di bagian app atau handle di Nitro.
- Chunk loading error (deploy baru membuat URL chunk lama basi) ditangani Nuxt dengan hard reload otomatis; atur `experimental.emitRouteChunkError` (`false` | `manual`) untuk mengubah behavior.

### Nitro hooks (server runtime)

```ts
// server/plugins/error-logger.ts
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('error', (error, { event }) => {
    console.error('Nitro error:', error)
  })
})
```

Nitro hooks (seperti `render:html`, `render:response`, `error`) tersedia di server plugins — terpisah dari Vue error pipeline. Lihat [Lifecycle Hooks](https://nuxt.com/docs/4.x/guide/going-further/hooks).

### `<NuxtErrorBoundary>`

Boundary bawaan Nuxt untuk error client-side tanpa mengganti seluruh site dengan error page:

```vue
<template>
  <NuxtErrorBoundary @error="someErrorLogger">
    <template #error="{ error, clearError }">
      Local error: {{ error }}
      <button @click="clearError">Dismiss</button>
    </template>

    <RiskyPageContent />
  </NuxtErrorBoundary>
</template>
```

Navigasi ke route lain otomatis me-clear error boundary.

## Pitfall / Kesalahan Umum

### 1. Menelan error (swallowing)

```js
// ❌ Handler kosong: error hilang tanpa trace — debugging mustahil
app.config.errorHandler = () => {}

// ❌ onErrorCaptured return false tapi UI tidak menampilkan apa pun
onErrorCaptured(() => false)
```

```js
// ✅ Selalu log + tampilkan fallback + pertimbangkan rethrow setelah logging
app.config.errorHandler = (err, instance, info) => {
  report(err, { info, component: instance?.$options?.name })
}
```

### 2. Return value onErrorCaptured yang tidak disengaja

```js
// ❌ Mengira return error = "sudah ditangani"
onErrorCaptured((err) => {
  handle(err)
  return err // return selain false TIDAK men-stop propagasi —
             // error tetap naik ke parent dan app.config.errorHandler
})

// ✅ Hanya false yang men-stop; kalau memang sudah ditangani:
onErrorCaptured((err) => {
  handle(err)
  return false
})

// ✅ Kalau masih ingin errorHandler global tetap melapor: return nothing
onErrorCaptured((err) => {
  report(err) // return undefined → propagasi lanjut
})
```

Aturan resmi: **hanya return false** yang men-stop propagasi (dan mencegah `errorCaptured` lain + `app.config.errorHandler` dipanggil). Return `undefined` = error lanjut ke atas. Return nilai lain tidak dimaksudkan sebagai mekanisme kontrol — jangan mengandalkannya.

### 3. Errors di watchEffect vs watch async callbacks

```js
// ❌ Mengira semua error watcher masuk ke errorHandler
watch(user, async (u) => {
  await u.refresh() // rejection setelah await = unhandled rejection
})

// ✅ try/catch internal, atau pastikan refresh() tidak melempar
watch(user, (u) => { u.refresh().catch(report) })
```

Error **sinkron** di dalam callback watcher ter-capture (info `"watcher"`). Rejection **async** setelah `await`/`.then` adalah unhandled promise rejection biasa — tidak lewat pipeline Vue.

### 4. SSR vs client: error timing berbeda

```js
// ❌ Asumsi handler client-only cukup untuk app SSR
// Error di setup saat SSR terjadi SEBELUM client bundle jalan —
// app.config.errorHandler client tidak pernah sempat melihatnya.
```

```ts
// ✅ Di Nuxt: handle juga di server (plugin error handler, vue:error,
// Nitro error hook) dan sediakan error.vue
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.config.errorHandler = (err, instance, info) => {
    console.error('[vue]', err, info) // jalan di server & client
  }
})
```

Selain itu, lifecycle hooks client-only (`onMounted`, `onUpdated`, `onUnmounted`) tidak dipanggil di server — error yang "seharusnya" terjadi di sana tidak akan pernah terjadi saat SSR.

### 5. Mengganti error state dengan konten yang sama → infinite loop

```vue
<!-- ❌ Jika error berasal dari bagian template ini sendiri,
      menampilkan error lalu retry akan loop -->
<div v-if="!error">
  <BrokenThing />
</div>
<div v-else @click="error = null">Retry BrokenThing</div>

<!-- ✅ Pisahkan area yang bisa gagal; retry hanya setelah penyebab diperbaiki,
      atau batasi jumlah percobaan -->
```

Aturan resmi Vue: error state **tidak boleh** merender konten yang menyebabkan error, atau komponen masuk infinite render loop.

### 6. Mengandalkan warnHandler di production

`warnHandler` tidak pernah dipanggil di production (warning di-strip). Monitoring production hanya bisa memakai `errorHandler` + unhandled rejection + window error listener.

### 7. instance?.$options?.name kosong di production

Di production build, `instance?.$options?.name` bisa `undefined` untuk komponen yang namanya di-minify/di-infer. Sertakan info lain (`info`, route, user id) agar laporan tetap bisa ditelusuri.

### 8. Mengharapkan error di plugin Nuxt "re-run" otomatis

Bila plugin melempar error, plugin tersebut tidak dijalankan ulang sampai error di-clear. Jangan langsung memakai `$route`/`useRouter` di error page sebelum memastikan plugin yang diperlukan sudah jalan.

## Perbandingan: errorHandler vs onErrorCaptured vs try/catch vs Nuxt error page

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        app.config.errorHandler
      </code>
    </th>
    
    <th>
      <code>
        onErrorCaptured
      </code>
    </th>
    
    <th>
      <code>
        try/catch
      </code>
    </th>
    
    <th>
      Nuxt <code>
        error.vue
      </code>
      
       / <code>
        createError
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Level
    </td>
    
    <td>
      Global (app)
    </td>
    
    <td>
      Component tree (per subtree)
    </td>
    
    <td>
      Lokal (blok kode)
    </td>
    
    <td>
      Full-screen / route-level
    </td>
  </tr>
  
  <tr>
    <td>
      Menerima
    </td>
    
    <td>
      Semua error yang lolos
    </td>
    
    <td>
      Error dari descendant
    </td>
    
    <td>
      Error di bloknya
    </td>
    
    <td>
      Fatal error / throw eksplisit
    </td>
  </tr>
  
  <tr>
    <td>
      Kontrol UI
    </td>
    
    <td>
      Tidak (logging saja)
    </td>
    
    <td>
      Ya — bisa render fallback
    </td>
    
    <td>
      Ya — penuh
    </td>
    
    <td>
      Ya — ganti seluruh layar
    </td>
  </tr>
  
  <tr>
    <td>
      Stop propagasi
    </td>
    
    <td>
      — (ujung rantai)
    </td>
    
    <td>
      <code>
        return false
      </code>
    </td>
    
    <td>
      N/A (sudah tertangkap)
    </td>
    
    <td>
      N/A
    </td>
  </tr>
  
  <tr>
    <td>
      Jalan di SSR
    </td>
    
    <td>
      Ya (di server)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya (error page dirender server)
    </td>
  </tr>
  
  <tr>
    <td>
      Info konteks
    </td>
    
    <td>
      <code>
        (err, instance, info)
      </code>
    </td>
    
    <td>
      <code>
        (err, instance, info)
      </code>
    </td>
    
    <td>
      Error object saja
    </td>
    
    <td>
      <code>
        NuxtError
      </code>
      
       (status, data, dll)
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Reporting terpusat
    </td>
    
    <td>
      Error boundary per region
    </td>
    
    <td>
      Operasi yang bisa gagal
    </td>
    
    <td>
      Navigasi user ke state error
    </td>
  </tr>
</tbody>
</table>

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Level
    </th>
    
    <th>
      Menerima
    </th>
    
    <th>
      Use Case
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        app.config.errorHandler
      </code>
    </td>
    
    <td>
      Global
    </td>
    
    <td>
      <code>
        (err, instance, info)
      </code>
    </td>
    
    <td>
      Logging, monitoring, Sentry
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.config.warnHandler
      </code>
    </td>
    
    <td>
      Global (dev only)
    </td>
    
    <td>
      <code>
        (msg, instance, trace)
      </code>
    </td>
    
    <td>
      Dev warnings, debugging
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.config.performance
      </code>
    </td>
    
    <td>
      Global (dev only)
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      Performance markers DevTools
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        throwUnhandledErrorInProduction
      </code>
    </td>
    
    <td>
      Global
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      Force throw error di production
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onErrorCaptured
      </code>
    </td>
    
    <td>
      Component
    </td>
    
    <td>
      <code>
        (err, instance, info) => boolean | void
      </code>
    </td>
    
    <td>
      Error boundary, fallback UI
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        errorCaptured
      </code>
      
       (Options)
    </td>
    
    <td>
      Component
    </td>
    
    <td>
      <code>
        (err, instance, info) => boolean | void
      </code>
    </td>
    
    <td>
      Setara di Options API
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        unhandledrejection
      </code>
    </td>
    
    <td>
      Window
    </td>
    
    <td>
      <code>
        (event)
      </code>
    </td>
    
    <td>
      Async errors outside Vue
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        createError
      </code>
      
       (Nuxt)
    </td>
    
    <td>
      App/server
    </td>
    
    <td>
      <code>
        string | object
      </code>
    </td>
    
    <td>
      Throw error berstatus (404, dll)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        showError
      </code>
      
       (Nuxt)
    </td>
    
    <td>
      App
    </td>
    
    <td>
      <code>
        string | Error | object
      </code>
    </td>
    
    <td>
      Trigger error page dari mana pun
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useError
      </code>
      
       (Nuxt)
    </td>
    
    <td>
      App
    </td>
    
    <td>
      <code>
        Ref<NuxtError>
      </code>
    </td>
    
    <td>
      Baca error global reaktif
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        clearError
      </code>
      
       (Nuxt)
    </td>
    
    <td>
      App
    </td>
    
    <td>
      <code>
        { redirect? }
      </code>
    </td>
    
    <td>
      Clear error + redirect
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vue:error
      </code>
      
       hook (Nuxt)
    </td>
    
    <td>
      App hook
    </td>
    
    <td>
      <code>
        (err, instance, info)
      </code>
    </td>
    
    <td>
      Multi-listener Vue errors
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app:error
      </code>
      
       hook (Nuxt)
    </td>
    
    <td>
      App hook
    </td>
    
    <td>
      <code>
        (err)
      </code>
    </td>
    
    <td>
      Startup & fatal errors
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <NuxtErrorBoundary>
      </code>
    </td>
    
    <td>
      Component
    </td>
    
    <td>
      slot <code>
        #error
      </code>
    </td>
    
    <td>
      Boundary client-side ala React
    </td>
  </tr>
  
  <tr>
    <td>
      Nitro <code>
        error
      </code>
      
       hook
    </td>
    
    <td>
      Server
    </td>
    
    <td>
      <code>
        (error, { event })
      </code>
    </td>
    
    <td>
      Error Nitro runtime
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Selalu handle error di production** — Jangan biarkan error crash seluruh app tanpa fallback; pasang `errorHandler` yang melapor + UX yang jelas.
2. **Gunakan Error Boundary pattern** — Isolate errors ke component tree tertentu; app sekitar tetap hidup.
3. **Kirim ke monitoring service** — Sentry, LogRocket, atau custom backend; upload sourcemaps agar stack trace berguna.
4. **Tangkap promise rejection manual** — `setTimeout` dan external callbacks bypass Vue handlers; async watch callback butuh `try/catch` sendiri.
5. **Gunakan warnHandler untuk dev** — Track Vue warnings agar code lebih clean; jangan andalkan di production.
6. **Return false dari onErrorCaptured** — Hanya jika error benar-benar sudah ditangani (fallback tampil); jangan menelan tanpa handling.
7. **Di Nuxt, combine vueApp.config.errorHandler + vue:error + error.vue** — reporting, hooking multi-plugin, dan UX error page punya peran masing-masing.
8. **Jangan render ulang konten penyebab error** di error state — cegah infinite render loop; tawarkan aksi aman (retry terbatas, kembali ke home via `clearError({ redirect })`).
9. **Pisahkan error domain dari error bug** — 404/401 bukan exception monitoring; `createError({ status })` untuk domain, melempar `Error` biasa untuk bug.
10. **Set app.config.errorHandler sebelum mount()** — konfigurasi app dulu, mount belakangan.

## Sumber

- [https://vuejs.org/api/application](https://vuejs.org/api/application)
- [https://vuejs.org/api/composition-api-lifecycle](https://vuejs.org/api/composition-api-lifecycle)
- [https://vuejs.org/api/options-lifecycle](https://vuejs.org/api/options-lifecycle)
- [https://vuejs.org/guide/essentials/application](https://vuejs.org/guide/essentials/application)
- [https://vuejs.org/guide/best-practices/production-deployment](https://vuejs.org/guide/best-practices/production-deployment)
- [https://vuejs.org/error-reference/](https://vuejs.org/error-reference/)
- [https://nuxt.com/docs/4.x/getting-started/error-handling](https://nuxt.com/docs/4.x/getting-started/error-handling)
- [https://nuxt.com/docs/4.x/api/utils/show-error](https://nuxt.com/docs/4.x/api/utils/show-error)
- [https://nuxt.com/docs/4.x/api/composables/use-error](https://nuxt.com/docs/4.x/api/composables/use-error)
- [https://nuxt.com/docs/4.x/api/utils/clear-error](https://nuxt.com/docs/4.x/api/utils/clear-error)
- [https://nuxt.com/docs/4.x/directory-structure/app/error](https://nuxt.com/docs/4.x/directory-structure/app/error)
- [https://nuxt.com/docs/4.x/directory-structure/app/plugins](https://nuxt.com/docs/4.x/directory-structure/app/plugins)
- [https://nuxt.com/docs/4.x/guide/going-further/hooks](https://nuxt.com/docs/4.x/guide/going-further/hooks)

## Related

- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — semua lifecycle hooks yang error-nya bisa ter-capture
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `watch`/`watchEffect` dan timing error watcher
- [template-compilation](/concepts/learning/template-compilation) — runtime warnings vs compile errors; production build stripping
- [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) — di mana error render terjadi dalam pipeline render
- [template-directives](/concepts/learning/template-directives) — directive hooks sebagai sumber error (`directive hook`)
- [slots](/concepts/learning/slots) — pola fallback UI serupa dengan error boundary
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #73 dari 82 topik (seksi 6. App Configurations)
