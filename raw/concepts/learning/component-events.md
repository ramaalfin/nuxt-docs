# Component Events

> 

## Component Events

> **Urutan baca**: #6, #7 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 2. Components (#6) & 10. Event Handling (#7).
> Sebelumnya: #5 binding-events → [event-handling](/concepts/learning/event-handling) · Berikutnya: #8 input-bindings → [template-syntax](/concepts/learning/template-syntax) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa child tidak boleh mengubah data parent langsung?**
Kalau 5 komponen bebas menimpa data satu sama lain, saat ada bug Anda harus
menelusuri siapa yang mengubah apa — repot, dan persis masalah "tiap orang gaya
sendiri" yang membuat framework diperlukan. Vue menerapkan disiplin **satu arah**:
data turun lewat [props](/concepts/learning/props), "kabar" naik lewat emit. Child hanya *memberi tahu*
("halo, tombol diklik, nih payload-nya"); keputusan tetap di tangan parent.
Komponen jadi bisa dipindah ke proyek lain tanpa membawa kekacauan.

Custom events adalah mekanisme komunikasi **child-to-parent** di Vue. Child component emit event, parent component listen dan merespons.

## Emitting Events

### Di Template

```vue
<!-- Child component -->
<template>
  <button @click="$emit('someEvent')">Click Me</button>
</template>
```

### Di Script (`<script setup>`)

```vue
<script setup>
const emit = defineEmits(['submit'])

function handleClick() {
  emit('submit')
}
</script>
```

### Options API

```js
export default {
  methods: {
    submit() {
      this.$emit('someEvent')
    }
  }
}
```

## Listening to Events

### Parent Listen

```vue
<template>
  <ChildComponent @some-event="handleEvent" />
</template>
```

### Event Arguments

```vue
<!-- Child emit dengan argument -->
<template>
  <button @click="$emit('increaseBy', 1)">
    Increase by 1
  </button>
</template>

<!-- Parent listen dengan arrow function -->
<template>
  <MyButton @increase-by="(n) => count += n" />
</template>

<!-- Parent listen dengan method -->
<template>
  <MyButton @increase-by="increaseCount" />
</template>
```

```js
// Method
function increaseCount(n) {
  count.value += n
}
```

> Semua extra arguments setelah event name akan di-forward ke listener.
> `$emit('foo', 1, 2, 3)` → listener menerima 3 arguments.

## Declaring Events

### `defineEmits()` (Recommended untuk `<script setup>`)

```vue
<script setup>
// Array syntax
defineEmits(['inFocus', 'submit'])

// Ambil emit function untuk dipakai di script
const emit = defineEmits(['inFocus', 'submit'])

function buttonClick() {
  emit('submit')
}
</script>
```

> `defineEmits()` **TIDAK** bisa dipakai di dalam function.
> Harus langsung di `<script setup>`.

### Options API

```js
export default {
  emits: ['inFocus', 'submit'],
  setup(props, { emit }) {
    emit('submit')
  }
}
```

### Object Syntax (Dengan Validation)

```vue
<script setup lang="ts">
const emit = defineEmits({
  submit(payload: { email: string, password: string }) {
    // return true/false untuk validasi
    return true
  }
})
</script>
```

### TypeScript Type Annotations

```vue
<script setup lang="ts">
const emit = defineEmits<{
  (e: 'change', id: number): void
  (e: 'update', value: string): void
}>()

// Usage
emit('change', 123)
emit('update', 'hello')
</script>
```

## Events Validation

```vue
<script setup>
const emit = defineEmits({
  // Tanpa validation
  click: null,

  // Dengan validation
  submit: ({ email, password }) => {
    if (email && password) {
      return true
    } else {
      console.warn('Invalid submit event payload!')
      return false
    }
  }
})

function submitForm(email, password) {
  emit('submit', { email, password })
}
</script>
```

## Event Modifiers

```vue
<!-- .once — listener hanya sekali -->
<ChildComponent @some-event.once="callback" />
```

Modifier `.once` bekerja untuk component event (bukan hanya DOM event). Modifier lain seperti `.stop`/`.prevent` hanya bermakna pada event native.

## TypeScript: `defineEmits<T>`

### Call Signature Style

```vue
<script setup lang="ts">
const emit = defineEmits<{
  (e: 'change', id: number): void
  (e: 'update', value: string): void
}>()

emit('change', 123)
emit('change', 'abc') // ❌ TS error: string tidak cocok untuk id: number
emit('unknown', 1)    // ❌ TS error: event tidak dikenal
</script>
```

### Named Tuple Syntax (Vue 3.3+)

```vue
<script setup lang="ts">
const emit = defineEmits<{
  change: [id: number]
  update: [value: string]
  'clear-all': [] // event tanpa payload
}>()

emit('change', 1)
emit('clear-all')
</script>
```

Kunci object = **nama event** (boleh kebab-case), nilai = **tuple parameter**. Ini sintaks paling ringkas dan tetap memberi autocomplete nama event + jumlah/argumen payload.

### Opsi Runtime Berbasis TypeScript (Validasi Payload)

```vue
<script setup lang="ts">
const emit = defineEmits({
  submit(payload: { email: string, password: string }) {
    return Boolean(payload.email && payload.password)
  }
})
</script>
```

### Runtime XOR Type — Tidak Boleh Dua-duanya

```vue
<script setup lang="ts">
// ❌ Compile error: cannot accept both type and non-type arguments
const emit = defineEmits<{ (e: 'change'): void }>(['change'])

// ✅ pilih salah satu
const emit = defineEmits(['change'])
</script>
```

Sama seperti `defineProps`: satu macro hanya menerima runtime declaration **atau** type declaration.

### Tanpa `<script setup>`

```ts
import { defineComponent } from 'vue'

export default defineComponent({
  emits: ['change'],
  setup(props, { emit }) {
    emit('change') // type check + auto-completion dari `emits` option
  }
})
```

### Typing Event Handler di Parent

```vue
<script setup lang="ts">
function handleChange(event: Event) {
  // tanpa annotasi → implicit any (error saat strict / noImplicitAny)
  const target = event.target as HTMLInputElement
  console.log(target.value)
}
</script>

<template>
  <input type="text" @change="handleChange" />
</template>
```

Untuk event component, payload sudah ter-type dari `defineEmits<T>` child — handler cukup meneruskan parameter:

```vue
<script setup lang="ts">
function onChange(id: number) {
  console.log(id) // id: number — di-infer dari emits child bila child mengekspos tipe
}
</script>

<template>
  <MyComponent @change="onChange" />
</template>
```

## Pitfall / Kesalahan Umum

### 1. Mendengarkan event dengan casing yang salah

```vue
<script setup>
// Child
defineEmits(['someEvent'])
</script>

<template>
  <!-- ✅ SFC: kebab-case listener untuk camelCase emit — case transformation otomatis -->
  <ChildComponent @some-event="onSomeEvent" />

  <!-- ✅ juga jalan di SFC, tapi tidak konsisten -->
  <ChildComponent @someEvent="onSomeEvent" />
</template>
```

```html
<!-- ❌ in-DOM template: browser menurunkan huruf besar attribute jadi huruf kecil,
     @someEvent berubah jadi @someevent dan tidak cocok -->
<child-component @someEvent="onSomeEvent"></child-component>

<!-- ✅ selalu kebab-case -->
<child-component @some-event="onSomeEvent"></child-component>
```

Vue menyediakan transformasi casing otomatis antara nama emit dan listener (sama seperti props), tetapi konvensinya kebab-case di template — terutama wajib di in-DOM template.

### 2. Mutate props child, bukan emit event

```vue
<script setup>
const props = defineProps(['count'])

// ❌ WARNING: props readonly + data flow rusak
function increment() {
  props.count++
}
</script>
```

```vue
<script setup>
const props = defineProps(['count'])
const emit = defineEmits(['update-count'])

// ✅ child meminta perubahan, parent yang memutasi state-nya
function increment() {
  emit('update-count', props.count + 1)
}
</script>
```

### 3. Nama event native bentrok dengan emit yang dideclare

```vue
<script setup>
// declare 'click' sebagai component event
defineEmits(['click'])
</script>

<template>
  <!-- Sekarang @click HANYA mendengar component click dari emit('click'),
       native click dari <button> di dalam child TIDAK sampai ke parent -->
  <button @click="localClick">Click</button>
</template>
```

```vue
<!-- Parent -->
<Child @click="onChildClick" /> <!-- hanya component-emitted click -->
```

Sebaliknya bila `click` **tidak** dideclare, listener jatuh ke root element (fallthrough) dan ikut menangkap native click — sering menghasilkan pemanggilan ganda atau trigger tak terduga dari event yang di-dispatch pihak ketiga. Karena itu semua event sebaiknya dideclare di `emits`.

### 4. Emit tanpa listener di parent (one-way data flow yang terputus)

```vue
<!-- ❌ Event hilang diam-diam: Vue TIDAK memberi warning
     bila tidak ada listener untuk event yang di-emit child -->
<Child />

<!-- ✅ parent listen -->
<Child @save="onSave" />
```

Events adalah bagian dari kontrak API komponen: deklarasikan di `emits` (dokumentasi + type), dan dokumentasikan event mana yang harus di-listen konsumen.

### 5. Event tidak bubble melewati komponen perantara (termasuk slot)

```vue
<!-- Parent — ✅ listener menempel langsung ke DataList,
     di mana pun Wrapper menaruh slot content-nya -->
<Wrapper>
  <DataList @load="onLoad" />
</Wrapper>
```

```vue
<!-- Parent — ❌ Wrapper tidak meng-emit 'load' sendiri,
     event dari DataList (slot content) TIDAK "naik" ke sini -->
<Wrapper @load="onLoad" />
```

```vue
<!-- ✅ Wrapper harus re-emit secara eksplisit (bila DataList memang
     bagian dari template Wrapper, bukan slot content parent) -->
<!-- Wrapper.vue -->
<script setup>
const emit = defineEmits(['load'])
function forward(payload) {
  emit('load', payload) // re-emit ke parent
}
</script>
```

Aturan: listener hanya mengikuti **satu hubungan parent-child langsung**; untuk sibling, gunakan [provide-inject](/concepts/learning/provide-inject) atau state global (Pinia). Slot content tetap punya scope parent (lihat [slots](/concepts/learning/slots)), tetapi itu tidak membuat event yang di-emit komponen di dalamnya bubble melewati wrapper.

### 6. Native event listener fallthrough

```vue
<script setup>
// ❌ 'click' tidak dideclare di emits
</script>

<template>
  <!-- Listener parent jatuh ke root element ini (native click) DAN masih
       mendengar emit('click') → handler parent bisa terpanggil dua kali -->
  <div @click="handleClick">…</div>
</template>
```

```vue
<script setup>
// ✅ declare agar Vue mengeluarkan listener dari fallthrough attributes
defineEmits(['click'])
</script>
```

- Listener yang tidak dideclare di `emits` masuk ke `$attrs` dan, pada komponen single-root, diwariskan ke root element (lihat [fallthrough-attributes](/concepts/learning/fallthrough-attributes)).
- `$attrs.onClick` berupa function; `foo-bar` di `$attrs` mempertahankan casing aslinya (`$attrs['foo-bar']`).
- `inheritAttrs: false` + `v-bind="$attrs"` diperlukan bila attribute/listener harus diterapkan ke elemen tertentu, bukan root.

### 7. `$emit` tidak ada di `<script setup>` dan `defineEmits` tidak boleh di dalam function

```vue
<script setup>
// ❌ $emit hanya tersedia di template / this.$emit (Options API)
function handler() {
  $emit('submit')
}

// ❌ defineEmits harus langsung di top-level <script setup>
function handler() {
  const emit = defineEmits(['submit'])
}
</script>
```

```vue
<script setup>
// ✅
const emit = defineEmits(['submit'])
function handler() {
  emit('submit')
}
</script>
```

## Penting: Events Tidak Bubble

Berbeda dengan native DOM events, component events **TIDAK bubble**.

```text
❌ TIDAK bisa:
<Parent>
  <ChildComponent @event="handler" />  ← Hanya direct child
</Parent>

Jika perlu komunikasi antar sibling atau deeply nested:
- Gunakan event bus (tidak recommended)
- Gunakan global state management (Pinia)
- Emit ke parent, lalu parent pass ke sibling lain (prop drilling)
```

## Native Event Handling

Jika event name ada di `emits` option, listener hanya mendengar **component-emitted events**, bukan native DOM events:

```vue
<script setup>
defineEmits(['click'])
</script>

<template>
  <!-- Hanya mendengar component click, bukan native click -->
  <button @click="handleClick">Click</button>
</template>
```

Jika TIDAK dideclare di `emits`, click akan menangkap **both** native dan component events.

## Catatan Nuxt: Emit di Nuxt & SSR

### Emit di Komponen Nuxt

```vue
<!-- app/pages/index.vue — AppSearch auto-import, tanpa import statement -->
<template>
  <AppSearch @search="onSearch" />
</template>
```

- Komponen di `app/components/` di-auto-import; `defineEmits` adalah compiler macro (tanpa import), `ref`/`computed` di-auto-import oleh Nuxt.
- `defineEmits<T>` ikut ter-check saat `npx nuxt typecheck` (vue-tsc) — lihat [TypeScript](https://nuxt.com/docs/4.x/guide/concepts/typescript).
- Event `.once` dan modifier bekerja sama; `<LazyMyComponent @hydrated="…" />` tersedia pada komponen delayed-hydration.

### SSR Caveats

- **Component event berjalan normal di server**: listener hanyalah function prop, jadi `emit()` selama render/setup di server akan **memanggil handler parent di server**. Jangan letakkan akses `window`/DOM di handler yang bisa terpanggil saat SSR.
- **Event native baru ada setelah hydration**: `@click`/`@input` pada elemen DOM tidak akan pernah terjadi di server; interaksi baru terjadi setelah Vue meng-*attach* listener di browser. Jangan mengasumsikan listener sudah terpasang sebelum hydration selesai.
- **Payload event tidak di-serialize** ke halaman (event hidup sepenuhnya di runtime, bukan bagian payload Nuxt) — mengirim object kompleks lewat event aman, selama object itu juga tidak dipakai untuk render di server.
- Lifecycle `onMounted` (di mana listener native sering dipasang/diuji) **tidak dipanggil saat SSR** (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks)).
- Komponen `.client` baru dirender setelah mount; komponen lazy hydration memancarkan `@hydrated` — event listener pada komponen tersebut baru relevan setelah hydration.

## Perbandingan: Props vs Events

```text
Props                    Events
─────────────────────    ─────────────────────
Parent → Child           Child → Parent
Data downward            Data upward
Deklarasi: defineProps   Deklarasi: defineEmits
Readonly di child        Emit dari child
```

### Props vs Events vs v-model vs Provide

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
      Events
    </th>
    
    <th>
      <code>
        v-model
      </code>
    </th>
    
    <th>
      provide/inject
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Arah
    </td>
    
    <td>
      Parent → child
    </td>
    
    <td>
      Child → parent
    </td>
    
    <td>
      Dua arah (prop + event)
    </td>
    
    <td>
      Lintas level (turun)
    </td>
  </tr>
  
  <tr>
    <td>
      Mekanisme
    </td>
    
    <td>
      <code>
        defineProps
      </code>
    </td>
    
    <td>
      <code>
        defineEmits
      </code>
    </td>
    
    <td>
      <code>
        modelValue
      </code>
      
       + <code>
        update:modelValue
      </code>
      
       (atau <code>
        defineModel
      </code>
      
      )
    </td>
    
    <td>
      <code>
        provide()
      </code>
      
       / <code>
        inject()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Jumlah langkah
    </td>
    
    <td>
      1 (data turun)
    </td>
    
    <td>
      1 (notifikasi naik)
    </td>
    
    <td>
      Gabungan keduanya
    </td>
    
    <td>
      Tanpa prop drilling
    </td>
  </tr>
  
  <tr>
    <td>
      Deklarasi wajib?
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya (kalau tidak, fallthrough)
    </td>
    
    <td>
      Opsional (<code>
        defineModel
      </code>
      
       auto-declare)
    </td>
    
    <td>
      Key (idealnya <code>
        InjectionKey
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Kasus pakai
    </td>
    
    <td>
      Parameter/data
    </td>
    
    <td>
      Notifikasi, callback parent
    </td>
    
    <td>
      Form input, komponen input
    </td>
    
    <td>
      Theme, auth, config global
    </td>
  </tr>
  
  <tr>
    <td>
      Alternatif terkait
    </td>
    
    <td>
      <a href="/concepts/learning/slots">
        slots
      </a>
      
       untuk template
    </td>
    
    <td>
      <a href="/concepts/learning/component-v-model">
        component-v-model
      </a>
      
       untuk 2-way
    </td>
    
    <td>
      <a href="/concepts/learning/props">
        props
      </a>
      
       + emits di balik layar
    </td>
    
    <td>
      <a href="/concepts/learning/global-properties">
        global-properties
      </a>
      
       / Pinia
    </td>
  </tr>
  
  <tr>
    <td>
      Warning bila salah
    </td>
    
    <td>
      Readonly mutation
    </td>
    
    <td>
      Listener tidak ada → senyap
    </td>
    
    <td>
      Desync bila default
    </td>
    
    <td>
      Key tidak ada → <code>
        undefined
      </code>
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
      Emit event
    </td>
    
    <td>
      <code>
        $emit('eventName')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Emit dengan payload
    </td>
    
    <td>
      <code>
        $emit('eventName', value)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Listen event
    </td>
    
    <td>
      <code>
        @event-name="handler"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Listen sekali
    </td>
    
    <td>
      <code>
        @event-name.once="handler"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Declare events
    </td>
    
    <td>
      <code>
        defineEmits(['event1', 'event2'])
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Declare + validate
    </td>
    
    <td>
      <code>
        defineEmits({ submit: validator })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript (call signature)
    </td>
    
    <td>
      <code>
        defineEmits<{ (e: 'change', id: number): void }>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript (named tuple, 3.3+)
    </td>
    
    <td>
      <code>
        defineEmits<{ change: [id: number] }>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Event tanpa payload (TS)
    </td>
    
    <td>
      <code>
        defineEmits<{ 'clear-all': [] }>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses emit di script
    </td>
    
    <td>
      <code>
        const emit = defineEmits([...])
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Options API
    </td>
    
    <td>
      <code>
        this.$emit('event')
      </code>
      
       + <code>
        emits: [...]
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Non-<code>
        <script setup>
      </code>
    </td>
    
    <td>
      <code>
        setup(props, { emit })
      </code>
      
       / <code>
        defineComponent
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Declare semua events** — Pakai `defineEmits()` atau `emits` option agar code lebih dokumentatif
2. **Gunakan kebab-case untuk listener** — `@my-event` bukan `@myEvent` (wajib di in-DOM template)
3. **Validate event payload** — Gunakan object syntax untuk memastikan data yang dikirim benar
4. **Hindari event bus** — Gunakan props + events untuk parent-child, atau Pinia untuk global state
5. **Emit data, bukan DOM event** — Kirim data yang dibutuhkan parent, bukan raw DOM event
6. **Re-emit di komponen perantara** — component event tidak bubble; wrapper harus `emit()` ulang bila parent perlu mendengar
7. **Pakai named tuple syntax untuk defineEmits<T>** — lebih ringkas dan tetap type-safe untuk payload
8. **Jangan letakkan side effect ber-DOM di handler** — handler bisa terpanggil saat SSR
9. **Hindari nama event native (click, input) di emits** kecuali memang menggantikan perilaku native — untuk komponen pembungkus biasanya namai `select`, `change-custom`, dll.

## Sumber

- [https://vuejs.org/guide/components/events](https://vuejs.org/guide/components/events) — emit/listen, event arguments, declaring emitted events, events validation, no-bubbling, case transformation, native event di `emits`
- [https://vuejs.org/api/sfc-script-setup](https://vuejs.org/api/sfc-script-setup) — `defineEmits`, type-only emits declaration (call signature + named tuple), larangan runtime + type bersamaan
- [https://vuejs.org/guide/typescript/composition-api](https://vuejs.org/guide/typescript/composition-api) — typing component emits, inferensi `emit` via `defineComponent`, typing event handler
- [https://vuejs.org/guide/components/attrs](https://vuejs.org/guide/components/attrs) — fallthrough listener, `v-on` listener inheritance, `$attrs.onClick`, `inheritAttrs`
- [https://vuejs.org/guide/scaling-up/ssr](https://vuejs.org/guide/scaling-up/ssr) — hydration, lifecycle saat SSR, cross-request state pollution
- [https://nuxt.com/docs/4.x/guide/concepts/typescript](https://nuxt.com/docs/4.x/guide/concepts/typescript) — `nuxt typecheck` dengan vue-tsc
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — Vue APIs & komponen auto-import, `#imports`
- [https://nuxt.com/docs/4.x/directory-structure/app/components](https://nuxt.com/docs/4.x/directory-structure/app/components) — auto-import komponen, `Lazy` prefix, event `@hydrated` pada delayed hydration
