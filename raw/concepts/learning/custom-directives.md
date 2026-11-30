# Custom Directives

> 

## Custom Directives

> **Urutan baca**: #40 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 12. Advanced Topics.
> Sebelumnya: #39 modifiers → [template-directives](/concepts/learning/template-directives) · Berikutnya: #41 composition-api → [composition-api](/concepts/learning/composition-api) (Tahap 2) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

*Kenapa butuh directive kustom, padahal v- sudah banyak?**
Karena terkadang perilaku yang diinginkan tidak punya built-in: gambar yang
lazy-load saat mendekat viewport, tombol yang menyalin teks saat diklik,
tooltip yang muncul di posisi khusus. Menulisnya sebagai directive (bukan
composable) membuat perilaku itu bisa dipasang langsung di template seperti
perilaku bawaan Vue — `<img v-lazy="url">` terbaca lebih jauh lebih jelas
daripada memanggil fungsi composable di tiap komponen.

Custom directives memungkinkan kamu membuat reusable DOM behaviors sendiri, menggunakan `v-` prefix yang bisa dipasang ke element seperti built-in directives.

Vue punya tiga bentuk code reuse:

<table>
<thead>
  <tr>
    <th>
      Bentuk
    </th>
    
    <th>
      Reuse untuk
    </th>
    
    <th>
      Referensi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Component
    </td>
    
    <td>
      Building blocks UI (template + state + logic)
    </td>
    
    <td>
      <a href="/concepts/learning/component-registration">
        component-registration
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Composable
    </td>
    
    <td>
      Stateful logic (reactivity, tanpa DOM)
    </td>
    
    <td>
      <a href="/concepts/learning/reactivity-fundamentals">
        reactivity-fundamentals
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Custom directive
      </strong>
    </td>
    
    <td>
      <strong>
        Low-level DOM manipulation pada plain element
      </strong>
    </td>
    
    <td>
      halaman ini
    </td>
  </tr>
</tbody>
</table>

Sebuah custom directive didefinisikan sebagai **object berisi lifecycle hooks** (mirip hooks component), dan hooks-nya menerima element tempat directive dipasang.

## Kapan Pakai Directive

Pakai directive **hanya jika** fungsinya memang tidak bisa dicapai selain lewat direct DOM manipulation. Dokumen Vue menegaskan: **declarative templating dengan built-in directives lebih disarankan bila memungkinkan** — lebih efisien dan lebih ramah server-rendering.

Contoh klasik — `v-focus`:

```vue
<script setup>
// mengaktifkan v-focus di template
const vFocus = {
  mounted: (el) => el.focus()
}
</script>

<template>
  <input v-focus />
</template>
```

```js
// Options API: local registration
const focus = {
  mounted: (el) => el.focus()
}

export default {
  directives: {
    focus // mengaktifkan v-focus di template
  }
}
```

```vue
<template>
  <input v-focus />
</template>
```

Directive ini lebih berguna dari attribute `autofocus` karena tidak hanya jalan saat halaman dimuat — ia juga bekerja ketika element **dimasukkan secara dinamis oleh Vue**.

**Panduan memilih:**

1. Butuh **state + template** → component.
2. Butuh **logic reaktif reusable** (watcher, fetch, state) tanpa sentuh DOM → composable.
3. Butuh **mengubah DOM element secara langsung** (focus, scroll position, drag, listener native di element, menambahkan class saat mount) → directive.
4. Cukup satu atribut bawaan Vue? → pakai `v-bind`, `v-on`, `v-model`, dll. (lihat [template-directives](/concepts/learning/template-directives)).

## Registrasi

### Global (app-level)

```js
import { createApp } from 'vue'
const app = createApp(App)

// membuat v-highlight usable di semua component
app.directive('highlight', {
  /* ... */
})
```

### Local — Options API (`directives` option)

```js
export default {
  setup() {
    /* ... */
  },
  directives: {
    highlight: {
      /* ... */
    }
  }
}
```

### Local — `<script setup>`

Variabel **camelCase yang diawali prefix v** otomatis dianggap directive dan bisa dipakai dengan nama kebab-case di template:

```vue
<script setup>
const vHighlight = {
  mounted: (el) => el.classList.add('is-highlight')
}
</script>

<template>
  <p v-highlight>This sentence is important!</p>
</template>
```

Catatan nama:

- `vHighlight` → `v-highlight` di template (Vue mengubah camelCase → kebab-case).
- Di **in-DOM template** (template di HTML langsung), browser menurunkan huruf besar semua nama attribute — jadi tulis selalu `v-highlight` dalam huruf kecil; di SFC tidak ada batasan ini.
- Directive **wajib diregistrasi** dulu sebelum dipakai — tidak ada mekanisme auto-import untuk directive di Vue murni (di Nuxt pun tetap lewat plugin, lihat bagian Nuxt).

## Bentuk Definisi: Object & Function Shorthand

### Object form (lengkap)

```js
const myDirective = {
  created(el, binding, vnode) {},
  beforeMount(el, binding, vnode) {},
  mounted(el, binding, vnode) {},
  beforeUpdate(el, binding, vnode, prevVnode) {},
  updated(el, binding, vnode, prevVnode) {},
  beforeUnmount(el, binding, vnode) {},
  unmounted(el, binding, vnode) {}
}
```

### Function shorthand

Umum ketika perilaku `mounted` dan `updated` **sama** dan hooks lain tidak dibutuhkan — cukup tulis fungsi:

```js
// dipanggil untuk BOTH mounted dan updated
app.directive('color', (el, binding) => {
  el.style.color = binding.value
})
```

```vue
<template>
  <div v-color="color"></div>
</template>
```

### Object literal sebagai value

Directive menerima **expression apa pun**, termasuk object literal — berguna bila butuh beberapa nilai sekaligus:

```js
app.directive('demo', (el, binding) => {
  console.log(binding.value.color) // => "white"
  console.log(binding.value.text)  // => "hello!"
})
```

```vue
<template>
  <div v-demo="{ color: 'white', text: 'hello!' }"></div>
</template>
```

## Directive Hooks

Semua hooks **optional** dan dipanggil pada siklus hidup **parent component** (bukan element sendirian), mirip dengan [lifecycle-hooks](/concepts/learning/lifecycle-hooks):

```text
created(el, binding, vnode)
    → sebelum attributes / event listeners diterapkan ke element

beforeMount(el, binding, vnode)
    → tepat sebelum element disisipkan ke DOM

mounted(el, binding, vnode)
    → saat parent component dan semua children-nya sudah mounted
    (element sudah ada di DOM — tempat aman untuk manipulasi DOM)

beforeUpdate(el, binding, vnode, prevVnode)
    → sebelum parent component update

updated(el, binding, vnode, prevVnode)
    → setelah parent component dan children update

beforeUnmount(el, binding, vnode)
    → sebelum parent component unmount

unmounted(el, binding, vnode)
    → saat parent component unmounted
    (tempat wajib untuk cleanup)
```

<table>
<thead>
  <tr>
    <th>
      Hook
    </th>
    
    <th>
      <code>
        prevVnode
      </code>
      
      ?
    </th>
    
    <th>
      Cocok untuk
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        created
      </code>
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      setup atribut element (sebelum DOM ada)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        beforeMount
      </code>
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      persiapan sebelum masuk DOM
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        mounted
      </code>
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      manipulasi DOM, pasang listener, <code>
        el.focus()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        beforeUpdate
      </code>
    </td>
    
    <td>
      <strong>
        ya
      </strong>
    </td>
    
    <td>
      baca nilai lama sebelum apply perubahan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        updated
      </code>
    </td>
    
    <td>
      <strong>
        ya
      </strong>
    </td>
    
    <td>
      apply ulang saat <code>
        binding.value
      </code>
      
       berubah
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        beforeUnmount
      </code>
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      teardown awal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        unmounted
      </code>
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      <strong>
        cleanup: hapus listener, timer, observer
      </strong>
    </td>
  </tr>
</tbody>
</table>

## Hook Arguments

```text
(el, binding, vnode, prevVnode)
```

- **el** — element tempat directive dipasang; boleh dimanipulasi langsung.
- **binding** — object berisi metadata (lihat tabel di bawah).
- **vnode** — VNode Vue yang merepresentasikan element.
- **prevVnode** — VNode dari render sebelumnya; **hanya tersedia di beforeUpdate dan updated**.

### Isi object `binding`

<table>
<thead>
  <tr>
    <th>
      Field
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
        binding.value
      </code>
    </td>
    
    <td>
      <code>
        any
      </code>
    </td>
    
    <td>
      Nilai expression: <code>
        v-my-directive="1 + 1"
      </code>
      
       → <code>
        2
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        binding.oldValue
      </code>
    </td>
    
    <td>
      <code>
        any
      </code>
    </td>
    
    <td>
      Nilai sebelumnya; <strong>
        hanya di <code>
          beforeUpdate
        </code>
        
        /<code>
          updated
        </code>
      </strong>
      
      , tersedia walau nilainya tidak berubah
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        binding.arg
      </code>
    </td>
    
    <td>
      <code>
        string | undefined
      </code>
    </td>
    
    <td>
      Argument: <code>
        v-my-directive:foo
      </code>
      
       → <code>
        "foo"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        binding.modifiers
      </code>
    </td>
    
    <td>
      <code>
        Record<string, boolean>
      </code>
    </td>
    
    <td>
      <code>
        v-my-directive.foo.bar
      </code>
      
       → <code>
        { foo: true, bar: true }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        binding.instance
      </code>
    </td>
    
    <td>
      <code>
        ComponentPublicInstance | null
      </code>
    </td>
    
    <td>
      Instance component tempat directive dipakai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        binding.dir
      </code>
    </td>
    
    <td>
      <code>
        ObjectDirective
      </code>
    </td>
    
    <td>
      Directive definition object itu sendiri
    </td>
  </tr>
</tbody>
</table>

Contoh nyata pemakaian:

```vue
<template>
  <div v-example:foo.bar="baz"></div>
</template>
```

```js
// bentuk binding saat hook dipanggil:
{
  arg: 'foo',
  modifiers: { bar: true },
  value: /* nilai dari `baz` */,
  oldValue: /* nilai `baz` dari update sebelumnya */
}
```

### Argument & modifier dinamis

Sama seperti built-in directives, argument custom directive bisa dinamis dan akan **reaktif** mengikuti state component:

```vue
<template>
  <div v-example:[arg]="value"></div>
</template>
```

### Aturan read-only

Kecuali `el`, **semua arguments dianggap read-only** — jangan memodifikasinya. Untuk berbagi informasi antar hooks, gunakan [`el.dataset`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset) (atau `WeakMap` di luar directive), bukan menempelkan properti baru pada `binding`/`vnode`.

## Contoh

> `v-focus` dan `v-highlight` (basic) sudah ditampilkan di bagian *Kapan Pakai Directive* dan *Registrasi* — contoh di bawah memakai fitur yang lebih maju.

### 1. Argument + modifiers — `v-style`

```js
function applyStyle(el, binding) {
  const prop = binding.arg || 'color' // v-style:background
  const value = binding.value
  if (binding.modifiers.important) {
    el.style.setProperty(prop, value, 'important')
  } else {
    el.style.setProperty(prop, value)
  }
}

app.directive('style', {
  mounted: applyStyle,
  updated: applyStyle
})
```

```vue
<template>
  <p v-style:color.important="textColor">Colored</p>
  <div v-style:background="bg">Background</div>
  <!-- value berubah → updated dipanggil, style di-apply ulang -->
</template>
```

### 2. Draggable — listeners bertingkat

```js
app.directive('draggable', {
  mounted(el) {
    el.style.cursor = 'grab'

    el.addEventListener('mousedown', (e) => {
      el.style.cursor = 'grabbing'

      const onMouseMove = (e) => {
        el.style.left = e.clientX + 'px'
        el.style.top = e.clientY + 'px'
      }

      const onMouseUp = () => {
        el.style.cursor = 'grab'
        document.removeEventListener('mousemove', onMouseMove)
        document.removeEventListener('mouseup', onMouseUp)
      }

      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
    })
  }
})
```

```vue
<template>
  <div v-draggable class="box">Drag me!</div>
</template>
```

> Catatan: listener yang dipasang pada `document` (di luar element) **wajib** dilepas di `unmounted`, kalau tidak akan bocor antar navigasi/halaman.

### 3. `binding.value` sebagai callback — `v-track-scroll`

```js
app.directive('track-scroll', {
  mounted(el, binding) {
    // binding.value berupa function: v-track-scroll="onScroll"
    const handler = () => binding.value(window.scrollY)
    window.addEventListener('scroll', handler)

    // simpan reference di element untuk cleanup
    el._scrollHandler = handler
  },
  unmounted(el) {
    // cleanup saat element dihapus
    window.removeEventListener('scroll', el._scrollHandler)
    delete el._scrollHandler
  }
})
```

## Memory Leak & Teardown

Gunakan hook `unmounted` (atau `beforeUnmount` bila prosesnya berat) untuk cleanup:

```js
app.directive('observe', {
  mounted(el, binding) {
    const observer = new IntersectionObserver((entries) => {
      binding.value(entries[0])
    }, { threshold: 0.5 })
    observer.observe(el)
    el._observer = observer // simpan reference
  },
  unmounted(el) {
    el._observer.disconnect() // WAJIB: lepas observer
    delete el._observer
  }
})
```

**Checklist resource yang harus dilepas:**

<table>
<thead>
  <tr>
    <th>
      Resource
    </th>
    
    <th>
      Cara melepas
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Event listener pada element
    </td>
    
    <td>
      <code>
        el.removeEventListener(...)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Listener pada <code>
        window
      </code>
      
       / <code>
        document
      </code>
    </td>
    
    <td>
      <code>
        removeEventListener
      </code>
      
       di <code>
        unmounted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        setInterval
      </code>
      
       / <code>
        setTimeout
      </code>
    </td>
    
    <td>
      <code>
        clearInterval
      </code>
      
       / <code>
        clearTimeout
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        requestAnimationFrame
      </code>
    </td>
    
    <td>
      <code>
        cancelAnimationFrame
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        IntersectionObserver
      </code>
      
       / <code>
        MutationObserver
      </code>
      
       / <code>
        ResizeObserver
      </code>
    </td>
    
    <td>
      <code>
        observer.disconnect()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Library pihak ketiga (drag, chart, editor)
    </td>
    
    <td>
      <code>
        destroy()
      </code>
      
       / <code>
        teardown()
      </code>
      
       milik library
    </td>
  </tr>
</tbody>
</table>

Aturan:

1. **Simpan reference resource** saat `mounted` — di `el.dataset`/properti `el._x`, atau `WeakMap` di module scope. Tanpa reference, cleanup mustahil.
2. Jangan memasang listener ganda saat `updated` — pisahkan "pasang sekali" (`mounted`) dari "apply nilai" (`updated`).
3. Berbagi data antar hooks lewat `el.dataset`, bukan mengubah `binding`/`vnode` (read-only).

## Directive pada Komponen & Multi-root

Menggunakan custom directive pada component **tidak direkomendasikan** — perilaku tak terduga bisa terjadi:

```vue
<MyComponent v-demo="test" />
```

```vue
<!-- template MyComponent -->
<div> <!-- v-demo diterapkan di sini (root node) -->
  <span>My component content</span>
</div>
```

- Sama seperti fallthrough attributes, directive **selalu diterapkan ke root node** component — lihat [fallthrough-attributes](/concepts/learning/fallthrough-attributes).
- Component dengan **lebih dari satu root node (fragment)**: directive akan **diabaikan** dan Vue melempar **warning**.
- Berbeda dari attribute, directive **tidak bisa dialihkan** ke element lain lewat `v-bind="$attrs"`.
- Alternatif bila memang butuh perilaku di dalam component: bungkus dengan element tunggal, atau pindahkan logikanya ke composable/component.

## SSR

Karena directive bekerja lewat **direct DOM manipulation**, directive **diabaikan saat SSR** — hooks seperti `mounted`/`updated` tidak mungkin jalan di server (tidak ada DOM).

Untuk mengontrol **atribut yang ikut ter-serialize** ke HTML server, sediakan hook `getSSRProps` (hanya menerima `binding`):

```js
const myDirective = {
  mounted(el, binding) {
    // implementasi client: langsung update DOM
    el.id = binding.value
  },
  getSSRProps(binding) {
    // implementasi server: kembalikan props yang di-render
    // getSSRProps hanya menerima directive binding
    return {
      id: binding.value
    }
  }
}
```

**Hydration mismatch:** bila `mounted()` di client menambahkan atribut/class yang **tidak ada** di HTML server (mis. `el.classList.add('is-highlight')`), hasil hydration akan berbeda → warning mismatch. Solusi:

1. Isi atribut yang sama lewat `getSSRProps` supaya server HTML sudah cocok.
2. Jalankan efek client-only **setelah** hydration (mis. dalam `mounted` yang tidak mengubah atribut awal, atau gate render client-side).
3. Untuk kasus ekstrem, tandai element dengan `data-allow-mismatch` (Vue 3.5+) sebagai jalan keluar terkontrol.

## Nuxt / SSR

Di Nuxt, custom directive didaftarkan lewat **plugin** — plugin dibaca otomatis dari `app/plugins/` (file top-level; tanpa registrasi manual di `nuxt.config`):

```ts
// app/plugins/my-directive.ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('focus', {
    mounted(el) {
      el.focus()
    },
    getSSRProps(binding, vnode) {
      // props khusus SSR (opsional)
      return {}
    }
  })
})
```

**Caveat penting (dari dokumentasi Nuxt):**

- Kamu **wajib mendaftarkan directive di sisi server DAN client**, kecuali directive memang hanya dipakai di satu sisi. Jika directive hanya masuk akal di client: buat `app/plugins/my-directive.client.ts` (implementasi asli) **dan** `app/plugins/my-directive.server.ts` (stub, mis. hook kosong / `getSSRProps` saja).
- Tanpa stub server, Vue akan warning/miss saat SSR karena directive tidak ditemukan di server.
- Suffix file `.client` / `.server` mengontrol plugin mana yang dimuat; file lain dimuat di dua sisi.
- Urutan plugin bisa diatur dengan prefix angka (`01.myPlugin.ts`, `02.myOther.ts`) atau `enforce: 'pre' | 'post'` pada object syntax; plugin bisa `parallel` atau memakai `dependsOn`.
- Auto-import Nuxt **tidak mencakup directive** — `ref`/component memang auto-imported, tetapi directive tetap harus `app.directive`/`vueApp.directive` manual (lihat [template-syntax](/concepts/learning/template-syntax) bagian Nuxt).

## TypeScript

Vue mengekspor tipe untuk directive:

```ts
import type { Directive, ObjectDirective, FunctionDirective, DirectiveBinding } from 'vue'
```

- `Directive<EL, Value>` — union dari object/function directive; `EL` tipe element (mis. `HTMLElement`), `Value` tipe `binding.value`.
- `ObjectDirective` / `FunctionDirective` — bentuk murni masing-masing bentuk definisi.
- `DirectiveBinding<Value>` — tipe dari argumen `binding` di dalam hooks.

**Local directive dengan satisfies:**

```ts
// src/directives/highlight.ts
import type { Directive } from 'vue'

export type HighlightDirective = Directive<HTMLElement, string>

export default {
  mounted: (el, binding) => {
    el.style.backgroundColor = binding.value
  }
} satisfies HighlightDirective
```

**Global directive — augmentasi interface GlobalDirectives:**

```ts
import type { Directive } from 'vue'

export type HighlightDirective = Directive<HTMLElement, string>

declare module 'vue' {
  export interface GlobalDirectives {
    // prefix dengan v (v-highlight)
    vHighlight: HighlightDirective
  }
}
```

```ts
// main.ts
import highlight from './directives/highlight'
app.directive('highlight', highlight) // sekarang ter-type
```

```vue
<template>
  <!-- dapat type hints & checking -->
  <p v-highlight="'blue'">This sentence is important!</p>
</template>
```

## Catatan Keamanan: `v-html` (XSS)

`v-html` merender raw HTML ke DOM — bisa menyebabkan **XSS (Cross-Site Scripting)** jika digunakan dengan user-generated content:

```vue
<!-- ❌ BERBAHAYA dengan user input -->
<div v-html="userContent"></div>

<!-- ✅ Safe: gunakan text interpolation -->
<div>{{ userContent }}</div>

<!-- ✅ Safe: sanitasi dulu -->
<div v-html="sanitize(userContent)"></div>
```

**Aturan:**

- Jangan pernah render raw HTML dari user input tanpa sanitasi
- Gunakan library seperti DOMPurify untuk sanitasi
- Prefer text interpolation `{{ }}` untuk output teks
- `v-html` hanya untuk trusted content (admin CMS, dll)

(Rincian keamanan Vue: [template-syntax](/concepts/learning/template-syntax) bagian Raw HTML & [template-directives](/concepts/learning/template-directives) bagian `v-html`.)

## Pitfall / Kesalahan Umum

### 1. Lupa cleanup → memory leak

```js
// ❌ Salah: listener di window tidak pernah dilepas
app.directive('track', {
  mounted(el, binding) {
    window.addEventListener('scroll', binding.value)
  }
})

// ✅ Fix: simpan reference & lepas di unmounted
app.directive('track', {
  mounted(el, binding) {
    const handler = () => binding.value(window.scrollY)
    window.addEventListener('scroll', handler)
    el._handler = handler
  },
  unmounted(el) {
    window.removeEventListener('scroll', el._handler)
    delete el._handler
  }
})
```

### 2. Memanipulasi DOM terlalu awal (`created` / `beforeMount`)

```js
// ❌ Salah: element belum ada di DOM
created(el) { el.focus() }

// ✅ Fix: mounted (element sudah terpasang)
mounted(el) { el.focus() }
```

`created` hanya aman untuk menyiapkan atribut element, bukan interaksi layout.

### 3. Memodifikasi `binding` / `vnode`

```js
// ❌ Salah: arguments dianggap read-only
updated(el, binding) {
  binding.value = 'baru' // tidak direkomendasikan, tidak lintas hooks
}

// ✅ Fix: simpan state di element
updated(el, binding) {
  el.dataset.lastValue = binding.value
}
```

### 4. Directive pada component multi-root

```vue
<!-- ❌ Salah: fragment → directive diabaikan + warning -->
<MyComponent v-demo="test" />

<!-- ✅ Fix: bungkus dengan root element tunggal, atau pindahkan
      logikanya ke composable/component -->
<div v-demo="test">
  <MyComponent />
</div>
```

### 5. Directive custom tidak jalan saat SSR

```js
// ❌ Salah: mengharapkan mounted() jalan di server — DOM tidak ada
//    → atribut server ≠ atribut client → hydration mismatch

// ✅ Fix: sediakan getSSRProps agar server HTML ikut punya atributnya,
//    atau daftarkan plugin .client.ts + stub .server.ts di Nuxt
getSSRProps(binding) {
  return { id: binding.value }
}
```

### 6. Directive dipakai padahal cukup built-in / composable

```vue
<!-- ❌ Salah: ini hanya men-toggle class → :class lebih efisien & SSR-friendly -->
<div v-toggle-class="{ active: isActive }">…</div>

<!-- ✅ Fix -->
<div :class="{ active: isActive }">…</div>
```

Dokumen Vue: pakai directive hanya bila memang butuh direct DOM manipulation.

### 7. Mengharapkan efek reaktif tanpa re-render component

```js
// ❌ Salah: binding.value berubah TANPA component re-render
//    → hook updated tidak dipanggil → directive tidak tahu
app.directive('color', (el, binding) => {
  el.style.color = binding.value
})

// ✅ Fix: pastikan value berasal dari reactive state template
//    (v-color="color" dengan color = ref) sehingga parent update
//    dan updated/parent re-render ikut terjadi; atau watch dari dalam
//    directive terhadap sumber data eksternal.
```

`updated` hanya dipanggil ketika **parent component update** — perubahan data dari luar scope template tidak otomatis meng-trigger-nya.

### 8. Nama directive salah di in-DOM template

```html
<!-- ❌ in-DOM: browser menurunkan huruf besar → vMyDir tidak dikenali -->
<div vMyDir></div>

<!-- ✅ Fix: tulis huruf kecil di in-DOM template -->
<div v-my-dir></div>
```

## Perbandingan: Directive vs Component vs Composable

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Custom directive
    </th>
    
    <th>
      Component
    </th>
    
    <th>
      Composable
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Reuse untuk
    </td>
    
    <td>
      Low-level DOM pada plain element
    </td>
    
    <td>
      UI (template + state)
    </td>
    
    <td>
      Stateful logic
    </td>
  </tr>
  
  <tr>
    <td>
      Sentuh DOM
    </td>
    
    <td>
      Ya, langsung (<code>
        el
      </code>
      
      )
    </td>
    
    <td>
      Tidak langsung (deklaratif)
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Registrasi
    </td>
    
    <td>
      <code>
        app.directive
      </code>
      
       / <code>
        directives
      </code>
      
       / <code>
        vName
      </code>
      
       di <code>
        <script setup>
      </code>
    </td>
    
    <td>
      <code>
        import
      </code>
      
       / auto-import
    </td>
    
    <td>
      <code>
        import
      </code>
      
       / auto-import
    </td>
  </tr>
  
  <tr>
    <td>
      Siklus hidup
    </td>
    
    <td>
      Hooks directive sendiri
    </td>
    
    <td>
      <a href="/concepts/learning/lifecycle-hooks">
        lifecycle-hooks
      </a>
    </td>
    
    <td>
      Ikut component yang memanggil
    </td>
  </tr>
  
  <tr>
    <td>
      Props
    </td>
    
    <td>
      Lewat expression + <code>
        binding
      </code>
      
       (value/arg/modifiers)
    </td>
    
    <td>
      <code>
        defineProps
      </code>
    </td>
    
    <td>
      Argumen fungsi biasa
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktivitas
    </td>
    
    <td>
      Terbatas: jalan saat parent re-render
    </td>
    
    <td>
      Penuh (ref/computed di template)
    </td>
    
    <td>
      Penuh
    </td>
  </tr>
  
  <tr>
    <td>
      SSR
    </td>
    
    <td>
      <strong>
        Tidak jalan
      </strong>
      
       (kecuali <code>
        getSSRProps
      </code>
      
      )
    </td>
    
    <td>
      Di-render penuh di server
    </td>
    
    <td>
      Jalan (komponen context)
    </td>
  </tr>
  
  <tr>
    <td>
      Overhead
    </td>
    
    <td>
      Ringan, tanpa component tree
    </td>
    
    <td>
      Node component tambahan
    </td>
    
    <td>
      Nol node
    </td>
  </tr>
  
  <tr>
    <td>
      Type safety
    </td>
    
    <td>
      <code>
        Directive<EL, Value>
      </code>
      
       + <code>
        GlobalDirectives
      </code>
    </td>
    
    <td>
      Props/emits ter-type
    </td>
    
    <td>
      Ter-type penuh
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      focus, drag, click-outside, observer
    </td>
    
    <td>
      elemen UI reusable
    </td>
    
    <td>
      fetch, watch, state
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
      Syntax / API
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Global
    </td>
    
    <td>
      <code>
        app.directive('name', { ... })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Local (Options)
    </td>
    
    <td>
      <code>
        directives: { name: { ... } }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Local (<code>
        <script setup>
      </code>
      
      )
    </td>
    
    <td>
      <code>
        const vName = { ... }
      </code>
      
       → <code>
        v-name
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Function shorthand
    </td>
    
    <td>
      <code>
        app.directive('name', (el, binding) => {})
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Hooks
    </td>
    
    <td>
      <code>
        created
      </code>
      
       <code>
        beforeMount
      </code>
      
       <code>
        mounted
      </code>
      
       <code>
        beforeUpdate
      </code>
      
       <code>
        updated
      </code>
      
       <code>
        beforeUnmount
      </code>
      
       <code>
        unmounted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Hook args
    </td>
    
    <td>
      <code>
        (el, binding, vnode)
      </code>
      
       / + <code>
        prevVnode
      </code>
      
       saat update
    </td>
  </tr>
  
  <tr>
    <td>
      Nilai expression
    </td>
    
    <td>
      <code>
        binding.value
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nilai lama
    </td>
    
    <td>
      <code>
        binding.oldValue
      </code>
      
       (hanya update hooks)
    </td>
  </tr>
  
  <tr>
    <td>
      Argument
    </td>
    
    <td>
      <code>
        binding.arg
      </code>
      
       ← <code>
        v-name:arg
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Modifiers
    </td>
    
    <td>
      <code>
        binding.modifiers
      </code>
      
       ← <code>
        v-name.foo.bar
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Instance component
    </td>
    
    <td>
      <code>
        binding.instance
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Definisi directive
    </td>
    
    <td>
      <code>
        binding.dir
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dynamic argument
    </td>
    
    <td>
      <code>
        v-name:[expr]="value"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Multi-value
    </td>
    
    <td>
      <code>
        v-name="{ a: 1, b: 2 }"
      </code>
      
       (object literal)
    </td>
  </tr>
  
  <tr>
    <td>
      SSR props
    </td>
    
    <td>
      <code>
        getSSRProps(binding)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt registrasi
    </td>
    
    <td>
      <code>
        defineNuxtPlugin((nuxtApp) => nuxtApp.vueApp.directive(...))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      <code>
        Directive<HTMLElement, string>
      </code>
      
      , augmentasi <code>
        GlobalDirectives
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Cleanup
    </td>
    
    <td>
      <code>
        unmounted(el)
      </code>
      
       → remove listener/timer/observer
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Pakai directive hanya untuk direct DOM manipulation** — state/logic reusable lebih cocok ke composable; UI ke component; bandingkan dengan built-in directive dulu.
2. **Selalu cleanup di unmounted** — listener window/document, timer, observer, dan library instance harus dilepas untuk mencegah memory leak.
3. **DOM manipulation di mounted, bukan created** — element baru tersedia setelah mount.
4. **Jangan modifikasi binding/vnode** — berbagi data antar hooks lewat `el.dataset` atau `WeakMap`.
5. **Pisahkan "pasang listener" (mounted) dari "apply value" (updated)** — hindari listener ganda.
6. **Hindari directive pada component** — terutama multi-root; bungkus element atau pindahkan ke composable.
7. **Pikirkan SSR** — sediakan `getSSRProps` bila atributnya harus ada di HTML server; di Nuxt daftarkan di plugin dua sisi (`.client` + stub `.server`).
8. **Type dengan Directive<EL, Value> dan satisfies**, serta augmentasi `GlobalDirectives` untuk directive global.
9. **Function shorthand bila hanya mounted + updated** — definisi lebih ringkas.
10. **Akses binding.arg / binding.modifiers** untuk API template yang kaya tanpa menambah banyak directive.

## Key Takeaways

- Custom directives = reusable DOM behaviors dengan lifecycle hooks
- Selalu cleanup di `unmounted` untuk prevent memory leaks
- `v-html` = XSS risk — hindari untuk user-generated content
- Gunakan `binding` object untuk akses directive value, arg, dan modifiers

## Sumber

- [Custom Directives — Vue.js Guide](https://vuejs.org/guide/reusability/custom-directives) — registrasi, when-to-use, hooks, shorthand, object literals, usage on components (diakses 2026-10-09)
- [Server-Side Rendering — Vue.js Guide](https://vuejs.org/guide/scaling-up/ssr) — directive diabaikan saat SSR, hook `getSSRProps`, `data-allow-mismatch` (diakses 2026-10-09)
- [TypeScript with Composition API — Vue.js Guide](https://vuejs.org/guide/typescript/composition-api) — typing global custom directives (`GlobalDirectives`) (diakses 2026-10-09)
- [Built-in Directives — Vue.js API](https://vuejs.org/api/built-in-directives) — konvensi hooks & binding directive (diakses 2026-10-09)
- [Security — Vue.js Guide](https://vuejs.org/guide/best-practices/security) — bahaya `v-html` dan injection lain (diakses 2026-10-09)
- [plugins — Nuxt Docs 4.x](https://nuxt.com/docs/4.x/directory-structure/app/plugins) — registrasi directive via plugin, `getSSRProps`, `.client`/`.server` (diakses 2026-10-09)
- `../../raw/Vue Directives.md` — sumber ingested lokal

## Related

- [template-directives](/concepts/learning/template-directives) — built-in directives (#21–#40)
- [template-syntax](/concepts/learning/template-syntax) — anatomi directive: argument, dynamic argument, modifiers
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — perbandingan siklus component vs hook directive
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — perilaku serupa: jatuh ke root node component
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — alternatif reuse lewat composable
- [event-handling](/concepts/learning/event-handling) — `v-on` sebagai directive bawaan
- [single-file-components](/concepts/learning/single-file-components) — tempat `<script setup>` mendefinisikan `vName`
- [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) — dasar penulisan template
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #40 dari 82 topik
