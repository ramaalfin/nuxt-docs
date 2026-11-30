# Fallthrough Attributes (Attribute Inheritance)

> 

## Fallthrough Attributes (Attribute Inheritance)

> **Urutan baca**: #13 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 2. Components.
> Sebelumnya: #12 → [single-file-components](/concepts/learning/single-file-components) · Berikutnya: #14 component-registration → [component-registration](/concepts/learning/component-registration) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa class yang saya tulis di komponen tidak muncul?**
Pertanyaan klasik pemula. Saat menulis `<ChatBubble class="biru">`, Vue
mewariskan attribute itu ke elemen akar komponen secara otomatis — ini
menyenangkan untuk kasus sederhana. Tapi kalau komponen punya banyak elemen
akar, Vue bingung menaruhnya di mana, dan teman-teman harus mengarahkannya
sendiri lewat `v-bind="$attrs"`. Halaman ini memperjelas aturan waris-mewaris
ini agar tidak lagi menebak-nebak.

Fallthrough attributes adalah attributes atau `v-on` listeners yang di-pass ke komponen tapi **tidak dideclare** sebagai props atau emits. Vue otomatis meneruskannya ke root element.

Contoh paling umum: `class`, `style`, `id`, `data-*`, `aria-*`, dan listener native seperti `@click` yang tidak dideclare di `emits`.

## Cara Kerja

```text
Parent                          Child
──────────                      ──────────
<Child class="large" />
                    ↓
        class TIDAK dideclare sebagai props
                    ↓
        Otomatis di-apply ke root element
                    ↓
        <button class="large">Click Me</button>
```

Aturan dasar (berlaku di client maupun SSR):

1. Root **satu elemen** → auto fallthrough.
2. Root **multi elemen (fragment)** → tidak ada auto fallthrough; `v-bind="$attrs"` wajib di salah satu root, kalau tidak muncul warning runtime.
3. `class` dan `style` **digabung** (merge), bukan ditimpa.
4. Listener (`on*`) **digabung** — handler parent dan handler child sama-sama dipanggil.
5. Atribut lain yang bentrok dengan binding di template child → **nilai fallthrough (dari parent) yang menang** (diverifikasi langsung dengan Vue 3.5).
6. `key` dan `ref` adalah atribut khusus dan **tidak pernah** masuk `$attrs` maupun jatuh ke root (diverifikasi).

## Single Root — Auto Inheritance

```vue
<!-- Parent -->
<template>
  <MyButton class="large" @click="onClick" />
</template>

<!-- Child template -->
<template>
  <button>Click Me</button>
</template>

<!-- Hasil render -->
<button class="large">Click Me</button>
```

```vue
<script setup>
// Child yang menerima attrs tanpa mendeklarasikannya:
// $attrs = { class: 'large', onClick: [Function] }
console.log(useAttrs())
</script>
```

## Class & Style Merging

Jika child sudah punya `class` atau `style`, akan **digabung** dengan yang diinherit:

```vue
<!-- Child template -->
<template>
  <button class="btn">Click Me</button>
</template>

<!-- Parent -->
<MyButton class="large" />

<!-- Hasil render -->
<button class="btn large">Click Me</button>
```

Detail aturan merge:

```vue
<!-- Child -->
<template>
  <div class="c1" style="color: blue">d</div>
</template>

<!-- Parent -->
<Child class="c2" :style="{ fontSize: '2px' }" />

<!-- Hasil: <div class="c1 c2" style="color:blue;font-size:2px;">d</div>
     class → digabung (string, array, object semuanya didukung)
     style → digabung property per property, lalu di-apply sebagai style attribute -->
```

- Bentuk `class` yang didukung saat merge: string, array, object (`$attrs.class` selalu berbentuk string hasil normalisasi).
- `style` parent yang berupa array/object di-normalisasi dulu, lalu digabung dengan style child (key yang sama → nilai parent menang).
- Untuk atribut **selain** `class`/`style`, tidak ada mekanisme merge: lihat bagian collision di bawah.

### Collision pada atribut non-class/style

```vue
<!-- Child -->
<template>
  <button id="child-id" title="child-title">x</button>
</template>

<!-- Parent -->
<Child id="parent-id" title="parent-title" data-y="p" />

<!-- Hasil (diverifikasi): <button id="parent-id" title="parent-title" data-y="p">x</button> -->
```

Nilai dari parent meng-override atribut yang sama di root child, sementara atribut yang tidak dimiliki child ditambahkan. Karena itu `id`/`aria-label` yang dilewatkan ke wrapper sering "mengalahkan" nilai bawaan child — perhatikan saat memakai `aria-*`.

## v-on Listener Inheritance

Event listeners juga di-apply ke root element:

```vue
<!-- Parent -->
<MyButton @click="onClick" />

<!-- Jika child punya click listener sendiri, KEDUANYA trigger -->
```

```vue
<!-- Child -->
<template>
  <!-- klik → emit ke parent (onClick) DAN handler local; dua-duanya jalan -->
  <button @click="localHandler">Click Me</button>
</template>
```

- Listener di-apply ke root **native** (`<button>`), sehingga `event.target` adalah elemen itu.
- Bila root berupa komponen lain, listener ikut di-forward (lihat Nested Component Forwarding).
- Bila child mendeklarasikan event tersebut di `emits`, listener **tidak** ada di `$attrs` — dia dikonsumsi oleh child (lihat bagian `emits` di bawah).

## v-on Fallthrough ke Komponen: Dua Jalur

Karena listeners masuk `$attrs`, ada dua jalur berbeda yang sering tertukar:

```vue
<script setup>
// Child (MyButton): TIDAK mendeklarasikan emit
</script>

<template>
  <!-- root native: @click dari parent jatuh ke sini sebagai listener DOM -->
  <button @click="count++">click</button>
</template>
```

```vue
<script setup>
// Child (MyButton): mendeklarasikan emit 'save'
defineEmits(['save'])
</script>

<template>
  <!-- @save DIPAKAI child (dikonsumsi, tidak di $attrs),
       sementara @click TIDAK dideclare → tetap jatuh ke root -->
  <button @click="onClick" @keyup.enter="$emit('save')">go</button>
</template>
```

Untuk komponen **turunan** (bukan native), listener ikut di-forward:

```vue
<!-- MyButton -->
<template>
  <BaseButton /> <!-- attrs MyButton diteruskan ke BaseButton -->
</template>
```

```vue
<!-- Parent -->
<MyButton class="large" @click="onClick" />

<!-- Hasil: BaseButton menerima class="large" + listener click -->
```

### Catatan Forwarding

1. Attributes yang sudah dideclare sebagai props/events di `MyButton` **TIDAK** di-forward (sudah "consumed").
2. Forwarded attributes bisa diterima sebagai props oleh `BaseButton` jika dideclare (lihat [props](/concepts/learning/props)).
3. Bila `BaseButton` sendiri merender `<BaseButton2>` sebagai root, forwarding berlanjut otomatis sampai menemui elemen native / komponen yang mengkonsumsinya.

## Disabling Attribute Inheritance

### Menggunakan `defineOptions`

```vue
<script setup>
defineOptions({
  inheritAttrs: false
})
</script>
```

`defineOptions` (Vue 3.3+) adalah macro compile-time; alternatif non-setup:

```vue
<script>
export default {
  inheritAttrs: false
}
</script>
```

### Akses Manual via `$attrs`

```vue
<script setup>
defineOptions({ inheritAttrs: false })
</script>

<template>
  <div class="btn-wrapper">
    <!-- v-bind="$attrs" bind semua fallthrough attributes -->
    <button class="btn" v-bind="$attrs">Click Me</button>
  </div>
</template>
```

### Contoh: Wrapper Pattern

```vue
<script setup>
defineOptions({ inheritAttrs: false })
</script>

<template>
  <div class="wrapper">
    <button class="btn" v-bind="$attrs">
      <slot />
    </button>
  </div>
</template>
```

```vue
<!-- Parent -->
<Wrapper class="large" @click="handleClick" />
<!-- class & click di-apply ke <button>, bukan <div> -->
```

Tanpa `inheritAttrs: false`, `class="large"` akan menempel ke `<div class="wrapper">` — wrapper layout ikut berubah ukuran/warna.

## Multi-Root Nodes

Komponen dengan **multi-root nodes** TIDAK punya auto fallthrough:

```vue
<!-- Warning! Vue tidak tahu apply ke mana -->
<template>
  <header>...</header>
  <main>...</main>
  <footer>...</footer>
</template>
```

Warning runtime (dev) yang muncul bila `$attrs` tidak di-bind:

```text
[Vue warn]: Extraneous non-props attributes were passed to component but
could not be automatically inherited because component renders fragment
or text root nodes.
```

### Solusi: Bind `$attrs` Eksplisit

```vue
<template>
  <header>...</header>
  <main v-bind="$attrs">...</main>
  <footer>...</footer>
</template>
```

- Warning hilang begitu `$attrs` di-bind di **salah satu** root.
- Bind di **lebih dari satu** root berarti atribut yang sama diduplikasi ke beberapa elemen — biasanya tidak diinginkan untuk `id`, tapi bisa disengaja untuk `class`.
- `key`/`ref` tetap tidak ikut (lihat Built-in Special Attributes).

## Akses `$attrs`

### Di Template

```vue
<template>
  <span>{{ $attrs }}</span>
</template>
```

### Di `<script setup>` dengan `useAttrs()`

```vue
<script setup>
import { useAttrs } from 'vue'

const attrs = useAttrs()
console.log(attrs.class)
console.log(attrs['foo-bar']) // casing asli dipertahankan
console.log(attrs.onClick)    // v-on listeners
</script>
```

### Options API

```js
export default {
  setup(props, ctx) {
    console.log(ctx.attrs)
  },
  created() {
    console.log(this.$attrs)
  }
}
```

## `emits` Option Mengecualikan Listener dari `$attrs`

`$attrs` berisi semua yang **tidak dideclare** lewat `props` **maupun** `emits`:

```vue
<script setup>
const attrs = useAttrs()
// Parent: <Child a="1" b="2" @save="f" @click="g" />
// defineProps(['a']) + defineEmits(['save'])
// Object.keys(attrs) === ['b', 'onClick']  (diverifikasi)
</script>
```

Konsekuensi:

- `@save` (dideclare di `emits`) hilang dari `$attrs` → parent tetap bisa memanggilnya lewat `defineEmits`, dan listener tidak ikut jatuh ke root element.
- `@click` (tidak dideclare) tetap ada sebagai `attrs.onClick` → jatuh ke root element atau ikut di-forward.
- Artinya: **mendeklarasikan emits bukan hanya untuk validasi, tapi juga menghapus listener dari fallthrough** — kunci untuk mencegah `@click` parent "bocor" ke elemen native child (lihat [component-events](/concepts/learning/component-events)).

## `useAttrs()` vs `$attrs` — Catatan Reaktivitas

`attrs` object **TIDAK reactive** untuk alasan performance. Isinya selalu mencerminkan attrs terbaru saat dibaca, tapi perubahan tidak memicu efek yang meng-observenya:

```vue
<script setup>
import { useAttrs, watch, onUpdated } from 'vue'

const attrs = useAttrs()

// Salah: Tidak bisa: watch tidak akan pernah fire
// watch(attrs, () => { ... })
// watch(() => attrs.class, () => { ... }) // tetap tidak ada perubahan yang di-track

// Fix: A: onUpdated — side effect tiap komponen re-render
onUpdated(() => {
  console.log(attrs.class)
})

// Fix: B (recommended): naikkan jadi prop bila memang perlu reactivity
const props = defineProps({ variant: { type: String, default: 'default' } })
// watch(() => props.variant, ...) — reactive
</script>
```

```js
// Options API: sama saja
export default {
  setup(props, { attrs }) {
    // attrs selalu "terbaru" saat dibaca, tapi bukan proxy reactive
  }
}
```

Catatan tambahan:

- `$attrs` di template dan `useAttrs()` merujuk objek yang sama — jangan mengharapkan reaktivitas di keduanya.
- `class` dan `style` di `$attrs` selalu berbentuk **string** hasil normalisasi (bukan array/object).
- Objek attrs tidak memiliki `key`/`ref` (atribut khusus) dan tidak memiliki event yang dideclare di `emits`.

## TypeScript: Mengetik `$attrs`

Tipe bawaan `$attrs` adalah `Record<string, any>` (loose) — Vue tidak bisa menebak atribut apa yang akan datang dari parent:

```vue
<script setup lang="ts">
import { useAttrs } from 'vue'

// A: type assertion untuk bentuk yang diketahui
interface WrapperAttrs {
  class?: string
  style?: string
  onClick?: (e: MouseEvent) => void
}

const attrs = useAttrs() as WrapperAttrs
const cls = attrs.class ?? ''
</script>

<template>
  <button :class="cls" v-bind="$attrs">Go</button>
</template>
```

```vue
<script setup lang="ts">
// B: helper untuk membaca atribut tertentu tanpa melepas type safety
const attrs = useAttrs()
function readAttr(name: string): unknown {
  return attrs[name]
}
</script>
```

Saran:

- Bila atribut tersebut penting dan stabil, **jadikan prop** (`defineProps<{ variant?: string }>`) — dapat type, default, dan reaktivitas sekaligus.
- Event listener di `$attrs` bertipe `((...args: any[]) => void) | undefined` — untuk handler native gunakan `attrs.onClick?: (e: MouseEvent) => void` lewat assertion seperti di atas.
- Template refs & dynamic component punya tipe sendiri (`useTemplateRef`, `InstanceType<typeof Comp>`) — bukan lewat `$attrs`.
- Type-check di Nuxt: `npx nuxt typecheck` (butuh `vue-tsc` + `typescript`), default strict saat `typescript.typeCheck: true`.

## Perbandingan: `$attrs` vs Props vs Slots vs Emits

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        $attrs
      </code>
    </th>
    
    <th>
      Props
    </th>
    
    <th>
      Slots
    </th>
    
    <th>
      Emits
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Yang di-pass
    </td>
    
    <td>
      Atribut & listener tak ter-declare
    </td>
    
    <td>
      Nilai/data
    </td>
    
    <td>
      Fragment template (vnode)
    </td>
    
    <td>
      Event + payload
    </td>
  </tr>
  
  <tr>
    <td>
      Deklarasi
    </td>
    
    <td>
      Tidak — sisa otomatis
    </td>
    
    <td>
      <code>
        defineProps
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
      <code>
        defineEmits
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Arah
    </td>
    
    <td>
      Parent → child
    </td>
    
    <td>
      Parent → child
    </td>
    
    <td>
      Parent → child (content)
    </td>
    
    <td>
      Child → parent
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktivitas
    </td>
    
    <td>
      Tidak (by design)
    </td>
    
    <td>
      Ya (proxy)
    </td>
    
    <td>
      Lazy (fungsi saat render)
    </td>
    
    <td>
      One-shot saat emit
    </td>
  </tr>
  
  <tr>
    <td>
      Casing
    </td>
    
    <td>
      Dipertahankan (<code>
        foo-bar
      </code>
      
      )
    </td>
    
    <td>
      Camelized otomatis
    </td>
    
    <td>
      —
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Ter-apply ke
    </td>
    
    <td>
      Root element (auto)
    </td>
    
    <td>
      Script/template child
    </td>
    
    <td>
      Posisi outlet
    </td>
    
    <td>
      Handler parent
    </td>
  </tr>
  
  <tr>
    <td>
      Type di TS
    </td>
    
    <td>
      <code>
        Record<string, any>
      </code>
      
       (assert manual)
    </td>
    
    <td>
      <code>
        defineProps<T>
      </code>
    </td>
    
    <td>
      <code>
        defineSlots<T>
      </code>
    </td>
    
    <td>
      <code>
        defineEmits<T>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Termasuk <code>
        class
      </code>
      
      /<code>
        style
      </code>
    </td>
    
    <td>
      Ya (merged)
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Termasuk listener
    </td>
    
    <td>
      Ya (kecuali yang dideclare di <code>
        emits
      </code>
      
      )
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Itu memang fungsinya
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Styling wrapper, <code>
        id
      </code>
      
      , <code>
        aria-*
      </code>
      
      , <code>
        data-*
      </code>
    </td>
    
    <td>
      Parameter/data
    </td>
    
    <td>
      UI bervariasi
    </td>
    
    <td>
      Notifikasi perubahan
    </td>
  </tr>
</tbody>
</table>

Aturan pemilihan singkat: data turun → [props](/concepts/learning/props); notifikasi naik → [component-events](/concepts/learning/component-events); template bervariasi → [slots](/concepts/learning/slots); `class`/`style`/`id`/listener tak dideclare → [fallthrough-attributes](/concepts/learning/fallthrough-attributes); data lintas level → [provide-inject](/concepts/learning/provide-inject).

## Catatan Nuxt: Attrs di Komponen & SSR

### Attrs di komponen Nuxt

- Auto-import tidak mengubah perilaku `$attrs` — komponen `app/components/` adalah SFC biasa, jadi semua aturan fallthrough tetap berlaku.
- Wrapper/layout Nuxt sering meneruskan props tambahan sebagai attrs. Contoh: props tambahan pada `<NuxtLayout name="custom" title="...">` diterima layout lewat `$attrs.title` / `useAttrs().title` bila tidak dideclare sebagai prop layout.
- Dynamic component (`<component :is>`) juga meng-apply fallthrough ke root hasil `:is` — bila `is` adalah elemen HTML, attrs jatuh ke elemen itu.
- Untuk komponen yang harus menerima attrs di elemen tertentu (bukan root), pola `inheritAttrs: false` + `v-bind="$attrs"` tetap sama di Nuxt.

```vue
<!-- app/components/BaseCard.vue -->
<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>

<template>
  <article class="card">
    <div class="card-body" v-bind="$attrs">
      <slot />
    </div>
  </article>
</template>
```

### SSR & Hydration

- Atribut yang di-apply ke root ikut dirender ke HTML di server; selama client merender nilai yang sama, tidak ada hydration mismatch.
- **$attrs non-reactive tidak masalah untuk SSR** — attrs hanya dibaca saat render, dan render server berjalan sekali per request.
- Sumber mismatch klasik: `class`/`style` yang dihasilkan dari data yang berbeda antara server dan client (random, timezone, `window` di dalam setup). Solusi: render bagian itu di client saja (`<ClientOnly>`, `v-if` + `onMounted`), atau pakai `data-allow-mismatch` (Vue 3.5+) untuk kasus yang memang tidak bisa disamakan.
- `useAttrs()` aman dipanggil di `<script setup>` saat SSR (bagian dari context setup). Yang tidak aman: mengakses `window`/`document` saat membaca attrs.
- Pada komponen multi-root, ikat `$attrs` eksplisit agar HTML server dan client identik (atribut yang tidak ter-apply di server tapi di-apply di client memicu mismatch warning).
- Nuxt `<ClientOnly>`/`<DevOnly>` adalah alternatif bila bagian dengan attrs dinamis hanya boleh muncul di client.

## Pitfall / Kesalahan Umum

### 1. Multi-root tanpa `v-bind="$attrs"`

```vue
<!-- Warning: Extraneous non-props attributes were passed to component but
     could not be automatically inherited because component renders
     fragment or text root nodes. -->
<template>
  <header>...</header>
  <main>...</main>
</template>
```

```vue
<!-- Fix: pilih satu root sebagai penerima -->
<template>
  <header>...</header>
  <main v-bind="$attrs">...</main>
</template>
```

### 2. Mengharapkan `useAttrs()` reaktif

```vue
<script setup>
import { useAttrs, watch } from 'vue'

const attrs = useAttrs()

// Salah: Tidak pernah fire — attrs bukan reactive source
watch(attrs, () => console.log('changed'))
</script>
```

```vue
<script setup>
import { useAttrs, onUpdated, ref } from 'vue'

const attrs = useAttrs()

// Fix: A: side effect saat re-render
onUpdated(() => console.log(attrs.class))

// Fix: B: naikkan jadi prop bila butuh reactivity
const props = defineProps({ label: String })
watch(() => props.label, () => console.log('changed'))
</script>
```

### 3. Casing salah saat membaca `$attrs`

```vue
<script setup>
import { useAttrs } from 'vue'
const attrs = useAttrs()

// Salah: undefined — casing asli DIPERTAHANKAN (beda dengan props)
console.log(attrs.fooBar)
</script>
```

```vue
<script setup>
import { useAttrs } from 'vue'
const attrs = useAttrs()

// Fix: selalu kunci dengan kebab-case seperti aslinya
console.log(attrs['foo-bar'])
console.log(attrs.onClick) // listener: camelCase
</script>
```

Props di-SFC di-camelized otomatis; `$attrs` tidak — keduanya memang sengaja berbeda.

### 4. Lupa `inheritAttrs: false` saat memakai wrapper element

```vue
<script setup>
// Salah: class="large" menempel ke <div class="wrapper"> — layout ikut melebar
// (inheritAttrs default true)
</script>

<template>
  <div class="wrapper">
    <button class="btn"><slot /></button>
  </div>
</template>
```

```vue
<script setup>
defineOptions({ inheritAttrs: false })
</script>

<template>
  <div class="wrapper">
    <button class="btn" v-bind="$attrs"><slot /></button>
  </div>
</template>
```

### 5. Listener ganda yang tidak disengaja

```vue
<!-- Parent -->
<MyButton @click="handleParent" />

<!-- Child: root native juga punya @click sendiri -->
<template>
  <!-- KEDUANYA dipanggil: handler parent (fallthrough) + handleLocal -->
  <button @click="handleLocal">x</button>
</template>
```

```vue
<!-- Fix A: jangan pasang @click native bila child sudah menanganinya -->

<!-- Fix B: deklarasikan sebagai emit bila itu memang event komponen -->
<script setup>
const emit = defineEmits(['click']) // listener masuk sini, TIDAK ke $attrs
</script>

<template>
  <button @click="emit('click', $event)">x</button>
</template>
```

### 6. Mengira `$attrs` memuat event yang dideclare di `emits`

```vue
<script setup>
import { useAttrs } from 'vue'
const attrs = useAttrs()

defineEmits(['save'])

// Salah: undefined — @save sudah "dikonsumsi" oleh emits, tidak ada di $attrs
console.log(attrs.onSave)
</script>
```

```vue
<!-- Fix: akses lewat emit, bukan attrs -->
<script setup>
const emit = defineEmits(['save'])
// parent: <Child @save="f" /> → emit('save', payload)
</script>
```

### 7. Menyebarkan `$attrs` ke tempat yang salah / dobel

```vue
<template>
  <!-- Salah: dua-duanya menerima attrs → id/class duplikat di dua elemen -->
  <header v-bind="$attrs">H</header>
  <main v-bind="$attrs">M</main>
</template>
```

```vue
<template>
  <!-- Fix: satu penerima yang jelas -->
  <header>H</header>
  <main v-bind="$attrs">M</main>
</template>
```

### 8. Mengharapkan `key`/`ref` ikut jatuh ke root

```vue
<template>
  <!-- Salah: $attrs tidak berisi key dan ref — keduanya atribut khusus -->
  <div>{{ Object.keys($attrs) }}</div>
</template>
```

```vue
<template>
  <!-- Parent: <Child key="k" ref="r" id="i" />
       Hasil: $attrs = { id: 'i' } saja -->
  <div>{{ Object.keys($attrs) }}</div>
</template>
```

`key` dipakai algoritma diffing, `ref` mendaftarkan template ref — keduanya sengaja dikecualikan dari fallthrough.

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
      Disable auto inheritance
    </td>
    
    <td>
      <code>
        defineOptions({ inheritAttrs: false })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Disable (Options API)
    </td>
    
    <td>
      <code>
        export default { inheritAttrs: false }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Bind semua attrs
    </td>
    
    <td>
      <code>
        v-bind="$attrs"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses di template
    </td>
    
    <td>
      <code>
        {{ $attrs }}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses di script
    </td>
    
    <td>
      <code>
        useAttrs()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses di options API
    </td>
    
    <td>
      <code>
        this.$attrs
      </code>
      
       / <code>
        setup(props, { attrs })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Event listener di $attrs
    </td>
    
    <td>
      <code>
        $attrs.onClick
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Casing attribute
    </td>
    
    <td>
      <code>
        $attrs['foo-bar']
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        class
      </code>
      
       hasil merge
    </td>
    
    <td>
      <code>
        attrs.class
      </code>
      
       (string)
    </td>
  </tr>
  
  <tr>
    <td>
      Multi-root
    </td>
    
    <td>
      <code>
        <main v-bind="$attrs">
      </code>
      
       (wajib, hilangkan warning)
    </td>
  </tr>
  
  <tr>
    <td>
      Listener dikecualikan
    </td>
    
    <td>
      declare di <code>
        emits
      </code>
      
       → tidak masuk <code>
        $attrs
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktivitas attrs
    </td>
    
    <td>
      Tidak ada — pakai props / <code>
        onUpdated()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TS
    </td>
    
    <td>
      <code>
        useAttrs() as Record<string, unknown>
      </code>
      
       atau interface custom
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Gunakan $attrs untuk wrapper** — Saat butuh apply attrs ke inner element, bukan root
2. **Multi-root bind eksplisit** — Selalu `v-bind="$attrs"` di salah satu root
3. **Hindari reactive $attrs** — Gunakan props jika butuh reactivity
4. **Pahami forwarding** — Nested components forward attrs, kecuali yang sudah dideclare
5. **Perhatikan casing** — `$attrs` preserve original casing (kebalikan dari props)
6. **Deklarasikan emits untuk semua event komponen** — Mencegah listener parent bocor ke elemen native dan menjaga `$attrs` bersih
7. **inheritAttrs: false wajib setiap kali ada wrapper element** — Tanpa itu `class`/`style` parent menempel ke elemen layout
8. **Jangan bind $attrs ke lebih dari satu root** — Duplikasi atribut (terutama `id`) merusak HTML
9. **Jadikan atribut penting sebagai prop** — Dapat type, default, reactivity, dan dokumentasi — attrs hanya untuk `class`/`style`/`id`/`aria`/`data`/listener
10. **Di SSR, pastikan attrs identik antara server dan client** — Kalau tidak, gunakan `<ClientOnly>` atau `data-allow-mismatch`

## Sumber

- [https://vuejs.org/guide/components/attrs](https://vuejs.org/guide/components/attrs) — definisi fallthrough, auto inheritance, class/style merging, v-on listener inheritance, nested component inheritance, `inheritAttrs`, multi-root warning, `useAttrs()` & non-reactivity
- [https://vuejs.org/api/built-in-special-attributes](https://vuejs.org/api/built-in-special-attributes) — `key`, `ref`, `is` sebagai atribut khusus yang tidak ikut fallthrough
- [https://vuejs.org/api/built-in-special-elements](https://vuejs.org/api/built-in-special-elements) — `<component :is>` dan bagaimana attrs diterapkan ke hasil dynamic component
- [https://vuejs.org/api/sfc-script-setup](https://vuejs.org/api/sfc-script-setup) — `useAttrs()`, `defineOptions({ inheritAttrs: false })`, `defineEmits` (3.3+ untuk `defineOptions`)
- [https://vuejs.org/guide/typescript/composition-api](https://vuejs.org/guide/typescript/composition-api) — pola pengetikan komponen & atribut di Composition API
- [https://vuejs.org/guide/scaling-up/ssr](https://vuejs.org/guide/scaling-up/ssr) — hydration, hydration mismatch, perilaku render di server
- [https://nuxt.com/docs/4.x/api/components/nuxt-layout](https://nuxt.com/docs/4.x/api/components/nuxt-layout) — props tambahan `<NuxtLayout>` yang diterima layout sebagai attrs
- [https://nuxt.com/docs/4.x/guide/concepts/typescript](https://nuxt.com/docs/4.x/guide/concepts/typescript) — `nuxt typecheck`, `vue-tsc`, strict checks untuk type `$attrs`
