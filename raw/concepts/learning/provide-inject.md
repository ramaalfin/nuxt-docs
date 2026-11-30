# Provide / Inject

> 

## Provide / Inject

> **Urutan baca**: #17 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 12. Advanced Topics.
> Sebelumnya: [slots](/concepts/learning/slots) (#16) · Berikutnya: [event-handling](/concepts/learning/event-handling) (#18) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa perlu provide/inject, bukan props biasa?**
Bayangkan tema gelap harus sampai ke komponen di kedalaman level tujuh.
Dengan props, Anda harus meneruskannya melewati enam komponen perantara yang
sebenarnya tidak peduli dengan tema — tiap komponen menambah satu baris
parameter yang tidak dipakai. Provide/inject memotong rantai itu: leluhur
menyediakan (provide), cucu mana pun tinggal mengambil (inject), tanpa
interupsi generasi di tengahnya.

Provide/inject adalah mekanisme **dependency injection**: sebuah komponen menyediakan (**provide**) sebuah value dengan key tertentu, dan komponen mana pun di bawahnya — sekedal apa pun — boleh mengambil (**inject**) value itu tanpa melewati intermediate components. Ini solusi resmi untuk masalah **prop drilling**.

**Kapan pakai:**

1. Data yang dibutuhkan komponen yang sangat dalam (theme, user session, feature flag, locale, router-ish state) dan tidak relevan dengan level menengah.
2. Plugin/app-wide service yang disediakan sekali untuk seluruh tree (biasanya lewat `app.provide`).
3. Menghindari deklarasi prop "asing" di komponen menengah yang hanya meneruskan.

Untuk state bersama di Nuxt, bandingkan dengan `useState` — lihat bagian Nuxt di bawah.

## Prop Drilling — Masalah yang Diselesaikan

```text
App
└─ Layout
   └─ Page
      └─ Section
         └─ DeepChild   ← butuh `theme`
```

Dengan props saja, `theme` harus dideclare dan diteruskan oleh Layout, Page, Section — padahal mereka tidak memakainya. Provide/inject memotong rantai itu:

```text
App ──provide('theme')──► … ──inject('theme')──► DeepChild
```

## provide() — Composition API

```vue
<script setup>
import { provide } from 'vue'

provide(/* key */ 'message', /* value */ 'hello!')
</script>
```

```js
// Tanpa <script setup>: HARUS dipanggil sinkron di dalam setup()
import { provide } from 'vue'

export default {
  setup() {
    provide('message', 'hello!')
  }
}
```

**Signature resmi:**

```ts
function provide<T>(key: InjectionKey<T> | string, value: T): void
```

<table>
<thead>
  <tr>
    <th>
      Parameter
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
        key
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
      
       atau <code>
        Symbol
      </code>
      
      /<code>
        InjectionKey<T>
      </code>
    </td>
    
    <td>
      Injection key untuk lookup oleh descendants
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        value
      </code>
    </td>
    
    <td>
      <code>
        T
      </code>
      
       (tipe apa pun)
    </td>
    
    <td>
      Value yang di-include; boleh reactive (ref/reactive)
    </td>
  </tr>
  
  <tr>
    <td>
      return
    </td>
    
    <td>
      <code>
        void
      </code>
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

Aturan:

- Satu komponen boleh memanggil `provide()` berkali-kali dengan key berbeda.
- **Harus sinkron saat fase setup()** — sama seperti registrasi lifecycle hook (setelah `await`, instance context bisa hilang).
- Menyediakan **ref/reactive** membuat injector terhubung reaktif ke provider.

```js
import { ref, provide } from 'vue'

const count = ref(0)
provide('count', count) // injector menerima ref-nya apa adanya (tidak unwrap)
```

## inject() — Composition API

```vue
<script setup>
import { inject } from 'vue'

const message = inject('message')
</script>
```

**Signature resmi (3 overload):**

```ts
// tanpa default
function inject<T>(key: InjectionKey<T> | string): T | undefined

// dengan default value
function inject<T>(key: InjectionKey<T> | string, defaultValue: T): T

// dengan factory
function inject<T>(
  key: InjectionKey<T> | string,
  defaultValue: () => T,
  treatDefaultAsFactory: true
): T
```

Perilaku:

<table>
<thead>
  <tr>
    <th>
      Kasus
    </th>
    
    <th>
      Hasil
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Key ditemukan
    </td>
    
    <td>
      Value dari <strong>
        parent terdekat
      </strong>
      
       (yang lebih atas men-shadow)
    </td>
  </tr>
  
  <tr>
    <td>
      Ref di-reflect
    </td>
    
    <td>
      Dikirim <strong>
        apa adanya
      </strong>
      
      , tidak auto-unwrap → reaktivitas terjaga
    </td>
  </tr>
  
  <tr>
    <td>
      Key tidak ditemukan, tanpa default
    </td>
    
    <td>
      <code>
        undefined
      </code>
      
       + <strong>
        runtime warning
      </strong>
      
       <code>
        [Vue warn]: injection "…" not found
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Key tidak ditemukan, dengan default
    </td>
    
    <td>
      Default value
    </td>
  </tr>
  
  <tr>
    <td>
      Factory (<code>
        arg ke-3 = true
      </code>
      
      )
    </td>
    
    <td>
      Fungsi dipanggil untuk membuat value
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup>
import { inject } from 'vue'

const path = inject('path')                                  // T | undefined
const count = inject('count')                                // ref, tetap reaktif
const bar = inject('path', '/default-path')                  // T
const fn = inject('fn', () => {})                            // fungsi sebagai default BIASA
const baz = inject('baz', () => new ExpensiveObject(), true) // factory → instance baru
</script>
```

`inject()` juga harus dipanggil sinkron di `setup()`. Terkait: fungsi `hasInjectionContext()` (Vue 3.3+) mengembalikan `true` bila `inject()` boleh dipanggil tanpa warning — dipakai library yang ingin inject internal tanpa memperingatkan user:

```ts
function hasInjectionContext(): boolean
```

## Options API

### Opsi `provide`

```js
export default {
  provide: {
    message: 'hello!' // object biasa: key = injection key, value = yang di-reflect
  }
}
```

Per-instance state (dari `data()`) wajib memakai **sintaks fungsi** agar bisa mengakses `this`:

```js
export default {
  data() {
    return { message: 'hello!' }
  },
  provide() {
    return { message: this.message } // ⚠️ snapshot — TIDAK reaktif otomatis
  }
}
```

Agar reaktif, bungkus dengan `computed`:

```js
import { computed } from 'vue'

export default {
  data() {
    return { message: 'hello!' }
  },
  provide() {
    return { message: computed(() => this.message) }
  }
}
```

### Opsi `inject`

```js
export default {
  inject: ['message'],
  created() {
    console.log(this.message) // injected value
  }
}
```

Injections di-resolve **sebelum** state sendiri, jadi bisa dipakai di `data()`:

```js
export default {
  inject: ['message'],
  data() {
    return { fullMessage: this.message } // boleh
  }
}
```

**Aliasing** (object syntax) — `from` = injection key, key lokal = nama di instance:

```js
export default {
  inject: {
    localMessage: { from: 'message' }
  }
}
```

**Default value** — object syntax wajib untuk default:

```js
export default {
  inject: {
    message: {
      from: 'message',          // opsional bila key sama
      default: 'default value'
    },
    user: {
      default: () => ({ name: 'John' }) // factory untuk non-primitive / per-instance
    }
  }
}
```

## App-Level Provide

```js
import { createApp } from 'vue'

const app = createApp({ /* root component */ })
app.provide('message', 'hello!')
app.mount('#app')
```

- Tersedia untuk **semua** komponen di app ini (bukan cuma descendants satu root component).
- Berguna untuk **plugins**, yang umumnya tidak punya komponen untuk melakukan provide.
- `app.provide()` harus dipanggil sebelum `app.mount()` (seluruh konfigurasi app diselesaikan dulu).

## Working with Reactivity

Rekomendasi dokumentasi: **mutasi tetap di provider** bila memungkinkan, agar state dan mutasinya ko-lokasi. Bila injector perlu memperbarui, provide **fungsi** pemuat mutasi:

```vue
<!-- Provider -->
<script setup>
import { provide, ref } from 'vue'

const location = ref('North Pole')

function updateLocation() {
  location.value = 'South Pole'
}

provide('location', { location, updateLocation })
</script>
```

```vue
<!-- Injector -->
<script setup>
import { inject } from 'vue'

const { location, updateLocation } = inject('location')
</script>

<template>
  <button @click="updateLocation">{{ location }}</button>
</template>
```

Cegah mutasi dari injector dengan `readonly()`:

```vue
<script setup>
import { ref, provide, readonly } from 'vue'

const count = ref(0)
provide('read-only-count', readonly(count))
</script>
```

## InjectionKey & TypeScript

Symbol direkomendasikan untuk aplikasi besar / komponen publik agar bebas collision. Export di file khusus:

```js
// keys.js
export const myInjectionKey = Symbol()
```

```vue
<!-- Provider -->
<script setup>
import { provide } from 'vue'
import { myInjectionKey } from './keys.js'

provide(myInjectionKey, { /* data to provide */ })
</script>
```

```vue
<!-- Injector -->
<script setup>
import { inject } from 'vue'
import { myInjectionKey } from './keys.js'

const injected = inject(myInjectionKey) // tipenya ter-sync dengan provider
</script>
```

Untuk `InjectionKey<T>`: `Symbol()` yang di-cast sehingga tipe value provide dan inject sinkron. Options API tetap bisa pakai symbol:

```js
export default {
  provide() {
    return { [myInjectionKey]: { /* data */ } }
  },
  // injector:
  // inject: { injected: { from: myInjectionKey } }
}
```

## Di Balik Layar: Runtime

1. Setiap instance punya objek `provides` yang **dibuat dengan Object.create(parent.provides)** — rantai resolusi memakai prototype chain, sehingga lookup se-O(depth) dan shadowing otomatis terjadi.
2. `provide(key, value)` menulis ke `instance.provides[key]`. Bila `provides` masih identik dengan punya parent, Vue membuat objek baru dulu agar tidak ikut menimpa parent.
3. `inject(key)` dijalankan **saat setup**, membaca value **sekali** — jadi primitive yang di-provide tidak reaktif secara otomatis; yang reaktif adalah ref/reactive/computed object-nya.
4. Resolusi terjadi sebelum `data()`, `computed`, dan lifecycle pertama; warning muncul jika key tidak ada dan tanpa default.
5. Setelah `await` di luar `<script setup>`, `currentInstance` di-unset → `provide()`/`inject()` di tempat itu bisa gagal/warning. Compiler Vue merestore context untuk `<script setup>` (via unctx transform), tapi pola aman: panggil sinkron di awal setup.

```text
instance.provides  ──prototype──►  parent.provides  ──prototype──►  root provides
      │                                   │                             │
provide('a') di sini men-shadow ──────────┘                             │
inject('a') → ambil yang terdekat ◄─────────────────────────────────────┘
```

## Nuxt: nuxtApp.provide, Plugins, useNuxtApp

### `nuxtApp.provide(name, value)`

```ts
// app/plugins/hello.ts
export default defineNuxtPlugin(() => {
  return {
    provide: {
      hello: (msg: string) => `Hello ${msg}!`,
    },
  }
})
```

```vue
<script setup lang="ts">
// auto tersedia sebagai $hello, atau:
const { $hello } = useNuxtApp()
</script>

<template>
  <div>{{ $hello('world') }}</div>
</template>
```

Bentuk alternatif memanggil langsung: `nuxtApp.provide('hello', name => …)` → `nuxtApp.$hello('name')`. Catatan dokumentasi Nuxt:

- **Disarankan memakai composables** alih-alih menyediakan helper, agar tidak mem-pollute global namespace dan bundle entry tetap kecil.
- Jika plugin menyediakan `ref`/`computed`, ia **tidak di-unwrap** di `<template>` komponen.
- Typing otomatis bila return dari plugin; untuk manual:

```ts
// index.d.ts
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

### Plugin Nuxt (pengganti app.provide untuk app-wide)

- File di `app/plugins/` auto-registered; hanya file top-level (atau `index` subfolder) yang dipindai.
- Suffix `.server` / `.client` untuk load hanya di sisi tertentu.
- Argumen tunggal plugin: `nuxtApp`.
- Urutan registrasi bisa diatur prefix angka `01.`, `02.` (sortir sebagai **string**, jadi pakai `0` di depan angka satu digit); atau object syntax: `enforce: 'pre' | 'post'`, `parallel: true`, `dependsOn: ['my-plugin']`.
- Object syntax juga bisa berisi `hooks` dan `env.islands`.

```ts
// app/plugins/analytics.ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(VueGtag, { property: { id: 'GA_ID' } })
})
```

### `useNuxtApp()` / `tryUseNuxtApp()`

- `useNuxtApp()` mengembalikan Nuxt context (client & server, bukan di Nitro routes); **melempar exception** bila context tidak tersedia.
- `tryUseNuxtApp()` (3.10+) mengembalikan `null` bila tidak ada context.
- Properties penting: `vueApp`, `ssrContext`, `payload`, `isHydrating`, methods `provide`, `hook`, `callHook`, `runWithContext`.
- Di luar plugin/middleware/setup bisa error *"composable that requires access to the Nuxt instance…"* → pakai `nuxtApp.runWithContext(() => …)`.

### `useState` — kapan bukan provide/inject

`useState` adalah pengganti `ref` yang **SSR-friendly**: value diserialisasi ke payload, di-hydrate di client, dan dibagikan lewat key unik. Untuk **state bersama** lintas component di Nuxt, `useState` (atau Pinia) lebih tepat daripada provide/inject:

```ts
// composables/states.ts
export const useColor = () => useState<string>('color', () => 'pink')
```

```vue
<script setup lang="ts">
const color = useColor() // semua pemanggil meng-share ref yang sama
</script>
```

Aturan penting dari dokumentasi: **jangan** mendeklarasikan `const state = ref()` di luar `<script setup>`/`setup()` (`export const myState = ref({})` → state bocor antar request di server); data dalam `useState` harus JSON-serializable (tanpa class/function/symbol).

## Pitfall / Kesalahan Umum

### 1. Key string rawan collision

```vue
<!-- ❌ 'user' sangat umum; bisa bentrok dengan plugin/library lain -->
provide('user', currentUser)
```

```vue
<!-- ✅ Fix: Symbol + InjectionKey di file terpisah -->
// keys.js
export const userKey = Symbol()
provide(userKey, currentUser)
```

### 2. Provide primitive lalu berharap ikut berubah

```vue
<!-- ❌ message adalah snapshot string; update berikutnya tidak terkirim -->
const message = 'hello'
provide('message', message)
message = 'bye'
```

```vue
<!-- ✅ Fix: provide ref/computed -->
const message = ref('hello')
provide('message', message) // injector: const message = inject('message'); message.value
```

### 3. `provide` object di Options API tidak bisa akses `this`

```js
// ❌ this.message undefined di object syntax
export default {
  data() { return { message: 'hi' } },
  provide: { message: this.message }
}
```

```js
// ✅ Fix: fungsi + computed agar reaktif
export default {
  data() { return { message: 'hi' } },
  provide() {
    return { message: computed(() => this.message) }
  }
}
```

### 4. Lupa argumen factory `true`

```js
// ❌ Default-nya jadi FUNGSI itu sendiri, bukan hasil new
const obj = inject('obj', () => new ExpensiveClass())
```

```js
// ✅ Fix: parameter ketiga true
const obj = inject('obj', () => new ExpensiveClass(), true)
```

### 5. `inject()` dipanggil di luar setup

```js
// ❌ Outside setup → warning injection context / hasil undefined
function useTheme() {
  return inject('theme') // dipanggil dari event handler biasa
}
```

```js
// ✅ Fix: pastikan dipanggil selama setup(), atau cek konteks
import { inject, hasInjectionContext } from 'vue'

function useTheme() {
  if (!hasInjectionContext()) return defaultTheme
  return inject('theme', defaultTheme)
}
```

### 6. Injector memutasi state provider langsung

```vue
<!-- ❌ Melanggar prinsip "mutasi di provider"; sulit dilacak siapa yang mengubah -->
const { count } = inject('count')
count.value++
```

```vue
<!-- ✅ Fix: provide beserta API mutasinya, atau readonly() -->
provide('count', { count, increment: () => count.value++ })
// atau: provide('count', readonly(count))
```

### 7. Props drilling level 1–2 dikasih provide/inject

```js
// ❌ Over-engineering: child hanya 1 tingkat di bawah
// parent: provide('title', title)   child: inject('title')
```

```vue
<!-- ✅ Fix: pakai props biasa; provide/inject untuk lintas banyak level -->
<Child :title="title" />
```

## Perbandingan: Props vs provide/inject vs Level Provide

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Props
    </th>
    
    <th>
      provide/inject
    </th>
    
    <th>
      <code>
        app.provide
      </code>
    </th>
    
    <th>
      <code>
        nuxtApp.provide
      </code>
      
       / plugin
    </th>
    
    <th>
      <code>
        useState
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Jangkauan
    </td>
    
    <td>
      1 level (parent → child)
    </td>
    
    <td>
      Seluruh descendants (sedalam apa pun)
    </td>
    
    <td>
      Semua komponen di app
    </td>
    
    <td>
      Semua tempat <code>
        nuxtApp
      </code>
      
       ada
    </td>
    
    <td>
      Semua komponen (key unik)
    </td>
  </tr>
  
  <tr>
    <td>
      API
    </td>
    
    <td>
      <code>
        defineProps
      </code>
    </td>
    
    <td>
      <code>
        provide()
      </code>
      
       / <code>
        inject()
      </code>
    </td>
    
    <td>
      <code>
        app.provide(key, value)
      </code>
    </td>
    
    <td>
      plugin <code>
        return { provide: … }
      </code>
    </td>
    
    <td>
      <code>
        useState(key, init)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Tipe key
    </td>
    
    <td>
      nama prop
    </td>
    
    <td>
      <code>
        string
      </code>
      
       | <code>
        Symbol
      </code>
      
       (<code>
        InjectionKey<T>
      </code>
      
      )
    </td>
    
    <td>
      sama
    </td>
    
    <td>
      <code>
        string
      </code>
      
       → jadi <code>
        $name
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Eksplisit?
    </td>
    
    <td>
      Sangat (tertype, ter-declare)
    </td>
    
    <td>
      Tidak — coupling implisit
    </td>
    
    <td>
      Implisit
    </td>
    
    <td>
      Implisit
    </td>
    
    <td>
      Implisit
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktif
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya jika value reactive
    </td>
    
    <td>
      Ya jika reactive
    </td>
    
    <td>
      Ya (hati-hati unwrap)
    </td>
    
    <td>
      Ya (ref)
    </td>
  </tr>
  
  <tr>
    <td>
      SSR-safe
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya + payload hydration
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Data antar level terdekat
    </td>
    
    <td>
      Theme/flag/session lintas depth
    </td>
    
    <td>
      Library/plugin entry
    </td>
    
    <td>
      Helper app-wide
    </td>
    
    <td>
      State bersama seluruh app
    </td>
  </tr>
  
  <tr>
    <td>
      Alternatif bila besar
    </td>
    
    <td>
      —
    </td>
    
    <td>
      —
    </td>
    
    <td>
      —
    </td>
    
    <td>
      —
    </td>
    
    <td>
      Pinia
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
      Provide (Composition)
    </td>
    
    <td>
      <code>
        provide('key', value)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Inject (Composition)
    </td>
    
    <td>
      <code>
        inject('key')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Inject + default
    </td>
    
    <td>
      <code>
        inject('key', 'fallback')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Inject + factory
    </td>
    
    <td>
      <code>
        inject('key', () => make(), true)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Provide (Options)
    </td>
    
    <td>
      <code>
        provide() { return { key: … } }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Inject (Options)
    </td>
    
    <td>
      <code>
        inject: ['key']
      </code>
      
       / <code>
        inject: { local: { from: 'key', default: … } }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      App-level
    </td>
    
    <td>
      <code>
        app.provide('key', value)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      InjectionKey
    </td>
    
    <td>
      <code>
        export const k: InjectionKey<T> = Symbol()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Deteksi context
    </td>
    
    <td>
      <code>
        hasInjectionContext()
      </code>
      
       (3.3+)
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt helper
    </td>
    
    <td>
      <code>
        defineNuxtPlugin(() => ({ provide: { hi: … } }))
      </code>
      
       → <code>
        $hi
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt context
    </td>
    
    <td>
      <code>
        useNuxtApp()
      </code>
      
       / <code>
        tryUseNuxtApp()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Shared state Nuxt
    </td>
    
    <td>
      <code>
        useState('key', () => init)
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Pakai provide/inject hanya untuk data lintas banyak level** (theme, locale, auth, feature flag); untuk 1–2 level pakai [props](/concepts/learning/props).
2. **Selalu pakai Symbol/InjectionKey<T>** untuk key — bebas collision dan ter-type di provide & inject.
3. **Provide ref/reactive/computed**, bukan snapshot primitive, agar injector tetap reaktif.
4. **Mutasi tetap di provider** — sediakan fungsi mutator bersama value, atau bungkus `readonly()`.
5. **Panggil provide()/inject() sinkron di setup()** — jangan setelah `await` di luar pola `<script setup>`.
6. **Sediakan default** pada `inject()` untuk optional provider; pakai factory (`true`) untuk object mahal/per-instance.
7. **Di Nuxt: state bersama → useState (atau Pinia); helper → composable** lebih disarankan daripada `nuxtApp.provide`.
8. **Plugin Nuxt untuk app-wide service** (analytics, Vue plugin, directive) — ingat urutan registrasi dan suffix `.client`/`.server`.

## Sumber

- [https://vuejs.org/guide/components/provide-inject.html](https://vuejs.org/guide/components/provide-inject.html)
- [https://vuejs.org/guide/essentials/application.html](https://vuejs.org/guide/essentials/application.html)
- [https://vuejs.org/api/composition-api-dependency-injection.html](https://vuejs.org/api/composition-api-dependency-injection.html)
- [https://nuxt.com/docs/4.x/guide/going-further/nuxt-app](https://nuxt.com/docs/4.x/guide/going-further/nuxt-app)
- [https://nuxt.com/docs/4.x/directory-structure/app/plugins](https://nuxt.com/docs/4.x/directory-structure/app/plugins)
- [https://nuxt.com/docs/4.x/api/composables/use-nuxt-app](https://nuxt.com/docs/4.x/api/composables/use-nuxt-app)
- [https://nuxt.com/docs/4.x/getting-started/state-management](https://nuxt.com/docs/4.x/getting-started/state-management)

## Related

- [props](/concepts/learning/props) — alternatif eksplisit untuk pass data 1 level (#15)
- [slots](/concepts/learning/slots) — content projection antar komponen (#16)
- [component-events](/concepts/learning/component-events) — arah komunikasi child → parent
- [template-directives](/concepts/learning/template-directives) — pola template yang memakai injected state
- [template-syntax](/concepts/learning/template-syntax) — binding nilai hasil inject di template
- [single-file-components](/concepts/learning/single-file-components) — `<script setup>` tempat `provide()`/`inject()` dipanggil
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — `$attrs` bukan jalur untuk dependency injection
- [component-registration](/concepts/learning/component-registration) — global component yang mungkin butuh injected service
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`, `computed`, `readonly` yang menopang provide reaktif
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — timing setup vs resolve injection
- [async-components](/concepts/learning/async-components) — `<Suspense>` untuk async setup (#20)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #17 dari 82 topik
