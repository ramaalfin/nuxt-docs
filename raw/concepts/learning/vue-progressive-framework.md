# Vue Progressive Framework

> 

## Vue Progressive Framework

> **Urutan baca**: posisi **#54–62** dari 82 (lintas-topik: state-management,
> vue-router, plugins) · seksi **13. Ecosystems** (state, routing, SSR) —
> [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) · Sebelumnya: [forms-validation](/concepts/learning/forms-validation) (#49–51) ·
> Berikutnya: tailwind-css (#63, halaman menyusul)

**Kenapa Vue menyebut dirinya "progressive"?**
Karena Vue tidak menuntut Anda memakai semuanya sejak awal. Hanya butuh
interaktivitas kecil di halaman statis? Cukup `createApp` beberapa baris.
Aplikasi bertambah besar? Tambahkan router, Pinia, lalu Nuxt — tiap lapisan
dipasang saat dibutuhkan, bukan sejak awal. Perbandingan dengan React di
video [tutorial-vuejs-dasar-pzn](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/tutorial-vuejs-dasar-pzn.md) menyoroti sisi lain: ekosistem Vue
dikembangkan tim inti sendiri (Vite, Pinia, Vue Router), sehingga integrasinya
rapi tapi pilihannya lebih sedikit dari React — sebuah trade-off, bukan kekurangan.

"Progressive framework" adalah sebutan resmi Vue untuk filsafat desainnya:
framework yang **bisa tumbuh bersama kebutuhanmu** — mulai dari sekadar
meng-`enhance` HTML statis tanpa build step, sampai SPA fullstack dengan SSR.
Dari dokumentasi resmi:

> *"This is why we call Vue 'The Progressive Framework': it's a framework that
> can grow with you and adapt to your needs."*
> — [Introduction](https://vuejs.org/guide/introduction.html)

Video [vue-js-explained-in-100-seconds](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/vue-js-explained-in-100-seconds.md) membuka dengan klaim yang sama:
*"you can start simple and then progressively add in the tools and features
that you need"*. Halaman ini adalah peta lengkapnya: cara pakai Vue, jalur
scaling-up, dan ekosistem plugin/resmi yang membuat skalanya naik tanpa ganti
framework.

## Core mental model (recap)

Sebelum masuk ke jalur scaling, tiga inti yang sama di semua cara pakai Vue
(dari [Introduction](https://vuejs.org/guide/introduction.html)):

1. **Declarative Rendering** — template HTML mendeskripsikan output berdasarkan
state JavaScript (interpolasi `{{ }}`, attribute binding, directive).
2. **Reactivity** — Vue melacak perubahan state dan update DOM secara efisien
([reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
3. **Component-based** — UI dipecah jadi komponen yang meng-encapsulate state
dan logika ([single-file-components](/concepts/learning/single-file-components)).

```vue
<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>

<template>
  <button @click="count++">Count is: {{ count }}</button>
</template>
```

Core knowledge ini **dipakai sama** di semua mode di bawah — itulah janji
"progressive": yang berubah hanyalah *cara deploy & tooling*-nya, bukan model
pemrogramannya.

## Enam cara pakai Vue

Dari [Ways of Using Vue](https://vuejs.org/guide/extras/ways-of-using-vue.html)
— tidak ada "one size fits all" untuk web, jadi Vue dirancang *incrementally
adoptable*:

<table>
<thead>
  <tr>
    <th>
      #
    </th>
    
    <th>
      Cara
    </th>
    
    <th>
      Build step?
    </th>
    
    <th>
      Cocok untuk
    </th>
    
    <th>
      Kapan naik level
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      1
    </td>
    
    <td>
      Standalone script (CDN / global build)
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Backend sudah render HTML; logika frontend sederhana — "pengganti jQuery yang lebih deklaratif"
    </td>
    
    <td>
      Logika makin kompleks → butuh build
    </td>
  </tr>
  
  <tr>
    <td>
      2
    </td>
    
    <td>
      Embedded Web Components
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Menaruh komponen Vue di halaman mana pun (legacy, static HTML, app framework lain)
    </td>
    
    <td>
      Perlu banyak komponen bersama → bundler
    </td>
  </tr>
  
  <tr>
    <td>
      3
    </td>
    
    <td>
      SPA (Single-Page Application)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Aplikasi interaktif kaya, stateful, navigasi tanpa reload
    </td>
    
    <td>
      Perlu SEO/time-to-content → SSR
    </td>
  </tr>
  
  <tr>
    <td>
      4
    </td>
    
    <td>
      Fullstack / SSR
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      SEO-sensitive, time-to-content cepat; server kirim HTML render → hydrate di client
    </td>
    
    <td>
      Data statis semua → SSG
    </td>
  </tr>
  
  <tr>
    <td>
      5
    </td>
    
    <td>
      JAMStack / SSG
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Pre-render ke HTML statis; deploy sederhana (VitePress, Nuxt <code>
        routeRules
      </code>
      
      )
    </td>
    
    <td>
      Interaksi kompleks → SPA/SSR
    </td>
  </tr>
  
  <tr>
    <td>
      6
    </td>
    
    <td>
      Beyond the web
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Desktop (Electron, Wails, Tauri), mobile (Ionic Vue, Quasar), WebGL (TresJS), terminal (Custom Renderer API)
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

Catatan: distribusi ringan **petite-vue** (untuk progressive enhancement)
**sudah tidak aktif dirawat** — versi terakhir terbit di Vue 3.2.27. Untuk
pemakaian tanpa build, gunakan global build Vue biasa.

### Contoh: standalone tanpa build

```html
<script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"></script>
<div id="app">
  <button @click="count++">Count is: {{ count }}</button>
</div>
<script>
  const { createApp, ref } = Vue
  createApp({
    setup() {
      return { count: ref(0) }
    }
  }).mount('#app')
</script>
```

Tanpa build step, template di-compile **di browser** → bundle membawa compiler
(full build, ~14kb lebih besar dari runtime-only build). Dengan build step,
semua template SFC di-pre-compile → hanya runtime yang dikirim
([Tooling](https://vuejs.org/guide/scaling-up/tooling.html)).

## Jalur scaling up

"Progressive" juga berarti tooling ditambahkan bertahap
([Scaling Up](https://vuejs.org/guide/scaling-up/tooling.html)):

<table>
<thead>
  <tr>
    <th>
      Fase
    </th>
    
    <th>
      Tooling
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      No-build
    </td>
    
    <td>
      Global build / CDN
    </td>
    
    <td>
      Compiler jalan di browser
    </td>
  </tr>
  
  <tr>
    <td>
      Mula projek
    </td>
    
    <td>
      <code>
        npm create vue@latest
      </code>
      
       (create-vue) → Vite
    </td>
    
    <td>
      Vite dibuat Evan You (author Vue); first-class SFC support
    </td>
  </tr>
  
  <tr>
    <td>
      IDE
    </td>
    
    <td>
      VS Code + "Vue - Official" extension (Volar)
    </td>
    
    <td>
      Gantikan Vetur untuk Vue 3
    </td>
  </tr>
  
  <tr>
    <td>
      Inspeksi
    </td>
    
    <td>
      Vue DevTools (browser ext / Vite plugin / Electron)
    </td>
    
    <td>
      Component tree, state, timeline, profiling
    </td>
  </tr>
  
  <tr>
    <td>
      Type safety
    </td>
    
    <td>
      TypeScript + <code>
        vue-tsc
      </code>
    </td>
    
    <td>
      <code>
        <script lang="ts">
      </code>
      
      , type-check template
    </td>
  </tr>
  
  <tr>
    <td>
      Test
    </td>
    
    <td>
      Vitest (unit/component), Cypress / Playwright (E2E)
    </td>
    
    <td>
      Vitest dari team Vue/Vite
    </td>
  </tr>
  
  <tr>
    <td>
      Lint/format
    </td>
    
    <td>
      <code>
        eslint-plugin-vue
      </code>
      
      , Prettier
    </td>
    
    <td>
      Jalankan lint di CI/prod build
    </td>
  </tr>
  
  <tr>
    <td>
      Legacy
    </td>
    
    <td>
      Vue CLI (webpack) — <strong>
        maintenance mode
      </strong>
    </td>
    
    <td>
      Projek baru pakai Vite
    </td>
  </tr>
</tbody>
</table>

## Routing (roadmap #56)

Dari [Routing](https://vuejs.org/guide/scaling-up/routing.html):

- **Server-side routing** — server balas HTML sesuai URL (full page reload).
- **Client-side routing** — JS intercept navigasi, update view via History API
/ `hashchange` tanpa reload → pengalaman ala aplikasi.
- **Rekomendasi resmi:** pakai [Vue Router](https://router.vuejs.org/)
(officially-supported) untuk SPA yang butuh fitur lengkap (nested routes,
guards, meta, lazy loading).

Routing minimal dari scratch (tanpa library) — dynamic components + hashchange:

```vue
<script setup>
import { ref, computed } from 'vue'
import Home from './Home.vue'
import About from './About.vue'
import NotFound from './NotFound.vue'

const routes = { '/': Home, '/about': About }
const currentPath = ref(window.location.hash)

window.addEventListener('hashchange', () => {
  currentPath.value = window.location.hash
})

const currentView = computed(
  () => routes[currentPath.value.slice(1) || '/'] || NotFound
)
</script>

<template>
  <a href="#/">Home</a> |
  <a href="#/about">About</a> |
  <component :is="currentView" />
</template>
```

Di Nuxt, ini tidak perlu di-setup manual: folder `pages/` = Vue Router otomatis,
navigasi via `navigateTo()`.

## State management (roadmap #54)

Dari [State Management](https://vuejs.org/guide/scaling-up/state-management.html)
— naik level secara bertahap:

1. **State per komponen** — `ref`/`data` biasa; pola *one-way data flow*
(state → view → actions → state).
2. **Shared state sederhana** — `reactive()` module-level singleton yang
di-import banyak komponen; mutasi lewat method ber-nama intention
(`store.increment()`), bukan `store.count++` liar.
3. **Library: Pinia** — untuk skala produksi:
konvensi tim, integrasi Vue DevTools (timeline, time-travel), HMR, SSR
support, type inference kuat. **Dipertahankan Vue core team**; Vuex kini
*maintenance mode* — aplikasi baru disarankan pakai Pinia.

Kapan butuh keluar dari props? Saat **banyak view bergantung state yang sama**
atau **actions dari banyak view mengubah state yang sama** → solusi klasiknya
"lift state ke ancestor" berujung *prop drilling*; alternatifnya provide/inject
([provide-inject](/concepts/learning/provide-inject)) untuk subtree, Pinia untuk state global.

> **SSR caveat:** singleton store yang sama dipakai lintas request →
> *cross-request state pollution*. Di Nuxt/Vue SSR, state harus per-request
> (lihat [SSR guide](https://vuejs.org/guide/scaling-up/ssr.html)).

## Plugin system (roadmap #62)

Dari [Plugins](https://vuejs.org/guide/reusability/plugins.html) — inilah
mekanisme "drop in router, state management, dsb." yang disebut video:

```js
import { createApp } from 'vue'
const app = createApp({})
app.use(myPlugin, { /* options */ })
```

Sebuah plugin = object dengan method `install(app, options)` **atau** fungsi
install itu sendiri. Skenario umum di `install()`:

1. Register komponen/directive global — `app.component()`, `app.directive()`
2. `app.provide()` agar resource bisa di-`inject` di mana pun
3. `app.config.globalProperties` untuk properti global `$…`
4. Kombinasi di atas (contoh nyata: vue-router)

Contoh plugin i18n mini:

```js
// plugins/i18n.js
export default {
  install(app, options) {
    app.config.globalProperties.$translate = (key) =>
      key.split('.').reduce((o, i) => (o ? o[i] : undefined), options)
    app.provide('i18n', options)
  }
}
```

```js
import i18nPlugin from './plugins/i18n'
app.use(i18nPlugin, { greetings: { hello: 'Bonjour!' } })
```

```vue
<h1>{{ $translate('greetings.hello') }}</h1>
```

Trade-off: global properties cepat, tapi *"should be used sparingly"* —
terlalu banyak `$…` global bikin kode sulit dilacak. Prefer `provide/inject`
atau composable bila memungkinkan (perbandingan lengkap:
[global-properties](/concepts/learning/global-properties)). Detail lapisan plugin Nuxt (`app/plugins/*.ts`):
[global-properties](/concepts/learning/global-properties).

## Ekosistem resmi

<table>
<thead>
  <tr>
    <th>
      Paket
    </th>
    
    <th>
      Peran
    </th>
    
    <th>
      Status
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <a href="https://router.vuejs.org/" rel="nofollow">
        Vue Router
      </a>
    </td>
    
    <td>
      Client-side routing
    </td>
    
    <td>
      Official (Vue core team)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="https://pinia.vuejs.org/" rel="nofollow">
        Pinia
      </a>
    </td>
    
    <td>
      State management
    </td>
    
    <td>
      Official; pengganti Vuex
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="https://vite.dev/" rel="nofollow">
        Vite
      </a>
    </td>
    
    <td>
      Build tool
    </td>
    
    <td>
      Official ecosystem; oleh Evan You
    </td>
  </tr>
  
  <tr>
    <td>
      create-vue
    </td>
    
    <td>
      Scaffolding (<code>
        npm create vue@latest
      </code>
      
      )
    </td>
    
    <td>
      Official
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="https://vitepress.dev/" rel="nofollow">
        VitePress
      </a>
    </td>
    
    <td>
      Static site generator (dokumen resmi Vue)
    </td>
    
    <td>
      Official
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="https://vueuse.org/" rel="nofollow">
        VueUse
      </a>
    </td>
    
    <td>
      Collection composable utility
    </td>
    
    <td>
      Community (de-facto standard)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="https://nuxt.com/docs" rel="nofollow">
        Nuxt
      </a>
    </td>
    
    <td>
      Fullstack framework (SSR/SSG/file-based routing)
    </td>
    
    <td>
      Community; "official" di halaman quick-start
    </td>
  </tr>
  
  <tr>
    <td>
      Vue DevTools
    </td>
    
    <td>
      Inspector/profiler
    </td>
    
    <td>
      Official
    </td>
  </tr>
  
  <tr>
    <td>
      Vue CLI
    </td>
    
    <td>
      Scaffolding webpack-based
    </td>
    
    <td>
      <strong>
        Maintenance mode
      </strong>
      
       → Vite
    </td>
  </tr>
  
  <tr>
    <td>
      Vuex
    </td>
    
    <td>
      State management lama
    </td>
    
    <td>
      <strong>
        Maintenance mode
      </strong>
      
       → Pinia
    </td>
  </tr>
</tbody>
</table>

## Catatan governance

Klaim video: *"not sponsored by some mega corporation… does a great job
listening to its community."* Fakta pendukung yang bisa diverifikasi:

- Vue adalah proyek open-source **MIT**, dibuat **Evan You** dan dikembangkan
terbuka di GitHub oleh Vue core team + kontributor komunitas.
- Kontras pendanaan/backup: React dibesarkan Meta, Angular oleh Google;
Vue tidak punya perusahaan induk yang mengendalikan roadmap-nya.
- Pendanaan berjalan via sponsor (lihat [https://vuejs.org/sponsor/](https://vuejs.org/sponsor/)) — sponsor
memberi dukungan finansial, bukan kepemilikan.
- Artinya: rilis & prioritas ditentukan komunitas/core team melalui diskusi
terbuka (GitHub Discussions/RFC-style) — bukan tekanan siklus produk
korporat.

## Progressive adoption di AskVue (Nuxt 4)

Penerapan langsung ke [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md):

<table>
<thead>
  <tr>
    <th>
      Kebutuhan AskVue
    </th>
    
    <th>
      Pilihan "naik level" sesuai prinsip progressive
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Halaman artikel & SEO
    </td>
    
    <td>
      Nuxt SSG: <code>
        routeRules: { '/artikel/**': { prerender: true } }
      </code>
      
       (topik #59)
    </td>
  </tr>
  
  <tr>
    <td>
      Chat state, preferensi user
    </td>
    
    <td>
      Pinia store <code>
        chat
      </code>
      
      /<code>
        user
      </code>
      
      /<code>
        settings
      </code>
      
       (topik #54–55)
    </td>
  </tr>
  
  <tr>
    <td>
      Navigasi <code>
        /chat
      </code>
      
      , <code>
        /topik/[slug]
      </code>
    </td>
    
    <td>
      Nuxt pages = Vue Router otomatis (topik #56–57)
    </td>
  </tr>
  
  <tr>
    <td>
      Analytics/auth lintas app
    </td>
    
    <td>
      Plugin Nuxt <code>
        app/plugins/*.client.ts
      </code>
      
       (topik #62)
    </td>
  </tr>
  
  <tr>
    <td>
      Utilitas (<code>
        useDark
      </code>
      
      , debounce)
    </td>
    
    <td>
      VueUse (topik #78)
    </td>
  </tr>
</tbody>
</table>

Prinsipnya: **mulai dari fitur yang butuh saja** — jangan pasang router-level
guard, store global, dan plugin sejak baris pertama; tambah saat kompleksitas
yang menuntut.

## Pitfall / kesalahan umum

<table>
<thead>
  <tr>
    <th>
      Pitfall
    </th>
    
    <th>
      Gejala
    </th>
    
    <th>
      Solusi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Langsung "all-in" framework besar
    </td>
    
    <td>
      Setup ribet sebelum ada fitur
    </td>
    
    <td>
      Mulai dari yang dibutuhkan; progressive adoption
    </td>
  </tr>
  
  <tr>
    <td>
      Pakai Vue CLI untuk projek baru
    </td>
    
    <td>
      Toolchain lambat, maintenance mode
    </td>
    
    <td>
      <code>
        npm create vue@latest
      </code>
      
       (Vite)
    </td>
  </tr>
  
  <tr>
    <td>
      Vuex di projek baru
    </td>
    
    <td>
      API berat, type inference lemah
    </td>
    
    <td>
      Pinia (Vuex = maintenance mode)
    </td>
  </tr>
  
  <tr>
    <td>
      Lupa compiler saat no-build
    </td>
    
    <td>
      Directive/interpolasi tidak jalan
    </td>
    
    <td>
      Pakai full build (<code>
        vue.global.js
      </code>
      
      ), bukan <code>
        vue.runtime.*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      petite-vue di tutorial lama
    </td>
    
    <td>
      Paket tak dirawat lagi
    </td>
    
    <td>
      Global build Vue biasa
    </td>
  </tr>
  
  <tr>
    <td>
      Singleton store di SSR
    </td>
    
    <td>
      State bocor antar user/request
    </td>
    
    <td>
      State per-request / <code>
        useState
      </code>
      
       Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        globalProperties
      </code>
      
       dipakai masif
    </td>
    
    <td>
      Sulit trace <code>
        $x
      </code>
      
       dari mana
    </td>
    
    <td>
      <code>
        provide/inject
      </code>
      
       / composable; sediakan global seperlunya
    </td>
  </tr>
  
  <tr>
    <td>
      Contoh Options API di tutorial 2020
    </td>
    
    <td>
      Dianggap "cara resmi"
    </td>
    
    <td>
      Options API tetap sah; app baru direkomendasikan <code>
        <script setup>
      </code>
      
       (<a href="/concepts/learning/composition-api">
        composition-api
      </a>
      
      )
    </td>
  </tr>
</tbody>
</table>

## Perbandingan

### Vue CLI vs Vite

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Vue CLI (webpack)
    </th>
    
    <th>
      Vite
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Status
    </td>
    
    <td>
      Maintenance mode
    </td>
    
    <td>
      Direkomendasikan
    </td>
  </tr>
  
  <tr>
    <td>
      Dev server
    </td>
    
    <td>
      Bundle semua dulu
    </td>
    
    <td>
      Native ESM, instan
    </td>
  </tr>
  
  <tr>
    <td>
      SFC
    </td>
    
    <td>
      vue-loader
    </td>
    
    <td>
      <code>
        @vitejs/plugin-vue
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Projek baru
    </td>
    
    <td>
      Tidak disarankan
    </td>
    
    <td>
      <code>
        npm create vue@latest
      </code>
    </td>
  </tr>
</tbody>
</table>

### Vuex vs Pinia

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Vuex
    </th>
    
    <th>
      Pinia
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Status
    </td>
    
    <td>
      Maintenance mode
    </td>
    
    <td>
      Direkomendasikan
    </td>
  </tr>
  
  <tr>
    <td>
      API
    </td>
    
    <td>
      Mutations/actions/getters, boilerplate
    </td>
    
    <td>
      Langsung state + actions
    </td>
  </tr>
  
  <tr>
    <td>
      API style
    </td>
    
    <td>
      Options-like
    </td>
    
    <td>
      Composition-API-style
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      Lemah
    </td>
    
    <td>
      Type inference kuat
    </td>
  </tr>
  
  <tr>
    <td>
      DevTools/HMR
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya (lebih dalam)
    </td>
  </tr>
</tbody>
</table>

### SPA vs SSR vs SSG

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      SPA
    </th>
    
    <th>
      SSR
    </th>
    
    <th>
      SSG
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      HTML awal
    </td>
    
    <td>
      Kosong (JS render)
    </td>
    
    <td>
      Dirender server per request
    </td>
    
    <td>
      Dirender sekali saat build
    </td>
  </tr>
  
  <tr>
    <td>
      SEO
    </td>
    
    <td>
      Perlu prerender
    </td>
    
    <td>
      Kuat
    </td>
    
    <td>
      Kuat
    </td>
  </tr>
  
  <tr>
    <td>
      Time-to-content
    </td>
    
    <td>
      Tunggu JS
    </td>
    
    <td>
      Cepat
    </td>
    
    <td>
      Paling cepat (static)
    </td>
  </tr>
  
  <tr>
    <td>
      Backend
    </td>
    
    <td>
      API saja
    </td>
    
    <td>
      Perlu server render
    </td>
    
    <td>
      Cukup static hosting
    </td>
  </tr>
  
  <tr>
    <td>
      Vue/Nuxt
    </td>
    
    <td>
      Default SPA
    </td>
    
    <td>
      <code>
        ssr: true
      </code>
    </td>
    
    <td>
      <code>
        routeRules
      </code>
      
       prerender / VitePress
    </td>
  </tr>
</tbody>
</table>

### Options API vs Composition API

Keduanya menjalankan sistem yang sama (Options API di-implement di atas
Composition API). Ringkasan: Options API lebih ramah pemula & low-complexity /
progressive enhancement; Composition API + `<script setup>` untuk app penuh.
Detail: [composition-api](/concepts/learning/composition-api).

## Quick reference

```text
Tanpa build     → Vue global build (CDN), enhance HTML yang ada
Projek baru     → npm create vue@latest (Vite)
Routing         → Vue Router (official); Nuxt pages = otomatis
State kecil     → reactive()/ref module-level
State besar     → Pinia (bukan Vuex baru)
SSR/SSG         → Nuxt (file-based), routeRules prerender
Fungsi utilitas → VueUse
Plugin app      → app.use(plugin) / Nuxt app/plugins/
Inspeksi        → Vue DevTools + Vue - Official (VS Code)
Test            → Vitest (unit) + Playwright/Cypress (E2E)
```

## Best practices

1. **Adopt progressively** — mulai dari core (template + reaktivitas +
komponen); tambah router/state/plugin hanya saat kompleksitas menuntut.
2. **Satu jalur resmi** — Vite untuk build, Vue Router untuk routing, Pinia
untuk state, Nuxt bila butuh SSR/SSG/file-based routing.
3. **Hindari legacy path** — Vue CLI, Vuex, petite-vue sudah bukan jalur
utama.
4. **Pisahkan server state & client state** — data fetching (composable/
query) berbeda dengan client state global (Pinia).
5. **Global seperlunya saja** — `globalProperties`/plugin untuk cross-cutting
concern (i18n, analytics); sisanya composable + inject.
6. **Sadari mode pakai** — tanpa build = full build di browser; dengan build =
runtime-only (template pre-compile).

## Sumber

- Introduction — [https://vuejs.org/guide/introduction.html](https://vuejs.org/guide/introduction.html)
- Ways of Using Vue — [https://vuejs.org/guide/extras/ways-of-using-vue.html](https://vuejs.org/guide/extras/ways-of-using-vue.html)
- Tooling — [https://vuejs.org/guide/scaling-up/tooling.html](https://vuejs.org/guide/scaling-up/tooling.html)
- Routing — [https://vuejs.org/guide/scaling-up/routing.html](https://vuejs.org/guide/scaling-up/routing.html)
- State Management — [https://vuejs.org/guide/scaling-up/state-management.html](https://vuejs.org/guide/scaling-up/state-management.html)
- SSR — [https://vuejs.org/guide/scaling-up/ssr.html](https://vuejs.org/guide/scaling-up/ssr.html)
- Plugins — [https://vuejs.org/guide/reusability/plugins.html](https://vuejs.org/guide/reusability/plugins.html)
- Vue Router — [https://router.vuejs.org/](https://router.vuejs.org/)
- Pinia — [https://pinia.vuejs.org/](https://pinia.vuejs.org/)
- Nuxt — [https://nuxt.com/docs](https://nuxt.com/docs)

## Tautan silang

- [vue-js-explained-in-100-seconds](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/vue-js-explained-in-100-seconds.md) — sumber video yang memperkenalkan ide ini
- [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) — deklarative rendering & reaktivitas (inti)
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — cara kerja ref/reactive/watch
- [single-file-components](/concepts/learning/single-file-components) — unit komponen dengan build step
- [composition-api](/concepts/learning/composition-api) — gaya API yang direkomendasikan untuk app modern
- [global-properties](/concepts/learning/global-properties) — mekanisme plugin/global properties secara mendalam
- [provide-inject](/concepts/learning/provide-inject) — alternatif share state lintas subtree
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi topik 54–62 dalam 82 topik roadmap
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — jalur belajar tempat halaman ini dibaca
