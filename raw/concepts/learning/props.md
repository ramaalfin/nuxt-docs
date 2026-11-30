# Props

> 

## Props

> **Urutan baca**: #15 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 2. Components.
> Sebelumnya: #14 → [component-registration](/concepts/learning/component-registration) · Berikutnya: #16 slots → [slots](/concepts/learning/slots) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa komponen butuh props, bukan salin-tempel kode?**
Komponen dibuat supaya bisa dipakai berulang — seperti function: satu badan kode,
dipanggil dengan input berbeda-beda. Props itulah "parameter"-nya. Kalau tiap
pemakaian harus menyalin kode, tim kembali ke masalah awal: gaya beda-beda dan
sulit dirawat. Satu hal yang wajib diingat: props itu **satu arah** (parent →
child) — child tidak boleh mengubahnya; kalau butuh balasan, pakai
[component-events](/concepts/learning/component-events) (emit).

Props adalah custom attributes yang dideclare pada komponen untuk menerima data dari parent. Ini adalah cara utama untuk membuat komponen menjadi reusable dan dinamis.

## Deklarasi Props

### `<script setup>` — `defineProps()` (Recommended)

```vue
<script setup>
const props = defineProps(['title', 'likes'])
console.log(props.title)
</script>
```

### Object Syntax (Type Checking)

```vue
<script setup>
defineProps({
  title: String,
  likes: Number,
  isPublished: Boolean,
  tags: Array,
  author: Object
})
</script>
```

### Options API

```js
export default {
  props: ['title', 'likes'],
  setup(props) {
    console.log(props.title)
  }
}
```

### TypeScript Type Annotations

```vue
<script setup lang="ts">
defineProps<{
  title?: string
  likes?: number
}>()
</script>
```

## Passing Props

### Static Props

```vue
<BlogPost title="My journey with Vue" />
```

### Dynamic Props dengan `v-bind`

```vue
<!-- Dynamic value dari variable -->
<BlogPost :title="post.title" />

<!-- Complex expression -->
<BlogPost :title="post.title + ' by ' + post.author.name" />
```

### Passing Berbagai Tipe Data

```vue
<!-- Number (butuh v-bind agar bukan string) -->
<BlogPost :likes="42" />

<!-- Boolean -->
<BlogPost is-published />          <!-- true -->
<BlogPost :is-published="false" /> <!-- false -->

<!-- Array -->
<BlogPost :comment-ids="[234, 266, 273]" />

<!-- Object -->
<BlogPost :author="{ name: 'Veronica', company: 'Veridian' }" />
```

### Object Spread — Pass Semua Properties

```vue
<script setup>
const post = {
  id: 1,
  title: 'My Journey with Vue'
}
</script>

<template>
  <!-- Sama dengan :id="post.id" :title="post.title" -->
  <BlogPost v-bind="post" />
</template>
```

## Reactive Props Destructure

```vue
<script setup>
const { foo = 'hello' } = defineProps<{ foo?: string }>()

// Vue 3.5+ otomatis track sebagai reactive dependency
watchEffect(() => {
  console.log(foo) // re-run saat foo berubah
})
</script>
```

### Passing ke Function — Bungkus dengan Getter

```vue
<script setup>
const { foo } = defineProps(['foo'])

// ❌ Salah — pass value, bukan reactive source
watch(foo, () => {})

// ✅ Benar — bungkus dengan getter
watch(() => foo, () => {})

// ✅ Untuk composable
useComposable(() => foo)
</script>
```

## One-Way Data Flow

Props membentuk **one-way-down binding**: data mengalir dari parent ke child, TIDAK sebaliknya.

```text
Parent ──props──→ Child
                   ↓
              ❌ TIDAK BOLEH mutate props langsung
```

### Jangan Mutate Props Langsung

```vue
<script setup>
const props = defineProps(['foo'])

// ❌ WARNING! Props readonly!
props.foo = 'bar'
</script>
```

### Solusi: Gunakan Local State atau Computed

```vue
<script setup>
const props = defineProps(['initialCounter', 'size'])

// Solusi 1: Local state (untuk initial value)
const counter = ref(props.initialCounter)

// Solusi 2: Computed (untuk transform value)
const normalizedSize = computed(() => props.size.trim().toLowerCase())
</script>
```

### Object/Array Props — Bisa Mutate Nested Properties

```vue
<script setup>
const props = defineProps(['user'])

// ⚠️ Bisa, tapi tidak recommended
props.user.name = 'New Name'

// ✅ Recommended: emit event ke parent
const emit = defineEmits(['update-user'])
emit('update-user', { ...props.user, name: 'New Name' })
</script>
```

## Prop Validation

```vue
<script setup>
defineProps({
  // Basic type check
  propA: Number,

  // Multiple types
  propB: [String, Number],

  // Required string
  propC: {
    type: String,
    required: true
  },

  // Required nullable
  propD: {
    type: [String, null],
    required: true
  },

  // Number with default
  propE: {
    type: Number,
    default: 100
  },

  // Object with factory function default
  propF: {
    type: Object,
    default(rawProps) {
      return { message: 'hello' }
    }
  },

  // Custom validator
  propG: {
    validator(value, props) {
      return ['success', 'warning', 'danger'].includes(value)
    }
  },

  // Function with default
  propH: {
    type: Function,
    default() {
      return 'Default function'
    }
  }
})
</script>
```

### Runtime Type Checks

```text
Type          Deskripsi
───────────── ─────────────────────────────
String        Teks
Number        Angka
Boolean       Boolean (special casting)
Array         Array
Object        Object
Date          Date object
Function      Function
Symbol        Symbol
Error         Error object
Custom Class  instanceof check
```

### Catatan Penting

- Semua props **optional** by default kecuali `required: true`
- Props yang absent (kecuali Boolean) bernilai `undefined`
- **Boolean** yang absent otomatis jadi `false`
- Validation dilakukan **sebelum** instance dibuat

## Boolean Casting Rules

Props dengan type `Boolean` punya special casting:

```vue
<!-- Tanpa value = true -->
<MyComponent disabled />

<!-- Tidak ada = false -->
<MyComponent />

<!-- Explicit false -->
<MyComponent :disabled="false" />
```

### Edge Case: Multiple Types

```js
// Boolean SEBELUM String → casting rules berlaku
disabled: [Boolean, Number]   // absent → true
disabled: [Boolean, String]   // absent → true
disabled: [Number, Boolean]   // absent → true (Boolean sebelum String tetap menang)

// String duluan → tidak casting
disabled: [String, Boolean]   // absent → ""
```

## Prop Name Casing

```js
// Declare pakai camelCase
defineProps({
  greetingMessage: String
})
```

```vue
<!-- Pass pakai kebab-case (recommended) -->
<MyComponent greeting-message="hello" />

<!-- Atau camelCase (juga bisa) -->
<MyComponent :greetingMessage="msg" />
```

## TypeScript: `defineProps<T>`

### Runtime Declaration vs Type-based Declaration

```vue
<script setup lang="ts">
// Runtime declaration — argumen dipakai sebagai `props` option di runtime,
// tipenya di-infer dari object literal
const props = defineProps({
  foo: { type: String, required: true },
  bar: Number
})

props.foo // string
props.bar // number | undefined
</script>
```

```vue
<script setup lang="ts">
// Type-based declaration — compiler menganalisis tipe lalu menghasilkan
// deklarasi runtime setara
const props = defineProps<{
  foo: string
  bar?: number
}>()
</script>
```

Aturan keras dari `@vue/compiler-sfc` (terverifikasi di Vue 3.5):

- `defineProps` hanya boleh menerima **runtime declaration ATAU type declaration**. Keduanya sekaligus menghasilkan compile error: `defineProps() cannot accept both type and non-type arguments at the same time`.
- Dua kali `defineProps()` dalam satu `<script setup>` menghasilkan `duplicate defineProps() call`.
- Interface boleh ditarik ke file terpisah: `import type { Props } from './foo'` — fitur ini butuh TypeScript sebagai peer dependency Vue.
- Tidak ada macro bernama `declareProps()` di Vue: deklarasi props selalu lewat `defineProps()` (`<script setup>`) atau option `props` (Options API). Nama serupa hanya ada di library pihak ketiga.

### Required vs Optional

<table>
<thead>
  <tr>
    <th>
      Tipe di <code>
        defineProps<T>
      </code>
    </th>
    
    <th>
      Hasil kompilasi
    </th>
    
    <th>
      Nilai saat absent
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        foo: string
      </code>
    </td>
    
    <td>
      <code>
        { type: String, required: true }
      </code>
    </td>
    
    <td>
      warning <code>
        Missing required prop
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        bar?: number
      </code>
    </td>
    
    <td>
      <code>
        { type: Number, required: false }
      </code>
    </td>
    
    <td>
      <code>
        undefined
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flag?: boolean
      </code>
    </td>
    
    <td>
      <code>
        { type: Boolean, required: false }
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
      
       (boolean casting)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flag: boolean
      </code>
    </td>
    
    <td>
      <code>
        { type: Boolean, required: true }
      </code>
    </td>
    
    <td>
      warning <code>
        Missing required prop
      </code>
      
       (nilai tetap <code>
        false
      </code>
      
      )
    </td>
  </tr>
</tbody>
</table>

> **Gotcha tipe boolean**: `flag: boolean` tanpa `?` di-compile menjadi `required: true`, sehingga `<Child />` tanpa prop itu memicu warning dev `Missing required prop: "flag"`. Untuk prop boolean yang boleh absen, tulis `flag?: boolean`.

### Union, Intersection, dan Tipe Kompleks

```vue
<script setup lang="ts">
interface Base { id: number }
interface Extras { tags: string[] }

const props = defineProps<{
  size: 'sm' | 'md' | 'lg'   // literal union → String
  ratio: string | number      // union primitive → [String, Number]
  book: Base & Extras         // intersection sebagai tipe satu prop → Object
  active?: boolean
}>()
</script>
```

Hasil kompilasi (dev mode):

```js
props: {
  size:    { type: String, required: true },
  ratio:   { type: [String, Number], required: true },
  book:    { type: Object, required: true },
  active:  { type: Boolean, required: false }
}
```

Intersection yang mendeskripsikan **object props-nya sendiri** di-flatten jadi properti terpisah:

```vue
<script setup lang="ts">
// defineProps<Base & { active?: boolean }> → props { id, active }
interface Base { id: number }
const props = defineProps<Base & { active?: boolean }>()
</script>
```

Batasan: konversi tipe → runtime berbasis **AST**, bukan type analysis penuh. Conditional types didukung untuk tipe satu prop, tetapi **tidak** untuk seluruh object props.

Untuk runtime declaration dengan tipe kompleks, pakai `PropType`:

```ts
import type { PropType } from 'vue'

const props = defineProps({
  book: Object as PropType<Book>
})
```

### Default Value: `withDefaults` vs Reactive Props Destructure

```ts
// Vue 3.5+ — reactive props destructure: default value natural
interface Props {
  msg?: string
  labels?: string[]
}
const { msg = 'hello', labels = ['one', 'two'] } = defineProps<Props>()
```

```ts
// Alternatif untuk Vue 3.4 ke bawah (masih valid sampai sekarang)
const props = withDefaults(defineProps<Props>(), {
  msg: 'hello',
  // object/array WAJIB dibungkus function — tiap instance dapat salinan sendiri
  labels: () => ['one', 'two']
})
```

`withDefaults` menghasilkan kompilasi berikut dan menghapus flag optional pada return type prop yang punya default, sehingga `props.msg` bertipe `string` (bukan `string | undefined`):

```js
props: {
  msg:    { type: String, required: false, default: 'hello' },
  labels: { type: Array, required: false, default: () => ['one', 'two'] }
}
```

### Kompilasi Tipe ke Runtime (runtime props compilation)

- **Dev mode**: compiler menurunkan validasi runtime dari tipe (`msg: string` → `{ type: String, required: true }`); tipe yang di-import ikut di-resolve selama TypeScript terpasang.
- **Prod mode**: compiler menghasilkan format array (`['msg', 'labels']`) untuk mengecilkan bundle; validasi runtime dilepas.
- Artinya deklarasi tipe **bukan** hanya untuk editor: perilaku runtime (required, casting, warning) ikut bergantung padanya.

### Tanpa `<script setup>`

```ts
import { defineComponent } from 'vue'

export default defineComponent({
  props: { message: String },
  setup(props) {
    props.message // string | undefined — inference aktif hanya dengan defineComponent
  }
})
```

Tanpa `defineComponent`, TypeScript tidak bisa menurunkan tipe `props` dari option `props`.

## Pitfall / Kesalahan Umum

### 1. Mutate props langsung

```vue
<script setup>
const props = defineProps(['foo'])

// ❌ WARNING! Props readonly!
props.foo = 'bar'
</script>
```

```vue
<script setup>
const props = defineProps(['initialCounter', 'size'])

// ✅ Fix 1: local state untuk initial value
const counter = ref(props.initialCounter)

// ✅ Fix 2: computed untuk transform value
const normalizedSize = computed(() => props.size.trim().toLowerCase())

// ✅ Fix 3: emit event agar parent yang mengubah data
const emit = defineEmits(['update-user'])
</script>
```

Untuk perubahan data yang dipegang parent, arahkan ke parent lewat event — lihat [component-events](/concepts/learning/component-events).

Sama halnya di Options API: `this.foo = 'bar'` di `created()` juga menghasilkan warning `Set operation on key "foo" failed: target is readonly`.

### 2. `v-bind` object spread tanpa sadar menimpa/menyebar props

```vue
<script setup>
const post = { id: 1, title: 'My Journey with Vue' }
</script>

<template>
  <!-- Key reguler: nilai PALING AKHIR menang -->
  <!-- title === 'bar' -->
  <BlogPost title="foo" v-bind="{ title: 'bar' }" />

  <!-- Key extra (mis. `id` yang bukan prop) jatuh ke fallthrough attributes -->
  <BlogPost v-bind="post" />

  <!-- Listener dalam object harus pakai kunci onEventName;
       semua handler untuk event yang sama tetap dipanggil -->
  <BlogPost @click="console.log(1)" v-bind="{ onClick: () => console.log(2) }" />
</template>
```

Solusi: pastikan object yang di-spread hanya berisi key yang memang prop, atau destructuring dulu sebelum di-pass. Detail merge ada di `mergeProps()` (lihat [fallthrough-attributes](/concepts/learning/fallthrough-attributes)).

### 3. Prop name casing di in-DOM template

```html
<!-- ❌ in-DOM template (bukan SFC): greetingMessage jadi attribute mentah -->
<MyComponent :greetingMessage="msg" />

<!-- ✅ selalu kebab-case -->
<MyComponent :greeting-message="msg" />
```

Kompilasi SFC meng-*hoist* template, jadi camelCase tetap jalan; tetapi in-DOM template di-*parse* oleh browser sebelum Vue melihatnya — camelCase di sana tidak dikenali. Konvensi: kebab-case di semua tempat.

### 4. Boolean casting edge case

```vue
<!-- ❌ String "false" TIDAK jadi false:
     value tetap string "false" (truthy) + warning
     "Expected Boolean, got String with value false" -->
<MyComponent disabled="false" />

<!-- ✅ -->
<MyComponent :disabled="false" />
<MyComponent />
```

Urutan type array menentukan casting:

```js
disabled: [Boolean, Number]  // absent → true
disabled: [Boolean, String]  // absent → true
disabled: [Number, Boolean]  // absent → true (Boolean sebelum String tetap menang)
disabled: [String, Boolean]  // absent → "" (casting tidak berlaku, String duluan)
```

Nilai `""` dan `disabled="disabled"` (string yang sama dengan nama prop-nya) juga di-cast ke `true` — meniru perilaku atribut HTML native.

### 5. Default untuk prop `Function` bukan factory

```vue
<script setup>
defineProps({
  // ❌ Salah paham: default() untuk Function TIDAK menghasilkan fungsi,
  //    return-nya adalah NILAI default prop-nya
  propH: {
    type: Function,
    default() {
      return 'Default function' // ← ini string, bukan factory
    }
  }
})
</script>
```

Aturan main: **Object/Array** → `default()` adalah factory (wajib function). **Function** → `default()` adalah fungsi yang *dipanggil sekali* untuk menghasilkan nilai default. Jika prop memang harus berupa fungsi default, tulis `default: () => myHandler` (satu arrow, tanpa block body yang return non-fungsi).

### 6. Reactive props destructure & reaktivitas (Vue <3.5)

```vue
<script setup>
const { foo } = defineProps(['foo'])

// ❌ Pre-3.5: foo konstanta — watchEffect jalan sekali saja.
//    Vue 3.5+: compiler menulis ulang jadi props.foo, jadi reaktif.
watchEffect(() => console.log(foo))

// ❌ Pass value, bukan reactive source (compiler memberi warning)
watch(foo, () => {})

// ✅ Bungkus getter
watch(() => foo, () => {})
useComposable(() => foo) // composable memanggil getter saat butuh track
</script>
```

Juga berlaku untuk default value: `withDefaults` butuh function untuk object/array, sedangkan destructuring default tidak (sudah otomatis per-instance).

### 7. Props diteruskan ke elemen native

```vue
<script setup>
defineProps({ value: String })
</script>

<template>
  <!-- ❌ Salah: elemen native tidak punya prop — :value di <div>
      diperlakukan sebagai attribute biasa dan ikut ter-render ke DOM -->
  <div :value="value" />

  <!-- ✅ Kontrol eksplisit attribute vs property DOM dengan modifier -->
  <input :checked="value" />              <!-- mengikuti behavior bawaan browser -->
  <div :some-attr.prop="value" />         <!-- .prop → DOM property -->
  <div :some-attr.attr="value" />         <!-- .attr → paksa sebagai attribute -->
</template>
```

Props hanya ada di **komponen**. Di elemen native, `v-bind` menghasilkan attribute (kecuali atribut yang valid seperti `value`/`checked` yang mengikuti behavior bawaan). Sebaliknya, prop yang di-declare tapi di-pass ke komponen child tidak muncul di DOM — hanya non-prop attrs yang jatuh ke root element (lihat [fallthrough-attributes](/concepts/learning/fallthrough-attributes)).

### 8. Menggabungkan type declaration dan runtime declaration

```vue
<script setup lang="ts">
// ❌ Compile error:
// defineProps() cannot accept both type and non-type arguments at the same time.
defineProps<{ msg: string }>({ msg: { type: String, required: true } })
</script>
```

Pilih salah satu. Untuk default value bersama type-based declaration, gunakan `withDefaults` atau reactive props destructure (3.5+), bukan argumen runtime kedua.

## Perbandingan: Props vs Emits vs Slots vs Attrs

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
      Emits
    </th>
    
    <th>
      Slots
    </th>
    
    <th>
      Attrs (fallthrough)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Arah data
    </td>
    
    <td>
      Parent → child
    </td>
    
    <td>
      Child → parent
    </td>
    
    <td>
      Parent → child (template)
    </td>
    
    <td>
      Parent → child (sisa)
    </td>
  </tr>
  
  <tr>
    <td>
      Yang di-pass
    </td>
    
    <td>
      Nilai JS (data)
    </td>
    
    <td>
      Payload event
    </td>
    
    <td>
      Fragment template (vnode)
    </td>
    
    <td>
      Attribute & listener tak ter-declare
    </td>
  </tr>
  
  <tr>
    <td>
      Deklarasi
    </td>
    
    <td>
      <code>
        defineProps
      </code>
      
       / <code>
        props
      </code>
    </td>
    
    <td>
      <code>
        defineEmits
      </code>
      
       / <code>
        emits
      </code>
    </td>
    
    <td>
      <code>
        <slot>
      </code>
      
       + <code>
        v-slot
      </code>
    </td>
    
    <td>
      Otomatis (tidak dideclare)
    </td>
  </tr>
  
  <tr>
    <td>
      Mutasi di child
    </td>
    
    <td>
      Dilarang (readonly)
    </td>
    
    <td>
      Justru tujuannya
    </td>
    
    <td>
      Content milik scope parent
    </td>
    
    <td>
      Bisa lewat <code>
        $attrs
      </code>
      
       (non-reactive)
    </td>
  </tr>
  
  <tr>
    <td>
      Scope ekspresi
    </td>
    
    <td>
      Scope child
    </td>
    
    <td>
      Scope child
    </td>
    
    <td>
      Scope <strong>
        parent
      </strong>
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Perlu declare?
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya (agar bukan fallthrough)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Tipe di TS
    </td>
    
    <td>
      <code>
        defineProps<T>
      </code>
    </td>
    
    <td>
      <code>
        defineEmits<T>
      </code>
    </td>
    
    <td>
      <code>
        defineSlots<T>
      </code>
    </td>
    
    <td>
      <code>
        useAttrs()
      </code>
      
       (<code>
        Record<string, any>
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktivitas
    </td>
    
    <td>
      Reactive (proxy)
    </td>
    
    <td>
      One-shot saat emit
    </td>
    
    <td>
      Lazy (fungsi dipanggil saat render)
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
      
       reactive (by design)
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Parameter/data
    </td>
    
    <td>
      Notifikasi perubahan
    </td>
    
    <td>
      UI bervariasi
    </td>
    
    <td>
      Styling (<code>
        class
      </code>
      
      /<code>
        style
      </code>
      
      ), <code>
        id
      </code>
      
      , listener native
    </td>
  </tr>
</tbody>
</table>

Aturan pemilihan singkat: data turun → props; notifikasi naik → [component-events](/concepts/learning/component-events); template bervariasi → [slots](/concepts/learning/slots); `class`/`style`/`id` tak dideclare → [fallthrough-attributes](/concepts/learning/fallthrough-attributes); data lintas level tanpa prop drilling → [provide-inject](/concepts/learning/provide-inject).

## Catatan Nuxt: Auto-import, Komponen, SSR

### Komponen & Vue API Auto-import

```vue
<!-- app/components/AppHeader.vue — cukup dipakai, tidak perlu import -->
<template>
  <AppHeader :title="title" @close="onClose" />
</template>
```

- Komponen di `app/components/` di-auto-import berdasarkan path (`base/foo/Button.vue` → `<BaseFooButton>`); passing props ke komponen auto-import sama persis dengan Vue biasa.
- Vue reactivity APIs (`ref`, `computed`, `watch`) di-auto-import; macro `defineProps`/`defineEmits` adalah compiler macro sehingga **tidak perlu di-import** di mana pun.
- Import eksplisit tetap mungkin lewat `#components` bila diperlukan (mis. dynamic component).

### Type-checking Props

Nuxt tidak mengecek tipe saat `nuxt dev`/`nuxt build` secara default. Untuk mengaktifkan validasi `defineProps<T>` di build:

```bash
npm install --save-dev vue-tsc typescript
npx nuxt typecheck
```

Atau set `typescript.typeCheck: true` di `nuxt.config`. Config TypeScript ada di `.nuxt/tsconfig*.json` (project references: app/node/server/shared) — jangan menimpa `tsconfig.json` secara langsung, extend lewat `nuxt.config.ts`.

### SSR & Serialisasi Props

- **Props parent → child tidak perlu di-serialisasi**: komponen di-render ulang dari nol di client saat hydration, jadi props dihitung ulang dari source code + state yang sama. Yang wajib JSON-serializable hanyalah **state yang melintasi batas server → client** (payload Nuxt: `useState`, Pinia state, data fetch) — props yang berasal dari state itu otomatis ikut terbatas.
- Konsekuensi: **prop berupa fungsi, class instance, atau nilai yang tidak bisa di-JSON-kan tidak boleh berasal dari payload state**. Passing fungsi langsung parent → child dalam satu render aman (tidak lewat payload), tetapi menyimpannya di `useState` tidak.
- **Hydration mismatch**: nilai prop yang berbeda antara render server dan client (random value, `Date.now()`, timezone) membuat warning mismatch. Solusi: render bagian itu hanya di client (`v-if` + `onMounted` / `<ClientOnly>`), pakai seed deterministik, atau (Vue 3.5+) atribut `data-allow-mismatch`.
- **Reaktivitas dinonaktifkan saat SSR** dan `onMounted` tidak dipanggil di server — jangan mengubah prop berdasarkan side effect di lifecycle client saat render server.
- **Lazy hydration**: perubahan prop pada komponen lazy (`hydrate-on-visible` dsb.) langsung memicu hydration lebih awal — perhatikan saat prop sering berubah (mis. terikat `v-model` bersama, lihat [component-v-model](/concepts/learning/component-v-model)).

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      Konsep
    </th>
    
    <th>
      Syntax
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Declare props
    </td>
    
    <td>
      <code>
        defineProps(['foo'])
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Type checking
    </td>
    
    <td>
      <code>
        defineProps({ foo: String })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      <code>
        defineProps<{ foo: string }>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Optional TS prop
    </td>
    
    <td>
      <code>
        defineProps<{ foo?: string }>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Union TS prop
    </td>
    
    <td>
      <code>
        defineProps<{ size: 'sm' | 'lg', ratio: string | number }>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Default TS (3.5+)
    </td>
    
    <td>
      <code>
        const { foo = 'x' } = defineProps<Props>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Default TS (3.4-)
    </td>
    
    <td>
      <code>
        withDefaults(defineProps<Props>(), { foo: 'x', list: () => [] })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Complex runtime type
    </td>
    
    <td>
      <code>
        defineProps({ book: Object as PropType<Book> })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pass static
    </td>
    
    <td>
      <code>
        <Comp foo="bar" />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pass dynamic
    </td>
    
    <td>
      <code>
        <Comp :foo="var" />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pass object spread
    </td>
    
    <td>
      <code>
        <Comp v-bind="obj" />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Default value
    </td>
    
    <td>
      <code>
        { type: String, default: 'hi' }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Required
    </td>
    
    <td>
      <code>
        { type: String, required: true }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Custom validator
    </td>
    
    <td>
      <code>
        { validator(v) { ... } }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      DOM property
    </td>
    
    <td>
      <code>
        <el :some-attr.prop="v" />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      DOM attribute
    </td>
    
    <td>
      <code>
        <el :some-attr.attr="v" />
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Gunakan defineProps() di <script setup>** — Paling simpel dan recommended
2. **Jangan mutate props langsung** — Pakai local state atau computed
3. **Declare prop validation** — Untuk documentasi dan runtime warnings
4. **Pakai kebab-case saat passing** — Konsisten dengan HTML attributes (wajib di in-DOM template)
5. **Object/Array default harus factory function** — `default() { return {} }`; untuk `withDefaults` juga function, untuk destructure default tidak perlu
6. **Emit event untuk update parent** — Daripada mutate nested object props (lihat [component-events](/concepts/learning/component-events))
7. **Type-based declaration: pakai ? untuk prop opsional** — termasuk boolean, agar tidak jadi `required` dan memicu warning
8. **Satu mode deklarasi TS saja** — runtime XOR type; jangan campur dalam satu `defineProps()`
9. **Hati-hati v-bind="obj"** — pastikan tidak ada key yang menimpa binding eksplisit atau jatuh jadi atribut tak terduga
10. **Props wajib punya default state yang deterministik di SSR** — hindari nilai random/timezone di props agar tidak hydration mismatch

## Sumber

- [https://vuejs.org/guide/components/props](https://vuejs.org/guide/components/props) — sintaks deklarasi, passing, one-way data flow, prop validation, boolean casting, reactive props destructure, merge behavior `v-bind`
- [https://vuejs.org/api/sfc-script-setup](https://vuejs.org/api/sfc-script-setup) — `defineProps`, `withDefaults`, type-only props declaration, reactive props destructure, batasan macro (mutual exclusion, referensi tipe 3.3+)
- [https://vuejs.org/guide/typescript/composition-api](https://vuejs.org/guide/typescript/composition-api) — runtime vs type-based declaration, `PropType`, inferensi tanpa `<script setup>`, batasan syntax (conditional types)
- [https://vuejs.org/guide/scaling-up/ssr](https://vuejs.org/guide/scaling-up/ssr) — hydration, hydration mismatch, cross-request state pollution, reaktivitas di server
- [https://nuxt.com/docs/4.x/guide/concepts/typescript](https://nuxt.com/docs/4.x/guide/concepts/typescript) — `nuxt typecheck`, `vue-tsc`, `.nuxt/tsconfig` project references, strict checks
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — auto-import Vue APIs & komponen, `#imports`, disable auto-import
- [https://nuxt.com/docs/4.x/directory-structure/app/components](https://nuxt.com/docs/4.x/directory-structure/app/components) — penamaan komponen berbasis path, `Lazy` prefix, lazy hydration & catatan perubahan prop memicu hydration
