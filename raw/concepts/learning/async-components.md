# Async Components

> 

## Async Components

> **Urutan baca**: #20 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 12. Advanced Topics.
> Sebelumnya: [global-properties](/concepts/learning/global-properties) (#19) · Berikutnya: [template-directives](/concepts/learning/template-directives) (#21) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa komponen perlu bisa "dimuat terlambat"?**
Semua kode yang di-import ikut terbundel — termasuk modal yang jarang dibuka
atau editor yang hanya dipakai satu halaman. Akibatnya pengguna mengunduh kode
yang bahkan tidak pernah dipakai hari itu. `defineAsyncComponent` memecahnya:
komponen dijadikan potongan terpisah dan baru diambil saat benar-benar
dibutuhkan. Di Nuxt halaman sudah otomatis dipotong — fitur ini untuk komponen
berat di dalam halaman, sering dipasangkan dengan `<Suspense>` sebagai
penunggunya.

Async components memungkinkan **kode komponen di-download dari server saat benar-benar dibutuhkan** (code splitting), sambil menampilkan state loading/error yang terkontrol. Di sisi lain, `<Suspense>` mengorkestrasi **async dependencies** (async `setup()` + async components) di satu subtree dan menampilkan satu fallback tunggal. Di Nuxt, konsep "lazy" meluas ke data fetching (`useLazyFetch`) dan preload route/component.

**Kapan pakai:**

1. Komponen berat yang tidak selalu dipakai (editor Markdown, chart, Peta, modal besar) — bundle awal jadi kecil.
2. Halaman/komponen dengan `await` di `setup()` yang ingin menampilkan UI pending global.
3. Menghindari flicker loading berulang dengan menampilkan `#fallback` sekali untuk seluruh subtree.

## defineAsyncComponent — Basic Usage

```js
import { defineAsyncComponent } from 'vue'

const AsyncComp = defineAsyncComponent(() => {
  return new Promise((resolve, reject) => {
    // ...load component from server
    resolve(/* loaded component */)
    // reject(reason) → memicu error state
  })
})
// pakai AsyncComp seperti komponen biasa
```

Bentuk paling umum — dynamic `import()` (Vite/webpack menjadikannya bundle split point):

```js
import { defineAsyncComponent } from 'vue'

const AsyncComp = defineAsyncComponent(() =>
  import('./components/MyComponent.vue')
)
```

Wrapper async hanya memanggil loader **saat benar-benar dirender**, dan meneruskan semua props dan slots ke komponen inner — jadi bisa drop-in replacement.

Registrasi global:

```js
app.component('MyComponent', defineAsyncComponent(() =>
  import('./components/MyComponent.vue')
))
```

Registrasi lokal / inline di parent:

```vue
<script>
import { defineAsyncComponent } from 'vue'

export default {
  components: {
    AdminPage: defineAsyncComponent(() =>
      import('./components/AdminPageComponent.vue')
    )
  }
}
</script>

<template>
  <AdminPage />
</template>
```

```vue
<script setup>
import { defineAsyncComponent } from 'vue'

const AdminPage = defineAsyncComponent(() =>
  import('./components/AdminPageComponent.vue')
)
</script>

<template>
  <AdminPage />
</template>
```

## Opsi Lengkap `defineAsyncComponent`

```js
const AsyncComp = defineAsyncComponent({
  // loader function
  loader: () => import('./Foo.vue'),

  // komponen selama loading
  loadingComponent: LoadingComponent,

  // delay sebelum loadingComponent ditampilkan. Default: 200ms
  delay: 200,

  // komponen jika load gagal
  errorComponent: ErrorComponent,

  // tampilkan errorComponent jika timeout terlampaui. Default: Infinity
  timeout: 3000,

  // apakah tunduk pada <Suspense> di parent chain. Default: true
  suspensible: true,

  // strategi lazy hydration (Vue 3.5+, hanya SSR)
  hydrate: hydrateOnVisible()
})
```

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
        loader
      </code>
    </td>
    
    <td>
      <code>
        () => Promise<Component>
      </code>
    </td>
    
    <td>
      wajib
    </td>
    
    <td>
      Fungsi yang resolve komponen
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        loadingComponent
      </code>
    </td>
    
    <td>
      Component
    </td>
    
    <td>
      <code>
        null
      </code>
    </td>
    
    <td>
      Ditampilkan selama load
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        delay
      </code>
    </td>
    
    <td>
      <code>
        number
      </code>
      
       (ms)
    </td>
    
    <td>
      <code>
        200
      </code>
    </td>
    
    <td>
      Tunda tampil loading component (anti-flicker di jaringan cepat)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        errorComponent
      </code>
    </td>
    
    <td>
      Component
    </td>
    
    <td>
      <code>
        null
      </code>
    </td>
    
    <td>
      Ditampilkan saat loader reject / timeout
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        timeout
      </code>
    </td>
    
    <td>
      <code>
        number
      </code>
      
       (ms)
    </td>
    
    <td>
      <code>
        Infinity
      </code>
    </td>
    
    <td>
      Lewat ini → anggap gagal → <code>
        errorComponent
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        suspensible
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
    </td>
    
    <td>
      Ikut kontrol <code>
        <Suspense>
      </code>
      
       bila ada di parent chain
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        hydrate
      </code>
    </td>
    
    <td>
      <code>
        HydrationStrategy
      </code>
    </td>
    
    <td>
      <code>
        null
      </code>
    </td>
    
    <td>
      Strategi lazy hydration (Vue 3.5+)
    </td>
  </tr>
</tbody>
</table>

**Loading/error state:**

- Tanpa `loadingComponent`: default slot dirender sampai inner component siap (tidak ada spinner otomatis).
- `delay` default 200ms — pada jaringan cepat, loading state instan bisa terlalu cepat hilang dan tampak seperti flicker.
- `errorComponent` muncul saat Promise loader **reject** atau `timeout` terlampaui.

```js
// bentuk singkat loader saja = opsi pertama argumen
const AsyncComp = defineAsyncComponent(() => import('./Foo.vue'))
```

## Suspensible & Interaksi `<Suspense>`

- Async components **"suspensible" secara default**. Jika ada `<Suspense>` di parent chain, komponen diperlakukan sebagai async dependency Suspense itu → **state loading diatur oleh <Suspense>**, dan opsi `loadingComponent`, `errorComponent`, `delay`, `timeout` milik komponen **diabaikan**.
- `suspensible: false` membuat komponen selalu mengontrol state loadingnya sendiri, keluar dari kendali Suspense.

## Lazy Hydration (Vue 3.5+)

Hanya relevan untuk SSR. Semua strategi di-import terpisah agar bisa di-tree-shake:

```js
import { defineAsyncComponent, hydrateOnIdle } from 'vue'

// hydrate saat browser idle (opsional max timeout)
const A = defineAsyncComponent({
  loader: () => import('./Comp.vue'),
  hydrate: hydrateOnIdle(/* maxTimeout? */)
})
```

```js
import { defineAsyncComponent, hydrateOnVisible, hydrateOnMediaQuery, hydrateOnInteraction } from 'vue'

// hydrate saat elemen terlihat (IntersectionObserver)
const B = defineAsyncComponent({
  loader: () => import('./Comp.vue'),
  hydrate: hydrateOnVisible({ rootMargin: '100px' }) // options object opsional
})

// hydrate saat media query cocok
const C = defineAsyncComponent({
  loader: () => import('./Comp.vue'),
  hydrate: hydrateOnMediaQuery('(max-width:500px)')
})

// hydrate saat event tertentu; event-nya di-replay setelah hydrate
const D = defineAsyncComponent({
  loader: () => import('./Comp.vue'),
  hydrate: hydrateOnInteraction('click') // bisa array: ['wheel', 'mouseover']
})
```

Custom strategy — `(hydrate, forEachElement) => teardown?`:

```ts
import { defineAsyncComponent, type HydrationStrategy } from 'vue'

const myStrategy: HydrationStrategy = (hydrate, forEachElement) => {
  forEachElement((el) => {
    // root bisa berupa fragment, jadi ada helper untuk iterasi
  })
  hydrate() // panggil saat siap
  return () => {
    // teardown opsional
  }
}

const AsyncComp = defineAsyncComponent({
  loader: () => import('./Comp.vue'),
  hydrate: myStrategy
})
```

## `<Suspense>`

> **Experimental** — API bisa berubah dan tidak dijamin stabil.

`<Suspense>` menampilkan **satu** state loading untuk seluruh subtree yang punya async dependency.

### Async Dependencies yang Ditunggu

1. Komponen dengan **async setup()** — termasuk `<script setup>` dengan `await` top-level.
2. **Async components** (lihat di atas).

```vue
<script setup>
// top-level await → komponen ini jadi async dependency
const res = await fetch('/api/posts')
const posts = await res.json()
</script>

<template>
  <ul>
    <li v-for="p in posts" :key="p.id">{{ p.title }}</li>
  </ul>
</template>
```

### Slots: `#default` dan `#fallback`

```vue
<Suspense>
  <!-- subtree dengan async dependency -->
  <Dashboard />

  <template #fallback>
    Loading...
  </template>
</Suspense>
```

- Kedua slot hanya boleh punya **satu immediate child node**.
- Render awal: default slot dirender **di memori**; ada async dependency → state **pending** → tampilkan fallback; semua resolved → state **resolved** → tampilkan default.
- Tanpa async dependency → langsung resolved.
- Setelah resolved, kembali ke pending **hanya jika root node #default diganti**; dependency baru yang lebih dalam **tidak** memicu revert.
- Saat revert, default lama tetap tampil selama menunggu; bila butuh lebih lama dari prop `timeout` (ms), baru fallback tampil. `timeout: 0` → fallback langsung saat default diganti.

### Props & Events

```ts
interface SuspenseProps {
  timeout?: string | number
  suspensible?: boolean
}
```

- `timeout` (ms / string) — batas tampilan default lama saat revert ke pending.
- `suspensible` — bila `true`, penanganan async dependency diserahkan ke parent `<Suspense>` (untuk nested Suspense).
- Events: `@pending` (masuk pending), `@resolve` (konten `#default` selesai resolve), `@fallback` (fallback ditampilkan). Di JSX/render function: `onPending`, `onResolve`, `onFallback`.

```vue
<Suspense @pending="onPending" @resolve="onResolved" @fallback="onFallback">
  <Dashboard />
  <template #fallback>Loading…</template>
</Suspense>
```

### Error Handling

`<Suspense>` **tidak** menyediakan error handling sendiri. Tangkap async error memakai opsi `errorCaptured` / hook `onErrorCaptured()` pada komponen **parent** dari `<Suspense>`:

```vue
<script setup>
import { onErrorCaptured } from 'vue'

onErrorCaptured((err) => {
  console.error('async error', err)
  return false // stop propagasi
})
</script>
```

### Nesting dengan Transition, KeepAlive, RouterView

Urutan nesting menentukan perilaku — contoh resmi:

```vue
<RouterView v-slot="{ Component }">
  <template v-if="Component">
    <Transition mode="out-in">
      <KeepAlive>
        <Suspense>
          <component :is="Component" />
          <template #fallback>
            Loading...
          </template>
        </Suspense>
      </KeepAlive>
    </Transition>
  </template>
</RouterView>
```

Catatan: lazy route component Vue Router (dynamic import) **berbeda** dari async component dan saat ini **tidak** memicu `<Suspense>` — tapi descendants-nya bisa.

### Nested Suspense (Vue 3.3+)

```vue
<Suspense>
  <component :is="DynamicAsyncOuter">
    <Suspense suspensible>
      <component :is="DynamicAsyncInner" />
    </Suspense>
  </component>
</Suspense>
```

Tanpa `suspensible`, inner `<Suspense>` diperlakukan sebagai komponen sync oleh parent — ketika `DynamicAsyncInner` berganti bisa muncul node kosong dan beberapa siklus patch. Dengan `suspensible`, seluruh penanganan async dependency (termasuk events) diserahkan ke parent, dan inner hanya jadi boundary resolusi/patching.

### Rules & Caveats

1. `<Suspense>` experimental; jangan andalkan API final.
2. Hanya `async setup()` (dan async component) yang **ditunggu**; hook `onMounted` berjalan **setelah mount**, jadi fetch di `onMounted` tidak ikut ditahan — fallback sudah hilang sebelum data datang.
3. Fetch **di dalam setup()** (`await` langsung) agar ikut tertahan Suspense — perhatikan juga timing SSR: setup berjalan di server saat SSR, jadi data yang di-fetch harus di-serial (di Nuxt: `useAsyncData`/`payload`) agar hydration cocok.
4. Async error tidak tertangani Suspense → wajib `onErrorCaptured` di parent.
5. `#default` dan `#fallback` hanya boleh satu immediate child (bukan banyak sibling).
6. Perubahan root `#default` memicu revert; siapkan `timeout` bila ingin fallback muncul saat pergantian lambat.

## Di Balik Layar: Kompilasi & Runtime

**1. <script setup> dengan top-level await** dikompilasi menjadi `async setup()` → komponen menunda mount sampai semua await selesai; Vue merestore current instance setelah tiap await (transform compiler) agar `inject()`/`useSlots()` tetap jalan.

**2. Lifecycle normal yang tertahan:**

```text
async setup() ──await──► setup selesai ──► mount ──► onMounted
      │
      └─ selama await: Suspense menampilkan #fallback (state pending)
```

**3. defineAsyncComponent** membuat wrapper component. Saat wrapper dirender untuk pertama kali, ia memanggil `loader()`; selama promise pending ia render `loadingComponent` (setelah `delay`); resolve → render inner component dan meneruskan props/slots; reject/timeout → render `errorComponent`.

**4. Suspense resolution:** default slot dirender ke "buffer" vnode; traversal bertemu async dep → tandai pending → tampilkan fallback vnode; ketika semua promise resolve → patch ke default vnode. Revert terjadi hanya saat root `#default` berbeda (key/type berubah).

## Catatan Nuxt

### `<NuxtPage>` = RouterView + Transition + KeepAlive + Suspense

```vue
<template>
  <RouterView v-slot="{ Component }">
    <Transition>
      <KeepAlive>
        <Suspense>
          <component :is="Component" />
        </Suspense>
      </KeepAlive>
    </Transition>
  </RouterView>
</template>
```

Konsekuensi penting: komponen halaman baru di-mount **sebelum** halaman lama unmount (berbeda dari Vue biasa) — perhatikan lifecycle hook dan overlap data fetching saat navigasi. Lihat [slots](/concepts/learning/slots) untuk props `pageKey`, `transition`, `keepalive`.

### `preloadRouteComponents` & `prefetchComponents`

```ts
// preload route component agar navigasi tidak ter-block
// tidak di-await agar setup tidak tertahan; tidak berpengaruh di server
preloadRouteComponents('/dashboard')

const submit = async () => {
  const results = await $fetch('/api/authentication')
  if (results.token) await navigateTo('/dashboard')
}
```

- Nuxt **sudah otomatis preload** route yang dibutuhkan saat memakai `<NuxtLink>`.
- `prefetchComponents('MyGlobalComponent')` — prefetch komponen **global** (PascalCase, bisa array); catatan: implementasi saat ini berperilaku sama dengan `preloadComponents`; tidak berpengaruh di server.

### `<ClientOnly>`

Render komponen hanya di client; isi default slot **di-tree-shake dari build server** (CSS di dalamnya mungkin tidak ter-inline di HTML awal).

```vue
<template>
  <ClientOnly fallback-tag="span" fallback="Loading comments...">
    <Comment />
  </ClientOnly>
</template>
```

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Tipe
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
        placeholderTag
      </code>
      
       | <code>
        fallbackTag
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      Tag yang dirender di server
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        placeholder
      </code>
      
       | <code>
        fallback
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      Konten yang dirender di server
    </td>
  </tr>
  
  <tr>
    <td>
      slot <code>
        #fallback
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      Konten server sampai <code>
        <ClientOnly>
      </code>
      
       mount
    </td>
  </tr>
</tbody>
</table>

Akses elemen di dalamnya: watch template ref dengan `{ once: true }` (baru ada setelah mount).

### `<NuxtClientFallback>` (experimental)

Wajib `experimental.clientFallback: true` di `nuxt.config`. Merender content di client **jika anaknya error saat SSR**.

- Event: `@ssr-error` (hanya terpicu di server).
- Props: `fallbackTag`/`placeholderTag` (`string`, default `div`), `fallback`/`placeholder` (`string`, **raw HTML — jangan terima input tak terpercaya, risiko XSS; pakai slot #fallback**), `keepFallback` (`boolean`, default `false`).
- Slot: `#fallback` — konten server bila default slot gagal render.

### `useLazyAsyncData` & `useLazyFetch`

Wrapper `useAsyncData`/`useFetch` dengan `lazy: true` otomatis — **navigasi tidak ditahan**, fetch jalan di background:

```vue
<script setup lang="ts">
const { status, data: posts } = await useLazyFetch('/api/posts')
</script>

<template>
  <div v-if="status === 'pending'">Loading ...</div>
  <div v-else-if="status === 'error'">Error loading posts</div>
  <div v-else>
    <div v-for="post in posts" :key="post.id"><!-- … --></div>
  </div>
</template>
```

- Signature, parameters, return values **sama persis** dengan `useAsyncData`/`useFetch` (data, refresh/execute, error, status, pending, clear).
- `await` hanya menginisialisasi, **tidak menunggu data**; selalu cek `status === 'pending'` / `'error'` di template.
- Keduanya **reserved name** (di-transform compiler) — jangan menamai fungsi sendiri `useLazyAsyncData`/`useLazyFetch`.
- Default (`useAsyncData`/`useFetch` non-lazy) **memblokir navigasi** sampai handler selesai.

## Pitfall / Kesalahan Umum

### 1. Fetch di `onMounted` padahal pakai Suspense

```vue
<!-- ❌ onMounted berjalan setelah mount; fallback sudah hilang, isi kosong dulu -->
<script setup>
import { onMounted, ref } from 'vue'

const posts = ref([])
onMounted(async () => {
  posts.value = await (await fetch('/api/posts')).json()
})
</script>
```

```vue
<!-- ✅ Fix: await di setup agar ditahan <Suspense> -->
<script setup>
const posts = await $fetch('/api/posts')
</script>
```

### 2. Mengandalkan loadingComponent saat Suspense mengambil alih

```js
// ❌ Karena suspensible default true dan ada <Suspense> di parent,
// opsi ini DIABAIKAN — tidak akan tampil
const Editor = defineAsyncComponent({
  loader: () => import('./Editor.vue'),
  loadingComponent: Spinner,
  delay: 200
})
```

```js
// ✅ Fix: opts-out dari Suspense, atau pindahkan loading ke #fallback Suspense
const Editor = defineAsyncComponent({
  loader: () => import('./Editor.vue'),
  loadingComponent: Spinner,
  suspensible: false
})
```

### 3. Banyak immediate child di slot Suspense

```vue
<!-- ❌ Hanya boleh satu immediate child -->
<Suspense>
  <Dashboard />
  <Sidebar />
  <template #fallback>Loading</template>
</Suspense>
```

```vue
<!-- ✅ Fix: bungkus satu root -->
<Suspense>
  <div>
    <Dashboard />
    <Sidebar />
  </div>
  <template #fallback>Loading</template>
</Suspense>
```

### 4. Async error lolos tanpa handler

```vue
<!-- ❌ Suspense tidak punya error handling sendiri; promise reject tanpa jaring -->
<Suspense><Dashboard /><template #fallback>…</template></Suspense>
```

```vue
<!-- ✅ Fix: onErrorCaptured di parent Suspense -->
<script setup>
import { onErrorCaptured } from 'vue'
onErrorCaptured((err) => { showError.value = true; return false })
</script>
```

### 5. Lupa cek `status` pada lazy fetch

```vue
<!-- ❌ posts masih null saat mulai v-for → error / list kosong sempet -->
<script setup>
const { data: posts } = await useLazyFetch('/api/posts')
</script>
<template>
  <ul><li v-for="p in posts" :key="p.id">{{ p.title }}</li></ul>
</template>
```

```vue
<!-- ✅ Fix: guard status -->
<script setup>
const { status, data: posts } = await useLazyFetch('/api/posts')
</script>
<template>
  <div v-if="status === 'pending'">Loading…</div>
  <ul v-else-if="status === 'success'">
    <li v-for="p in posts" :key="p.id">{{ p.title }}</li>
  </ul>
</template>
```

### 6. Async component di-import statis (tidak pernah split)

```js
// ❌ Bundle awal tetap besar; defineAsyncComponent tidak terpakai
import HeavyChart from './HeavyChart.vue'
```

```js
// ✅ Fix: dynamic import di dalam loader
const HeavyChart = defineAsyncComponent(() => import('./HeavyChart.vue'))
```

## Perbandingan: Async Component vs Suspense vs Nuxt Lazy

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        defineAsyncComponent
      </code>
    </th>
    
    <th>
      <code>
        <Suspense>
      </code>
    </th>
    
    <th>
      Nuxt lazy (<code>
        useLazyFetch
      </code>
      
      /<code>
        useLazyAsyncData
      </code>
      
      )
    </th>
    
    <th>
      <code>
        preloadRouteComponents
      </code>
      
       / <code>
        prefetchComponents
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Masalah
    </td>
    
    <td>
      Kode komponen terlalu besar
    </td>
    
    <td>
      Satu loading state untuk subtree async
    </td>
    
    <td>
      Navigasi tidak boleh ter-block fetch
    </td>
    
    <td>
      Navigasi tersendat menunggu kode route
    </td>
  </tr>
  
  <tr>
    <td>
      Mekanisme
    </td>
    
    <td>
      Split + load on render
    </td>
    
    <td>
      Menunggu async deps → <code>
        #fallback
      </code>
    </td>
    
    <td>
      Fetch jalan di background
    </td>
    
    <td>
      Download kode di background
    </td>
  </tr>
  
  <tr>
    <td>
      Unit kerja
    </td>
    
    <td>
      1 komponen
    </td>
    
    <td>
      Seluruh subtree
    </td>
    
    <td>
      1 request data
    </td>
    
    <td>
      1 route / komponen global
    </td>
  </tr>
  
  <tr>
    <td>
      Loading UI
    </td>
    
    <td>
      <code>
        loadingComponent
      </code>
      
       (+<code>
        delay
      </code>
      
      )
    </td>
    
    <td>
      Slot <code>
        #fallback
      </code>
    </td>
    
    <td>
      <code>
        status === 'pending'
      </code>
      
       di template
    </td>
    
    <td>
      Tidak ada (diam, prefetch saja)
    </td>
  </tr>
  
  <tr>
    <td>
      Error UI
    </td>
    
    <td>
      <code>
        errorComponent
      </code>
      
       (+<code>
        timeout
      </code>
      
      )
    </td>
    
    <td>
      <code>
        onErrorCaptured
      </code>
      
       parent
    </td>
    
    <td>
      <code>
        status === 'error'
      </code>
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Block navigasi
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya (render tertahan)
    </td>
    
    <td>
      Tidak (itu gunanya)
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Server-side
    </td>
    
    <td>
      Di-split per client load
    </td>
    
    <td>
      Dipakai <code>
        <NuxtPage>
      </code>
    </td>
    
    <td>
      Payload via <code>
        useAsyncData
      </code>
    </td>
    
    <td>
      Efek hanya di client
    </td>
  </tr>
  
  <tr>
    <td>
      Experimental
    </td>
    
    <td>
      Tidak (lazy hydration 3.5+ baru)
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
</tbody>
</table>

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      Aksi
    </th>
    
    <th>
      Syntax
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Async component
    </td>
    
    <td>
      <code>
        defineAsyncComponent(() => import('./X.vue'))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dengan opsi
    </td>
    
    <td>
      <code>
        defineAsyncComponent({ loader, loadingComponent, delay: 200, errorComponent, timeout: 3000, suspensible: true })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Opt-out Suspense
    </td>
    
    <td>
      <code>
        suspensible: false
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Lazy hydration
    </td>
    
    <td>
      <code>
        hydrate: hydrateOnVisible()
      </code>
      
       / <code>
        hydrateOnIdle()
      </code>
      
       / <code>
        hydrateOnMediaQuery(q)
      </code>
      
       / <code>
        hydrateOnInteraction(e)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Suspense
    </td>
    
    <td>
      <code>
        <Suspense><Comp /><template #fallback>…</template></Suspense>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Props Suspense
    </td>
    
    <td>
      <code>
        :timeout="300"
      </code>
      
      , <code>
        :suspensible="true"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Events Suspense
    </td>
    
    <td>
      <code>
        @pending
      </code>
      
      , <code>
        @resolve
      </code>
      
      , <code>
        @fallback
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Async setup
    </td>
    
    <td>
      Top-level <code>
        await
      </code>
      
       di <code>
        <script setup>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Tangkap error async
    </td>
    
    <td>
      <code>
        onErrorCaptured()
      </code>
      
       di parent Suspense
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt preload route
    </td>
    
    <td>
      <code>
        preloadRouteComponents('/path')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt prefetch global comp
    </td>
    
    <td>
      <code>
        prefetchComponents('MyComponent')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Client only
    </td>
    
    <td>
      <code>
        <ClientOnly fallback-tag="span">…</ClientOnly>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      SSR error fallback
    </td>
    
    <td>
      <code>
        <NuxtClientFallback @ssr-error="fn">
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Lazy data
    </td>
    
    <td>
      <code>
        useLazyFetch(url)
      </code>
      
      , <code>
        useLazyAsyncData(key, fn)
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Dynamic import hanya untuk komponen berat/rarely used** — komponen kecil yang selalu tampil biarkan sinkron agar tidak ada loading state sia-sia.
2. **Sediakan loadingComponent + errorComponent** pada async component standalone; atur `timeout` untuk jaringan lambat.
3. **Satu <Suspense> sebagai boundary** (per layout/halaman) — jangan bertumpuk untuk setiap komponen kecil.
4. **Fetch di setup(), bukan onMounted**, bila ingin ikut ditahan Suspense; di Nuxt pakai `useAsyncData` agar payload di-share ke client (hindari double fetch saat hydration).
5. **Lazy fetch selalu cek status** (`pending`/`error`) sebelum memakai `data`.
6. **Komponen yang butuh browser API** → `<ClientOnly>` (bukan Suspense); **komponen yang bisa error saat SSR** → `<NuxtClientFallback>`.
7. **Navigasi ke halaman berat** → andalkan preload `<NuxtLink>` atau `preloadRouteComponents` untuk `navigateTo`.
8. **Lazy hydration untuk SSR-heavy**: `hydrateOnVisible` untuk below-the-fold, `hydrateOnInteraction` untuk widget interaktif.

## Sumber

- [https://vuejs.org/guide/components/async.html](https://vuejs.org/guide/components/async.html)
- [https://vuejs.org/guide/built-ins/suspense.html](https://vuejs.org/guide/built-ins/suspense.html)
- [https://vuejs.org/api/built-in-components.html](https://vuejs.org/api/built-in-components.html)
- [https://nuxt.com/docs/4.x/api/utils/preload-route-components](https://nuxt.com/docs/4.x/api/utils/preload-route-components)
- [https://nuxt.com/docs/4.x/api/utils/prefetch-components](https://nuxt.com/docs/4.x/api/utils/prefetch-components)
- [https://nuxt.com/docs/4.x/api/components/client-only](https://nuxt.com/docs/4.x/api/components/client-only)
- [https://nuxt.com/docs/4.x/api/components/nuxt-client-fallback](https://nuxt.com/docs/4.x/api/components/nuxt-client-fallback)
- [https://nuxt.com/docs/4.x/api/composables/use-lazy-async-data](https://nuxt.com/docs/4.x/api/composables/use-lazy-async-data)
- [https://nuxt.com/docs/4.x/api/composables/use-lazy-fetch](https://nuxt.com/docs/4.x/api/composables/use-lazy-fetch)

Catatan URL: `https://nuxt.com/docs/4.x/api/utils/prefetch-route-components` mengembalikan 404; util yang benar adalah `preloadRouteComponents` (`/api/utils/preload-route-components`) dan `prefetchComponents` (`/api/utils/prefetch-components`).

## Related

- [component-registration](/concepts/learning/component-registration) — registrasi global async via `app.component`
- [single-file-components](/concepts/learning/single-file-components) — tujuan dynamic `import()` SFC
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — `onMounted` berjalan setelah Suspense resolve
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref` yang diisi setelah await
- [props](/concepts/learning/props) — props/slots diteruskan wrapper async ke inner component
- [template-directives](/concepts/learning/template-directives) — `v-if` untuk state pending/error di template
- [template-syntax](/concepts/learning/template-syntax) — binding `status`/`data` hasil lazy fetch
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — `$attrs` diteruskan oleh wrapper async
- [component-events](/concepts/learning/component-events) — error/ready events dari komponen async
- [slots](/concepts/learning/slots) — `<NuxtLayout>`/`<NuxtPage>` dibangun di atas slot (#16)
- [provide-inject](/concepts/learning/provide-inject) — inject service di dalam async component (#17)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #20 dari 82 topik
