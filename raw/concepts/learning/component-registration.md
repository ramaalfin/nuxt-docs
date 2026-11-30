# Component Registration

> 

## Component Registration

> **Urutan baca**: #14 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 2. Components.
> Sebelumnya: #13 → [fallthrough-attributes](/concepts/learning/fallthrough-attributes) · Berikutnya: #15 props → [props](/concepts/learning/props) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa komponen perlu "didftarkan" dulu sebelum dipakai?**
Karena Vue harus tahu bahwa `<ChatBubble>` yang Anda tulis di template merujuk
ke file yang mana. Di Nuxt, teman-teman akan senang: cukup menaruh file di
folder yang benar, Vue yang mengurus pendaftarannya (auto-import). Tapi memahami
cara manual (global vs lokal) tetap penting — saat auto-import tiba-tiba tidak
jalan, Anda perlu tahu persis di mana sakitnya.

Komponen Vue perlu didaftarkan agar Vue tahu dimana menemukan implementasinya saat digunakan di template. Ada dua cara pendaftaran: **global** dan **local**. Di Nuxt ada jalur ketiga: **auto-import** berbasis direktori (lihat bagian Nuxt di bawah).

Registrasi hanya menentukan *di mana Vue mencari* komponen — tidak mengubah cara kerja komponennya. Resolusi nama terjadi saat template di-kompilasi (`resolveComponent("Nama")`) lalu dieksekusi saat render, bukan saat file di-import.

```vue
<template>
  <!-- compiler menghasilkan resolveComponent("MyComponent") lalu mencari
       registrasi → bila tidak ketemu: warning "Failed to resolve component" -->
  <MyComponent />
</template>
```

## Global Registration

Gunakan `app.component()` untuk membuat komponen tersedia di seluruh aplikasi:

```js
import { createApp } from 'vue'
import MyComponent from './MyComponent.vue'

const app = createApp({})

// Register komponen
app.component('MyComponent', MyComponent)

// Bisa di-chaining
app
  .component('ComponentA', ComponentA)
  .component('ComponentB', ComponentB)
  .component('ComponentC', ComponentC)

app.mount('#app')
```

Setelah diregistrasi global, komponen bisa dipakai di template mana saja — termasuk di dalam komponen lain, dan komponen-komponen tersebut juga tersedia **di dalam satu sama lain** (satu instance registry di level `app`):

```vue
<template>
  <!-- Bisa dipakai di component mana saja -->
  <ComponentA />
  <ComponentB />
  <ComponentC />
</template>
```

Poin penting:

- `app.component()` harus dipanggil **sebelum app.mount()** (atau setidaknya sebelum komponen pertama me-render). Memakai komponen global yang belum terdaftar menghasilkan `Failed to resolve component: X`.
- Komponen bawaan Vue (`Transition`, `TransitionGroup`, `KeepAlive`, `Teleport`, `Suspense`) sudah terdaftar global secara default, jadi bisa dipakai langsung di template.
- Registrasi global juga membuat komponen tersedia sebagai **string name** untuk `<component :is="...">` (lihat bagian dynamic components).

### Kekurangan Global Registration

1. **Tree-shaking tidak optimal** — komponen yang didaftarkan global tetap masuk bundle meski tidak dipakai, karena `app.component(name, comp)` menahan referensi ke objek komponen sehingga bundler tidak bisa menghapusnya.
2. **Dependency tidak explicit** — sulit melacak dari mana komponen berasal di large apps; membuka satu file tidak menunjukkan komponen apa saja yang dipakai di sana.
3. **Menyerupai global variables** — bisa menyebabkan maintainability issue dalam jangka panjang (bentrok nama, urutan registrasi, test yang bocor antar aplikasi).

### Kasus Pemakaian Global Registration

Global registration tetap punya tempat yang benar:

**1. Library / plugin author** — mendaftarkan komponen library lewat `install()`:

```js
// my-ui-plugin.js
import MyButton from './MyButton.vue'
import MyAlert from './MyAlert.vue'

export default {
  install(app) {
    app.component('MyButton', MyButton)
    app.component('MyAlert', MyAlert)
    // direktif & global properties juga wajib lewat app
    app.directive('focus', focusDirective)
    app.config.globalProperties.$myFormatter = formatter
  }
}
```

```js
// main.js
import { createApp } from 'vue'
import MyUiPlugin from './my-ui-plugin'

const app = createApp(App)
app.use(MyUiPlugin) // komponen library kini tersedia di seluruh app
app.mount('#app')
```

**2. <component :is> dengan string name** — string hanya bisa di-resolve bila komponennya terdaftar:

```vue
<script setup>
import { ref } from 'vue'
import Foo from './Foo.vue'
import Bar from './Bar.vue'

const view = ref('Foo')
</script>

<template>
  <!-- string name: HARUS terdaftar (global, atau local di komponen ini) -->
  <component :is="view" />

  <!-- definisi komponen: tidak butuh registrasi sama sekali -->
  <component :is="Math.random() > 0.5 ? Foo : Bar" />

  <!-- elemen HTML juga boleh -->
  <component :is="href ? 'a' : 'span'">content</component>
</template>
```

```vue
<script>
import Foo from './Foo.vue'
import Bar from './Bar.vue'

export default {
  components: { Foo, Bar }, // registrasi lokal juga cukup untuk :is="'Foo'"
  data() {
    return { view: 'Foo' }
  }
}
</script>
```

Bila komponen hanya diketahui namanya (mis. hasil auto-import), gunakan `resolveComponent` dengan **string literal** — nama tidak boleh berasal dari variabel karena di-analisis secara statis saat kompilasi:

```vue
<script setup>
import { resolveComponent } from 'vue'

// string literal, dipanggil saat setup/render
const MyButton = resolveComponent('MyButton')
</script>

<template>
  <component :is="clickable ? MyButton : 'div'" />
</template>
```

**3. Set kecil komponen universal yang dipakai di mana-mana** (icon set, tipografi dasar) — dengan konsekuensi bundling. Untuk aplikasi biasa, registrasi lokal + auto-import hampir selalu lebih baik.

## Local Registration

Membatasi ketersediaan komponen hanya di component yang meregistrasinya. Dependency menjadi explicit dan tree-shaking kembali bekerja (hanya komponen yang benar-benar di-import yang ikut ke bundle).

### Menggunakan `<script setup>` (Recommended)

```vue
<script setup>
import ComponentA from './ComponentA.vue'
// Langsung bisa dipakai di template tanpa registrasi manual
</script>

<template>
  <ComponentA />
</template>
```

`<script setup>` secara otomatis mendaftarkan komponen yang di-import — ini adalah cara paling simple dan recommended. Secara internal compiler menandai binding `ComponentA` sebagai *component* sehingga template mengaksesnya sebagai variabel ($setup.ComponentA), bukan lewat `resolveComponent`.

### Menggunakan Options API

```vue
<script>
import ComponentA from './ComponentA.vue'

export default {
  components: {
    ComponentA
    // Sama dengan: ComponentA: ComponentA (ES2015 property shorthand)
  }
}
</script>

<template>
  <ComponentA />
</template>
```

Key pada objek `components` = **nama registrasi**, value = implementasi:

```js
export default {
  components: {
    // key kebab-case HANYA bisa dipakai dengan tag kebab-case
    'my-button': MyButton
  }
}
```

### Kelebihan Local Registration

1. **Tree-shaking friendly** — komponen yang tidak dipakai bisa di-remove oleh build tools.
2. **Dependency explicit** — langsung terlihat komponen apa saja yang digunakan di file ini.
3. **Lebih maintainable** — dependency relationships jelas, tidak seperti global variables.
4. **Aman untuk testing** — tiap unit test bisa merender komponen tanpa menyiapkan registry aplikasi penuh.

### Penting

> Komponen yang didaftarkan secara lokal **TIDAK tersedia di child/descendant components**. Hanya bisa dipakai di component yang mendaftarkannya saja. Turunannya yang membutuhkan komponen yang sama harus meng-import dan mendaftarkan sendiri.

## Aturan Resolusi Nama

Ketika Vue menemukan tag `<Foo>` di template, ia menelusuri registrasi dengan urutan berikut (implementasi `resolveAsset()`):

1. **Self-name** — nama komponen yang sedang me-render (`name` option / `__name`). Tag dianggap cocok bila `name === tag` ATAU `name === camelize(tag)` ATAU `name === capitalize(camelize(tag))`.
2. **Registrasi lokal** — objek `components` (termasuk binding `<script setup>`).
3. **Registrasi global** — registry `appContext.components` dari `app.component()`.
4. **Self-reference fallback** — bila semuanya gagal dan tag memang merujuk komponen itu sendiri, Vue mengembalikan komponennya sendiri (ini yang membuat recursive self-reference bekerja).
5. Bila tetap tidak ketemu → warning dev **Failed to resolve component: X** dan tag di-render sebagai elemen kosong/komponen aneh.

Untuk tiap tahap, tiga variasi nama dicoba secara berurutan: **exact → camelized → capitalized-camelized**:

```text
tag <my-component>  →  "my-component"  →  "myComponent"  →  "MyComponent"
tag <MyComponent>   →  "MyComponent"   →  "MyComponent"  →  "MyComponent"
```

Konsekuensi yang sering membingungkan:

```js
// key PascalCase → cocok untuk KEDUA tag (recommended)
components: { MyButton }
// <MyButton />  OK
// <my-button /> OK

// key kebab-case → HANYA cocok untuk tag kebab-case
components: { 'my-button': MyButton }
// <my-button /> OK
// <MyComponent/> atau <MyButton /> → gagal resolve (diuji langsung)
```

### PascalCase (Recommended untuk SFC)

```vue
<!-- Recommended untuk SFC dan string templates -->
<MyComponent />
```

Alasan menggunakan PascalCase:

1. **Valid JavaScript identifier** — memudahkan import dan auto-completion di IDE.
2. **Explicit Vue component** — terlihat jelas ini Vue component, bukan native HTML element.
3. **Pembeda dari web components** — membedakan dari custom elements.
4. **Key registrasi paling toleran** — seperti di atas, satu key PascalCase melayani dua gaya penulisan tag.

### Kebab-case (Untuk in-DOM templates)

```html
<!-- Harus kebab-case di in-DOM templates -->
<my-component></my-component>
```

Alasannya bukan selera, melainkan parsing HTML: browser menurunkan semua tag menjadi huruf kecil sebelum Vue melihatnya, jadi `<MyComponent>` tidak akan pernah cocok. Selain itu di in-DOM template tag penutup wajib eksplisit dan self-closing tag (`<MyComp />`) tidak berfungsi (lihat [template-syntax](/concepts/learning/template-syntax)).

Vue otomatis resolve kebab-case ke PascalCase yang terdaftar. Jadi komponen yang didaftarkan sebagai `MyComponent` bisa dipakai dengan kedua cara:

```vue
<template>
  <!-- Keduanya work untuk komponen yang sama -->
  <MyComponent />
  <my-component />
</template>
```

### Nama dari Filename vs `name` Option

SFC bisa menyimpulkan nama komponen dari **nama file**:

```text
FooBar.vue      →  __name: 'FooBar'
base/list.vue   →  __name: 'list'
```

- `<script setup>` selalu meng-compile `__name: '<nama-file>'` ke dalam options (diverifikasi dengan `@vue/compiler-sfc` 3.5).
- Kegunaan inferred name: **format warning dev**, **inspeksi DevTools**, **recursive self-reference**, dan **<KeepAlive include/exclude>** (sejak Vue 3.2.34 nama di-infer untuk `<script setup>`, jadi tidak perlu menulis `name` manual).
- Prioritas: `Component.name` menang atas `Component.__name`. Karena itu `defineOptions({ name })` meng-override nama file.

```vue
<script setup>
// Nama file: UserCard.vue, tapi ingin nama berbeda untuk KeepAlive/DevTools
defineOptions({ name: 'CachedUserCard' })
</script>

<template>
  <div class="card">...</div>
</template>
```

```vue
<!-- Parent: "CachedUserCard" yang dipakai, bukan "UserCard" -->
<KeepAlive include="CachedUserCard">
  <component :is="view" />
</KeepAlive>
```

Catatan: `name` option **harus eksplisit** bila ingin nama tetap stabil setelah file di-rename, atau bila komponen berupa objek/render function (bukan SFC, jadi tidak ada filename).

### Recursive Self-Reference

SFC boleh memakai dirinya sendiri di template-nya tanpa import apa pun:

```vue
<!-- TreeItem.vue -->
<script setup>
defineProps({ node: Object, depth: { type: Number, default: 0 } })
</script>

<template>
  <li>
    <span>{{ node.label }}</span>
    <!-- self-reference: di-resolve ke komponen ini sendiri -->
    <ul v-if="node.children && depth < 3">
      <TreeItem
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :depth="depth + 1"
      />
    </ul>
  </li>
</template>
```

Prioritas resolusi: **import/registrasi eksplisit > self-reference**. Bila ada import bernama sama, alias dulu:

```js
import { TreeItem as TreeItemChild } from './components'
```

Di Options API, self-reference membutuhkan `name` option yang cocok dengan tag (fallback `maybeSelfReference` menutupi sebagian besar kasus, tapi `name` membuat perilakunya eksplisit dan DevTools rapi).

### Namespaced Components

Tag bertitik merujuk ke properti objek — berguna saat banyak komponen di-import dari satu file:

```vue
<script setup>
import * as Form from './form-components'
</script>

<template>
  <Form.Input>
    <Form.Label>label</Form.Label>
  </Form.Input>
</template>
```

## Nama Komponen dan Kekuatan Lain yang Menyimpan Nama

Beberapa fitur membaca `name` (atau `__name` inferred) komponen:

<table>
<thead>
  <tr>
    <th>
      Fitur
    </th>
    
    <th>
      Yang dibaca
    </th>
    
    <th>
      Konsekuensi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        <KeepAlive include/exclude>
      </code>
    </td>
    
    <td>
      <code>
        name
      </code>
      
       / <code>
        __name
      </code>
    </td>
    
    <td>
      Include/exclude yang tidak cocok = komponen tidak pernah di-cache; <code>
        include="a,b"
      </code>
      
       menulis nama persis (bukan path)
    </td>
  </tr>
  
  <tr>
    <td>
      DevTools Components panel
    </td>
    
    <td>
      <code>
        name
      </code>
      
      , <code>
        __file
      </code>
    </td>
    
    <td>
      Nama membantu menavigasi pohon component; komponen anonymous tampil sebagai <code>
        <Anonymous>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Warning dev (<code>
        at <Nama>
      </code>
      
      )
    </td>
    
    <td>
      <code>
        name
      </code>
    </td>
    
    <td>
      Stack trace error/warning memakai nama ini
    </td>
  </tr>
  
  <tr>
    <td>
      Recursive self-reference
    </td>
    
    <td>
      <code>
        name
      </code>
      
       / filename
    </td>
    
    <td>
      Tag harus cocok dengan nama hasil resolusi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <Teleport>
      </code>
      
      /<code>
        <Suspense>
      </code>
      
       errors
    </td>
    
    <td>
      <code>
        name
      </code>
    </td>
    
    <td>
      Pesan error menyebut komponen bermasalah
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup>
import { onActivated, onDeactivated } from 'vue'

// Komponen ini hanya di-cache bila namanya match include di bawah
onActivated(() => console.log('active'))
</script>

<template>
  <KeepAlive include="ReportView" :max="5">
    <ReportView v-if="mode === 'report'" />
    <ListView v-else />
  </KeepAlive>
</template>
```

## TypeScript

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { Component } from 'vue'
import Foo from './Foo.vue'
import Bar from './Bar.vue'

// Union type untuk dynamic component
const view = ref<Component>('Foo')

// resolveComponent mengembalikan Component | string (bila tidak ketemu)
// → gunakan definisi langsung agar type tetap tajam
const views: Record<string, Component> = { Foo, Bar }

const current = computed(() => views[view.value] ?? Foo)
</script>

<template>
  <component :is="current" />
</template>
```

Registrasi lokal di Options API harus lewat `defineComponent` agar type props/emits ter-infer:

```ts
import { defineComponent } from 'vue'
import MyButton from './MyButton.vue'

export default defineComponent({
  components: { MyButton },
  setup() {
    // ...
  }
})
```

Untuk **library author** yang mendaftarkan komponen global (atau komponen auto-import), beri tahu TypeScript dengan augmentasi `GlobalComponents`:

```ts
// components.d.ts
declare module 'vue' {
  export interface GlobalComponents {
    MyButton: typeof import('./components/MyButton.vue')['default']
    MyAlert: typeof import('./components/MyAlert.vue')['default']
  }
}
```

Dengan ini `<MyButton />` dapat auto-complete dan type-check meski tidak ada import lokal. Nuxt meng-generate augmentasi serupa otomatis untuk semua komponen di `app/components/`.

## Catatan Nuxt: Auto-import, Prefix, Lazy, Global

### Auto-import dari `app/components/`

```bash
app/
--| components/
---| AppHeader.vue
---| AppFooter.vue
```

```vue
<!-- app/app.vue -->
<template>
  <div>
    <AppHeader />
    <NuxtPage />
    <AppFooter />
  </div>
</template>
```

- Semua file di `app/components/` **di-auto-import**: cukup dipakai di template, tidak perlu `import` maupun `components: {}`.
- **Nama mengikuti path** (`pathPrefix` default `true`) dengan penghapusan segmen duplikat: `base/foo/Button.vue` → `<BaseFooButton>`.
- Directory grouping dengan kurung `(` `)` dilewati: `base/(foo)/Button.vue` → `<BaseButton>`.
- Matikan penambahan prefix per direktori:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  components: [
    { path: '~/components', pathPrefix: false } // ~/components/Some/MyComponent.vue → <MyComponent>
  ]
})
```

- Nuxt 4: root direktori aplikasi adalah `app/` (berisi `app.vue`, `pages/`, `components/`, `composables/`, `utils/`, `layouts/`, `plugins/`), sedangkan `nuxt.config.ts`, `server/`, `public/`, `shared/` tetap di root proyek.

### Menonaktifkan auto-import komponen

```ts
// nuxt.config.ts — ekuivalen: components: { dirs: [] }
export default defineNuxtConfig({
  components: false
})
```

Resolusi schema Nuxt mengubah `false` menjadi `{ dirs: [] }`, sehingga `~/components` tidak lagi dipindai (komponen dari module tetap bisa terdaftar). Alternatif eksplisit: `components: { dirs: [] }`. Untuk menonaktifkan auto-import composables/utils: `imports: { autoImport: false }`.

### Lazy loading: prefix `Lazy`

```vue
<script setup lang="ts">
const show = ref(false)
</script>

<template>
  <div>
    <h1>Mountains</h1>
    <!-- dimuat sebagai chunk terpisah saat pertama dirender -->
    <LazyMountainsList v-if="show" />
    <button v-if="!show" @click="show = true">Show List</button>
  </div>
</template>
```

`Lazy` + strategi delayed hydration (`hydrate-on-visible`, `hydrate-on-idle`, `hydrate-on-interaction`, `hydrate-after`, `hydrate-when`, `hydrate-never`) berguna untuk komponen berat di bawah fold.

### Registrasi global via module & direktori global

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  components: [
    // seluruh direktori ini di-register sebagai global (satu chunk per komponen)
    { path: '~/components/global', global: true },
    '~/components'
  ]
})
```

- `~/components/global/` sudah global secara default (lihat default config `components`).
- Alternatif: akhiran nama file `.global.vue`, atau `global: true` per direktori.
- Untuk komponen tertentu saja, simpan di `~/components/global` atau pakai akhiran `.global.vue`.
- Library author memakai `addComponentsDir` / `addComponent` dari `@nuxt/kit`:

```ts
// modules/register-component.ts
import { addComponent, defineNuxtModule } from '@nuxt/kit'

export default defineNuxtModule({
  setup() {
    addComponent({
      name: 'MyAutoImportedComponent',
      export: 'MyComponent',
      filePath: 'my-npm-package'
    })
  }
})
```

Catatan: komponen global di Nuxt tetap dibuat sebagai **async chunk** masing-masing — jangan menyalahgunakannya untuk semua komponen.

### Dynamic components di Nuxt

```vue
<script setup lang="ts">
import { SomeComponent } from '#components'

const MyButton = resolveComponent('MyButton') // string literal, di-analisis statis
</script>

<template>
  <component :is="clickable ? MyButton : 'div'" />
  <component :is="SomeComponent" />
</template>
```

Import eksplisit dari `#components` lebih disukai daripada string name bila komponennya diketahui.

## Pitfall / Kesalahan Umum

### 1. Memakai komponen lokal di descendant

```vue
<!-- Parent.vue -->
<script setup>
import ChildList from './ChildList.vue'
</script>

<!-- ChildRow.vue (turunan, TIDAK punya registrasi) -->
<template>
  <!-- Warning: Failed to resolve component: ChildList -->
  <ChildList />
</template>
```

```vue
<!-- Fix: turunan mendaftarkan sendiri -->
<script setup>
import ChildList from './ChildList.vue'
</script>

<template>
  <ChildList />
</template>
```

Registrasi lokal memang scopes ke satu komponen. Bila memang harus tersebar luas, naikkan ke global registration / auto-import, atau lewatkan sebagai prop/slot.

### 2. Tag PascalCase dengan key registrasi kebab-case

```vue
<script>
import MyButton from './MyButton.vue'

export default {
  components: { 'my-button': MyButton }
}
</script>

<template>
  <!-- Gagal: lookup hanya mencoba "MyButton" — key "my-button" tidak dicoba
       untuk tag PascalCase -->
  <MyButton />
</template>
```

```vue
<template>
  <!-- Fix -->
  <my-button />
</template>
```

Aturan praktis: **daftarkan dengan PascalCase**, gunakan PascalCase di template (kecuali in-DOM template).

### 3. Recursive component tanpa base case

```vue
<!-- Loop.vue — tanpa kondisi berhenti -->
<script setup>
// ...
</script>

<template>
  <div>
    <Loop /> <!-- RangeError: Maximum call stack size exceeded -->
  </div>
</template>
```

```vue
<!-- Fix: selalu ada kondisi berhenti -->
<script setup>
defineProps({ node: Object, depth: { type: Number, default: 0 } })
</script>

<template>
  <div>
    <template v-if="depth < 3 && node.children">
      <Loop v-for="c in node.children" :key="c.id" :node="c" :depth="depth + 1" />
    </template>
  </div>
</template>
```

Vue tidak membatasi kedalaman rekursi sendiri; rekursi tanpa basa-basi langsung `RangeError: Maximum call stack size exceeded` (diverifikasi).

### 4. `<component <is></is>="'NamaKomponen'>" dari string dinamis

```vue
<script setup>
// Salah: Tidak di-resolve bila komponennya tidak terdaftar global
const name = 'MyButton'
</script>

<template>
  <component :is="name" />
</template>
```

```vue
<script setup>
// Fix A: pass definisi komponen
import MyButton from './MyButton.vue'
</script>

<template>
  <component :is="MyButton" />
</template>
```

```vue
<script setup>
// Fix B: registrasi global / auto-import + resolveComponent literal
import { resolveComponent } from 'vue'
const MyButton = resolveComponent('MyButton')
</script>
```

Catatan Nuxt: `resolveComponent` harus menerima string literal (di-analisis statis), bukan variabel.

### 5. `<KeepAlive include/exclude>` tidak pernah match

```vue
<template>
  <!-- Salah: include di-resolve terhadap name/__name komponen,
       bukan terhadap tag/kunci registrasi, dan bukan path file -->
  <KeepAlive include="views/UserCard.vue">
    <component :is="view" />
  </KeepAlive>
</template>
```

```vue
<script setup>
// Fix: pakai nama komponen yang sebenarnya
defineOptions({ name: 'UserCard' })
</script>

<template>
  <KeepAlive include="UserCard" :max="10">
    <component :is="view" />
  </KeepAlive>
</template>
```

`include` menerima string koma, RegExp (harus `v-bind`), atau array. Nama untuk SFC `<script setup>` di-infer dari filename, jadi rename file dapat memutus include/exclude yang lama.

### 6. Global registration dipanggil setelah mount / di scope salah

```js
// Salah: Komponen baru terdaftar setelah app me-render:
app.mount('#app')
app.component('LateComp', LateComp) // belum tentu terdeteksi untuk render berikutnya
```

```js
// Fix: daftarkan sebelum mount
app
  .component('LateComp', LateComp)
  .mount('#app')
```

Di Nuxt, registrasi global yang benar dilakukan lewat **Nuxt module / plugin** (`addComponent` dari `@nuxt/kit` atau direktori `global: true`), bukan dipanggil manual di dalam komponen halaman.

### 7. Nama self-reference tertimpa import

```vue
<!-- File: FooBar.vue -->
<script setup>
// Salah: Import ini menimpa self-reference: <FooBar/> kini merujuk ke
//    komponen LAIN, bukan file ini sendiri
import { FooBar } from './components'
</script>

<template>
  <FooBar />
</template>
```

```vue
<!-- Fix: alias agar keduanya jelas -->
<script setup>
import { FooBar as FooBarChild } from './components'
</script>

<template>
  <div>
    <FooBarChild />
    <FooBar /> <!-- tetap self-reference -->
  </div>
</template>
```

### 8. In-DOM template: PascalCase & self-closing tidak berfungsi

```html
<!-- Salah: Browser menurunkan tag ke huruf kecil; <MyComp /> tidak punya penutup -->
<div id="app">
  <MyComp />
</div>
```

```html
<!-- Fix: kebab-case + penutup eksplisit -->
<div id="app">
  <my-comp></my-comp>
</div>
```

Untuk kasus ini registrasikan dengan `app.component('MyComp', …)` (Vue tetap me-resolve tag kebab ke Pascal) dan tulis kebab-case di template (lihat [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals)).

## Perbandingan: Global vs Local vs Auto-import (Nuxt)

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Global (<code>
        app.component
      </code>
      
      )
    </th>
    
    <th>
      Local (<code>
        <script setup>
      </code>
      
       / <code>
        components
      </code>
      
      )
    </th>
    
    <th>
      Auto-import (Nuxt <code>
        components/
      </code>
      
      )
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Ketersediaan
    </td>
    
    <td>
      Seluruh app (di semua level)
    </td>
    
    <td>
      Komponen ini saja
    </td>
    
    <td>
      Seluruh app (di semua level)
    </td>
  </tr>
  
  <tr>
    <td>
      Cara deklarasi
    </td>
    
    <td>
      <code>
        app.component(name, comp)
      </code>
    </td>
    
    <td>
      <code>
        import
      </code>
      
       (+ <code>
        components
      </code>
      
       di Options API)
    </td>
    
    <td>
      Tidak perlu — cukup taruh file
    </td>
  </tr>
  
  <tr>
    <td>
      Tree-shaking
    </td>
    
    <td>
      Tidak (ikut bundle selalu)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya (hanya yang dipakai; <code>
        Lazy
      </code>
      
       untuk chunk terpisah)
    </td>
  </tr>
  
  <tr>
    <td>
      Dependency explicit
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Sangat
    </td>
    
    <td>
      Sedang (nama saja di template)
    </td>
  </tr>
  
  <tr>
    <td>
      Penamaan
    </td>
    
    <td>
      Bebas (string)
    </td>
    
    <td>
      Bebas (key <code>
        components
      </code>
      
      )
    </td>
    
    <td>
      Ikut path + <code>
        pathPrefix
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Descendants
    </td>
    
    <td>
      Tersedia
    </td>
    
    <td>
      Tidak tersedia
    </td>
    
    <td>
      Tersedia
    </td>
  </tr>
  
  <tr>
    <td>
      Type hint TS
    </td>
    
    <td>
      Perlu augmentasi <code>
        GlobalComponents
      </code>
    </td>
    
    <td>
      Otomatis dari import
    </td>
    
    <td>
      Otomatis (generated)
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Library/plugin, icon set, <code>
        <component :is="'Nama'">
      </code>
    </td>
    
    <td>
      Aplikasi Vue standar
    </td>
    
    <td>
      Proyek Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      Risiko utama
    </td>
    
    <td>
      Bundle bloat, bentrok nama
    </td>
    
    <td>
      Registrasi ulang di tiap file
    </td>
    
    <td>
      Nama panjang, import tidak terlihat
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
      Global register
    </td>
    
    <td>
      <code>
        app.component('MyComponent', MyComponent)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Chaining
    </td>
    
    <td>
      <code>
        app.component('A', A).component('B', B)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Register sebelum render
    </td>
    
    <td>
      <code>
        app.component(...).mount('#app')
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
        import ComponentA from './ComponentA.vue'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Local (Options API)
    </td>
    
    <td>
      <code>
        components: { ComponentA }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Key kebab (Options API)
    </td>
    
    <td>
      <code>
        components: { 'my-button': MyButton }
      </code>
      
       → tag <code>
        <my-button>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nama eksplisit
    </td>
    
    <td>
      <code>
        defineOptions({ name: 'CachedUserCard' })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nama eksplisit (Options API)
    </td>
    
    <td>
      <code>
        export default { name: 'CachedUserCard' }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Self-reference
    </td>
    
    <td>
      <code>
        <TreeItem />
      </code>
      
       di dalam <code>
        TreeItem.vue
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dynamic component
    </td>
    
    <td>
      <code>
        <component :is="Foo" />
      </code>
      
       / <code>
        <component :is="'Foo'" />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Resolve by name
    </td>
    
    <td>
      <code>
        resolveComponent('MyButton')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Namespaced
    </td>
    
    <td>
      <code>
        <Form.Input />
      </code>
      
       + <code>
        import * as Form
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      KeepAlive filter
    </td>
    
    <td>
      <code>
        <KeepAlive include="A,B" :exclude="/x/" :max="10">
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TS global typing
    </td>
    
    <td>
      <code>
        declare module 'vue' { interface GlobalComponents { ... } }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt disable auto-import
    </td>
    
    <td>
      <code>
        components: false
      </code>
      
       (atau <code>
        components: { dirs: [] }
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt global dir
    </td>
    
    <td>
      <code>
        { path: '~/components/global', global: true }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt lazy
    </td>
    
    <td>
      <code>
        <LazyMountainsList />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt explicit import
    </td>
    
    <td>
      <code>
        import { NuxtLink } from '#components'
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Gunakan <script setup> + import** — Paling simpel dan tree-shaking friendly.
2. **Pakai PascalCase untuk nama komponen dan key registrasi** — Lebih mudah dibaca, di-import, dan melayani dua gaya tag.
3. **Hindari global registration untuk production** — Kecuali komponen benar-benar dipakai di banyak tempat (contoh: Button, Icon) atau memang bagian dari library.
4. **Gunakan global untuk shared/common components** — Agar tidak perlu import berulang di banyak file (di Nuxt, capai ini dengan auto-import, bukan `app.component` manual).
5. **Selalu sediakan kondisi berhenti pada komponen rekursif** — Tanpa base case langsung stack overflow.
6. **Samakan name dengan kebutuhan KeepAlive/DevTools** — `defineOptions({ name })` bila nama file tidak stabil atau tidak cocok dengan `include`.
7. **Untuk <component :is> dengan string, pastikan registrasi global tersedia** — Kalau bisa, pass definisi komponen (import) alih-alih string.
8. **Di Nuxt, biarkan app/components/ bekerja** — Hanya aktifkan `global: true` untuk komponen yang memang butuh string name; gunakan prefix `Lazy` untuk komponen berat.
9. **Library author: daftarkan lewat plugin/module + augmentasi GlobalComponents** — Registrasi global tanpa augmentasi TS membuat konsumen kehilangan type hints.
10. **Bila warning Failed to resolve component muncul, periksa urutan lookup** — tag vs key registrasi vs import vs posisi file direktori (Nuxt path prefix).

## Sumber

- [https://vuejs.org/guide/components/registration](https://vuejs.org/guide/components/registration) — global vs local, `app.component()`, `components` option, alasan tree-shaking/dependency, aturan casing PascalCase vs kebab-case
- [https://vuejs.org/api/sfc-spec](https://vuejs.org/api/sfc-spec) — automatic name inference dari filename (dev warning, DevTools, recursive self-reference) dan prioritasnya terhadap import
- [https://vuejs.org/api/sfc-script-setup](https://vuejs.org/api/sfc-script-setup) — recursive & namespaced components, dynamic components via `:is`, aturan `<script setup>` expose top-level bindings
- [https://vuejs.org/api/built-in-special-elements](https://vuejs.org/api/built-in-special-elements) — `<component :is>` sebagai meta component (string name vs definisi komponen vs elemen HTML)
- [https://vuejs.org/guide/built-ins/keep-alive](https://vuejs.org/guide/built-ins/keep-alive) — `include`/`exclude` di-match terhadap `name` option, inferensi nama `<script setup>` sejak 3.2.34, `max`
- [https://vuejs.org/guide/typescript/composition-api](https://vuejs.org/guide/typescript/composition-api) — `defineComponent` untuk inferensi tanpa `<script setup>`, pola augmentasi tipe global
- [https://nuxt.com/docs/4.x/directory-structure/app/components](https://nuxt.com/docs/4.x/directory-structure/app/components) — penamaan berbasis path & `pathPrefix`, grouping `(dir)`, `global`/`.global.vue`, prefix `Lazy`, delayed hydration, `resolveComponent`, `#components`, `addComponent` untuk library author
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — auto-import komponen dari `~/components`, `#imports`, `imports.autoImport`, `components.dirs`
