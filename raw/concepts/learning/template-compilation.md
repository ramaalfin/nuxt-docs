# Vue Template Compilation

> 

## Vue Template Compilation

> **Urutan baca**: #1 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 3. Templates.
> Sebelumnya: — (awal) · Berikutnya: #2 components → [component-registration](/concepts/learning/component-registration) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa perlu tahu isi "dapur" template?**
Saat teman-teman menulis `{{ judul }}`, Vue tidak membacanya tiap detik di
browser — ia **mengompilasi** template jadi fungsi JavaScript yang dioptimasi
di awal. Memahami proses ini menjelaskan banyak larangan aneh yang sering
ditemui: kenapa nama properti harus unik, kenapa `v-if` + `v-for` di satu tag
dilarang, dan kenapa Vue bisa secepat itu. Anggap ini buku resep: tidak wajib
hafal, tapi tahu kenapa kuenya mengembang membuat Anda tidak asal menambah bahan.

> **Pembagian kerja halaman**: Halaman ini adalah **overview praktis** — bagaimana kompilasi template di-trigger (build-time vs runtime), bagaimana Vite/Nuxt meng-wiring compiler-nya, kompilasi SSR, debug error compile, dan dampaknya ke performa. Untuk **internals mendalam** (AST node types 0–13, tokenizer, patch flag bitmask lengkap, block tree, generated helpers), baca [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals). Kedua halaman saling melengkapi, tidak saling menggantikan.

Vue compiler mengubah template HTML menjadi optimized JavaScript render function. Konsep intinya: **template adalah DSL yang dikompilasi**, bukan string yang di-parse berulang kali di browser.

## Mental Model Singkat

Bayangkan template sebagai "source code" dan render function sebagai "hasil build":

```text
template string  ──[compile, SEKALI]──►  render function
                                              │
                     render() dipanggil tiap update (reactive effect)
                                              │
                                         vnodes → patch → DOM
```

Tiga kalimat yang cukup untuk mengingat seluruh sistem:

1. **Compile sekali, render berkali-kali** — kompilasi mahal dilakukan sekali (dev server start / production build / request SSR), render function murah dipanggil setiap ada update.
2. **Compiler meninggalkan hint untuk runtime** — patch flags, static hoisting, dan block tree membuat runtime bisa melewati sebagian besar tree ([compiler-informed virtual DOM](https://vuejs.org/guide/extras/rendering-mechanism)).
3. **Compiler ada di mana-mana secara konsep** — yang berbeda hanyalah *kapan* dan *di mana* ia dijalankan: di Vite (build), di browser (runtime build), atau di server (SSR render).

## Pipeline Ringkas SFC

```vue
<!-- .vue SFC -->
<script setup>const msg = ref('hi')</script>
<template><p>{{ msg }}</p></template>
<style scoped>p { color: red }</style>
```

SFC adalah format framework-spesifik yang **harus** di-pre-compile oleh [`@vue/compiler-sfc`](https://github.com/vuejs/core/tree/main/packages/compiler-sfc) menjadi JavaScript + CSS standar:

```text
MyComponent.vue
    │
    ▼ @vue/compiler-sfc (via @vitejs/plugin-vue / vue-loader)
    │
    ├── <script setup> → compiled setup function + exports
    │     (macros defineProps/defineEmits diproses di sini)
    │
    ├── <template> → compileTemplate() → render function
    │     (parse → transform → generate — detail di [[vue-template-fundamentals]])
    │
    ├── <style> → CSS module / scoped style (attribute scope di-hash)
    │
    ▼
JS module standar: export default { setup, render, __scopeId, ... }
```

Hasil kompilasi adalah **ES module biasa** — bisa di-import seperti module lain. Di development, `<style>` di-inject sebagai `<style>` tag native untuk HMR; di production di-extract ke satu file CSS.

Untuk detail pipeline template di dalam SFC (AST, optimasi, helpers), lanjutkan ke [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals). Untuk format file-nya sendiri, lihat [single-file-components](/concepts/learning/single-file-components).

## Kapan Build-time vs Runtime Compilation

### Build-time (Recommended — default hampir semua proyek)

```vue
<!-- .vue SFC - compiled at build time -->
<script setup>
const message = ref('Hello')
</script>

<template>
  <p>{{ message }}</p>
</template>

<!-- Build tools (Vite, Vue CLI) handle compilation -->
<!-- Output: optimized render function -->
```

Template dikompilasi oleh build tool menjadi render function; **runtime compiler tidak dikirim ke browser**. Ini jalur yang dipakai `create-vue`, Nuxt, Vue CLI, dan hampir semua proyek produksi.

### Runtime

```javascript
// Runtime compilation (larger bundle)
import { createApp, h } from 'vue'

const app = createApp({
  template: `<p>{{ message }}</p>`,
  data() {
    return { message: 'Hello' }
  }
})

app.mount('#app')
// Requires full compiler build (~15KB larger)
```

Runtime compilation membutuhkan **full build** (`vue` dengan compiler di dalamnya, bukan `vue.runtime.*`). Pemicunya:

- Properti `template` pada component options yang tidak punya render function.
- `innerHTML` container saat `app.mount()` (root component tanpa `template`/`render`) — Vue memakai isi container sebagai template.
- Pemanggilan programatik `compile()` dari `'vue'`.

Catatan production: bundle membengkak **~14 kb** (min+gzip) karena compiler ikut ter-bundle, ditambah biaya `new Function()` untuk mengevaluasi render function — yang juga tidak kompatibel dengan CSP ketat tanpa `unsafe-eval`.

### Kapan memilih apa

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Pilihan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Aplikasi standar (SPA/SSR/Nuxt)
    </td>
    
    <td>
      Build-time — sudah otomatis
    </td>
  </tr>
  
  <tr>
    <td>
      Template dari user/CMS yang tidak diketahui saat build
    </td>
    
    <td>
      Runtime compiler (sadari trade-off size + keamanan)
    </td>
  </tr>
  
  <tr>
    <td>
      Progressive enhancement di HTML statis
    </td>
    
    <td>
      Bisa pertimbangkan <a href="https://github.com/vuejs/petite-vue" rel="nofollow">
        petite-vue
      </a>
      
       (6 kb)
    </td>
  </tr>
  
  <tr>
    <td>
      Butuh <code>
        app.config.compilerOptions
      </code>
      
       (delimiters, whitespace, isCustomElement)
    </td>
    
    <td>
      Hanya dihormati full build; di build-time set lewat opsi <code>
        @vitejs/plugin-vue
      </code>
    </td>
  </tr>
</tbody>
</table>

```javascript
// app.config.compilerOptions — hanya untuk full build (runtime compiler)
app.config.compilerOptions.delimiters = ['${', '}']   // hindari konflik mustache backend
app.config.compilerOptions.whitespace = 'preserve'
app.config.compilerOptions.isCustomElement = (tag) => tag.startsWith('ion-')
```

Dengan build setup, opsi yang sama harus diteruskan ke compiler lewat konfigurasi build tool, bukan lewat `app.config`:

```typescript
// vite.config.ts
import vue from '@vitejs/plugin-vue'

export default {
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('ion-'),
          delimiters: ['${', '}']
        }
      }
    })
  ]
}
```

## Bagaimana Nuxt / Vite Meng-wire Compiler

### Vite

`@vitejs/plugin-vue` mendaftarkan transform hook untuk setiap file `*.vue`. Alurnya:

```text
dev:  request *.vue → transform → compile (on-the-fly, cached) → serve ESM
build: scan semua *.vue → compile per file → Rollup bundle render functions
```

Plugin ini memanggil `@vue/compiler-sfc` di balik layar: `parse()` memecah SFC menjadi blocks, lalu `compileScript()` + `compileTemplate()` menghasilkan modul JS. Tidak ada kompilasi yang terjadi di browser.

### Nuxt 4

Nuxt menggunakan Vite secara default (opsional webpack) — jadi wiring-nya identik dengan Vite di atas. Tambahan khusus Nuxt:

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  // ssr: true (default, universal rendering) | false (client-only)
  vite: {
    plugins: [customVuePlugin()],   // plugin Vite tambahan, opsional
    vue: {
      template: {
        compilerOptions: { /* sama seperti @vitejs/plugin-vue */ }
      }
    }
  }
})
```

- **Dev**: `nuxt dev` menjalankan Vite dev server — kompilasi per-file on demand + HMR.
- **Build**: `nuxt build` mengompilasi seluruh SFC untuk server bundle **dan** client bundle (dua output).
- Tidak ada opsi "aktifkan compiler template di client" — Nuxt selalu memakai jalur build-time; render mode (universal/client-only/hybrid) tidak mengubah cara kompilasi, hanya *di mana* render function dijalankan. Lihat [Rendering Modes](https://nuxt.com/docs/4.x/guide/concepts/rendering).

## Runtime vs Build-time Compilation (Perbandingan Lanjutan)

```text
Build-time (SFC):
  ✅ Smaller bundle size
  ✅ Better performance
  ✅ Better TypeScript support
  ✅ Template errors caught at build time
  ❌ Requires build step

Runtime:
  ✅ No build step required
  ✅ Dynamic templates
  ❌ Larger bundle (+14-15KB)
  ❌ Worse performance
  ❌ No type checking
```

Ilustrasi perbedaan output — template yang sama dikompilasi di dua mode:

```javascript
// mode: 'module' (build-time) — helpers di-import, tree-shakeable
import { createElementVNode as _createElementVNode, toDisplayString as _toDisplayString, openBlock as _openBlock, createElementBlock as _createElementBlock } from "vue"

export function render(_ctx, _cache) {
  return (_openBlock(), _createElementBlock("div", null, [
    _createElementVNode("p", null, _toDisplayString(_ctx.msg), 1 /* TEXT */)
  ]))
}

// mode: 'function' (runtime) — semua di-scope function, helper global
function render(_ctx, _cache) {
  return (_openBlock(), _createElementBlock("div", null, [
    _createElementVNode("p", null, _toDisplayString(_ctx.msg), 1)
  ]))
}
```

## Kompilasi SSR

SSR tidak mengubah pipeline kompilasi template — yang berubah adalah **eksekusi** render function-nya di server, plus tahap hydration di client.

### Alur SSR + Hydration

```text
Server                                          Client
──────                                          ──────
createSSRApp(App)                               createSSRApp(App)  ← mode hydrate
      │                                               │
renderToString(app) → HTML string                     │
      │                                               │
      ▼                                               ▼
  kirim HTML ──────────────────────────►  app.mount('#app')
                                          mencocokkan DOM yang ada
                                          dengan vnode (hydration)
                                          → reactive effect aktif
```

```javascript
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'

const app = createSSRApp({
  data: () => ({ msg: 'hello' }),
  template: `<div>{{ msg }}</div>`
})

const html = await renderToString(app)
// '<div>hello</div>' — siap dikirim sebagai response
```

API `vue/server-renderer` menyediakan beberapa bentuk output:

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Bentuk output
    </th>
    
    <th>
      Untuk
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        renderToString(app, ctx?)
      </code>
    </td>
    
    <td>
      <code>
        Promise<string>
      </code>
    </td>
    
    <td>
      Kasus umum, kecil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        renderToNodeStream(app)
      </code>
      
       / <code>
        pipeToNodeWritable
      </code>
    </td>
    
    <td>
      Node.js stream
    </td>
    
    <td>
      SSR Node besar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        renderToWebStream(app)
      </code>
      
       / <code>
        pipeToWebWritable
      </code>
    </td>
    
    <td>
      Web <code>
        ReadableStream
      </code>
    </td>
    
    <td>
      Edge/workers
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        renderToSimpleStream(app, ctx, options)
      </code>
    </td>
    
    <td>
      Stream interface sederhana
    </td>
    
    <td>
      Kustom
    </td>
  </tr>
</tbody>
</table>

`ctx` (SSRContext) bisa mengumpulkan data tambahan selama render — mis. `ctx.teleports` untuk konten `<Teleport>`. Di dalam komponen, context diakses via `useSSRContext()` (hanya saat SSR, jaga dengan `import.meta.env.SSR`).

### Di client: createSSRApp vs createApp

```javascript
import { createSSRApp } from 'vue'
import App from './App.vue'

// Mode hydrate: mount() mencocokkan DOM server, bukan replace
const app = createSSRApp(App)
app.mount('#app')
```

Dengan `createApp` biasa, mount akan **mengganti** DOM server — kehilangan seluruh benefit SSR. Dengan `createSSRApp`, Vue memakai patch flags dan tree flattening untuk hydrasi parsial: hanya block nodes + dynamic descendants yang di-traverse.

### Hydration mismatch

Saat output server ≠ vnode client, Vue memperingati **hydration mismatch** dan memperbaiki DOM (dengan biaya). Penyebab umum: `Date.now()`, `Math.random()`, akses `window`/`document` di render, atau data yang berubah antara render server dan hydrate. Atribut `data-allow-mismatch` (dengan nilai `text`, `children`, `class`, `style`, `attribute`) bisa menekan warning untuk kasus yang disengaja. Di Nuxt, `<ClientOnly>` adalah cara paling praktis untuk komponen client-only.

## Catatan Singkat: Custom Renderer

Vue memisahkan **compiler** (template → vnodes) dari **renderer** (vnodes → backend). Dengan `createRenderer()` dari `@vue/runtime-core`, vnodes yang sama bisa di-patch ke backend non-DOM (canvas, WebGL, terminal) tanpa mengubah pipeline kompilasi:

```javascript
import { createRenderer } from '@vue/runtime-core'

const { createApp } = createRenderer({
  createElement(type) { /* buat node canvas, dst */ },
  patchProp(el, key, prev, next) { /* … */ },
  insert(el, parent) { /* … */ }
})
```

Template tetap dikompilasi ke vnodes seperti biasa; hanya fungsi mount/patch yang diganti. Ini yang memungkinkan ekosistem seperti Vue Custom Elements dan renderer game/canvas.

## Template Compilation Errors & Cara Debugging

Vue compiler menangkap error di compile time:

```vue
<!-- ❌ Compile error: invalid expression -->
<p>{{ }}</p>

<!-- ❌ Compile error: unterminated string -->
<p>{{ 'hello }}</p>

<!-- ⚠️ Runtime warning: invalid key -->
<div v-for="item in items" :key="undefined">
```

### Kelompok error compile

<table>
<thead>
  <tr>
    <th>
      Contoh
    </th>
    
    <th>
      Tipe
    </th>
    
    <th>
      Saat terdeteksi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        {{ }}
      </code>
      
       kosong, string tak tertutup, tag tidak balance
    </td>
    
    <td>
      Syntax error
    </td>
    
    <td>
      Parse (dev overlay Vite menampilkan file + baris)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-if
      </code>
      
       tanpa <code>
        v-else-if
      </code>
      
       yang valid, <code>
        <template v-slot>
      </code>
      
       di elemen HTML
    </td>
    
    <td>
      Structural error
    </td>
    
    <td>
      Transform
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-for
      </code>
      
       tanpa <code>
        :key
      </code>
    </td>
    
    <td>
      Warning (bukan fatal)
    </td>
    
    <td>
      Transform / runtime dev
    </td>
  </tr>
  
  <tr>
    <td>
      Ekspresi dengan assignment (<code>
        {{ a = 1 }}
      </code>
      
      )
    </td>
    
    <td>
      Invalid expression
    </td>
    
    <td>
      Parse
    </td>
  </tr>
  
  <tr>
    <td>
      Component tidak dikenal
    </td>
    
    <td>
      Runtime warning
    </td>
    
    <td>
      Render (<code>
        resolveComponent
      </code>
      
      )
    </td>
  </tr>
</tbody>
</table>

### Strategi debugging

1. **Dev server Vite**: compile error muncul sebagai overlay dengan stack trace ke file `.vue` + baris template — perbaiki di sana, jangan copy-paste ke runtime compiler.
2. **Template Explorer**: tempel template ke [template-explorer.vuejs.org](https://template-explorer.vuejs.org/) untuk melihat AST dan render function hasil kompilasi tanpa menjalankan aplikasi.
3. **Compile programatik**: `const { code, errors } = compile(tpl, { onError(e) { … } })` untuk inspeksi manual (lihat [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) bagian Programmatic Compilation).
4. **Warning Vue dev**: `app.config.warnHandler` menangkap warning runtime (termasuk hasil keputusan cerdas compiler di runtime) — lihat [error-handling](/concepts/learning/error-handling).
5. **Perhatikan perbedaan dev/prod**: sebagian komentar dan validasi di-strip di production; selalu debug di development build.

## v-memo (Vue 3.2+)

Memori sub-tree untuk skip re-rendering:

```vue
<script setup>
import { ref } from 'vue'

const list = ref([...])
const filter = ref('all')

// Only re-render list items when 'list' or 'filter' changes
// NOT when any other data changes
</script>

<template>
  <div v-for="item in list" :key="item.id" v-memo="[item.id === filter]">
    <!-- Only re-render when filter matches this item -->
    <p>{{ item.name }}</p>
    <span>{{ item.status }}</span>
  </div>
</template>
```

`v-memo` dikompilasi menjadi wrapper `_withMemo(deps, vnodeFactory, memoId, dirty)` — dependency check dilakukan runtime dengan perbandingan shallow elemen array. Detail transform-nya ada di [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals).

## Performance Impact

1. **Static content** → Gunakan `v-once` atau `v-memo`
2. **Large lists** → Virtual scrolling + `v-memo`
3. **Conditional rendering** → `v-show` untuk toggle yang sering
4. **Avoid deep nesting** → Flatten template structure
5. **Use <template>** → grouping tanpa extra DOM node

```text
Template Size → Compilation Time → Bundle Size
     ↓                ↓                ↓
  Smaller         Faster          Smaller
  = Better        = Better        = Better
```

Dampak makro terhadap performa (dari sudut kompilasi):

- **Page load**: build-time compilation menghapus ~14 kb compiler dari payload dan memungkinkan tree-shaking helper yang tidak dipakai.
- **Update performance**: patch flags + tree flattening membuat diff hanya menyentuh dynamic nodes — inilah alasan "Vue cepat tanpa manual optimization" pada kasus umum.
- **Hydration**: patch flags mempercepat pencocokan DOM server; block tree membuat hydration berjalan parsial.
- **Code splitting**: karena hasil kompilasi adalah ES module biasa, dynamic `import()` pada SFC bekerja normal — gabungkan dengan `defineAsyncComponent` untuk route/component lazy loading.

## Perbandingan: Build-time vs Runtime vs SSR Compile

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Build-time
    </th>
    
    <th>
      Runtime
    </th>
    
    <th>
      SSR compile
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Kapan compile
    </td>
    
    <td>
      Dev server / build
    </td>
    
    <td>
      Saat app jalan (sekali per template)
    </td>
    
    <td>
      Setiap request (atau cached)
    </td>
  </tr>
  
  <tr>
    <td>
      Di mana
    </td>
    
    <td>
      Mesin developer/CI
    </td>
    
    <td>
      Browser user
    </td>
    
    <td>
      Server
    </td>
  </tr>
  
  <tr>
    <td>
      Bundle impact
    </td>
    
    <td>
      Compiler tidak ikut
    </td>
    
    <td>
      +~14 kb (full build)
    </td>
    
    <td>
      Compiler di server; client tetap runtime-only
    </td>
  </tr>
  
  <tr>
    <td>
      Template errors
    </td>
    
    <td>
      Terdeteksi saat dev/build
    </td>
    
    <td>
      Baru terdeteksi saat render
    </td>
    
    <td>
      Terdeteksi saat request (atau build utk Nuxt)
    </td>
  </tr>
  
  <tr>
    <td>
      Optimasi (hoisting, flags)
    </td>
    
    <td>
      Penuh
    </td>
    
    <td>
      Penuh (output sama)
    </td>
    
    <td>
      Penuh
    </td>
  </tr>
  
  <tr>
    <td>
      Dynamic template user
    </td>
    
    <td>
      Tidak bisa (tanpa runtime)
    </td>
    
    <td>
      Bisa
    </td>
    
    <td>
      Bisa (jarang dipakai)
    </td>
  </tr>
  
  <tr>
    <td>
      Determinisme SSR
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Wajib — hindari nilai non-deterministik
    </td>
  </tr>
  
  <tr>
    <td>
      Pemakaian tipikal
    </td>
    
    <td>
      Semua proyek Vite/Nuxt
    </td>
    
    <td>
      CMS, playground
    </td>
    
    <td>
      Nuxt universal, <code>
        @vue/server-renderer
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Binding ke hydration
    </td>
    
    <td>
      —
    </td>
    
    <td>
      —
    </td>
    
    <td>
      Harus match output client; <code>
        createSSRApp
      </code>
    </td>
  </tr>
</tbody>
</table>

## Pitfall / Kesalahan Umum

### 1. Membawa runtime compiler tanpa kebutuhan

```javascript
// ❌ import dari 'vue' penuh + template option di SPA produksi
import { createApp } from 'vue' // pastikan resolve ke vue.runtime.* bila pakai bundler
```

```typescript
// ✅ Fix: pastikan bundler resolve runtime-only build
// vite: default create-vue sudah benar; custom setup cek alias
resolve: { alias: { vue: 'vue/dist/vue.runtime.esm-bundler.js' } }
```

Gejala: bundle ~14 kb lebih besar, peringatan "You are running the esm-bundler build…". Fix: pakai SFC + build-time compilation.

### 2. Mengira perbedaan render mode = perbedaan kompilasi

SSR, CSR, hybrid, dan islands di Nuxt **semuanya** memakai kompilasi SFC yang sama di build time. Yang berbeda hanyalah runtime execution (server vs browser) dan hydration. Menyetel `ssr: false` tidak "menonaktifkan kompilasi", dan menambah runtime compiler tidak membantu SSR.

### 3. Compile error "hilang" di production build

Sebagian validasi dan komentar di-strip saat `NODE_ENV=production`. Error compile yang terlewat di dev (mis. karena tidak memperhatikan overlay Vite) akan gagal diam-diam atau muncul sebagai perilaku aneh. Selalu perhatikan overlay dev dan jalankan build lokal sebelum deploy.

### 4. Runtime template + CSP ketat

Render function hasil `compile()` mode function dievaluasi dengan `new Function()`. Di lingkungan dengan Content-Security-Policy tanpa `unsafe-eval`, runtime compilation **gagal**. Solusi: build-time compilation, atau relax CSP (tidak disarankan).

### 5. Hydration mismatch yang disalahkan ke compiler

```javascript
// ❌ Bukan bug compiler — output server dan client memang berbeda
const t = Date.now()
```

```vue
<!-- ✅ Fix: komponen client-only -->
<ClientOnly>
  <Timestamp />
</ClientOnly>
```

Compiler bekerja benar di dua sisi; mismatch terjadi karena render function menghasilkan output berbeda tergantung environment. Debug dengan membandingkan HTML server (view source) vs DOM setelah hydrate.

### 6. Mengharapkan optimasi compiler pada render function tulisan tangan

Render function manual tidak mendapat static hoisting, patch flags, atau block tree dari compiler — Vue menganggap output-nya dinamis (`BAIL` pada bagian yang tidak bisa dianalisis). Jangan berharap "menulis h() = lebih cepat dari template"; ukur dulu. Lihat [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) pitfall #4.

### 7. `v-memo` / `v-once` dipakai sebagai "fix" kompilasi

`v-memo` dan `v-once` adalah optimasi update (runtime), bukan optimasi kompilasi. Menambahkannya tidak mempercepat proses compile, dan kalau deps-nya salah justru menampilkan data basi. Pahami dulu alur compile→render sebelum memakainya.

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      Aksi
    </th>
    
    <th>
      Cara
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Kompilasi programatik
    </td>
    
    <td>
      <code>
        import { compile } from 'vue'
      </code>
      
       → <code>
        compile(template, opts)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kompilasi SFC
    </td>
    
    <td>
      <code>
        @vue/compiler-sfc
      </code>
      
      : <code>
        parse()
      </code>
      
       → <code>
        compileScript()
      </code>
      
       + <code>
        compileTemplate()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Wiring di Vite
    </td>
    
    <td>
      <code>
        @vitejs/plugin-vue
      </code>
      
       (opsi <code>
        template.compilerOptions
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Wiring di Nuxt
    </td>
    
    <td>
      Otomatis via Vite; override lewat <code>
        vite.vue.template
      </code>
      
       di <code>
        nuxt.config.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      SSR render string
    </td>
    
    <td>
      <code>
        createSSRApp(App)
      </code>
      
       + <code>
        renderToString(app)
      </code>
      
       dari <code>
        vue/server-renderer
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Hydrate di client
    </td>
    
    <td>
      <code>
        createSSRApp(App).mount('#app')
      </code>
      
       (bukan <code>
        createApp
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Suppress mismatch
    </td>
    
    <td>
      <code>
        <div data-allow-mismatch="text">…
      </code>
      
       atau <code>
        <ClientOnly>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Inspeksi output compile
    </td>
    
    <td>
      <a href="https://template-explorer.vuejs.org/" rel="nofollow">
        template-explorer.vuejs.org
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Runtime compiler options
    </td>
    
    <td>
      <code>
        app.config.compilerOptions
      </code>
      
       (full build only)
    </td>
  </tr>
  
  <tr>
    <td>
      Custom renderer
    </td>
    
    <td>
      <code>
        createRenderer()
      </code>
      
       dari <code>
        @vue/runtime-core
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Compile mode
    </td>
    
    <td>
      <code>
        'module'
      </code>
      
       (default build) / <code>
        'function'
      </code>
      
       (runtime)
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Jadikan build-time compilation satu-satunya jalur** kecuali ada kebutuhan dinamis yang terbukti; SFC + Vite sudah menutupi 99% kasus.
2. **Jangan pernah kompilasi string user di client tanpa sandbox** — template = code; risiko injection sama seperti `eval`.
3. **Periksa overlay dev setiap sesi** — compile error tertangkap paling murah saat itu juga, bukan di production.
4. **Gunakan Template Explorer saat men-debug performa** — lihat apakah node yang Anda kira statis justru kena patch flags (karena ada binding tak sengaja).
5. **Untuk aplikasi content-heavy, pilih SSR/SSG** (Nuxt universal) supaya HTML terkirim dari server; kompilasi tetap build-time.
6. **Jaga render deterministik** agar hydration mulus; pindahkan efek samping environment ke `onMounted`.
7. **Aktifkan code splitting pada route & komponen berat** — hasil kompilasi adalah ES module, manfaatkan dynamic import + `defineAsyncComponent`.
8. **Ukur sebelum mengoptimasi** — `app.config.performance = true` di dev untuk menandai compile/render/patch di Chrome DevTools performance timeline.
9. **Samakan compiler options antar environment** — opsi `delimiters`/`isCustomElement` di Vite harus konsisten, atau output dev dan build bisa berbeda.
10. **Di Nuxt, ingat dua bundle (server + client)** — plugin/directive Vue yang didaftarkan harus tersedia di keduanya (atau dibuat `.client.ts`/`.server.ts` secara eksplisit).

## Sumber

- [https://vuejs.org/guide/extras/rendering-mechanism](https://vuejs.org/guide/extras/rendering-mechanism)
- [https://vuejs.org/guide/scaling-up/sfc](https://vuejs.org/guide/scaling-up/sfc)
- [https://vuejs.org/guide/essentials/application](https://vuejs.org/guide/essentials/application)
- [https://vuejs.org/api/application](https://vuejs.org/api/application)
- [https://vuejs.org/api/render-function](https://vuejs.org/api/render-function)
- [https://vuejs.org/api/ssr](https://vuejs.org/api/ssr)
- [https://vuejs.org/guide/best-practices/performance](https://vuejs.org/guide/best-practices/performance)
- [https://vuejs.org/guide/extras/render-function](https://vuejs.org/guide/extras/render-function)
- [https://nuxt.com/docs/4.x/guide/concepts/rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering)
- [https://template-explorer.vuejs.org/](https://template-explorer.vuejs.org/)

## Related

- [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) — internals mendalam: AST, tokenizer, patch flags, block tree, generated helpers
- [single-file-components](/concepts/learning/single-file-components) — format SFC dan `@vue/compiler-sfc`
- [template-syntax](/concepts/learning/template-syntax) — sintaks yang dikompilasi (interpolation, directives, dynamic args)
- [template-directives](/concepts/learning/template-directives) — directives yang menghasilkan AST node DIRECTIVE
- [error-handling](/concepts/learning/error-handling) — `warnHandler`, `onErrorCaptured`, dan error runtime setelah kompilasi
- [component-registration](/concepts/learning/component-registration) — resolusi komponen yang gagal muncul sebagai runtime warning
- [slots](/concepts/learning/slots) — bagaimana `<slot>` dikompilasi (`renderSlot`, `withCtx`, slot flags)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #1 dari 82 topik
