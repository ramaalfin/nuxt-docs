# Global Properties

> 

## Global Properties

> **Urutan baca**: posisi **#19** dari 82 · seksi **6. App Configurations** —
> [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) · Sebelumnya: [event-handling](/concepts/learning/event-handling) (#18) ·
> Berikutnya: [async-components](/concepts/learning/async-components) (#20)

**Kenapa app.config.globalProperties bukan tempat menyimpan apa saja?**
Saat butuh sesuatu yang bisa dipakai semua komponen (misal utilitas analytics),
ada godaan menaruhnya di globalProperties agar tidak perlu import. Tapi
seperti menaruh semua alat dapur di meja: mudah dijangkau, tapi tidak jelas
milik siapa dan mengotori ruang. Vue sendiri menyediakan jalur yang lebih rapi
(composable + provide), dan halaman ini membandingkan keempatnya beserta
alasan memilih salah satu.

"Global properties" adalah sebutan untuk semua API yang mendaftarkan sesuatu pada
**application instance** sehingga tersedia bagi (hampir) semua komponen, tanpa
di-pass lewat props. Vue menyediakan beberapa mekanisme berbeda dengan trade-off
berbeda, dan Nuxt menambahkan lapisannya sendiri (`app.config`, `runtimeConfig`,
plugins).

Empat jalur utama di Vue murni:

1. `app.config.globalProperties` — properti `$…` yang bisa diakses semua instance.
2. `app.provide(key, value)` + `inject` — dependency injection lintas subtree/app.
3. Vue plugin via `app.use()` — paket instalasi (biasanya memakai no. 1 dan/atau 2).
4. Composable — fungsi biasa, "global" hanya karena di-import di mana pun.

Dokumentasi resmi menekankan: *"As with anything global, this should be used
sparingly."*

## app.config.globalProperties

**Anchor**: [`app.config.globalProperties`](https://vuejs.org/api/application#app-config-globalproperties)

```ts
interface AppConfig {
  globalProperties: Record<string, any>
}
```

Pengganti `Vue.prototype` milik Vue 2 yang sudah tidak ada di Vue 3.

```js
import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App)

app.config.globalProperties.msg = 'hello'

app.mount('#app')
```

`msg` kini bisa diakses di template komponen mana pun dan di `this` instance mana
pun:

```vue
<script setup>
// <script setup> TIDAK punya `this` → akses via instance sangat terbatas;
// untuk <script setup> gunakan provide/inject atau composable
</script>

<template>
  <p>{{ msg }}</p>
</template>
```

```js
// Options API
export default {
  mounted() {
    console.log(this.msg) // 'hello'
  }
}
```

**Perilaku penting:**

- **Konflik**: jika nama bentrok dengan properti milik komponen, **properti
komponen menang** (prioritas lokal > global).
- **Tidak reaktif secara ajaib**: nilai object/ref yang kamu daftarkan tetap
reaktif menurut aturan Vue biasa, tetapi property itu sendiri adalah statis
registry per-app.
- Berlaku **per application instance** — aplikasi lain di halaman yang sama tidak
melihatnya.
- Bisa dipakai juga untuk memperluas akses ekspresi template ke global yang
seharusnya tidak ada (lihat *Restricted Globals Access* di
[template-syntax](/concepts/learning/template-syntax)).

### TypeScript augmentation

Agar `this.$analytics` / `$analytics` di template tidak error TS, deklarasikan
`ComponentCustomProperties`:

```ts
// types/vue.d.ts
import type { Analytics } from './analytics'

declare module 'vue' {
  interface ComponentCustomProperties {
    $msg: string
    $analytics: Analytics
  }
}

export {}
```

## App-Level APIs Lainnya

Semua berasal dari [Application API](https://vuejs.org/api/application) —
catat anchor-nya karena dipakai sebagai referensi silang di wiki:

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Anchor
    </th>
    
    <th>
      Signature (ringkas)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        createApp()
      </code>
    </td>
    
    <td>
      <code>
        #createapp
      </code>
    </td>
    
    <td>
      <code>
        createApp(rootComponent, rootProps?): App
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        createSSRApp()
      </code>
    </td>
    
    <td>
      <code>
        #createssrapp
      </code>
    </td>
    
    <td>
      mode hydration, penggunaan sama dengan <code>
        createApp
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.mount()
      </code>
    </td>
    
    <td>
      <code>
        #app-mount
      </code>
    </td>
    
    <td>
      <code>
        mount(rootContainer: Element | string): ComponentPublicInstance
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.unmount()
      </code>
    </td>
    
    <td>
      <code>
        #app-unmount
      </code>
    </td>
    
    <td>
      <code>
        unmount(): void
      </code>
      
       — jalankan unmount hooks seluruh tree
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.onUnmount()
      </code>
    </td>
    
    <td>
      <code>
        #app-onunmount
      </code>
    </td>
    
    <td>
      <code>
        onUnmount(callback: () => any): void
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.component()
      </code>
    </td>
    
    <td>
      <code>
        #app-component
      </code>
    </td>
    
    <td>
      <code>
        component(name)
      </code>
      
       / <code>
        component(name, component): this
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.directive()
      </code>
    </td>
    
    <td>
      <code>
        #app-directive
      </code>
    </td>
    
    <td>
      <code>
        directive(name)
      </code>
      
       / <code>
        directive(name, def): this
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.use()
      </code>
    </td>
    
    <td>
      <code>
        #app-use
      </code>
    </td>
    
    <td>
      <code>
        use(plugin: Plugin, ...options: any[]): this
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.mixin()
      </code>
    </td>
    
    <td>
      <code>
        #app-mixin
      </code>
    </td>
    
    <td>
      <code>
        mixin(mixin: ComponentOptions): this
      </code>
      
       — <strong>
        tidak direkomendasikan
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.provide()
      </code>
    </td>
    
    <td>
      <code>
        #app-provide
      </code>
    </td>
    
    <td>
      <code>
        provide<T>(key: InjectionKey<T> | symbol | string, value: T): this
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.runWithContext()
      </code>
    </td>
    
    <td>
      <code>
        #app-runwithcontext
      </code>
    </td>
    
    <td>
      <code>
        runWithContext<T>(fn: () => T): T
      </code>
      
       (Vue 3.3+)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.version
      </code>
    </td>
    
    <td>
      <code>
        #app-version
      </code>
    </td>
    
    <td>
      <code>
        version: string
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.config
      </code>
    </td>
    
    <td>
      <code>
        #app-config
      </code>
    </td>
    
    <td>
      object konfigurasi aplikasi
    </td>
  </tr>
</tbody>
</table>

### `app.config` (daftar lengkap, anchor `#app-config-*`)

<table>
<thead>
  <tr>
    <th>
      Property
    </th>
    
    <th>
      Anchor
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
        errorHandler
      </code>
    </td>
    
    <td>
      <code>
        #app-config-errorhandler
      </code>
    </td>
    
    <td>
      <code>
        (err, instance, info) => void
      </code>
      
       — lihat <a href="/concepts/learning/error-handling">
        error-handling
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        warnHandler
      </code>
    </td>
    
    <td>
      <code>
        #app-config-warnhandler
      </code>
    </td>
    
    <td>
      <code>
        (msg, instance, trace) => void
      </code>
      
       — dev only
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        performance
      </code>
    </td>
    
    <td>
      <code>
        #app-config-performance
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
      
      , tracing devtool (dev only)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        compilerOptions
      </code>
    </td>
    
    <td>
      <code>
        #app-config-compileroptions
      </code>
    </td>
    
    <td>
      <code>
        isCustomElement
      </code>
      
      , <code>
        whitespace
      </code>
      
       (<code>
        'condense'
      </code>
      
       default), <code>
        delimiters
      </code>
      
       (<code>
        ['{{','}}']
      </code>
      
       default), <code>
        comments
      </code>
      
       (<code>
        false
      </code>
      
       default)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        globalProperties
      </code>
    </td>
    
    <td>
      <code>
        #app-config-globalproperties
      </code>
    </td>
    
    <td>
      registry properti global
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        optionMergeStrategies
      </code>
    </td>
    
    <td>
      <code>
        #app-config-optionmergestrategies
      </code>
    </td>
    
    <td>
      merge strategy untuk custom option
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        idPrefix
      </code>
    </td>
    
    <td>
      <code>
        #app-config-idprefix
      </code>
    </td>
    
    <td>
      prefix untuk <code>
        useId()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        throwUnhandledErrorInProduction
      </code>
    </td>
    
    <td>
      <code>
        #app-config-throwunhandlederrorinproduction
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
      
      , default <code>
        false
      </code>
    </td>
  </tr>
</tbody>
</table>

> Semua konfigurasi app **wajib di-set sebelum app.mount()**.

### `app.component` — global component registration

```js
const app = createApp({})
app.component('MyComponent', { /* options */ })
const MyComponent = app.component('MyComponent') // retrieve
```

Di Nuxt hal ini **tidak umum** — komponen di `app/components/` di-auto-import
(atau pakai `components: [{ ... }]` di `nuxt.config`). Lihat [component-registration](/concepts/learning/component-registration).

### `app.use` — plugins

```js
import { createApp } from 'vue'
import MyPlugin from './plugins/MyPlugin'

const app = createApp({})
app.use(MyPlugin)            // install sekali walau dipanggil berkali-kali
app.use(MyPlugin, options)   // options diteruskan ke install(app, options)
app.mount('#app')
```

Plugin = object dengan method `install()`, atau fungsi biasa yang dijadikan
`install()`.

```js
// plugins/Analytics.js
export default {
  install(app, options) {
    app.config.globalProperties.$analytics = {
      track(name) { console.log('track', name) }
    }
    app.provide('analytics', options)   // sering dipakai bersama provide
  }
}
```

### `app.mixin` — hindari

`app.mixin` menerapkan options ke **setiap** komponen. Didukung di Vue 3 hanya
untuk kompatibilitas mundur; dokumentasi menyarankan **composables** untuk reuse
logika. Global mixin sulit dilacak dan bisa bentrok dengan opsi lokal.

## app.provide / inject

**Anchor**: [`app.provide()`](https://vuejs.org/api/application#app-provide)

```js
import { createApp } from 'vue'
import { inject } from 'vue'

const app = createApp({})
app.provide('message', 'hello')
app.mount('#app')
```

```vue
<script setup>
const message = inject('message')
console.log(message) // 'hello'
</script>
```

Sangat berguna **di dalam plugin**, karena plugin tidak punya akses ke "component
provider" mana pun:

```js
export default {
  install(app) {
    app.provide('cfg', { theme: 'dark' })
    app.config.globalProperties.$cfg = { theme: 'dark' }   // alternatif template
  }
}
```

Aturan inject (detail lengkap di [provide-inject](/concepts/learning/provide-inject)):

- Key boleh `string`, `Symbol` (disarankan), atau `InjectionKey<T>` untuk TS.
- Ref yang di-provide di-`inject`-kan **as-is** (tidak auto-unwrap) → reaktif.
- Kalau beberapa ancestor provide key sama → yang **terdekat** menang.
- Default value: `inject('message', 'default')`, atau factory:
`inject('key', () => new ExpensiveClass(), true)`.
- Mutasi sebaiknya tetap di provider; sediakan fungsi update, atau bungkus dengan
`readonly()`.

```ts
// keys.ts — Symbol mencegah tabrakan nama
export const themeKey = Symbol('theme')
export interface ThemeApi { mode: 'light' | 'dark'; toggle(): void }
```

```vue
<script setup>
import { inject, ref } from 'vue'
import { themeKey } from './keys'

const mode = ref<'light' | 'dark'>('light')
function toggle() { mode.value = mode.value === 'light' ? 'dark' : 'light' }

// reactive karena menyediakan ref + fungsi
provide(themeKey, { mode, toggle })
</script>
```

## Mengapa provide/inject atau composable lebih dipilih

Dokumentasi Vue sendiri menempatkan provide/inject sebagai solusi **prop drilling**
dan menyarankan composables untuk reuse logika:

<table>
<thead>
  <tr>
    <th>
      Kriteria
    </th>
    
    <th>
      <code>
        globalProperties
      </code>
    </th>
    
    <th>
      <code>
        provide/inject
      </code>
    </th>
    
    <th>
      Composable
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Tipe safety
    </td>
    
    <td>
      lemah (<code>
        Record<string, any>
      </code>
      
      )
    </td>
    
    <td>
      kuat dengan <code>
        InjectionKey<T>
      </code>
    </td>
    
    <td>
      kuat (return type biasa)
    </td>
  </tr>
  
  <tr>
    <td>
      Scope
    </td>
    
    <td>
      seluruh app
    </td>
    
    <td>
      subtree (atau app via <code>
        app.provide
      </code>
      
      )
    </td>
    
    <td>
      di mana pun di-import
    </td>
  </tr>
  
  <tr>
    <td>
      Template Options API
    </td>
    
    <td>
      <code>
        this.$x
      </code>
      
       langsung
    </td>
    
    <td>
      <code>
        this.$x
      </code>
      
       via <code>
        inject
      </code>
      
       option
    </td>
    
    <td>
      tidak langsung (set dulu)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <script setup>
      </code>
    </td>
    
    <td>
      <strong>
        tidak ada <code>
          this
        </code>
      </strong>
      
       → harus lewat template/instance
    </td>
    
    <td>
      <code>
        inject()
      </code>
      
       biasa
    </td>
    
    <td>
      ✅ paling natural
    </td>
  </tr>
  
  <tr>
    <td>
      Dukungan HMR/trace
    </td>
    
    <td>
      jejak global, sulit dilacak
    </td>
    
    <td>
      eksplisit per komponen
    </td>
    
    <td>
      eksplisit
    </td>
  </tr>
  
  <tr>
    <td>
      Testability
    </td>
    
    <td>
      butuh app instance
    </td>
    
    <td>
      butuh provider wrapper
    </td>
    
    <td>
      mudah (fungsi murni)
    </td>
  </tr>
  
  <tr>
    <td>
      Dokumentasi API komponen
    </td>
    
    <td>
      tidak terlihat
    </td>
    
    <td>
      terlihat di kode
    </td>
    
    <td>
      terlihat di kode
    </td>
  </tr>
  
  <tr>
    <td>
      Rekomendasi resmi
    </td>
    
    <td>
      "use sparingly"
    </td>
    
    <td>
      ✅ untuk DI lintas level
    </td>
    
    <td>
      ✅ untuk reuse logika
    </td>
  </tr>
</tbody>
</table>

Kesimpulan yang selaras dengan dokumentasi:

1. **Composable** — pilihan default untuk logic reuse (`useTheme`, `useAnalytics`).
2. **provide/inject** — saat memang butuh dependency lintas subtree (theme, feature
flag, `currentUser`) tanpa prop drilling.
3. **plugin + app.provide** — saat nilai harus tersedia sebelum/meluar dari
komponen mana pun.
4. **globalProperties** — hanya untuk utilitas template kecil yang benar-benar
dipakai di banyak tempat (mis. `$filters` legacy), dengan augmentation TS.
5. **app.config.*** — konfigurasi perilaku framework (error handler, compiler),
bukan state aplikasi.

## Nuxt: app.config.ts + useAppConfig

File `app/app.config.ts` mengekspos konfigurasi **reaktif** yang bisa diubah saat
runtime dan mendukung HMR:

```ts
// app/app.config.ts
export default defineAppConfig({
  theme: {
    primaryColor: '#ababab',
  },
})
```

```vue
<script setup lang="ts">
const appConfig = useAppConfig()
console.log(appConfig.theme)

// update saat runtime (reactive, berlaku semua pemegang referensi)
const appConfig2 = useAppConfig()
updateAppConfig({ theme: { primaryColor: '#123456' } })
</script>
```

Fakta penting:

- **Jangan simpan secret** di `app.config` — ikut ter-bundle ke client.
- Bisa juga didefinisikan via opsi `appConfig` di `nuxt.config`.
- Nuxt meng-auto-generate interface TS; augmentasi manual memakai
`declare module 'nuxt/schema' { interface AppConfig { … } }` (atau
`AppConfigInput` untuk module author; `SharedAppConfig` untuk kode di luar app
context: server routes, `shared/`, `nuxt.config`).
- **Merging strategy** antar layer memakai function merger; key array bisa
dioverride dengan fungsi (`array: () => ['bonjour']`) — hanya di file layer.
- **Keterbatasan**: `app.config.ts` ikut diproses Nitro → tidak bisa import
komponen Vue langsung, sebagian auto-import tidak tersedia.

## Nuxt: runtimeConfig + useRuntimeConfig

`runtimeConfig` di `nuxt.config` memisahkan **secret** dan **public** config:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    apiSecret: '123',              // hanya server
    public: {
      apiBase: '',                 // server + client
    },
  },
})
```

```ini
# .env (dev/build saja; server produksi pakai env dari platform)
NUXT_API_SECRET=api_secret_token
NUXT_PUBLIC_API_BASE=https://nuxtjs.org
```

```vue
<script setup lang="ts">
const config = useRuntimeConfig()

console.log(config.public.apiBase)   // client & server
if (import.meta.server) {
  console.log(config.apiSecret)      // hanya server
}
</script>

<template>
  <!-- public config bisa diakses template via $config.public -->
  <a :href="$config.public.apiBase">API</a>
</template>
```

Perilaku server vs client:

- **Server**: seluruh runtime config tersedia, **read-only** (mencegah kebocoran
konteks antar request).
- **Client**: hanya `runtimeConfig.public` dan `runtimeConfig.app` (dipakai Nuxt
internal); objek bisa ditulis dan reaktif.
- Override env harus **didefinisikan dulu** di `nuxt.config` (agar sembarang env
tidak bocor ke kode app) dan memakai prefix `NUXT_` dengan `_` sebagai pemisah
case (`NUXT_PUBLIC_API_BASE` → `runtimeConfig.public.apiBase`).
- Nilai env di-cast otomatis (`destr`): `NUXT_MY_VAR=4848e0` → number `4848`;
bila harus string, bungkus kutip literal: `NUXT_MY_VAR='"4848e0"'`.
- Namespace `app` (berisi `baseURL`, `cdnURL`) adalah **reserved**.
- Runtime config harus **serializable** — fungsi/Set/Map tidak boleh ditaruh di
`nuxt.config`.

```ts
// server route
export default defineEventHandler(async (event) => {
  const { apiSecret, public: { apiBase } } = useRuntimeConfig(event)
  return await $fetch(apiBase + '/data', {
    headers: { Authorization: `Bearer ${apiSecret}` },
  })
})
```

> Catatan keamanan: jangan me-render key secret ke template atau mengoperkannya ke
> `useState`.

## Nuxt: plugins & `nuxtApp.provide`

Plugin di `app/plugins/` **auto-registered** (hanya file level atas / `index.ts`
subdirektori), argumen pertama `nuxtApp`:

```ts
// app/plugins/hello.ts
export default defineNuxtPlugin((nuxtApp) => {
  return {
    provide: {
      hello: (msg: string) => `Hello ${msg}!`,
    },
  }
})
```

Pemakaian di komponen:

```vue
<script setup lang="ts">
const { $hello } = useNuxtApp()
</script>

<template>
  <div>{{ $hello('world') }}</div>
</template>
```

Atau langsung di `nuxtApp` (dari guide NuxtApp):

```ts
const nuxtApp = useNuxtApp()
nuxtApp.provide('hello', (name: string) => `Hello ${name}!`)
console.log(nuxtApp.$hello('name')) // "Hello name!"
```

Fakta penting:

- Helper hasil `provide` tersedia sebagai **$hello** di template dan di
`useNuxtApp()`, dan otomatis ter-typed bila kamu mengembalikannya dari plugin.
- **Rekomendasi resmi Nuxt**: lebih suka **composable** daripada menyumbang helper
global — menghindari polusi namespace dan menjaga bundle entry tetap kecil.
- `ref`/`computed` yang di-provide **tidak auto-unwrap** di template.
- Suffix `.client.ts` / `.server.ts` membatasi plugin hanya di satu sisi;
default kedua sisi.
- Urutan: `01.myPlugin.ts`, `02.myOther.ts` (diurutkan sebagai string);
object syntax mendukung `enforce: 'pre'|'post'`, `parallel: true`,
`dependsOn: ['my-plugin']`, serta `hooks` langsung.
- Vue plugin tetap dipasang lewat `nuxtApp.vueApp.use(VueGtag, options)` —
inilah padanan `app.use()` di Nuxt.

```ts
// app/plugins/analytics.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(VueGtag, { property: { id: 'G-XXXX' } })
  nuxtApp.hook('app:mounted', () => { /* client-only */ })
})
```

Untuk mengakses config & instance:

```ts
const nuxtApp = useNuxtApp()        // lempar error jika di luar konteks
const safe = tryUseNuxtApp()        // null jika tidak ada konteks
const config = useRuntimeConfig()
const cfg = useAppConfig()
```

## Contoh: keempat mekanisme untuk kasus yang sama

Kasus: `$analytics` global.

```vue
<!-- 1. globalProperties (Vue murni, Options API-friendly) -->
<script>
export default { mounted() { this.$analytics.track('mount') } }
</script>
```

```vue
<!-- 2. provide/inject -->
<script setup>
const analytics = inject('analytics')
analytics.track('mount')
</script>
```

```vue
<!-- 3. composable (paling disukai) -->
<script setup>
import { useAnalytics } from '~/composables/useAnalytics'
const analytics = useAnalytics()
analytics.track('mount')
</script>
```

```ts
// 4. Nuxt plugin → $analytics
// app/plugins/analytics.client.ts
export default defineNuxtPlugin(() => ({
  provide: {
    analytics: {
      track: (name: string) => console.log('track', name),
    },
  },
}))
```

```vue
<script setup>
const { $analytics } = useNuxtApp()
$analytics.track('mount')
</script>
```

Roadmap AskVue memakai pola no. 4 untuk `app.config.globalProperties.$analytics`
(sesuai matriks topik `global-properties` → `implement`).

## Pitfall / Kesalahan Umum

### 1. Mengakses `this.$x` di `<script setup>`

```vue
<script setup>
// ❌ Salah — <script setup> tidak punya `this`
onMounted(() => console.log(this.$analytics))

// ✅ Benar
const { $analytics } = useNuxtApp()
onMounted(() => $analytics.track('mount'))
</script>
```

### 2. Menaruh secret di `app.config` / template

```ts
// ❌ Salah — ter-expose ke client bundle
// app/app.config.ts
export default defineAppConfig({ apiSecret: 'sk-xxx' })

// ✅ Benar — runtimeConfig non-public (server only)
// nuxt.config.ts
export default defineNuxtConfig({ runtimeConfig: { apiSecret: '' } })
```

### 3. Membaca config private di client

```vue
<script setup>
const config = useRuntimeConfig()
// ❌ undefined di client
console.log(config.apiSecret)

// ✅
console.log(config.public.apiBase)
if (import.meta.server) console.log(config.apiSecret)
</script>
```

### 4. Global property menimpa properti lokal tanpa sadar

```js
// global: app.config.globalProperties.status = 'global'

// ❌ kebingungan: milik komponen menang — nilai global tidak terpakai
export default {
  props: ['status'] // prioritas lokal > global
}
```

Solusi: beri prefix `$` pada nama global (`$status`) supaya tidak pernah bentrok.

### 5. Composable dipakai di dalam plugin sebelum plugin-nya terdaftar

```ts
// ❌ useAuth bergantung pada plugin auth yang belum jalan
export default defineNuxtPlugin(() => {
  const { user } = useAuth()
})
```

Solusi: atur urutan (`01-auth.ts`, `02-x.ts`) atau object syntax
`dependsOn: ['auth']`, dan ingat composable yang butuh Vue lifecycle tidak jalan
di plugin (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks)).

### 6. `app.use` setelah `mount`

```js
// ❌ aset global tidak akan tersedia / tidak konsisten
app.mount('#app')
app.component('Icon', Icon)

// ✅ semua konfigurasi dulu
app.component('Icon', Icon)
app.mount('#app')
```

## Perbandingan: globalProperties vs provide/inject vs plugin vs composable vs app.config

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        app.config.globalProperties
      </code>
    </th>
    
    <th>
      <code>
        app.provide
      </code>
      
       + <code>
        inject
      </code>
    </th>
    
    <th>
      Vue/Nuxt plugin
    </th>
    
    <th>
      Composable
    </th>
    
    <th>
      <code>
        app.config
      </code>
      
       / Nuxt <code>
        app.config
      </code>
      
       / <code>
        runtimeConfig
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Tujuan
    </td>
    
    <td>
      properti <code>
        $…
      </code>
      
       instan semua komponen
    </td>
    
    <td>
      dependency injection
    </td>
    
    <td>
      instalasi & side effect awal
    </td>
    
    <td>
      reuse logika stateful
    </td>
    
    <td>
      konfigurasi app
    </td>
  </tr>
  
  <tr>
    <td>
      Scope
    </td>
    
    <td>
      1 app instance
    </td>
    
    <td>
      subtree / app
    </td>
    
    <td>
      1 app instance
    </td>
    
    <td>
      di mana pun di-import
    </td>
    
    <td>
      1 app instance
    </td>
  </tr>
  
  <tr>
    <td>
      Akses template
    </td>
    
    <td>
      <code>
        {{ $x }}
      </code>
      
       (Options API juga <code>
        this.$x
      </code>
      
      )
    </td>
    
    <td>
      <code>
        {{ x }}
      </code>
      
       setelah <code>
        inject
      </code>
    </td>
    
    <td>
      via globalProperties/provide yang didaftarkan plugin
    </td>
    
    <td>
      harus di-set di <code>
        setup
      </code>
      
       dulu
    </td>
    
    <td>
      Nuxt: <code>
        useAppConfig()
      </code>
      
       / <code>
        useRuntimeConfig()
      </code>
      
      ; <code>
        $config.public
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses <code>
        <script setup>
      </code>
    </td>
    
    <td>
      tidak ada <code>
        this
      </code>
    </td>
    
    <td>
      <code>
        inject()
      </code>
      
       ✅
    </td>
    
    <td>
      <code>
        useNuxtApp().$x
      </code>
      
       ✅
    </td>
    
    <td>
      ✅
    </td>
    
    <td>
      ✅
    </td>
  </tr>
  
  <tr>
    <td>
      Type safety
    </td>
    
    <td>
      manual augmentasi <code>
        ComponentCustomProperties
      </code>
    </td>
    
    <td>
      <code>
        InjectionKey<T>
      </code>
    </td>
    
    <td>
      auto-typed dari return plugin
    </td>
    
    <td>
      ✅ otomatis
    </td>
    
    <td>
      auto-infer Nuxt / augmentasi <code>
        nuxt/schema
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Reactivity
    </td>
    
    <td>
      manual (ref di global)
    </td>
    
    <td>
      ✅ (provide ref/computed)
    </td>
    
    <td>
      tergantung isi
    </td>
    
    <td>
      ✅
    </td>
    
    <td>
      <code>
        app.config
      </code>
      
       reaktif; <code>
        runtimeConfig
      </code>
      
       client writable, server read-only
    </td>
  </tr>
  
  <tr>
    <td>
      Secret safety
    </td>
    
    <td>
      ❌ semua nilai sama
    </td>
    
    <td>
      ❌ semua nilai sama
    </td>
    
    <td>
      ❌
    </td>
    
    <td>
      ❌
    </td>
    
    <td>
      ✅ <code>
        runtimeConfig
      </code>
      
       non-public (server only)
    </td>
  </tr>
  
  <tr>
    <td>
      Dibuat di
    </td>
    
    <td>
      bootstrap app
    </td>
    
    <td>
      komponen/app
    </td>
    
    <td>
      file plugin
    </td>
    
    <td>
      file composable
    </td>
    
    <td>
      <code>
        nuxt.config
      </code>
      
       / <code>
        app/app.config.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan dipakai
    </td>
    
    <td>
      jarang, utilitas kecil
    </td>
    
    <td>
      theme, flags, service lintas level
    </td>
    
    <td>
      analytics, auth, library eksternal
    </td>
    
    <td>
      <strong>
        default
      </strong>
      
       untuk logic reuse
    </td>
    
    <td>
      sesuai namanya
    </td>
  </tr>
  
  <tr>
    <td>
      Rekomendasi resmi
    </td>
    
    <td>
      "use sparingly"
    </td>
    
    <td>
      ✅ anti prop drilling
    </td>
    
    <td>
      ✅ untuk setup global
    </td>
    
    <td>
      ✅✅ prefer over mixin/global
    </td>
    
    <td>
      ✅
    </td>
  </tr>
</tbody>
</table>

### Vue vs Nuxt: peta padanan

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Vue murni
    </th>
    
    <th>
      Nuxt 4
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Config non-secret reaktif
    </td>
    
    <td>
      <code>
        app.config.globalProperties
      </code>
      
       / custom
    </td>
    
    <td>
      <code>
        app/app.config.ts
      </code>
      
       + <code>
        useAppConfig()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Config + secret
    </td>
    
    <td>
      tidak ada (app config manual)
    </td>
    
    <td>
      <code>
        runtimeConfig
      </code>
      
       + <code>
        useRuntimeConfig()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Helper global <code>
        $x
      </code>
    </td>
    
    <td>
      <code>
        globalProperties
      </code>
    </td>
    
    <td>
      plugin <code>
        provide
      </code>
      
       → <code>
        useNuxtApp().$x
      </code>
      
       (atau composable)
    </td>
  </tr>
  
  <tr>
    <td>
      Dependency lintas tree
    </td>
    
    <td>
      <code>
        app.provide
      </code>
      
       / component <code>
        provide
      </code>
    </td>
    
    <td>
      sama + <code>
        useState()
      </code>
      
       untuk state global
    </td>
  </tr>
  
  <tr>
    <td>
      Setup framework/library
    </td>
    
    <td>
      <code>
        app.use(plugin)
      </code>
    </td>
    
    <td>
      <code>
        defineNuxtPlugin
      </code>
      
       (<code>
        nuxtApp.vueApp.use
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Aset global (component/directive)
    </td>
    
    <td>
      <code>
        app.component
      </code>
      
       / <code>
        app.directive
      </code>
    </td>
    
    <td>
      auto-import; plugin untuk directive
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
      Properti global
    </td>
    
    <td>
      <code>
        app.config.globalProperties.$msg = 'hi'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TS augmentation
    </td>
    
    <td>
      <code>
        declare module 'vue' { interface ComponentCustomProperties { $msg: string } }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Provide app-level
    </td>
    
    <td>
      <code>
        app.provide('key', value)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Inject
    </td>
    
    <td>
      <code>
        const v = inject('key', defaultValue)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Install plugin
    </td>
    
    <td>
      <code>
        app.use(MyPlugin, options)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Register global component
    </td>
    
    <td>
      <code>
        app.component('Name', Comp)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Config error global
    </td>
    
    <td>
      <code>
        app.config.errorHandler = fn
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt app config
    </td>
    
    <td>
      <code>
        app/app.config.ts
      </code>
      
       → <code>
        useAppConfig()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Update app config
    </td>
    
    <td>
      <code>
        updateAppConfig({ … })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt runtime config
    </td>
    
    <td>
      <code>
        nuxt.config.runtimeConfig
      </code>
      
       → <code>
        useRuntimeConfig()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Env override
    </td>
    
    <td>
      <code>
        NUXT_PUBLIC_API_BASE=…
      </code>
      
       / <code>
        NUXT_API_SECRET=…
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Public config di template
    </td>
    
    <td>
      <code>
        $config.public.apiBase
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt plugin
    </td>
    
    <td>
      <code>
        app/plugins/x.ts
      </code>
      
       → <code>
        defineNuxtPlugin((nuxtApp) => …)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Provide helper Nuxt
    </td>
    
    <td>
      <code>
        { provide: { hello: fn } }
      </code>
      
       → <code>
        $hello
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses instance Nuxt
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
      Vue plugin di Nuxt
    </td>
    
    <td>
      <code>
        nuxtApp.vueApp.use(VuePlugin, opts)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Run dalam injection context
    </td>
    
    <td>
      <code>
        app.runWithContext(() => inject('k'))
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Pilih composable lebih dulu** — `globalProperties` dan plugin `provide`
bersifat global dan lebih sulit ditelusuri/diuji.
2. **Pakai provide/inject untuk dependency lintas subtree** — bukan prop drilling,
bukan global (lihat [provide-inject](/concepts/learning/provide-inject)).
3. **Jika tetap memakai globalProperties, beri prefix $** dan tulis augmentasi
`ComponentCustomProperties` agar TypeScript ikut menjaga.
4. **Jangan menyimpan secret di app.config atau globalProperties** — gunakan
`runtimeConfig` non-`public`; jangan render secret ke template/`useState`.
5. **Definisikan semua key runtimeConfig di nuxt.config** dan override dengan
env `NUXT_*` — jangan assign `process.env.OTHER_NAME` sebagai default (hanya
berlaku saat build, pecah di runtime).
6. **Set semua konfigurasi app sebelum app.mount()** (dan sebelum render Nuxt).
7. **Plugin Nuxt: pakai suffix .client/.server** untuk kode yang hanya berlaku
di satu sisi; urutkan dengan prefix angka bila ada ketergantungan.
8. **Hindari app.mixin** — gunakan composable; mixin global menyulitkan
debugging.
9. **Sediakan fungsi, bukan mutasi langsung**, saat provide state reaktif; bungkus
dengan `readonly()` bila injector hanya boleh membaca.
10. **Untuk utilitas template kecil yang dipakai di banyak tempat**, `globalProperties`
masih masuk akal — asalkan didefinisikan sekali di bootstrap, di-augment TS-nya,
dan tidak membawa state sensitif.

## Sumber

- [https://vuejs.org/api/application.html](https://vuejs.org/api/application.html)
- [https://vuejs.org/guide/essentials/application.html](https://vuejs.org/guide/essentials/application.html)
- [https://vuejs.org/guide/components/provide-inject.html](https://vuejs.org/guide/components/provide-inject.html)
- [https://nuxt.com/docs/4.x/directory-structure/app/app-config](https://nuxt.com/docs/4.x/directory-structure/app/app-config)
- [https://nuxt.com/docs/4.x/api/composables/use-app-config](https://nuxt.com/docs/4.x/api/composables/use-app-config)
- [https://nuxt.com/docs/4.x/guide/going-further/runtime-config](https://nuxt.com/docs/4.x/guide/going-further/runtime-config)
- [https://nuxt.com/docs/4.x/api/composables/use-runtime-config](https://nuxt.com/docs/4.x/api/composables/use-runtime-config)
- [https://nuxt.com/docs/4.x/directory-structure/app/plugins](https://nuxt.com/docs/4.x/directory-structure/app/plugins)
- [https://nuxt.com/docs/4.x/guide/going-further/nuxt-app](https://nuxt.com/docs/4.x/guide/going-further/nuxt-app)

## Related

- [provide-inject](/concepts/learning/provide-inject) — mekanisme DI komponen lengkap (Symbol key, reaktif, readonly)
- [props](/concepts/learning/props) — jalur data utama parent → child sebelum memikirkan global
- [component-registration](/concepts/learning/component-registration) — `app.component` vs auto-import Nuxt
- [error-handling](/concepts/learning/error-handling) — `app.config.errorHandler` & `app.config.warnHandler`
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — kapan plugin/hook app dieksekusi (SSR vs client)
- [template-syntax](/concepts/learning/template-syntax) — restricted globals & `app.config.globalProperties`
- [event-handling](/concepts/learning/event-handling) — perbandingan pola binding serupa di template
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #19 pada urutan 82 topik
