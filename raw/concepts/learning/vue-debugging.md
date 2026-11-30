# Debugging Vue & Nuxt

> **Urutan baca**: #72 debugging, #73 error--warn-handler dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 5. Rendering (#72) & 6. App Configurations (#73) (Tahap 4).
> Sebelumnya: #70–71 performa → [vue-performance](/concepts/learning/vue-performance) · Berikutnya: #74 vitest → [vue-testing](/concepts/learning/vue-testing) · #73 didalami di [error-handling](/concepts/learning/error-handling) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa debug Vue tidak seperti console.log biasa?**
Karena komponen Vue adalah struktur pohon yang state-nya tersembunyi di balik
reaktivitas — `console.log` hanya menangkap satu titik waktu, bukan alur
perubahan. Vue DevTools memperlihatkan pohon komponen hidup, state per
komponen, dan jejak perubahan; errorHandler global menangkap kegagalan yang
dibiarkan mengambang. Kombinasi keduanya mengubah debugging dari menebak jadi
menelusuri.

Halaman ini menutup dua topik pertama bagian **G. Performance & Quality**: **debugging** (#72 — alur sistematis, Vue DevTools, breakpoint, logging, debugging per jenis masalah) dan **error/warn handler** (#73 — ringkasan `app.config.errorHandler`/`warnHandler` sebagai *alat debugging*, dengan detail API ada di [error-handling](/concepts/learning/error-handling)). Konteks: **Nuxt 4** (proyek AskVue di `/Users/apple/Documents/work/my_project/askvue`) yang berjalan di Node (SSR) sekaligus browser (CSR) — dua runtime yang harus dibedakan saat debugging.

Catatan sumber: chapter "debugging" di roadmap.sh/vue pernah merujuk halaman `vuejs.org/guide/scaling-up/debugging` — halaman itu kini **404** (dihapus dari docs Vue; materinya tersebar di [Tooling guide bagian Browser Devtools](https://vuejs.org/guide/scaling-up/tooling#browser-devtools) dan docs resmi [Vue DevTools](https://devtools.vuejs.org/)). URL yang masih hidup dipakai sebagai sumber halaman ini.

Struktur halaman:

<table>
<thead>
  <tr>
    <th>
      Bagian
    </th>
    
    <th>
      Topik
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
      #72 alur debugging
    </td>
    
    <td>
      reproduksi → isolasi → instrumentasi → verifikasi test
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      #72 Vue DevTools
    </td>
    
    <td>
      tabs, component tree, edit state, pins, timeline, profiler, SSR
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      #72 breakpoint
    </td>
    
    <td>
      <code>
        debugger
      </code>
      
       guard, conditional breakpoint, logpoint, hydration mismatch
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      #73 errorHandler
    </td>
    
    <td>
      sintaks, sumber error, urutan log→handler, dev vs prod, Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      #73 warnHandler
    </td>
    
    <td>
      sintaks, filter spam warning, batasan
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      #73 lanjutan
    </td>
    
    <td>
      <code>
        onErrorCaptured
      </code>
      
      , <code>
        createError
      </code>
      
      /<code>
        showError
      </code>
      
       — ringkas → <a href="/concepts/learning/error-handling">
        error-handling
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      G
    </td>
    
    <td>
      logging patterns
    </td>
    
    <td>
      logger util, group, endpoint log, PII, performance log
    </td>
  </tr>
  
  <tr>
    <td>
      H
    </td>
    
    <td>
      tabel per masalah
    </td>
    
    <td>
      reactivity, hydration, router loop, fetch gagal, CSS, test gagal
    </td>
  </tr>
  
  <tr>
    <td>
      I
    </td>
    
    <td>
      praktik AskVue
    </td>
    
    <td>
      plugin error-handler toast + log, warnHandler terfilter
    </td>
  </tr>
</tbody>
</table>

## A. Alur Debugging Sistematis (roadmap #72)

### A.1 Kenapa `console.log` terus sering gagal

Refleks pertama developer: tambah `console.log` di mana-mana, reload, baca output. Pola ini punya kegagalan struktural:

1. **Timing salah** — DOM Vue diperbarui secara *buffered* sampai "next tick" (lihat [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) bagian DOM Update Timing). `console.log` yang dieksekusi sinkron setelah mutate state mencetak nilai **lama**, bukan hasil patch. Anda butuh `await nextTick()` — dan kalau Anda lupa, Anda men-debug "bug" yang tidak ada.
2. **Noise, bukan sinyal** — komponen besar dengan 20 log berjalan berulang setiap render; log yang Anda butuhkan tenggelam. Loop render yang salah justru membanjiri console sehingga pesan penting (warning hydration, error) ter-scroll ke atas.
3. **Log mengubah perilaku** — `console.log(obj)` menahan referensi objek (mencegah GC), dan mencetak objek reactive proxy bisa memicu *lazy getter* yang Anda sendiri tidak berniat menjalankan saat debugging reaktivitas. Log yang mencetak state kompleks berulang-ulang menambah overhead yang menyamarkan masalah performa yang sedang dicari.
4. **Hanya jalan di satu runtime** — kode universal Nuxt berjalan **dua kali**: di server (Node) lalu di browser. `console.log` di komponen hanya terlihat di mana Anda membuka terminal yang tepat: log server muncul di terminal dev server, log client muncul di DevTools browser. Banyak "bug" sebenarnya adalah log yang dibaca dari runtime yang salah.
5. **Tidak mereproduksi kasus** — bug sering hanya terjadi pada state tertentu (urutan klik, data tertentu, kondisi jaringan). Menambah log di semua jalur lalu berharap reproduksi muncul lagi membuang waktu; jalur yang benar adalah **membuat reproduksi minimal yang deterministik**.
6. **Prod berbeda dari dev** — peringatan Vue (yang sering menjadi satu-satunya petunjuk awal) hanya ada di development build; kode `import.meta.dev` di-strip dari production bundle. Log yang Anda "uji" di dev tidak menjamin apa pun di prod.

`console.log` tetap berguna — tapi sebagai **instrumen dalam alur**, bukan alur itu sendiri.

### A.2 Empat langkah alur debugging

Aluran yang direkomendasikan (sinkron dengan docs Vue soal debugging via devtools, lalu metode umum):

**Langkah 1 — Reproduksi minimal.** Kecilkan kasus sampai bug masih terjadi pada kasus terkecil: satu komponen, satu aksi. Online playground (Vue SFC Playground di `play.vuejs.org`, atau StackBlitz Nuxt) membantu memastikan bug memang di logika Vue Anda, bukan di konfigurasi build. Kalau bug hilang di repro minimal, penyebabnya ada di *selisih* antara app asli dan repro — itu justru petunjuk (biasanya: state global, plugin, atau urutan lifecycle).

```vue
<!-- Repro minimal: buang semua kecuali inti bug -->
<script setup>
import { ref } from 'vue'

const items = ref(['a', 'b'])
const active = ref(0)

function pick(index) {
  active.value = index
}
</script>

<template>
  <button v-for="(it, i) in items" :key="it" @click="pick(i)">
    {{ it }} {{ i === active ? '(aktif)' : '' }}
  </button>
</template>
```

**Langkah 2 — Isolasi layer.** Cari tahu layer mana yang bermasalah, urut dari kasar ke halus:

<table>
<thead>
  <tr>
    <th>
      Layer
    </th>
    
    <th>
      Pertanyaan
    </th>
    
    <th>
      Alat
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Template
    </td>
    
    <td>
      Apakah ekspresi/<code>
        v-for
      </code>
      
      /<code>
        v-if
      </code>
      
       menerima nilai yang benar?
    </td>
    
    <td>
      Vue DevTools tab Components, edit state live
    </td>
  </tr>
  
  <tr>
    <td>
      State
    </td>
    
    <td>
      Apakah mutasi benar-benar memicu reaktivitas?
    </td>
    
    <td>
      DevTools, <code>
        watch
      </code>
      
       sementara, lihat <a href="/concepts/learning/reactivity-fundamentals">
        reactivity-fundamentals
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Event/handler
    </td>
    
    <td>
      Apakah handler terpanggil dengan argumen benar?
    </td>
    
    <td>
      breakpoint / logpoint di handler
    </td>
  </tr>
  
  <tr>
    <td>
      Router
    </td>
    
    <td>
      Apakah rute/middleware yang benar yang jalan?
    </td>
    
    <td>
      DevTools tab Router/Pages, lihat <a href="/concepts/learning/nuxt-routing-middleware">
        nuxt-routing-middleware
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Network
    </td>
    
    <td>
      Apakah request keluar, status berapa, payload apa?
    </td>
    
    <td>
      DevTools tab Network
    </td>
  </tr>
  
  <tr>
    <td>
      Server (SSR/Nitro)
    </td>
    
    <td>
      Apa yang terjadi di Node sebelum HTML dikirim?
    </td>
    
    <td>
      terminal dev server, <code>
        console.log
      </code>
      
       server-side, error hooks
    </td>
  </tr>
</tbody>
</table>

**Langkah 3 — Instrumentasi terarah.** Setelah layer diketahui, pasang instrumen presisi: breakpoint/logpoint (bagian C), `debugger` ber-guard (bagian C), atau logging berlevel (bagian G) — bukan `console.log` acak.

**Langkah 4 — Verifikasi fix dengan test.** Setelah bug diperbaiki, tulis test yang gagal sebelum fix dan lulus sesudahnya (regression test), supaya bug yang sama tidak kembali diam-diam. Ini jembatan ke [vue-testing](/concepts/learning/vue-testing): test unit/component menangkap logika; test E2E menangkap interaksi lintas layer.

```ts
// Contoh arah verifikasi (Vitest) — detail di [[vue-testing]]
import { mount } from '@vue/test-utils'
import ItemList from './ItemList.vue'
import { nextTick } from 'vue'

it('menandai item aktif setelah pick', async () => {
  const wrapper = mount(ItemList)
  await wrapper.findAll('button')[1].trigger('click')
  await nextTick() // tunggu patch DOM
  expect(wrapper.text()).toContain('(aktif)')
  expect(wrapper.text()).toMatch(/b\s+\(aktif\)/)
})
```

### A.3 Debugging sebagai siklus, bukan satu kali

Debugging yang baik menutup siklus: temukan akar penyebab → perbaiki → cegah kekambuhan (test, lint, warning handler yang bersih). Jangan berhenti di "sudah jalan lagi" tanpa paham *kenapa* — kasus kambuhan adalah debugging kedua yang dibayar dua kali. Halaman ini menyediakan instrumen untuk setiap fase: DevTools dan breakpoint untuk menemukan, errorHandler/warnHandler untuk menangkap di runtime, logger untuk observability, test untuk mengunci perbaikan.

## B. Vue DevTools

### B.1 Instalasi dan varian

Docs Vue (Tooling → Browser Devtools) menyebut tiga cara memakai Vue DevTools ([devtools.vuejs.org](https://devtools.vuejs.org/)):

1. **Browser extension** (Chrome/Edge/Firefox) — paling umum; menyatu dengan panel DevTools browser.
2. **Vite plugin** — DevTools sebagai dock di dalam halaman (dev server), tanpa extension; cocok untuk remote/device debugging.
3. **Standalone app (Electron)** — aplikasi terpisah yang terhubung ke app yang sedang berjalan.

Untuk Nuxt 4 (Vite-based), browser extension langsung bekerja pada `npm run dev`. Nuxt juga punya **Nuxt DevTools** bawaan (dock di `localhost:3000/__nuxt_devtools__/`) — untuk urusan routes, modules, dan inspeksi app Nuxt; sedangkan Vue DevTools tetap rujukan utama untuk component tree Vue murni.

### B.2 Peta tab (fitur resmi, dari docs DevTools)

Dari halaman [Features](https://devtools.vuejs.org/getting-started/features):

<table>
<thead>
  <tr>
    <th>
      Tab
    </th>
    
    <th>
      Fungsi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Overview
    </td>
    
    <td>
      Ringkasan app: versi Vue, pages, components
    </td>
  </tr>
  
  <tr>
    <td>
      Pages
    </td>
    
    <td>
      Daftar route + navigasi ke path; ketik path untuk lihat route mana yang match
    </td>
  </tr>
  
  <tr>
    <td>
      Components
    </td>
    
    <td>
      Component tree + state; <strong>
        edit nilai state langsung
      </strong>
      
      ; scroll ke komponen di halaman
    </td>
  </tr>
  
  <tr>
    <td>
      Timeline
    </td>
    
    <td>
      Event performa: waktu render/update komponen
    </td>
  </tr>
  
  <tr>
    <td>
      Router
    </td>
    
    <td>
      Integrasi Vue Router — route dan detailnya
    </td>
  </tr>
  
  <tr>
    <td>
      Pinia
    </td>
    
    <td>
      Integrasi Pinia — daftar stores, lihat dan edit state (lihat <a href="/concepts/learning/pinia-state-management">
        pinia-state-management
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Graph
    </td>
    
    <td>
      Reactive dependency graph dari komponen terpilih
    </td>
  </tr>
  
  <tr>
    <td>
      Settings
    </td>
    
    <td>
      Kustomisasi DevTools
    </td>
  </tr>
  
  <tr>
    <td>
      Inspect (Vite)
    </td>
    
    <td>
      Melihat transformasi module oleh Vite
    </td>
  </tr>
  
  <tr>
    <td>
      Inspector (Vite)
    </td>
    
    <td>
      Component locator: pilih elemen di halaman → reveal komponen Vue pemiliknya
    </td>
  </tr>
  
  <tr>
    <td>
      Command Palette
    </td>
    
    <td>
      <code>
        Ctrl+K
      </code>
      
       / <code>
        Cmd+K
      </code>
      
       — navigasi panel, run command, buka dokumentasi
    </td>
  </tr>
  
  <tr>
    <td>
      Multiple App Support
    </td>
    
    <td>
      Beralih antar beberapa instance Vue dalam satu halaman
    </td>
  </tr>
</tbody>
</table>

### B.3 Component tree, state live, dan pins

Tab **Components** adalah instrumen debugging harian:

- **Pohon komponen** sama dengan hierarki render — klik node untuk melihat **setup bindings** (ref, reactive, computed, props, provide/inject yang terlihat) di panel kanan.
- **Edit state live**: nilai ref/computed/props bisa diubah dari panel tanpa mengedit kode dan tanpa reload — berguna menguji "apakah UI bereaksi kalau nilai X begini?" langsung di app yang sedang berjalan. Edit ini hanya mengubah state runtime (tidak mengubah file).
- **Scroll-to-component**: klik ikon untuk menyorot DOM node komponen di halaman (kebalikan dari Inspector: dari DOM ke komponen).
- **Pins**: pada component inspector, nilai state tertentu bisa di-*pin* — ditampilkan pada overlay kecil yang tetap terlihat sambil Anda berinteraksi dengan UI. Ini cara paling murah mengamati state saat mereproduksi bug berurutan (mis. `pending`, `error`, `messages.length`) tanpa menatap panel.

```vue
<!-- Saat mereproduksi bug chat: pin state ini dari DevTools
     lalu kirim beberapa pesan dan amati nilainya berganti -->
<script setup>
import { ref } from 'vue'

const pending = ref(false)
const error = ref<string | null>(null)
const messages = ref<{ id: string; text: string }[]>([])
</script>
```

### B.4 Timeline (events) vs profiler vs Performance panel

Tiga instrumen performa yang sering tertukar:

1. **Tab Timeline DevTools** — merekam *event performa Vue*: kapan komponen dirender/di-update dan berapa lama. Bisa difilter: hanya komponen tertentu (filter component tree) dan hanya jenis flush tertentu. Untuk melihat event yang detail (nama component, durasi), rekam dulu (tombol record), lakukan interaksi, hentikan rekaman.
2. **Profiler browser (Chrome DevTools → Performance)** — jejak flame chart seluruh main thread. Vue menyumbang *marks* tambahan bila `app.config.performance = true` diset di development: init, compile, render, patch per komponen muncul di timeline browser (docs Application API: `app.config.performance`, hanya dev + browser yang mendukung `performance.mark`). Rujukan optimasi lebih lanjut di [vue-performance](/concepts/learning/vue-performance).
3. **Aplikasi timing sendiri** — `performance.mark`/`performance.measure` atau `console.time` untuk lintas-boundary (fetch → parse → render), lihat bagian G.

```ts
// nuxt.config.ts — aktifkan Vue performance marks di dev
export default defineNuxtConfig({
  vue: {
    performance: true,
  },
})
```

Atau manual saat app dibuat sendiri (vanilla Vue): `app.config.performance = true` sebelum `app.mount()`. Di Nuxt, opsi `vue.performance` di nuxt.config yang dipakai.

Cara membaca: gunakan **Timeline DevTools** untuk pertanyaan "komponen mana yang lambat update?"; gunakan **Performance panel + marks** untuk "apa yang makan waktu di main thread saat scroll/click ini?"; gunakan **timeline recording** DevTools saat Anda butuh rekaman interaksi spesifik berulang untuk dibandingkan sebelum/sesudah refactor.

### B.5 Integrasinya dengan store, router, dan reaktivitas

- **Pinia tab** — daftar store + state; edit state langsung (mirip component inspector tapi untuk stores). Saat bug melibatkan state global, mulai dari sini sebelum menelusuri komponen. Detail konsep di [pinia-state-management](/concepts/learning/pinia-state-management).
- **Router/Pages tab** — cek route aktif, params, middleware yang mungkin memanipulasi navigasi (kasus redirect loop: lihat [nuxt-routing-middleware](/concepts/learning/nuxt-routing-middleware)).
- **Graph tab** — menampilkan reactive dependency dari komponen terpilih; menjawab "kenapa komponen ini re-render?" dengan melihat dependency apa saja yang di-track saat render — pelengkap langsung materi tracking/trigger di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

### B.6 Kapan inspector TIDAK mewakili kondisi server

Vue DevTools (extension/vite plugin/standalone) terhubung ke **aplikasi Vue di browser**. Konsekuensinya:

- Inspector hanya melihat app **setelah** hydration selesai. Markup awal dari server tidak "di-inspect" — kalau server mengirim output berbeda, yang Anda lihat di tab Components adalah versi client (atau hasil koreksi morphing hydration), bukan HTML mentah server.
- Debugging proses SSR Node (error di plugin server, Nitro handler, `renderToString`) **tidak bisa** lewat DevTools browser — pakai terminal dev server, log server-side (bagian G), dan error hooks Nuxt (lihat [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) dan [error-handling](/concepts/learning/error-handling)).
- Kode yang hanya jalan di server (`process.server` / `import.meta.server`, `onServerPrefetch`) tidak akan pernah tereksekusi di konteks yang Anda inspeksi di browser — "state hilang di DevTools" sering berarti state itu memang tidak pernah diisi di client.

## C. Breakpoint Praktis, `debugger`, dan Hydration Mismatch

### C.1 DevTools Sources + `debugger` ber-guard

Cara klasik: buka DevTools → Sources → temukan file Anda (Vite menyajikan source asli lewat sourcemap) → klik nomor baris untuk breakpoint. Untuk kode Vue, titik yang paling produktif:

- awal fungsi handler (`@click`, submit),
- callback `watch`,
- `onMounted` / `onUpdated`,
- dalam blok `try/catch` di sekitar fetch.

Statement `debugger` memaksa paused execution, tapi **tidak boleh** lolos ke production. Di Nuxt 4 (Vite), jaga dengan `import.meta.dev` (penerus `process.dev` yang masih tersedia sebagai alias Nuxt):

```ts
function onSend(payload: ChatPayload) {
  if (import.meta.dev && payload.text.length > 500) {
    debugger // hanya aktif saat dev server; di-build prod jadi kode mati
  }
  // ...
}
```

```ts
// Alternatif Nuxt-style lama (masih berfungsi di Nuxt 3/4 sebagai alias):
if (process.dev && useUserStore().id === TARGET_ID) debugger
```

Kedua flag di-strip/evaluate-false pada production build sehingga `debugger` di dalamnya tidak pernah mengeksekusi. Jangan pernah menaruh `debugger` telanjang tanpa guard di kode yang masuk bundle produksi — user dengan DevTools terbuka akan ter-pause.

### C.2 Conditional breakpoint dan logpoint

Dua fitur Sources yang menghemat reload:

- **Conditional breakpoint** (klik kanan nomor baris → *Add conditional breakpoint*): paused hanya saat ekspresi bernilai true. Contoh kondisi: `message.role === 'assistant' && message.pending === true` — Anda berhenti hanya pada kasus yang dicari, bukan di setiap iterasi `v-for`.
- **Logpoint** (klik kanan → *Add logpoint*): baris dicetak ke console tanpa menghentikan execution — `console.log` presisi tanpa mengedit kode dan tanpa reload. Ideal untuk mengecek frekuensi pemanggilan callback (`onUpdated`, watch) yang mencurigakan.

Keduanya bertahan selama sesi (sampai reload/hapus manual) — gunakan saat mereproduksi kasus yang butuh banyak klik.

### C.3 Debugging hydration mismatch

**Gejala** (development only): warning console seperti `Hydration text mismatch`, `Hydration node mismatch`, atau `Hydration completed but contains mismatches`. Inti hydration: server mengirim HTML, client "menempelkan" Vue app ke DOM itu; jika output client ≠ HTML server, Vue memperingatkan dan (pada kasus text mismatch) me-replace konten — ada flash konten dan potensi bug interaksi (listener menempel di node yang diganti).

**Penyebab klasik** — output server dan client berbeda:

1. **Waktu/acak/locale**: `Date.now()`, `Math.random()`, `new Date().toLocaleString()` tanpa format eksplisit dievaluasi dua kali (server kapan, client kapan) dan menghasilkan nilai berbeda.
2. **Akses window/localStorage/navigator di setup atau render**: ada di client, tidak ada di server — percabangan `if` di template/`<script setup>` menghasilkan DOM berbeda.
3. **Data fetch berbeda antara server dan client**: payload awal dari server ≠ state awal client (mis. store tidak diisi dari payload hydration).
4. **Kondisi jam/perangkat**: user server UTC vs client lokal.

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'

// ❌ Memicu hydration text mismatch:
// tahun bisa berbeda bila render server dan client berbeda detik/tahun
// const tahun = ref(new Date().getFullYear()) // aman sebenarnya,
// tetapi ini TIDAK aman:
// const stamp = ref(Date.now()) // mismatch hampir pasti

// ✅ Strategi 1: tunda nilai yang butuh browser ke client-only effect
const stamp = ref<string>('')
onMounted(() => { stamp.value = new Date().toLocaleTimeString('id-ID') })

// ✅ Strategi 2 (template): sembunyikan bagian sensitif dari hydration
</script>

<template>
  <p>
    Server time tidak dipaksa; jam lokal:
    <ClientOnly>
      <time>{{ stamp }}</time>
    </ClientOnly>
  </p>
</template>
```

`<ClientOnly>` (Nuxt) melewati render bagian itu di server dan merendernya hanya di client setelah hydration — menghilangkan mismatch karena memang tidak ada bagian yang harus cocok. Alternatif: `v-if="isClient"` dengan `isClient` yang diisi `onMounted`.

**Cara menemukan penyebab**:

1. Baca warning dengan teliti — Vue menyebut komponen dan node yang mismatch (development).
2. Cari pola "dua nilai waktu" di komponen yang disebut: tanggal, random, locale, storage.
3. Bandingkan HTML server dengan DOM client: view-source (HTML awal) vs Elements panel setelah hydration.
4. Untuk kasus data: pastikan payload `useFetch`/`useAsyncData` di-serialize dan di-hydrate konsisten (lihat [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins), [data-fetching-patterns](/concepts/learning/data-fetching-patterns)).
5. Jangan "memperbaiki" dengan menyembunyikan warning (pitfall J.5) — perbaiki penyebabnya.

## D. `app.config.errorHandler` (ringkasan #73)

Detail API lengkap ada di [error-handling](/concepts/learning/error-handling); bagian ini fokus pada fungsi errorHandler **sebagai instrumen debugging**.

### D.1 Sintaks dan sumber error

```ts
// Tipe resmi (docs Application API)
app.config.errorHandler?: (
  err: unknown,
  instance: ComponentPublicInstance | null,
  info: string
) => void
```

Error yang bisa ditangkap (daftar resmi): component renders, **event handlers**, lifecycle hooks, `setup()`, watchers, custom directive hooks, transition hooks. Artinya hampir semua error runtime yang lolos dari `try/catch` lokal dan propagasi `onErrorCaptured` akan berakhir di sini.

### D.2 Nilai `info` (dari sumber runtime Vue)

Di development, `info` berupa deskripsi konteks (peta dari `ErrorTypeStrings` di source Vue):

<table>
<thead>
  <tr>
    <th>
      <code>
        info
      </code>
    </th>
    
    <th>
      Konteks
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        setup function
      </code>
    </td>
    
    <td>
      error di dalam <code>
        setup()
      </code>
      
       / <code>
        <script setup>
      </code>
      
       top-level
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        render function
      </code>
    </td>
    
    <td>
      error saat render/evaluasi template
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        mounted hook
      </code>
      
      , <code>
        beforeUpdate hook
      </code>
      
      , ...
    </td>
    
    <td>
      lifecycle hook yang sesuai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watcher getter
      </code>
      
      , <code>
        watcher callback
      </code>
    </td>
    
    <td>
      <code>
        watch
      </code>
      
      /<code>
        watchEffect
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        component event handler
      </code>
    </td>
    
    <td>
      handler <code>
        @click
      </code>
      
       dll. (emit handler)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        native event handler
      </code>
    </td>
    
    <td>
      listener DOM native
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        directive hook
      </code>
      
      , <code>
        transition hook
      </code>
    </td>
    
    <td>
      hook directive/transition
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        async component loader
      </code>
    </td>
    
    <td>
      gagal memuat lazy component
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        scheduler flush
      </code>
      
      , <code>
        component update
      </code>
    </td>
    
    <td>
      update loop/scheduler
    </td>
  </tr>
</tbody>
</table>

Di **production**, `info` bukan string deskriptif melainkan kode pendek berformat URL: `https://vuejs.org/error-reference/#runtime-<kode>` — petakan kode ke penjelasan lewat [Production Error Code Reference](https://vuejs.org/error-reference/#runtime-errors) saat membaca laporan error user.

### D.3 Urutan log → handler (penting, dari source Vue core)

Perilaku resmi `handleError` di `@vue/runtime-core` (disederhanakan):

1. Vue menelusuri rantai parent, memanggil semua hook `onErrorCaptured` dari dalam ke luar. Jika ada yang `return false` → **selesai** (errorCaptured lain dan errorHandler tidak dipanggil).
2. Jika tidak ada yang mengembalikan `false` dan `app.config.errorHandler` sudah diset → Vue memanggil handler dengan `(err, instance, info)` — **dan berhenti di situ**.
3. Jika errorHandler **tidak** diset → `logError`: di development Vue mencetak warning `Unhandled error during execution of <konteks>` **lalu melempar ulang error** (crash prominent); di production Vue hanya `console.error(err)` (kecuali `throwUnhandledErrorInProduction = true`, maka tetap di-throw).

Konsekuensi kritis untuk debugging: **saat Anda menyetel custom errorHandler, Vue TIDAK lagi me-log error ke console dan tidak melempar ulang di dev** — handler Anda adalah satu-satunya "sink". Handler kosong = error hilang sepenuhnya (termasuk dari console). Itu sebabnya best practice di D.5 selalu menyertakan log eksplisit.

Catatan tambahan dari source: error yang sampai ke `handleError` dengan `instance == null` (di luar konteks komponen) **tidak** memanggil errorHandler (appContext tidak tersedia) — langsung ke jalur `logError`. Dan jika handler itu sendiri melempar error, Vue memperlakukannya sebagai error konteks `app errorHandler`.

### D.4 Menyetel handler di Nuxt

Di Nuxt, tempat yang benar adalah **plugin universal** (jalan di server saat SSR dan di client saat hydration/mounting) — sebelum error komponen mana pun bisa terjadi:

```ts
// plugins/error-handler.ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.config.errorHandler = (err, instance, info) => {
    // instance = render proxy komponen tempat error terjadi (bisa null)
    const name = instance?.$options?.name
      ?? instance?.$?.type?.name
      ?? '(anonymous)'
    console.groupCollapsed(`[vue:error] ${name} — ${info}`)
    console.error(err)
    console.groupEnd()
  }

  // Pelengkap: hook Nuxt (berbasis onErrorCaptured, bisa banyak listener)
  nuxtApp.hook('vue:error', (err, instance, info) => {
    // kirim ke backend logging di sini (bisa didaftarkan banyak plugin)
  })
})
```

Perbedaan dua jalur di atas: `vueApp.config.errorHandler` = handler Vue murni (satu slot, gaya SPA); hook `vue:error` = mekanisme hookable Nuxt (banyak plugin bisa mendaftar listener). Untuk error startup dan fatal Nuxt memanggil `app:error`; untuk error Nitro ada hook server terpisah — semuanya dirangkum di [error-handling](/concepts/learning/error-handling) dan [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins).

### D.5 Best practice handler (untuk debugging & prod)

- **Log dulu, selalu** — karena Vue sudah menyerahkan semua tanggung jawab ke handler, minimalitas handler adalah: `console.error` + metadata (`info`, nama component, route aktif, user id bila ada) + kirim ke endpoint/monitoring.
- **Dev: pertahankan keprompian** — setelah log, `if (import.meta.dev) throw err` mengembalikan efek crash yang membantu (atau biarkan; tapi sadari Vue tidak akan melempar lagi untuk Anda).
- **Prod: kirim ke backend** — `fetch('/api/_log', { method: 'POST', body: ... })` atau SDK monitoring (Sentry dsb.); jangan tampilkan stack ke user.
- **UI fallback jangan lewat global handler** — handler global tidak mengontrol tampilan; untuk fallback per area gunakan `onErrorCaptured`/`<NuxtErrorBoundary>` (bagian F, [error-handling](/concepts/learning/error-handling)).
- **Toast + log (pola AskVue)** — tampilkan toast singkat ke user + `console.group` detail untuk developer; lihat implementasi lengkap di bagian I.

## E. `app.config.warnHandler` (ringkasan #73)

### E.1 Sintaks dan kapan dipanggil

```ts
app.config.warnHandler?: (
  msg: string,
  instance: ComponentPublicInstance | null,
  trace: string
) => void
```

Warning Vue adalah pengecekan development-only (di-strip dari production bundle) — mis. `Missing required prop`, `Invalid VNode type`, `Hydration text mismatch`, `Vue received a Component which was made a reactive object`. `warnHandler` (diset sekali per app) menangkap warning yang biasanya dicetak via `console.warn`, menerima:

- `msg` — teks warning,
- `instance` — komponen sumber (bisa null),
- `trace` — hierarki komponen, mis. `"<Root> → <AppLayout> → <ChatWindow>"` — ini nilai debugging utamanya: langsung menunjuk jalur pohon ke komponen bersalah.

Karena warning hanya ada di development, **konfigurasi ini diabaikan di production** — jangan pernah merencanakan observability production di atasnya.

### E.2 Memfilter spam tanpa mematikan pedoman

Docs Vue: warnHandler "dapat dipakai menyaring warning tertentu untuk mengurangi kebisingan console... hanya direkomendasikan saat sesi debugging... dan sebaiknya dihapus setelah debugging selesai". Risikonya: filter yang terlalu luas menyembunyikan pedoman penting (memory leak via missing `key`, misuse of API) dan membuat codebase "hijau" secara palsu.

Pola aman — **denylist sempit, bukan allow-all**, dan hanya di development:

```ts
// plugins/vue-warn-handler.ts
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.dev) return

  // Daftar warning yang SEDANG dibahas (temporary, commented + tanggal)
  const IGNORED = [
    // 2026-10-16: hydration warning sementara di <ChartLegacy>, remove setelah fix
    /Hydration text mismatch/,
  ]

  nuxtApp.vueApp.config.warnHandler = (msg, instance, trace) => {
    if (IGNORED.some((re) => re.test(msg))) return // bisu untuk kasus ini saja

    // Selain itu: teruskan ke console dengan konteks tambahan
    console.warn(`[vue:warn] ${msg}`, { trace, component: instance?.$options?.name })
  }
})
```

Aturan main:

- setiap entri `IGNORED` wajib dikomentari **alasan + tanggal** dan dihapus setelah penyebab diperbaiki;
- jangan pernah `warnHandler = () => {}` global — semua pedoman Vue hilang;
- warning ≠ error: warnHandler bukan tempat menangani error (itu errorHandler, bagian D);
- perbaiki warning saat muncul — warning adalah bug yang belum meledak (lihat pola di [template-compilation](/concepts/learning/template-compilation) untuk peringatan compile-time vs runtime).

### E.3 Perbedaan warn vs error

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Warning (<code>
        warnHandler
      </code>
      
      )
    </th>
    
    <th>
      Error (<code>
        errorHandler
      </code>
      
      )
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sumber
    </td>
    
    <td>
      Pengecekan internal Vue (dev only)
    </td>
    
    <td>
      Exception runtime sungguhan
    </td>
  </tr>
  
  <tr>
    <td>
      Mode
    </td>
    
    <td>
      Hanya development (di-strip di prod)
    </td>
    
    <td>
      Development + production
    </td>
  </tr>
  
  <tr>
    <td>
      Dampak app
    </td>
    
    <td>
      Tidak menghentikan eksekusi
    </td>
    
    <td>
      Menghentikan hook/render yang berjalan; bisa crash di dev
    </td>
  </tr>
  
  <tr>
    <td>
      Default tanpa handler
    </td>
    
    <td>
      <code>
        console.warn
      </code>
      
       + trace
    </td>
    
    <td>
      Dev: log + throw; prod: <code>
        console.error
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Use case debugging
    </td>
    
    <td>
      Menemukan misuse API, hydration, props
    </td>
    
    <td>
      Menangkap crash, logging terpusat
    </td>
  </tr>
</tbody>
</table>

## F. `onErrorCaptured` dan Nuxt `createError`/`showError` (ringkas)

Detail dan edge case (propagasi, `return false`, async setup, `<Suspense>`) ada di [error-handling](/concepts/learning/error-handling) — di sini hanya peta untuk debugging.

**Error boundary per subtree** — `onErrorCaptured` menangkap error dari *descendant* (bukan komponennya sendiri saat setup), dengan signature sama `(err, instance, info)`; `return false` menghentikan propagasi (errorCaptured lain + global errorHandler tidak dipanggil). Untuk Nuxt ada `<NuxtErrorBoundary>` dengan slot `#error`:

```vue
<template>
  <NuxtErrorBoundary @error="(e) => console.warn('boundary', e)">
    <template #error="{ error, clearError }">
      <p>Area ini bermasalah: {{ error?.message }}</p>
      <button @click="clearError">Tutup</button>
    </template>
    <ChatPanel />
  </NuxtErrorBoundary>
</template>
```

**Error domain Nuxt** — `createError`/`showError` untuk status yang "normal" (404 dsb.), bukan bug:

```vue
<script setup lang="ts">
const route = useRoute()
const { data } = await useFetch(`/api/movies/${route.params.slug}`)

if (!data.value) {
  throw createError({ status: 404, statusText: 'Page Not Found' })
}
</script>
```

Aturan singkat `createError`: di **server** → memicu full-screen error page (di-clear dengan `clearError({ redirect })`); di **client** → throw non-fatal, kecuali Anda menyetel `fatal: true`. `showError` mirip tapi memanggil error page dari mana pun (docs Nuxt merekomendasikan `throw createError` sebagai gantinya). Untuk debugging: `cause` yang dibungkus createError ikut terekspose ke error page **di development** (di production cause tidak pernah disertakan) — bungkus error asli dengan `cause` agar trace asli tidak hilang (contoh: bagian I dan [error-handling](/concepts/learning/error-handling)).

## G. Logging Patterns

### G.1 Util logger berlevel

Satu composable kecil menggantikan puluhan `console.log` liar: level, scope, dan satu titik untuk menambah transport (console + endpoint):

```ts
// composables/useLogger.ts
export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const WEIGHT: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 }

export function useLogger(
  scope: string,
  minLevel: LogLevel = import.meta.dev ? 'debug' : 'warn',
) {
  const threshold = WEIGHT[minLevel]

  function emit(level: LogLevel, args: unknown[]) {
    if (WEIGHT[level] < threshold) return
    const label = `[${level}] [${scope}]`
    const fn = level === 'error' ? console.error
      : level === 'warn' ? console.warn
      : console.log
    fn(label, ...args)
    // Transport tambahan (mis. kirim error ke server) ditambahkan di sini,
    // satu tempat untuk seluruh app.
  }

  return {
    debug: (...args: unknown[]) => emit('debug', args),
    info: (...args: unknown[]) => emit('info', args),
    warn: (...args: unknown[]) => emit('warn', args),
    error: (...args: unknown[]) => emit('error', args),
  }
}
```

```vue
<script setup lang="ts">
const log = useLogger('ChatWindow')

async function send(text: string) {
  log.debug('send:start', { len: text.length })
  try {
    await $fetch('/api/chat', { method: 'POST', body: { text } })
    log.info('send:ok')
  } catch (err) {
    log.error('send:failed', err) // di prod: hanya level >= warn yang tampil
  }
}
</script>
```

### G.2 Grouping: `console.groupCollapsed`

Untuk error yang membawa konteks banyak, kelompokkan agar console tetap terbaca (dipakai pola AskVue di bagian I):

```ts
console.groupCollapsed('[chat] send failed')
console.error('error:', err)
console.info('route:', route.fullPath)
console.info('payload keys:', Object.keys(payload))
console.groupEnd()
```

`groupCollapsed` menyembunyikan isi sampai diklik — console tetap bersih, tapi konteks tidak hilang saat dibuka.

### G.3 Mengirim log ke endpoint (Nuxt runtimeConfig)

Konfigurasikan endpoint log via runtimeConfig agar bisa diubah per environment tanpa mengubah kode:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    // hanya server: NUXT_LOG_ENDPOINT=https://... di .env
    logEndpoint: '',
    // opsional: batas level yang diterima server
    logMinLevel: 'warn',
    public: {},
  },
})
```

```ts
// server/api/_log.post.ts
export default defineEventHandler(async (event) => {
  const { logEndpoint, logMinLevel } = useRuntimeConfig(event)
  const body = await readBody<{ level: string; scope: string; message: string }>(event)

  const order = ['debug', 'info', 'warn', 'error'] as const
  if (order.indexOf(body?.level as never) < order.indexOf(logMinLevel as never)) {
    return { ok: true, skipped: true }
  }

  // Teruskan ke sink observability (Loki, Datadog, webhook, dsb.)
  if (logEndpoint) {
    await $fetch(logEndpoint, { method: 'POST', body }).catch(() => {
      // jangan biarkan logging merusak request utama
    })
  }
  return { ok: true }
})
```

Client tinggal memanggil endpoint dari logger (atau dari errorHandler global). Pisahkan `runtimeConfig.logEndpoint` (server-only) dari `runtimeConfig.public` — kredensial/URL internal tidak boleh masuk bundle client.

### G.4 Jangan log PII

Aturan keamanan logging: jangan pernah mengirim ke console/endpoint berisi **PII** (password, token, nomor kartu, konten pesan pribadi secara utuh, email user tanpa hash). Praktik aman:

- log *metadata* (panjang, count, status code, id transaksi), bukan isi payload sensitif;
- hash/redaksi: `log.info('login', { userId: hash(id) })`;
- sadari `console.error(err)` di client bisa dilihat user mana pun yang membuka DevTools — jangan sertakan secret di `Error.message`;
- di server, log masuk ke file/collector yang aksesnya terbatas — tetap perlakukan sebagai data sensitif.

### G.5 Log performa singkat

Untuk pertanyaan "berapa lama?" tanpa setup berat:

```ts
console.time('chat:render-list')
await renderList()
console.timeEnd('chat:render-list') // → chat:render-list: 12.3 ms
```

```ts
performance.mark('fetch:start')
const res = await $fetch('/api/messages')
performance.mark('fetch:end')
performance.measure('fetch:messages', 'fetch:start', 'fetch:end')
// terlihat di Performance panel browser; kombinasikan dengan
// app.config.performance / vue.performance untuk mark komponen Vue
```

Batas pemakaian: ini untuk diagnosis cepat — untuk analisis sistematis (budget, regression antar rilis) gunakan Vue DevTools Timeline (bagian B.4) dan pola di [vue-performance](/concepts/learning/vue-performance). Jangan tinggalkan `console.time` permanen di kode production tanpa guard.

## H. Debugging per Jenis Masalah

<table>
<thead>
  <tr>
    <th>
      Masalah
    </th>
    
    <th>
      Gejala khas
    </th>
    
    <th>
      Penyebab umum
    </th>
    
    <th>
      Instrumen / solusi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Reaktivitas tidak jalan
      </strong>
    </td>
    
    <td>
      UI tidak update padahal state "berubah"
    </td>
    
    <td>
      mutate array via index/<code>
        length
      </code>
      
       tanpa metode reaktif; destructure properti reactive (hilang koneksi, lihat <a href="/concepts/learning/reactivity-fundamentals">
        reactivity-fundamentals
      </a>
      
      ); menambah properti baru tanpa <code>
        reactive
      </code>
      
      /<code>
        set
      </code>
      
      ; object lama di-reassign ke <code>
        reactive()
      </code>
      
       yang baru (koneksi hilang)
    </td>
    
    <td>
      pakai <code>
        arr.push/splice/sort
      </code>
      
      ; spread-reassign (<code>
        items.value = [...items.value, x]
      </code>
      
      ); <code>
        triggerRef
      </code>
      
      /<code>
        shallowRef
      </code>
      
       bila state diganti library luar; cek Graph tab DevTools untuk dependency yang hilang
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Hydration mismatch
      </strong>
    </td>
    
    <td>
      Warning <code>
        Hydration ... mismatch
      </code>
      
      , flash konten
    </td>
    
    <td>
      <code>
        Date.now
      </code>
      
      /random/locale di render; akses <code>
        window
      </code>
      
      /<code>
        localStorage
      </code>
      
       di setup; data fetch server ≠ client
    </td>
    
    <td>
      bagian C.3; <code>
        <ClientOnly>
      </code>
      
      ; pastikan payload hydrate konsisten — <a href="/concepts/learning/nuxt-ssr-plugins">
        nuxt-ssr-plugins
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Router redirect loop
      </strong>
    </td>
    
    <td>
      Halaman blank/flapping, warning "Detected a possibly infinite redirection"
    </td>
    
    <td>
      middleware saling meng-redirect; guard memanggil <code>
        navigateTo
      </code>
      
       ke rute yang juga di-guard dengan kondisi yang belum terpenuhi
    </td>
    
    <td>
      DevTools tab Pages/Router; log <code>
        to
      </code>
      
      /<code>
        from
      </code>
      
       di middleware global; cek urutan eksekusi middleware — <a href="/concepts/learning/nuxt-routing-middleware">
        nuxt-routing-middleware
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Async fetch gagal
      </strong>
    </td>
    
    <td>
      Data kosong, error 4xx/5xx, spinner selamanya
    </td>
    
    <td>
      URL salah, auth expired, CORS, unhandled rejection setelah <code>
        await
      </code>
      
       (lolos dari errorHandler!)
    </td>
    
    <td>
      tab Network (status + payload); <code>
        try/catch
      </code>
      
       di callback async watch; interceptor — <a href="/concepts/learning/axios-interceptors">
        axios-interceptors
      </a>
      
      , <a href="/concepts/learning/data-fetching-patterns">
        data-fetching-patterns
      </a>
      
      ; watch async error handling: <a href="/concepts/learning/error-handling">
        error-handling
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        CSS layout aneh
      </strong>
    </td>
    
    <td>
      Elemen tidak di posisi yang diharapkan
    </td>
    
    <td>
      spesifikitas selector, <code>
        v-if
      </code>
      
       mengubah struktur, fallthrough attrs, stacking context
    </td>
    
    <td>
      Elements panel: computed styles, box model; inspeksi atribut <code>
        $attrs
      </code>
      
       — <a href="/concepts/learning/fallthrough-attributes">
        fallthrough-attributes
      </a>
      
      ; struktur template — <a href="/concepts/learning/vue-template-fundamentals">
        vue-template-fundamentals
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Test gagal
      </strong>
    </td>
    
    <td>
      Test lulus lokal, gagal di CI (atau sebaliknya)
    </td>
    
    <td>
      timing (<code>
        nextTick
      </code>
      
       belum di-await), dom environment berbeda, dependensi waktu/global
    </td>
    
    <td>
      tambah <code>
        await nextTick()
      </code>
      
      , mock waktu; mock <code>
        $fetch
      </code>
      
       — <a href="/concepts/learning/vue-testing">
        vue-testing
      </a>
    </td>
  </tr>
</tbody>
</table>

## I. Praktik AskVue (Tahap 4)

Rencana Tahap 4 AskVue: menyiapkan `app.config.errorHandler` yang menampilkan **toast** ke user dan **console.group** yang terstruktur untuk developer, ditambah `warnHandler` berfilter untuk menenangkan noise warning tertentu selama pengembangan fitur.

### I.1 Plugin error-handler (toast + log)

```ts
// plugins/error-handler.ts
export default defineNuxtPlugin((nuxtApp) => {
  // errorHandler: satu-satunya sink error runtime Vue (lihat D.3)
  nuxtApp.vueApp.config.errorHandler = (err, instance, info) => {
    const name = instance?.$options?.name
      ?? instance?.$?.type?.name
      ?? '(anonymous)'

    console.groupCollapsed(`[askvue] vue error — ${name} (${info})`)
    console.error(err)
    console.info('route:', useRoute().fullPath)
    console.groupEnd()

    // Toast singkat ke user; sesuaikan dengan library toast AskVue
    // (contoh mengasumsikan composable toast ala Nuxt UI)
    try {
      const toast = useToast()
      toast.add({
        title: 'Terjadi kesalahan',
        description: 'Tim kami sudah dicatat. Coba lagi sebentar lagi.',
        color: 'red',
      })
    } catch {
      // toast composable tidak tersedia (mis. di context server) — log saja
    }

    // Di dev: lempar ulang agar error tetap prominent di console
    if (import.meta.dev) throw err
  }

  // Pelengkap multi-listener untuk laporan (bisa ditambah plugin lain)
  nuxtApp.hook('vue:error', (err, instance, info) => {
    // kirim ke endpoint log bila sudah disiapkan (bagian G.3)
  })
})
```

### I.2 Warn handler berfilter (sementara)

```ts
// plugins/vue-warn-handler.ts
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.dev) return

  nuxtApp.vueApp.config.warnHandler = (msg, instance, trace) => {
    // Contoh: tenangkan warning hydration tertentu SELAMA diskusi fix,
    // jangan globalkan, jangan permanen.
    if (msg.includes('Hydration') && import.meta.dev) {
      console.info(`[askvue warn: hydration] ${msg}\n${trace}`)
      return
    }
    console.warn(`[askvue warn] ${msg}`, trace)
  }
})
```

### I.3 Verifikasi manual pasca-pemasangan

1. Buat error disengaja di satu komponen (`throw new Error('probe')` di handler tombol) — pastikan toast muncul, `console.group` tercetak, dan (di dev) error tetap rethrow.
2. Picu warning disengaja (prop required tidak dikirim) — pastikan warnHandler meneruskannya ke console.
3. Uji jalur server: akses rute yang melempar error saat SSR — pastikan log tercetak di **terminal** dev server (bukan hanya browser) — plugin universal berjalan di dua runtime.
4. Hapus probe; pastikan tidak ada `debugger`/log berisiko yang lolos ke build produksi (`npm run build` + cek bundle).

## Pitfall / Kesalahan Umum

### 1. Handler menelan error tanpa log (dan Vue tidak membantu lagi)

```ts
// ❌ Handler kosong: sejak baris ini, Vue TIDAK lagi console.error /
// tidak melempar ulang di dev — error hilang selamanya (lihat D.3)
app.config.errorHandler = () => {}

// ✅ Minimal: log + metadata; di dev rethrow agar prominent
app.config.errorHandler = (err, instance, info) => {
  console.error('[app:error]', { err, info, component: instance?.$options?.name })
  if (import.meta.dev) throw err
}
```

### 2. Menyetel errorHandler di tempat yang salah sehingga tidak pernah aktif

```ts
// ❌ Setelah mount: error di antara mount dan baris ini tidak tertangkap;
// ❌ di dalam satu komponen: hanya berlaku setelah komponen itu terpasang;
const wrapper = mount(App)
app.config.errorHandler = handler // terlambat

// ✅ Vanilla Vue: set sebelum mount
app.config.errorHandler = handler
app.mount('#app')

// ✅ Nuxt: plugin universal — berjalan sebelum app mount, di server & client
// (lihat D.4); menyetelnya di app.vue/setup terlambat untuk error awal
```

### 3. `warnHandler` global mematikan pedoman Vue

```ts
// ❌ "Diamkan semua warning": kebersihan console palsu, bug tumbuh tanpa sadar
app.config.warnHandler = () => {}

// ✅ Denylist sempit + komentar alasan/tanggal (lihat E.2); nonaktifkan di prod
```

Warning adalah spektrum pedoman (missing key → memory leak, hydration → data tidak konsisten). Menyembunyikan semuanya demi console bersih membakar peta debugging Anda sendiri.

### 4. Debugging kondisi server di client (atau sebaliknya)

```ts
// ❌ Asumsi: "saya lihat di DevTools, state-nya null, berarti bug di client"
// Padahal state diisi di plugin server saat SSR; client hydration
// memakai payload ter-serialize yang memang kosong untuk kasus ini.

// ✅ Persempit runtime dulu: log dengan prefix runtime
if (import.meta.server) console.warn('[ssr]', payload)
if (import.meta.client) console.warn('[csr]', payload)
```

DevTools hanya melihat runtime browser (B.6). Error SSR muncul di terminal; error client di panel browser. Debugging "window is not defined" berarti kode browser dijalankan di server — pindahkan ke `onMounted`/client plugin.

### 5. Menyembunyikan hydration warning tanpa memperbaiki penyebabnya

```ts
// ❌ Sembunyikan warning lewat warnHandler, biarkan mismatch tetap ada:
// user melihat flash konten; listener bisa menempel di node yang diganti

// ✅ Perbaiki penyebab (C.3): stabilkan nilai render server/client,
// pindahkan akses browser ke onMounted, atau bungkus <ClientOnly>
```

### 6. Mengandalkan `console.log` sebagai observability production

Log dev-only tidak ada di prod; `console` client dilihat user; dan tanpa endpoint log, laporan "katanya error" tidak bisa ditelusuri. Solusi: errorHandler yang mengirim ke backend (G.3, D.5) + level logging berbeda antar environment (G.1) + sourcemap upload agar stack trace prod bisa dibaca (lihat [vue-performance](/concepts/learning/vue-performance) dan [error-handling](/concepts/learning/error-handling)).

### 7. Mengira semua error async ikut tertangkap errorHandler

```ts
// ❌ Rejection SETELAH await di callback watch: unhandled rejection biasa,
// tidak melewati pipeline Vue
watch(chat, async (c) => {
  await c.refresh() // kalau refresh() reject → lolos dari errorHandler
})

// ✅ try/catch internal, atau .catch yang mengirim ke jalur logging yang sama
watch(chat, (c) => {
  c.refresh().catch((err) => {
    console.error('[watch refresh]', err)
  })
})
```

Detail lengkap: [error-handling](/concepts/learning/error-handling) bagian Async Error Handling. Juga `setTimeout`/callback eksternal: selalu bungkus sendiri.

### 8. Breakpoint `debugger` telanjang lolos ke production

```ts
// ❌ Memicu pause pada user yang membuka DevTools di production
function send() {
  debugger
  // ...
}

// ✅ Guard flag dev yang di-strip saat build
function send() {
  if (import.meta.dev) debugger
  // ...
}
```

## Perbandingan

Mekanisme penanganan error/erroring debugging dibandingkan (situs detail: [error-handling](/concepts/learning/error-handling)):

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
      
       / <code>
        <NuxtErrorBoundary>
      </code>
    </th>
    
    <th>
      Nuxt <code>
        error.vue
      </code>
      
       + <code>
        createError
      </code>
    </th>
    
    <th>
      <code>
        try/catch
      </code>
      
       lokal
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Level
    </td>
    
    <td>
      Global app (ujung rantai)
    </td>
    
    <td>
      Per subtree komponen
    </td>
    
    <td>
      Full-screen / route-level
    </td>
    
    <td>
      Blok kode
    </td>
  </tr>
  
  <tr>
    <td>
      Menerima
    </td>
    
    <td>
      Semua error yang lolos <code>
        errorCaptured
      </code>
    </td>
    
    <td>
      Error descendant
    </td>
    
    <td>
      Fatal Nuxt / throw eksplisit
    </td>
    
    <td>
      Error di bloknya
    </td>
  </tr>
  
  <tr>
    <td>
      Kontrol UI
    </td>
    
    <td>
      Tidak (logging/reporting)
    </td>
    
    <td>
      Ya — fallback lokal, app tetap hidup
    </td>
    
    <td>
      Ya — mengganti layar
    </td>
    
    <td>
      Ya — penuh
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
      N/A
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
      Ya (di plugin universal)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya (error page di-render server)
    </td>
    
    <td>
      Ya
    </td>
  </tr>
  
  <tr>
    <td>
      Best untuk debugging
    </td>
    
    <td>
      Titik terpadu melapor + toast
    </td>
    
    <td>
      Isolasi region berisiko (chat panel, editor)
    </td>
    
    <td>
      Kasus domain (404, 500) yang perlu UI jelas
    </td>
    
    <td>
      Operasi yang diketahui bisa gagal
    </td>
  </tr>
</tbody>
</table>

Pemakaian berlapis yang disarankan: `try/catch` untuk operasi yang bisa ditangani lokal → error boundary per region → errorHandler global sebagai jaring pengaman + titik lapor → error.vue untuk UX akhir.

## Quick Reference

```ts
// ── Global (vanilla Vue) — set SEBELUM mount ─────────────────────
app.config.errorHandler = (err, instance, info) => { /* ... */ }
app.config.warnHandler  = (msg, instance, trace) => { /* dev only */ }
app.config.performance = true // dev only: marks di Performance panel
app.config.throwUnhandledErrorInProduction = false // default

// ── Nuxt: plugin universal ───────────────────────────────────────
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.config.errorHandler = (err, instance, info) => { /* ... */ }
  nuxtApp.hook('vue:error', (err, instance, info) => { /* multi-listener */ })
  nuxtApp.hook('app:error', (err) => { /* startup / fatal */ })
})

// ── Guard debug-only code ────────────────────────────────────────
if (import.meta.dev) debugger
if (import.meta.server) /* code SSR */ if (import.meta.client) /* code CSR */

// ── Component-level ──────────────────────────────────────────────
onErrorCaptured((err, instance, info) => {
  // return false → stop propagasi ke parent + global handler
})

// ── Nuxt error domain ────────────────────────────────────────────
throw createError({ status: 404, statusText: 'Not Found' }) // server → error page
throw createError({ status: 500, fatal: true }) // client → full-screen juga
showError({ status: 500, statusText: 'Server Error' }) // dari mana pun (client)
await clearError({ redirect: '/' })

// ── Timing ───────────────────────────────────────────────────────
await nextTick() // tunggu patch DOM sebelum assert/inspeksi
console.time('label'); /* ... */ console.timeEnd('label')
performance.mark('a'); /* ... */ performance.mark('b')
performance.measure('m', 'a', 'b')

// ── Info values (development) ────────────────────────────────────
// 'setup function' | 'render function' | 'mounted hook' | 'watcher callback'
// | 'component event handler' | 'directive hook' | 'async component loader' | ...
// Production: 'https://vuejs.org/error-reference/#runtime-<kode>'
```

## Best Practices

1. **Reproduksi dulu, instrumentasi kedua** —kecilkan kasus sebelum menambah log/breakpoint (A.2); repro minimal sering langsung menunjukkan penyebab.
2. **Isolasi runtime** — tentukan dulu server atau client yang bermasalah (prefix log `[ssr]`/`[csr]`, `import.meta.server`/`import.meta.client`) sebelum menelusuri logika.
3. **Pasang errorHandler global di plugin universal Nuxt** — satu sink untuk reporting + toast; ingat Vue sudah menyerahkan log ke handler (D.3, pitfall 1).
4. **Jangan pernah menelan error diam-diam** — setiap handler/boundary yang `return false` harus menampilkan fallback atau melapor; setiap log group wajib berisi err object asli.
5. **Bersihkan warning, jangan sembunyikan** — `warnHandler` hanya untuk denylist sementara berstempel waktu (E.2); target akhir console dev yang bersih dari warning.
6. **debugger dan log sensitif wajib ber-guard** — `import.meta.dev` untuk debug code; redaksi PII di semua logging (G.4).
7. **Verifikasi fix dengan test** — bug yang sudah diperbaiki tanpa regression test adalah bug berikutnya yang menunggu (A.2 langkah 4, [vue-testing](/concepts/learning/vue-testing)).
8. **Baca timeline sebelum mengoptimasi** — jangan menebak bottleneck: Timeline DevTools / Performance panel dulu, optimasi kemudian ([vue-performance](/concepts/learning/vue-performance)).
9. **Sourcemap untuk stack production** — tanpa sourcemap, `info` kode pendek + stack minified nyaris tak terbaca di laporan user (D.2).
10. **Debugging dua runtime untuk fitur SSR** — setiap fix yang menyentuh setup/componen universal diuji di mode dev Nuxt (SSR on) sekaligus di lingkungan target; kegagalan hydration hanya muncul di mode SSR (bagian C.3, [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins)).

## Catatan Nuxt/SSR

- **Plugin universal adalah tempat konfigurasi app-level** — `errorHandler`, `warnHandler`, dan hook `vue:error` dipasang di plugin yang berjalan **di server (SSR request) dan di client (hydration)**; kesalahan menaruhnya di file client-only membuat error SSR tidak pernah terlihat.
- **Dua console, dua kebenaran** — log komponen saat SSR muncul di terminal dev server (per request), log client di DevTools. Membaca console browser lalu menyimpulkan "log tidak jalan" adalah kesalahan interpretasi paling umum di Nuxt.
- **Hydration adalah jembatan yang bisa patah** — mismatch bukan hanya warning kosmetik: Vue mengganti node; boundary/pins yang Anda lihat di DevTools adalah state client pasca-koreksi. Selalu samakan input render server dan client (C.3).
- **Error timing berbeda antar runtime** — error di plugin server terjadi sebelum HTML dikirim (belum ada DevTools); gunakan `app:error`, terminal, dan error.vue untuk fase itu ([error-handling](/concepts/learning/error-handling), [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins)).
- **createError punya dua perilaku** — server: error page; client: exception biasa kecuali `fatal: true`. Saat debugging "kenapa tidak muncul error page", cek dulu runtime dan flag `fatal` (bagian F).
- **Chunk loading error** — setelah deploy baru, chunk URL lama basi; Nuxt menangani dengan hard reload otomatis; atur `experimental.emitRouteChunkError` (`false` | `manual`) bila ingin mengelola sendiri (docs Nuxt error-handling).
- **Nitro error terpisah dari Vue** — error di `server/` (API routes, server middleware) tidak melewati `errorHandler` Vue; tangani via `createError` di route handler atau Nitro hooks — jangan berharap global Vue handler menangkapnya.
- **DevTools = lensa client** — Vue DevTools tidak terhubung ke proses Node SSR; untuk server gunakan log + Nuxt hooks (B.6).

## Sumber

URL berikut diverifikasi (fetch) saat penulisan halaman ini:

- [https://vuejs.org/api/application](https://vuejs.org/api/application) — Application API: `app.config`, `errorHandler`, `warnHandler`, `performance`, `throwUnhandledErrorInProduction` (catatan: `performanceTimestamps` TIDAK ada di API saat ini)
- [https://vuejs.org/api/application#app-config-errorhandler](https://vuejs.org/api/application#app-config-errorhandler) — signature, sumber error, default dev (rethrow)/prod (log), `info` kode pendek di production
- [https://vuejs.org/api/application#app-config-warnhandler](https://vuejs.org/api/application#app-config-warnhandler) — signature `(msg, instance, trace)`, dev-only, rekomendasi hanya untuk sesi debug
- [https://vuejs.org/guide/scaling-up/tooling](https://vuejs.org/guide/scaling-up/tooling) — bagian Browser Devtools: component tree, state, state management events, profiling; tiga bentuk instalasi DevTools
- [https://devtools.vuejs.org/](https://devtools.vuejs.org/) — portal Vue DevTools (extension browser, Vite plugin, standalone)
- [https://devtools.vuejs.org/getting-started/features](https://devtools.vuejs.org/getting-started/features) — daftar tab/fitur: Overview, Pages, Components (edit state), Timeline, Router, Pinia, Graph, Inspector, Command Palette, multi-app
- [https://nuxt.com/docs/4.x/getting-started/error-handling](https://nuxt.com/docs/4.x/getting-started/error-handling) — `vueApp.config.errorHandler`, hook `vue:error`/`app:error`, error page, chunk errors, `useError`/`clearError`, `<NuxtErrorBoundary>` (catatan: URL tanpa versi `/docs/getting-started/error-handling` mengembalikan 404)
- [https://nuxt.com/docs/4.x/api/utils/create-error](https://nuxt.com/docs/4.x/api/utils/create-error) — parameter, perilaku server vs client, `fatal`, `cause` (dev-only), penggunaan di API routes
- [https://vuejs.org/guide/essentials/reactivity-fundamentals](https://vuejs.org/guide/essentials/reactivity-fundamentals) — ref/reactive, trap reaktivitas, DOM update timing/`nextTick` (dasar debugging reaktivitas)
- [https://vuejs.org/error-reference/](https://vuejs.org/error-reference/) — pemetaan kode error production (dirujuk Application API)

Gagal diverifikasi (404, dihapus dari docs): `https://vuejs.org/guide/scaling-up/debugging.html` (chapter roadmap #72; materi terkini di Tooling guide + docs Vue DevTools di atas).

## Related

- [error-handling](/concepts/learning/error-handling) — pembahasan lengkap #73: propagasi, async caveats, production strategy, Nuxt error utils
- [vue-performance](/concepts/learning/vue-performance) — #70–71: pengukuran & optimasi performa; tujuan logika `app.config.performance`
- [vue-testing](/concepts/learning/vue-testing) — #74: verifikasi fix dengan Vitest; regression test sebagai penutup siklus debugging
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — tracking/trigger, limitasi `reactive()`, `nextTick` — akar banyak "UI tidak update"
- [composition-api](/concepts/learning/composition-api) — fase setup, timing lifecycle, scope cleanup saat men-debug hook
- [nuxt-routing-middleware](/concepts/learning/nuxt-routing-middleware) — urutan middleware, redirect loop, guard navigation
- [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) — lifecycle SSR/Nuxt plugins, hydration payload, tempat konfigurasi app-level
- [pinia-state-management](/concepts/learning/pinia-state-management) — debugging state global via tab Pinia, `$subscribe`/`$onAction` sebagai instrumen
- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — pola fetch + error state; hubungan dengan unhandled async error
- [axios-interceptors](/concepts/learning/axios-interceptors) — menangkap error HTTP terpusat di interceptor
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — kapan hook dipanggil, konteks `info` untuk error per hook
- [template-compilation](/concepts/learning/template-compilation) — peringatan compile-time vs runtime; production build stripping
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #72–73 dari 82 topik (seksi 5. Rendering & 6. App Configurations)
