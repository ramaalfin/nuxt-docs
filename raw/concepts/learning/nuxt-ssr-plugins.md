# Nuxt SSR & Plugins

> 

## Nuxt SSR & Plugins

> **Urutan baca**: #58 ssr, #59 ssg, #60 app-configurations, #61 nuxtjs, #62 plugins dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13a. SSR / SSG / Nuxt · 6. App Configurations · 12. Advanced Topics (Tahap 3).
> Sebelumnya: #56–#57 routing → [nuxt-routing-middleware](/concepts/learning/nuxt-routing-middleware) · Berikutnya: #63 tailwind → [tailwind-css](/concepts/learning/tailwind-css) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa butuh Nuxt, bukan Vue biasa + Vite?**
Kalau Vue + Vite sudah cukup, kenapa banyak perusahaan pakai Nuxt? Jawabannya:
masalah *di luar* komponen. Siapa yang bikin struktur folder seragam agar 5
orang di tim tidak beda-beda? Siapa yang mengurus agar halaman bisa tampil
tanpa menunggu JavaScript jalan (penting untuk SEO dan sinyal pertama yang
cepat)? Di Vue biasa, semua itu diserahkan ke tim untuk merangkai sendiri; di
Nuxt sudah menjadi konvensi — tinggal ikuti. Itulah kenapa kelas
[tutorial-vuejs-dasar-pzn](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/tutorial-vuejs-dasar-pzn.md) berhenti di Vue dasar, dan lanjutan
"produksi-seriusnya" ada di sini: SSR, konfigurasi, dan plugins.

Lima topik digabung di sini karena membentuk satu rantai pemahaman: **#61 nuxtjs** = *apa itu Nuxt* (kerangka kerja yang dipakai untuk semua topik berikutnya), **#58 ssr** = *bagaimana HTML lahir di server lalu di-hydrate di browser*, **#59 ssg** = *bagaimana HTML itu bisa dibuat sekali saat build*, **#60 app-configurations** = *di mana kamu mengatur perilaku rendering itu semua* (`nuxt.config.ts` + `app.config.ts`), dan **#62 plugins** = *di mana kamu menancapkan kode eksternal (analytics, auth, direktif) ke siklus hidup aplikasi*. #61 dipindahkan ke depan sebagai konteks, lalu #58 → #62 mengikuti urutan logis.

## A. #61 Nuxt: Meta-Framework di Atas Vue

Dari [Introduction](https://nuxt.com/docs/4.x/getting-started/introduction): Nuxt adalah framework open-source untuk membuat aplikasi web full-stack type-safe dan performan di atas Vue.js, dengan konvensi berbasis direktori, HMR saat dev, dan **server-side rendering bawaan** tanpa harus mengonfigurasi server sendiri. Nuxt tanpa vendor lock-in: output-nya bisa dideploy ke Node.js, statis, serverless, maupun edge.

### Apa yang Ditambahkan Nuxt di Atas Vue

- **File-based routing** — route lahir dari struktur `app/pages/`.
- **Code splitting otomatis** — chunk per route tanpa pengaturan manual.
- **SSR out of the box** — `nuxt dev` / `nuxt build` sudah menghasilkan server render.
- **Auto-imports** — `ref`, `useFetch`, komponen, composables terpakai tanpa `import` (lihat bagian A.4).
- **Data-fetching utilities SSR-aware** — `useFetch`/`useAsyncData` dengan payload → [data-fetching-patterns](/concepts/learning/data-fetching-patterns).
- **Zero-config TypeScript** — `tsconfig` dan tipe di-generate ke `.nuxt/`.
- **Server engine Nitro** — `server/api/`, `server/middleware/`, storage, dan deployment universal dalam satu output `.output/`.

### Vue vs Nuxt

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Vue + Vite (SPA)
    </th>
    
    <th>
      Nuxt 4
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Routing
    </td>
    
    <td>
      pasang <code>
        vue-router
      </code>
      
       manual, daftar route di kode
    </td>
    
    <td>
      file-based <code>
        app/pages/
      </code>
      
      , route otomatis
    </td>
  </tr>
  
  <tr>
    <td>
      Rendering default
    </td>
    
    <td>
      CSR (browser)
    </td>
    
    <td>
      <strong>
        universal / SSR
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Data fetching awal halaman
    </td>
    
    <td>
      <code>
        fetch
      </code>
      
      /axios + composable buatan sendiri
    </td>
    
    <td>
      <code>
        useFetch
      </code>
      
      /<code>
        useAsyncData
      </code>
      
       + payload SSR
    </td>
  </tr>
  
  <tr>
    <td>
      State shared SSR-safe
    </td>
    
    <td>
      Pinia/manual, disiplin per-pengembang
    </td>
    
    <td>
      <code>
        useState
      </code>
      
       (keyed, terisolasi per request)
    </td>
  </tr>
  
  <tr>
    <td>
      Auto-import
    </td>
    
    <td>
      tidak (impor eksplisit)
    </td>
    
    <td>
      components, composables, utils, Vue API
    </td>
  </tr>
  
  <tr>
    <td>
      Server/API
    </td>
    
    <td>
      tidak ada (butuh backend terpisah)
    </td>
    
    <td>
      <code>
        server/api/*
      </code>
      
       (Nitro), server middleware, storage
    </td>
  </tr>
  
  <tr>
    <td>
      Head / SEO
    </td>
    
    <td>
      pasang <code>
        @unhead/vue
      </code>
      
       sendiri
    </td>
    
    <td>
      <code>
        app.head
      </code>
      
       + <code>
        useHead
      </code>
      
      /<code>
        useSeoMeta
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Konfigurasi build
    </td>
    
    <td>
      <code>
        vite.config.ts
      </code>
      
       + file terpisah
    </td>
    
    <td>
      satu <code>
        nuxt.config.ts
      </code>
      
       (vite, nitro, postcss, ...)
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      set manual
    </td>
    
    <td>
      zero-config, tipe di-generate
    </td>
  </tr>
  
  <tr>
    <td>
      Perintah
    </td>
    
    <td>
      <code>
        vite
      </code>
      
      , <code>
        vite build
      </code>
    </td>
    
    <td>
      <code>
        nuxt dev
      </code>
      
      , <code>
        nuxt build
      </code>
      
      , <code>
        nuxt generate
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Target deploy
    </td>
    
    <td>
      file statis
    </td>
    
    <td>
      node, statis, serverless, edge
    </td>
  </tr>
</tbody>
</table>

### Direct (Client) vs Universal Rendering

Istilah di docs [Rendering Modes](https://nuxt.com/docs/4.x/guide/concepts/rendering):

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      Client-side (direct) rendering
    </th>
    
    <th>
      Universal rendering
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Siapa yang mengubah Vue → HTML
    </td>
    
    <td>
      browser, setelah JS diunduh
    </td>
    
    <td>
      server (Nitro), lalu browser saat hydrate
    </td>
  </tr>
  
  <tr>
    <td>
      Isi <code>
        <div id="__nuxt">
      </code>
      
       di HTML awal
    </td>
    
    <td>
      <strong>
        kosong
      </strong>
    </td>
    
    <td>
      <strong>
        penuh
      </strong>
      
       (sudah ter-render)
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan interaktif
    </td>
    
    <td>
      setelah JS selesai diunduh + dieksekusi
    </td>
    
    <td>
      setelah hydration selesai
    </td>
  </tr>
  
  <tr>
    <td>
      SEO
    </td>
    
    <td>
      lambat/berisiko (crawler tak menunggu)
    </td>
    
    <td>
      langsung terindeks
    </td>
  </tr>
  
  <tr>
    <td>
      Biaya infra
    </td>
    
    <td>
      hosting statis murah
    </td>
    
    <td>
      butuh proses server (atau cache CDN)
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      SaaS, back-office, game, admin
    </td>
    
    <td>
      blog, marketing, portfolio, e-commerce, marketplace
    </td>
  </tr>
</tbody>
</table>

Default Nuxt adalah universal; beralih ke CSR cukup satu baris `ssr: false` (detail di bagian C dan D).

### Model Direktori (Nuxt 4)

```bash
-| app/                    # srcDir — sisi Vue (client + universal)
---| app.vue                # root component
---| pages/                 # file-based routing
---| components/            # auto-import
---| composables/           # auto-import (useXxx)
---| utils/                 # auto-import
---| plugins/               # plugins Nuxt (bagian G)
---| layouts/               # layout per route
---| middleware/            # route middleware (navigasi)
---| assets/                # di-bundle (css, gambar)
---| app.config.ts          # konfigurasi build-time (bagian F)
---| spa-loading-template.html  # layar loading mode SPA
-| server/                  # sisi Nitro — TIDAK boleh diimpor dari app/
---| api/                   # endpoint /api/*
---| routes/                # route tanpa prefix /api
---| middleware/             # server middleware (tiap request)
---| plugins/               # Nitro plugin (defineNitroPlugin)
---| utils/                 # helper auto-import konteks server
-| shared/                  # dipakai app DAN server
-| public/                  # file statis, disalin apa adanya ke output
-| nuxt.config.ts           # satu sumber kebenaran konfigurasi
-| package.json
```

Alias penting (dari referensi `nuxt-config`): `~`/`@` → `app/`, `~~`/`@@` → root, `#server` → `server/`, `#shared` → `shared/`, `public/` → `public/`, `#build` → `.nuxt/`.

### Konsep Kunci yang Diasumsikan Halaman Ini

- **Payload** — hasil `useFetch`/`useAsyncData`/`useState` di-serialisasi (`devalue`) bersama HTML supaya client tidak fetch ulang → [data-fetching-patterns](/concepts/learning/data-fetching-patterns).
- **useState(key, init)** — state shared yang aman SSR (per-request di server, ter-hydrate di client) → [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) bagian "Catatan SSR Nuxt".
- **Universal code** — kode yang berjalan di dua dunia; akses `window`/`document`/`localStorage` wajib dijaga → [lifecycle-hooks](/concepts/learning/lifecycle-hooks).
- **routeRules** — aturan per-segmen route (prerender, ssr, cache, headers) → bagian D dan E.
- **Modules** — ekstensi Nuxt yang menulis ke `nuxt.config`, komponen, plugin sekaligus → diurutkan berurutan di array `modules`.

### Kapan TIDAK Pakai Nuxt

- **SPA murni tanpa kebutuhan SEO** (dashboard internal, tool admin, game) — Vue + Vite + vue-router sudah cukup; Nuxt hanya menambah build server yang tak terpakai. Peta perjalanan "Vue bisa tumbuh pelan-pelan" ada di [vue-progressive-framework](/concepts/learning/vue-progressive-framework) (bagian *Enam cara pakai Vue* dan *SPA vs SSR vs SSG*).
- **Proyek sudah berjalan di atas Vue 2 / build tool lama** — biaya migrasi bukan topik ini.
- **Konten hanya berupa dokumen statis tanpa interaksi Vue** — pertimbangkan generator markdown murni.
- Bila tetap ingin konvensi Nuxt tapi tanpa SSR: `ssr: false` (mode SPA) — Nuxt masih memberi file routing, auto-imports, Nitro untuk API, dan `routeRules`.

Konfigurasi proyek AskVue (Nuxt 4.6) memakai seluruh pola di halaman ini: `routeRules` prerender `/artikel/**`, plugin `analytics.client.ts` + `auth.ts` — lihat [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md).

## B. #58 SSR: Render di Server

### Definisi

Dari [Vue SSR guide](https://vuejs.org/guide/scaling-up/ssr.html): komponen Vue yang biasanya menghasilkan DOM di browser **bisa juga dirender menjadi string HTML di server**, dikirim mentah-mentah ke browser, lalu di-*hydrate* menjadi aplikasi interaktif. Aplikasi semacam ini disebut *isomorphic* / *universal*: mayoritas kode berjalan di server **dan** client.

### Kenapa SSR

- **Time-to-content lebih cepat** — markup tidak menunggu unduhan/eksekusi seluruh JS; data awal diambil di server yang koneksi ke database-nya lebih cepat → Core Web Vitals lebih baik.
- **SEO** — crawler melihat halaman utuh. Catatan penting docs Vue: Google/Bing mengindeks JS yang *sinkron* dengan baik; kalau aplikasi diawali spinner lalu fetch Ajax, crawler tidak menunggu → halaman ber-SEO wajib SSR/SSG.
- **Unified mental model** — satu bahasa (Vue) untuk seluruh aplikasi, bukan template backend + framework frontend.
- **Trade-off** (dari docs yang sama): batasan development (API browser hanya di hook tertentu), setup build & deploy lebih rumit (butuh lingkungan Node), dan beban CPU server per request.

Contoh inti SSR ala docs (Vue murni, tanpa Nuxt):

```js
// server.js — Node.js
import express from 'express'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'

const server = express()

server.get('/', (req, res) => {
  const app = createSSRApp({
    data: () => ({ count: 1 }),
    template: `<button @click="count++">{{ count }}</button>`,
  })
  renderToString(app).then((html) => {
    res.send(`<!DOCTYPE html><html><body><div id="app">${html}</div></body></html>`)
  })
})
server.listen(3000)
```

```js
// client.js — browser: createSSRApp BUKAN createApp → mode hydration
import { createSSRApp } from 'vue'
import { createApp } from './app.js'   // createSSRApp di dalamnya
createApp().mount('#app')
```

`renderToString(app)` mengembalikan Promise<string>

; versi streaming memakai Node Stream / Web Streams API. Di sisi build, template Vue dikompilasi berbeda untuk SSR (string concatenation, bukan Virtual DOM render function) demi performa — itulah kenapa ada dua build (client + server).

</string>



### Alur Lengkap Nuxt: Request → Hydration

```text
Browser GET /artikel/halo
   │
   ▼
[Nitro server]  routeRules menentukan mode (ssr / prerender / swr / ssr:false)
   │
   ▼
1. Plugins server (app/plugins/*.server.ts + universal) jalan — PER REQUEST, NuxtApp baru
2. Server route middleware (server/middleware/*) jalan
3. Route middleware Nuxt (app/middleware/*) jalan (server + client)
4. Page setup() berjalan; useFetch/useAsyncData MENUNGGU data di server
5. renderToString(app) → HTML utuh (sudah berisi konten + <NuxtLink>, head, dsb.)
6. Hasil async state diserialisasi ke PAYLOAD (inline <script> atau _payload.json)
7. HTML + payload + link aset dikirim ke browser
   │
   ▼
8. Browser menampilkan HTML (FCP cepat — konten sudah ada)
9. JS diunduh → plugins universal + *.client.ts jalan di client
10. Hydration: Vue mencocokkan tiap komponen dengan node yang sudah ada,
    menghitung ulang render lalu MENEMPELKAN listener (tidak me-replace DOM bila cocok)
   │
   ▼
Aplikasi interaktif; navigasi berikutnya client-side (tanpa render ulang server)
```

Yang berjalan di mana (docs Rendering):

<table>
<thead>
  <tr>
    <th>
      Bagian
    </th>
    
    <th>
      Server
    </th>
    
    <th>
      Client (hydrate)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        <script setup>
      </code>
      
       isi state awal
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      ya (diulang — state diinisialisasi ulang lalu dicocokkan)
    </td>
  </tr>
  
  <tr>
    <td>
      handler event (<code>
        @click
      </code>
      
      )
    </td>
    
    <td>
      tidak pernah
    </td>
    
    <td>
      ya (ditempel saat hydration)
    </td>
  </tr>
  
  <tr>
    <td>
      Pages & route middleware
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      ya
    </td>
  </tr>
  
  <tr>
    <td>
      Plugins
    </td>
    
    <td>
      universal: keduanya; <code>
        .server
      </code>
      
      /<code>
        .client
      </code>
      
      : satu sisi
    </td>
    
    <td>
      sama
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onMounted
      </code>
      
      /<code>
        onUpdated
      </code>
      
      /<code>
        onUnmounted
      </code>
    </td>
    
    <td>
      <strong>
        tidak dipanggil
      </strong>
    </td>
    
    <td>
      ya
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        beforeCreate
      </code>
      
      , <code>
        created
      </code>
      
      , <code>
        setup()
      </code>
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      ya
    </td>
  </tr>
</tbody>
</table>

Sumber: docs Vue (Component Lifecycle Hooks) dan [Rendering Modes](https://nuxt.com/docs/4.x/guide/concepts/rendering).

### Contoh Halaman SSR di Nuxt

```vue
<!-- app/pages/artikel/index.vue -->
<script setup lang="ts">
// server MENUNGGU di sini → data ikut di HTML + payload
const { data: posts, status } = await useFetch('/api/posts')
</script>

<template>
  <h1>Artikel</h1>
  <p v-if="status === 'pending'">Memuat...</p>
  <ul v-else>
    <li v-for="p in posts" :key="p.id">
      <NuxtLink :to="`/artikel/${p.slug}`">{{ p.title }}</NuxtLink>
    </li>
  </ul>
</template>
```

Kontrol level render per-route: global `ssr: false` (bagian C), `routeRules: { '/admin/**': { ssr: false } }`, atau suffix halaman `.client.vue` / `.server.vue` (docs pages: konten `.client.vue` **tidak dirender sama sekali di server**; `.server.vue` tidak masuk client bundle).

## C. #58 (lanjutan): Hydration, State Aman, dan Client-Only

### Apa Itu Hydration

Saat `createSSRApp().mount()` dipanggil di browser atas HTML yang sudah ada, Vue: (1) membuat aplikasi Vue yang sama dengan di server, (2) mencocokkan tiap komponen ke node DOM yang seharusnya ia kuasai, (3) menempelkan event listener. Bila cocok → hanya listener yang ditambahkan. Bila tidak → **hydration mismatch**: Vue mencoba memulihkan dengan melepas node yang salah dan memasang baru (performa turun, konten bisa kedip).

### Penyebab Mismatch (docs Vue + docs Nuxt Hydration)

<table>
<thead>
  <tr>
    <th>
      Penyebab
    </th>
    
    <th>
      Contoh
    </th>
    
    <th>
      Solusi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Nesting HTML tidak valid, di-"koreksi" browser
    </td>
    
    <td>
      <code>
        <p><div>hi</div></p>
      </code>
      
       → browser memecah <code>
        <p>
      </code>
    </td>
    
    <td>
      perbaiki struktur template
    </td>
  </tr>
  
  <tr>
    <td>
      Nilai acak saat render
    </td>
    
    <td>
      <code>
        {{ Math.random() }}
      </code>
    </td>
    
    <td>
      <code>
        useState('x', () => Math.random())
      </code>
      
       (sekali, lalu dipakai dua-duanya) atau render di client
    </td>
  </tr>
  
  <tr>
    <td>
      Zona waktu / waktu lokal
    </td>
    
    <td>
      <code>
        new Date().toLocaleTimeString()
      </code>
    </td>
    
    <td>
      <code>
        import.meta.client
      </code>
      
       + <code>
        onMounted
      </code>
      
      , atau <code>
        <NuxtTime>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      API browser di konteks server
    </td>
    
    <td>
      <code>
        localStorage.getItem('theme')
      </code>
      
       di <code>
        <script setup>
      </code>
    </td>
    
    <td>
      <code>
        useCookie()
      </code>
      
       (nilai sama di server & client)
    </td>
  </tr>
  
  <tr>
    <td>
      Kondisi berbasis client
    </td>
    
    <td>
      <code>
        v-if="window.innerWidth > 768"
      </code>
    </td>
    
    <td>
      media query CSS / <code>
        <ClientOnly>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Library pihak ketiga ber-side-effect
    </td>
    
    <td>
      tag manager yang menyisipkan DOM
    </td>
    
    <td>
      init di <code>
        onMounted
      </code>
      
       / plugin <code>
        .client
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Deteksi nomor telepon iOS Safari
    </td>
    
    <td>
      iOS membungkus nomor jadi <code>
        <a>
      </code>
      
       sebelum hydration
    </td>
    
    <td>
      <code>
        meta format-detection: telephone=no
      </code>
    </td>
  </tr>
</tbody>
</table>

Deteksi: warning di console browser saat dev ("Hydration node mismatch..." / "Hydration text mismatch"). Docs Nuxt menegaskan ini **bukan sekadar warning**: TTI naik (Vue me-render ulang subtree), konten bisa kedip, listener bisa gagal menempel, dan SEO bisa berbeda dari yang dilihat pengguna. Suppress selektif tersedia di Vue 3.5+ via atribut `data-allow-mismatch` (docs API SSR). Untuk build production, define Vite `__VUE_PROD_HYDRATION_MISMATCH_DETAILS__` bisa dinyalakan untuk melihat detail (ada sebagai default `false` di konfigurasi Nuxt).

Debugging praktis: 1) baca console dev baris pertamanya (menunjuk komponen + ekspektasi/actual), 2) cari sumber nilai yang tidak identik (random/time/locale/browser API), 3) bungkus client-only dengan `<ClientOnly>`, 4) pastikan data awal lewat `useFetch`/`useState` (payload), bukan fetch ulang di client — lihat pola di [data-fetching-patterns](/concepts/learning/data-fetching-patterns) dan penanganan error di [error-handling](/concepts/learning/error-handling).

### `useState` Aman-Per-Request vs State Module Scope (Bahaya Bocor)

Docs Vue, bagian *Cross-Request State Pollution*: state yang dideklarasikan di root scope module adalah **singleton**. Di SPA hal itu aman (module diinisialisasi ulang tiap kunjungan halaman); di server, module diinisialisasi **sekali saat boot** lalu dipakai semua request → data user A bisa bocor ke user B.

```ts
// SALAH untuk SSR: singleton lintas request
export const useChatMessages = () => {
  return { messages: ref([]) }        // ok — baru tiap pemanggilan, tapi tak shared
}
export const messages = ref([])       // LEBIH SALAH: satu ref untuk semua user

// BENAR: keyed state Nuxt — per request di server, ter-hydrate ke client
export const useChatMessages = () => useState('chat-messages', () => [])
```

Pola setara Vue-murni (docs): buat instance aplikasi + store **baru per request**, lalu `app.provide('store', store)`; Pinia dirancang untuk ini. Di Nuxt, `useState` menyelesaikannya untuk state sederhana; store Pinia yang dibuat di plugin juga aman selama dibuat per request (plugin berjalan per request di server). Ringkasan lengkap `useState` + daftar penyebab mismatch ada di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals); pola singleton module scope juga jadi pitfall #12 [composition-api](/concepts/learning/composition-api).

### Perkakas Client-Only

<table>
<thead>
  <tr>
    <th>
      Perkakas
    </th>
    
    <th>
      Efek
    </th>
    
    <th>
      Kapan pakai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        app/plugins/x.client.ts
      </code>
    </td>
    
    <td>
      plugin hanya di browser
    </td>
    
    <td>
      baca <code>
        localStorage
      </code>
      
      , pasang analytics
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app/plugins/x.server.ts
      </code>
    </td>
    
    <td>
      plugin hanya di server
    </td>
    
    <td>
      akses <code>
        process.env
      </code>
      
      , fs, log server
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <ClientOnly>...</ClientOnly>
      </code>
    </td>
    
    <td>
      slot tidak dirender di server; ada <code>
        #fallback
      </code>
    </td>
    
    <td>
      chart, widget library, konten ber-random
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        import.meta.client
      </code>
      
       / <code>
        import.meta.server
      </code>
    </td>
    
    <td>
      guard runtime per lingkungan
    </td>
    
    <td>
      blok kecil dalam satu file
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onMounted()
      </code>
    </td>
    
    <td>
      kode jalan setelah DOM siap (client saja)
    </td>
    
    <td>
      akses DOM, listener, timer → <a href="/concepts/learning/lifecycle-hooks">
        lifecycle-hooks
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        routeRules: { '/admin/**': { ssr: false } }
      </code>
    </td>
    
    <td>
      route itu dirender murni di browser
    </td>
    
    <td>
      area admin SPA dalam app SSR
    </td>
  </tr>
  
  <tr>
    <td>
      Suffix halaman <code>
        .client.vue
      </code>
    </td>
    
    <td>
      seluruh page tidak dirender di server
    </td>
    
    <td>
      halaman client-only spesifik
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ssr: false
      </code>
      
       global
    </td>
    
    <td>
      seluruh app mode SPA + <code>
        spa-loading-template.html
      </code>
    </td>
    
    <td>
      app tanpa kebutuhan SEO
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useFetch(..., { server: false })
      </code>
    </td>
    
    <td>
      data hanya diambil di client
    </td>
    
    <td>
      data personal setelah hydrate
    </td>
  </tr>
</tbody>
</table>

**Catatan verifikasi (koreksi brief roadmap)**: `definePageMeta({ ssr: false })` **tidak ada** di tipe `PageMeta` resmi Nuxt 4 (diverifikasi dari source `packages/nuxt/src/pages/runtime/composables.ts` dan halaman API `define-page-meta`) — `PageMeta` hanya memuat `validate`, `redirect`, `alias`, `name`, `path`, `props`, `key`, `keepalive`, `layout`, `middleware`, `pageTransition`, `viewTransition`, `scrollToTop`, `groups`, dsb. Karena `PageMeta` punya index signature `[key: string]: unknown`, penulisan `ssr: false` di sana **tidak error tapi juga tidak mematikan SSR** (hanya jadi `route.meta.ssr` yang tak dibaca renderer). Jalur resmi untuk mematikan SSR per-route: `routeRules` (`{ ssr: false }`), suffix `.client.vue`, atau `ssr: false` global.

### Jendela `useAsyncData`/`useFetch` Saat SSR

Aturan yang sudah dibahas detail di [data-fetching-patterns](/concepts/learning/data-fetching-patterns):

- Default `server: true` → handler berjalan **di server**; hasil masuk payload; client membaca payload saat hydrate (tanpa fetch ulang).
- `server: false` → data baru ada **setelah** hydrate; `data` masih `undefined` di dalam `<script setup>` → jangan merendernya sebelum `status === 'success'`.
- `lazy: true` → server tetap boleh mengisi payload, tapi navigasi client tidak ditahan.
- Serialisasi payload memakai `devalue` (mendukung `Date`, `Map`, `Set`, `ref`); `server/api` memakai `JSON.stringify`.

```vue
<script setup lang="ts">
// SSR window: server mengisi, client hydrate dari payload
const { data: profil, status } = await useFetch('/api/me')

// Client-only window: aman tapi jangan menjanjikan isi di HTML server
const { data: rekomendasi } = await useFetch('/api/rekomendasi', {
  server: false,
  lazy: true,
})
</script>

<template>
  <ProfilCard v-if="profil" :p="profil" />
  <ClientOnly>
    <template #fallback><p>Memuat rekomendasi...</p></template>
    <RekomendasiList v-if="rekomendasi" :items="rekomendasi" />
  </ClientOnly>
</template>
```

**Lintas tab / lintas request**: karena `useState` dan payload bersifat per-request, dua tab tidak berbagi state. Untuk state yang memang harus sinkron antar tab (theme, token), dengarkan event `storage` di plugin `.client` — jangan pernah mencatatnya ke module scope yang dipakai render.

## D. #59 SSG: Static Site Generation & Hybrid Rendering

### SSR vs SSG (docs Vue)

**SSG / pre-render**: bila data untuk me-render halaman **sama untuk semua user** dan sudah diketahui saat *build*, render sekali saat build, sajikan sebagai file HTML statis. Karakteristik performa sama cepatnya dengan SSR, tapi **lebih murah dan mudah di-deploy** (output statis). Kata kuncinya *static*: setiap kali data berubah → deploy ulang. Kalau tujuanmu hanya SEO untuk segelintir halaman marketing (`/`, `/about`, `/contact`), pilih SSG, bukan SSR.

### `nuxt generate` dan Nitro Crawler

Dari [Prerendering](https://nuxt.com/docs/4.x/getting-started/prerendering):

```bash
npx nuxt generate        # = nuxt build + nitro.static: true (atau nuxt build --prerender)
npx serve .output/public # pratinjau lokal
```

Cara kerja crawler Nitro:

1. Muat HTML untuk route root `/`, semua halaman non-dinamis di `app/pages`, dan route di array `prerender.routes`.
2. Simpan HTML + `_payload.json` ke `.output/public/`.
3. Cari semua tag anchor (`<a href="...">`) di HTML untuk menemukan route lain.
4. Ulangi 1–3 sampai tidak ada anchor baru.

Konsekuensi penting: **halaman yang tidak terjangkau dari anchor tidak akan digenerate** (di host statis → 404). `<NuxtLink>` me-render `<a>`, jadi ia ter-crawl; navigasi yang hanya dibuat lewat JS tanpa anchor tidak. Untuk route tersembunyi (`/sitemap.xml`, `/robots.txt`, route CMS tanpa link), daftarkan eksplisit:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  prerender: {
    crawlLinks: true,
    routes: ['/sitemap.xml', '/robots.txt', '/user/1', '/user/2'],
    ignore: ['/dynamic'],
  },
  routeRules: {
    '/': { prerender: true },
    '/artikel/**': { prerender: true },   // selama masih ada <a> menuju /artikel/...
    '/rss.xml': { prerender: true },
    '/this-DOES-NOT-get-prerendered': { prerender: false },
  },
})
```

Cara lain menambah route saat build: hook `prerender:routes` di `nuxt.config` (mis. ambil daftar slug dari CMS lalu `ctx.routes.add(...)`) atau runtime `prerenderRoutes(['/lain'])` di dalam halaman. Di halaman pun tersedia `defineRouteRules({ prerender: true })` (eksperimental, butuh `experimental.inlineRouteRules`).

### Semua Opsi `routeRules`

```ts
export default defineNuxtConfig({
  routeRules: {
    '/':            { prerender: true },          // dibuat saat build
    '/products':    { swr: true },                // cache server + revalidasi latar
    '/products/**': { swr: 3600 },                // TTL 1 jam
    '/blog':        { isr: 3600 },                // cache CDN (Netlify/Vercel)
    '/blog/**':     { isr: true },                // persist di CDN sampai deploy berikutnya
    '/admin/**':    { ssr: false },               // render client-only
    '/old-page':    { redirect: '/new-page' },    // redirect server
    '/proxy/**':    { proxy: 'https://api.example.com/**' },
    '/api/**':      { cors: true },
    '/assets/**':   { headers: { 'cache-control': 'public,max-age=31536000,immutable' } },
    '/tanpa-js':    { noScripts: true },          // HTML murni tanpa script Nuxt
    '/panel/**':    { appMiddleware: 'auth' },    // middleware Vue app per path
  },
})
```

<table>
<thead>
  <tr>
    <th>
      Kunci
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
        redirect
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      redirect server-side
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        proxy
      </code>
    </td>
    
    <td>
      <code>
        string | object
      </code>
    </td>
    
    <td>
      proxy ke URL lain (H3)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ssr
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      matikan SSR untuk bagian ini
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        cors
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      tambahkan header CORS
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        headers
      </code>
    </td>
    
    <td>
      <code>
        object
      </code>
    </td>
    
    <td>
      header khusus (mis. cache)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        swr
      </code>
    </td>
    
    <td>
      <code>
        number | boolean
      </code>
    </td>
    
    <td>
      cache di server/proxy + <code>
        stale-while-revalidate
      </code>
      
      ; habis TTL → kirim cache lama, regenerate di latar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        isr
      </code>
    </td>
    
    <td>
      <code>
        number | boolean
      </code>
    </td>
    
    <td>
      perilaku sama dengan <code>
        swr
      </code>
      
       tapi masuk cache <strong>
        CDN
      </strong>
      
       (Netlify/Vercel); <code>
        true
      </code>
      
       → bertahan sampai deploy
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        prerender
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      generate saat build jadi aset statis
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        noScripts
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      buang script & resource hint Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        appMiddleware
      </code>
    </td>
    
    <td>
      <code>
        string[] | Record
      </code>
    </td>
    
    <td>
      middleware Vue app untuk path tertentu
    </td>
  </tr>
</tbody>
</table>

Catatan docs: rule `isr`/`swr` juga menghasilkan `_payload.json` sehingga navigasi client memakai cache, bukan refetch. Rule yang tersedia otomatis diterapkan ke rule native platform (Netlify/Vercel) bila memungkinkan. **Hybrid rendering tidak tersedia saat memakai nuxt generate** (semuanya jadi statis). `routeRules` bertanda *experimental* di halaman config (API bisa berubah).

### Tabel Hybrid: SSR vs SSG vs CSR vs ISR vs On-Demand

<table>
<thead>
  <tr>
    <th>
      Mode
    </th>
    
    <th>
      Kapan HTML dibuat
    </th>
    
    <th>
      Siapa melayani
    </th>
    
    <th>
      Data cocok untuk
    </th>
    
    <th>
      Biaya
    </th>
    
    <th>
      Contoh penerapan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        SSR
      </strong>
      
       (universal)
    </td>
    
    <td>
      tiap request
    </td>
    
    <td>
      server Node/edge
    </td>
    
    <td>
      berubah per user/request
    </td>
    
    <td>
      server per request
    </td>
    
    <td>
      halaman login, dashboard personal
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        SSG
      </strong>
      
       (<code>
        prerender: true
      </code>
      
       / <code>
        nuxt generate
      </code>
      
      )
    </td>
    
    <td>
      sekali saat build
    </td>
    
    <td>
      host statis/CDN
    </td>
    
    <td>
      sama untuk semua, jarang berubah
    </td>
    
    <td>
      termurah
    </td>
    
    <td>
      blog, docs, landing page
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        CSR
      </strong>
      
       (<code>
        ssr: false
      </code>
      
      )
    </td>
    
    <td>
      di browser
    </td>
    
    <td>
      host statis
    </td>
    
    <td>
      tak peduli SEO
    </td>
    
    <td>
      termurah
    </td>
    
    <td>
      SPA admin, SaaS internal
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        SWR
      </strong>
      
       (<code>
        swr: N
      </code>
      
      )
    </td>
    
    <td>
      request pertama, lalu cache server
    </td>
    
    <td>
      server + cache
    </td>
    
    <td>
      hampir sama untuk semua, boleh basi N detik
    </td>
    
    <td>
      sedang
    </td>
    
    <td>
      feed, katalog
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        ISR
      </strong>
      
       (<code>
        isr: N
      </code>
      
      )
    </td>
    
    <td>
      request pertama, lalu cache CDN
    </td>
    
    <td>
      CDN
    </td>
    
    <td>
      sama untuk semua, boleh basi N detik
    </td>
    
    <td>
      rendah (regenerasi di latar)
    </td>
    
    <td>
      artikel, produk
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        On-demand
      </strong>
      
       (tanpa cache, SSR biasa)
    </td>
    
    <td>
      tiap request
    </td>
    
    <td>
      server
    </td>
    
    <td>
      selalu segar per user
    </td>
    
    <td>
      tertinggi
    </td>
    
    <td>
      keranjang belanja
    </td>
  </tr>
</tbody>
</table>

`swr` vs `isr`: **swr disimpan di server/proxy Anda** (preset `node-server` bisa menyimpan response penuh), **isr menumpuk di CDN** platform yang mendukung. `prerender` vs `swr`: prerender = **sekali saat build, mati statis**; swr = **saat runtime, ada regenerasi latar** — memakai `prerender` untuk data yang sering berarti hasilnya basi sampai deploy ulang.

### Deployment Matrix

Sumber: [Deployment](https://nuxt.com/docs/4.x/getting-started/deployment).

<table>
<thead>
  <tr>
    <th>
      Target
    </th>
    
    <th>
      Perintah / preset
    </th>
    
    <th>
      Output
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Node.js server
    </td>
    
    <td>
      <code>
        nuxt build
      </code>
      
       (default)
    </td>
    
    <td>
      <code>
        .output/server/index.mjs
      </code>
    </td>
    
    <td>
      <code>
        NODE_ENV=production node .output/server/index.mjs
      </code>
      
      ; env <code>
        NITRO_PORT
      </code>
      
      /<code>
        PORT
      </code>
      
       (3000), <code>
        NITRO_HOST
      </code>
      
      , <code>
        NITRO_SSL_*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      PM2 / cluster
    </td>
    
    <td>
      <code>
        ecosystem.config.cjs
      </code>
    </td>
    
    <td>
      sama
    </td>
    
    <td>
      <code>
        NITRO_PRESET=node_cluster
      </code>
      
       untuk round-robin multi-process
    </td>
  </tr>
  
  <tr>
    <td>
      Static hosting
    </td>
    
    <td>
      <code>
        nuxt generate
      </code>
    </td>
    
    <td>
      <code>
        .output/public/
      </code>
      
       (+ <code>
        200.html
      </code>
      
      , <code>
        404.html
      </code>
      
      )
    </td>
    
    <td>
      tanpa server → <code>
        server/api
      </code>
      
       tidak ada di output
    </td>
  </tr>
  
  <tr>
    <td>
      Static SPA
    </td>
    
    <td>
      <code>
        ssr: false
      </code>
      
       lalu <code>
        nuxt generate
      </code>
    </td>
    
    <td>
      <code>
        index.html
      </code>
      
       berisi <code>
        <div id="__nuxt">
      </code>
      
       kosong
    </td>
    
    <td>
      tambah <code>
        app/spa-loading-template.html
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Serverless/edge
    </td>
    
    <td>
      <code>
        NITRO_PRESET=vercel
      </code>
      
       / <code>
        netlify
      </code>
      
       / <code>
        cloudflare
      </code>
      
       dsb.
    </td>
    
    <td>
      preset masing-masing
    </td>
    
    <td>
      daftar: nitro.build/deploy
    </td>
  </tr>
  
  <tr>
    <td>
      Edge-side rendering
    </td>
    
    <td>
      Cloudflare Pages (<code>
        nuxt build
      </code>
      
      ), Vercel (<code>
        NITRO_PRESET=vercel-edge
      </code>
      
      ), Netlify Edge
    </td>
    
    <td>
      render di edge CDN
    </td>
    
    <td>
      ESR = deployment target; boleh digabung routeRules
    </td>
  </tr>
</tbody>
</table>

Preset dipilih lewat `nitro: { preset: 'node-server' }` di `nuxt.config` atau env `NITRO_PRESET=... nuxt build`. Untuk subpath deploy setel `app.baseURL` / `NUXT_APP_BASE_URL` (lihat pitfall #15).

Fallback statis: `200.html` = biarkan client router menangani URL tak dikenal; `404.html` = pertahankan status 404. Bila butuh `error.vue` ter-render di `404.html`, aktifkan `experimental.prerenderErrorPages: true` — ingat file itu disajikan untuk semua path hilang, jadi `useRoute()` di dalamnya memegang nilai build-time sampai hydrate (bungkus markup sensitif-request dengan `<ClientOnly>` dan pakai `import.meta.prerender` untuk menunda fetch).

### Payload Extraction

Saat SSR, hasil `useAsyncData`/`useFetch`/`useState` diserialisasi ke payload. Dengan `experimental.payloadExtraction`:

- `'client'` (default bila `compatibilityVersion: 5`) — payload inline di HTML render awal, diekstrak ke `_payload.json` untuk navigasi client.
- `true` (default non-v5) — payload selalu file terpisah; HTML lebih kecil & bisa di-cache CDN, tapi +1 request saat load pertama.
- `false` — selalu inline; dipaksa `false` bila `ssr: false`.

Konsekuensi praktis: di situs penuh statis, navigasi client memakai data hasil build → **bisa basi sampai rebuild berikutnya**; untuk route ISR/SWR, CDN meng-cache payload bersama HTML; tipe kustom (class instance) butuh payload reducer/reviver.

### Kapan SSG Gagal

- Data **per-user** (rekomendasi personal, harga login, keranjang) → pakai SSR/CSR untuk route itu.
- Data berubah lebih cepat dari laju deploy → `swr`/`isr`, atau SSR biasa.
- Halaman yang butuh parameter request (cookie, geo, A/B) saat build — nilai di HTML akan salah untuk semua orang.
- Aplikasi yang bergantung pada `server/api` penuh — `nuxt generate` menghapus server dari output (peringatan docs): gunakan `nuxt build` + `routeRules` prerender terpilih bila perlu keduanya.

## E. #60 Konfigurasi Aplikasi I: `nuxt.config.ts`

Satu file di root, diekspor `defineNuxtConfig({...})` (tersedia global, tanpa import; `.ts` sangat disarankan agar dapat hint IDE). Semua opsi: [Configuration Reference](https://nuxt.com/docs/4.x/api/nuxt-config). Nuxt **tidak** membaca `vite.config.ts`/`nitro.config.ts`/`postcss.config.js` — semuanya dikonfigurasi lewat kunci di `nuxt.config` (tabel di bawah).

### Override Per-Environment

```ts
export default defineNuxtConfig({
  $production: { routeRules: { '/**': { isr: true } } },
  $development: { /* ... */ },
  $env: { staging: { /* ... */ } },
})
// npx nuxt build --envName staging
```

### `app`

```ts
export default defineNuxtConfig({
  app: {
    baseURL: '/',                    // path dasar; juga NUXT_APP_BASE_URL saat runtime
    buildAssetsDir: '/_nuxt/',       // folder aset relatif baseURL (di-set saat build)
    cdnURL: '',                      // CDN untuk public/ (prod only) — NUXT_APP_CDN_URL
    head: {                          // default <head> semua halaman
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { charset: 'utf-8' },
        { name: 'format-detection', content: 'telephone=no, date=no, email=no, address=no' },
      ],
      script: [{ src: 'https://analytics.example.com/script.js', defer: true }],
      link: [{ rel: 'stylesheet', href: 'https://cdn.example.com/x.css' }],
    },
    keepalive: false,                // default KeepAlive antar page (bisa dioverride definePageMeta)
    pageTransition: false,           // default transisi page/layout
    rootId: '__nuxt', rootTag: 'div',
    spaLoaderTag: 'div',             // elemen loader mode ssr:false
  },
})
```

Catatan: path relatif `./` tidak didukung langsung di `nuxt.config` (keterbatasan Nitro) — untuk statis dengan aset relatif pakai `NUXT_APP_BASE_URL=./ npm run generate` atau `runtimeConfig.app.baseURL: './'`.

### `runtimeConfig` — Rahasia vs Publik

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    apiSecret: '',            // PRIVATE: hanya server; default '' → di-override env
    githubToken: '',
    public: {
      apiBase: '/api',        // PUBLIK: ikut ke bundle client
      gtmId: '',
    },
  },
})
```

```ini
# .env — pemetaan env: NUXT_<NAMA_KUNCI_ATAS> dan NUXT_PUBLIC_<NAMA_KUNCI_PUBLIK>
NUXT_API_SECRET=api_secret_token
NUXT_GITHUB_TOKEN=my-super-token
NUXT_PUBLIC_API_BASE=https://api.example.com
```

```ts
// pemakaian
const config = useRuntimeConfig()          // di app: public.* terisi, private.* disembunyikan
// di server route: useRuntimeConfig(event) — disarankan agar override env terbaca per request
export default defineEventHandler(async (event) => {
  const { githubToken } = useRuntimeConfig(event)
  return await $fetch('https://api.github.com/repos/nuxt/nuxt', {
    headers: { Authorization: `token ${githubToken}` },
  })
})
```

Prinsip keamanan yang sama seperti di [axios-interceptors](/concepts/learning/axios-interceptors): **token tidak boleh ditanam di kode maupun di sisi client**. Kunci private yang tidak diawasi benar-benar *akan bocor* bila kamu menaruhnya di `public` atau membacanya di komponen (lihat pitfall #3).

### `routeRules`, `css`, `vite`, `modules`, `nitro`, `typescript`, `compatibilityDate`

```ts
export default defineNuxtConfig({
  css: ['~/assets/main.css'],                 // global CSS; loader pre-processor auto-ditebak dari ekstensi

  vite: {                                      // opsi diteruskan ke Vite (default builder)
    $client: { build: { rollupOptions: { output: { manualChunks: { analytics: ['analytics-pkg'] } } } } },
    $server: { build: { sourcemap: 'inline' } },
    vue: { customElement: false },
    plugins: [],                               // mis. plugin Vite pihak ketiga
  },

  modules: [
    '@nuxt/content',
    '@nuxtjs/google-gtag',
    ['some-module', { option: 1 }],            // tuple module + options
  ],                                           // dieksekusi BERURUTAN (nuxt.config dulu, lalu modules/ alfabet)

  nitro: {
    preset: 'node-server',                     // atau env NITRO_PRESET
    routeRules: {},                            // routeRules juga bisa di sini
    storage: { /* mount redis, fs, dsb. */ },
    prerender: { crawlLinks: true },
    hooks: { 'prerender:generate' (route) { /* per route */ } },
  },

  typescript: { strict: true, typeCheck: false },   // strict default true; typeCheck: true/butuh vue-tsc
  compatibilityDate: '2026-10-15',             // mengunci perilaku preset Nitro/modul agar tak berubah diam-diam
  sourcemap: { server: true, client: false },
  buildDir: '.nuxt',
  telemetry: false,
})
```

Contoh nyata: AskVue memakai Tailwind CSS v4 **tanpa module Nuxt** — cukup `vite.plugins: [tailwindcss()]` (dari `@tailwindcss/vite`) plus `css: ['~/assets/main.css']` berisi `@import 'tailwindcss'` — lihat [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md) bagian *Lessons Learned*.

Kunci lain yang sering dipakai: `alias`, `components: { dirs }`, `imports: { autoImport, scan, dirs, presets }`, `dir` (ubah lokasi `pages`/`plugins`), `ignore`/`ignorePrefix` (file diawali `-` diabaikan), `devServer: { port, host, https }`, `devtools`, `router.options.hashMode`, `watch`, `builder: 'vite' | 'webpack' | 'rspack'`, `serverHandlers` (route Nitro manual), `spaLoadingTemplate`, `experimental.*`.

### Peta File Konfigurasi Eksternal

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      File lama
    </th>
    
    <th>
      Konfigurasi di Nuxt
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Nitro
    </td>
    
    <td>
      <del>
        <code>
          nitro.config.ts
        </code>
      </del>
    </td>
    
    <td>
      kunci <code>
        nitro
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      PostCSS
    </td>
    
    <td>
      <del>
        <code>
          postcss.config.js
        </code>
      </del>
    </td>
    
    <td>
      kunci <code>
        postcss
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Vite
    </td>
    
    <td>
      <del>
        <code>
          vite.config.ts
        </code>
      </del>
    </td>
    
    <td>
      kunci <code>
        vite
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      webpack
    </td>
    
    <td>
      <del>
        <code>
          webpack.config.ts
        </code>
      </del>
    </td>
    
    <td>
      kunci <code>
        webpack
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      <code>
        tsconfig.json
      </code>
    </td>
    
    <td>
      di-generate; perluas via <code>
        typescript.tsConfig
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      ESLint / Prettier / Vitest
    </td>
    
    <td>
      tetap file sendiri
    </td>
    
    <td>
      tidak digantikan Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      Tailwind
    </td>
    
    <td>
      <code>
        tailwind.config.js
      </code>
      
       (v3)
    </td>
    
    <td>
      Tailwind v4: lewat <code>
        vite.plugins
      </code>
      
       + CSS import
    </td>
  </tr>
</tbody>
</table>

## F. #60 Konfigurasi Aplikasi II: `app.config` & Head

### `runtimeConfig` vs `app.config`

`app/app.config.ts` mengekspos variabel **yang ditentukan saat build** dan tidak bisa di-override env:

```ts
// app/app.config.ts
export default defineAppConfig({
  title: 'AskVue',
  theme: { dark: false, colors: { primary: '#7c3aed' } },
})
```

```vue
<script setup lang="ts">
const appConfig = useAppConfig()          // reaktif; menyentuh appConfig.theme.dark → UI ikut
appConfig.theme.dark = true               // boleh diubah saat runtime (HMR saat dev)
</script>
```

<table>
<thead>
  <tr>
    <th>
      Fitur
    </th>
    
    <th>
      <code>
        runtimeConfig
      </code>
    </th>
    
    <th>
      <code>
        app.config
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sisi client
    </td>
    
    <td>
      hydrated (dari server)
    </td>
    
    <td>
      di-bundle
    </td>
  </tr>
  
  <tr>
    <td>
      Env variable
    </td>
    
    <td>
      ya (<code>
        NUXT_*
      </code>
      
      )
    </td>
    
    <td>
      tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktif
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      ya
    </td>
  </tr>
  
  <tr>
    <td>
      Dukungan tipe
    </td>
    
    <td>
      sebagian
    </td>
    
    <td>
      ya (lengkap)
    </td>
  </tr>
  
  <tr>
    <td>
      Konfigurasi per request
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      ya
    </td>
  </tr>
  
  <tr>
    <td>
      Hot module replacement
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      ya
    </td>
  </tr>
  
  <tr>
    <td>
      Tipe non-primitive (Date, fungsi)
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      ya
    </td>
  </tr>
</tbody>
</table>

Aturan pakai: **token privat/publik yang diisi setelah build** → `runtimeConfig`; **konfigurasi situs non-sensitif** (tema, judul, warna, fitur on/off) → `app.config`. Detail pemakaian + perbandingan dengan `globalProperties`/`provide` ada di [global-properties](/concepts/learning/global-properties).

### Manajemen Head: `app.head` vs `useHead` / `useSeoMeta`

- `app.head` di `nuxt.config` = default statis untuk semua halaman (viewport & charset sudah default).
- `useHead()` / `useSeoMeta()` (unhead) di dalam halaman = per-route, reaktif, di-SSR dengan benar.

```vue
<!-- app/pages/artikel/[slug].vue -->
<script setup lang="ts">
const { data: post } = await useFetch(() => `/api/artikel/${route.params.slug}`)

useSeoMeta({
  title: () => post.value?.title ?? 'Artikel',
  description: () => post.value?.excerpt,
  ogTitle: () => post.value?.title,
  ogImage: () => post.value?.cover,
  ogType: 'article',
})
</script>
```

Praktik: meta dasar di `app.head`, judul/deskripsi/OG per halaman di `useSeoMeta` (tersusun otomatis sesuai capo-order unhead), tag vendor (GTM, font) di `app.head.script`/`link` — atau lewat plugin `.client` bila harus menunggu consent.

## G. #62 Plugins: Menancapkan Kode ke Siklus Hidup Nuxt

### Pendaftaran & Struktur

Docs [plugins](https://nuxt.com/docs/4.x/directory-structure/app/plugins): file di `app/plugins/` **auto-registered** — tidak perlu didaftarkan di config. Hanya file **level atas** (atau `index.ts` di subdirektori, deprecated) yang dipindai:

```bash
app/plugins/
  foo.ts          # terdaftar
  analytics.client.ts   # terdaftar, client saja
  bar/baz.ts      # TIDAK terdaftar otomatis → daftarkan manual:
```

```ts
// nuxt.config.ts — daftarkan plugin subdirektori / atur urutan manual
export default defineNuxtConfig({
  plugins: [
    '~/plugins/bar/baz',
    { src: '~/plugins/custom.js', mode: 'client' },   // atau mode: 'server'
    '~/plugins/both-sides.js',
  ],
})
```

Semua plugin dide-duplikasi berdasarkan path sumbernya.

### Pola Dasar: `defineNuxtPlugin` + `provide`

Argumen tunggal: `nuxtApp`. Dua cara mengekspos helper:

```ts
// app/plugins/hello.ts — bentuk 1: return { provide }
export default defineNuxtPlugin(() => {
  return {
    provide: {
      hello: (msg: string) => `Hello ${msg}!`,
    },
  }
})

// bentuk 2: nuxtApp.provide langsung
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.provide('hello', (msg: string) => `Hello ${msg}!`)
})
```

```vue
<script setup lang="ts">
const { $hello } = useNuxtApp()     // ter-type otomatis dari return plugin
</script>
<template>
  <div>{{ $hello('world') }}</div>  <!-- jadi $hello di template -->
</template>
```

Manual augmentasi tipe bila diperlukan:

```ts
// types/nuxt.d.ts
declare module '#app' {
  interface NuxtApp {
    $hello(msg: string): string
  }
}
declare module 'vue' {
  interface ComponentCustomProperties {
    $hello(msg: string): string
  }
}
export {}
```

Peringatan docs: (1) **lebih suka composable** daripada menyumbang helper global (hindari polusi namespace, jaga bundle entry kecil) — perbandingan lengkap di [global-properties](/concepts/learning/global-properties); (2) `ref`/`computed` yang di-provide **tidak di-unwrap** di template; (3) memakai helper di plugin lain harus yakin soal urutan plugin.

### Object Syntax (Kontrol Lanjutan)

```ts
// app/plugins/01-core.ts
export default defineNuxtPlugin({
  name: 'my-plugin',
  enforce: 'pre',            // atau 'post'
  parallel: true,            // tidak menunggu plugin lain selesai
  async setup(nuxtApp) {
    // isi plugin
  },
  dependsOn: ['other-plugin'],   // tunggu plugin named ini selesai
  hooks: {
    'app:created'() { /* hook runtime didaftarkan langsung */ },
  },
  env: {
    islands: false,          // false → plugin tidak jalan saat render island/server-only
  },
})
```

Properti object syntax **dianalisis statis** untuk optimasi build — jangan menghitungnya saat runtime (mis. `enforce: import.meta.server ? 'pre' : 'post'` mematikan optimasi).

### Universal vs `.client` / `.server`

<table>
<thead>
  <tr>
    <th>
      Bentuk
    </th>
    
    <th>
      Kapan dieksekusi
    </th>
    
    <th>
      Gunakan untuk
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        x.ts
      </code>
      
       (universal)
    </td>
    
    <td>
      <strong>
        server (per request) + client (saat boot)
      </strong>
    </td>
    
    <td>
      logika netral: pasang directive dua sisi, setup router guard
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        x.client.ts
      </code>
    </td>
    
    <td>
      browser saja
    </td>
    
    <td>
      <code>
        localStorage
      </code>
      
      , <code>
        window
      </code>
      
      , analytics, tag manager
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        x.server.ts
      </code>
    </td>
    
    <td>
      server saja
    </td>
    
    <td>
      akses <code>
        process.env
      </code>
      
      , fs, log server
    </td>
  </tr>
</tbody>
</table>

Contoh Vue plugin dipasang dari Nuxt plugin (padanan `app.use()`):

```ts
// app/plugins/vue-gtag.client.ts
import VueGtag, { trackRouter } from 'vue-gtag-next'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(VueGtag, { property: { id: 'G-XXXXXXX' } })
  trackRouter(useRouter())
})
```

Register directive: **wajib dua sisi** kecuali memang hanya dipakai satu sisi — pola yang sama dengan pelajaran di [custom-directives](/concepts/learning/custom-directives):

```ts
// app/plugins/focus.client.ts — implementasi asli
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('focus', {
    mounted(el) { el.focus() },
    getSSRProps() { return {} },      // atribut yang ikut ter-serialize
  })
})
// app/plugins/focus.server.ts — stub supaya tidak "directive not found" di server
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('focus', { getSSRProps() { return {} } })
})
```

### Urutan Eksekusi

1. **Alfabetis nama file** — `01.myPlugin.ts` sebelum `02.myOtherPlugin.ts`. Diurutkan sebagai *string*: `10.myPlugin.ts` datang **sebelum** `2.myOtherPlugin.ts` → pakai `01`, `02`.
2. **enforce: 'pre' | 'post'** — dorong ke awal/akhir (object syntax).
3. **dependsOn** — tunggu plugin bernama tertentu selesai.
4. **parallel: true** — jangan tahan plugin berikutnya.
5. **Array plugins di config** — urutan manual untuk path eksplisit.
6. Di server, seluruh daftar plugin berjalan **per request** (NuxtApp baru per request) — aman untuk state di `nuxtApp`, berbahaya untuk state module scope (pitfall #1).

### Runtime Hooks: `nuxtApp.hook(...)`

Dari [App Hooks (Runtime)](https://nuxt.com/docs/4.x/api/advanced/hooks) — dipakai dari plugin (atau composable):

<table>
<thead>
  <tr>
    <th>
      Hook
    </th>
    
    <th>
      Lingkungan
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
        app:created
      </code>
    </td>
    
    <td>
      server & client
    </td>
    
    <td>
      <code>
        vueApp
      </code>
      
       instance dibuat
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app:error
      </code>
      
       / <code>
        app:error:cleared
      </code>
    </td>
    
    <td>
      server & client
    </td>
    
    <td>
      error fatal / sudah dibersihkan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app:rendered
      </code>
    </td>
    
    <td>
      server
    </td>
    
    <td>
      render SSR selesai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app:beforeMount
      </code>
    </td>
    
    <td>
      client
    </td>
    
    <td>
      sebelum mount
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        <code>
          app:mounted
        </code>
      </strong>
    </td>
    
    <td>
      client
    </td>
    
    <td>
      app ter-mount di browser (aman pakai DOM)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app:suspense:resolve
      </code>
    </td>
    
    <td>
      client
    </td>
    
    <td>
      Suspense root selesai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page:start
      </code>
      
       / <code>
        page:finish
      </code>
    </td>
    
    <td>
      client
    </td>
    
    <td>
      mulai/selesai navigasi page
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app:data:refresh
      </code>
    </td>
    
    <td>
      client
    </td>
    
    <td>
      <code>
        refreshNuxtData()
      </code>
      
       dipanggil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        link:prefetch
      </code>
    </td>
    
    <td>
      client
    </td>
    
    <td>
      <code>
        <NuxtLink>
      </code>
      
       di-prefetch
    </td>
  </tr>
</tbody>
</table>

```ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    console.log('DOM siap — aman menyentuh window di sini')
  })
  nuxtApp.hook('page:finish', () => {
    // navigasi client selesai → kirim pageview SPA
  })
})
```

Tiga tingkatan hook lain: **build-time** `hooks` di `nuxt.config` (`prerender:routes`, `build:done`), **app runtime** (`nuxtApp.hook`), dan **Nitro runtime** (`server/plugins/*` → `nitroApp.hooks.hook('render:html', ...)`) → [lifecycle-hooks](/concepts/learning/lifecycle-hooks) bagian *Nuxt app hooks*, [error-handling](/concepts/learning/error-handling) bagian *Nitro hooks*.

### Contoh Nyata 1: `analytics.client.ts`

```ts
// app/plugins/analytics.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const id = config.public.gtmId
  if (!id) return                                  // belum dikonfigurasi → noop

  // dataLayer minimal — ganti dengan snippet GTM asli di produksi
  const w = window as unknown as { dataLayer?: unknown[] }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event: 'app-loaded', ts: Date.now() })

  function pageview(path: string) {
    w.dataLayer!.push({ event: 'page_view', path })
  }

  // initial view (hanya setelah app ter-mount) + navigasi SPA
  nuxtApp.hook('app:mounted', () => pageview(location.pathname))
  nuxtApp.hook('page:finish', () => pageview(useRoute().path))

  return {
    provide: {
      analytics: {
        track: (name: string, params: Record<string, unknown> = {}) => {
          w.dataLayer!.push({ event: name, ...params })
        },
      },
    },
  }
})
// pemakaian: const { $analytics } = useNuxtApp(); $analytics.track('submit_chat')
```

Kenapa `.client`: `window` tidak ada di server; kenapa hook `app:mounted`/`page:finish`: hook DOM hanya boleh setelah hydration.

### Contoh Nyata 2: `auth.ts` — Restore Token Tanpa Hydration Mismatch

Bahaya: membaca `localStorage` di plugin universal → crash di server (`localStorage is not defined`); membaca di plugin client **lalu langsung me-render hasilnya** → server mengirim HTML "belum login", client mengirim "sudah login" → mismatch.

```ts
// app/plugins/auth.client.ts
export default defineNuxtPlugin(() => {
  const user = useUserStore()               // Pinia (atau useState)
  try {
    const raw = localStorage.getItem('token')
    if (raw) user.restore(raw)              // isi store SEBELUM app di-render ulang
  } catch { /* storage diblokir privat mode → biarkan kosong */ }
})
```

```vue
<!-- TAMPILAN aman: konten bergantung auth tidak dijanjikan oleh HTML server -->
<script setup lang="ts">
const user = useUserStore()
</script>
<template>
  <ClientOnly>
    <template #fallback><button>Masuk</button></template>
    <button v-if="user.token">Profil ({{ user.name }})</button>
    <button v-else>Masuk</button>
  </ClientOnly>
</template>
```

Pilihan lain: **useCookie** untuk state yang harus identik server/client (tema, preferensi) — server membaca cookie request yang sama dengan browser (resep resmi docs hydration); atau tunda render sampai `onMounted` (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks)). Jangan letakkan logika restore di composable yang dipanggil module scope — injeksikan lewat store/`useState` (bagian C).

### Plugins dalam Test

Dari docs [Testing](https://nuxt.com/docs/4.x/getting-started/testing):

- Lingkungan test **Nuxt** (`defineVitestProject` + `environment: 'nuxt'`) menginisialisasi aplikasi Nuxt global **termasuk menjalankan plugins** sebelum test → injeksi `$hello`, store, dsb. tersedia di `mountSuspended`/`renderSuspended`.
- `mockNuxtImport('useState', factory)` meng-mock auto-import Nuxt per file test.
- **Hati-hati memutasi state global**: karena app/plugins dibuat sekali untuk seluruh file test, reset state di `beforeEach`/`afterEach`.
- Test unit yang tidak butuh runtime Nuxt sebaiknya tetap di environment `node`.

```ts
// test/nuxt/hello.nuxt.spec.ts
import { expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import Hello from '~/components/Hello.vue'

it('memakai helper dari plugin', async () => {
  const wrapper = await mountSuspended(Hello)   // plugin sudah jalan → $hello tersedia
  expect(wrapper.text()).toContain('Hello world')
})
```

Pola alternatif tanpa Nuxt environment (test plugin murni): panggil fungsi plugin dengan `nuxtApp` tiruan:

```ts
// test/unit/analytics.spec.ts
import { expect, it, vi } from 'vitest'
import plugin from '~/plugins/analytics.client'

it('mendaftarkan hook page:finish', () => {
  const hooks = new Map<string, unknown>()
  const nuxtApp = {
    hook: (name: string, fn: unknown) => hooks.set(name, fn),
    provide: vi.fn(),
    payload: {},
  }
  ;(plugin as (n: typeof nuxtApp) => void)(nuxtApp as never)
  expect(hooks.has('page:finish')).toBe(true)
})
```

(Pola mock kedua adalah praktik umum unit test, bukan spesifikasi resmi Nuxt.)

### Kapan Plugin, Composable, atau Middleware

Batasan resmi saat memakai composable **di dalam plugin**: (1) composable yang bergantung plugin lain yang belum terdaftar bisa gagal (plugin berjalan berurutan, *sebelum* yang lain), (2) composable yang bergantung siklus hidup Vue tidak bekerja (plugin terikat `nuxtApp`, bukan instance komponen), (3) `useNuxtApp()` di luar konteks melempar *"Nuxt instance is unavailable"* → [composition-api](/concepts/learning/composition-api) bagian G.

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Pakai
    </th>
    
    <th>
      Contoh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Injeksi sekali saat boot (helper <code>
        $x
      </code>
      
      , pemasangan library)
    </td>
    
    <td>
      <strong>
        plugin
      </strong>
    </td>
    
    <td>
      <code>
        analytics.client.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Logika reusable berbasis state komponen
    </td>
    
    <td>
      <strong>
        composable
      </strong>
      
       (<code>
        app/composables/
      </code>
      
      )
    </td>
    
    <td>
      <code>
        useChatStream
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Keputusan sebelum halaman render berdasarkan route (auth, guard)
    </td>
    
    <td>
      <strong>
        route middleware
      </strong>
      
       (<code>
        app/middleware/
      </code>
      
      )
    </td>
    
    <td>
      cek token → <code>
        /login
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Cek/ubah request HTTP
    </td>
    
    <td>
      <strong>
        server middleware
      </strong>
      
       (<code>
        server/middleware/
      </code>
      
      )
    </td>
    
    <td>
      log, header
    </td>
  </tr>
  
  <tr>
    <td>
      Endpoint data
    </td>
    
    <td>
      <strong>
        server route
      </strong>
      
       (<code>
        server/api/
      </code>
      
      )
    </td>
    
    <td>
      <code>
        /api/posts
      </code>
    </td>
  </tr>
</tbody>
</table>

## H. Pitfall / Kesalahan Umum

### 1. State di module scope → bocor antar request (SSR)

```ts
// SALAH: singleton dipakai semua request di server
export const messages = ref<string[]>([])
export const useChat = () => messages

// BENAR: keyed state per request
export const useChat = () => useState<string[]>('chat', () => [])
```

Gejala: data user B muncul untuk user A. Penjelasan penuh di bagian C dan pitfall #12 [composition-api](/concepts/learning/composition-api).

### 2. `localStorage` / `window` diakses di konteks server

```vue
<script setup>
// SALAH: ReferenceError: localStorage is not defined (saat SSR)
const theme = localStorage.getItem('theme') || 'light'
</script>

<script setup>
// BENAR (A): cookie → nilai identik server & client
const theme = useCookie('theme', { default: () => 'light' })

// BENAR (B): baca di plugin .client / guard runtime
const theme = import.meta.client ? localStorage.getItem('theme') : 'light'
</script>
```

### 3. Rahasia ditaruh di `runtimeConfig.public`

```ts
// SALAH: public.* masuk bundle client — siapa pun bisa membacanya di DevTools
runtimeConfig: { public: { apiKey: 'sk-xxxx' } }

// BENAR: kunci private hanya dibaca di server route / plugin .server
runtimeConfig: { apiKey: '', public: { apiBase: '/api' } }
```

Sama prinsipnya dengan catatan keamanan di [axios-interceptors](/concepts/learning/axios-interceptors): token di kode = token di tangan user.

### 4. `routeRules` tidak match secara diam-diam

```ts
// SALAH: '*' bukan glob di Nitro route rules → tidak ada yang kena
routeRules: { '/artikel/*': { prerender: true } }
// SALAH: lupa leading slash / typo kunci rule → tidak ada efek visual
routeRules: { 'artikel/**': { prererender: true } }

// BENAR: pola '**' untuk catch-all, kunci rule valid
routeRules: { '/artikel/**': { prerender: true } }
```

`routeRules` bertipe di TypeScript (typo kunci jadi error saat pakai `.ts`), tetapi **pola route yang salah tidak menghasilkan error** — ia hanya tidak pernah cocok. Verifikasi: jalankan `nuxt generate`/`nuxt build` dan lihat route yang benar-benar muncul di `.output/public/`, atau cek header response di `nuxt dev`.

### 5. Halaman baru tidak ikut `nuxt generate` (crawler tak menemukan)

```ts
// SALAH: /artikel/x hanya dibuka lewat tombol JS → tak ada <a> → 404 di host statis

// BENAR: daftarkan eksplisit
routeRules: { '/artikel/**': { prerender: true } },
prerender: { routes: ['/artikel/halo', '/artikel/dasar-vue'] },

// BENAR (dinamis): hook build-time mengisi daftar route dari CMS
hooks: {
  async 'prerender:routes' (ctx) {
    const pages = await fetch('https://cms.example.com/pages').then(r => r.json())
    for (const p of pages) ctx.routes.add(`/${p.slug}`)
  },
},
```

Ingat langkah crawler di bagian D: mulai dari `/` + halaman non-dinamis, lalu ikuti anchor.

### 6. `definePageMeta({ ssr: false })` tidak mematikan SSR

```vue
<script setup>
definePageMeta({ ssr: false })   // TIDAK DIDUKUNG: tidak ada di tipe PageMeta,
                                 // hanya jadi route.meta.ssr yang tak dibaca renderer
</script>
```

```ts
// BENAR: per-route via routeRules
routeRules: { '/admin/**': { ssr: false } }
// BENAR: per-file via suffix (konten tidak dirender di server sama sekali)
// app/pages/editor.client.vue
```

Verifikasi sumber: bagian C.

### 7. Plugin universal tanpa suffix memakai API browser

```ts
// SALAH: app/plugins/x.ts — jalan di server (crash) dan di client
export default defineNuxtPlugin(() => {
  document.addEventListener('click', track)   // ReferenceError saat SSR
})

// BENAR: app/plugins/x.client.ts
```

Catatan: plugin universal memang sengaja dieksekusi **dua kali** (sekali per environment: per request di server, sekali saat boot di client) — itu bukan bug "jalan dua kali di dev", tapi desain universal. Yang dilarang hanya asumsi lingkungan.

### 8. Hydration mismatch dari `Date.now()` / `Math.random()` / locale

```vue
<script setup>
// SALAH: server dan client menghasilkan nilai berbeda
const id = Math.random().toString(36).slice(2)
const jam = new Date().toLocaleTimeString('id-ID')
</script>

<script setup>
// BENAR: hasilkan sekali di server lalu dibawa lewat payload
const id = useState('visit-id', () => Math.random().toString(36).slice(2))
// BENAR: jam → render di client saja (ClientOnly / NuxtTime)
</script>
```

Daftar penyebab lengkap: bagian C; studi kasus iOS Safari (nomor telepon) juga di situ.

### 9. Konten client-only berkedip tanpa `#fallback`

```vue
<!-- SALAH: server mengirim kosong, lalu konten muncul → layout shift -->
<ClientOnly><Chart :data="d" /></ClientOnly>

<!-- BENAR: fallback setinggi konten / skeleton -->
<ClientOnly>
  <template #fallback><div class="h-64 animate-pulse bg-neutral-100" /></template>
  <Chart :data="d" />
</ClientOnly>
```

Untuk halaman utuh yang tak bisa SSR: `ssr: false` global + `app/spa-loading-template.html` (lihat bagian D).

### 10. `nuxt generate` butuh semua yang dibutuhkan render tersedia saat build

- API eksternal mati saat CI → build gagal / halaman kosong → sediakan data fallback atau render dinamis (`swr`/`isr`) untuk route itu.
- Env var rahasia diisi di runtime server **tidak ada** saat build statis.
- Output generate **tidak punya server** → `server/api/*`, server middleware, dan route rules selain `prerender` tidak ikut (peringatan docs Rendering). Butuh keduanya → `nuxt build` + `routeRules: { prerender: true }` terpilih.

### 11. `swr`/`isr` tertukar dengan `prerender`

<table>
<thead>
  <tr>
    <th>
      Yang ditulis
    </th>
    
    <th>
      Yang terjadi
    </th>
    
    <th>
      Cocok untuk
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        prerender: true
      </code>
    </td>
    
    <td>
      HTML dibuat <strong>
        sekali saat build
      </strong>
      
      , lalu mati statis
    </td>
    
    <td>
      artikel yang hanya berubah saat deploy
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        swr: 3600
      </code>
    </td>
    
    <td>
      dibuat saat <strong>
        runtime
      </strong>
      
      , di-cache 1 jam, regenerate di latar
    </td>
    
    <td>
      data yang boleh basi ≤1 jam
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        isr: 3600
      </code>
    </td>
    
    <td>
      sama, tapi menumpuk di <strong>
        CDN
      </strong>
      
       (Netlify/Vercel)
    </td>
    
    <td>
      trafik tinggi, konten publication
    </td>
  </tr>
</tbody>
</table>

Menulis `prerender` untuk data yang sering berubah = konten basi permanen; menulis `swr` tanpa server = percuma (harus ada runtime, jadi tidak bisa dipakai di host statis murni).

### 12. Generate tanpa API/build-time data → halaman kosong

```ts
// SALAH: halaman ini bergantung fetch ke API yang hanya hidup di production
// → saat CI build, payload gagal, HTML berisi error/empty
// BENAR: pisahkan — data per-request memakai SSR biasa / swr
routeRules: { '/dashboard/**': { swr: 60 } }   // bukan prerender
```

### 13. Composable dipanggil di tempat salah → "Nuxt instance is unavailable"

```ts
// SALAH: top-level module — tidak ada konteks Nuxt/Vue saat import
const config = useRuntimeConfig()

// BENAR: di dalam composable yang dipanggil dari setup/plugin/middleware
export const useApiBase = () => useRuntimeConfig().public.apiBase
```

Aturan konteks: hanya di plugin, route middleware, atau `setup()` (sinkron; `await` hanya di `<script setup>`/`defineNuxtPlugin`) → [composition-api](/concepts/learning/composition-api) bagian G, [data-fetching-patterns](/concepts/learning/data-fetching-patterns).

### 14. `provide` berupa `ref` tidak di-unwrap di template + urutan plugin

```ts
// ref di-provide → di template harus .value? TIDAK — justru tidak di-unwrap otomatis
return { provide: { count: ref(0) } }      // {{ $count }} → object, bukan angka

// BENAR: provide fungsi/getter, atau pakai composable + useState
return { provide: { getCount: () => count.value } }
```

Sedangkan helper plugin lain dipakai **sebelum** plugin-nya terdaftar → `undefined`. Susun dengan prefix `01.`/`02.` atau `dependsOn` (bagian G).

### 15. Deploy subpath: `baseURL` salah → aset 404 & routing aneh

```bash
# SALAH: app di https://example.com/app/ tapi baseURL '/' → /_nuxt/*.js 404
# BENAR: set saat build atau runtime
NUXT_APP_BASE_URL=/app/ node .output/server/index.mjs
# atau
```

```ts
export default defineNuxtConfig({ app: { baseURL: '/app/' } })
```

Aset relatif murni (`./`) tidak didukung langsung di config — pakai `NUXT_APP_BASE_URL=./ npm run generate` (bagian E). Berbanding terbalik: `app.cdnURL` mengarahkan aset public ke domain lain (`NUXT_APP_CDN_URL`).

## I. Perbandingan

### SSR vs SSG vs CSR vs ISR

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      SSR
    </th>
    
    <th>
      SSG
    </th>
    
    <th>
      CSR
    </th>
    
    <th>
      ISR
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Waktu render
    </td>
    
    <td>
      per request
    </td>
    
    <td>
      saat build
    </td>
    
    <td>
      di browser
    </td>
    
    <td>
      request pertama, lalu cache
    </td>
  </tr>
  
  <tr>
    <td>
      Output
    </td>
    
    <td>
      HTML dinamis
    </td>
    
    <td>
      file statis
    </td>
    
    <td>
      shell kosong + JS
    </td>
    
    <td>
      HTML + cache CDN/server
    </td>
  </tr>
  
  <tr>
    <td>
      SEO
    </td>
    
    <td>
      penuh
    </td>
    
    <td>
      penuh
    </td>
    
    <td>
      lemah (perlu prerender ulang)
    </td>
    
    <td>
      penuh
    </td>
  </tr>
  
  <tr>
    <td>
      Data segar
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      hanya setelah deploy
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      hingga TTL habis
    </td>
  </tr>
  
  <tr>
    <td>
      Biaya hosting
    </td>
    
    <td>
      server hidup
    </td>
    
    <td>
      statis termurah
    </td>
    
    <td>
      statis termurah
    </td>
    
    <td>
      statis + regenerasi latar
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt switch
    </td>
    
    <td>
      default
    </td>
    
    <td>
      <code>
        prerender
      </code>
      
      /<code>
        nuxt generate
      </code>
    </td>
    
    <td>
      <code>
        ssr: false
      </code>
    </td>
    
    <td>
      <code>
        routeRules: { swr | isr }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Butuh server saat runtime
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      ya (swr) / tidak (isr di CDN)
    </td>
  </tr>
</tbody>
</table>

### Plugin vs Middleware vs Composable vs Server Route

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Nuxt plugin
    </th>
    
    <th>
      Route middleware
    </th>
    
    <th>
      Composable
    </th>
    
    <th>
      Server route
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Lokasi
    </td>
    
    <td>
      <code>
        app/plugins/
      </code>
    </td>
    
    <td>
      <code>
        app/middleware/
      </code>
    </td>
    
    <td>
      <code>
        app/composables/
      </code>
    </td>
    
    <td>
      <code>
        server/api/
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan jalan
    </td>
    
    <td>
      sekali saat app boot (per request di server)
    </td>
    
    <td>
      tiap navigasi (server + client)
    </td>
    
    <td>
      saat dipanggil komponen
    </td>
    
    <td>
      tiap HTTP request
    </td>
  </tr>
  
  <tr>
    <td>
      Akses <code>
        nuxtApp
      </code>
    </td>
    
    <td>
      ya (argumen)
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      ya (harus konteks)
    </td>
    
    <td>
      tidak (konteks h3/Nitro)
    </td>
  </tr>
  
  <tr>
    <td>
      Boleh <code>
        await
      </code>
      
       panjang
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      hanya di <code>
        setup
      </code>
    </td>
    
    <td>
      ya
    </td>
  </tr>
  
  <tr>
    <td>
      Kasus klasik
    </td>
    
    <td>
      pasang library, <code>
        $helper
      </code>
      
      , restore auth
    </td>
    
    <td>
      guard <code>
        /admin
      </code>
      
       → <code>
        /login
      </code>
    </td>
    
    <td>
      baca-tulis state UI
    </td>
    
    <td>
      CRUD, proxy, webhook
    </td>
  </tr>
  
  <tr>
    <td>
      diuji dengan
    </td>
    
    <td>
      Nuxt env test / mock <code>
        nuxtApp
      </code>
    </td>
    
    <td>
      mock <code>
        navigateTo
      </code>
    </td>
    
    <td>
      unit test biasa
    </td>
    
    <td>
      <code>
        $fetch
      </code>
      
       e2e
    </td>
  </tr>
</tbody>
</table>

### Vue Plugin vs Nuxt Plugin

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Vue plugin (<code>
        app.use
      </code>
      
      )
    </th>
    
    <th>
      Nuxt plugin
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Bentuk
    </td>
    
    <td>
      <code>
        { install(app, options) }
      </code>
    </td>
    
    <td>
      <code>
        defineNuxtPlugin((nuxtApp) => ...)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pendaftaran
    </td>
    
    <td>
      manual <code>
        app.use(x)
      </code>
    </td>
    
    <td>
      auto dari <code>
        app/plugins/
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Konteks
    </td>
    
    <td>
      hanya <code>
        vueApp
      </code>
    </td>
    
    <td>
      <code>
        nuxtApp
      </code>
      
       + <code>
        vueApp
      </code>
      
       + payload + hooks
    </td>
  </tr>
  
  <tr>
    <td>
      Lingkungan
    </td>
    
    <td>
      satu dunia (sesuai tempat mount)
    </td>
    
    <td>
      bisa di-split <code>
        .client
      </code>
      
      /<code>
        .server
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Padanan di Nuxt
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        nuxtApp.vueApp.use(x)
      </code>
      
       di dalam Nuxt plugin
    </td>
  </tr>
</tbody>
</table>

Detail `globalProperties` vs `provide` vs composable: [global-properties](/concepts/learning/global-properties); filosofi plugin Vue: [vue-progressive-framework](/concepts/learning/vue-progressive-framework).

## J. Quick Reference

<table>
<thead>
  <tr>
    <th>
      API / Kunci
    </th>
    
    <th>
      Signature / Bentuk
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
        defineNuxtConfig({...})
      </code>
    </td>
    
    <td>
      ekspor default <code>
        nuxt.config.ts
      </code>
    </td>
    
    <td>
      global, tanpa import; <code>
        .ts
      </code>
      
       disarankan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ssr
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
      
       (default <code>
        true
      </code>
      
      )
    </td>
    
    <td>
      <code>
        false
      </code>
      
       → seluruh app CSR
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.baseURL
      </code>
      
       / <code>
        cdnURL
      </code>
      
       / <code>
        buildAssetsDir
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      env: <code>
        NUXT_APP_BASE_URL
      </code>
      
      , <code>
        NUXT_APP_CDN_URL
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.head
      </code>
    </td>
    
    <td>
      object (meta/link/script/style/noscript)
    </td>
    
    <td>
      default <code>
        <head>
      </code>
      
       semua halaman
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        runtimeConfig
      </code>
    </td>
    
    <td>
      <code>
        { [k]: private, public: {...} }
      </code>
    </td>
    
    <td>
      env <code>
        NUXT_*
      </code>
      
       / <code>
        NUXT_PUBLIC_*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        routeRules
      </code>
    </td>
    
    <td>
      <code>
        { '/patron': { prerender, ssr, swr, isr, cors, headers, redirect, proxy, noScripts, appMiddleware } }
      </code>
    </td>
    
    <td>
      gabungan mode per route
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        prerender
      </code>
    </td>
    
    <td>
      <code>
        { routes, ignore, crawlLinks }
      </code>
    </td>
    
    <td>
      isi daftar route saat build
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        modules
      </code>
    </td>
    
    <td>
      <code>
        Array<string | [string, options] | fn>
      </code>
    </td>
    
    <td>
      eksekusi berurutan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        nitro.preset
      </code>
    </td>
    
    <td>
      <code>
        'node-server' | 'cloudflare' | ...
      </code>
    </td>
    
    <td>
      atau <code>
        NITRO_PRESET
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        compatibilityDate
      </code>
    </td>
    
    <td>
      <code>
        'YYYY-MM-DD'
      </code>
    </td>
    
    <td>
      kunci perilaku preset
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineAppConfig({...})
      </code>
    </td>
    
    <td>
      <code>
        app/app.config.ts
      </code>
    </td>
    
    <td>
      build-time, <code>
        useAppConfig()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useRuntimeConfig()
      </code>
      
       / <code>
        (event)
      </code>
    </td>
    
    <td>
      composable
    </td>
    
    <td>
      app / server route
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineNuxtPlugin(fn | obj)
      </code>
    </td>
    
    <td>
      <code>
        app/plugins/*.ts
      </code>
    </td>
    
    <td>
      argumen <code>
        nuxtApp
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        return { provide: { x } }
      </code>
      
       / <code>
        nuxtApp.provide('x', v)
      </code>
    </td>
    
    <td>
      helper → <code>
        $x
      </code>
    </td>
    
    <td>
      ter-type otomatis
    </td>
  </tr>
  
  <tr>
    <td>
      Object syntax
    </td>
    
    <td>
      <code>
        name, enforce, parallel, dependsOn, hooks, env.islands
      </code>
    </td>
    
    <td>
      dianalisis statis
    </td>
  </tr>
  
  <tr>
    <td>
      Suffix plugin
    </td>
    
    <td>
      <code>
        .client.ts
      </code>
      
       / <code>
        .server.ts
      </code>
    </td>
    
    <td>
      batasi satu lingkungan
    </td>
  </tr>
  
  <tr>
    <td>
      Suffix halaman
    </td>
    
    <td>
      <code>
        .client.vue
      </code>
      
       / <code>
        .server.vue
      </code>
    </td>
    
    <td>
      render hanya satu sisi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        nuxtApp.hook(event, cb)
      </code>
    </td>
    
    <td>
      runtime app hooks
    </td>
    
    <td>
      <code>
        app:mounted
      </code>
      
      , <code>
        page:finish
      </code>
      
      , ...
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        nuxtApp.vueApp.use(plugin)
      </code>
    </td>
    
    <td>
      pasang Vue plugin
    </td>
    
    <td>
      padanan <code>
        app.use()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        nuxt generate
      </code>
    </td>
    
    <td>
      build + crawl prerender
    </td>
    
    <td>
      output <code>
        .output/public
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        nuxt build --prerender
      </code>
    </td>
    
    <td>
      prerender terpilih tanpa full generate
    </td>
    
    <td>
      jaga <code>
        server/api
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        NUXT_PRESET...
      </code>
      
       / <code>
        NODE_ENV=production
      </code>
    </td>
    
    <td>
      env deploy
    </td>
    
    <td>
      <code>
        PORT
      </code>
      
      , <code>
        HOST
      </code>
      
      , <code>
        NUXT_APP_BASE_URL
      </code>
    </td>
  </tr>
</tbody>
</table>

## K. Best Practices

1. **Putuskan dulu mode render per route** — konten publik → `prerender`/SSG; personal → SSR; area admin → `routeRules: { ssr: false }` atau `.client.vue`; global SPA hanya bila memang tanpa SEO.
2. **Semua data render-awal lewat useFetch/useAsyncData/useState** — jangan fetch di `onMounted` (menghapus manfaat SSR) dan jangan `$fetch` polos di top-level `setup()`.
3. **State shared selalu useState/store per-request** — larang `export const x = ref()` di module scope pada proyek SSR.
4. **Pisahkan dunia eksplisit**: API browser → plugin `.client` / `onMounted` / `<ClientOnly>`; API Node → plugin `.server` / `server/*`. Universal hanya untuk kode netral.
5. **Rahasia hanya di runtimeConfig non-public** dan dibaca di server route/plugin `.server`; publik non-sensitif di `runtimeConfig.public` atau `app.config`.
6. **Sumber kebenaran head**: default di `app.head`, per-halaman di `useSeoMeta` — semua meta responsif & ter-SSR.
7. **Naming plugin berurutan 01-, 02-** bila ada ketergantungan; pakai `dependsOn`/`enforce` untuk kasus kompleks, `parallel` untuk yang berat tapi independen.
8. **Jangan menyumbang helper global tanpa perlu** — komposisikan composable (rekomendasi resmi docs plugins); bila tetap `provide`, sediakan tipe augmentasi.
9. **Setiap mismatch dianggap bug** — perbaiki penyebabnya (baca console dev), jangan tutupi; pakai `data-allow-mismatch` hanya untuk kasus yang memang tak terhindarkan.
10. **Verifikasi hasil prerender** setelah `nuxt generate` (file ada di `.output/public`), dan verifikasi rule (`routeRules`) lewat header/payload response, bukan hanya membaca config.
11. **Set compatibilityDate** dan jalankan `NODE_ENV=production` saat start server produksi (menghindari warning Vue Router membanjiri log).
12. **Test di dua environment** — unit murni di Node, yang menyentuh plugin/injeksi di environment Nuxt (`@nuxt/test-utils`), dan E2E Playwright untuk alur login → data tersimpan.

## L. Sumber

Di-fetch sebelum menulis halaman ini:

- [https://vuejs.org/guide/scaling-up/ssr.html](https://vuejs.org/guide/scaling-up/ssr.html) — definisi SSR & hydration, `createSSRApp`/`renderToString`, universal code, SSR vs SSG, lifecycle di server, reaktivitas nonaktif di server, cross-request state pollution + `app.provide` per request, penyebab hydration mismatch (HTML nesting, random, timezone), `data-allow-mismatch`, `getSSRProps`, Teleport saat SSR
- [https://nuxt.com/docs/4.x/guide/concepts/rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering) — universal vs client-side vs hybrid vs edge rendering, apa yang jalan di server/client, `ssr: false` + `spa-loading-template.html`, `200.html`/`404.html`, `prerenderErrorPages`, seluruh properti `routeRules` (redirect/proxy/ssr/cors/headers/swr/isr/prerender/noScripts/appMiddleware), optimitasi bundle `ssr: false`, larangan hybrid saat `nuxt generate`
- [https://nuxt.com/docs/4.x/getting-started/prerendering](https://nuxt.com/docs/4.x/getting-started/prerendering) — `nuxt generate`, 4 langkah Nitro crawler, `prerender: { routes, ignore, crawlLinks }`, `defineRouteRules`, hooks `prerender:routes`/`prerender:generate`, `prerenderRoutes()`, payload extraction (`'client'`/`true`/`false`) + konsekuensinya
- [https://nuxt.com/docs/4.x/getting-started/deployment](https://nuxt.com/docs/4.x/getting-started/deployment) — preset node-server & entry `.output/server/index.mjs`, env `NITRO_PORT`/`HOST`/`SSL`, PM2, cluster, static hosting (`generate` vs `ssr:false`), fallback `200.html`/`404.html`, preset via `nitro.preset`/`NITRO_PRESET`, CDN proxy (Cloudflare), `app.baseURL` multi-path
- [https://nuxt.com/docs/4.x/api/nuxt-config](https://nuxt.com/docs/4.x/api/nuxt-config) — seluruh key config; diverifikasi khusus: `app` (baseURL, buildAssetsDir, cdnURL, head, keepalive, transition, rootId, spaLoader), `appConfig`, `compatibilityDate`, `css`, `dir`, `imports`, `modules` (urutan eksekusi), `nitro`, `plugins` (array + `mode`), `routeRules` (eksperimental), `runtimeConfig` (public/app + pemetaan env), `ssr`, `spaLoadingTemplate`, `srcDir` (struktur Nuxt 4), `typescript` (strict default), `vite` (`$client`/`$server`), `vue`; **tidak ada** bagian `generate` (itu perintah CLI) di referensi API
- [https://nuxt.com/docs/4.x/directory-structure/app/plugins](https://nuxt.com/docs/4.x/directory-structure/app/plugins) — auto-register level atas, `plugins` array untuk subdirektori, object syntax (`name`/`enforce`/`parallel`/`dependsOn`/`hooks`/`env.islands`), urutan alfabetis + peringatan sort string, `provide` + typing manual, ref tidak di-unwrap, batasan composable di plugin, Vue plugin & directive (wajib dua sisi)
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — auto-import Vue API/composables/components/utils, `#imports`, `imports.autoImport`/`scan`/`presets`, aturan konteks "Nuxt instance is unavailable", larangan `await` di luar `<script setup>`/plugin/middleware
- [https://nuxt.com/docs/4.x/getting-started/configuration](https://nuxt.com/docs/4.x/getting-started/configuration) — `defineNuxtConfig`, override `$production`/`$development`/`$env` + `--envName`, `runtimeConfig` + `.env` (`NUXT_API_SECRET`), `app.config` vs `runtimeConfig` (tabel), tabel file konfigurasi eksternal (nitro/postcss/vite/webpack → kunci Nuxt), konfigurasi Vue via `vite.vue`/`webpack.loaders.vue`/`vue.*`
- [https://nuxt.com/docs/4.x/guide/going-further/hooks](https://nuxt.com/docs/4.x/guide/going-further/hooks) — tiga lapis hook: build-time (`hooks` di config), app runtime (`nuxtApp.hook`), server runtime (`defineNitroPlugin` + `render:html`), deklarasi custom hook types
- [https://nuxt.com/docs/4.x/api/advanced/hooks](https://nuxt.com/docs/4.x/api/advanced/hooks) — tabel lengkap app hooks (`app:created`, `app:rendered`, `app:beforeMount`, **app:mounted**, `app:suspense:resolve`, `page:start`/`page:finish`, `app:data:refresh`, `link:prefetch`, dsb.), tabel build-time hooks (`prerender:routes`, `nitro:config`, `pages:extend`, ...), tabel Nitro runtime hooks (`render:response`, `render:html`, `request`, `beforeResponse`, ...)
- [https://nuxt.com/docs/4.x/getting-started/introduction](https://nuxt.com/docs/4.x/getting-started/introduction) — definisi Nuxt, daftar automation & conventions (file routing, code splitting, SSR bawaan, auto-imports, data-fetching, zero-config TS, Vite), manfaat SSR, server engine Nitro (dev: Rollup + Node workers; prod: satu `.output`), arsitektur package
- [https://nuxt.com/docs/4.x/directory-structure/server](https://nuxt.com/docs/4.x/directory-structure/server) — `server/api` (prefix `/api`), `server/routes`, `server/middleware`, `server/plugins` (Nitro plugin), `server/utils`, alias `#server`, larangan campur kode Vue & Nitro, `defineEventHandler`, method suffix (`.get.ts`), dynamic params, body/query helpers, `createError`, `event.$fetch` forwarding, runtime config di handler, `event.waitUntil`
- [https://nuxt.com/docs/4.x/guide/best-practices/hydration](https://nuxt.com/docs/4.x/guide/best-practices/hydration) — pentingnya memperbaiki mismatch (performa/interaksi/SEO), 6 penyebab umum + solusi (`useCookie`, `useState`, media query, init di `onMounted`, `NuxtTime`, meta `format-detection`), ringkasan 4 aturan
- [https://nuxt.com/docs/4.x/getting-started/testing](https://nuxt.com/docs/4.x/getting-started/testing) — environment Nuxt (plugins dijalankan sebelum test), `defineVitestProject`, `mountSuspended`/`renderSuspended`, `mockNuxtImport`, `registerEndpoint`, proyek vitest terpisah (unit/nuxt/e2e), peringatan mutasi state global
- [https://nuxt.com/docs/4.x/api/utils/define-page-meta](https://nuxt.com/docs/4.x/api/utils/define-page-meta) — signature & daftar lengkap `PageMeta` (tanpa `ssr`), `defineRouteRules` (eksperimental `inlineRouteRules`)
- [https://github.com/nuxt/nuxt/blob/main/packages/nuxt/src/pages/runtime/composables.ts](https://github.com/nuxt/nuxt/blob/main/packages/nuxt/src/pages/runtime/composables.ts) — source `PageMeta`: `validate`, `redirect`, `alias`, `pageTransition`, `layoutTransition`, `key`, `keepalive`, `name`, `path`, `groups`, `props`, `scrollToTop` + index signature `[key: string]: unknown` — dasar verifikasi pitfall #6

Catatan URL:

- `https://nuxt.com/docs/4.x/guide/directory-structure/plugins` mengembalikan **404** — jalur resmi (canonical_url dari halaman tersebut) adalah **https://nuxt.com/docs/4.x/directory-structure/app/plugins** (sudah di-fetch, tercantum di atas).
- `https://nuxt.com/docs/4.x/guide/directory-structure/nuxt-config` tidak ada; referensi config yang benar adalah **/4.x/api/nuxt-config** (dan `/4.x/directory-structure/nuxt-config` hanya halaman ringkas).
- `https://nuxt.com/docs/4.x/getting-started/configuration` **ada** (bukan `guide/concepts/configuration` — jalur itu tidak dipakai).
- `https://nuxt.com/docs/4.x/guide/going-further/hooks` **ada** (alias halaman yang sama dengan `/4.x/api/advanced/hooks`, dipakai keduanya).
- `https://nuxt.com/docs/4.x/directory-structure/server` **ada** (bukan `guide/directory-structure/server`).
- `https://nuxt.com/docs/4.x/getting-started/introduction` **ada** (bukan `/4.x/introduction`).

Yang belum terverifikasi penuh: perilaku bila kunci `routeRules` dieja salah (diduga diabaikan tanpa error; belum diuji langsung — verifikasi lewat build, pitfall #4) dan pola mock `nuxtApp` murni untuk unit test plugin (praktik umum, bukan spesifikasi docs).

## Related

- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — #43–#45: `useFetch`/`useAsyncData`/`$fetch`, payload, `server:false`, double fetch
- [vue-progressive-framework](/concepts/learning/vue-progressive-framework) — konteks "Vue bisa tumbuh": jalur scaling-up, plugin system Vue, tabel SPA vs SSR vs SSG
- [global-properties](/concepts/learning/global-properties) — `nuxtApp.provide`, `app.config` vs `runtimeConfig`, kapan composable lebih dipilih daripada helper global
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `useState` vs `ref`, daftar penyebab hydration mismatch di Nuxt
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — hook mana yang jalan di server, `onServerPrefetch`, urutan SSR → client, `nuxtApp.hook`
- [error-handling](/concepts/learning/error-handling) — `error.vue`, `createError`, `vue:error`/`app:error`, Nitro hooks
- [custom-directives](/concepts/learning/custom-directives) — `getSSRProps`, wajib daftar directive dua sisi (pola `.client`/`.server`)
- [composition-api](/concepts/learning/composition-api) — konteks wajib composable, pitfall #12 state module scope di Nuxt
- [axios-interceptors](/concepts/learning/axios-interceptors) — prinsip rahasia tidak boleh di bundle client (padanan `runtimeConfig` private)
- [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md) — implementasi: `routeRules` prerender `/artikel/**`, plugin `analytics.client.ts` + `auth.ts`, Tailwind v4 via `vite.plugins`
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #58–#62 dari 82 topik (praktik Tahap 3)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — jalur belajar Vue dari dasar sebelum masuk Nuxt

Topik tetangga yang halamannya menyusul (teks biasa, bukan wikilink): #54–#55 state-management & pinia (state store yang dibahas di bagian C/G), #56–#57 vue-router & routing (guard yang dirujuk di tabel middleware), #63 tailwind-css (Tahap 4).
