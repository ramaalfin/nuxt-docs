# State Management & Pinia — konsep state global, defineStore, SSR

> 

## State Management & Pinia

> **Urutan baca**: #54 state-management, #55 pinia dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13f. State Management (Tahap 3).
> Sebelumnya: #49–#53 forms → [forms-validation](/concepts/learning/forms-validation) · Berikutnya: #56 vue-router → [nuxt-routing-middleware](/concepts/learning/nuxt-routing-middleware) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa perlu Pinia, bukan ref biasa?**`ref` sudah reaktif — tapi sifatnya lokal per komponen. Kalau data harus
dipakai lintas komponen (riwayat chat, tema, status login), cara mudahnya adalah
menurunkan props berlapis-lapis atau menaruhnya di tempat global yang siapa pun
bisa ubah — dua-duanya bermasalah di tim besar. Pinia menyelesaikan ini dengan
toko (store) resmi: satu sumber kebenaran, aksesnya jelas, plus devtools dan
persist. Seperti antrian kasir di restoran: semua orang ambil nomor dari satu
mesin, bukan berteriak pesanan masing-masing.

Halaman ini menutup dua topik pertama bagian **E. State & Routing**: **state management sebagai konsep** (#54 — apa yang diselesaikan, pilihan pendekatan, keputusan `useState` vs Pinia, aturan SSR) dan **Pinia sebagai implementasi** (#55 — `defineStore`, state/getters/actions, `$subscribe`/`$onAction`/`$dispose`, plugin, HMR, persist). Di AskVue, keputusannya: **Pinia** untuk store `chat`, `user`, `settings` (dengan `persist` untuk preferensi), sementara **server state** tetap urusan `useAsyncData`/vue-query (lihat [vue-query](/concepts/learning/vue-query), [data-fetching-patterns](/concepts/learning/data-fetching-patterns)).

Struktur halaman:

<table>
<thead>
  <tr>
    <th>
      Bagian
    </th>
    
    <th>
      Topik roadmap
    </th>
    
    <th>
      Isi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      A
    </td>
    
    <td>
      #54 <code>
        state-management
      </code>
      
       (konsep)
    </td>
    
    <td>
      masalah, klasifikasi, 4 pendekatan, <code>
        useState
      </code>
      
       vs Pinia, SSR
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      #55 <code>
        pinia
      </code>
      
       (implement)
    </td>
    
    <td>
      instalasi Vue/Nuxt, Options vs Setup style, <code>
        storeToRefs
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      Pillar 1: State
    </td>
    
    <td>
      <code>
        state()
      </code>
      
      , <code>
        $patch
      </code>
      
      , <code>
        $reset
      </code>
      
      , <code>
        $state
      </code>
      
      , <code>
        $subscribe
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      Pillar 2: Getters
    </td>
    
    <td>
      <code>
        this
      </code>
      
       typing, getter berparameter, cache
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      Pillar 3: Actions
    </td>
    
    <td>
      sync/async, <code>
        $onAction
      </code>
      
      , <code>
        $dispose
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      Ekosistem
    </td>
    
    <td>
      plugins, HMR, DevTools, SSR, persistence
    </td>
  </tr>
  
  <tr>
    <td>
      G
    </td>
    
    <td>
      Batas
    </td>
    
    <td>
      kapan <strong>
        tidak
      </strong>
      
       butuh Pinia
    </td>
  </tr>
</tbody>
</table>

## A. State Management: Konsep (roadmap #54)

### A.1 Apa yang sebenarnya diselesaikan

Docs Vue (`Scaling Up → State Management`) memulai dari model **one-way data flow**: `state → view → actions`. Setiap komponen Vue sudah "mengelola" state-nya sendiri; masalah muncul begitu **banyak komponen berbagi satu state yang sama**:

1. **Props drilling** — state diangkat ke ancestor bersama lalu dioper turun sebagai props melalui banyak level pohon komponen; melelahkan dan rapuh (detail di [props](/concepts/learning/props) dan pola *prop drilling* di [provide-inject](/concepts/learning/provide-inject)).
2. **provide/inject terbatas subtree** — menolong untuk menembus drilling, tetapi tetap terikat pada pohon komponen tempat provide dilakukan; menambah/mengurangi cabang subtree membuat jangkauan state ikut berubah (detail di [provide-inject](/concepts/learning/provide-inject)).
3. **Duplikasi state di banyak komponen** — dua komponen menyimpan *salinan* state yang sama lalu disinkronkan lewat event bolak-balik (`emit` ke parent, parent meneruskan ke child lain) atau template ref langsung ke instance parent; docs Vue menyebut pola ini *brittle* dan cepat tak terawat (alternatif event berbasis kontrak: [component-events](/concepts/learning/component-events)).

Solusi yang direkomendasikan docs: **angkat state keluar dari komponen** dan kelola sebagai *global singleton*, sehingga pohon komponen murni jadi "view" — komponen mana pun bisa membaca state dan memicu aksi.

### A.2 Klasifikasi state: local → shared → global

<table>
<thead>
  <tr>
    <th>
      Level
    </th>
    
    <th>
      Definisi
    </th>
    
    <th>
      Tempat natural
    </th>
    
    <th>
      Contoh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Local state
      </strong>
    </td>
    
    <td>
      hidup di satu komponen, tak pernah dibaca komponen lain
    </td>
    
    <td>
      <code>
        ref()
      </code>
      
      /<code>
        reactive()
      </code>
      
       di <code>
        <script setup>
      </code>
    </td>
    
    <td>
      <code>
        const open = ref(false)
      </code>
      
       pada dropdown
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Shared via provide/inject
      </strong>
    </td>
    
    <td>
      dipakai beberapa keturunan satu subtree
    </td>
    
    <td>
      <code>
        provide()
      </code>
      
       di ancestor, <code>
        inject()
      </code>
      
       di descendant
    </td>
    
    <td>
      tema form, konfigurasi validasi/i18n satu modal
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Global state
      </strong>
    </td>
    
    <td>
      dipakai lintas halaman/rute, bertahan navigasi
    </td>
    
    <td>
      module scope, <code>
        useState
      </code>
      
      , atau store
    </td>
    
    <td>
      user login, keranjang, preferensi UI, riwayat chat
    </td>
  </tr>
</tbody>
</table>

Aturan praktis dari halaman *Getting Started* Pinia: store berisi **data yang dipakai di banyak tempat** (info user di navbar) **dan data yang harus bertahan lintas halaman** (form multi-step yang rumit). Data lokal yang bisa tinggal di komponen (visibilitas elemen satu halaman) **jangan** masuk store.

### A.3 Pendekatan 1: `reactive` module-scope (vanilla)

Docs Vue menunjukkan pola paling sederhana — satu objek reaktif di root scope module:

```js
// stores/store.js — pola SPA: aman hanya bila TIDAK memakai SSR
import { reactive } from 'vue'

export const store = reactive({
  count: 0,
  increment() {          // mutasi dipusatkan di method, bukan bebas
    this.count++
  },
})
```

```vue
<!-- ComponentA.vue -->
<script setup>
import { store } from './stores/store.js'
</script>
<template>From A: {{ store.count }}</template>
```

```vue
<!-- ComponentB.vue -->
<script setup>
import { store } from './stores/store.js'
</script>
<template>
  <button @click="store.increment()">From B: {{ store.count }}</button>
</template>
```

Catatan runtime:

- Panggil sebagai `store.increment()` **dengan tanda kurung** — ini bukan method komponen, tanpa kurung `this` konteksnya salah.
- Objek singleton ini bisa dimutasi siapa pun (`store.count++` langsung dari template); keberlanjutan jangka panjang menuntut mutasi dipusatkan seperti contoh di atas.
- Pola serupa dengan `ref()`/`computed()` module scope, atau mengembalikan state global dari composable — ini bentuk **pendekatan composable module-scope** (A.4).
- **Bahaya SSR**: singleton di module scope dipakai ulang lintas request → *cross-request state pollution* (A.8).

### A.4 Pendekatan 2: composable module-scope

```js
// composables/useCount.js
import { ref } from 'vue'

const globalCount = ref(1)        // state global: dibuat sekali di module scope

export function useCount() {
  const localCount = ref(1)       // state lokal: dibuat per instance pemanggil
  return { globalCount, localCount }
}
```

- `globalCount` = singleton (identik untuk semua pemanggil); `localCount` baru tiap kali `useCount()` dipanggil — pola yang sama dipakai `useState` Nuxt (A.8) dan composable di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).
- Di **SPA murni** ini sah-sah saja; di aplikasi SSR, `const globalCount = ref(1)` di module scope adalah **kebocoran state antar user** — persis peringatan docs Nuxt: `export myState = ref({})` *"would result in state shared across requests on the server and can lead to memory leaks"*.

### A.5 Pendekatan 3: Vuex (legacy — masih ditemui)

Vuex adalah state manager resmi **generasi sebelumnya**; docs Vue menyatakan Vuex kini **maintenance mode** (masih jalan, tidak ada fitur baru lagi) dan **Pinia direkomendasikan untuk aplikasi baru**. Karakteristik Vuex yang membuatnya terasa berat:

<table>
<thead>
  <tr>
    <th>
      Konsep Vuex
    </th>
    
    <th>
      Bentuk
    </th>
    
    <th>
      Konsekuensi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <em>
        mutations
      </em>
    </td>
    
    <td>
      satu-satunya cara mutasi state (sync)
    </td>
    
    <td>
      boilerplate: <code>
        commit('type', payload)
      </code>
      
       — disebut docs Pinia <em>
        extremely verbose
      </em>
    </td>
  </tr>
  
  <tr>
    <td>
      <em>
        actions
      </em>
    </td>
    
    <td>
      logika async, memanggil <code>
        commit
      </code>
    </td>
    
    <td>
      dua lapis sebelum state berubah
    </td>
  </tr>
  
  <tr>
    <td>
      <em>
        getters
      </em>
    </td>
    
    <td>
      computed store
    </td>
    
    <td>
      argumen kedua <code>
        getters
      </code>
      
      , akses module lain via <code>
        rootState
      </code>
      
      /<code>
        rootGetters
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      namespaced modules
    </td>
    
    <td>
      module bersarang + string namespace
    </td>
    
    <td>
      magic string <code>
        'auth/user/fullName'
      </code>
      
      , registrasi dinamis module
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      perlu wrapper manual
    </td>
    
    <td>
      inferensi tip lemah tanpa hantu API
    </td>
  </tr>
</tbody>
</table>

**Kapan Vuex masih ditemui**: codebase lama Vue 2/Nuxt 2 (Nuxt 2 memakai Vuex secara default), proyek yang belum dimigrasi, atau pertanyaan wawancara tentang "Vuex vs Pinia". Migrasi resmi: module Vuex → satu Pinia store per module, id store menggantikan namespace; `mutations` melebur jadi `actions`; langkah-langkahnya di *Migrating from Vuex ≤4* (bagian Sumber).

### A.6 Pendekatan 4: Pinia (default sekarang)

Pinia lahir sebagai eksperensi desain *store* Vue berbasis Composition API (Nov 2019) dan kini **implementasi resmi rekomendasi Vue** — docs Vue: *"Pinia is a state management library … maintained by the Vue core team"*, dan *"It is recommended to use Pinia for new applications"*. Alasan resmi (halaman Introduction Pinia):

- **Type safe** — tipe di-*infer*, autocompletion bahkan di JavaScript; dirancang memakai TS *type inference*, bukan wrapper.
- **DevTools support** — timeline aksi/mutasi, store muncul di komponen pemakainya, *time travel*.
- **HMR** — ubah store tanpa reload halaman, state lama dipertahankan.
- **Plugins** — ekstensi rendah-level: properti baru, opsi baru, side effect (mis. sinkron ke Local Storage), intercept aksi.
- **Modular** — banyak store, bundler melakukan code split otomatis; **~1.5kb**.
- **SSR-ready** — dirancang untuk instance-per-request.
- **Testing utilities** (`@pinia/testing`).
- Tidak ada *mutations*, tidak ada magic string, semua store dinamis by default, struktur flat (nesting lewat import antar store; dependensi bundar store diizinkan).

Catatan: Pinia **tidak mewajibkan** Composition API — map helper (`mapStores`/`mapState`/`mapActions`) tetap tersedia untuk Options API murni.

### A.7 Keputusan: `useState` Nuxt saja vs Pinia

Nuxt tidak opinionated soal state management (docs Nuxt 4): dulu Nuxt 2 mengandalkan Vuex, sekarang bebas memilih — Pinia (rekomendasi resmi Vue), Harlem, XState, atau cukup `useState`.

<table>
<thead>
  <tr>
    <th>
      Kriteria
    </th>
    
    <th>
      <code>
        useState
      </code>
      
       Nuxt
    </th>
    
    <th>
      <strong>
        Pinia
      </strong>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Bentuk
    </td>
    
    <td>
      composable <code>
        useState('key', () => nilai)
      </code>
    </td>
    
    <td>
      store terpisah per domain (<code>
        useChatStore
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Boilerplate
    </td>
    
    <td>
      nol — cukup key + initializer
    </td>
    
    <td>
      per file store + <code>
        defineStore
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Scope
    </td>
    
    <td>
      1 state per key, di-import/dipanggil di mana saja
    </td>
    
    <td>
      banyak state + getters + actions dalam satu unit
    </td>
  </tr>
  
  <tr>
    <td>
      DevTools
    </td>
    
    <td>
      state terlihat sebagai composable biasa
    </td>
    
    <td>
      <strong>
        timeline, time travel, inspeksi per store
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Actions terstruktur
    </td>
    
    <td>
      tidak ada — mutasi inline di komponen
    </td>
    
    <td>
      <strong>
        ada
      </strong>
      
       (business logic terpusat, bisa diuji)
    </td>
  </tr>
  
  <tr>
    <td>
      Plugin / persist resmi
    </td>
    
    <td>
      manual (<code>
        clearNuxtState
      </code>
      
       hanya invalidasi)
    </td>
    
    <td>
      <strong>
        plugin ekosistem
      </strong>
      
       (persist, dsb.)
    </td>
  </tr>
  
  <tr>
    <td>
      HMR store
    </td>
    
    <td>
      HMR composable biasa
    </td>
    
    <td>
      <code>
        acceptHMRUpdate
      </code>
      
       resmi
    </td>
  </tr>
  
  <tr>
    <td>
      Portability ke luar Nuxt
    </td>
    
    <td>
      tidak bisa (API Nuxt)
    </td>
    
    <td>
      <strong>
        bisa
      </strong>
      
       — kode store sama di Vue murni
    </td>
  </tr>
  
  <tr>
    <td>
      Multi-store terorganisir
    </td>
    
    <td>
      berantakan bila banyak key
    </td>
    
    <td>
      <strong>
        modular, satu file per store
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan dipilih
    </td>
    
    <td>
      1–3 state sederhana, app Nuxt kecil, state hanya data mentah
    </td>
    
    <td>
      <strong>
        AskVue: ya
      </strong>
      
       — multi-store (<code>
        chat
      </code>
      
      , <code>
        user
      </code>
      
      , <code>
        settings
      </code>
      
      ), butuh DevTools, persist, logika aksi
    </td>
  </tr>
</tbody>
</table>

Panduan Nuxt sendiri untuk *shared state*: tulis composable `const useX = () => useState('x')` — **jangan** `export const state = ref()` di module scope. Pola composable-abstraksi ini sebenarnya sudah "store mini"; Pinia menambahkan struktur (state/getters/actions), tooling, dan plugin di atasnya.

### A.8 SSR considerations (wajib sebelum Tahap 3)

1. **State harus per-request.** Docs Vue (SSR → *Cross-Request State Pollution*): modul JS di server diinisialisasi **sekali saat server boot**, lalu instance module yang sama dipakai ulang untuk semua request. Jika state singleton dimutasi dengan data user A, ia bisa **bocor ke request user B** — inilah *cross-request state pollution*. Solusi resmi: buat **instance aplikasi baru (termasuk router dan global store) per request**, lalu sediakan state via app-level `provide` dan `inject` di komponen. Library seperti Pinia **dirancang dengan prinsip ini** (lihat panduan SSR Pinia).
2. **useState aman, module-scope ref tidak.** `useState` Nuxt di-*preserve* saat hydration dan dibagikan per key unik; nilainya **di-serialisasi ke JSON** — tidak boleh berisi class, function, atau symbol. Sebaliknya `export const x = ref({})` di module scope = singleton lintas request (peringatan eksplisit docs Nuxt: bisa menyebabkan *memory leak*).
3. **Di luar setup(), pinia instance harus diteruskan eksplisit** (router guard, `serverPrefetch`): `useMainStore(pinia)` — ini yang mencegah pinia "berbagi state global antar instance aplikasi" yang berbeda (detail di bagian F.4).
4. **Hydration**: state hasil render server harus identik dengan yang diterima client sebelum `useStore()` pertama dipanggil di client; serialisasi yang direkomendasikan `devalue` (escape XSS; dipakai Nuxt).
5. **Topik #58–62** (`ssr`, `ssg`, `app-configurations`, `nuxtjs`, `plugins`) dibahas di halaman terpisah — [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins); cross-link runtime terkait sudah ada di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) (bagian `useState`/hydration) dan [lifecycle-hooks](/concepts/learning/lifecycle-hooks) (`onMounted` hanya client).

## B. Pinia: Instalasi & `defineStore` (roadmap #55)

### B.1 Vue murni: `createPinia()` + `app.use()`

```sh
npm install pinia
```

```js
// main.js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const pinia = createPinia()          // instance = "root store"
const app = createApp(App)
app.use(pinia)                      // WAJIB sebelum useStore() di luar setup
app.mount('#app')
```

Aturan urutan dari halaman *Stores outside of components*:

```js
import { useUserStore } from '@/stores/user'
import { createPinia } from 'pinia'
import { createApp } from 'vue'

// SALAH: dipanggil sebelum pinia dibuat/dipasang
const userStore = useUserStore()

const pinia = createPinia()
const app = createApp(App)
app.use(pinia)

// BENAR: pinia instance sudah active
const userStore2 = useUserStore()
```

Pola paling andal: **tunda semua pemanggilan useStore() ke dalam fungsi** yang pasti berjalan setelah pinia terpasang (mis. dalam callback router guard — navigasi baru jalan setelah router dipasang, dan pinia ikut terpasang).

### B.2 Nuxt: modul `@pinia/nuxt`

```sh
npx nuxi@latest module add pinia     # menambahkan @pinia/nuxt + pinia
# alternatif manual: npm i pinia @pinia/nuxt
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
  pinia: {
    // auto-import store di folder ini (Nuxt 4: app/stores)
    storesDirs: ['./stores/**', './custom-folder/stores/**'],
  },
})
```

Auto-import bawaan modul (docs `@pinia/nuxt`): `usePinia()` (varian `getActivePinia` yang lebih cocok untuk Nuxt), `defineStore()`, `storeToRefs()`, `acceptHMRUpdate()`, plus **seluruh store** di folder `stores` (Nuxt 4: `app/stores`; pencarian tidak menelusuri folder bersarang kecuali diatur lewat `storesDirs`). Nuxt juga yang mengurus serialisasi/XSS/hydration state.

### B.3 Gaya 1: **Options style** (options store)

```js
// stores/counter.js
import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', {
  // arrow function direkomendasikan agar inferensi tipe penuh
  state: () => ({
    count: 0,
    name: 'Eduardo',
  }),
  getters: {
    doubleCount: (state) => state.count * 2,   // setara computed
  },
  actions: {
    increment() {                                // setara methods
      this.count++
    },
  },
})
```

Analogi resmi docs: `state` = `data`, `getters` = `computed`, `actions` = `methods` — persis mental model [options-api-vs-composition](/concepts/learning/options-api-vs-composition) untuk Options API. Nama fungsi hasil `defineStore` sebaiknya `useXStore` (konvensi composable) dan **id harus unik** di seluruh aplikasi — id dipakai menghubungkan store ke DevTools.

### B.4 Gaya 2: **Setup style** (setup store)

```js
// stores/counter.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)                 // ref()      → state
  const name = ref('Eduardo')
  const doubleCount = computed(() => count.value * 2)   // computed → getters
  function increment() { count.value++ }                // function → actions

  return { count, name, doubleCount, increment }        // WAJIB return semua state
})
```

Aturan wajib dari docs:

- **Semua** state harus di-`return` — Pinia perlu melihatnya agar dianggap state. *Private state* di store **tidak didukung**; tidak me-return semua state atau membuatnya readonly akan **merusak SSR, DevTools, dan plugin lain**.
- Setup store boleh berisi `watch` internal dan memakai **composable apa pun** — tetapi "menggunakan composable akan jadi lebih kompleks saat SSR" (kapan composable aman: [composition-api](/concepts/learning/composition-api)).
- Setup store bisa memakai **provide-inject aplikasi** (`inject('appProvided')`) atau `useRoute()` sama seperti komponen; **jangan** me-return objek itu sebagai bagian store (bukan milik store — akses langsung dari komponen).
- Gaya ini juga menerima **custom options** sebagai argumen ketiga `defineStore(id, setup, { debounce: { ... } })` untuk dikonsumsi plugin (bagian F.1).

### B.5 Perbandingan: Options style vs Setup style

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Options style
    </th>
    
    <th>
      Setup style
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sintaks
    </td>
    
    <td>
      <code>
        { state, getters, actions }
      </code>
    </td>
    
    <td>
      fungsi <code>
        () => { ...; return {...} }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Mental model
    </td>
    
    <td>
      <code>
        data
      </code>
      
      /<code>
        computed
      </code>
      
      /<code>
        methods
      </code>
      
       (ala <a href="/concepts/learning/options-api-vs-composition">
        options-api-vs-composition
      </a>
      
      )
    </td>
    
    <td>
      <code>
        ref
      </code>
      
      /<code>
        computed
      </code>
      
      /fungsi (ala Composition API)
    </td>
  </tr>
  
  <tr>
    <td>
      State
    </td>
    
    <td>
      fungsi <code>
        state: () => ({})
      </code>
      
      , boleh ada key tak di-return? <strong>
        tidak
      </strong>
      
       — semua deklarasikan di <code>
        state
      </code>
    </td>
    
    <td>
      <code>
        ref()
      </code>
      
       yang di-return; wajib semua di-return, tak ada private state
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        this
      </code>
      
       di getter/action
    </td>
    
    <td>
      tersedia, gaya alami
    </td>
    
    <td>
      tidak ada — closure biasa (lebih sederhana)
    </td>
  </tr>
  
  <tr>
    <td>
      Getter berparameter
    </td>
    
    <td>
      kembalikan fungsi dari getter
    </td>
    
    <td>
      langsung fungsi biasa, tetap non-kecuali di-<code>
        computed
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watch
      </code>
      
      /composable internal
    </td>
    
    <td>
      tidak bisa
    </td>
    
    <td>
      <strong>
        bisa
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        $reset()
      </code>
      
       bawaan
    </td>
    
    <td>
      <strong>
        ada
      </strong>
      
       (panggil ulang <code>
        state()
      </code>
      
      )
    </td>
    
    <td>
      <strong>
        tidak ada
      </strong>
      
       — buat sendiri, kalau tidak: error dev <em>
        "built using the setup syntax and does not implement $reset()"
      </em>
    </td>
  </tr>
  
  <tr>
    <td>
      Custom options plugin
    </td>
    
    <td>
      di objek store
    </td>
    
    <td>
      argumen ketiga <code>
        defineStore
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Fleksibilitas
    </td>
    
    <td>
      lebih sederhana & mudah dimulai
    </td>
    
    <td>
      <strong>
        lebih fleksibel dan powerful
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Rekomendasi docs
    </td>
    
    <td>
      pilih yang paling nyaman; keduanya didukung penuh
    </td>
    
    <td>
      sama — kekuatan setup: watcher + composable
    </td>
  </tr>
</tbody>
</table>

### B.6 Memakai store di komponen

```vue
<script setup>
import { useCounterStore } from '@/stores/counter'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

const store = useCounterStore()      // dipanggil SEKALI, top-level setup (seperti composable)

// SALAH: destructure langsung — reaktivitas putus (store = reactive wrapper)
const { name, doubleCount } = store
name        // selalu "Eduardo" — snapshot, tak ikut update
// doubleCount juga tak pernah berubah

// BENAR 1: baca lewat store (tanpa .value — getter/state ter-unwrap otomatis)
setTimeout(() => store.increment(), 1000)
const doubleValue = computed(() => store.doubleCount)

// BENAR 2: storeToRefs untuk state & getter yang mau di-destructure
const { name, doubleCount } = storeToRefs(store)   // tetap Ref, reaktif
// storeToRefs juga mengekstrak properti reactive dari plugin, melewati actions

// BENAR 3: actions boleh di-destructure langsung (terikat store-nya)
const { increment } = store
increment()   // this tetap benar
</script>

<template>
  <p>{{ store.name }} — {{ store.doubleCount }}</p>
  <input v-model="store.count" type="number" />
  <button @click="increment()">Randomize</button>
</template>
```

Poin penting:

- Store **harus dipakai top-level setup()** (atau `<script setup>`) — di situ `useStore()` tahu aplikasi/pinia mana yang sedang berjalan; ini juga kunci SSR (bagian F.4). Pola composable serupa di [single-file-components](/concepts/learning/single-file-components).
- `storeToRefs()` menghasilkan ref untuk **setiap properti reactive** (state, getter, properti plugin) dan **melewati** actions/non-ref.
- Opsi alternatif untuk pemakaian `v-model`: `store.count` bisa langsung diikat (lihat C.2).
- **Options API tanpa setup()**: `mapState(useStore, ['count'])` (read-only), `mapWritableState` (bisa ditulis), `mapActions`, `mapStores`, `mapGetters`; atau memakai hook `setup()` yang **me-return seluruh store** (bukan destruktur) lalu akses `this.counterStore.count` — docs menandai ini **langkah migrasi saja**, jangan campur gaya API dalam satu komponen.

## C. Pillar 1: State

### C.1 Deklarasi `state` dan aturan typing

```js
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  // state HARUS berupa fungsi yang mengembalikan objek awal
  // → memungkinkan Pinia bekerja di Server dan Client
  state: () => ({
    count: 0,
    name: 'Eduardo',
    isAdmin: true,
    items: [],
    hasChanged: true,
    // dianjurkan: deklarasikan SEMUA piece di state, walau awalnya undefined
    selectedId: undefined,
  }),
})
```

- **Setiap** potongan state harus dideklarasikan di `state` agar Vue mendeteksinya dengan benar; **property baru tidak bisa ditambahkan** setelah runtime (`store.secondCount = 2` tidak menghasilkan state reaktif bila `secondCount` tidak ada di `state()`).
- TypeScript: `strict` (atau minimal `noImplicitThis`) cukup untuk inferensi otomatis; bantu tip untuk kasus kosong:

```ts
state: () => ({
  userList: [] as UserInfo[],        // list awal kosong → tip harus dibantu
  user: null as UserInfo | null,     // data belum dimuat
})

// alternatif: anotasikan return state() dengan interface
state: (): State => ({ userList: [], user: null }),
```

### C.2 Membaca & menulis langsung

```js
const store = useUserStore()
store.count++                                  // mutasi langsung — tanpa wrapper verbose
store.$patch({ count: store.count + 1 })       // atau patch
store.increment()                              // atau lewat action
```

```vue
<template>
  <!-- state store bisa diikat langsung, termasuk v-model -->
  <input v-model="store.count" type="number" />
</template>
```

Tidak ada ceremony ala Vuex (`commit`/`dispatch`) — inilah daya tarik utama Pinia.

### C.3 `$patch`: object vs fungsi

```js
// 1. patch object — beberapa perubahan dalam SATU entri devtools
store.$patch({
  count: store.count + 1,
  age: 120,
  name: 'DIO',
})

// 2. patch function — untuk mutasi koleksi yang sulit diekspresikan object
store.$patch((state) => {
  state.items.push({ name: 'shoes', quantity: 1 })
  state.hasChanged = true
})
```

- Keduanya (mutasi langsung **maupun** `$patch`) tercatat di DevTools dan bisa *time travel*; keunggulan `$patch`: **mengelompokkan banyak perubahan jadi satu entri**.
- Fungsi patch **wajib sinkron** (dokumentasi API: argumen tidak boleh menghasilkan `Promise`) — `await` di dalam `$patch(fn)` bukan idiom yang didukung.
- Object patch digunakan untuk **nilai bersarang**; sifat merge-nya parsial (hanya key yang disebut yang disentuh), sementara **koleksi (array) diubah utuh** — karena itu push/splice/remove dilakukan lewat patch fungsi (kutipan docs: *"any collection modification … requires you to create a new collection"*).

### C.4 `$state` dan `pinia.state.value`

```js
store.$state = { count: 24 }     // tidak benar-benar mengganti — internally memanggil $patch({ count: 24 })

// menyetel initial state seluruh aplikasi (dipakai SSR hydration)
pinia.state.value = {}
```

Penggunaan nyata: mengisi ulang state dari hasil API sekaligus (`store.$state = data`), atau hydrate state dari HTML di client (`pinia.state.value = JSON.parse(window.__pinia)` — lihat F.4).

### C.5 `$reset()`

```js
// Options store: bawaan — memanggil lagi state() lalu menimpa via $patch
const store = useCounterStore()
store.$reset()
```

```ts
// Setup store: buat sendiri (tidak ada bawaan)
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  function $reset() { count.value = 0 }
  return { count, $reset }
})
```

> Di mode development, `$reset()` pada setup store yang tidak mendefinisikannya sendiri **melempar error**: `Store "…" is built using the setup syntax and does not implement $reset()`. ($reset untuk setup store memang tidak otomatis — semua state tumbuh dari closure.) Untuk opsi store, reset internal memakai `$patch` sehingga tetap tercatat sebagai **satu** entri subscription.

### C.6 `$subscribe(state)` — memantau perubahan state

```js
const cartStore = useCartStore()

const unsubscribe = cartStore.$subscribe((mutation, state) => {
  mutation.type    // 'direct' | 'patch object' | 'patch function'
  mutation.storeId // 'cart' (sama dengan cartStore.$id)
  mutation.payload // patch object — hanya saat type === 'patch object'

  localStorage.setItem('cart', JSON.stringify(state))
}, { flush: 'sync', detached: false })

unsubscribe()   // lepas manual
```

- Keunggulan dibanding `watch()` biasa: **subscription hanya terpicu sekali setelah $patch fungsi** (bukan per perubahan kecil di dalamnya).
- `flush` menerima opsi `watch()` yang sama; **flush tidak memengaruhi pemanggilan $patch()** (catatan halaman API). `flush: 'sync'` berguna untuk persist/audit yang harus sinkron.
- Default: subscription **terikat komponen** tempat ia dibuat (dalam `setup()`) dan otomatis dilepas saat unmount; `{ detached: true }` membuatnya bertahan setelah unmount.
- Alternatif satu watch untuk seluruh app: `watch(pinia.state, cb, { deep: true })`.
- Plugin persist (F.6) pada dasarnya memakai mekanisme ini.

Catatan: `$onAction` dan `$dispose` dijelaskan bersama actions di bagian E.3–E.4, bukan di sini.

## D. Pillar 2: Getters

### D.1 Bentuk dasar: arrow function + `state`

```js
export const useCounterStore = defineStore('counter', {
  state: () => ({ count: 0 }),
  getters: {
    // getter menerima `state` sebagai argumen pertama → dorongan memakai arrow
    doubleCount: (state) => state.count * 2,
  },
})
```

```vue
<script setup>
import { useCounterStore } from './counterStore'
const store = useCounterStore()
</script>
<template>
  <p>Double count is {{ store.doubleCount }}</p>
</template>
```

Getter **persis** `computed` untuk state store: di-cache, reaktif, dan di-unwrap (tanpa `.value`) saat diakses lewat store.

### D.2 Akses getter lain via `this` — dan kenapa tipe wajib

```ts
export const useCounterStore = defineStore('counter', {
  state: () => ({ count: 0 }),
  getters: {
    doubleCount(state) {
      return state.count * 2
      // return type di-infer otomatis (tidak pakai `this`)
    },
    doublePlusOne(): number {          // WAJIB tulis return type (keterbatasan TS)
      return this.doubleCount + 1      // akses getter lain + autocompletion store penuh
    },
  },
})
```

Aturan: memakai `this` → **harus fungsi biasa, bukan arrow** (arrow mengunci `this` ke scope luar) **dan** (di TS) harus menyebut return type. Keterbatasan TypeScript ini **tidak berlaku** pada getter arrow atau getter yang tidak memakai `this`. Di JavaScript murni, dokumentasikan tipe dengan JSDoc `@returns {number}`.

### D.3 Getter berparameter (mengembalikan fungsi)

Getter adalah computed di balik layar → **tidak menerima parameter**. Idiom resminya: kembalikan fungsi.

```js
export const useStore = defineStore('main', {
  getters: {
    getUserById: (state) => {
      return (userId) => state.users.find((user) => user.id === userId)
    },
  },
})
```

```vue
<script setup>
import { storeToRefs } from 'pinia'
import { useUserListStore } from './store'

const userList = useUserListStore()
const { getUserById } = storeToRefs(userList)
// di <script setup>: getUserById.value(2)
</script>
<template>
  <p>User 2: {{ getUserById(2) }}</p>   <!-- template: auto-unwrap, langsung dipanggil -->
</template>
```

> **Penting**: begitu getter mengembalikan fungsi, **getter tidak lagi di-cache** — ia fungsi biasa yang dipanggil tiap render. Bila mahal, simpan hasil di dalam getter itu sendiri:

```js
getters: {
  getActiveUserById(state) {
    const activeUsers = state.users.filter((user) => user.active)   // dihitung saat getter diakses
    return (userId) => activeUsers.find((user) => user.id === userId)
  },
}
```

### D.4 Getter dari store lain

```js
import { useOtherStore } from './other-store'

export const useStore = defineStore('main', {
  state: () => ({ localData: [] }),
  getters: {
    otherGetter(state) {
      const otherStore = useOtherStore()     // panggil di dalam getter — boleh
      return state.localData.concat(otherStore.data)
    },
  },
})
```

Pemakaian `useOtherStore()` di dalam getter/action **hanya aman di dalam konteks aktif** (component setup / dalam store yang sedang berjalan) — untuk konteks luar komponen lihat catatan F.4. Untuk *server state* lain (GraphQL, REST cache), jangan campur dengan getter store — gunakan [graphql-with-vue](/concepts/learning/graphql-with-vue) / [vue-query](/concepts/learning/vue-query) sebagai lapisan terpisah.

## E. Pillar 3: Actions

### E.1 Bentuk dasar: sync, `this`, dan async

```js
export const useCounterStore = defineStore('counter', {
  state: () => ({ count: 0 }),
  actions: {
    // andalkan `this` → TIDAK boleh arrow function
    increment() {
      this.count++
    },
    randomizeCounter() {
      this.count = Math.round(100 * Math.random())
    },
  },
})
```

- Actions setara **methods** komponen dan tempat yang tepat untuk **business logic**.
- Dapat `this` ke **seluruh store** dengan typing penuh (autocompletion), dan **unlike getters, actions boleh asynchronous** — `await` API call atau action lain di dalamnya:

```js
export const useUsers = defineStore('users', {
  state: () => ({ userData: null }),
  actions: {
    async registerUser(login, password) {
      try {
        this.userData = await api.post({ login, password })
        return null
      } catch (error) {
        return error            // biarkan komponen form yang menampilkan error
      }
    },
  },
})
```

- Pemanggilan seperti fungsi biasa: `store.randomizeCounter()` — di script maupun template (`@click="store.randomizeCounter()"`). Argumen bebas, return value apa pun, semuanya di-infer otomatis.

### E.2 Action memanggil store/action lain

```js
import { useAuthStore } from './auth-store'

export const useSettingsStore = defineStore('settings', {
  state: () => ({ preferences: null }),
  actions: {
    async fetchUserPreferences() {
      const auth = useAuthStore()          // store lain dipakai langsung di dalam action
      if (auth.isAuthenticated) {
        this.preferences = await fetchPreferences()
      } else {
        throw new Error('User must be authenticated')
      }
    },
    async loadAll() {
      await this.fetchUserPreferences()    // action → action lain: this. (fungsi biasa, bukan arrow)
    },
  },
})
```

### E.3 `$onAction` — observe sebelum/sesudah/gagal

```js
const unsubscribe = someStore.$onAction(({ name, store, args, after, onError }) => {
  const startTime = Date.now()
  console.log(`Start "${name}" with params [${args.join(', ')}].`)

  after((result) => {          // menunggu promise action selesai bila async
    console.log(`Finished "${name}" in ${Date.now() - startTime}ms. Result: ${result}.`)
  })

  onError((error) => {         // action throw / promise reject
    console.warn(`Failed "${name}": ${error}`)
  })
})

unsubscribe()                  // lepas listener
```

- Callback berjalan **sebelum** action dieksekusi; `after` menunggu nilai kembalian (termasuk promise yang resolve), `onError` terpicu saat throw/reject — berguna untuk logging runtime error dan analytics (semangatnya sama dengan interceptor HTTP di [axios-interceptors](/concepts/learning/axios-interceptors) dan tracking error di [error-handling](/concepts/learning/error-handling)).
- Sama seperti `$subscribe`: otomatis dilepas saat komponen unmount; `someStore.$onAction(callback, true)` (**argumen kedua boolean** = detached) agar tetap hidup setelah unmount. Berguna juga **di dalam plugin** (F.1).

### E.4 `$dispose()` dan `disposePinia()`

```js
const store = useCartStore()
store.$dispose()
```

Perilaku (halaman API `_StoreWithState`):

- **Menghentikan effect scope** store (watcher/computed internal berhenti), **mengosongkan** subscription state dan action subscription, dan **menghapus store dari registry** (`pinia._s`) — DevTools berhenti menampilkan store yang di-dispose.
- **Tidak menghapus state**: bila perlu, hapus manual dengan `delete pinia.state.value[store.$id]`; tanpa itu, `useStore()` berikutnya **memakai ulang state lama**.
- Plugin bisa meng-*override* `$reset`/`$dispose` untuk membersihkan efek tambahan.
- Untuk **seluruh instance** (utamanya di test): `disposePinia(pinia)` menghentikan effectScope dan menghapus state, plugin, serta store; setelah dispose, instance tidak bisa dipakai lagi.

## F. Ekosistem: Plugins, HMR, DevTools, SSR, Persistence

### F.1 Plugins (`pinia.use`)

```js
import { createPinia } from 'pinia'

function SecretPiniaPlugin() {
  return { secret: 'the cake is a lie' }     // properti baru untuk SEMUA store
}

const pinia = createPinia()
pinia.use(SecretPiniaPlugin)                 // daftarkan plugin ke instance
// store.secret → 'the cake is a lie'
```

Konteks plugin:

```js
export function myPiniaPlugin({ pinia, app, store, options }) { /* ... */ }
pinia.use(myPiniaPlugin)
```

Yang bisa dilakukan plugin: menambah properti/method baru, **opsi baru saat mendefinisikan store**, membungkus method, **mengintercept actions + hasilnya**, side effect (sinkron ke Local Storage), dan hanya menerapkan ke store tertentu.

Aturan urutan **krusial**: *"Plugins are only applied to stores created after the plugins themselves, and after pinia is passed to the app, otherwise they won't be applied"* — `pinia.use()` yang dipanggil terlalu lambat (atau store yang dibuat sebelum pinia terpasang) menyebabkan plugin **diam-diam tidak diterapkan**.

Contoh custom option + plugin (debounce action):

```js
// defineStore: opsi dibaca plugin nanti (setup style: argumen ketiga)
defineStore('search', {
  actions: { searchContacts() { /* ... */ } },
  debounce: { searchContacts: 300 },
})

// plugin: membungkus action dengan debounce
pinia.use(({ options, store }) => {
  if (options.debounce) {
    return Object.keys(options.debounce).reduce((acc, action) => {
      acc[action] = debounce(store[action], options.debounce[action])
      return acc
    }, {})
  }
})
```

Aturan menambah **state baru di plugin** (untuk hydration/devtools): tulis di **dua tempat** — `store.myState` (agar bisa diakses) dan `store.$state.myState` (agar ikut serialisasi SSR dan terlihat di DevTools) — biasanya dengan `ref()` lalu dihubungkan memakai `toRef(store.$state, 'myState')`. Perubahan state di dalam plugin terjadi **sebelum store aktif** sehingga **tidak memicu subscription**. Objek eksternal (router, class) dibungkus `markRaw()` agar tidak di-deep-reactify.

Typing plugin: `PiniaPluginContext` untuk parameter; `declare module 'pinia'` untuk memperluas `PiniaCustomProperties` (properti store), `PiniaCustomStateProperties` (state), dan `DefineStoreOptionsBase` (custom options; generic wajib bernama persis `S`, `G`, `A`, `SS`).

Di **Nuxt**, plugin Pinia dibuat lewat Nuxt plugin agar punya akses Nuxt instance:

```ts
// plugins/myPiniaPlugin.ts
export default defineNuxtPlugin(({ $pinia }) => {
  $pinia.use(({ store }) => {
    store.$subscribe((mutation) => console.log(`[${mutation.storeId}]: ${mutation.type}`))
    return { creationTime: new Date() }
  })
})
```

### F.2 HMR (Hot Module Replacement)

Pinia mendukung HMR: mengubah store **tanpa reload halaman**, state lama dipertahankan (termasuk menambah/menghapus state, actions, getters). Vite adalah bundler yang didukung resmi; bundler lain yang mengikuti spesifikasi `import.meta.hot` (webpack memakai `import.meta.webpackHot`) seharusnya bisa.

```js
// stores/auth.js — taruh SETELAH deklarasi store, dengan definisi yang tepat
import { defineStore, acceptHMRUpdate } from 'pinia'

export const useAuth = defineStore('auth', { /* options */ })

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuth, import.meta.hot))
}
```

Tanpa snippet ini, store tidak ikut HMR (dan update tidak diterima dengan benar).

### F.3 DevTools

- Timeline untuk melacak aksi/mutasi; **store muncul di komponen yang memakainya**; time travel debugging.
- `$patch` mengelompokkan banyak perubahan jadi satu entri; mutasi langsung dan patch sama-sama tercatat.
- Properti hasil plugin otomatis ter-*track* bila **di-return** oleh plugin (bila ditulis langsung ke `store`, tambahkan ke `store._customProperties` di mode development agar tampil).
- Store yang di-`$dispose()` berhenti ditampilkan; store baru memunculkan notifikasi "store installed".

### F.4 SSR: per-request pinia, hydration, double-boot

**Aturan dasar**: selama `useStore()` dipanggil di **top-level setup()/<script setup>, getter, atau action**, semuanya jalan otomatis benar — Pinia tahu aplikasi mana yang sedang berjalan.

Di luar `setup()`, teruskan instance pinia:

```js
const pinia = createPinia()
const app = createApp(App)
app.use(pinia)

router.beforeEach((to) => {
  const main = useMainStore(pinia)     // BENAR: store milik request/applikasi berjalan ini
  if (to.meta.requiresAuth && !main.isLoggedIn) return '/login'
})
```

Pinia menambahkan dirinya sebagai `$pinia` pada app sehingga bisa dipakai di `serverPrefetch()`; `onServerPrefetch()` **tidak perlu** perlakuan khusus:

```vue
<script setup>
const store = useStore()
onServerPrefetch(async () => {
  await store.fetchData()              // BENAR: aman
})
</script>
```

**State hydration** (Vue + Vite, non-Nuxt): root state harus disertakan di HTML dan di-escape (rekomendasi resmi: **devalue**, yang juga dipakai Nuxt — mencegah XSS via state yang bisa diubah user). Di client, **hydrate sebelum memanggil useStore() apa pun**:

```ts
const pinia = createPinia()
const app = createApp(App)
app.use(pinia)

if (isClient) {
  pinia.state.value = JSON.parse(window.__pinia)   // hydrate dulu, baru useStore()
}
```

**Double-boot / dua instance** — jebakan yang harus dihindari:

1. **Membuat pinia kedua saat instance pertama sudah ada.** Di Nuxt, `@pinia/nuxt` sudah menyediakan instance; menulis Nuxt plugin yang melakukan `app.use(createPinia())` sendiri menghasilkan **dua instance** — state yang ditulis di satu instance tidak terlihat di instance lain, hydration pecah. Prinsip docs: di SSR kamu harus meneruskan pinia instance ke `useStore()` tepat untuk **mencegah pinia berbagi state global antar instance aplikasi yang berbeda** — dua instance buatan sendiri justru membuat store "salah instance".
2. **Plugin terpasang tapi tidak aktif untuk store.** Mengikat plugin (`pinia.use`, termasuk plugin persist) **setelah** store dibuat, atau store dibuat sebelum `pinia` diserahkan ke app → plugin tidak diterapkan sama sekali (aturan di F.1), sering tidak terlihat sampai state tidak ter-persist/hilang saat reload.
3. **Varian Nuxt**: mengakses store terlalu awal (di luar Nuxt instance) saat plugin persist cookies memakai `useCookie` memunculkan error dokumented: *"[nuxt] A composable that requires access to the Nuxt instance was called outside of a plugin, Nuxt hook, Nuxt middleware, or Vue setup function"* — workaround resmi: akses store hanya setelah Nuxt instance tersedia, atau pakai `useCookie` langsung.

Untuk menguji tanpa efek samping, `disposePinia()` / `$dispose()` menyediakan cara merontokkan instance/store (bagian E.4). Instalasi/registrasi plugin aplikasi di Vue sendiri dibahas di [global-properties](/concepts/learning/global-properties).

### F.5 Integritas Nuxt: `@pinia/nuxt` + `callOnce`

Pengulangan fetch data ke store dihindari dengan `callOnce`:

```vue
<script setup>
const store = useStore()
await callOnce('user', () => store.fetchUser())                    // sekali saja
// atau hanya saat navigasi (mirip useFetch/useAsyncData):
await callOnce('user', () => store.fetchUser(), { mode: 'navigation' })
</script>
```

Catatan dokumentasi Nuxt/Pinia:

- Instalasi bisa lewat `npx nuxi@latest module add pinia`; pastikan `pinia` benar-benar terpasang (bila tidak, `npm i pinia` manual).
- Auto-import: `defineStore`, `storeToRefs`, `acceptHMRUpdate`, `usePinia`, plus store di folder `stores`/`app/stores` (konfigurasi `pinia.storesDirs`).
- Di luar `setup()`/konteks injection-aware (navigation guard, middleware, store lain) tetap butuh `useStore(pinia)` — namun docs menjanjikan *"most of the time you don't need to go through this hassle"*.
- Inisialisasi state global awal (mis. konfigurasi CMS) memakai `useState` + `callOnce` di `app.vue`, atau action store dalam `callOnce` — pola pengganti `nuxtServerInit` Nuxt 2. Rincian plugins Nuxt: [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) (topik #58–#62).

### F.6 Persistence: `pinia-plugin-persistedstate`

Plugin persist resmi-ekosistem (bukan bagian inti Pinia), versi terbaru **v4.5.0**, <2kB minzipped, API serupa `vuex-persistedstate`.

**Vue murni:**

```sh
npm i pinia-plugin-persistedstate
```

```ts
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)     // sebelum app.use(pinia) / sebelum store dibuat
```

**Nuxt (modul, SSR-friendly):**

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt', 'pinia-plugin-persistedstate/nuxt'],
  piniaPluginPersistedstate: {          // opsi global
    storage: 'cookies',                 // 'cookies' | 'localStorage' | 'sessionStorage'
    cookieOptions: { sameSite: 'lax' },
    key: 'prefix_%id_postfix',          // token %id diganti id store
    debug: true,
  },
})
```

**Mengaktifkan persist per store** (kedua gaya):

```ts
// setup syntax (argumen ketiga)
export const useStore = defineStore('main', () => {
  const someState = ref('hello pinia')
  return { someState }
}, { persist: true })

// option syntax
export const useStore = defineStore('main', {
  state: () => ({ someState: 'hello pinia' }),
  persist: true,
})
```

**Konfigurasi persist: { … }** (defaults non-Nuxt: storage `localStorage`, key `store.$id`, serializer `JSON.stringify`/`destr`, **seluruh state** ikut tersimpan):

<table>
<thead>
  <tr>
    <th>
      Opsi
    </th>
    
    <th>
      Tipe
    </th>
    
    <th>
      Default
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
        key
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      <code>
        store.$id
      </code>
    </td>
    
    <td>
      kunci di storage
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        storage
      </code>
    </td>
    
    <td>
      <code>
        StorageLike
      </code>
    </td>
    
    <td>
      <code>
        localStorage
      </code>
    </td>
    
    <td>
      wajib <strong>
        sinkron
      </strong>
      
       (<code>
        getItem
      </code>
      
      /<code>
        setItem
      </code>
      
      ); Nuxt module: <code>
        piniaPluginPersistedstate.cookies()
      </code>
      
       / <code>
        .localStorage()
      </code>
      
       / <code>
        .sessionStorage()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        serializer
      </code>
    </td>
    
    <td>
      <code>
        { serialize, deserialize }
      </code>
    </td>
    
    <td>
      <code>
        JSON.stringify
      </code>
      
      /<code>
        destr
      </code>
    </td>
    
    <td>
      format simpan (mis. <code>
        zipson
      </code>
      
       untuk kompresi)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pick
      </code>
    </td>
    
    <td>
      <code>
        string[]
      </code>
      
       (dot-notation)
    </td>
    
    <td>
      <code>
        undefined
      </code>
      
       = semua
    </td>
    
    <td>
      <strong>
        hanya
      </strong>
      
       path ini yang disimpan (<code>
        []
      </code>
      
       = nihil)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        omit
      </code>
    </td>
    
    <td>
      <code>
        string[]
      </code>
    </td>
    
    <td>
      <code>
        []
      </code>
      
      /<code>
        undefined
      </code>
      
       = tak ada
    </td>
    
    <td>
      path yang <strong>
        tidak
      </strong>
      
       disimpan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        beforeHydrate
      </code>
      
       / <code>
        afterHydrate
      </code>
    </td>
    
    <td>
      <code>
        (ctx: PiniaPluginContext) => void
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      hook sebelum/sesudah rehydrate
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        debug
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      log error persist/hydrate (juga di production)
    </td>
  </tr>
</tbody>
</table>

```ts
export const useStore = defineStore('store', {
  state: () => ({ save: { me: 'saved', notMe: 'not-saved' }, saveMeToo: 'saved' }),
  persist: {
    pick: ['save.me', 'saveMeToo'],     // hanya dua ini yang masuk storage
    storage: sessionStorage,
    afterHydrate: (ctx) => console.log(`just hydrated '${ctx.store.$id}'`),
  },
})
```

**Nama opsi versi lama** (v3 ke bawah): `partialize` (pemilih field) dan `paths` (daftar path) sudah **diganti** di v4 menjadi `pick`/`omit` — kode lama yang masih memakai `partialize: s => ({ ... })` perlu diterjemahkan ke `pick`/`omit` (atau `omit` untuk pengecualian).

Batasan penting Nuxt (dokumentasi resmi):

- **Cookies default di Nuxt** (SSR-friendly) tapi ukuran cookie dibatasi **4098 bytes** — jangan persist store besar; untuk data besar pilih storage lain atau `persist: false`.
- `localStorage`/`sessionStorage` = **client only**.
- **Ordering rehydrate vs plugin auth**: akses store di middleware kapan pun *boleh*, tetapi persist/hydrate dari cookies bisa gagal bila store diakses sebelum Nuxt instance tersedia (error composable di luar plugin, F.4.3). Baca token hasil rehydrate **setelah** hydration (hook `afterHydrate`), jangan mengambil keputusan auth berbasis store sebelumnya.
- Di Cloudflare Workers: hindara `expires: new Date(...)`, pakai `maxAge` (keterbatasan `Date` di worker context).

## G. Kapan TIDAK butuh Pinia

Docs Pinia menegaskan: aplikasi tidak selalu butuh global state, dan seringkali store **dipakai berlebihan**. Hindari store bila:

1. **State hanya hidup di satu komponen** (visibilitas modal, input form) → `ref()` lokal saja.
2. **Hanya butuh turunan nilai** → `computed` lokal.
3. **State-nya "server state"** (data dari API, cache, refetch, invalidasi) → itu domain **vue-query** (TanStack Query, #48) atau `useAsyncData`/`useFetch` Nuxt — lihat [data-fetching-patterns](/concepts/learning/data-fetching-patterns). Menaruh hasil fetch ke Pinia berarti membangang ulang caching layer yang sudah ada.
4. **Logika reusable tanpa state** → composable murni (contoh: formatter, debounce) — dokumen Pinia: *"some of their logic should just be composables"*.
5. **State form** → biarkan mengikuti pola form (validasi, meta dirty/touched): [forms-validation](/concepts/learning/forms-validation).
6. **GraphQL/REST normalization** → lapisan client GraphQL ([graphql-with-vue](/concepts/learning/graphql-with-vue)) tidak dicampur ke store UI.

Sesuai docs *Getting Started*: hindari menyimpan di store "local data that could be hosted in a component". Keputusan AskVue: Pinia **hanya** untuk state klien lintas-rute (`chat`, `user`, `settings` + preferensi persist); data dari API tetap di lapisan fetch/cache masing-masing.

## Perbandingan

### Lima pendekatan dalam satu tabel

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      provide/inject
    </th>
    
    <th>
      Composable module-scope
    </th>
    
    <th>
      <code>
        useState
      </code>
      
       (Nuxt)
    </th>
    
    <th>
      Vuex ≤4
    </th>
    
    <th>
      <strong>
        Pinia
      </strong>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Roadmap
    </td>
    
    <td>
      #54 (konsep)
    </td>
    
    <td>
      #54 (konsep)
    </td>
    
    <td>
      #54 (konsep Nuxt)
    </td>
    
    <td>
      #54 (legacy)
    </td>
    
    <td>
      <strong>
        #55 implement
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Scope
    </td>
    
    <td>
      subtree (app-level = global)
    </td>
    
    <td>
      global singleton
    </td>
    
    <td>
      global per key unik
    </td>
    
    <td>
      1 store + modules
    </td>
    
    <td>
      <strong>
        banyak store, flat
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Bentuk API
    </td>
    
    <td>
      <code>
        provide(k, v)
      </code>
      
       / <code>
        inject(k)
      </code>
    </td>
    
    <td>
      <code>
        export const x = ref()
      </code>
      
       + fungsi
    </td>
    
    <td>
      <code>
        useState('x', () => …)
      </code>
    </td>
    
    <td>
      state/getters/mutations/actions
    </td>
    
    <td>
      state/getters/actions
    </td>
  </tr>
  
  <tr>
    <td>
      SSR-safe
    </td>
    
    <td>
      ya (per app instance)
    </td>
    
    <td>
      <strong>
        tidak
      </strong>
      
       (singleton lintas request)
    </td>
    
    <td>
      <strong>
        ya
      </strong>
      
       (di-serialize, hydration)
    </td>
    
    <td>
      ya (bila diatur manual)
    </td>
    
    <td>
      <strong>
        ya
      </strong>
      
       (instance per request)
    </td>
  </tr>
  
  <tr>
    <td>
      Mutasi
    </td>
    
    <td>
      bebas oleh pemegang inject
    </td>
    
    <td>
      bebas siapa pun
    </td>
    
    <td>
      bebas
    </td>
    
    <td>
      hanya via <code>
        commit
      </code>
      
       mutation
    </td>
    
    <td>
      <strong>
        langsung
      </strong>
      
       / <code>
        $patch
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Business logic terpusat
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      sebagian (fungsi di module)
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      actions
    </td>
    
    <td>
      <strong>
        actions (async, <code>
          this
        </code>
        
        )
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      DevTools
    </td>
    
    <td>
      tidak khusus
    </td>
    
    <td>
      tidak khusus
    </td>
    
    <td>
      tidak khusus
    </td>
    
    <td>
      ya (butuh mutation)
    </td>
    
    <td>
      <strong>
        timeline + time travel
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      HMR store
    </td>
    
    <td>
      n/a
    </td>
    
    <td>
      HMR module biasa
    </td>
    
    <td>
      HMR composable
    </td>
    
    <td>
      khusus
    </td>
    
    <td>
      <strong>
        <code>
          acceptHMRUpdate
        </code>
        
         resmi
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Plugin / persist
    </td>
    
    <td>
      manual
    </td>
    
    <td>
      manual
    </td>
    
    <td>
      manual
    </td>
    
    <td>
      plugin Vuex (ekosistem lama)
    </td>
    
    <td>
      <strong>
        plugin aktif (persist, dll.)
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Boilerplate
    </td>
    
    <td>
      rendah
    </td>
    
    <td>
      rendah
    </td>
    
    <td>
      terendah
    </td>
    
    <td>
      <strong>
        tertinggi
      </strong>
    </td>
    
    <td>
      rendah–sedang
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      manual
    </td>
    
    <td>
      baik
    </td>
    
    <td>
      baik
    </td>
    
    <td>
      buruk (wrapper manual)
    </td>
    
    <td>
      <strong>
        inference penuh
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Test
    </td>
    
    <td>
      sedang
    </td>
    
    <td>
      mudah
    </td>
    
    <td>
      sedang
    </td>
    
    <td>
      sedang
    </td>
    
    <td>
      <code>
        @pinia/testing
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Portability
    </td>
    
    <td>
      hanya Vue
    </td>
    
    <td>
      hanya Vue
    </td>
    
    <td>
      hanya Nuxt
    </td>
    
    <td>
      Vue
    </td>
    
    <td>
      <strong>
        Vue mana pun
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Status
    </td>
    
    <td>
      selalu ada
    </td>
    
    <td>
      selalu ada
    </td>
    
    <td>
      bawaan Nuxt
    </td>
    
    <td>
      <strong>
        maintenance mode
      </strong>
    </td>
    
    <td>
      <strong>
        rekomendasi resmi
      </strong>
    </td>
  </tr>
</tbody>
</table>

### Decision guide

1. **State milik 1–2 komponen** → `ref()`/`reactive` lokal ([reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
2. **Beberapa keturunan satu subtree butuh hal yang sama** → `provide`/`inject` ([provide-inject](/concepts/learning/provide-inject)).
3. **Nuxt kecil, 1–3 state mentah, tak butuh logika terpusat** → `useState` (+ composable `const useX = () => useState('x')`).
4. **Data dari API** → `useAsyncData`/`$fetch` atau vue-query — bukan store ([data-fetching-patterns](/concepts/learning/data-fetching-patterns), [vue-query](/concepts/learning/vue-query)).
5. **Multi-store, logika bisnis, DevTools, persist, portability** → **Pinia** (AskVue: ya).
6. **Codebase lama dengan Vuex** → baca bagian A.5 + panduan migrasi resmi; migrasi boleh bertahap (Vuex dan Pinia bisa hidup berdampingan sementara).

## Pitfall / Kesalahan Umum

### 1. Destructure state/getter store langsung → reaktivitas putus

```js
const store = useCounterStore()
const { name, doubleCount } = store      // SALAH: snapshot statis, tak pernah update

const { name, doubleCount } = storeToRefs(store)   // BENAR: Ref reaktif
const { increment } = store                         // BENAR: actions boleh langsung
// detail: store = reactive wrapper; sama seperti destructure objek reactive
// di [[reactivity-fundamentals]]
```

### 2. Store dipakai di module scope (bukan dipanggil sebagai fungsi)

```js
// SALAH: store dibuat saat module di-import — bisa sebelum pinia aktif,
// dan di SSR jadi singleton lintas request
import { useUserStore } from '@/stores/user'
const userStore = useUserStore()

// BENAR: buat fungsi, panggil di dalam setup()/fungsi yang berjalan sesudah pinia aktif
export function useSafeUserStore() {
  return useUserStore()                  // dipanggil dari dalam komponen/guard, bukan top-level module
}
```

Aturan yang sama berlaku untuk `export const state = ref({})` (peringatan docs Nuxt: *state shared across requests … memory leaks*).

### 3. Memanggil `useStore()` sebelum `app.use(pinia)`

```js
// SALAH — urutan import bisa membuat ini jalan lebih dulu
const userStore = useUserStore()
const pinia = createPinia()
app.use(pinia)

// BENAR: tunda pemanggilan ke dalam fungsi yang pasti jalan sesudah pinia aktif
router.beforeEach((to) => {
  const store = useUserStore()   // navigasi berjalan setelah pinia terpasang
  if (to.meta.requiresAuth && !store.isLoggedIn) return '/login'
})
```

Di SSR, selain urutan, wajib meneruskan instance: `useUserStore(pinia)` — untuk mencegah store lintas instance aplikasi (F.4).

### 4. Satu store dipakai untuk banyak request SSR (state bocor antar user)

```js
// SALAH: singleton module scope dipakai ulang semua request di server
export const counter = ref(0)

// BENAR: instance baru per request
// - Pinia: instance pinia dibuat per request, teruskan ke useStore() di luar setup()
// - Nuxt: useState (per key, per request) atau app-level provide per request
// rujukan: Cross-Request State Pollution di docs Vue (bagian Sumber)
```

### 5. Persist **semua** state termasuk yang transient/rahasia

```ts
// SALAH: seluruh state ikut localStorage — token, flag loading, dan data basi ikut tersimpan
persist: true

// BENAR: pilih yang layak bertahan reload saja
persist: {
  pick: ['preferences.theme', 'preferences.locale'],   // v4
  omit: ['token', 'isLoading', 'error'],               // alternatif
}
```

Jangan simpan token/rahasia di state yang dipersist bila bisa dibawa lewat mekanisme auth ([axios-interceptors](/concepts/learning/axios-interceptors)); state transient (loading/error/flag UI) sebaiknya tidak ikut.

### 6. Action setup store pakai arrow, atau `this` dipakai di tempat yang salah

```js
defineStore('x', () => {
  const count = ref(0)

  // SALAH: arrow: tidak punya `this` store; di options style arrow action error/runtime aneh
  const increment = () => { this.count++ }

  // BENAR: setup style: closure biasa — tidak butuh `this`
  function increment() { count.value++ }

  // BENAR: options style: action HARUS fungsi biasa agar `this` = store
  return { count, increment }
})

// options style:
// actions: { increment() { this.count++ }, bad: () => this.count++ }  SALAH: yang kedua
```

Getter berparameter punya aturan serupa: `this.otherGetter` hanya dalam fungsi biasa + wajib anotasi return type (D.2).

### 7. `$reset()` pada setup store yang tidak mendefinisikannya

```js
// SALAH: setup store tanpa $reset buatan sendiri → error di development:
// Store "x" is built using the setup syntax and does not implement $reset().
const store = useSetupStore()
store.$reset()

// BENAR: definisikan sendiri
export const useSetupStore = defineStore('x', () => {
  const count = ref(0)
  function $reset() { count.value = 0 }
  return { count, $reset }
})
```

### 8. `$patch` object untuk mutasi koleksi / mengira patch mengganti seluruh state

```js
// SALAH: object patch tidak bisa push/splice — koleksi diubah utuh oleh patch object
store.$patch({ items: store.items.push ? undefined : [] })

// BENAR: mutasi koleksi lewat fungsi (sinkron!)
store.$patch((state) => { state.items.push({ name: 'shoes' }) })

// BENAR: $state = {...} juga hanya patch parsial, bukan penggantian total
store.$state = { count: 24 }        // internal: $patch({ count: 24 })
```

### 8b. `$dispose()` tidak menghapus state

```js
store.$dispose()                                   // store dilepas dari registry
useStore().count                                    // PERINGATAN: store baru, TAPI state lama dipakai lagi
delete pinia.state.value[store.$id]                 // bila benar-benar mau bersih
```

### 9. Rehydrate ordering: plugin auth membaca store sebelum persist selesai

```ts
// SALAH: middleware/guard membaca token store sebelum hydration cookies selesai
if (useAuthStore().token) return '/dashboard'   // bisa null padahal ada di cookie

// BENAR: andalkan hook rehydrate + akses setelah Nuxt instance tersedia
//    (persist: { afterHydrate: (ctx) => { ... } }); jangan akses store di
//    tempat yang dieksekusi sebelum plugin persist aktif
```

Batasan resmi: persist/hydrate cookies membutuhkan Nuxt instance — mengakses store terlalu awal memunculkan error *"A composable that requires access to the Nuxt instance was called outside of a plugin…"* (F.4.3, F.6).

### 10. Plugin dipasang setelah store dibuat (atau pinia belum diserahkan ke app)

```js
const pinia = createPinia()
app.use(pinia)
const store = useStore()          // store dibuat SEKARANG
pinia.use(myPlugin)               // SALAH: plugin TERLAMBAT — store di atas tidak mendapatkannya

// BENAR: pinia.use(...) SEBELUM app.use(pinia), atau minimal sebelum store pertama dibuat
```

Konsekuensi diam-diam: plugin persist tidak aktif → state hilang saat reload; plugin debounce/auth tidak terpasang → perilaku seolah kode tidak ada.

### 11. Getter berparameter dianggap ter-cache

```js
getters: {
  getUserById: (state) => (id) => state.users.find(u => u.id === id),  // SALAH: fungsi biasa, tiap akses hitung ulang
}
// BENAR: bila mahal: filter dulu di dalam getter, baru kembalikan fungsi (pola D.3)
```

Untuk state server yang butuh cache sungguhan, gunakan lapisan query ([vue-query](/concepts/learning/vue-query)) — bukan getter.

### 12. Lupa HMR snippet / `$subscribe` bocor setelah unmount

```js
// SALAH: store tidak menerima HMR tanpa snippet
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStore, import.meta.hot))   // BENAR: per store
}

// SALAH: subscription tetap jalan setelah komponen mati → update ke store lama
someStore.$subscribe(cb)                                  // default: lepas saat unmount
someStore.$subscribe(cb, { detached: true })              // BENAR: sadar-sadar dipilih, lepas manual
```

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      Aksi
    </th>
    
    <th>
      Kode
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Install Vue murni
    </td>
    
    <td>
      <code>
        npm i pinia
      </code>
      
       · <code>
        app.use(createPinia())
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Install Nuxt
    </td>
    
    <td>
      <code>
        npx nuxi@latest module add pinia
      </code>
      
       · <code>
        modules: ['@pinia/nuxt']
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Definisi store
    </td>
    
    <td>
      <code>
        defineStore('id', { state, getters, actions })
      </code>
      
       (Options)
    </td>
  </tr>
  
  <tr>
    <td>
      Setup store
    </td>
    
    <td>
      <code>
        defineStore('id', () => { const x = ref(); return { x } })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Custom options (setup)
    </td>
    
    <td>
      <code>
        defineStore('id', setup, { debounce: {...} })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pakai store
    </td>
    
    <td>
      <code>
        const store = useXStore()
      </code>
      
       — top-level <code>
        <script setup>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Destructure reaktif
    </td>
    
    <td>
      <code>
        const { state, getter } = storeToRefs(store)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Destructure action
    </td>
    
    <td>
      <code>
        const { doIt } = store
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Mutasi langsung
    </td>
    
    <td>
      <code>
        store.count++
      </code>
      
       · <code>
        <input v-model="store.count">
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Patch object / fungsi
    </td>
    
    <td>
      <code>
        store.$patch({ count: 1 })
      </code>
      
       · <code>
        store.$patch((s) => s.items.push(i))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Ganti seluruh state
    </td>
    
    <td>
      <code>
        store.$state = { … }
      </code>
      
       (internal <code>
        $patch
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Reset
    </td>
    
    <td>
      <code>
        store.$reset()
      </code>
      
       (options) · buat <code>
        $reset()
      </code>
      
       sendiri (setup)
    </td>
  </tr>
  
  <tr>
    <td>
      Getter biasa / <code>
        this
      </code>
    </td>
    
    <td>
      <code>
        double: (state) => state.count * 2
      </code>
      
       · <code>
        doublePlusOne(): number { return this.double + 1 }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Getter berparameter
    </td>
    
    <td>
      <code>
        getUserById: (s) => (id) => s.users.find(u => u.id === id)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Action async
    </td>
    
    <td>
      <code>
        async login(...) { this.user = await api.post(...) }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pantau state
    </td>
    
    <td>
      <code>
        store.$subscribe((m, s) => …, { flush: 'sync', detached: true })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pantau action
    </td>
    
    <td>
      <code>
        store.$onAction(({ name, args, after, onError }) => …, true)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dispose store
    </td>
    
    <td>
      <code>
        store.$dispose()
      </code>
      
       · <code>
        delete pinia.state.value[store.$id]
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Plugin
    </td>
    
    <td>
      <code>
        pinia.use(({ pinia, app, store, options }) => ({ … }))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt plugin
    </td>
    
    <td>
      <code>
        defineNuxtPlugin(({ $pinia }) => $pinia.use(fn))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      HMR
    </td>
    
    <td>
      <code>
        if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useStore, import.meta.hot))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Store di luar setup
    </td>
    
    <td>
      <code>
        useStore(pinia)
      </code>
      
       · <code>
        this.$pinia
      </code>
      
       (serverPrefetch)
    </td>
  </tr>
  
  <tr>
    <td>
      Hydration manual
    </td>
    
    <td>
      <code>
        pinia.state.value = JSON.parse(window.__pinia)
      </code>
      
       (setelah <code>
        app.use(pinia)
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Persist Vue
    </td>
    
    <td>
      <code>
        pinia.use(piniaPluginPersistedstate)
      </code>
      
       + <code>
        persist: true
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Persist Nuxt
    </td>
    
    <td>
      <code>
        modules: ['pinia-plugin-persistedstate/nuxt']
      </code>
      
       + <code>
        persist: true
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Persist pilihan
    </td>
    
    <td>
      <code>
        persist: { key, storage, pick: ['a.b'], omit: ['x'], afterHydrate }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Opsi global Nuxt persist
    </td>
    
    <td>
      <code>
        piniaPluginPersistedstate: { storage: 'cookies', key: 'prefix_%id' }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Auto-fetch sekali
    </td>
    
    <td>
      <code>
        await callOnce('user', () => store.fetchUser())
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Options API helpers
    </td>
    
    <td>
      <code>
        mapStores
      </code>
      
       · <code>
        mapState
      </code>
      
       · <code>
        mapWritableState
      </code>
      
       · <code>
        mapActions
      </code>
      
       · <code>
        mapGetters
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Reset state Nuxt
    </td>
    
    <td>
      <code>
        clearNuxtState('key')
      </code>
      
       (untuk <code>
        useState
      </code>
      
      )
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Pilih level state yang paling sempit** — local `ref` dulu; provide/inject untuk subtree; store hanya untuk state lintas-rute yang benar-benar global (bagian A.2, G).
2. **Satu store per domain, satu file per store** (`stores/chat.js`, `stores/user.js`, `stores/settings.js`) — memungkinkan code split bundler dan inferensi TypeScript (konvensi AskVue: `chat`, `user`, `settings`).
3. **state selalu fungsi** yang mengembalikan objek baru; deklarasikan semua key walau awalnya `undefined`; bantu tip untuk list kosong/`null` dengan `as`/annotasi return (C.1).
4. **Delegasikan mutasi bermakna ke actions**, bukan menulis `store.x = …` dari mana pun — state tetap bisa dimutasi langsung, tapi logika bisnis tetap terpusat dan teruji.
5. **$patch untuk perubahan majemuk** — satu entri DevTools, satu subscription `$subscribe`; koleksi selalu lewat patch fungsi **sinkron** (C.3).
6. **storeToRefs untuk state/getter; destructure langsung hanya untuk actions** (B.6, pitfall 1).
7. **useStore() top-level setup()**; di luar itu (guard, middleware, server prefetch, store lain) teruskan `pinia` instance — wajib di SSR (F.4).
8. **Di Nuxt, install via nuxi module add pinia** dan manfaatkan auto-import (`defineStore`, `storeToRefs`, `acceptHMRUpdate`, folder `stores`) + `callOnce` untuk hindari refetch (F.5).
9. **Persist selektif**: `pick`/`omit` (v4), jangan seluruh state; pilih storage sesuai kebutuhan SSR (cookies vs `localStorage` client-only); ingat limit cookie ~4098 bytes (F.6).
10. **Atur urutan plugin**: `pinia.use()` sebelum store dibuat; hydrate state sebelum `useStore()` pertama; baca hasil rehydrate di `afterHydrate` (pitfall 9, 10).
11. **Tambah HMR snippet** di tiap file store agar pengembangan tanpa reload dan state bertahan (F.2).
12. **$subscribe/$onAction yang dibuat di komponen dilepas otomatis saat unmount** — pakai `detached: true` hanya bila memang harus bertahan, dan simpan fungsi unsubscribe (E.3, pitfall 12).
13. **Jangan menaruh server state di store** — fetch/cache/invalidate tetap urusan `useAsyncData`/vue-query ([vue-query](/concepts/learning/vue-query), [data-fetching-patterns](/concepts/learning/data-fetching-patterns)); store hanya menaruh hasil yang memang ingin eksplisit di-share lintas komponen.
14. **SSR deterministik**: jangan menaruh nilai non-serializable (class/function/symbol) di `useState`, dan jangan menyentuh `document`/`localStorage` saat setup store — bungkus di `onMounted` ([lifecycle-hooks](/concepts/learning/lifecycle-hooks), [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
15. **Ketahui legacy** (Vuex) untuk membaca/migrasi codebase lama — module → store, id menggantikan namespace, mutations → actions (A.5).

## Sumber

Di-fetch sebelum menulis halaman ini:

- [https://pinia.vuejs.org/](https://pinia.vuejs.org/) — fitur (intuitive, type safe, DevTools, extensible, modular, ~1.5kb), navigasi docs v3.x
- [https://pinia.vuejs.org/introduction.html](https://pinia.vuejs.org/introduction.html) — kenapa Pinia (bukan `export const reactive`), daftar keuntungan (testing, plugins, TS, SSR, DevTools, HMR), contoh realistis, map helpers, **Comparison with Vuex 3.x/4.x** (tanpa mutations, tanpa magic string, dynamic by default, flat structure, circular deps diizinkan)
- [https://pinia.vuejs.org/getting-started.html](https://pinia.vuejs.org/getting-started.html) — instalasi `npm i pinia`, `createPinia` + `app.use`, definisi store, *When should I (not) use a Store*
- [https://pinia.vuejs.org/core-concepts/](https://pinia.vuejs.org/core-concepts/) — `defineStore(id, …)`, **Option Stores vs Setup Stores**, kapan memilih, aturan "wajib return semua state" (tanpa private state), `inject()` di setup store, **Using the store** (reactive wrapper, dilarang destructure), **storeToRefs()**
- [https://pinia.vuejs.org/core-concepts/state.html](https://pinia.vuejs.org/core-concepts/state.html) — `state: () => ({})`, deklarasikan semua key, TypeScript (`as UserInfo[]`, annotasi return), akses langsung + `v-model`, larangan property baru, `$reset()`, `mapState`/`mapWritableState`, `$patch` object vs fungsi, `$state`, `pinia.state.value`, `$subscribe` (mutation.type/storeId/payload, `flush`, `detached`, watch `pinia.state`)
- [https://pinia.vuejs.org/core-concepts/getters.html](https://pinia.vuejs.org/core-concepts/getters.html) — arrow `(state) => …`, `this` + return type wajib (keterbatasan TS), akses getter lain, getter berparameter (tidak cache + pola cache manual), getter store lain, pemakaian di setup/Options API
- [https://pinia.vuejs.org/core-concepts/actions.html](https://pinia.vuejs.org/core-concepts/actions.html) — setara methods, tidak boleh arrow (andalkan `this`), async + `await`, store lain di dalam action, `mapActions`, **$onAction** (`name`/`store`/`args`/`after`/`onError`, unsubscribe, detached `true`)
- [https://pinia.vuejs.org/core-concepts/plugins.html](https://pinia.vuejs.org/core-concepts/plugins.html) — `pinia.use`, konteks `{ pinia, app, store, options }`, aturan urutan penerapan plugin, return vs set langsung + `_customProperties`, state baru di dua tempat (`store` + `$state`) + `toRef`, perubahan plugin tak memicu subscription, override `$reset`, `markRaw`, `$subscribe`/`$onAction` dalam plugin, custom options (argumen ke-3 setup), typing `PiniaCustomProperties`/`PiniaCustomStateProperties`/`DefineStoreOptionsBase`, Nuxt plugin via `$pinia`
- [https://pinia.vuejs.org/core-concepts/outside-component-usage.html](https://pinia.vuejs.org/core-concepts/outside-component-usage.html) — urutan `useStore()` vs `app.use(pinia)` (SPA), pola defer ke fungsi/guard, SSR: wajib meneruskan pinia instance
- [https://pinia.vuejs.org/ssr/](https://pinia.vuejs.org/ssr/) — `useStore()` top-level setup, `useStore(pinia)` di guard/`serverPrefetch` (`this.$pinia`), `onServerPrefetch` tanpa khusus, hydration dengan `devalue` + escape XSS, hydrate sebelum `useStore()`, `window.__pinia`
- [https://pinia.vuejs.org/ssr/nuxt.html](https://pinia.vuejs.org/ssr/nuxt.html) — `npx nuxi@latest module add pinia`, `modules: ['@pinia/nuxt']`, `callOnce` (+ `mode: 'navigation'`), `useStore(pinia)` di luar injection context, auto-imports (`usePinia`, `defineStore`, `storeToRefs`, `acceptHMRUpdate`) + auto-import folder `stores`/`app/stores`, opsi `storesDirs`
- [https://pinia.vuejs.org/cookbook/migration-vuex.html](https://pinia.vuejs.org/cookbook/migration-vuex.html) — module → store (id = namespace lama), langkah konversi state/getters/actions/mutations, `rootState`/`rootGetters` → import store lain, `$reset` pengganti reset-mutation, usage di luar komponen, dynamic modules tidak perlu, arah HMR & plugins
- [https://pinia.vuejs.org/cookbook/hot-module-replacement.html](https://pinia.vuejs.org/cookbook/hot-module-replacement.html) — dukungan HMR, Vite resmi, snippet `acceptHMRUpdate(store, import.meta.hot)` per store
- [https://pinia.vuejs.org/api/](https://pinia.vuejs.org/api/) — daftar API resmi (`defineStore`, `createPinia`, `disposePinia`, `acceptHMRUpdate`, `storeToRefs`, `getActivePinia`/`setActivePinia`, `skipHydrate`/`shouldHydrate`, map helpers)
- [https://pinia.vuejs.org/api/pinia/interfaces/StoreWithState.html](https://pinia.vuejs.org/api/pinia/interfaces/StoreWithState.html) — kontrak store: `$id`, `$state`, **$dispose()** (stop scope, kosongkan subscription, hapus dari registry, state tidak ikut terhapus), `$onAction(callback, detached?)`, `$patch` (object & fungsi sinkron), `$reset()`, `$subscribe(callback, options)` + `flush` tidak memengaruhi `$patch`
- [https://nuxt.com/docs/4.x/getting-started/state-management](https://nuxt.com/docs/4.x/getting-started/state-management) — `useState` sebagai pengganti `ref` SSR-friendly, aturan serialisasi JSON, **peringatan** `export myState = ref({})` (shared across requests/memory leaks), pola `const useX = () => useState('x')`, `callOnce`, `clearNuxtState`, contoh **Usage with Pinia** (`npx nuxt module add pinia`), Nuxt tidak opinionated (Pinia/Harlem/XState)
- [https://www.npmjs.com/package/@pinia/nuxt](https://www.npmjs.com/package/@pinia/nuxt) — instalasi manual (`npm i pinia @pinia/nuxt` + `modules`), konfigurasi `pinia.storesDirs` (default `['stores']`, Nuxt 4: `app/stores`), homepage modul menunjuk ke `/ssr/nuxt.html`
- [https://prazdevs.github.io/pinia-plugin-persistedstate/](https://prazdevs.github.io/pinia-plugin-persistedstate/) — overview plugin v4.5.0 (API ala vuex-persistedstate, custom storage/serializer, hook, <2kB, dukungan Nuxt cookies)
- [https://prazdevs.github.io/pinia-plugin-persistedstate/guide/](https://prazdevs.github.io/pinia-plugin-persistedstate/guide/) — instalasi Vue murni (`pinia.use(piniaPluginPersistedstate)`), `persist: true` untuk kedua sintaks, kompatibel `pinia>=2.0.0`
- [https://prazdevs.github.io/pinia-plugin-persistedstate/guide/config.html](https://prazdevs.github.io/pinia-plugin-persistedstate/guide/config.html) — defaults (localStorage, key `$id`, JSON/destr, seluruh state), opsi `key`/`storage`/`serializer`/**pick**/**omit**/`beforeHydrate`/`afterHydrate`/`debug`, storage wajib sinkron
- [https://prazdevs.github.io/pinia-plugin-persistedstate/frameworks/nuxt.html](https://prazdevs.github.io/pinia-plugin-persistedstate/frameworks/nuxt.html) — modul `pinia-plugin-persistedstate/nuxt`, defaults Nuxt (**cookies**), `piniaPluginPersistedstate.cookies()/localStorage()/sessionStorage()`, limit cookie 4098 bytes, opsi global `piniaPluginPersistedstate` (`cookieOptions`, `debug`, `key` dengan token `%id`, `storage`), batasan: composable di luar Nuxt instance saat persist cookies dari middleware, Cloudflare `expires` → pakai `maxAge`
- [https://vuejs.org/guide/scaling-up/state-management](https://vuejs.org/guide/scaling-up/state-management) — one-way data flow, prop drilling, pola `reactive()` module-scope + method terpusat, composable global vs local, **SSR Considerations**, daftar kebutuhan produksi yang dipenuhi Pinia; pernyataan Vuex *maintenance mode* + *"recommended to use Pinia for new applications"*
- [https://vuejs.org/guide/scaling-up/ssr](https://vuejs.org/guide/scaling-up/ssr) — *Cross-Request State Pollution* (modul diinisialisasi sekali di server, singleton bocor antar user), solusi: instance aplikasi baru per request + app-level provide; state library seperti Pinia dirancang untuk ini; hydration mismatch & `data-allow-mismatch`

**Catatan URL (koreksi setelah fetch):**

- `https://pinia.vuejs.org/api/define-store.html` **404** — halaman API Pinia tidak lagi berupa halaman per-fungsi di path itu; materi `defineStore` (Options vs Setup style, `useStore`, `storeToRefs`) diambil dari **https://pinia.vuejs.org/core-concepts/** (Defining a Store) dan daftar API dari **https://pinia.vuejs.org/api/**; kontrak `$dispose`/`$patch`/`$subscribe` dari **https://pinia.vuejs.org/api/pinia/interfaces/StoreWithState.html** (path tanpa awalan `_`, tetapi judul halamannya `\_StoreWithState`).
- `https://pinia.vuejs.org/core-concepts/hot-module-replacement.html` **tidak ada** — HMR ada di **https://pinia.vuejs.org/cookbook/hot-module-replacement.html** (diverifikasi dari sidebar docs).
- `https://pinia.vuejs.org/cookbook/migration-vuex.html` **hidup** (sesuai dugaan; judul: *Migrating from Vuex ≤4*).
- SSR Nuxt: dua halaman relevan, keduanya di-fetch — **https://pinia.vuejs.org/ssr/** (Vue + Vite, hydration manual) dan **https://pinia.vuejs.org/ssr/nuxt.html** (Nuxt, `@pinia/nuxt`).
- `https://prazdevs.github.io/pinia-plugin-persistedstate/` **hidup tetapi pindah ke subpath**: dokumentasi detail ada di **/pinia-plugin-persistedstate/guide/**, **/guide/config.html**, dan **/frameworks/nuxt.html** (semua di-fetch).
- Opsi persist yang disebut sebagai `partialize`/`paths` adalah **nama versi v3 ke bawah**; dokumentasi v4.5.0 yang di-fetch memakai **pick/omit** (tidak ada `paths` lagi).
- Tidak diverifikasi langsung (pengetahuan umum platform/praktik): perilaku merge `mergeReactiveObjects` untuk array di `$patch` object diringkas dari keterangan docs ("collection modification requires a new collection"), bukan dari membaca kode sumber; versi `@pinia/nuxt` 1.0.3 dan `pinia-plugin-persistedstate` 4.5.0 terbaca dari halaman npm/docs saat fetch.

## Related

- [composition-api](/concepts/learning/composition-api) — fondasi `ref`/`computed`/fungsi yang menjadi isi setup store; catatan composable & SSR
- [options-api-vs-composition](/concepts/learning/options-api-vs-composition) — mental model `state`/`getters`/`actions` = `data`/`computed`/`methods`; analogi Options vs Setup style store
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — destructure memutus reaktivitas, `ref`/`reactive`/`computed`, pola `useState` Nuxt & bahaya module-scope `ref`
- [provide-inject](/concepts/learning/provide-inject) — pendekatan shared state berbasis subtree; pembanding langsung di bagian A/Perbandingan
- [props](/concepts/learning/props) — props drilling yang ingin dihindari state global
- [component-events](/concepts/learning/component-events) — sinkronisasi salinan state antar komponen yang berisiko rapuh
- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — membedakan server state (fetch/cache) vs client state (store)
- [vue-query](/concepts/learning/vue-query) — lapisan server state/cache; alasan utama *tidak* menaruh hasil API di Pinia
- [graphql-with-vue](/concepts/learning/graphql-with-vue) — lapisan data GraphQL yang tetap terpisah dari store UI
- [forms-validation](/concepts/learning/forms-validation) — state form (values/meta/touched) tetap di domain form, bukan store global
- [global-properties](/concepts/learning/global-properties) — pola pemasangan plugin aplikasi (`app.use`) yang sama dengan `app.use(createPinia())`
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — akses `document`/`localStorage` hanya di `onMounted` (client-only) saat store/init hydration
- [error-handling](/concepts/learning/error-handling) — menangkap error action; `onError` pada `$onAction` untuk tracking runtime error
- [axios-interceptors](/concepts/learning/axios-interceptors) — tempat memasang header/token hasil auth store pada request HTTP
- [single-file-components](/concepts/learning/single-file-components) — `<script setup>` tempat `useStore()` dipanggil top-level
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #54–#55 (implement) dari 82 topik, seksi 13f. State Management; rencana store `chat`/`user`/`settings`
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — jalur belajar dasar Vue yang mendahului seksi State & Routing
