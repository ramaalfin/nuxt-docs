# Slots

> 

## Slots

> **Urutan baca**: #16 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 12. Advanced Topics.
> Sebelumnya: [props](/concepts/learning/props) (#15) · Berikutnya: [provide-inject](/concepts/learning/provide-inject) (#17) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa butuh slots, bukan props teks saja?**
Coba bayangkan tombol `<button>` bawaan HTML: isinya boleh teks, ikon, spinner,
atau semua digabung — siapa pun bisa menaruh apa pun di dalamnya. Komponen custom
dengan props teks saja tidak akan seekstensibel itu. Slots menyediakan "lubang
konten" begitu: parent menaruh template apa pun di antara tag komponen, child
meletakkan `<slot />` di posisi yang diinginkan. Analoginya: props mengirim
*data*, slots mengirim *tulisan template*.

Slots adalah mekanisme **content projection**: parent mengirim *fragment template* ke child, lalu child merender fragment itu di posisi yang sudah ditentukan melalui elemen `<slot>`. Kalau [props](/concepts/learning/props) mengirim **data** ke child, slots mengirim **template content** — parent menentukan *isi*, child menentukan *di mana*.

**Kapan pakai slots:**

1. Komponen wrapper (card, modal, dialog, layout) yang strukturnya tetap tapi isi dalamannya beda tiap pemakaian.
2. Menyusun komponen generik seperti `BaseLayout` (header/main/footer), `FancyButton`, `SubmitButton`.
3. Mendelegasikan *tampilan* per item ke consumer, sambil mengenkapsulasi *logic* di child (scoped slot / renderless component).
4. Di Nuxt: `<NuxtLayout>` dan `<NuxtPage>` murni dibangun di atas slot — halaman di-render ke dalam `<slot />` layout.

## Slot Content dan Outlet

```vue
<!-- Parent: slot content -->
<FancyButton>
  Click me!
</FancyButton>
```

```vue
<!-- Child: slot outlet -->
<template>
  <button class="fancy-btn">
    <slot></slot>
  </button>
</template>
```

`<slot>` adalah **slot outlet** — penanda tempat content dari parent dirender. Hasil DOM akhir:

```html
<button class="fancy-btn">Click me!</button>
```

Slot content tidak terbatas teks; bisa elemen apa pun, termasuk komponen lain:

```vue
<FancyButton>
  <span style="color:red">Click me!</span>
  <AwesomeIcon name="plus" />
</FancyButton>
```

Analogi fungsi dari dokumentasi resmi — slot = parameter template:

```js
// parent men-pass slot content
FancyButton('Click me!')

// child merender slot content di template-nya sendiri
function FancyButton(slotContent) {
  return `<button class="fancy-btn">${slotContent}</button>`
}
```

## Render Scope (Satu Level Transclusion)

Slot content **didefinisikan dan dikompilasi di scope parent**, bukan scope child:

```vue
<!-- Kedua interpolasi ini render konten yang sama -->
<span>{{ message }}</span>
<FancyButton>{{ message }}</FancyButton>
```

Aturan penting (konsisten dengan lexical scoping di JavaScript):

> Ekspresi di template parent hanya bisa mengakses scope parent; ekspresi di template child hanya bisa mengakses scope child.

Konsekuensi:

- Slot content **tidak bisa** mengakses state/data komponen child.
- `<style scoped>` milik child **tidak berlaku** untuk slot content (slot content bukan bagian dari scope child). Untuk styling slotted content: style dari parent, atau pakai modifier `:deep()` di stylesheet child.

```vue
<!-- Child: styling slotted content dengan :deep() -->
<style scoped>
.card :deep(.item) {
  padding: 8px;
}
</style>
```

Transclusion hanya berlaku **satu level**: content di-compile sekali di parent, dihasilkan sebagai vnode, lalu di-*pass* ke child. Tidak ada mekanisme "re-scoping" ulang di child.

## Fallback Content

Isi default yang dirender **hanya jika parent tidak memberi content apa pun**:

```vue
<!-- Child -->
<button type="submit">
  <slot>
    Submit <!-- fallback content -->
  </slot>
</button>
```

```vue
<!-- Parent tanpa content → render "Submit" -->
<SubmitButton />

<!-- Parent dengan content → "Submit" diganti -->
<SubmitButton>Save</SubmitButton>
```

Fallback dirender oleh child, jadi **mengakses scope child** (kebalikan dari slot content biasa).

## Named Slots

Satu komponen bisa punya banyak outlet. Elemen `<slot>` punya atribut `name`; outlet **tanpa name secara implisit bernama default**:

```vue
<!-- Child: BaseLayout.vue -->
<template>
  <div class="container">
    <header>
      <slot name="header"></slot>
    </header>
    <main>
      <slot></slot> <!-- name = "default" -->
    </main>
    <footer>
      <slot name="footer"></slot>
    </footer>
  </div>
</template>
```

Parent mengisi tiap slot dengan `<template v-slot:nama>` — shorthand `#`:

```vue
<!-- Parent -->
<BaseLayout>
  <template #header>
    <h1>Here might be a page title</h1>
  </template>

  <template #default>
    <p>A paragraph for the main content.</p>
    <p>And another one.</p>
  </template>

  <template #footer>
    <p>Here's some contact info</p>
  </template>
</BaseLayout>
```

Semua node non-`<template>` top-level secara implisit masuk **default slot**, jadi versi ini juga valid:

```vue
<BaseLayout>
  <template #header>
    <h1>Here might be a page title</h1>
  </template>

  <!-- default slot implisit -->
  <p>A paragraph for the main content.</p>
  <p>And another one.</p>

  <template #footer>
    <p>Here's some contact info</p>
  </template>
</BaseLayout>
```

Hasil DOM:

```html
<div class="container">
  <header><h1>Here might be a page title</h1></header>
  <main>
    <p>A paragraph for the main content.</p>
    <p>And another one.</p>
  </main>
  <footer><p>Here's some contact info</p></footer>
</div>
```

Analogi fungsi:

```js
BaseLayout({ header: `...`, default: `...`, footer: `...` })

function BaseLayout(slots) {
  return `<div class="container">
      <header>${slots.header}</header>
      <main>${slots.default}</main>
      <footer>${slots.footer}</footer>
    </div>`
}
```

## Conditional Slots (`$slots`)

Untuk merender/men-wrap slot **hanya jika parent mengisi slot tersebut**, gabungkan `$slots` dengan `v-if`:

```vue
<template>
  <div class="card">
    <div v-if="$slots.header" class="card-header">
      <slot name="header" />
    </div>

    <div v-if="$slots.default" class="card-content">
      <slot />
    </div>

    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer" />
    </div>
  </div>
</template>
```

`$slots` bertipe `{ [name: string]: Slot }` dengan `type Slot = (...args: any[]) => VNode[]`. Di `<script setup>` akses lewat `useSlots()`:

```vue
<script setup>
import { useSlots } from 'vue'

const slots = useSlots()
console.log(Boolean(slots.header)) // true jika parent mengisi #header
</script>
```

## Dynamic Slot Names

Dynamic directive argument bekerja juga untuk `v-slot`:

```vue
<base-layout>
  <template v-slot:[dynamicSlotName]>
    ...
  </template>

  <!-- shorthand -->
  <template #[dynamicSlotName]>
    ...
  </template>
</base-layout>
```

Ekspresinya tunduk pada batasan sintaks dynamic argument (hindari spasi/quote di expression).

## Scoped Slots

Slot content default-nya **tidak** punya akses ke state child. Scoped slot memberi jalan: child mengirim **slot props** saat merender outlet — persis seperti pass props ke komponen.

```vue
<!-- Parent (pemakaian) -->
<ChildComponent v-slot="receivedProps">
  {{ receivedProps.text }} {{ receivedProps.count }}
</ChildComponent>
```

```vue
<!-- Child (definisi slot) -->
<template>
  <slot text="hello" :count="1" />
</template>
```

Destructuring langsung di `v-slot`:

```vue
<ChildComponent v-slot="{ text, count }">
  {{ text }} {{ count }}
</ChildComponent>
```

Analogi fungsi — scoped slot dikompilasi mendekati bentuk ini:

```js
ChildComponent({
  default: (receivedProps) => `${receivedProps.text} ${receivedProps.count}`
})

function ChildComponent(slots) {
  return slots.default({ text: 'hello', count: 1 })
}
```

### Named Scoped Slots

```vue
<MyComponent>
  <template #header="headerProps">
    {{ headerProps }}
  </template>

  <template #default="defaultProps">
    {{ defaultProps }}
  </template>

  <template #footer="footerProps">
    {{ footerProps }}
  </template>
</MyComponent>
```

```vue
<!-- Child: pass props ke named slot -->
<slot name="header" message="hello" />
<!-- headerProps = { message: 'hello' } — `name` reserved, tidak ikut di props -->
```

### Campuran Named + Default Scoped Slot → `<template #default>` Wajib

```vue
<!-- ❌ TIDAK compile: v-slot langsung di tag komponen ambigu -->
<MyComponent v-slot="{ message }">
  <p>{{ message }}</p>
  <template #footer>
    <p>{{ message }}</p> <!-- message bukan milik footer -->
  </template>
</MyComponent>
```

```vue
<!-- ✅ Explicit <template #default> -->
<MyComponent>
  <template #default="{ message }">
    <p>{{ message }}</p>
  </template>
  <template #footer>
    <p>Here's some contact info</p>
  </template>
</MyComponent>
```

### Fancy List — Scoped Slot Idiomatis

Child mengenkapsulasi logic (fetch, pagination, infinite scroll), parent menentukan tampilan per item:

```vue
<!-- Parent -->
<FancyList :api-url="url" :per-page="10">
  <template #item="{ body, username, likes }">
    <div class="item">
      <p>{{ body }}</p>
      <p>by {{ username }} | {{ likes }} likes</p>
    </div>
  </template>
</FancyList>
```

```vue
<!-- Child: render slot yang sama berulang dengan data berbeda -->
<template>
  <ul>
    <li v-for="item in items" :key="item.id">
      <slot name="item" v-bind="item" />
    </li>
  </ul>
</template>
```

### Renderless Component

Komponen yang **tidak merender apa pun sendirian** — seluruh visual output diserahkan ke consumer lewat scoped slot:

```vue
<MouseTracker v-slot="{ x, y }">
  Mouse is at: {{ x }}, {{ y }}
</MouseTracker>
```

Catatan dokumentasi: sebagian besar kebutuhan renderless component bisa dicapai lebih efisien dengan Composition API (composable) tanpa overhead nesting komponen tambahan. Scoped slots tetap tepat saat harus mengenkapsulasi logic **sekaligus** menyusun output visual.

## Slots di Render Functions & JSX

Di render function, tiap slot adalah **fungsi yang mengembalikan array vnode**:

```js
import { h } from 'vue'

export default {
  props: ['message'],
  setup(props, { slots }) {
    return () => [
      // default slot: <div><slot /></div>
      h('div', slots.default()),

      // named + scoped slot: <div><slot name="footer" :text="message" /></div>
      h('div', slots.footer({ text: props.message }))
    ]
  }
}
```

```js
// Options API: akses via this.$slots
export default {
  props: ['message'],
  render() {
    return [
      h('div', this.$slots.default()),
      h('div', this.$slots.footer({ text: this.message }))
    ]
  }
}
```

**Mengirim slot sebagai function children** — child menerima fungsi, bukan vnode array:

```js
// single default slot
h(MyComponent, () => 'hello')

// named slots — `null` WAJIB agar objek tidak dianggap props
h(MyComponent, null, {
  default: () => 'default slot',
  foo: () => h('div', 'foo'),
  bar: () => [h('span', 'one'), h('span', 'two')]
})
```

```jsx
<MyComponent>{() => 'hello'}</MyComponent>

<MyComponent>{{
  default: () => 'default slot',
  foo: () => <div>foo</div>,
  bar: () => [<span>one</span>, <span>two</span>]
}}</MyComponent>
```

Slot berbentuk fungsi dipanggil **lazily oleh child**, sehingga dependencies slot di-track oleh child (bukan parent) → update lebih akurat dan efisien. Scoped slot di render function:

```js
// parent
return () => h(MyComp, null, {
  default: ({ text }) => h('p', text)
})

// child
return () => h('div', null, slots.default({ text: text.value }))
```

## Di Balik Layar: Kompilasi & Runtime

**1. Parent — content dikompilasi jadi object slot functions:**

```js
// hasil kompilasi kasar dari <BaseLayout><template #header>…</template></BaseLayout>
createVNode(BaseLayout, null, {
  header: withCtx(() => [createVNode('h1', null, 'Here might be a page title')]),
  default: withCtx(() => [/* <p> … */]),
  _: 1 // SlotFlags.STABLE
})
```

- `withCtx` menandai slot sebagai block scope sendiri (tracking dependency jatuh ke child saat slot function dipanggil).
- `_: 1` (STABLE) = slot tidak pernah berubah bentuk; `_: 2` (DYNAMIC) dipakai untuk dynamic slot names; `_: 3` (FORWARDED) untuk slot yang di-forward ke komponen lain.

**2. Child — <slot> dikompilasi jadi helper renderSlot:**

```js
// <slot name="header">fallback</slot>
renderSlot($slots, 'header', {}, () => [/* vnode fallback */])
```

- Fallback dievaluasi **hanya jika** parent tidak mengirim slot.
- Untuk scoped slot, props di-pass sebagai argumen: `renderSlot($slots, 'default', { text: 'hello' }, …)`.

**3. $slots di-expose pada component instance** sebagai `{ [name]: (...args) => VNode[] }` — dipakai untuk deteksi keberadaan slot (`v-if="$slots.header"`) dan render function.

**4. Arah data:** vnode di-pass dari parent ke child lewat `internalChildren` saat patch; child tidak pernah "meminta" content — content selalu milik parent.

```text
Parent render                    Child render
────────────────                 ──────────────────
slot content ──► vnode ──► $slots ──► renderSlot() ──► DOM
(scope parent)                   (outlet di child)
```

## Catatan Nuxt: Layouts, NuxtLayout, NuxtPage

### Layouts adalah Slot Consumers

Di Nuxt, layout adalah file Vue biasa yang memakai `<slot />` untuk menampilkan konten halaman (lihat [Views](https://nuxt.com/docs/4.x/getting-started/views)):

```vue
<!-- app/app.vue -->
<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
```

```vue
<!-- app/layouts/default.vue -->
<template>
  <div>
    <AppHeader />
    <slot />
    <AppFooter />
  </div>
</template>
```

### `<NuxtLayout>` Props & Slots

- `name`: `string | false`, default `default`; dinormalisasi ke kebab-case (`errorLayout.vue` → `error-layout`); `false` menonaktifkan layout.
- `fallback`: `string`, default `null` — layout cadangan bila `name` tidak valid.
- Props tambahan (mis. `title="…"`) diteruskan sebagai attributes → akses via `$attrs.title` / `useAttrs().title` di layout.
- `<NuxtLayout>` merender content via `<slot />` lalu membungkusnya dengan `<Transition>`; karena itu **disarankan <NuxtLayout> bukan root element** halaman.

```vue
<!-- app/pages/index.vue -->
<template>
  <div>
    <NuxtLayout name="custom">
      <template #header>
        Some header template content.
      </template>
    </NuxtLayout>
  </div>
</template>
```

```vue
<!-- app/layouts/custom.vue -->
<template>
  <div>
    <slot name="header" />
    <slot />
  </div>
</template>
```

Props layout dari page meta (`definePageMeta` object syntax) diterima layout via `defineProps`:

```vue
<!-- app/pages/dashboard.vue -->
<script setup lang="ts">
definePageMeta({
  layout: { name: 'admin', props: { sidebar: true } }
})
</script>
```

```vue
<!-- app/layouts/admin.vue -->
<script setup lang="ts">
const props = defineProps<{ sidebar?: boolean }>()
</script>
```

Ref layout diakses lewat `ref.value.layoutRef` (layout harus `defineExpose`).

### `<NuxtPage>` — RouterView dengan Scoped Slot

`<NuxtPage>` membungkus `<RouterView>` yang memakai **scoped slot** untuk merender komponen halaman:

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

Props `<NuxtPage>`: `name` (string, named views `name@view.vue`), `route` (`RouteLocationNormalized`), `pageKey` (string | function), `transition` (boolean | TransitionProps), `keepalive` (boolean | KeepAliveProps). Custom props diteruskan ke halaman (`defineProps` atau `attrs`).

**SSR/hydration:** slot dirender penuh di server — tidak ada perilaku khusus untuk slots selain bahwa `<NuxtLayout>` membungkus slot dengan `<Transition>` (konten transisi tidak dirender ganda). Karena `<NuxtPage>` memakai `<Suspense>` di bawahnya, komponen halaman baru di-mount **sebelum** halaman lama unmount (berbeda dari aplikasi Vue biasa) — lihat [async-components](/concepts/learning/async-components).

## Pitfall / Kesalahan Umum

### 1. Slot content mengakses data child

```vue
<!-- ❌ Salah: childMessage tidak ada di scope parent -->
<ChildComponent>{{ childMessage }}</ChildComponent>
```

```vue
<!-- ✅ Fix: child mengirim data lewat scoped slot -->
<!-- Parent -->
<ChildComponent v-slot="{ childMessage }">{{ childMessage }}</ChildComponent>

<!-- Child -->
<slot :child-message="childMessage" />
```

### 2. `v-slot` langsung di komponen saat campur named slot

```vue
<!-- ❌ Compile error: ambigu untuk slot mana -->
<MyComponent v-slot="{ message }">
  <template #footer>…</template>
</MyComponent>
```

```vue
<!-- ✅ Fix: explicit <template #default> untuk default slot -->
<MyComponent>
  <template #default="{ message }">…</template>
  <template #footer>…</template>
</MyComponent>
```

### 3. `v-slot` di elemen HTML biasa

```vue
<!-- ❌ v-slot hanya untuk <template> dan tag komponen -->
<div v-slot:header>…</div>
```

```vue
<!-- ✅ Fix -->
<template #header>…</template>
```

### 4. Mengharapkan fallback tampil padahal slot selalu "diisi"

```vue
<!-- ❌ Slot selalu punya content (walaupun kosong saat render),
      fallback tidak pernah muncul -->
<SubmitButton><span v-if="false"></span></SubmitButton>
```

```vue
<!-- ✅ Fix: jangan pass content apa pun, atau kontrol dari parent -->
<SubmitButton v-if="!customLabel" />
<SubmitButton v-else>{{ customLabel }}</SubmitButton>
```

### 5. `<style scoped>` child tidak mengenai slotted content

```vue
<!-- ❌ .item di slot content tidak kena -->
<style scoped>
.item { padding: 8px; }
</style>
```

```vue
<!-- ✅ Fix: :deep() atau style dari parent -->
<style scoped>
.card :deep(.item) { padding: 8px; }
</style>
```

### 6. Memanggil slot function yang tidak ada (render function)

```js
// ❌ TypeError: slots.header is not a function (parent tidak pass #header)
h('div', this.$slots.header())
```

```js
// ✅ Fix: guard dulu, atau sediakan fallback
h('div', this.$slots.header ? this.$slots.header() : [createTextVNode('')])
```

## Perbandingan: Slots vs Props

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Slots
    </th>
    
    <th>
      Props
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Yang di-pass
    </td>
    
    <td>
      Template content (vnode)
    </td>
    
    <td>
      Data (JS value)
    </td>
  </tr>
  
  <tr>
    <td>
      Arah
    </td>
    
    <td>
      Parent → child (content)
    </td>
    
    <td>
      Parent → child (data)
    </td>
  </tr>
  
  <tr>
    <td>
      Scope ekspresi
    </td>
    
    <td>
      Scope <strong>
        parent
      </strong>
      
       (kecuali scoped slot)
    </td>
    
    <td>
      Scope child (setelah dideclare)
    </td>
  </tr>
  
  <tr>
    <td>
      API
    </td>
    
    <td>
      <code>
        <slot>
      </code>
      
      , <code>
        v-slot
      </code>
      
       / <code>
        #
      </code>
      
      , <code>
        $slots
      </code>
    </td>
    
    <td>
      <code>
        defineProps
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Reaktivitas
    </td>
    
    <td>
      Content reaktif di parent; slot props reaktif dari child
    </td>
    
    <td>
      Props reactive
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Struktur UI bervariasi di area tertentu
    </td>
    
    <td>
      Parameter/data tunggal
    </td>
  </tr>
  
  <tr>
    <td>
      Styling child
    </td>
    
    <td>
      Tidak kena <code>
        <style scoped>
      </code>
      
       child
    </td>
    
    <td>
      Elemen child kena
    </td>
  </tr>
  
  <tr>
    <td>
      Overhead
    </td>
    
    <td>
      Slot content jadi fungsi (lazy)
    </td>
    
    <td>
      Object props biasa
    </td>
  </tr>
  
  <tr>
    <td>
      Alternatif
    </td>
    
    <td>
      —
    </td>
    
    <td>
      Untuk data, lebih eksplisit & ter-type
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
      Outlet default
    </td>
    
    <td>
      <code>
        <slot></slot>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Outlet named
    </td>
    
    <td>
      <code>
        <slot name="footer"></slot>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Fallback content
    </td>
    
    <td>
      <code>
        <slot>Submit</slot>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Isi default slot
    </td>
    
    <td>
      <code>
        <Comp>content</Comp>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Isi named slot
    </td>
    
    <td>
      <code>
        <template #footer>…</template>
      </code>
      
       (shorthand dari <code>
        v-slot:footer
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Terima scoped props
    </td>
    
    <td>
      <code>
        <Comp v-slot="{ text }">
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Named + scoped
    </td>
    
    <td>
      <code>
        <template #header="props">
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dynamic name
    </td>
    
    <td>
      <code>
        <template #[dynamicName]>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Deteksi slot terisi
    </td>
    
    <td>
      <code>
        v-if="$slots.header"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses di script
    </td>
    
    <td>
      <code>
        useSlots()
      </code>
      
       / <code>
        this.$slots
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Render function
    </td>
    
    <td>
      <code>
        slots.default()
      </code>
      
      , <code>
        slots.footer({ text })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kirim slot via <code>
        h()
      </code>
    </td>
    
    <td>
      <code>
        h(Comp, null, { default: () => 'x' })
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Pakai slots untuk struktur, props untuk data** — jika yang dikirim berupa nilai primitive/object, itu prop; jika berupa potongan template, itu slot.
2. **Sediakan fallback content** pada outlet penting (`<slot>Submit</slot>`) agar komponen tetap bermakna tanpa content.
3. **Wrap bagian opsional dengan $slots + v-if** supaya wrapper element (card-header, card-footer) tidak ikut kosong.
4. **Scoped slot saat child perlu memberi data ke parent-template** — pola `v-bind="item"` untuk list generik.
5. **Gunakan explicit <template #default>** begitu ada satu pun named scoped slot, hindari ambigu scope.
6. **Jangan pakai renderless component untuk hal yang bisa composable** — kecuali memang harus menggabungkan logic + komposisi visual.
7. **Di Nuxt, manfaatkan slot bawaan**: `#header`/default di `<NuxtLayout>`, `v-slot="{ Component }"` pada `<RouterView>`, dan props `pageKey`/`transition` di `<NuxtPage>`.
8. **Render function: selalu pass null sebagai props** saat mengirim object slot functions agar tidak tertangkap sebagai props.

## Sumber

- [https://vuejs.org/guide/components/slots.html](https://vuejs.org/guide/components/slots.html)
- [https://vuejs.org/api/component-instance.md](https://vuejs.org/api/component-instance.md)
- [https://vuejs.org/guide/extras/render-function.md](https://vuejs.org/guide/extras/render-function.md)
- [https://nuxt.com/docs/4.x/api/components/nuxt-layout](https://nuxt.com/docs/4.x/api/components/nuxt-layout)
- [https://nuxt.com/docs/4.x/api/components/nuxt-page](https://nuxt.com/docs/4.x/api/components/nuxt-page)
- [https://nuxt.com/docs/4.x/getting-started/views](https://nuxt.com/docs/4.x/getting-started/views)

## Related

- [props](/concepts/learning/props) — data flow parent → child lewat props
- [component-events](/concepts/learning/component-events) — komunikasi child → parent
- [template-directives](/concepts/learning/template-directives) — `v-slot` sebagai directive (argument, shorthand `#`)
- [template-syntax](/concepts/learning/template-syntax) — dynamic arguments yang dipakai dynamic slot names
- [single-file-components](/concepts/learning/single-file-components) — tempat `<template>` slot didefinisikan
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — `$attrs` vs `$slots` (dua jalur pass-down berbeda)
- [component-registration](/concepts/learning/component-registration) — registrasi komponen consumer slot
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — reaktivitas slot props & `withCtx`
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — timing render slot vs mount child
- [provide-inject](/concepts/learning/provide-inject) — alternatif pass data lintas level (#17)
- [async-components](/concepts/learning/async-components) — `<Suspense>` & lazy component (#20)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #16 dari 82 topik
