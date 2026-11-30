# Single-File Components (SFC)

> 

## Single-File Components (SFC)

> **Urutan baca**: #12 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 2. Components.
> Sebelumnya: #11 lifecycle-hooks → [lifecycle-hooks](/concepts/learning/lifecycle-hooks) · Berikutnya: #13 attribute-inheritance → [fallthrough-attributes](/concepts/learning/fallthrough-attributes) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa komponen disimpan dalam satu file .vue, bukan HTML+JS+CSS terpisah?**
Karena komponen = satu kesatuan yang tidak bisa dipisahkan: template, logika,
dan tampilan saling bergantung. Kalau dipisah tiga file, mengubah satu komponen
berarti membuka tiga file dan mengingat mana pasangan mana — persis masalah
yang ingin dihindari saat tim beranggotakan banyak orang. File `.vue` menyerahkan
pekerjaan menggabungkannya kepada komponpiler (Vite), sehingga manusia cukup
fokus pada satu berkas per komponen.

Single-File Components (SFC) adalah file format `.vue` yang memungkinkan kamu menggabungkan **template**, **logic**, dan **styling** dalam satu file. Ini adalah defining feature dari Vue.

## Struktur SFC

```vue
<script setup>
import { ref } from 'vue'

const greeting = ref('Hello World!')
</script>

<template>
  <p class="greeting">{{ greeting }}</p>
</template>

<style>
.greeting {
  color: red;
  font-weight: bold;
}
</style>
```

Tiga blok utama:

- **<template>** — Markup HTML untuk view
- **<script>** atau **<script setup>** — Logic dan state
- **<style>** — CSS styling

### Aturan Language Blocks (SFC Spec)

<table>
<thead>
  <tr>
    <th>
      Blok
    </th>
    
    <th>
      Jumlah maksimal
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
        <template>
      </code>
    </td>
    
    <td>
      1
    </td>
    
    <td>
      Di-compile ke render function (<code>
        render
      </code>
      
       option) oleh <code>
        @vue/compiler-dom
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <script>
      </code>
    </td>
    
    <td>
      1 (di luar <code>
        <script setup>
      </code>
      
      )
    </td>
    
    <td>
      Dieksekusi sebagai ES module; default export = options object / hasil <code>
        defineComponent
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <script setup>
      </code>
    </td>
    
    <td>
      1 (di luar <code>
        <script>
      </code>
      
      )
    </td>
    
    <td>
      Jadi isi <code>
        setup()
      </code>
      
      ; jalan <strong>
        tiap instance
      </strong>
      
       dibuat
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <style>
      </code>
    </td>
    
    <td>
      Boleh banyak
    </td>
    
    <td>
      Bisa campur <code>
        scoped
      </code>
      
      , <code>
        module
      </code>
      
      , dan global dalam satu file
    </td>
  </tr>
  
  <tr>
    <td>
      Custom block
    </td>
    
    <td>
      Boleh banyak (<code>
        <docs>
      </code>
      
      , <code>
        <i18n>
      </code>
      
      , <code>
        <gql>
      </code>
      
      , …)
    </td>
    
    <td>
      Ditangani tooling (vite plugin / loader), bukan Vue
    </td>
  </tr>
</tbody>
</table>

```vue
<template>
  <div class="example">{{ msg }}</div>
</template>

<script>
export default {
  data() {
    return { msg: 'Hello world!' }
  }
}
</script>

<style>
.example { color: red; }
</style>

<docs>
Dokumentasi untuk komponen ini — lolos ke custom block loader.
</docs>
```

Komentar di dalam blok memakai sintaks bahasanya masing-masing (HTML/CSS/JS); komentar top-level memakai sintaks HTML `<!-- ... -->`.

## Mengapa SFC?

### Kelebihan

1. **Modular components** — Menggunakan syntax HTML, CSS, JavaScript yang sudah dikenal
2. **Colocation** — Hal yang saling terkait ditempatkan berdekatan
3. **Pre-compiled templates** — Tidak ada runtime compilation cost
4. **Component-scoped CSS** — Style hanya berlaku untuk komponen tersebut
5. **Composition API ergonomics** — `<script setup>` lebih praktis
6. **Compile-time optimizations** — Cross-analyzing template dan script
7. **IDE support** — Auto-completion dan type-checking untuk template expressions
8. **Hot-Module Replacement (HMR)** — Update instant saat development

### Kapan Menggunakan SFC

```text
Recommended:
   - Single-Page Applications (SPA)
   - Static Site Generation (SSG)
   - Non-trivial frontend apps (build step terbayar lewat DX)

Overkill untuk:
   - Enhancing static HTML dengan light interactions
   - → pakai petite-vue (6kB subset Vue)
   - Vue tetap bisa dipakai dari plain JS tanpa build step
```

## Cara Kerja SFC

SFC harus di-compile oleh `@vue/compiler-sfc` ke standard JavaScript:

```text
*.vue file
    ↓
@vue/compiler-sfc
    ↓
Standard JavaScript + CSS
```

### Compilation Pipeline

```text
1. Parse    → Extract <template>, <script>, <style>, custom blocks
2. Compile  → Template → render function (compiler-dom)
              Script   → standard ES module (+ options object)
              Style    → scoped CSS (opsional, via PostCSS)
3. Bundle   → gabungkan ke standard JS module; style di-inject saat dev,
              di-extract jadi file CSS terpisah untuk production
```

### Import SFC seperti Module

```js
import MyComponent from './MyComponent.vue'

export default {
  components: {
    MyComponent
  }
}
```

Hasil compile adalah ES module biasa — jadi SFC bisa dipakai di Vite, webpack (vue-loader), Vitest, bahan Node (dengan loader yang sesuai).

### Build Tools

SFC membutuhkan build tools seperti:

- **Vite** — Recommended, fast development server + HMR
- **Vue CLI** — Based on webpack (maintenance mode)

Untuk melihat hasil compile, gunakan [Vue SFC Playground](https://play.vuejs.org/).

## `<script setup>`

`<script setup>` adalah syntactic sugar compile-time untuk Composition API di dalam SFC, dan merupakan sintaks recommended. Kelebihan dibanding `<script>` biasa: lebih sedikit boilerplate, props/emits dideclare dengan TypeScript murni, performa runtime lebih baik (template di-compile ke render function di scope yang sama, tanpa proxy perantara), dan type inference IDE lebih cepat.

```vue
<script setup>
console.log('hello script setup') // jalan tiap instance dibuat
</script>
```

Poin perilaku:

- Isi `<script setup>` **dieksekusi untuk tiap instance** komponen (bukan sekali per file). `<script>` biasa dieksekusi sekali di module scope saat import.
- **Semua top-level binding** (variabel, deklarasi fungsi, import) otomatis tersedia di template — tanpa `return`, tanpa `methods`.

```vue
<script setup>
import { ref } from 'vue'
import { capitalize } from './helpers'

const msg = ref('Hello!')

function log() {
  console.log(msg.value)
}
</script>

<template>
  <button @click="log">{{ msg }}</button>
  <div>{{ capitalize('hello') }}</div>
</template>
```

- Nilai reactive dibuat eksplisit dengan API reaktivitas (`ref`, `reactive`, `computed`); ref di-unwrap otomatis di template (lihat [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
- Custom directive lokal tidak perlu didaftarkan, cukup ikuti pola `vNamaDirective`:

```vue
<script setup>
const vFocus = {
  mounted: (el) => el.focus()
}
</script>

<template>
  <input v-focus />
</template>
```

### Dynamic, Recursive, dan Namespaced Components

```vue
<script setup>
import Foo from './Foo.vue'
import Bar from './Bar.vue'
import * as Form from './form-components'
</script>

<template>
  <!-- komponen direferensikan sebagai variabel → pakai :is, bukan string -->
  <component :is="someCondition ? Foo : Bar" />

  <!-- recursive: FooBar.vue boleh memakai <FooBar /> tanpa import -->
  <FooBar />

  <!-- namespaced -->
  <Form.Input>
    <Form.Label>label</Form.Label>
  </Form.Input>
</template>
```

### Usage alongside normal `<script>`

`<script setup>` bisa digabung dengan `<script>` biasa untuk keperluan yang tidak bisa diekspresikan di dalamnya:

```vue
<script>
// module scope — dieksekusi SATU KALI saat import
runSideEffectOnce()

export default {
  inheritAttrs: false,        // bisa juga pakai defineOptions (3.3+)
  customOptions: {}
}
</script>

<script setup>
// setup scope — dieksekusi tiap instance
</script>
```

Batasan:

- Jangan pakai `<script>` terpisah untuk hal yang sudah bisa di-`defineProps`/`defineEmits` di `<script setup>`.
- Variabel di `<script setup>` **tidak** menjadi properti instance, jadi tidak bisa diakses Options API — mencampur keduanya sangat tidak disarankan.
- Untuk kasus yang tidak tercakup, gunakan `setup()` eksplisit biasa.

### Top-level `await`

```vue
<script setup>
const post = await fetch('/api/post/1').then((r) => r.json())
</script>
```

Kode di-compile menjadi `async setup()` dan **wajib dipakai bersama <Suspense>** (masih fitur experimental). Di Nuxt, `await useFetch(...)` di top-level `<script setup>` aman karena halaman sudah dibungkus `<Suspense>` (lihat [async-components](/concepts/learning/async-components)).

### Generics

```vue
<script setup lang="ts" generic="T">
defineProps<{
  items: T[]
  selected: T
}>()
</script>
```

Nilai `generic` bekerja persis seperti parameter list `<...>` di TypeScript (boleh `extends`, default type, multi parameter).

### Restrictions

- `<script setup>` **tidak bisa** memakai atribut `src` (syntax ambigu di luar konteks komponen).
- `<script setup>` tidak mendukung in-DOM root component template.
- Hanya satu blok `<script setup>` per file.

## Compiler Macros `<script setup>`

Macro berikut tersedia **tanpa import** dan dihapus (di-compile away) saat SFC diproses:

<table>
<thead>
  <tr>
    <th>
      Macro
    </th>
    
    <th>
      Sejak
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
        defineProps()
      </code>
    </td>
    
    <td>
      3.0
    </td>
    
    <td>
      Mendeklarasikan props (runtime maupun type-based)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineEmits()
      </code>
    </td>
    
    <td>
      3.0
    </td>
    
    <td>
      Mendeklarasikan events
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineModel()
      </code>
    </td>
    
    <td>
      3.4
    </td>
    
    <td>
      Mendeklarasikan <code>
        v-model
      </code>
      
       dua arah (prop + update event)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineExpose()
      </code>
    </td>
    
    <td>
      3.0
    </td>
    
    <td>
      Mengekspos binding tertentu ke public instance
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineOptions()
      </code>
    </td>
    
    <td>
      3.3
    </td>
    
    <td>
      Mendeklarasikan options (<code>
        name
      </code>
      
      , <code>
        inheritAttrs
      </code>
      
      , …) tanpa <code>
        <script>
      </code>
      
       terpisah
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineSlots()
      </code>
    </td>
    
    <td>
      3.3
    </td>
    
    <td>
      Type hint untuk nama slot & slot props
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        withDefaults()
      </code>
    </td>
    
    <td>
      3.0
    </td>
    
    <td>
      Default value untuk type-based <code>
        defineProps
      </code>
    </td>
  </tr>
</tbody>
</table>

### `defineProps()` & `defineEmits()`

```vue
<script setup>
const props = defineProps({ foo: String, bar: { type: Number, default: 0 } })
const emit = defineEmits(['change', 'delete'])
</script>
```

```vue
<script setup lang="ts">
// type-based (type declaration XOR runtime declaration — tidak boleh dua-duanya)
const props = defineProps<{
  foo: string
  bar?: number
}>()

const emit = defineEmits<{
  (e: 'change', id: number): void
  (e: 'update', value: string): void
}>()

// 3.3+: sintaks named tuple yang lebih ringkas
const emit2 = defineEmits<{
  change: [id: number]
  update: [value: string]
}>()
</script>
```

Aturan penting:

- Opsi yang diberikan ke `defineProps`/`defineEmits` **di-hoist ke module scope**, sehingga tidak boleh mereferensikan variabel lokal di setup scope (terutama hasil `ref()`/fungsi) — bila dilanggar muncul **compile error** (lihat bagian Compiler Errors).
- Dev mode: compiler meng-infer runtime validation dari type (`foo: string` → `foo: String`).
- Prod mode: compiler menghasilkan format array (`['foo', 'bar']`) untuk bundle lebih kecil.
- Sejak 3.3, type parameter boleh mereferensikan type import dan sebagian complex type; conditional types untuk seluruh objek props tetap tidak didukung (AST-based conversion).
- Vue 3.5+: **reactive props destructure** — `const { foo } = defineProps(...)` sudah reaktif; default value bisa ditulis langsung (`const { msg = 'hello' } = defineProps<Props>()`). Di 3.4 ke bawah pakai `withDefaults`.

```ts
// 3.4 ke bawah / bila destructure tidak diinginkan
const props = withDefaults(defineProps<Props>(), {
  msg: 'hello',
  labels: () => ['one', 'two'] // object/array WAJIB function
})
```

### `defineModel()`

```vue
<script setup>
// prop "modelValue" + event "update:modelValue"
const model = defineModel({ default: 1 })

// prop "count" + event "update:count"
const count = defineModel('count', { type: Number, default: 0 })

function inc() {
  count.value++ // otomatis emit update:count
}
</script>

<template>
  <button type="button" @click="inc">{{ model }} / {{ count }}</button>
</template>
```

```vue
<script setup lang="ts">
// modifiers + transformer: v-model.trim
const [modelValue, modifiers] = defineModel<string, 'trim' | 'uppercase'>({
  set(value) {
    return modifiers.trim ? value.trim() : value
  }
})
</script>
```

Peringatan: `default` pada `defineModel` bisa membuat **de-sinkronisasi** bila parent tidak mengirim nilai apa pun (parent `undefined`, child `default`).

### `defineExpose()`

Komponen `<script setup>` **closed by default** — public instance (lewat template ref / `$parent`) tidak mengekspos binding apa pun. Buka secara eksplisit:

```vue
<script setup>
import { ref } from 'vue'

const a = 1
const b = ref(2)

defineExpose({ a, b })
</script>
```

Parent yang mengambil instance lewat ref mendapat `{ a: number, b: number }` (ref di-unwrap).

### `defineOptions()`

```vue
<script setup>
defineOptions({
  name: 'CachedUserCard',
  inheritAttrs: false
})
</script>
```

Opsi di-hoist ke module scope sehingga tidak boleh mereferensikan variabel lokal (harus literal/const).

### `defineSlots()`

```vue
<script setup lang="ts">
const slots = defineSlots<{
  default(props: { msg: string }): any
  header(props: { title: string }): any
}>()
</script>
```

Hanya menerima type parameter (tanpa argumen runtime); mengembalikan object `slots` yang sama dengan `useSlots()`.

### `useSlots()` & `useAttrs()`

```vue
<script setup>
import { useSlots, useAttrs } from 'vue'

const slots = useSlots()
const attrs = useAttrs()
</script>
```

Pemakaian di `<script setup>` sebaiknya jarang — di template cukup `$slots` / `$attrs` (lihat [slots](/concepts/learning/slots) dan [fallthrough-attributes](/concepts/learning/fallthrough-attributes)).

## `lang` Attributes

Setiap blok boleh memakai `lang` untuk preprocessor:

```vue
<script setup lang="ts">
const n = ref<number>(0)
</script>

<template lang="pug">
p {{ n }}
</template>

<style lang="scss" scoped>
$primary-color: #333;
p {
  color: $primary-color;
}
</style>
```

- Paling umum: `lang="ts"` pada `<script>` / `<script setup>` (wajib bila memakai type parameter macro).
- `lang="tsx"` untuk JSX pada `<script>`; `lang="pug"` untuk template; `scss`/`less`/`stylus` untuk style.
- Integrasi preprocessor bergantung toolchain (Vite menangani scss/less/stylus otomatis, tapi preprocessor-nya tetap harus terpasang di proyek, mis. `npm i -D sass`).

## `src` Imports

Bila ingin memisahkan blok ke file eksternal:

```vue
<template src="./template.html"></template>
<style src="./style.css"></style>
<script src="./script.js"></script>
```

Aturan:

- Relative path **harus** diawali `./` (mengikuti aturan resolusi modul webpack/Vite).
- Boleh menarik dari dependency npm:

```vue
<style src="todomvc-app-css/index.css" />
```

- Alias `src` tidak boleh diawali `~` (segmen setelahnya dianggap module request):

```html
<img src="~some-npm-package/foo.png" />
```

- Custom blocks juga mendukung `src` (`<unit-test src="./unit-test.js">`).
- **<script setup> dilarang memakai src** — compile error.

## CSS Features di SFC

### Scoped CSS

```vue
<style scoped>
.example { color: red; }
</style>

<template>
  <div class="example">hi</div>
</template>
```

Di-compile oleh PostCSS menjadi atribut data unik:

```vue
<style>
.example[data-v-f3f3eg9] { color: red; }
</style>

<template>
  <div class="example" data-v-f3f3eg9>hi</div>
</template>
```

Detail perilaku:

- **Root node child terkena dua-duanya** — style scoped milik parent DAN child kini merujuk root element child (by design, agar parent bisa mengatur layout child).
- **Deep selector** `:deep()` untuk menembus ke child component:

```vue
<style scoped>
.a :deep(.b) { color: red; }
/* dikompilasi menjadi: .a[data-v-f3f3eg9] .b { ... } */
</style>
```

- **Slotted selector** `:slotted()` untuk konten `<slot/>` (default-nya dianggap milik parent):

```vue
<style scoped>
:slotted(div) { color: red; }
</style>
```

- **Global selector** `:global()` untuk satu rule global tanpa membuat blok `<style>` terpisah:

```vue
<style scoped>
:global(.red) { color: red; }
</style>
```

- Konten `v-html` tidak terkena scoped style — pakai `:deep()`.
- Campur blok global + scoped dalam satu file:

```vue
<style>/* global styles */</style>
<style scoped>/* local styles */</style>
```

Tips: scoped style tidak menghapus kebutuhan class — selector elemen mentah (`p { ... }`) jauh lebih lambat ketika dikombinasikan attribute selector; pakai `.example { ... }`. Hati-hati descendant selector di komponen rekursif: `.a .b` akan match semua `.b` di dalam child rekursif yang berada di bawah `.a`.

### CSS Modules

```vue
<template>
  <p :class="$style.red">This should be red</p>
</template>

<style module>
.red { color: red; }
</style>
```

Class di-hash sehingga efeknya seperti scoped. Nama injeksi bisa dikustom:

```vue
<template>
  <p :class="classes.red">red</p>
</template>

<style module="classes">
.red { color: red; }
</style>
```

```vue
<script setup lang="ts">
import { useCssModule } from 'vue'

const classes = useCssModule()       // default: <style module>
// const classes = useCssModule('classes') // untuk module="classes"
</script>
```

### `v-bind()` di CSS

```vue
<script setup>
import { ref } from 'vue'
const theme = ref({ color: 'red' })
</script>

<template>
  <p class="text">hello</p>
</template>

<style scoped>
.text {
  color: v-bind('theme.color'); /* ekspresi JS wajib diapit quote */
}
</style>
```

Nilai dikompilasi jadi CSS custom property ber-hash (CSS tetap statik), dipasang sebagai inline style di root element, dan **di-update reaktif** saat sumbernya berubah. Works dengan Options API juga (`data()`), cukup `v-bind(color)`.

## Hot Reload / HMR Behavior

`@vitejs/plugin-vue` memperlakukan perubahan per blok secara berbeda (diverifikasi dari source plugin v6):

<table>
<thead>
  <tr>
    <th>
      Yang berubah
    </th>
    
    <th>
      Hasil HMR
    </th>
    
    <th>
      State instance
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Hanya <code>
        <template>
      </code>
    </td>
    
    <td>
      <code>
        rerender
      </code>
      
       — render function baru, patch di tempat
    </td>
    
    <td>
      <strong>
        Dipertahankan
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <script>
      </code>
      
       (termasuk macro/imports)
    </td>
    
    <td>
      <code>
        reload
      </code>
      
       — instance component diganti
    </td>
    
    <td>
      <strong>
        Reset
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Hanya <code>
        <style>
      </code>
    </td>
    
    <td>
      Update CSS di tempat, tanpa re-render
    </td>
    
    <td>
      Dipertahankan
    </td>
  </tr>
  
  <tr>
    <td>
      Menambah/mengurangi blok style
    </td>
    
    <td>
      Module style di-invalidate ulang
    </td>
    
    <td>
      Dipertahankan
    </td>
  </tr>
  
  <tr>
    <td>
      Custom block berubah
    </td>
    
    <td>
      Module custom block di-invalidate
    </td>
    
    <td>
      Dipertahankan
    </td>
  </tr>
</tbody>
</table>

Konsekuensi praktis: mengubah isi state di `<script setup>` membuat komponen reload (state kembali ke awal); mengubah template saja aman. Komponen yang di-`<KeepAlive>` tidak terpengaruh reload HMR karena record HMR (`__hmrId`) dipakai untuk mengganti definisi, instance aktif tetap di-patch.

## Compiler Errors & Warnings

`@vue/compiler-sfc` melempar error dengan lokasi file/baris. Beberapa yang paling sering muncul:

```text
Single file component can contain only one <template> element
```

```text
<script setup> cannot use the "src" attribute because its syntax
will be ambiguous outside of the component.
```

```text
[@vue/compiler-sfc] defineProps() cannot reference locally declared variables
because it will be hoisted outside of the setup() function. If your component
options require initialization in the module scope, use a separate normal
<script> to export the options instead.
```

```text
[@vue/compiler-sfc] defineProps() cannot accept both type and non-type
arguments at the same time. Use one or the other.
```

Warning runtime terkait SFC yang sering muncul saat dev:

- `Failed to resolve component: X` → registrasi nama tidak ketemu (lihat [component-registration](/concepts/learning/component-registration)).
- `Extraneous non-props attributes were passed to component but could not be automatically inherited because component renders fragment or text root nodes` → multi-root tanpa `v-bind="$attrs"` (lihat [fallthrough-attributes](/concepts/learning/fallthrough-attributes)).
- `Non-function value returned for computed ...` / type error dari `vue-tsc` → jalankan type-check (di Nuxt: `npx nuxt typecheck`).

## `<script setup>` vs Options API

```vue
<!-- <script setup> (Recommended) -->
<script setup>
import { ref } from 'vue'

const count = ref(0)
const increment = () => count.value++

// Semua yang dideclare di sini otomatis exposed ke template
</script>

<template>
  <button @click="increment">{{ count }}</button>
</template>
```

```vue
<!-- Options API -->
<script>
export default {
  data() {
    return {
      count: 0
    }
  },
  methods: {
    increment() {
      this.count++
    }
  }
}
</script>

<template>
  <button @click="increment">{{ count }}</button>
</template>
```

Keduanya hidup di file `.vue` yang sama — pilihan API tidak mempengaruhi struktur SFC.

## Separation of Concerns

> **Separation of concerns TIDAK sama dengan separation of file types**

### Mengapa Colocation Lebih Baik?

```text
Pendekatan tradisional (3 file terpisah):
   index.html    → Template
   index.js      → Logic
   index.css     → Style

   Masalah: Ketiga file saling tergantung tapi terpisah,
            sulit maintain di complex apps

Pendekatan SFC (1 file):
   Component.vue  → Template + Logic + Style

   Keuntungan: Component yang koherent,
               mudah dipahami dan di-maintain
```

Dalam modern UI development:

- Lebih baik membagi ke **loosely-coupled components** daripada 3 file layers
- Template, logic, dan styles dalam component **inherently coupled**
- Colocation membuat component **lebih koherent dan maintainable**

## Perbandingan: SFC vs Plain JS Components vs Render Function

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      SFC (<code>
        .vue
      </code>
      
      )
    </th>
    
    <th>
      Plain JS component
    </th>
    
    <th>
      Render function / JSX
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Build step
    </td>
    
    <td>
      Wajib (<code>
        @vue/compiler-sfc
      </code>
      
      )
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Tidak (JSX perlu transform)
    </td>
  </tr>
  
  <tr>
    <td>
      Template
    </td>
    
    <td>
      Blok <code>
        <template>
      </code>
      
       ter-compile sekali
    </td>
    
    <td>
      String (runtime compile) atau none
    </td>
    
    <td>
      <code>
        render()
      </code>
      
       / JSX langsung
    </td>
  </tr>
  
  <tr>
    <td>
      Scoped CSS
    </td>
    
    <td>
      Built-in (<code>
        scoped
      </code>
      
      , modules, <code>
        v-bind()
      </code>
      
      )
    </td>
    
    <td>
      Tidak ada — perlu tooling sendiri
    </td>
    
    <td>
      Tidak ada
    </td>
  </tr>
  
  <tr>
    <td>
      HMR
    </td>
    
    <td>
      Granular (template / script / style)
    </td>
    
    <td>
      Reload module biasa
    </td>
    
    <td>
      Reload module biasa
    </td>
  </tr>
  
  <tr>
    <td>
      IDE support
    </td>
    
    <td>
      Type-check template, auto-import
    </td>
    
    <td>
      Terbatas
    </td>
    
    <td>
      Type-check native
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan dipakai
    </td>
    
    <td>
      Default untuk semua aplikasi Vue
    </td>
    
    <td>
      Quick prototyping, petite-vue, no-build
    </td>
    
    <td>
      Komponen sangat dinamis, library render, Testing Library
    </td>
  </tr>
  
  <tr>
    <td>
      Kekurangan
    </td>
    
    <td>
      Butuh toolchain
    </td>
    
    <td>
      Runtime compilation cost, tanpa scoped CSS
    </td>
    
    <td>
      Kerasa asing untuk UI markup, tanpa scoped CSS
    </td>
  </tr>
</tbody>
</table>

Render function tetap relevan untuk komponen yang strukturnya ditentukan sepenuhnya secara programatik (mis. komponen generik, `<component :is>` kompleks), untuk JSX di library, dan untuk kasus di mana template tidak bisa diekspresikan statis (lihat [template-compilation](/concepts/learning/template-compilation)).

## Catatan Nuxt: Struktur `app/`, Auto-import, Konvensi `<script setup>`

### Struktur direktori Nuxt 4

```text
my-app/
--| app/                  ← srcDir di Nuxt 4
---| app.vue              ← root component (wajib ada kalau tanpa pages/)
---| pages/               ← route components (opsional)
---| layouts/             ← <NuxtLayout>
---| components/          ← auto-import (lihat [[component-registration]])
---| composables/         ← auto-import
---| utils/               ← auto-import
---| plugins/
---| assets/
--| server/               ← server routes / nitro
--| shared/               ← types & utils lintas app/server
--| public/               ← static, tanpa proses build
--| nuxt.config.ts
--| tsconfig.json
```

`app/app.vue` adalah komponen utama aplikasi:

```vue
<!-- app/app.vue — JS & CSS di sini global untuk semua halaman -->
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

Kalau `app/pages/` ada, `app.vue` opsional (Nuxt menyediakan default); tanpa `pages/`, vue-router bahkan tidak di-include.

### Auto-import

```vue
<script setup lang="ts">
// ref, computed, useFetch, useRoute, dsb. tidak perlu di-import
const count = ref(1)
const { data } = await useFetch('/api/hello')
</script>

<template>
  <button>{{ count }} — {{ data }}</button>
</template>
```

- Vue reactivity APIs (`ref`, `computed`, `watch`, lifecycle hooks), composables Nuxt, dan komponen `app/components/` semua di-auto-import.
- Compiler macros (`defineProps`, `defineEmits`, `defineModel`, `defineExpose`, `defineOptions`, `defineSlots`, `withDefaults`) **tidak pernah perlu di-import** di Vue mana pun.
- Import eksplisit selalu bisa: `import { ref } from '#imports'` atau `from '#components'` — berguna untuk mengefisienkan dependency graph atau menghindari ambiguitas.
- Nonaktifkan: `imports: { autoImport: false }` (composables/utils) dan `components: { dirs: [] }` / `components: false` (komponen).
- Auto-imported `ref`/`computed` di dalam object (bukan top-level binding) **tidak di-unwrap di <template>** — bungkus atau destructuring dulu.

### Konvensi `<script setup>` di Nuxt

```vue
<script setup lang="ts">
// 1. top-level await aman (halaman dibungkus Suspense)
const { data: posts } = await useFetch('/api/posts')

// 2. definePageMeta untuk routing (bukan compiler macro Vue, khusus Nuxt)
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// 3. TypeScript aktif bila file pakai lang="ts" + nuxt typecheck
const title = ref<string>('Home')
</script>
```

- `<script setup lang="ts">` adalah konvensi standar; type-checking Nuxt **tidak jalan otomatis** saat `nuxt dev`/`nuxt build` — install `vue-tsc` + `typescript` lalu `npx nuxt typecheck`, atau set `typescript.typeCheck: true`.
- Config TypeScript di-generate di `.nuxt/tsconfig*.json` (project references: `tsconfig.app`, `tsconfig.server`, `tsconfig.shared`) — jangan menimpa `tsconfig.json` langsung; extend lewat `nuxt.config.ts`.
- Komponen non-SFC yang butuh Nuxt context harus memakai `defineNuxtComponent`, bukan `defineComponent`.
- Server components (`.server.vue`) dan client components (`.client.vue`) tetap file SFC biasa dengan akhiran nama.

## Pitfall / Kesalahan Umum

### 1. `<script setup src="...">`

```vue
<!-- Compile error: <script setup> cannot use the "src" attribute because
     its syntax will be ambiguous outside of the component. -->
<script setup src="./logic.js"></script>
<template><div /></template>
```

```vue
<!-- Fix: import biasa dari <script setup>, atau pakai <script src> non-setup -->
<script setup>
import { useLogic } from './logic.js'
const { count } = useLogic()
</script>
```

### 2. Macro mereferensikan variabel lokal reaktif

```vue
<script setup>
import { ref } from 'vue'
const local = ref(1)

// Compile error: defineProps() cannot reference locally declared variables
// because it will be hoisted outside of the setup() function.
const props = defineProps({ foo: local.value })
</script>
```

```vue
<!-- Fix: pakai type-based declaration + default, atau pindahkan ke <script> biasa -->
<script setup lang="ts">
const props = defineProps<{ foo?: string }>()
</script>
```

Catatan: literal sederhana (`const local = 'x'`) ikut ter-hoist sehingga tidak error, tapi `ref()`/fungsi tidak bisa — bergantung perilaku hoisting compiler.

### 3. Runtime declaration dan type declaration dipakai bersamaan

```vue
<script setup lang="ts">
// Compile error: defineProps() cannot accept both type and non-type arguments
defineProps<{ msg: string }>({ msg: { type: String, required: true } })
</script>
```

Pilih salah satu. Untuk default value + type declaration, pakai reactive props destructure (3.5+) atau `withDefaults` (lihat [props](/concepts/learning/props)).

### 4. Mengharapkan state bertahan saat HMR

```vue
<script setup>
const count = ref(0) // edit file ini → reload → count kembali 0
</script>
```

Perubahan `<script>` memicu `reload` instance (state reset); hanya perubahan `<template>` yang `rerender` dengan state dipertahankan. Untuk eksperimen state, gunakan pinia/state di luar komponen, atau terima reset saat develop.

### 5. `<style scoped>` tidak menembus child / slotted content

```vue
<style scoped>
/* Tidak berlaku untuk konten slot (milik parent) maupun child dalam */
.item { padding: 8px; }
</style>
```

```vue
<style scoped>
/* Fix: :deep() untuk child component, :slotted() untuk slot content */
.card :deep(.item) { padding: 8px; }
.card :slotted(.item) { padding: 8px; }
</style>
```

Root node child tetap terkena scoped style parent (memang by design untuk keperluan layout).

### 6. Lupa `defineExpose` — parent tidak bisa akses instance

```vue
<script setup>
import { ref } from 'vue')
const input = ref(null)
// Salah: parent yang mengambil ref komponen ini hanya dapat { $el, $props, ... }
//    — semua binding script setup tertutup
</script>
```

```vue
<script setup>
import { ref } from 'vue')
const input = ref(null)
function focus() { input.value?.focus() }
defineExpose({ focus }) // Fix: public API eksplisit
</script>
```

### 7. Default object/array pada `withDefaults` bukan function

```vue
<script setup lang="ts">
const props = withDefaults(defineProps<{ list?: string[] }>(), {
  // Salah: satu object yang sama dipakai semua instance — bisa saling memodifikasi
  list: ['a']
})
</script>
```

```vue
<script setup lang="ts">
const props = withDefaults(defineProps<{ list?: string[] }>(), {
  list: () => ['a'] // Fix: factory
})
</script>
```

Dengan reactive props destructure (3.5+) default ditulis biasa (`const { list = ['a'] } = defineProps<Props>()`) dan sudah per-instance.

### 8. Dua blok `<template>` / `<script>`

```vue
<!-- Parse error: Single file component can contain only one <template> element -->
<template><div /></template>
<template><span /></template>
```

```vue
<!-- Fix: gabung dalam satu root (boleh multi-root child, tapi satu blok template) -->
<template>
  <div>
    <div />
    <span />
  </div>
</template>
```

### 9. `await` top-level tanpa `<Suspense>`

```vue
<script setup>
// Menghasilkan async setup() — bila dipakai di luar konteks Suspense,
// komponen tidak dirender sampai promise selesai (dan tidak ada fallback)
const data = await loadData()
</script>
```

Di Nuxt aman untuk halaman (sudah ada `<Suspense>`); di aplikasi Vue manual, bungkus dengan `<Suspense>` atau lakukan fetch di `onMounted`/composable (lihat [async-components](/concepts/learning/async-components)).

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      Fitur
    </th>
    
    <th>
      Deskripsi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        <template>
      </code>
    </td>
    
    <td>
      View markup (maks 1 blok)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <script setup>
      </code>
    </td>
    
    <td>
      Composition API (recommended)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <script>
      </code>
    </td>
    
    <td>
      Options API / module scope
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <style>
      </code>
    </td>
    
    <td>
      CSS (boleh banyak blok)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <style scoped>
      </code>
    </td>
    
    <td>
      CSS hanya untuk component ini
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <style module>
      </code>
    </td>
    
    <td>
      CSS modules → <code>
        $style
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <style module="classes">
      </code>
    </td>
    
    <td>
      CSS modules dengan nama custom
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <script lang="ts">
      </code>
    </td>
    
    <td>
      TypeScript support
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <style lang="scss">
      </code>
    </td>
    
    <td>
      Preprocessor support
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <template lang="pug">
      </code>
    </td>
    
    <td>
      Template preprocessor
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineProps
      </code>
      
       / <code>
        defineEmits
      </code>
    </td>
    
    <td>
      Deklarasi props & events
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineModel()
      </code>
    </td>
    
    <td>
      <code>
        v-model
      </code>
      
       dua arah (3.4+)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineExpose()
      </code>
    </td>
    
    <td>
      Buka public instance
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineOptions()
      </code>
    </td>
    
    <td>
      <code>
        name
      </code>
      
      , <code>
        inheritAttrs
      </code>
      
       (3.3+)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineSlots()
      </code>
    </td>
    
    <td>
      Type hint slot (3.3+)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        withDefaults()
      </code>
    </td>
    
    <td>
      Default type-based props
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        generic="T"
      </code>
    </td>
    
    <td>
      Generic component
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        :deep()
      </code>
      
       / <code>
        :slotted()
      </code>
      
       / <code>
        :global()
      </code>
    </td>
    
    <td>
      Selector penembus / slot / global
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-bind()
      </code>
      
       in CSS
    </td>
    
    <td>
      Value CSS reaktif
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <style src="./a.css">
      </code>
    </td>
    
    <td>
      Src import (bukan untuk <code>
        <script setup>
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Custom block
    </td>
    
    <td>
      <code>
        <docs>
      </code>
      
      , <code>
        <i18n>
      </code>
      
      , … (perlu loader)
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Gunakan <script setup>** — Lebih simpel dan ergonomic
2. **Pakai <style scoped>** — Agar style tidak bocor ke komponen lain
3. **Gunakan Vite** — Development server yang cepat dengan HMR granular
4. **Colocation** — Letakkan component di dekat yang menggunakannya
5. **Naming** — Ikuti component registration naming convention (PascalCase)
6. **lang="ts" sejak awal untuk props/events kompleks** — Type-based declaration + `vue-tsc` menangkap error sebelum runtime
7. **Pisahkan opsi yang tidak bisa diekspresikan ke <script> biasa** — jangan maksa `export default` di dalam `<script setup>`
8. **Waspadai reset state saat edit <script> (HMR reload)** — simpan state penting di composable/store
9. **Gunakan :deep() dengan spesifikasi selektif** — jangan membumihanguskan scoped CSS dengan descendant selector lebar
10. **Custom block hanya bila tooling-nya sudah ada** — tanpa loader, blok itu diabaikan

## Sumber

- [https://vuejs.org/guide/scaling-up/sfc](https://vuejs.org/guide/scaling-up/sfc) — definisi SFC, keuntungan, kapan dipakai, pipeline compiler, separation of concerns, src imports
- [https://vuejs.org/api/sfc-spec](https://vuejs.org/api/sfc-spec) — aturan language blocks, custom blocks, automatic name inference, pre-processors `lang`, `src` imports, komentar
- [https://vuejs.org/api/sfc-script-setup](https://vuejs.org/api/sfc-script-setup) — syntax dasar, top-level bindings, dynamic/recursive/namedspaced components, seluruh compiler macros (`defineProps`, `defineEmits`, `defineModel`, `defineExpose`, `defineOptions`, `defineSlots`), `withDefaults`, reactive props destructure, top-level await, generics, restrictions
- [https://vuejs.org/api/sfc-css-features](https://vuejs.org/api/sfc-css-features) — scoped CSS, child root elements, `:deep()`, `:slotted()`, `:global()`, CSS Modules + `useCssModule`, `v-bind()` di CSS
- [https://vuejs.org/guide/typescript/composition-api](https://vuejs.org/guide/typescript/composition-api) — type-based vs runtime declaration, `PropType`, sintaks default & batasan type parameter
- [https://vuejs.org/api/built-in-special-attributes](https://vuejs.org/api/built-in-special-attributes) — `key`, `ref`, `is` sebagai atribut khusus (tidak jadi fallthrough attributes)
- [https://nuxt.com/docs/4.x/directory-structure/app/components](https://nuxt.com/docs/4.x/directory-structure/app/components) — auto-import komponen, penamaan path, `Lazy`, `.client`/`.server`, registrasi global
- [https://nuxt.com/docs/4.x/directory-structure/app/app](https://nuxt.com/docs/4.x/directory-structure/app/app) — `app.vue` sebagai root component, pola `NuxtLayout` + `NuxtPage`
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — Vue APIs & directory auto-import, `#imports`, disable auto-import
- [https://nuxt.com/docs/4.x/guide/concepts/typescript](https://nuxt.com/docs/4.x/guide/concepts/typescript) — `nuxt typecheck`, `vue-tsc`, `.nuxt/tsconfig` project references, strict checks
