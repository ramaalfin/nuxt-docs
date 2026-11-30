# VueUse — pustaka composable utilitas

> **Urutan baca**: #78 vueuse dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13i. Utilities (Tahap 4). #77 cypress adalah gap (ditutup Tahap 5) sehingga dilewati.
> Sebelumnya: #74–76 testing → [vue-testing](/concepts/learning/vue-testing) · Berikutnya: #79–80 vitepress & create-vue (gap) → [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa perlu VueUse, bukan menulis utilitas sendiri?**
Karena composable kecil yang "satu menit jadi" itu — debounce, escape handler,
dark mode, storage — kalau ditulis sendiri di tiap proyek, bug lamanya ikut
terbawa dan perbaikannya tidak menyebar. VueUse adalah kumpulan composable
sudah teruji oleh banyak pengguna, dengan perilaku edge-case yang sudah
dipikirkan (maka itu `useDebounceFn` dipakai di AskVue untuk pencarian
topik). Anggap seperti kotak perkakas standar sebelum merakit sendiri.

VueUse adalah pustaka *composable* utilitas untuk Vue 3: bukan framework, bukan UI library, melainkan kumpulan fungsi kecil berbasis Composition API yang menyelesaikan satu masalah mikro (debounce, listener event, storage, observer, judul dokumen) dengan API yang konsisten dan otomatis dibersihkan saat scope komponen habis. Halaman ini menutup topik #78 di bagian **G. Performance & Quality**: apa itu VueUse, anatomi pemakaian, fungsi-fungsi inti yang relevan untuk AskVue, integrasi Nuxt, pola menulis composable ala VueUse, rencana praktik Tahap 4, lalu pitfall/perbandingan/quick reference.

Struktur halaman:

<table>
<thead>
  <tr>
    <th>
      Bagian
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
      Apa itu VueUse: definisi, paket, kategori, skala, kenapa populer
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      Anatomi: <code>
        useX(...)
      </code>
      
       → <code>
        Ref(s)
      </code>
      
      , <code>
        MaybeRefOrGetter
      </code>
      
      , cleanup, SSR-safety
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      Fungsi inti AskVue: <code>
        useDebounceFn
      </code>
      
      , <code>
        useEventListener
      </code>
      
      , <code>
        useIntersectionObserver
      </code>
      
      , <code>
        useStorage
      </code>
      
      , <code>
        useTitle
      </code>
      
      , tambalan
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      Integrasi Nuxt: module <code>
        @vueuse/nuxt
      </code>
      
      , kapan import manual, komposisi dgn Pinia
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      Menulis composable ala VueUse sendiri: <code>
        toValue
      </code>
      
      , <code>
        tryOnScopeDispose
      </code>
      
      , <code>
        useDebounce
      </code>
      
       custom
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      Praktik AskVue: rencana penggantian kode manual di Tahap 4
    </td>
  </tr>
  
  <tr>
    <td>
      —
    </td>
    
    <td>
      Pitfall, Perbandingan, Quick Reference, Best Practices, Catatan Nuxt/SSR, Sumber, Related
    </td>
  </tr>
</tbody>
</table>

## A. Apa itu VueUse

### A.1 Definisi resmi

Dua kalimat pembuka dari dokumentasi resmi:

- Halaman [Get Started](https://vueuse.org/guide/): *"VueUse is a collection of utility functions based on Composition API."*
- Halaman utama [vueuse.org](https://vueuse.org/): tagline *"Collection of Essential Vue Composition Utilities"* — didahului asumsi *"We assume you are already familiar with the basic ideas of Composition API"*.

Jadi prasyarat membaca VueUse adalah pemahaman [composition-api](/concepts/learning/composition-api): `ref`, `computed`, `watch`, lifecycle, dan pola composable. VueUse tidak mengajarkannya — VueUse *memakai* pola itu ratusan kali sampai konsisten.

Lisensi **MIT** (footer setiap halaman: *"Released under the MIT License"*, © 2020–PRESENT Anthony Fu and VueUse contributors). Versi terpasang saat diverifikasi: **v15.0.0** (dropdown versi di header docs); catatan penting di halaman Get Started: **"From v12.0, VueUse no longer supports Vue 2. Please use v11.x for Vue 2 support."**

### A.2 Skala dan kategori

Angka resmi dari halaman utama: **"200+ functions for you to choose from"** (bukan 300+; tulis "200+" atau "ratusan" bila tidak menyebut angka).

Kategori diambil dari navigasi `/functions` docs:

<table>
<thead>
  <tr>
    <th>
      Grup
    </th>
    
    <th>
      Kategori (tautan <code>
        /functions#category=…
      </code>
      
      )
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Core
      </strong>
    </td>
    
    <td>
      State, Elements, Browser, Sensors, Network, Animation, Component, Watch, Reactivity, Array, Time, Utilities
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Add-ons
      </strong>
    </td>
    
    <td>
      Electron, Firebase, Head, Integrations, Math, Motion, Router, RxJS, SchemaOrg, Sound
    </td>
  </tr>
</tbody>
</table>

Yang dipakai AskVue semuanya dari **Core**; add-on relevan hanya `@Integrations` (`useFuse`, `useFocusTrap`, `useAxios`, …) dan `@Router` (`useRouteParams`, `useRouteQuery`) — keduanya di luar cakupan Tahap 4.

### A.3 Paket yang dikirim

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
      Contoh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        @vueuse/core
      </code>
    </td>
    
    <td>
      paket utama; seluruh fungsi Core + re-export Shared
    </td>
    
    <td>
      <code>
        import { useEventListener } from '@vueuse/core'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @vueuse/shared
      </code>
    </td>
    
    <td>
      utilitas reaktivitas/generik yang dipakai Core
    </td>
    
    <td>
      <code>
        toValue
      </code>
      
      , <code>
        refDebounced
      </code>
      
      , <code>
        debounceFilter
      </code>
      
      , <code>
        tryOnScopeDispose
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @vueuse/components
      </code>
    </td>
    
    <td>
      <strong>
        directive
      </strong>
      
       versi composable
    </td>
    
    <td>
      <code>
        vIntersectionObserver
      </code>
      
      , <code>
        vIntersectionObserver="[cb, { root }]"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @vueuse/integrations
      </code>
    </td>
    
    <td>
      jembatan ke pustaka pihak ketiga
    </td>
    
    <td>
      <code>
        useFuse
      </code>
      
      , <code>
        useFocusTrap
      </code>
      
      , <code>
        useAxios
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @vueuse/router
      </code>
    </td>
    
    <td>
      kompatibilitas router
    </td>
    
    <td>
      <code>
        useRouteParams
      </code>
      
      , <code>
        useRouteQuery
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @vueuse/nuxt
      </code>
    </td>
    
    <td>
      auto-import untuk Nuxt
    </td>
    
    <td>
      module di <code>
        nuxt.config
      </code>
      
       (bagian D)
    </td>
  </tr>
</tbody>
</table>

Instalasi (dari halaman Get Started): `npm i @vueuse/core`. Varian CDN tanpa bundler: dua `<script>` unpkg (`@vueuse/shared` lalu `@vueuse/core`) yang mengekspos `window.VueUse`.

*Catatan path docs*: fungsi `useDebounceFn` dan `useThrottleFn` didokumentasikan di `/shared/…`, sisanya di `/core/…`; keduanya tetap diimpor dari `@vueuse/core`. Halaman `useTitle` ada di `/core/useTitle/` dengan kategori **Browser** (bukan Shared).

### A.4 Kenapa populer (klaim dari halaman utama docs)

<table>
<thead>
  <tr>
    <th>
      Klaim docs
    </th>
    
    <th>
      Konsekuensi praktis
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <em>
        "Fully tree shakeable — only take what you want"
      </em>
    </td>
    
    <td>
      hanya fungsi yang disentuh kode yang masuk bundle → mendukung sasaran bundle <a href="/concepts/learning/vue-performance">
        vue-performance
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <em>
        "Type Strong — written in TypeScript, with full TS docs"
      </em>
    </td>
    
    <td>
      tiap halaman fungsi memuat <code>
        Type Declarations
      </code>
      
      ; return type terbaca di editor
    </td>
  </tr>
  
  <tr>
    <td>
      <em>
        "Flexible — passing refs as arguments, fully customizable, configurable event filters and targets"
      </em>
    </td>
    
    <td>
      opsi bisa berupa ref/getter, filter event bisa ditukar (bagian C.6)
    </td>
  </tr>
  
  <tr>
    <td>
      <em>
        "SSR Friendly — works perfectly with server-side rendering/generation"
      </em>
    </td>
    
    <td>
      aman dipakai di Nuxt, <strong>
        dengan catatan per-fungsi
      </strong>
      
       (tabel B.5)
    </td>
  </tr>
  
  <tr>
    <td>
      <em>
        "Interactive demos"
      </em>
    </td>
    
    <td>
      tiap halaman fungsi punya demo + tombol <em>
        playground
      </em>
    </td>
  </tr>
  
  <tr>
    <td>
      Halaman <code>
        Export Size
      </code>
      
       di tiap fungsi
    </td>
    
    <td>
      ukuran terukur: <code>
        useEventListener
      </code>
      
       524 B, <code>
        useDebounceFn
      </code>
      
       526 B, <code>
        useIntersectionObserver
      </code>
      
       642 B, <code>
        useTitle
      </code>
      
       929 B, <code>
        useMediaQuery
      </code>
      
       1,13 kB, <code>
        useWindowSize
      </code>
      
       1,46 kB, <code>
        useStorage
      </code>
      
       1,99 kB, <code>
        createSharedComposable
      </code>
      
       263 B
    </td>
  </tr>
</tbody>
</table>

Ukuran per-fungsi itulah alasan VueUse masuk bagian *Performance & Quality*: biaya menambah satu utilitas ≈ ratusan byte, sementara utilitas tulis-sendiri menambah baris yang harus dirawat dan diuji ([vue-testing](/concepts/learning/vue-testing)).

### A.5 Contoh terkecil yang bisa langsung jalan

```vue
<script setup lang="ts">
import { useEventListener, useLocalStorage, useMouse } from '@vueuse/core'

// 1. posisi kursor — ref berisi objek, di-unwrap otomatis di template
const { x, y } = useMouse()

// 2. state persisten lokal yang reaktif
const name = useLocalStorage('my-storage-name', { name: 'Apple', color: 'red' })

// 3. listener yang dilepas sendiri saat komponen dilepas
useEventListener('resize', (evt) => {
  console.log(evt)
})
</script>

<template>
  <div>pos: {{ x }}, {{ y }}</div>
  <div>{{ name.name }} — {{ name.color }}</div>
</template>
```

## B. Anatomi Pemakaian

### B.1 Pola dasar: `useX(options) -> Ref(s)`

Setiap fungsi VueUse dipanggil **di dalam setup()/<script setup>** (atau di composable lain), menerima argumen campuran nilai/ref/getter/opsi, lalu mengembalikan salah satu dari empat bentuk:

<table>
<thead>
  <tr>
    <th>
      Bentuk return
    </th>
    
    <th>
      Contoh fungsi
    </th>
    
    <th>
      Cara memakai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        Ref
      </code>
      
       tunggal
    </td>
    
    <td>
      <code>
        useStorage
      </code>
      
      , <code>
        useTitle
      </code>
      
      , <code>
        useMediaQuery
      </code>
      
      , <code>
        refDebounced
      </code>
    </td>
    
    <td>
      <code>
        title.value = 'Halo'
      </code>
      
      ; di template <code>
        {{ title }}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Objek berisi ref
    </td>
    
    <td>
      <code>
        useMouse
      </code>
      
      , <code>
        useWindowSize
      </code>
      
      , <code>
        useIntersectionObserver
      </code>
      
       (<code>
        isSupported
      </code>
      
      , <code>
        isActive
      </code>
      
      , <code>
        pause
      </code>
      
      , <code>
        resume
      </code>
      
      , <code>
        stop
      </code>
      
      )
    </td>
    
    <td>
      destructure: <code>
        const { width, height } = useWindowSize()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Fungsi + properti
    </td>
    
    <td>
      <code>
        useDebounceFn
      </code>
      
      , <code>
        useThrottleFn
      </code>
    </td>
    
    <td>
      <code>
        debounced.cancel()
      </code>
      
      , <code>
        debounced.flush()
      </code>
      
      , <code>
        debounced.isPending.value
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Fungsi cleanup
    </td>
    
    <td>
      <code>
        useEventListener
      </code>
    </td>
    
    <td>
      <code>
        const off = useEventListener(...); off()
      </code>
    </td>
  </tr>
</tbody>
</table>

Beberapa composable juga punya bentuk **opsional**: `useNow({ controls: true })` menambahkan `pause`/`resume` pada return (lihat halaman [Configurations](https://vueuse.org/guide/config) bagian *Custom Scheduler*).

Empat bentuk return dalam satu berkas yang bisa langsung dijalankan:

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import {
  useDebounceFn,
  useEventListener,
  useIntersectionObserver,
  useStorage,
  useWindowSize,
} from '@vueuse/core'

/* 1. Ref tunggal */
const fontSize = useStorage('demo-font-size', 14)

/* 2. Objek berisi ref + kontrol */
const { width, height } = useWindowSize()
const sentinel = useTemplateRef<HTMLElement>('sentinel')
const { isSupported, isActive, stop } = useIntersectionObserver(sentinel, ([entry]) => {
  if (entry?.isIntersecting) stop()
})

/* 3. Fungsi + properti bawaan */
const applySearch = useDebounceFn((v: string) => console.log(v), 250)

/* 4. Fungsi cleanup */
const offResize = useEventListener('resize', () => console.log(width.value))

const query = ref('')
</script>

<template>
  <input v-model="query" @input="applySearch(query)" />
  <p>{{ width }} x {{ height }} — font {{ fontSize }}</p>
  <span v-if="isSupported && isActive">mengamati…</span>
  <div ref="sentinel" />
  <button @click="offResize">lepas listener resize</button>
</template>
```

### B.2 `MaybeRefOrGetter` + `toValue`: kenapa `count` boleh ref atau biasa

Signatur `useDebounceFn` dari halaman docs:

```ts
export declare function useDebounceFn<T extends FunctionArgs>(
  fn: T,
  ms?: MaybeRefOrGetter<number>,
  options?: DebounceFilterOptions,
): UseDebounceFnReturn<T>
```

`MaybeRefOrGetter<number>` berarti tiga bentuk diterima **sama saja**:

```ts
const delay = ref(300)          // Ref<number>
const getDelay = () => 300      // getter
useDebounceFn(fn, delay)        // Ref      -> ok
useDebounceFn(fn, getDelay)     // getter   -> ok
useDebounceFn(fn, 300)          // literal  -> ok
```

Di dalam, VueUse menyeragamkan semuanya dengan `toValue()` — helper yang mengembalikan `x.value` bila ref, memanggil `x()` bila getter, atau mengembalikan `x` apa adanya. Konsekuensinya: **argumen yang berupa ref/getter ikut bereaksi** (nilai delay bisa berubah di runtime tanpa memanggil ulang composable), sedangkan argumen mentah dibaca sekali.

Karena Vue 3.5 mengekspor tipe `MaybeRefOrGetter` sendiri, perubahan tipe VueUse v12.8.0 (`feat(types): deprecate MaybeRef and MaybeRefOrGetter in favor of Vue's native`) hanya berarti: tipe yang sama, sumber impor yang berbeda. Praktik penulisan tetap identik dengan gaya composable di wiki ini — terima `MaybeRefOrGetter<T>`, nilai di dalam dengan `toValue`.

```vue
<script setup lang="ts">
import { ref, toValue } from 'vue'
import { useDebounceFn } from '@vueuse/core'

const props = defineProps<{ delayMs: number }>()
const query = ref('')

// props.delayMs adalah number biasa; tetap dibungkus getter agar
// perubahan props ikut terbaca oleh fungsi yang membaca "delay"
const applySearch = useDebounceFn(
  () => console.log('cari:', query.value),
  () => toValue(props.delayMs),
)
</script>
```

### B.3 Return: ref di-unwrap di template, `.value` di script

Aturannya identik dengan [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — VueUse tidak mengubah apa pun:

```vue
<script setup lang="ts">
import { useStorage, useWindowSize } from '@vueuse/core'

const dark = useStorage('askvue-theme-dark', false)
const { width } = useWindowSize()

console.log(dark.value)   // script: WAJIB .value
console.log(width.value)
</script>

<template>
  <p>{{ dark }}</p>       <!-- template: otomatis unwrap -->
  <p>lebar: {{ width }}</p>
  <button @click="dark = !dark">toggle</button>   <!-- assignment juga auto-unwrap -->
</template>
```

Yang berbeda dari composable biasa: **return VueUse tidak perlu di-return/di-expose** — ia sudah berupa ref yang bisa langsung dipakai di template, dan nama boleh di-rename saat destructure (`const { width: w } = useWindowSize()`).

### B.4 Cleanup otomatis saat scope habis

Fungsi yang memanfaatkan resource browser memakai helper internal `tryOnScopeDispose` (kategori Component di docs) yang mendaftarkan callback bersih-bersih ke *effect scope* pemilik. Tertulis eksplisit di halaman `useIntersectionObserver`:

> *"The observer is disconnected automatically via tryOnScopeDispose when the component or effect scope that created it is disposed, so in most cases you don't need to call stop yourself."*

Begitu pula `useEventListener` (*"removeEventListener automatically on unmounted"*) dan `useTitle` (`restoreOnUnmount` mengembalikan judul dokumen ke nilai awal saat unmount). Ini adalah versi "gratis" dari pola manual di [lifecycle-hooks](/concepts/learning/lifecycle-hooks):

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useEventListener } from '@vueuse/core'

const modalOpen = ref(false)

/* --- versi manual: sama seperti pola di AskVue untuk timer --- */
function onKey(e: KeyboardEvent) { if (e.key === 'Escape') modalOpen.value = false }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))

/* --- versi VueUse: satu baris, otomatis ikut scope komponen --- */
useEventListener(document, 'keydown', (e) => {
  if (e.key === 'Escape') modalOpen.value = false
})
</script>
```

Perbedaan nyata muncul ketika composable dipanggil **bukan** dari scope komponen (mis. di dalam plugin Nuxt atau `effectScope` sendiri): tanpa pemilik, `tryOnScopeDispose` tidak menempel ke mana pun. Batasan sejenis untuk composable di plugin dibahas di [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins).

VueUse tetap bisa dipakai dari Options API selama lewat `setup()` — kuncinya `return` yang benar:

```vue
<script lang="ts">
import { defineComponent, ref } from 'vue'
import { useDebounceFn, useLocalStorage } from '@vueuse/core'

export default defineComponent({
  setup() {
    const query = ref('')
    const dark = useLocalStorage('demo-dark', false)

    const applySearch = useDebounceFn((v: string) => console.log('cari:', v), 250)

    return { query, dark, applySearch }   // ref & fungsi sama-sama harus di-return
  },
})
</script>

<template>
  <input v-model="query" @input="applySearch(query)" />
  <button @click="dark = !dark">mode gelap</button>
</template>
```

Begitu pula ketika mengekstrak logika ke `effectScope` sendiri (mis. di plugin utilitas), scope yang dibuat manual menjadi pemilik resource dan wajib di-`stop()`:

```ts
import { effectScope } from 'vue'
import { useEventListener } from '@vueuse/core'

const scope = effectScope()
scope.run(() => {
  useEventListener('resize', () => console.log('resize'))  // dibersihkan saat scope.stop()
})

scope.stop()   // removeEventListener terpanggil di sini
```

### B.5 Tabel SSR: mana yang aman, mana yang harus dijaga

Klaim umum docs (*"SSR Friendly"*) berarti fungsi **tidak melempar error sembarangan di server**, bukan berarti semuanya bekerja penuh di server. Verifikasi per kasus:

<table>
<thead>
  <tr>
    <th>
      Fungsi
    </th>
    
    <th>
      Perilaku di server
    </th>
    
    <th>
      Bukti
    </th>
    
    <th>
      Praktik Nuxt
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        useStorage
      </code>
    </td>
    
    <td>
      <strong>
        aman (degradasi diam)
      </strong>
      
      : bila <code>
        storage
      </code>
      
       tidak ada, fungsi langsung <code>
        return data
      </code>
      
       — ref berisi <em>
        default
      </em>
      
      , tanpa baca/tulis apa pun
    </td>
    
    <td>
      source: <code>
        if (!storage) return data
      </code>
      
      ; fallback <code>
        defaultWindow?.localStorage
      </code>
    </td>
    
    <td>
      aman dipanggil di <code>
        <script setup>
      </code>
      
      ; nilai terisi setelah hydrate → pertimbangkan <code>
        initOnMounted: true
      </code>
      
       agar tidak ada <em>
        flash
      </em>
      
       beda nilai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useEventListener
      </code>
      
       (target default)
    </td>
    
    <td>
      <strong>
        aman-bisu
      </strong>
      
      : target diambil dari <code>
        defaultWindow
      </code>
      
       yang di server <code>
        undefined
      </code>
      
      , lalu difilter (<code>
        [defaultWindow].filter(e => e != null)
      </code>
      
      ) sehingga tidak ada listener
    </td>
    
    <td>
      source + docs
    </td>
    
    <td>
      aman
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useEventListener(document, …)
      </code>
      
       / <code>
        useEventListener(window, …)
      </code>
    </td>
    
    <td>
      <strong>
        bisa error
      </strong>
      
      : identifier <code>
        document
      </code>
      
      /<code>
        window
      </code>
      
       dievaluasi saat setup, di Node melempar <code>
        document is not defined
      </code>
    </td>
    
    <td>
      docs: <em>
        "you might get errors (like <code>
          document is not defined
        </code>
        
        ) … put the logic inside <code>
          onMounted
        </code>
        
        "
      </em>
    </td>
    
    <td>
      bungkus <code>
        onMounted
      </code>
      
      , atau pakai target default, atau pakai suffix <code>
        .client.vue
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useIntersectionObserver
      </code>
    </td>
    
    <td>
      <strong>
        aman
      </strong>
      
      : ketersediaan dicek <code>
        useSupported(() => window && 'IntersectionObserver' in window)
      </code>
      
       → <code>
        isSupported = false
      </code>
      
       di server, observer tidak dibuat
    </td>
    
    <td>
      source
    </td>
    
    <td>
      aman; jangan mengharapkan callback terpanggil saat SSR
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useTitle
      </code>
    </td>
    
    <td>
      <strong>
        tidak kompatibel
      </strong>
      
       — docs menaruh WARNING: <em>
        "This composable isn't compatible with SSR."
      </em>
      
      ; source: <em>
        "Your value will be applied only on client-side"
      </em>
    </td>
    
    <td>
      docs + source
    </td>
    
    <td>
      di Nuxt pakai <code>
        useHead
      </code>
      
      /<code>
        useSeoMeta
      </code>
      
       (lihat <a href="/concepts/learning/nuxt-ssr-plugins">
        nuxt-ssr-plugins
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useWindowSize
      </code>
      
      , <code>
        useMediaQuery
      </code>
    </td>
    
    <td>
      keduanya bergantung <code>
        window
      </code>
      
      /<code>
        matchMedia
      </code>
      
       lewat <code>
        ConfigurableWindow
      </code>
      
       → nilai awal server (<code>
        Infinity
      </code>
      
      /<code>
        false
      </code>
      
      ) berbeda dari client
    </td>
    
    <td>
      docs
    </td>
    
    <td>
      render nilai sensitif-lebar setelah mount atau <code>
        <ClientOnly>
      </code>
    </td>
  </tr>
</tbody>
</table>

## C. Fungsi Inti yang Relevan untuk AskVue

Semua contoh di bias `<script setup>` dan memakai impor eksplisit dari `@vueuse/core` (di Nuxt dengan module, impor ini bisa hilang — lihat bagian D).

### C.1 `useDebounceFn` — ganti `setTimeout` manual pencarian topik

**Sintaks**

```ts
useDebounceFn(fn, ms?, options?): UseDebounceFnReturn<T>
// ms: MaybeRefOrGetter<number>, options: DebounceFilterOptions
// DebounceFilterOptions = { maxWait?: MaybeRefOrGetter<number>, rejectOnCancel?: boolean }
```

**Perilaku** (semua dari halaman `/shared/useDebounceFn/`):

- `fn` dipanggil setelah `ms` berlalu tanpa panggilan baru (mode tunggu-belakang; **tidak ada opsi leading/trailing** — hanya `useThrottleFn` yang punya `trailing`/`leading`, keduanya default `true`).
- `maxWait` — "If no invocation after 5000ms due to repeated input, the function will be called anyway" → jaminan eksekusi meski input terus berdatangan.
- Return **bukan janji biasa**: `debouncedFn()` menghasilkan `Promise` yang memecah dengan nilai kembalian `fn`; **tidak di-reject** saat dibatalkan kecuali `rejectOnCancel: true`.
- Properti: `debounced.cancel()`, `debounced.flush()` (eksekusi penundaan sekarang), `debounced.isPending` (`Readonly<Ref<boolean>>`) — ketiganya **baru ada sejak v14.4.0** (`feat: add flush and isPending to filter system`).

**Sebelum (kode AskVue nyata di app/pages/chat.vue)**

```vue
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { topics } from '~/utils/topics'

const query = ref('')
const searchTerm = ref('')

const filteredTopics = computed(() => {
  const term = searchTerm.value.trim().toLowerCase()
  if (!term) return topics
  return topics.filter((t) => t.title.toLowerCase().includes(term))
})

/* debounce manual: timer harus dideklarasikan, dibersihkan, dan dibatalkan tangan */
let debounceTimer: ReturnType<typeof setTimeout> | undefined
watch(query, (next) => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => { searchTerm.value = next }, 250)
})
onBeforeUnmount(() => clearTimeout(debounceTimer))
</script>
```

**Sesudah (Tahap 4)**

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import { topics } from '~/utils/topics'

const query = ref('')
const searchTerm = ref('')

const filteredTopics = computed(() => {
  const term = searchTerm.value.trim().toLowerCase()
  if (!term) return topics
  return topics.filter((t) => t.title.toLowerCase().includes(term))
})

/* tanpa variabel timer, tanpa clearTimeout di unmount —
   penundaan hidup di dalam composable dan dibersihkan ikut scope */
const applySearch = useDebounceFn((next: string) => {
  searchTerm.value = next
}, 250)
</script>

<template>
  <input v-model="query" @input="applySearch(query)" />
  <ul>
    <li v-for="t in filteredTopics" :key="t.slug">{{ t.title }}</li>
  </ul>
</template>
```

Varian lain untuk pola yang sama:

```vue
<script setup lang="ts">
import { watch } from 'vue'
import { refDebounced, useDebounceFn, useThrottleFn, watchDebounced } from '@vueuse/core'

const query = ref('')
const slowQuery = refDebounced(query, 300)          // Ref yang tertunda 300ms

watchDebounced(query, (v) => console.log('cari', v), { debounce: 300, immediate: true })
watch(query, (v) => console.log('cari', v), { debounce: 300 }) // alias berbasis filter

// scroll/resize: rate-limit, bukan tunda-belakang
const onScroll = useThrottleFn(() => console.log('raf'), 100, true, true) // trailing, leading

// jaminan eksekusi walau user mengetik terus-menerus
const saveDraft = useDebounceFn(() => console.log('simpan'), 400, { maxWait: 2000 })
</script>
```

Komponen pencarian yang siap dipakai (indikator `isPending`, tombol batal, Enter memaksa `flush`):

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import { topics } from '~/utils/topics'

const query = ref('')
const searchTerm = ref('')

const results = computed(() => {
  const term = searchTerm.value.trim().toLowerCase()
  if (!term) return topics
  return topics.filter((t) => t.title.toLowerCase().includes(term))
})

const applySearch = useDebounceFn((v: string) => {
  searchTerm.value = v
}, 250)

function onInput() {
  applySearch(query.value)
}

function onEnter() {
  applySearch.flush()        // langsung eksekusi penundaan (mis. user menekan Enter)
}

function onCancel() {
  applySearch.cancel()       // batalkan pencarian yang belum jalan
  query.value = ''
  searchTerm.value = ''
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <input
      v-model="query"
      type="search"
      placeholder="cari topik…"
      @input="onInput"
      @keydown.enter="onEnter"
      @keydown.esc="onCancel"
    />
    <p aria-live="polite">
      <span v-if="applySearch.isPending.value">menunggu…</span>
      <span v-else>{{ results.length }} topik</span>
    </p>
    <ul>
      <li v-for="t in results" :key="t.slug">{{ t.title }}</li>
    </ul>
  </div>
</template>
```

### C.2 `useEventListener` — auto-cleanup untuk `keydown` Escape (modal)

**Sintaks** (tujuh overload, ringkasan dari `Type Declarations`):

```ts
useEventListener(target?, event, listener, options?)
// target : Window | Document | ShadowRoot | HTMLElement | ref/getter/array — default window
// event  : MaybeRefOrGetter<Arrayable<K>>  (boleh array: ['mouseenter', 'mouseleave'])
// listener: MaybeRef<Arrayable<fn>>
// options: MaybeRefOrGetter<boolean | AddEventListenerOptions>  ({ passive, capture, once })
// return : Fn  — fungsi cleanup manual
```

**Perilaku** (halaman `/core/useEventListener/`): mendaftarkan `addEventListener` untuk target yang diberikan dan `removeEventListener` otomatis saat unmount; target boleh berupa **ref** (bila berganti, listener lama dilepas dan baru dipasang); target **default window** bila argumen target dihilangkan; beberapa event dan beberapa target sekaligus menerima array.

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useEventListener } from '@vueuse/core'

/* Blok ini menyentuh document/window secara eksplisit — aman untuk halaman
   client-only; untuk halaman universal pakai pola target default / onMounted. */
const open = ref(false)
const panel = useTemplateRef<HTMLElement>('panel')

/* 1. modal: Escape menutup — taut ke teleport di [[teleport-dynamic-components]] */
useEventListener('keydown', (e) => {          // target default: window
  if (e.key === 'Escape') open.value = false
})

/* 2. target elemen yang diubah-ubah: listener ikut pindah */
useEventListener(panel, 'keydown', (e) => console.log(e.key))

/* 3. beberapa event sekaligus pada document */
useEventListener(document, ['mouseenter', 'mouseleave'], (e) => console.log(e.type))

/* 4. listener pasif untuk scroll (opsi identik dengan addEventListener) */
useEventListener(window, 'scroll', () => {}, { passive: true })

/* 5. cleanup manual bila diperlukan lebih awal */
const stopListen = useEventListener(document, 'visibilitychange', (e) => console.log(e.type))
</script>

<template>
  <button @click="open = true">buka</button>
  <Teleport to="body">
    <div v-if="open" ref="panel" role="dialog" aria-modal="true">…</div>
  </Teleport>
</template>
```

Catatan SSR dari halaman yang sama: bila komponen juga dirender di server, referensi eksplisit `document`/`window` bisa gagal (`document is not defined`) — solusi docs:

```vue
<script setup lang="ts">
import { onMounted } from 'vue'
import { useEventListener } from '@vueuse/core'

onMounted(() => {
  // onMounted hanya di client, sehingga DOM API dijamin tersedia
  useEventListener(document, 'keydown', (e) => console.log(e.key))
})
</script>
```

Untuk kasus AskVue (Escape menutup modal konfirmasi), pola yang dipakai: target default `window` + `if (e.key === 'Escape')` tanpa menyentuh `document` secara langsung.

Varian pointer (untuk interaksi drag/geser, mis. lebar sidebar) tetap memakai signature yang sama — `pointermove`/`pointerdown` hanyalah nama event biasa:

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useEventListener } from '@vueuse/core'

const track = useTemplateRef<HTMLElement>('track')
const dragging = ref(false)
const offset = ref(0)

useEventListener(track, 'pointerdown', (e) => {
  dragging.value = true
  ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
})

useEventListener(track, 'pointermove', (e) => {
  if (dragging.value) offset.value = e.clientX
}, { passive: true })

useEventListener(track, 'pointerup', () => { dragging.value = false })
useEventListener(track, 'pointercancel', () => { dragging.value = false })
</script>

<template>
  <div ref="track" class="h-8 select-none">
    posisi: {{ offset }} <span v-if="dragging">(drag)</span>
  </div>
</template>
```

### C.3 `useIntersectionObserver` — lazy load & riwayat panjang

**Sintaks**

```ts
useIntersectionObserver(target, callback, options?): UseIntersectionObserverReturn

interface UseIntersectionObserverOptions extends ConfigurableWindow {
  immediate?: boolean                       // default true — langsung observasi
  root?: MaybeComputedElementRef | Document // default undefined = viewport
  rootMargin?: MaybeRefOrGetter<string>     // default undefined
  threshold?: number | number[]             // default 0
}
// return: { isSupported: ComputedRef<boolean>, isActive: ShallowRef<boolean>,
//           pause(), resume(), stop() }   // + Pausable & Supportable
```

`target` menerima elemen, ref elemen, **atau array** target; callback menerima `IntersectionObserverEntry[]` standar.

```vue
<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'

const lastSentinel = useTemplateRef<HTMLElement>('sentinel')
const loadingOlder = shallowRef(false)

const { stop, isActive, isSupported } = useIntersectionObserver(
  lastSentinel,
  ([entry]) => {
    if (!entry?.isIntersecting) return
    loadingOlder.value = true
    // …muat halaman riwayat berikutnya…
    stop()   // observasi sekali lalu berhenti (auto-cleanup juga aktif)
  },
  { rootMargin: '200px 0px', threshold: 0.1 },
)
</script>

<template>
  <section>
    <ul><!-- daftar riwayat panjang --></ul>
    <div ref="sentinel" aria-hidden="true">
      <span v-if="isActive && isSupported">memuat…</span>
    </div>
  </section>
</template>
```

**Varian directive** — halaman yang sama menautkan versi directive dari `@vueuse/components`, relevan untuk [custom-directives](/concepts/learning/custom-directives):

```vue
<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'
import { vIntersectionObserver } from '@vueuse/components'

const root = useTemplateRef<HTMLElement>('root')
const isVisible = shallowRef(false)

function onIntersectionObserver([entry]: IntersectionObserverEntry[]) {
  isVisible.value = entry?.isIntersecting || false
}
</script>

<template>
  <div ref="root">
    <!-- binding tunggal -->
    <div v-intersection-observer="onIntersectionObserver">Hello world!</div>
    <!-- binding dengan opsi: [callback, options] -->
    <div v-intersection-observer="[onIntersectionObserver, { root }]">Hello world!</div>
  </div>
</template>
```

Perbandingan dengan `app/plugins/lazy.ts` di AskVue (directif `v-lazy` tulis-tangan): file itu mengelola `IntersectionObserver` manual, `WeakMap<Element, IntersectionObserver>` untuk cleanup, fallback bila API tidak tersedia, dan `rootMargin: '200px 0px'` — semuanya tercakup oleh `useIntersectionObserver` + directive bawaan, dengan tambahan `pause`/`resume`/`stop` dan `isSupported`. Pemindahannya memengaruhi sasaran [vue-performance](/concepts/learning/vue-performance) (lazy gambar) tanpa mengubah perilaku direktif yang sudah terpasang.

### C.4 `useStorage` — localStorage reaktif; kapan vs Pinia persisted

**Sintaks**

```ts
useStorage(key, defaults, storage?, options?): RemovableRef<T>
// key     : MaybeRefOrGetter<string>  — boleh getter (key reaktif)
// defaults: MaybeRefOrGetter<string | boolean | number | object | null>
// storage : default localStorage; boleh sessionStorage / custom StorageLike
// options : UseStorageOptions<T>
```

**Opsi** (daftar resmi di halaman docs, dengan default-nya):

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
        deep
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      pantau perubahan dalam-dalam objek/array
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        listenToStorageChanges
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      sinkron antar tab lewat event <code>
        storage
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        writeDefaults
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      tulis nilai default ke storage bila key belum ada
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        mergeDefaults
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
      
       = shallow-merge; bisa berupa fungsi <code>
        (storageValue, defaults) => T
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shallow
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      pakai <code>
        shallowRef
      </code>
      
       alih-alih <code>
        ref
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        initOnMounted
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      baru baca storage setelah mounted
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onError
      </code>
    </td>
    
    <td>
      <code>
        console.error
      </code>
    </td>
    
    <td>
      penanganan error
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flush
      </code>
    </td>
    
    <td>
      <code>
        'pre'
      </code>
    </td>
    
    <td>
      timing watch (lihat bagian C.6)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        serializer
      </code>
    </td>
    
    <td>
      otomatis per tipe
    </td>
    
    <td>
      lihat <code>
        StorageSerializers
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        eventFilter
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      bungkus tulisan dengan <code>
        debounceFilter
      </code>
      
      /<code>
        throttleFilter
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        window
      </code>
    </td>
    
    <td>
      global
    </td>
    
    <td>
      <code>
        ConfigurableWindow
      </code>
      
       (iframe/testing)
    </td>
  </tr>
</tbody>
</table>

**Serializer bawaan** (`StorageSerializers`): `string`, `number` (parseFloat), `boolean`, `object` (JSON), `map`, `set`, `date` (toISOString), `any` (raw). Penting: *default* `null` membuat VueUse tidak bisa menebak tipe → wajib pilih serializer eksplisit. Return bertipe `RemovableRef<T>` — selain `.value`, ref punya `.remove()` untuk menghapus key.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { StorageSerializers, useStorage } from '@vueuse/core'

/* 1. objek kecil: otomatis JSON.stringify/parse */
const prefs = useStorage('askvue-editor-prefs', { fontSize: 14, wrap: true })

/* 2. sessionStorage, bukan localStorage */
const draftId = useStorage('askvue-draft-id', '', sessionStorage)

/* 3. default digabung dengan isi storage (bila properti lama tidak ada) */
const sidebar = useStorage('askvue-sidebar', { open: true, width: 260 }, undefined, {
  mergeDefaults: true,
})

/* 4. key reaktif per pengguna */
const userId = ref('user-1')
const userData = useStorage(() => `user-data-${userId.value}`, { name: '' })

/* 5. serialisasi Map (default tidak bisa) */
const recentQueries = useStorage('askvue-recent', new Map<string, string>(), undefined, {
  serializer: StorageSerializers.map,
})

/* 6. tulisan diredam: maksimum sekali per 500ms (Event Filters) */
// (lihat halaman Configurations — eventFilter: throttleFilter(500))
</script>

<template>
  <label><input v-model="prefs.wrap" type="checkbox" /> wrap</label>
  <span>{{ sidebar.width }}px</span>
  <button @click="userData.name = ''">reset</button>
</template>
```

Pola aman-SSR dan pola "hapus data" dalam satu komponen (bisa langsung dijalankan; di server ref memegang default, di client terisi dari storage):

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useStorage } from '@vueuse/core'   // impor eksplisit di Nuxt (caveat D.1)

/* initOnMounted: baca storage hanya setelah mount —
   menghindari nilai pertama (default) berbeda antara server dan client */
const density = useStorage('askvue-density', 'comfortable', undefined, {
  initOnMounted: true,
  writeDefaults: false,        // jangan menulis default; key boleh "belum ada"
})

const raw = useStorage<string | null>('askvue-raw-note', null, undefined, {
  serializer: { read: v => v, write: v => v },   // 'any'-style: tanpa tebakan tipe
})

watch(density, (v) => console.log('density ->', v))

function clearNote() {
  raw.value = null
  raw.remove()                 // RemovableRef: hapus key dari storage
}
</script>

<template>
  <select v-model="density">
    <option value="compact">compact</option>
    <option value="comfortable">comfortable</option>
  </select>
  <button @click="clearNote">hapus catatan</button>
</template>
```

**Kapan useStorage vs pinia-plugin-persistedstate** (AskVue sudah memakai plugin kedua untuk store `chat`/`settings`/`user`):

<table>
<thead>
  <tr>
    <th>
      Kriteria
    </th>
    
    <th>
      <code>
        useStorage
      </code>
      
       (VueUse)
    </th>
    
    <th>
      <code>
        pinia-plugin-persistedstate
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Cakupan
    </td>
    
    <td>
      satu key → satu ref, milik satu komponen/composable
    </td>
    
    <td>
      seluruh store (atau <code>
        pick
      </code>
      
       field), lintas halaman
    </td>
  </tr>
  
  <tr>
    <td>
      Tulis
    </td>
    
    <td>
      setiap mutasi ref (bisa difilter <code>
        eventFilter
      </code>
      
      )
    </td>
    
    <td>
      otomatis saat patch state, dengan opsi serializer per store
    </td>
  </tr>
  
  <tr>
    <td>
      SSR
    </td>
    
    <td>
      baca/tulis ditunda sampai ada storage (lihat B.5)
    </td>
    
    <td>
      ada opsi <code>
        skipHydration
      </code>
      
       + plugin Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      Konfigurasi
    </td>
    
    <td>
      per pemanggilan (<code>
        writeDefaults
      </code>
      
      , <code>
        mergeDefaults
      </code>
      
      , …)
    </td>
    
    <td>
      per store (<code>
        persist: { pick: [...] }
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Tipe pemakaian
    </td>
    
    <td>
      state UI/lokal yang bukan bagian app state
    </td>
    
    <td>
      app state (<a href="/concepts/learning/pinia-state-management">
        pinia-state-management
      </a>
      
      )
    </td>
  </tr>
</tbody>
</table>

Aturan praktis AskVue: **preferensi aplikasi & entitas lintas-rute → Pinia persist**; **state satu komponen yang butuh reaktivitas lokal** (mis. draft input, preferensi panel sementara) → `useStorage`.

### C.5 `useTitle` — sinkron judul halaman (singkat)

```ts
useTitle(newTitle?, options?): Ref<string>
// options: { observe?: boolean, titleTemplate?: string | fn, document?, restoreOnUnmount? }
```

Perilawan halaman `/core/useTitle/`: judul di-set saat setup (`immediate: true`), berubah ketika ref sumber berubah, dan **judul awal direstore saat unmount** (`restoreOnUnmount` default `t => t`, bisa diberi fungsi). `titleTemplate` berupa string dengan `%s` (`'%s | My Awesome Website'`) atau fungsi `(title) => string`. Opsi `observe: true` memasang `useMutationObserver` pada elemen `<title>` agar perubahan judul dari luar terbaca — **tidak bisa digabung** dengan `titleTemplate`.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useTitle } from '@vueuse/core'

const route = useRoute()
const label = computed(() => String(route.meta.title ?? 'AskVue'))

useTitle(label, { titleTemplate: '%s | AskVue' })   // "Topik | AskVue"
</script>
```

**Peringatan docs (verbatim)**: *"This composable isn't compatible with SSR."* Nilai hanya diterapkan di client — di Nuxt jalur yang benar adalah `useHead()`/`useSeoMeta()` per route (lihat [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins)); `useTitle` hanya untuk aplikasi murni client-side atau komponen yang sudah di-mount di client.

Dua versi berdampingan untuk kasus AskVue:

```vue
<!-- app/pages/topic-[slug].vue — versi Nuxt (dirender di server & client) -->
<script setup lang="ts">
import { computed } from 'vue'
import { useHead, useRoute } from '#imports'

const route = useRoute()
const title = computed(() => `${String(route.params.slug ?? 'topik')} | AskVue`)

useHead({ title })
</script>
```

```vue
<!-- komponen client-only (mis. panel latihan) — useTitle aman dipakai -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useTitle } from '@vueuse/core'

const step = ref(1)
const total = 12

onMounted(() => {
  const t = useTitle(null, {
    titleTemplate: (title) => `${title} — latihan`,  // judul dibentuk sebagai fungsi
    restoreOnUnmount: false,  // default (tanpa opsi ini) mengembalikan judul lama saat unmount
  })
  t.value = `langkah ${step.value}/${total}`
})
</script>

<template>
  <p>langkah {{ step }} dari {{ total }}</p>
  <button @click="step++">lanjut</button>
</template>
```

Varian `observe` (mutasi `<title>` dari luar ikut terbaca) — ingat: **tidak boleh** digabung dengan `titleTemplate`:

```ts
import { useTitle } from '@vueuse/core'

const title = useTitle(null, { observe: true })
title.value = 'AskVue'          // mengikuti/mempengaruhi document.title secara dua arah
```

### C.6 Tambalan & konfigurasi global

```vue
<script setup lang="ts">
import { useMediaQuery, useWindowSize } from '@vueuse/core'

const { width, height } = useWindowSize()          // ref number, ikut resize
const isLargeScreen = useMediaQuery('(min-width: 1024px)')   // ComputedRef<boolean>
const isPreferredDark = useMediaQuery('(prefers-color-scheme: dark)')
</script>

<template>
  <p>{{ width }} x {{ height }}</p>
  <!-- sinkron breakpoint Tailwind 1024px: lihat [[tailwind-css]] -->
  <aside v-if="isLargeScreen">sidebar permanen</aside>
</template>
```

Yang dibahas halaman [Configurations](https://vueuse.org/guide/config) (semua terverifikasi di halaman itu):

1. **Event Filters** — `debounceFilter(ms)` / `throttleFilter(ms)` / `pausableFilter()` dipasang lewat opsi `eventFilter` composable apa pun:
```ts
const storage = useLocalStorage('my-key', { foo: 'bar' }, { eventFilter: throttleFilter(1000) })
const { x, y } = useMouse({ eventFilter: debounceFilter(100) })
```
2. **Reactive Timing** — composable bergaya watch (`useStorage`, `watchPausable`, `whenever`, `useRefHistory`) default `{ flush: 'pre' }`; bisa diubah (`'post'` untuk akses DOM setelah render, `'sync'` untuk sinkron penuh). Computed-like (`syncRef`, `computedWithControl`) default `'sync'`.
3. **Global Dependencies** — opsi `window` untuk memakai konteks lain (iframe, mock di test): `useMouse({ window: window.parent })`.
4. **Custom Scheduler** (sejak v14.1.0) — fungsi berbasis waktu menerima `scheduler`, mis. `useNow({ controls: true, scheduler: cb => useRafFn(cb) })`.
5. **createSharedComposable** — membuat satu composable dipakai banyak instance komponen tanpa mendaftarkan listener ganda:
```ts
const useSharedMouse = createSharedComposable(useMouse)
// CompA dan CompB memakai listener yang sama, bukan dua listener
```


Dengan WARNING resmi: *"When used in a SSR environment, createSharedComposable will automatically fallback to a non-shared version … to avoid cross-request state pollution."*

## D. Integrasi Nuxt

### D.1 Module `@vueuse/nuxt` (auto-import)

Cara resmi (dari Get Started dan README paket):

```bash
npx nuxt@latest module add vueuse
# atau
npm i @vueuse/nuxt @vueuse/core     # guide juga menulis: npm i -D @vueuse/nuxt @vueuse/core
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: [
    '@vueuse/nuxt',
  ],
})
```

Setelah itu seluruh fungsi VueUse dipakai tanpa impor:

```vue
<script setup lang="ts">
const { x, y } = useMouse()
</script>

<template>
  <div>pos: {{ x }}, {{ y }}</div>
</template>
```

Komponen yang mencampur auto-import dan impor manual (situasi normal di Nuxt dengan module terpasang):

```vue
<script setup lang="ts">
import { useStorage } from '@vueuse/core'   // caveats: tidak auto-import di Nuxt
import { ref } from 'vue'

const draft = useStorage('askvue-editor-draft', '')
const saving = ref(false)

const onScroll = useThrottleFn(() => {       // auto-import oleh @vueuse/nuxt
  console.log('scroll (throttled)')
}, 100)

const isMobile = useMediaQuery('(max-width: 640px)')   // auto-import
</script>

<template>
  <textarea v-model="draft" @scroll.passive="onScroll" />
  <p v-if="isMobile">mode sempit — draft tersimpan lokal: {{ saving }}</p>
</template>
```

**Caveat resmi** (README `@vueuse/nuxt`) — delapan utilitas sengaja **dimatikan dari auto-import** agar tidak bentrok dengan utilitas bawaan Nuxt:

<table>
<thead>
  <tr>
    <th>
      Tidak auto-import
    </th>
    
    <th>
      Alasan
    </th>
    
    <th>
      Jika butuh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        toRef
      </code>
      
      , <code>
        toRefs
      </code>
      
      , <code>
        toValue
      </code>
    </td>
    
    <td>
      bentrok dengan Vue API bawaan
    </td>
    
    <td>
      impor dari <code>
        vue
      </code>
      
       (bila butuh Vue) atau <code>
        @vueuse/core
      </code>
      
       (bila butuh varian VueUse)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useFetch
      </code>
    </td>
    
    <td>
      <strong>
        nama reserved
      </strong>
      
       Nuxt (hasilnya <code>
        string
      </code>
      
      , bukan JSON)
    </td>
    
    <td>
      impor eksplisit <code>
        import { useFetch } from '@vueuse/core'
      </code>
      
       — lihat <a href="/concepts/learning/data-fetching-patterns">
        data-fetching-patterns
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useCookie
      </code>
      
      , <code>
        useHead
      </code>
      
      , <code>
        useImage
      </code>
    </td>
    
    <td>
      sudah punya padanan Nuxt
    </td>
    
    <td>
      pakai milik Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useStorage
      </code>
    </td>
    
    <td>
      "in favor of Nitro's built-in <code>
        useStorage()
      </code>
      
      " (TIP di halaman <code>
        useStorage
      </code>
      
      )
    </td>
    
    <td>
      <code>
        import { useStorage } from '@vueuse/core'
      </code>
    </td>
  </tr>
</tbody>
</table>

### D.2 Kapan import manual lebih baik

<table>
<thead>
  <tr>
    <th>
      Situasi
    </th>
    
    <th>
      Pilihan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Proyek non-Nuxt / Vue murni / Vite
    </td>
    
    <td>
      selalu manual: <code>
        import { useDebounceFn } from '@vueuse/core'
      </code>
      
       — paling jelas untuk tree-shaking & audit bundle
    </td>
  </tr>
  
  <tr>
    <td>
      Hanya 1–2 fungsi dipakai, module belum terpasang
    </td>
    
    <td>
      manual (tak perlu menambah module demi dua impor)
    </td>
  </tr>
  
  <tr>
    <td>
      Fungsi yang masuk daftar caveats (<code>
        useStorage
      </code>
      
      , <code>
        useFetch
      </code>
      
      , …)
    </td>
    
    <td>
      <strong>
        wajib
      </strong>
      
       manual di Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      Kode server (<code>
        server/
      </code>
      
      , middleware, plugin universal)
    </td>
    
    <td>
      manual + pastikan tidak menyentuh API browser (bagian B.5)
    </td>
  </tr>
  
  <tr>
    <td>
      Ingin audit ukuran bundle per fitur
    </td>
    
    <td>
      manual; bandingkan dengan <code>
        Export Size
      </code>
      
       di halaman tiap fungsi → <a href="/concepts/learning/vue-performance">
        vue-performance
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Banyak fungsi tersebar di banyak komponen
    </td>
    
    <td>
      module <code>
        @vueuse/nuxt
      </code>
      
       (menghindari impor berulang & typo)
    </td>
  </tr>
</tbody>
</table>

### D.3 Komposisi dengan Pinia

VueUse dan Pinia bukan pesaing: keduanya berdiri di atas reaktivitas Vue yang sama dan saling melengkapi.

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Alat
    </th>
    
    <th>
      Contoh AskVue
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Debounce pencarian, listener key, observer, query media
    </td>
    
    <td>
      <strong>
        VueUse
      </strong>
    </td>
    
    <td>
      <code>
        useDebounceFn
      </code>
      
      , <code>
        useEventListener
      </code>
      
      , <code>
        useIntersectionObserver
      </code>
      
      , <code>
        useMediaQuery
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      State global lintas rute (chat, user, settings)
    </td>
    
    <td>
      <strong>
        Pinia
      </strong>
    </td>
    
    <td>
      <code>
        stores/chat.ts
      </code>
      
      , <code>
        stores/user.ts
      </code>
      
      , <code>
        stores/settings.ts
      </code>
      
       → <a href="/concepts/learning/pinia-state-management">
        pinia-state-management
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Persist app state
    </td>
    
    <td>
      <strong>
        Pinia + pinia-plugin-persistedstate
      </strong>
    </td>
    
    <td>
      <code>
        persist: { pick: ['sidebarOpen', 'preferStreaming'] }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Persist satu key milik satu komponen
    </td>
    
    <td>
      <strong>
        VueUse <code>
          useStorage
        </code>
      </strong>
    </td>
    
    <td>
      draft input, preferensi panel
    </td>
  </tr>
  
  <tr>
    <td>
      Server state (fetch API, cache, invalidasi)
    </td>
    
    <td>
      <strong>
        <code>
          useAsyncData
        </code>
        
        /vue-query
      </strong>
    </td>
    
    <td>
      <a href="/concepts/learning/vue-query">
        vue-query
      </a>
      
      , <a href="/concepts/learning/data-fetching-patterns">
        data-fetching-patterns
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      State per-request aman SSR bawaan Nuxt
    </td>
    
    <td>
      <strong>
        <code>
          useState
        </code>
      </strong>
    </td>
    
    <td>
      <a href="/concepts/learning/reactivity-fundamentals">
        reactivity-fundamentals
      </a>
      
       bagian Catatan SSR
    </td>
  </tr>
</tbody>
</table>

Prinsipnya: **VueUse = utilitas lokal/UI yang hidup di komponen; Pinia = fakta aplikasi yang bertahan navigasi.** Store Pinia boleh memakai VueUse *di dalam* action-nya (mis. `useDebounceFn` untuk action pencarian) tanpa menjadikan VueUse sebagai sumber state.

## E. Menulis Composable Ala VueUse Sendiri

### E.1 Tiga pola internal yang layak ditiru

1. **Terima MaybeRefOrGetter, baca dengan toValue** — satu argumen menerima ref/getter/mentah tanpa cabang kode (bagian B.2).
2. **Bungkus efek samping di tryOnScopeDispose** — komponen tidak perlu `onBeforeUnmount` untuk membersihkan resource; helper ini hanya mendaftarkan callback bila ada scope pemilik, dan diam bila tidak ada (karenanya aman dipanggil dari tempat non-komponen).
3. **Selalu sediakan jalur "tidak didukung"** — VueUse memakai `useSupported(() => …)` untuk menanyakan API browser sebelum memakai; return `isSupported` membiarkan pemanggil merender fallback ([custom-directives](/concepts/learning/custom-directives) `v-lazy` melakukan hal yang sama dengan cek `typeof IntersectionObserver === 'undefined'`).

### E.2 Contoh mini: `useDebounce` sendiri

```ts
// app/composables/useDebounce.ts — tanpa dependensi eksternal
import { onScopeDispose, ref, toValue, type MaybeRefOrGetter } from 'vue'

export function useDebounce<T extends (...args: any[]) => any>(
  fn: T,
  ms: MaybeRefOrGetter<number> = 200,
) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const isPending = ref(false)

  const wrapped = (...args: Parameters<T>) => {
    const delay = toValue(ms)
    if (timer) clearTimeout(timer)
    isPending.value = true
    timer = setTimeout(() => {
      isPending.value = false
      fn(...args)
    }, delay)
  }

  wrapped.cancel = () => {
    if (timer) clearTimeout(timer)
    timer = undefined
    isPending.value = false
  }

  // idiom "cleanup ikut scope" ala VueUse
  onScopeDispose(wrapped.cancel)

  return wrapped
}
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useDebounce } from '~/composables/useDebounce'

const query = ref('')
const search = useDebounce((v: string) => console.log('cari:', v), 250)
</script>

<template>
  <input v-model="query" @input="search(query)" />
</template>
```

Contoh kedua: composable kecil khusus domain AskVue (tutup modal dengan Escape + klik-outside) yang meniru gaya VueUse — argumen ref-able, return objek eksplisit, cleanup ikut scope:

```ts
// app/composables/useEscapeClose.ts
import { computed, onScopeDispose, toRef, toValue, watch, type MaybeRefOrGetter } from 'vue'

export function useEscapeClose(open: MaybeRefOrGetter<boolean>, onEscape: () => void) {
  const isOpen = toRef(open)

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && toValue(isOpen)) onEscape()
  }

  // hanya pasang listener selama modal terbuka (gaya "target reaktif" ala VueUse)
  watch(isOpen, (v) => {
    if (v) document.addEventListener('keydown', onKey)
    else document.removeEventListener('keydown', onKey)
  }, { immediate: true })

  function cleanup() {
    document.removeEventListener('keydown', onKey)
  }
  onScopeDispose(cleanup)

  return {
    isOpen: computed(() => toValue(isOpen)),
    close: () => onEscape(),
    cleanup,
  }
}
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useEscapeClose } from '~/composables/useEscapeClose'

const open = ref(false)
const { close } = useEscapeClose(open, () => { open.value = false })
</script>

<template>
  <button @click="open = true">buka modal</button>
  <Teleport to="body">
    <div v-if="open" role="dialog" aria-modal="true" @click.self="close">
      konfirmasi hapus? <button @click="close">batal</button>
    </div>
  </Teleport>
</template>
```

Bila dibandingkan pemakaian VueUse-nya, komponen yang sama selesai dengan `useEventListener('keydown', …)` (bagian C.2) tanpa berkas composable tambahan — inilah yang dimaksud tabel E.3.

### E.3 VueUse vs tulis sendiri

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Pakai VueUse
    </th>
    
    <th>
      Tulis sendiri
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Biaya maintenance
      </strong>
    </td>
    
    <td>
      nol untuk bug internal; versi naik mengikuti <code>
        @vueuse/core
      </code>
    </td>
    
    <td>
      kode jadi milik tim; bug & edge case (timer ganda, tab tak aktif, unmount di tengah jeda) jadi tanggung jawab tim
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Kontrol
      </strong>
    </td>
    
    <td>
      terbatas pada opsi docs (mis. <code>
        useDebounceFn
      </code>
      
       tanpa <code>
        leading
      </code>
      
      ); perubahan butuh <em>
        fork
      </em>
      
       atau filter sendiri (<code>
        debounceFilter
      </code>
      
      )
    </td>
    
    <td>
      penuh: alur leading/trailing, logging, retry, integrasi domain AskVue
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Bundle
      </strong>
    </td>
    
    <td>
      ratusan byte per fungsi (lihat tabel A.4), tree-shakable
    </td>
    
    <td>
      0 byte tambahan, tapi baris kode tetap ada untuk dibaca/diuji
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Konsistensi API
      </strong>
    </td>
    
    <td>
      sama di seluruh fungsi: opsi ref-able, return jelas, cleanup otomatis
    </td>
    
    <td>
      gaya per composable bisa berbeda-beda; harus dibakukan sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Learning
      </strong>
    </td>
    
    <td>
      sekali belajar, berlaku untuk 200+ fungsi
    </td>
    
    <td>
      pengetahuan terkurung pada komponen tim
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Testing
      </strong>
    </td>
    
    <td>
      tinggal assert perilaku publik; komunitas sudah menguji (<a href="/concepts/learning/vue-testing">
        vue-testing
      </a>
      
      )
    </td>
    
    <td>
      harus menulis unit test sendiri (Tahap 5)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        SSR
      </strong>
    </td>
    
    <td>
      sudah ditangani (<code>
        useSupported
      </code>
      
      , <code>
        ConfigurableWindow
      </code>
      
      , fallback)
    </td>
    
    <td>
      wajib menulis guard sendiri (bagian B.5)
    </td>
  </tr>
</tbody>
</table>

Keputusan: **pakai VueUse lebih dulu** — ini juga rekomendasi tersurat di [composition-api](/concepts/learning/composition-api) bagian praktik ("Pakai composable komunitas bila ada (VueUse) sebelum menulis sendiri"). Menulis sendiri dibenarkan hanya bila (a) fungsi yang dibutuhkan tidak ada, (b) perilakunya sangat spesifik domain, atau (c) aturan keamanan melarang dependensi baru.

## F. Praktik AskVue (Tahap 4)

Konteks terverifikasi di `/Users/apple/Documents/work/my_project/askvue` (Nuxt 4, `nuxt` ^4.6.0, `pinia` ^4.1.0, `pinia-plugin-persistedstate` ^4.7.1; **@vueuse/core/@vueuse/nuxt belum terpasang** di `package.json`).

Rencana tiga pekerjaan:

**1. Pencarian topik — ganti debounce manual (app/pages/chat.vue)**

```vue
<script setup lang="ts">
/* sebelum: let debounceTimer + setTimeout + clearTimeout di onBeforeUnmount */
import { useDebounceFn } from '@vueuse/core'

const query = ref('')
const searchTerm = ref('')
const applySearch = useDebounceFn((v: string) => { searchTerm.value = v }, 250)
</script>

<template>
  <input v-model="query" @input="applySearch(query)" />
</template>
```

**2. Modal konfirmasi (Teleport) — Escape menutup**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useEventListener } from '@vueuse/core'

const open = ref(false)

function confirmAction() { open.value = false }

useEventListener('keydown', (e) => {
  if (e.key === 'Escape' && open.value) open.value = false
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" role="dialog" aria-modal="true" @click.self="open = false">
      <slot />
      <button @click="confirmAction">ya</button>
      <button @click="open = false">batal</button>
    </div>
  </Teleport>
</template>
```

Detail perilaku DOM Teleport (fokus, node dipindah saat mount, SSR) ada di [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components); pola handler Escape berbasis event sudah dibahas di [event-handling](/concepts/learning/event-handling).

**3. Riwayat panjang & gambar — useIntersectionObserver**

Pengganti `app/plugins/lazy.ts` (directive `v-lazy` manual) dan pendeteksi "sentinel terlihat → muat halaman riwayat berikutnya":

```vue
<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'

const sentinel = useTemplateRef<HTMLElement>('sentinel')
const loading = shallowRef(false)

useIntersectionObserver(sentinel, ([entry]) => {
  if (entry?.isIntersecting && !loading.value) {
    loading.value = true
    // loadOlderHistory().finally(() => loading.value = false)
  }
}, { rootMargin: '300px 0px' })
</script>

<template>
  <div ref="sentinel" class="h-px" />
</template>
```

Urutan pengerjaan: pasang module → ganti satu per satu → jalankan suite test regresi ([vue-testing](/concepts/learning/vue-testing)) → ukur bundle sebelum/sesudah ([vue-performance](/concepts/learning/vue-performance)). Bila memakai utility Tailwind untuk layout responsif, `useMediaQuery('(min-width: 1024px)')` dipasangkan dengan breakpoint Tailwind yang sama — lihat [tailwind-css](/concepts/learning/tailwind-css).

**4. Pengaman test: bukti perilaku debounce (untuk Tahap 5)**

Setelah kode manual diganti, perilaku yang sama bisa diverifikasi dengan fake timer (proyek AskVue sudah memakai Vitest — `vitest.config.ts`):

```ts
// tests/composables/useDebounce.spec.ts
import { useDebounceFn } from '@vueuse/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('useDebounceFn', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('hanya memanggil fn setelah jeda tanpa panggilan baru', () => {
    const fn = vi.fn()
    const debounced = useDebounceFn(fn, 250)

    debounced('a'); debounced('b'); debounced('c')
    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(250)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('c')     // argumen terakhir yang menang
  })

  it('menghormati maxWait meski input terus berdatangan', () => {
    const fn = vi.fn()
    const debounced = useDebounceFn(fn, 1000, { maxWait: 2000 })

    for (let i = 0; i < 6; i++) {
      debounced()
      vi.advanceTimersByTime(500)           // setiap 500ms ada panggilan baru
    }
    expect(fn).toHaveBeenCalledTimes(1)     // dipaksa jalan oleh maxWait
  })

  it('flush mengeksekusi penundaan lebih awal', () => {
    const fn = vi.fn()
    const debounced = useDebounceFn(fn, 1000)
    debounced()
    debounced.flush()
    expect(fn).toHaveBeenCalledTimes(1)
  })
})
```

Uji komponen memakai mount + dispatch event keyboard/scroll (bukan fake API browser), sedangkan `useStorage` diuji dengan stub `localStorage` — pola pengujian lengkap mengikuti [vue-testing](/concepts/learning/vue-testing).

## Pitfall / Kesalahan Umum

### 1. Lupa `.value` di `<script>`

**Gejala**: `{{ dark }}` di template benar, tetapi `console.log(dark)` di script mencetak objek `RefImpl`; menulis `dark = true` di script menjadi *assignment* variabel biasa, state tidak berubah.
**Solusi**: di script selalu `dark.value`; destructuring return VueUse tetap berisi ref (`const { width } = useWindowSize()` → `width.value`).
**Rujukan**: aturan yang sama berlaku untuk semua ref — [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

### 2. Mengharapkan Ref, ternyata dapat nilai biasa (atau sebaliknya)

**Gejala**: `const title = useTitle(); title.value = 'X'` benar, tetapi `const { stop } = useIntersectionObserver(...)` lalu `stop.value` → `stop is not a function`-style error; atau mengira `useDebounceFn` mengembalikan hasil `fn`, padahal harus `await debouncedFn()`.
**Solusi**: cek bagian *Type Declarations* di halaman fungsi — empat bentuk return (tabel B.1). Ringkasnya: fungsi "state" → Ref; fungsi "kontrol" → objek `{ pause, stop, … }`; fungsi "aksi" → fungsi (+ properti `cancel`/`flush`/`isPending`); `useEventListener` → fungsi cleanup.

### 3. Opsi tidak reaktif karena salah tipe argumen

**Gejala**: `useDebounceFn(fn, delayMs)` dengan `delayMs` adalah angka hasil perhitungan *sekali* — perubahan props tidak pernah terbaca; atau `useStorage(key, defaults, undefined, { flush: 'sync' })` ditulis di posisi opsi yang salah sehingga diam-diam jatuh ke default.
**Solusi**: bila nilai bisa berubah, kirim sebagai getter `() => toValue(props.x)` atau ref; periksa posisi argumen pada signature (`key, defaults, storage, options` — `storage` sering dilupakan sehingga implisit `localStorage`, yang di server menjadi `undefined`). Semua opsi punya default yang terdokumentasi (tabel C.4).

### 4. Fungsi yang menyentuh `window`/`document` dipanggil saat render server

**Gejala**: `ReferenceError: document is not defined` saat `nuxt build`/`nuxt generate` ketika menulis `useEventListener(document, 'keydown', cb)` atau memanggil `useTitle('X')` di `<script setup>` halaman universal.
**Solusi**: (a) pakai target default (`useEventListener('keydown', cb)`) yang di server diam; (b) bungkus `onMounted(...)` persis seperti saran docs; (c) pindahkan komponen ke `*.client.vue`; (d) `useTitle` → ganti `useHead`/`useSeoMeta`. Tabel lengkap per fungsi di bagian B.5.

### 5. Auto-import aktif tetapi impor manual juga ada → dobel/tertukar

**Gejala**: setelah memasang `@vueuse/nuxt`, kode masih menulis `import { useStorage, useFetch } from '@vueuse/core'` — untuk `useStorage` ini justru **dibutuhkan** (tidak di-auto-import, bagian D.1), sedangkan `useFetch` impor VueUse-nya *berbahaya* di Nuxt karena nama reserved: hasilnya `string`, bukan JSON.
**Solusi**: hafal delapan nama caveats (`toRef`, `toRefs`, `toValue`, `useFetch`, `useCookie`, `useHead`, `useStorage`, `useImage`); yang lain biarkan auto-import. Bila ragu, impor eksplisit selalu aman — duplikasi impor di JS/TS tidak menggandakan modul.

### 6. Default target `window` dan `immediate: true` yang tidak diharapkan

**Gejala**: `useEventListener('resize', cb)` memantau seluruh window padahal maksudnya panel tertentu; `useIntersectionObserver` mulai observasi segera (`immediate` default `true`) padahal harus menunggu data; `useStorage` dengan `writeDefaults: true` (default) **langsung menulis nilai default ke localStorage**, menghapus "tidak ada data" yang selama ini dipakai sebagai penanda state kosong.
**Solusi**: tentukan target eksplisit (`useEventListener(panel, ...)`), set `immediate: false` bila observasi harus ditunda, dan `writeDefaults: false` bila key boleh tidak ada. Untuk sinkron antar-tab matikan `listenToStorageChanges` hanya bila memang tidak perlu.

### 7. Mengharapkan opsi `leading` pada `useDebounceFn`

**Gejala**: `useDebounceFn(fn, 200, { leading: true })` tidak berfungsi — `DebounceFilterOptions` hanya memuat `maxWait` dan `rejectOnCancel` (terverifikasi dari source `filters.ts`); TypeScript akan menolaknya, JavaScript akan mengabaikannya.
**Solusi**: debounce di VueUse selalu menunda ke belakang. Untuk *leading edge* gunakan `useThrottleFn(fn, ms, trailing, leading)` (default `trailing: true`, `leading: true`), atau bangun filter sendiri dengan `debounceFilter`.

### 8. `cancel`/`flush`/`isPending` tidak ada di versi lama

**Gejala**: `debounced.isPending.value` → `undefined` pada proyek VueUse < v14.4.0 (ketiganya ditambahkan di v14.4.0, `feat: add flush and isPending to filter system`).
**Solusi**: samakan versi `@vueuse/core` dengan dokumentasi yang dibaca, atau sediakan fallback `?? false`. Hindari mengunci versi lama hanya demi satu properti.

### 9. `useTitle` di aplikasi Nuxt (SSR)

**Gejala**: judul berubah setelah hydrate sehingga *flash* judul salah, atau judul tidak sama antara HTML server dan client.
**Solusi**: docs menaruh WARNING keras bahwa `useTitle` *isn't compatible with SSR*; di Nuxt pakai `useHead()`/`useSeoMeta()` per halaman — detail di [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins).

### 10. Opsi `mergeDefaults` lupa dinyalakan

**Gejala**: objek lama di storage hanya berisi sebagian properti → `state.value.greeting` jadi `undefined` meski ada di default (contoh persis di halaman docs).
**Solusi**: `mergeDefaults: true` (shallow merge) atau fungsi deep-merge kustom; ingat `null` sebagai default membuat tipe tak tertebak → tentukan `serializer` (mis. `StorageSerializers.object`).

## Perbandingan

### VueUse vs lodash-es vs tulis sendiri

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      VueUse
    </th>
    
    <th>
      lodash-es
    </th>
    
    <th>
      Tulis sendiri
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Paradigma
    </td>
    
    <td>
      composable Vue, opsi bisa ref/getter, cleanup otomatis
    </td>
    
    <td>
      fungsi murni, tanpa reaktivitas
    </td>
    
    <td>
      campuran, sesuai tim
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktivitas
    </td>
    
    <td>
      <code>
        toValue
      </code>
      
       di setiap opsi, return <code>
        Ref
      </code>
    </td>
    
    <td>
      tidak tahu <code>
        Ref
      </code>
      
      ; harus <code>
        toValue
      </code>
      
       manual
    </td>
    
    <td>
      manual
    </td>
  </tr>
  
  <tr>
    <td>
      Cleanup
    </td>
    
    <td>
      ikut <code>
        effectScope
      </code>
      
       (<code>
        tryOnScopeDispose
      </code>
      
      )
    </td>
    
    <td>
      tidak ada konsep cleanup
    </td>
    
    <td>
      <code>
        onBeforeUnmount
      </code>
      
       manual
    </td>
  </tr>
  
  <tr>
    <td>
      Listener/observer/event
    </td>
    
    <td>
      tersedia (<code>
        useEventListener
      </code>
      
      , <code>
        useIntersectionObserver
      </code>
      
      , <code>
        useMediaQuery
      </code>
      
      )
    </td>
    
    <td>
      tidak tersedia
    </td>
    
    <td>
      paling mahal ditulis
    </td>
  </tr>
  
  <tr>
    <td>
      Fungsi murni (debounce/clamp/…)
    </td>
    
    <td>
      <code>
        useDebounceFn
      </code>
      
      , <code>
        useThrottleFn
      </code>
      
      , <code>
        useClamp
      </code>
    </td>
    
    <td>
      <code>
        debounce
      </code>
      
      , <code>
        throttle
      </code>
      
       (de-facto standard)
    </td>
    
    <td>
      ringkas bila kecil
    </td>
  </tr>
  
  <tr>
    <td>
      SSR
    </td>
    
    <td>
      ditangani (<code>
        useSupported
      </code>
      
      , <code>
        ConfigurableWindow
      </code>
      
      )
    </td>
    
    <td>
      netral (murni)
    </td>
    
    <td>
      wajib guard sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      Bundle
    </td>
    
    <td>
      tree-shakable, per-fungsi terukur (ratusan B)
    </td>
    
    <td>
      tree-shakable, sangat stabil
    </td>
    
    <td>
      0 dependensi
    </td>
  </tr>
  
  <tr>
    <td>
      Test
    </td>
    
    <td>
      sudah teruji komunitas
    </td>
    
    <td>
      teruji luas
    </td>
    
    <td>
      unit test sendiri (<a href="/concepts/learning/vue-testing">
        vue-testing
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Pilihan AskVue
    </td>
    
    <td>
      <strong>
        utama
      </strong>
      
       untuk kebutuhan browser/UI
    </td>
    
    <td>
      hanya bila sudah terpasang dan dipakai fungsi murni
    </td>
    
    <td>
      hanya untuk logika domain
    </td>
  </tr>
</tbody>
</table>

### `useStorage` vs `pinia-plugin-persistedstate`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        useStorage
      </code>
    </th>
    
    <th>
      <code>
        pinia-plugin-persistedstate
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Unit penyimpanan
    </td>
    
    <td>
      satu key → satu <code>
        RemovableRef
      </code>
    </td>
    
    <td>
      satu store (atau <code>
        pick
      </code>
      
       daftar field)
    </td>
  </tr>
  
  <tr>
    <td>
      Penulisan
    </td>
    
    <td>
      setiap mutasi ref, bisa diredam <code>
        eventFilter
      </code>
    </td>
    
    <td>
      otomatis saat <code>
        $patch
      </code>
      
      /mutasi, dengan opsi per store
    </td>
  </tr>
  
  <tr>
    <td>
      Baca saat hydrate
    </td>
    
    <td>
      dari storage langsung di client; di server memakai default (B.5)
    </td>
    
    <td>
      ada <code>
        skipHydration
      </code>
      
       + module Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      Multi-tab
    </td>
    
    <td>
      <code>
        listenToStorageChanges: true
      </code>
      
       (event <code>
        storage
      </code>
      
      )
    </td>
    
    <td>
      mengikuti cara plugin menulis (sinkron via key yang sama)
    </td>
  </tr>
  
  <tr>
    <td>
      Hapus key
    </td>
    
    <td>
      <code>
        ref.remove()
      </code>
    </td>
    
    <td>
      reset store / <code>
        pick
      </code>
      
       berkurang
    </td>
  </tr>
  
  <tr>
    <td>
      Konfigurasi
    </td>
    
    <td>
      per pemanggilan
    </td>
    
    <td>
      per store di <code>
        defineStore
      </code>
      
       → <a href="/concepts/learning/pinia-state-management">
        pinia-state-management
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      state UI lokal (draft, preferensi panel, riwayat pencarian kecil)
    </td>
    
    <td>
      app state (chat, user, settings)
    </td>
  </tr>
</tbody>
</table>

### Composable VueUse vs custom directive

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Composable (<code>
        useX
      </code>
      
      )
    </th>
    
    <th>
      Directive (<code>
        v-x
      </code>
      
      )
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Dipakai di <code>
        <script setup>
      </code>
      
       (kondisi, logika, return)
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Menempel ke satu elemen di template
    </td>
    
    <td>
      bisa (ref)
    </td>
    
    <td>
      natural, binding eksplisit
    </td>
  </tr>
  
  <tr>
    <td>
      Contoh
    </td>
    
    <td>
      <code>
        useIntersectionObserver(target, cb)
      </code>
    </td>
    
    <td>
      <code>
        v-intersection-observer="[cb, opts]"
      </code>
      
       (<code>
        @vueuse/components
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Referensi wiki
    </td>
    
    <td>
      <a href="/concepts/learning/composition-api">
        composition-api
      </a>
    </td>
    
    <td>
      <a href="/concepts/learning/custom-directives">
        custom-directives
      </a>
    </td>
  </tr>
</tbody>
</table>

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      Fungsi
    </th>
    
    <th>
      Path docs / kategori
    </th>
    
    <th>
      Sintaks
    </th>
    
    <th>
      Return
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        useDebounceFn
      </code>
    </td>
    
    <td>
      <code>
        /shared/…
      </code>
      
       Utilities
    </td>
    
    <td>
      <code>
        useDebounceFn(fn, ms?, { maxWait?, rejectOnCancel? })
      </code>
    </td>
    
    <td>
      fn + <code>
        cancel()
      </code>
      
      , <code>
        flush()
      </code>
      
      , <code>
        isPending
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useThrottleFn
      </code>
    </td>
    
    <td>
      <code>
        /shared/…
      </code>
      
       Utilities
    </td>
    
    <td>
      <code>
        useThrottleFn(fn, ms?, trailing?, leading?, rejectOnCancel?)
      </code>
    </td>
    
    <td>
      fn promisified
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        refDebounced
      </code>
    </td>
    
    <td>
      <code>
        /shared/…
      </code>
      
       Reactivity
    </td>
    
    <td>
      <code>
        refDebounced(source, ms?)
      </code>
    </td>
    
    <td>
      <code>
        Ref
      </code>
      
       tertunda
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watchDebounced
      </code>
    </td>
    
    <td>
      <code>
        /shared/…
      </code>
      
       Watch
    </td>
    
    <td>
      <code>
        watchDebounced(source, cb, { debounce, immediate })
      </code>
    </td>
    
    <td>
      handles <code>
        stop/pause/resume
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useEventListener
      </code>
    </td>
    
    <td>
      <code>
        /core/…
      </code>
      
       Browser
    </td>
    
    <td>
      <code>
        useEventListener(target?, event, listener, options?)
      </code>
    </td>
    
    <td>
      <code>
        Fn
      </code>
      
       cleanup
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useIntersectionObserver
      </code>
    </td>
    
    <td>
      <code>
        /core/…
      </code>
      
       Elements
    </td>
    
    <td>
      <code>
        useIntersectionObserver(target, cb, { immediate, root, rootMargin, threshold })
      </code>
    </td>
    
    <td>
      <code>
        { isSupported, isActive, pause, resume, stop }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useStorage
      </code>
    </td>
    
    <td>
      <code>
        /core/…
      </code>
      
       State
    </td>
    
    <td>
      <code>
        useStorage(key, defaults, storage?, options?)
      </code>
    </td>
    
    <td>
      <code>
        RemovableRef
      </code>
      
       (<code>
        .remove()
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useLocalStorage
      </code>
      
       / <code>
        useSessionStorage
      </code>
    </td>
    
    <td>
      <code>
        /core/…
      </code>
      
       State
    </td>
    
    <td>
      varian storage langsung
    </td>
    
    <td>
      <code>
        RemovableRef
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useTitle
      </code>
    </td>
    
    <td>
      <code>
        /core/…
      </code>
      
       Browser
    </td>
    
    <td>
      <code>
        useTitle(title?, { observe, titleTemplate, restoreOnUnmount })
      </code>
    </td>
    
    <td>
      <code>
        Ref<string>
      </code>
      
       (<strong>
        bukan SSR
      </strong>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useWindowSize
      </code>
    </td>
    
    <td>
      <code>
        /core/…
      </code>
      
       Elements
    </td>
    
    <td>
      <code>
        useWindowSize()
      </code>
    </td>
    
    <td>
      <code>
        { width, height }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useMediaQuery
      </code>
    </td>
    
    <td>
      <code>
        /core/…
      </code>
      
       Browser
    </td>
    
    <td>
      <code>
        useMediaQuery(query, options?)
      </code>
    </td>
    
    <td>
      <code>
        ComputedRef<boolean>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        createSharedComposable
      </code>
    </td>
    
    <td>
      <code>
        /shared/…
      </code>
      
       State
    </td>
    
    <td>
      <code>
        createSharedComposable(fn)
      </code>
    </td>
    
    <td>
      fn bersama (fallback per-request di SSR)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useMouse
      </code>
    </td>
    
    <td>
      <code>
        /core/…
      </code>
      
       Sensors
    </td>
    
    <td>
      <code>
        useMouse(options?)
      </code>
    </td>
    
    <td>
      <code>
        { x, y, sourceType }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        tryOnScopeDispose
      </code>
    </td>
    
    <td>
      <code>
        /shared/…
      </code>
      
       Component
    </td>
    
    <td>
      <code>
        tryOnScopeDispose(cb)
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
      
       (true bila terdaftar)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        debounceFilter
      </code>
      
       / <code>
        throttleFilter
      </code>
    </td>
    
    <td>
      <code>
        /guide/config
      </code>
      
       Event Filters
    </td>
    
    <td>
      dipakai lewat opsi <code>
        eventFilter
      </code>
    </td>
    
    <td>
      filter
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Pahami composition-api dulu** — docs VueUse secara eksplisit mengasumsikan pembaca sudah paham Composition API.
2. **Pasang @vueuse/nuxt sekali di nuxt.config** bila fungsi dipakai di banyak tempat; simpan impor manual untuk fungsi caveats dan proyek non-Nuxt (bagian D).
3. **Baca Type Declarations dan Export Size** tiap kali memakai fungsi baru: return type menentukan cara pemakaian, ukuran menentukan apakah pantas ditambah.
4. **Biarkan cleanup otomatis** — jangan menulis `removeEventListener`/`clearTimeout` sendiri untuk hal yang sudah ditangani composable; hindari duplikasi bersih-bersih.
5. **Tentukan target dan opsi default secara eksplisit** pada API browser (`root`, `rootMargin`, target event, `writeDefaults`) agar perilaku tidak berubah diam-diam (pitfall #6).
6. **Jangan menyimpan state aplikasi di VueUse** — `useStorage` untuk state lokal/UI, Pinia persist untuk app state; server state tetap `useAsyncData`/vue-query → [pinia-state-management](/concepts/learning/pinia-state-management).
7. **Selalu jalur non-SSR** untuk `document`/`window`: target default, `onMounted`, atau `.client.vue`; jangan mengandalkan "mungkin aman" (tabel B.5).
8. **Tulis composable sendiri hanya setelah mengecek docs** — 200+ fungsi mencakup sebagian besar kebutuhan mikro; bila menulis sendiri, tiru pola `toValue` + `tryOnScopeDispose` (bagian E).
9. **Ukur dampaknya**: bundle sebelum/sesudah penggantian (bagian A.4) dan regresi lewat test — ini yang membuat topik #78 berada di cabang Ecosystems bersama [vue-testing](/concepts/learning/vue-testing).
10. **Kunci versi @vueuse/core** dan baca release notes saat naik mayor (v12 membuang Vue 2; v14.4.0 menambah `flush`/`isPending`).

## Catatan Nuxt/SSR

- **Module**: `npx nuxt@latest module add vueuse` atau `npm i @vueuse/nuxt @vueuse/core` + `modules: ['@vueuse/nuxt']`.
- **Caveats auto-import**: `toRef`, `toRefs`, `toValue`, `useFetch`, `useCookie`, `useHead`, `useStorage`, `useImage` **tidak** di-auto-import; impor eksplisit bila butuh varian VueUse (README `@vueuse/nuxt`).
- **useFetch reserved**: di Nuxt gunakan `useFetch` milik Nuxt; impor VueUse-nya menghasilkan `string` (peringatan yang sama tercatat di [data-fetching-patterns](/concepts/learning/data-fetching-patterns)).
- **useStorage di Nuxt**: docs menyebut TIP "When using with Nuxt 3, this function will NOT be auto imported in favor of Nitro's built-in `useStorage()`". Secara runtime aman (server → ref default, tanpa akses storage), tetapi nilai akhir baru terbaca di client — untuk state yang harus identik server/client pakai `useCookie` (lihat [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins)).
- **useTitle**: tidak SSR compatible → `useHead`/`useSeoMeta` di Nuxt.
- **createSharedComposable**: di SSR otomatis jatuh ke versi tidak-bersama agar tidak ada *cross-request state pollution*.
- **Target browser**: `document`/`window` eksplisit melempar di Node; gunakan target default, `onMounted`, `useSupported`, atau suffix `.client.vue`.
- **Plugin Nuxt**: composable yang bergantung siklus hidup Vue tidak bekerja di dalam plugin tanpa instance komponen — batasan detail ada di [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins).
- **Auto-import Nuxt vs VueUse**: Nuxt mengimpor components/composables/utils bawaan proyek; VueUse menambah lewat module-nya. Bila keduanya menamai hal yang sama, nama Nuxt menang (lihat daftar caveats).

## Sumber

Dokumentasi resmi (semua diakses 2026-10-16):

- [https://vueuse.org/guide/](https://vueuse.org/guide/) — Get Started: definisi "collection of utility functions based on Composition API", instalasi `@vueuse/core`, section Nuxt module (`npx nuxt@latest module add vueuse`, `npm i -D @vueuse/nuxt @vueuse/core`), contoh `useMouse`/`usePreferredDark`/`useLocalStorage`, catatan Vue 2 berhenti di v12, starter demo (Vite, Nuxt 4 vitesse-nuxt, webpack).
- [https://vueuse.org/](https://vueuse.org/) — halaman utama: tagline "Collection of Essential Vue Composition Utilities", klaim **200+ functions**, tree-shakable, Type Strong, SSR Friendly, add-ons, MIT, versi docs v15.0.0.
- [https://vueuse.org/shared/useDebounceFn/](https://vueuse.org/shared/useDebounceFn/) — kategori Utilities, `UseDebounceFnReturn`, signature (`fn`, `ms?: MaybeRefOrGetter<number>`, `DebounceFilterOptions`), `maxWait`, `rejectOnCancel`, `cancel()`, `flush()`, `isPending`, perilaku promise, Export Size 526 B.
- [https://vueuse.org/core/useEventListener/](https://vueuse.org/core/useEventListener/) — kategori Browser, default target `window`, reactive target, multi event/target, cleanup manual, catatan SSR `document is not defined` + solusi `onMounted`, 7 overload type, Export Size 524 B.
- [https://vueuse.org/core/useIntersectionObserver/](https://vueuse.org/core/useIntersectionObserver/) — kategori Elements, opsi `immediate` (default true) / `root` / `rootMargin` / `threshold`, return `isSupported`/`isActive`/`pause`/`resume`/`stop`, auto-disconnect via `tryOnScopeDispose`, versi directive `vIntersectionObserver` dari `@vueuse/components`, Export Size 642 B.
- [https://vueuse.org/core/useStorage/](https://vueuse.org/core/useStorage/) — kategori State, default `localStorage`, daftar opsi + default (`deep`, `listenToStorageChanges`, `writeDefaults`, `shallow`, `initOnMounted`, `onError`, `flush`), `mergeDefaults`, `serializer` + `StorageSerializers`, key reaktif, TIP Nuxt (tidak auto-import), Export Size 1,99 kB.
- [https://vueuse.org/core/useTitle/](https://vueuse.org/core/useTitle/) — kategori **Browser** (bukan Shared), WARNING "isn't compatible with SSR", opsi `observe`/`titleTemplate`/`restoreOnUnmount`, Export Size 929 B.
- [https://vueuse.org/guide/config](https://vueuse.org/guide/config) — Event Filters (`debounceFilter`/`throttleFilter`/`pausableFilter`), Reactive Timing (flush default `'pre'`, computed-like `'sync'`), Global Dependencies (opsi `window`), Custom Scheduler (v14.1.0). *(Halaman configIgnored tidak ada; createSharedComposable berada di halaman fungsi sendiri.)*
- [https://vueuse.org/shared/createSharedComposable/](https://vueuse.org/shared/createSharedComposable/) — fungsi bersama multi-instance + WARNING fallback non-shared di SSR, Export Size 263 B.
- [https://vueuse.org/shared/useThrottleFn/](https://vueuse.org/shared/useThrottleFn/) — signature `useThrottleFn(fn, ms?, trailing?, leading?, rejectOnCancel?)` dengan default `trailing: true`, `leading: true`.
- [https://vueuse.org/core/useWindowSize/](https://vueuse.org/core/useWindowSize/) dan [https://vueuse.org/core/useMediaQuery/](https://vueuse.org/core/useMediaQuery/) — return `{ width, height }` dan `ComputedRef<boolean>`.
- [https://www.npmjs.com/package/@vueuse/nuxt](https://www.npmjs.com/package/@vueuse/nuxt) — versi 15.0.0, README instalasi dan daftar 8 utilitas yang dimatikan dari auto-import.

Sumber verifikasi perilaku internal (source resmi GitHub `vueuse/vueuse`):

- [https://raw.githubusercontent.com/vueuse/vueuse/main/packages/nuxt/README.md](https://raw.githubusercontent.com/vueuse/vueuse/main/packages/nuxt/README.md) — daftar caveats auto-import Nuxt.
- [https://raw.githubusercontent.com/vueuse/vueuse/main/packages/shared/utils/filters.ts](https://raw.githubusercontent.com/vueuse/vueuse/main/packages/shared/utils/filters.ts) — `DebounceFilterOptions` (hanya `maxWait` + `rejectOnCancel`), `ThrottleFilterOptions` (`delay`, `leading`, `trailing`, `rejectOnCancel`), `CancelablePromisifyFn`.
- [https://raw.githubusercontent.com/vueuse/vueuse/main/packages/core/useStorage/index.ts](https://raw.githubusercontent.com/vueuse/vueuse/main/packages/core/useStorage/index.ts) — `if (!storage) return data`, `getSSRHandler('getDefaultStorage', …)`, `RemovableRef`.
- [https://raw.githubusercontent.com/vueuse/vueuse/main/packages/core/useEventListener/index.ts](https://raw.githubusercontent.com/vueuse/vueuse/main/packages/core/useEventListener/index.ts) — `defaultWindow`, `watchImmediate`, target array yang difilter bila null.
- [https://raw.githubusercontent.com/vueuse/vueuse/main/packages/core/useIntersectionObserver/index.ts](https://raw.githubusercontent.com/vueuse/vueuse/main/packages/core/useIntersectionObserver/index.ts) — `useSupported(() => window && 'IntersectionObserver' in window)`, `tryOnScopeDispose(stop)`.
- [https://raw.githubusercontent.com/vueuse/vueuse/main/packages/core/useTitle/index.ts](https://raw.githubusercontent.com/vueuse/vueuse/main/packages/core/useTitle/index.ts) — `@description It's not SSR compatible`, `titleTemplate`, `observe` + `useMutationObserver`, `restoreOnUnmount`.

*Catatan fetch*: `https://vueuse.org/guide/why` **tidak ada** (mengembalikan halaman utama; navigasi docs hanya memuat Get Started, Best Practice, Configurations, Components, Work with AI, Contributing, Guidelines) — dipakai penggantinya `https://vueuse.org/`. Suffix `.html` pada URL fungsi (`…/useDebounceFn.html`) jatuh ke halaman utama; URL benar memakai `/` penutup.

## Related

- [composition-api](/concepts/learning/composition-api) — prasyarat VueUse; pola composable, `useDebouncedRef` tulis-tangan, rekomendasi "pakai composable komunitas bila ada".
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — siklus hidup yang mendasari cleanup otomatis (`tryOnScopeDispose` ≈ `onBeforeUnmount` otomatis).
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`/`computed`, unwrap di template vs `.value`, `customRef` debounce alternatif, `useState` vs storage.
- [custom-directives](/concepts/learning/custom-directives) — padanan directive untuk composable (`vIntersectionObserver`, `v-lazy` di AskVue).
- [vue-performance](/concepts/learning/vue-performance) — sasaran praktik Tahap 4: tree-shaking, Export Size, lazy load gambar/riwayat.
- [vue-testing](/concepts/learning/vue-testing) — gap roadmap #77 (Cypress) yang ditutup Tahap 5; regresi setelah mengganti kode manual.
- [tailwind-css](/concepts/learning/tailwind-css) — breakpoint responsif yang dipasangkan dengan `useMediaQuery`.
- [pinia-state-management](/concepts/learning/pinia-state-management) — pembagian tugas state global (Pinia persist) vs utilitas lokal (VueUse).
- [event-handling](/concepts/learning/event-handling) — handler event, catatan `useEventListener` sebagai alternatif boilerplate.
- [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components) — modal teleport tempat pola Escape menutup diterapkan.
- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — peringatan nama reserved `useFetch` VueUse di Nuxt.
- [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) — `useHead`, auto-import Nuxt, batasan composable di plugin.
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #78 di urutan 1–82, seksi 13i. Utilities (Tahap 4).
