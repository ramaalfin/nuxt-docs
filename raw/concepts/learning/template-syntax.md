# Template Syntax

> 

## Template Syntax

> **Urutan baca**: #1, #8 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 3. Templates (#1) & 9. Forms Handling (#8).
> Sebelumnya: — (awal) · Berikutnya: #2 components → [component-registration](/concepts/learning/component-registration) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa perlu template, tidak langsung tulis DOM seperti jQuery?**
Bayangkan 5 orang di satu tim menulis update halaman dengan gaya masing-masing —
ada yang `querySelector`, ada yang innerHTML — hasilnya sulit dirawat. Dengan
template, teman-teman cukup mendeskripsikan *seperti apa* tampilannya bergantung
data; Vue yang mengurus DOM-nya. Itulah standarisasi yang dibawa framework
(lihat [vue-progressive-framework](/concepts/learning/vue-progressive-framework)). Template Vue tetap HTML valid —
seperti HTML biasa, hanya saja ada `{{ }}` dan `v-*` sebagai jembatan data.

**Praktik dulu, baru teori** (cara belajar di kelas [tutorial-vuejs-dasar-pzn](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/tutorial-vuejs-dasar-pzn.md)):
simpan cuplikan ini sebagai `App.vue`, jalankan `npm run dev`, lalu ketik di
input-nya — lihat tampilannya berubah sendiri tanpa kita menyentuh DOM:

```vue
<script setup>
import { ref } from 'vue' // di Nuxt baris ini tidak perlu (auto-import)
const nama = ref('teman-teman')
</script>

<template>
  <h1>Halo, {{ nama }}!</h1>
  <input v-model="nama">
</template>
```

Setelah cobalah, baru baca urutan di bawah: teks → HTML mentah → attribute →
ekspresi → directive → class/style. Tiap bagian dibuka pertanyaan "kenapa"
dulu, teknisnya menyusul.

Vue memakai template berbasis HTML: teman-teman menulis markup seperti HTML
biasa, lalu Vue menghubungkannya ke data komponen. Semua template Vue adalah
HTML valid yang bisa di-parse browser — tidak ada bahasa baru yang harus
dihafal di luar `{{ }}` dan `v-*`.

Di balik layar, Vue mengompilasi template menjadi JavaScript yang highly-optimized. Digabung dengan reactivity system, Vue bisa menentukan jumlah component minimal yang harus di-re-render dan jumlah DOM manipulations minimal saat app state berubah. Karena itu template mendapat **compile-time optimizations** (hoisting, patch flags) yang tidak dimiliki render function mentah — lihat [template-compilation](/concepts/learning/template-compilation).

## 1. Text Interpolation

**Kenapa cukup tulis {{ nilai }} — tanpa document.getElementById?**
Karena Vue menganggap isi kurung kurawal itu *ekspresi yang hidup*: nilainya
dihitung ulang setiap data berubah, hasilnya mengisi teks di layar. Inilah
cara paling dasar menampilkan data:

```vue
<script setup>
import { ref } from 'vue'

const msg = ref('Hello Vue 3!')
const count = ref(42)
</script>

<template>
  <span>Message: {{ msg }}</span>

  <!-- JavaScript expressions -->
  <p>{{ count + 1 }}</p>
  <p>{{ ok ? 'YES' : 'NO' }}</p>
  <p>{{ message.split('').reverse().join('') }}</p>
  <p>{{ count > 0 ? 'Positive' : 'Zero' }}</p>
</template>
```

### Rules: Expression vs Statement

```text
✅ Diperbolehkan (Expression):
   {{ number + 1 }}
   {{ ok ? 'YES' : 'NO' }}
   {{ message.split('').reverse().join('') }}
   {{ toTitleDate(date) }}
   {{ items.length }}

❌ TIDAK Diperbolehkan (Statement):
   {{ var a = 1 }}
   {{ if (ok) { return message } }}
   {{ console.log('debug') }}
```

> **Test:** Jika bisa digunakan setelah `return`, itu expression.

### Function Calls

```vue
<time :title="toTitleDate(date)" :datetime="date">
  {{ formatDate(date) }}
</time>
```

> Functions dipanggil **setiap kali component update** — jangan ada side effects.

## 2. Raw HTML

**Kenapa {{ rawHtml }} menampilkan tag-nya mentah, bukan merender-nya?**
Karena Vue sengaja memperlakukan isi `{{ }}` sebagai **plain text** — dan itu
perlindungan pertama terhadap XSS. Kalau yang diinginkan benar-benar HTML
mentah (dari sumber terpercaya), pintunya ada satu: `v-html`:

```vue
<script setup>
const rawHtml = ref('<span style="color: red">Red text</span>')
</script>

<template>
  <!-- ✅ Plain text -->
  <p>Text interpolation: {{ rawHtml }}</p>

  <!-- ✅ HTML rendered -->
  <p>Directives: <span v-html="rawHtml"></span></p>
</template>
```

### ⚠️ Security Warning

`v-html` bisa menyebabkan **XSS attacks**. Hanya gunakan untuk trusted content, **jangan** untuk user-generated content.

Perlindungan bawaan Vue (dari [Security — Vue.js Guide](https://vuejs.org/guide/best-practices/security)):

- Konten di text interpolation dan dynamic attribute bindings **di-escape otomatis** memakai API browser native (`textContent`, `setAttribute`) — `<script>` menjadi `&lt;script&gt;`, jadi script injection dicegah.
- `v-html` adalah lubang yang disengaja: HTML di-insert mentah tanpa escaping. Render function equivalent: `h('div', { innerHTML: ... })` / `<div innerHTML={...}>` di JSX — sama berbahayanya.
- Bahaya lain yang mirip: **URL injection** (`:href="userProvidedUrl"` dengan `javascript:`) — sanitasi URL harus di backend sebelum disimpan ke database; **style injection** (`:style="userProvidedStyles"` → clickjacking) — batasi ke object syntax per properti yang aman; **JavaScript injection** (binding user input ke `onclick`, `onfocus`, dll) — jangan lakukan.
- Vue **mencegah** render `<style>{{ userProvidedStyles }}</style>` di dalam template.
- Rule No.1: **jangan pernah pakai konten tidak terpercaya sebagai template** (`template: '<div>' + userProvidedString + '</div>'`) — template dikompilasi jadi JavaScript, eksekusinya setara arbitrary code execution.
- Di SSR, output `v-html` ikut ter-serialize ke halaman — payload XSS bisa terparsing bahkan sebelum runtime jalan.

Detail soal directive `v-html` ada di [template-directives](/concepts/learning/template-directives).

## 3. Attribute Binding (`v-bind`)

**Kenapa mustache tidak boleh di dalam attribute?**
Karena attribute butuh *nilai*, bukan potongan markup — `<div id="{{ x }}">`
akan menghasilkan attribute literal berisi `{{ x }}` (browser tidak meng-compile
template). Jembatannya adalah `v-bind`, dengan shorthand `:` yang jauh lebih
sering dipakai:

```vue
<template>
  <!-- Full syntax -->
  <div v-bind:id="dynamicId"></div>

  <!-- Shorthand (recommended) -->
  <img :src="imageUrl" :alt="imageAlt">
  <button :disabled="isDisabled">Click</button>
</template>
```

### Boolean Attributes

```vue
<template>
  <!-- true  → attribute rendered -->
  <!-- false → attribute removed -->
  <button :disabled="isDisabled">Button</button>
</template>
```

### Same-name Shorthand (Vue 3.4+)

```vue
<template>
  <!-- Sama dengan :id="id" -->
  <div :id></div>

  <!-- Juga bisa -->
  <div v-bind:id></div>
</template>
```

### Binding Multiple Attributes

```vue
<script setup>
const attrs = {
  id: 'container',
  class: 'wrapper',
  style: 'background-color: green'
}
</script>

<template>
  <!-- v-bind tanpa argument = bind semua properties -->
  <div v-bind="attrs"></div>
</template>
```

### `null` / `undefined` Behavior

```text
null      → attribute removed
undefined → attribute removed
false     → attribute removed (boolean)
true      → attribute rendered
""        → attribute rendered (empty string)
```

### Modifiers `v-bind` (dari API Built-in Directives)

<table>
<thead>
  <tr>
    <th>
      Modifier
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
        .camel
      </code>
    </td>
    
    <td>
      Konversi nama attribute kebab-case → camelCase (untuk in-DOM template, mis. <code>
        viewBox
      </code>
      
       pada SVG)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .prop
      </code>
    </td>
    
    <td>
      Paksa binding di-set sebagai <strong>
        DOM property
      </strong>
      
      , bukan attribute (Vue default memakai operator <code>
        in
      </code>
      
      : jika key ada sebagai property, dipakai sebagai property)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .attr
      </code>
    </td>
    
    <td>
      Paksa binding di-set sebagai DOM attribute
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .
      </code>
    </td>
    
    <td>
      Shorthand dari <code>
        .prop
      </code>
      
       — <code>
        <div :someProperty.prop="obj">
      </code>
      
       ≡ <code>
        <div .someProperty="obj">
      </code>
    </td>
  </tr>
</tbody>
</table>

```vue
<template>
  <!-- in-DOM template: browser menurunkan huruf besar, jadi camelCase butuh .camel -->
  <svg :view-box.camel="viewBox"></svg>

  <!-- memaksa sebagai property (relevan untuk custom elements) -->
  <my-element :some-property.prop="obj"></my-element>
</template>
```

`.camel` tidak diperlukan bila template di-precompile lewat build step (SFC). Binding ke component prop tetap harus mengikuti prop yang dideclare di child — lihat [props](/concepts/learning/props) dan [fallthrough-attributes](/concepts/learning/fallthrough-attributes) (`v-bind="$props"`, `v-bind="$attrs"`).

## 4. JavaScript Expressions

**Kenapa di dalam {{ }} boleh ada kode JavaScript?**
Karena yang dibutuhkan adalah *nilai hasil hitung*, bukan perintah — ekspresi
seperti `count + 1` atau `ok ? 'YES' : 'NO'` menghasilkan satu nilai dan aman
dihitung ulang berkali-kali. Vue mendukung **full JavaScript expressions** di
semua data bindings:

```vue
<template>
  <!-- Arithmetic -->
  {{ number + 1 }}

  <!-- Ternary -->
  {{ ok ? 'YES' : 'NO' }}

  <!-- Method calls -->
  {{ message.split('').reverse().join('') }}

  <!-- Template literals -->
  <div :id="`list-${id}`"></div>

  <!-- Property access -->
  {{ user.name }}

  <!-- Optional chaining -->
  {{ user?.address?.city }}
</template>
```

### Limited Globals Access

Template expressions **sandboxed** — hanya bisa akses globals terbatas:

```text
✅ Tersedia: Math, Date, parseInt, parseFloat, isNaN, ...
❌ Tidak tersedia: window, document, console
   (kecuali ditambahkan ke app.config.globalProperties)
```

Daftar globals dibatasi oleh *globals allow list* di source Vue (`globalsAllowList.ts`). Untuk menambah global (mis. `$http` dari plugin), daftarkan lewat `app.config.globalProperties` — tipenya diperluas dengan module augmentation `ComponentCustomProperties`, lihat [global-properties](/concepts/learning/global-properties).

## 5. Directives

**Kenapa ada simbol v- di mana-mana?**
Karena Vue butuh pembeda yang jelas antara atribut untuk browser (yang statis)
dan instruksi untuk Vue (yang reaktif). Directives adalah special attributes
dengan prefix `v-`:

```vue
<template>
  <!-- v-if: conditional rendering -->
  <p v-if="seen">Now you see me</p>

  <!-- v-on: event handling -->
  <button @click="doSomething">Click</button>

  <!-- v-bind: attribute binding -->
  <a :href="url">Link</a>
</template>
```

### Arguments

Directive bisa menerima argument setelah tanda `:`:

```vue
<template>
  <!-- v-bind:argument -->
  <a v-bind:href="url">Link</a>
  <a :href="url">Link</a>

  <!-- v-on:argument -->
  <a v-on:click="doSomething">Click</a>
  <a @click="doSomething">Click</a>
</template>
```

### Dynamic Arguments

Argument bisa dibuat dinamis dengan `[ ]`:

```vue
<template>
  <!-- Dynamic attribute name -->
  <a :[attributeName]="url">Link</a>

  <!-- Dynamic event name -->
  <a @[eventName]="doSomething">Click</a>
</template>
```

### Dynamic Argument Constraints

```text
✅ Nilai harus string (atau null untuk remove binding)
❌ Tidak boleh spasi atau quotes di expression
   <a :['foo' + bar]="value"> → ⚠️ Warning
```

### Modifiers

Postfix dengan `.` untuk special behavior:

```vue
<template>
  <!-- .prevent: event.preventDefault() -->
  <form @submit.prevent="onSubmit">...</form>

  <!-- .stop: event.stopPropagation() -->
  <div @click.stop="handleClick">...</div>

  <!-- .once: listener sekali -->
  <button @click.once="handleClick">Click once</button>

  <!-- Key modifiers -->
  <input @keyup.enter="submit">
  <input @keyup.esc="cancel">
</template>
```

Semua varian directive built-in (termasuk `v-model`, `v-if`, `v-for`, `v-show`) dibahas lengkap di [template-directives](/concepts/learning/template-directives); cara menulis directive sendiri di [custom-directives](/concepts/learning/custom-directives).

## Directive Syntax Diagram

```text
v-bind:argument.modifier="expression"
│     │         │         │
│     │         │         └─ JavaScript expression (value)
│     │         └─ Modifier (optional)
│     └─ Argument (optional)
└─ Directive name

Contoh:
:href="url"           → v-bind + href + url
@click.stop="handler" → v-on + click + .stop + handler
:[attr]="val"         → v-bind + dynamic argument + val
```

## 6. Class and Style Binding

**Kenapa class dan style diperlakukan istimewa?**
Karena dua attribute ini paling sering berubah mengikuti data — dan menulisnya
sebagai string concatenation (`'badge-' + type`) rawan salah dan sulit dibaca.
Maka Vue mengizinkan expression berupa **object** atau **array** untuk keduanya
(hasil normalisasi di-merge ke attribute yang sama):

### 6.1 String (Cara Biasa)

```vue
<template>
  <div :class="'badge-' + type"></div>
  <div :style="'color: ' + activeColor + '; font-size: ' + size + 'px'"></div>
</template>
```

Valid, tapi tidak disarankan untuk kasus non-trivial — pakai object/array syntax di bawah.

### 6.2 Class — Object Syntax

```vue
<script setup>
import { ref, reactive, computed } from 'vue'

const isActive = ref(true)
const hasError = ref(false)

// object statis (bisa juga reactive)
const classObject = reactive({
  active: true,
  'text-danger': false
})

// pola paling umum: computed yang mengembalikan object
const error = ref(null)
const computedClassObject = computed(() => ({
  active: isActive.value && !error.value,
  'text-danger': error.value && error.value.type === 'fatal'
}))
</script>

<template>
  <!-- inline object: truthiness isActive menentukan keberadaan class 'active' -->
  <div class="static" :class="{ active: isActive, 'text-danger': hasError }"></div>
  <!-- render awal: <div class="static active">
       bila hasError → true: class="static active text-danger" -->

  <!-- object dari variable -->
  <div :class="classObject"></div>

  <!-- object dari computed -->
  <div :class="computedClassObject"></div>
</template>
```

Kunci object boleh apa pun, termasuk yang mengandung spasi/tanda hubung — tulis dengan quotes: `:class="{ 'text-danger': hasError }"`. Key dengan titik (mis. tailwind `hover:text-blue-500`) juga wajib quotes.

### 6.3 Class — Array Syntax

```vue
<script setup>
import { ref } from 'vue'
const activeClass = ref('active')
const errorClass = ref('text-danger')
const isActive = ref(true)
</script>

<template>
  <!-- daftar class -->
  <div :class="[activeClass, errorClass]"></div>
  <!-- render: class="active text-danger" -->

  <!-- kondisi pakai ternary -->
  <div :class="[isActive ? activeClass : '', errorClass]"></div>

  <!-- object syntax di dalam array (lebih ringkas untuk banyak kondisi) -->
  <div :class="[{ [activeClass]: isActive }, errorClass]"></div>
</template>
```

### 6.4 Class — Component & Fallthrough Merge

- `class` (statis maupun `:class`) pada component dengan **single root element** di-merge ke root element tersebut:

```vue
<!-- child: <p class="foo bar">Hi!</p> -->
<MyComponent class="baz boo" />
<MyComponent :class="{ active: isActive }" />
<!-- hasil: <p class="foo bar baz boo">…</p> / <p class="foo bar active">…</p> -->
```

- Component dengan **multiple root element**: class tidak otomatis sampai ke mana pun. Pilih elemen penerima lewat `$attrs.class`:

```vue
<!-- child template -->
<p :class="$attrs.class">Hi!</p>
<span>This is a child component</span>
```

Detail mekanisme attribute inheritance: [fallthrough-attributes](/concepts/learning/fallthrough-attributes).

### 6.5 Style — Object Syntax

```vue
<script setup>
import { ref, reactive } from 'vue'
const activeColor = ref('red')
const fontSize = ref(30)

const styleObject = reactive({
  color: 'red',
  fontSize: '30px'
})
</script>

<template>
  <!-- camelCase (disarankan) -->
  <div :style="{ color: activeColor, fontSize: fontSize + 'px' }"></div>

  <!-- kebab-case juga diterima -->
  <div :style="{ 'font-size': fontSize + 'px' }"></div>

  <!-- bind object style langsung (template lebih bersih) -->
  <div :style="styleObject"></div>

  <!-- :style bisa digabung dengan style statis — di-merge -->
  <h1 style="color: red" :style="'font-size: 1em'">hello</h1>
  <!-- hasil: style="color: red; font-size: 1em;" -->
</template>
```

Nilai `null` / `undefined` pada key style berarti **menghapus** properti style tersebut (berbeda dengan string style, yang diganti total).

### 6.6 Style — Array Syntax

```vue
<template>
  <!-- object-array di-merge ke element yang sama -->
  <div :style="[baseStyles, overridingStyles]"></div>
</template>
```

Urutan merge: object paling kanan menang bila ada key kembar.

### 6.7 CSS Custom Properties (`--var`)

Vue 3 menulis key yang diawali `--` memakai `style.setProperty()`, jadi **custom properties bisa langsung di-bind lewat :style** (pada Vue 2 hal ini tidak bekerja):

```vue
<script setup>
import { ref } from 'vue'
const color = ref('#42b883')
const size = ref('16px')
</script>

<template>
  <div :style="{ '--main-color': color, '--main-size': size + 'px' }">
    <!-- di CSS: color: var(--main-color); font-size: var(--main-size); -->
  </div>

  <!-- CSS var lain di tempat lain di style yang sama -->
  <button :style="{ '--brand': brandColor, color: '#fff' }">Go</button>
</template>
```

Catatan:

- Nama custom property **harus** ditulis kebab-case persis seperti di CSS (`--main-color`), bukan camelCase.
- Nilai boleh memakai akhiran `!important` — Vue memecah value itu dan memanggil `setProperty(name, value, 'important')`.
- Saat SSR, helper `useCssVars` ikut meng-apply CSS vars ke element yang dirender server supaya cocok saat hydration. Interaksi `v-show` dengan `display` di `:style` juga ditangani runtime: saat element sedang disembunyikan, `display: none` dari `v-show` lebih diutamakan.

### 6.8 Auto-prefixing

Saat kamu menulis properti CSS yang butuh vendor prefix, Vue menambahkan prefix secara otomatis dengan **mengecek di runtime** properti mana yang didukung browser (daftar yang dicoba: `Webkit`, `Moz`, `ms`, lalu nama asli; hasilnya di-cache):

```vue
<template>
  <!-- tulis tanpa prefix: -->
  <div :style="{ transition: 'all .3s', userSelect: 'none' }"></div>
</template>
```

```text
Properti yang sudah didukung tanpa prefix → dipakai apa adanya (mis. transition)
Properti yang butuh prefix → dicoba berurutan:
  nama asli → WebkitX → MozX → msX (hasilnya di-cache per nama)
```

Kamu tidak perlu menulis `-webkit-transition` manual.

### 6.9 Multiple Values per Properti

Satu properti boleh diberi array nilai (prefixed) — browser akan memakai **nilai terakhir yang didukung**:

```vue
<template>
  <div :style="{ display: ['-webkit-box', '-ms-flexbox', 'flex'] }"></div>
  <!-- browser modern → display: flex -->
</template>
```

## 7. Catatan TypeScript

- **Type-check template**: Vite dev server hanya melakukan transpilation, **bukan type-check**. Untuk memeriksa ekspresi template jalankan [`vue-tsc`](https://github.com/vuejs/language-tools) (wrapper `tsc` untuk SFC) di CI/atau `vite-plugin-checker` di dev. Volar (`@vue/language-tools`) mengecek ekspresi `{{ }}`, argument `:prop`, dan handler `@event` terhadap tipe `setup()` / `defineProps` / `defineEmits`.
- **Globals di template**: property global (`this.$http` dsb.) diperluas lewat module augmentation:

```ts
// types/plugins.d.ts
export {} // wajib agar file dianggap module

declare module 'vue' {
  interface ComponentCustomProperties {
    $http: typeof axios
    $translate: (key: string) => string
  }
}
```

(lihat [global-properties](/concepts/learning/global-properties)).

- **Same-name shorthand** (`<div :id>`) bekerja dengan tipe yang di-infer Volar sama seperti `:id="id"`; tersedia sejak **Vue 3.4**.
- **v-bind="objectOfAttrs"** — key object tidak di-check statis terhadap atribut element; bila butuh type safety per atribut, bind eksplisit satu per satu.
- **class / style object** cukup ditulis sebagai object literal biasa; Volar memeriksa bahwa value-nya string/string<span>



</span>

/number.

## 8. Catatan Nuxt / SSR

Di Nuxt, sebagian besar import di template **tidak perlu ditulis**:

- **Components**: semua file di `app/components/` (atau `~/components`) di-auto-import — cukup `<MyCard />` tanpa `import`.
- **Composables & Vue APIs**: `ref`, `computed`, `useFetch`, `useState`, dsb. di-auto-import oleh Nuxt; `ref(1)` bisa langsung dipakai di `<script setup>` dan template tanpa `import { ref } from 'vue'`.
- Import eksplisit tetap mungkin lewat alias `#imports`: `import { computed, ref } from '#imports'`.
- Matikan dengan `imports.autoImport: false` di `nuxt.config` (import manual via `#imports` tetap bisa), atau `imports.scan: false` untuk menonaktifkan scan folder sendiri sambil mempertahankan API framework.
- **Auto-imported components/composables hanya dipakai yang terpakai di production code** (bukan deklarasi global yang membengkak bundle).
- Caveat dari dokumen Nuxt: ref/computed yang bukan top-level di template **tidak otomatis di-unwrap** (aturan unwrap Vue untuk non-top-level refs) — bungkus dalam `computed` bila perlu.
- Directive built-in (`v-if`, `v-bind`, `v-model`, …) selalu tersedia — itu bagian dari runtime Vue, bukan hasil auto-import; auto-import Nuxt hanya menyangkut components/composables/functions. Catatan SSR per directive: [template-directives](/concepts/learning/template-directives).
- Template Nuxt sudah di-compile saat build → `v-cloak` (yang hanya berguna pada no-build-step setup) biasanya tidak diperlukan.

## Praktik di AskVue (konteks nyata)

Materi ini bukan teori di atas kertas — di proyek AskVue dipakai tiap hari:

- **v-model textarea prompt** (`app/pages/chat.vue`) = bagian #8 input-bindings;
Enter kirim / Shift+Enter newline di `ChatInput.vue`
- **:class sidebar & status streaming** — kondisi aktif/topik sedang dibuka
- **:disabled saat streaming** + label "Mengetik…" — boolean attribute binding
- **:src/:href dinamis** di daftar topik dan artikel
- Sanitasi `v-html` jawaban markdown dengan DOMPurify — praktik langsung dari
bagian #2 (XSS) di halaman ini

Peta lengkap 82 topik: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) · tontonan pendamping:
[tutorial-vuejs-dasar-pzn](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/tutorial-vuejs-dasar-pzn.md) (bagian text interpolation & directives).

## Pitfall / Kesalahan Umum

### 1. Mustache di dalam HTML attribute

```vue
<!-- ❌ Salah: attribute-nya literal, tidak di-compile -->
<div id="{{ dynamicId }}"></div>

<!-- ✅ Fix: v-bind -->
<div :id="dynamicId"></div>
```

### 2. `v-html` untuk konten user (XSS)

```vue
<!-- ❌ Salah: <img src=x onerror="..."> dari user langsung dieksekusi -->
<div v-html="userComment"></div>

<!-- ✅ Fix: text interpolation, atau sanitasi dulu -->
<div>{{ userComment }}</div>
<div v-html="DOMPurify.sanitize(userComment)"></div>
```

### 3. Statement di dalam expression

```vue
<!-- ❌ Salah: statement & flow control tidak valid -->
{{ var a = 1 }}
{{ if (ok) { return message } }}
<p @click="const x = 1; alert(x)">…</p>

<!-- ✅ Fix: expression / ternary / method -->
{{ ok ? message : fallback }}
```

> Test cepat: kalau bisa diletakkan setelah `return`, itu expression. Untuk banyak statement, pindahkan ke method.

### 4. Dynamic argument melanggar batasan sintaks/nilai

```vue
<!-- ❌ Salah: spasi & quote tidak valid di nama attribute → compiler warning -->
<a :['foo' + bar]="value">…</a>

<!-- ❌ Salah: nilai non-string (kecuali null) → runtime warning -->
<a :[42]="value">…</a>

<!-- ❌ Salah di in-DOM template: browser menurunkan huruf besar
      :[someAttr] → :[someattr]; property 'someAttr' tidak ditemukan -->
<a :[someAttr]="value">…</a>

<!-- ✅ Fix: pakai computed property untuk ekspresi kompleks,
      dan pastikan nilai dynamic arg berupa string (null = hapus binding) -->
<a :[resolvedAttr]="value">…</a>
```

SFC tidak terkena penurunan huruf besar; batasan ini hanya untuk in-DOM template.

### 5. Class/style tidak sampai karena fallthrough multi-root

```vue
<!-- ❌ Salah: component punya 2 root element → class jatuh tanpa tujuan -->
<MyComp class="highlight" />

<!-- ✅ Fix: pilih elemen penerima secara eksplisit (di child) -->
<template>
  <p :class="$attrs.class">first</p>
  <span>second</span>
</template>
```

Single root aman — class otomatis di-merge. Detail: [fallthrough-attributes](/concepts/learning/fallthrough-attributes).

### 6. Same-name shorthand dipakai di Vue < 3.4

```vue
<!-- ❌ Vue < 3.4: same-name shorthand belum ada; :id tanpa value
      di-compile sebagai binding tanpa expression (nilainya null),
      jadi attribute tidak ter-binding ke `id` — bukan same-name shorthand -->
<div :id></div>

<!-- ✅ Fix (versi lama): tulis eksplisit -->
<div :id="id"></div>
```

Fitur ini baru ada di **Vue 3.4+**. Di Nuxt, cek versi `vue` di lockfile sebelum memakainya.

### 7. Mengakses `window` / `document` / `console` dari template

```vue
<!-- ❌ Salah: globals di luar allow list tidak terdefinisi di template -->
<p>{{ window.innerWidth }}</p>

<!-- ✅ Fix: hitung di script (setup), tampilkan hasilnya -->
<script setup>
import { ref, onMounted } from 'vue'
const width = ref(0)
onMounted(() => { width.value = window.innerWidth })
</script>

<template>
  <p>{{ width }}</p>
</template>
```

Bila memang butuh global untuk semua template (mis. `$http`), daftarkan ke `app.config.globalProperties` + augmentasi `ComponentCustomProperties` — [global-properties](/concepts/learning/global-properties).

### 8. Side effect di dalam binding expression

```vue
<!-- ❌ Salah: fungsi di expression dipanggil SETIAP component update -->
<p>{{ trackAnalytics(page) }}</p>

<!-- ✅ Fix: jalankan di watcher/lifecycle, tampilkan nilai murni -->
<script setup>
watch(page, (p) => trackAnalytics(p), { immediate: true })
</script>
```

## Perbandingan

### Teks: interpolation vs `v-text` vs `v-html`

<table>
<thead>
  <tr>
    <th>
      Cara
    </th>
    
    <th>
      Mekanisme
    </th>
    
    <th>
      Escape HTML
    </th>
    
    <th>
      Risiko XSS
    </th>
    
    <th>
      Fleksibilitas
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        {{ }}
      </code>
    </td>
    
    <td>
      Text interpolation (di-compile ke text node)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Aman
    </td>
    
    <td>
      Bisa dicampur teks statis
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-text
      </code>
    </td>
    
    <td>
      Set <code>
        textContent
      </code>
      
      , menimpa seluruh children
    </td>
    
    <td>
      Ya (jadi text)
    </td>
    
    <td>
      Aman
    </td>
    
    <td>
      Hanya satu teks tunggal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-html
      </code>
    </td>
    
    <td>
      Set <code>
        innerHTML
      </code>
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
    </td>
    
    <td>
      Tinggi bila tidak trusted
    </td>
    
    <td>
      Bisa markup, tapi sintaks Vue tidak di-compile
    </td>
  </tr>
</tbody>
</table>

(Rincian: [template-directives](/concepts/learning/template-directives) bagian `v-text` / `v-html`.)

### `v-bind` bertanda vs object vs same-name shorthand

<table>
<thead>
  <tr>
    <th>
      Fitur
    </th>
    
    <th>
      Syntax
    </th>
    
    <th>
      Contoh
    </th>
    
    <th>
      Kapan pakai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        v-bind
      </code>
      
       + argument
    </td>
    
    <td>
      <code>
        :attr="value"
      </code>
      
       / <code>
        v-bind:attr="value"
      </code>
    </td>
    
    <td>
      <code>
        :href="url"
      </code>
    </td>
    
    <td>
      Default; satu attribute dinamis
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-bind
      </code>
      
       object
    </td>
    
    <td>
      <code>
        v-bind="objectOfAttrs"
      </code>
    </td>
    
    <td>
      <code>
        v-bind="{ id, class, style }"
      </code>
    </td>
    
    <td>
      Banyak attribute sekaligus (mis. <code>
        $attrs
      </code>
      
      , <code>
        $props
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Same-name shorthand
    </td>
    
    <td>
      <code>
        :attr
      </code>
      
       (tanpa value)
    </td>
    
    <td>
      <code>
        <div :id>
      </code>
    </td>
    
    <td>
      Value punya nama sama dengan attribute (Vue 3.4+)
    </td>
  </tr>
  
  <tr>
    <td>
      Modifiers
    </td>
    
    <td>
      <code>
        :prop.prop
      </code>
      
       / <code>
        .attr
      </code>
      
       / <code>
        .camel
      </code>
    </td>
    
    <td>
      <code>
        :value.prop
      </code>
    </td>
    
    <td>
      Paksa DOM property / attribute / camelCase
    </td>
  </tr>
</tbody>
</table>

### Template vs Render Function

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Template
    </th>
    
    <th>
      Render function / JSX
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sintaks
    </td>
    
    <td>
      HTML-based, declaratif
    </td>
    
    <td>
      JavaScript imperatif (<code>
        h()
      </code>
      
       / JSX)
    </td>
  </tr>
  
  <tr>
    <td>
      Optimasi
    </td>
    
    <td>
      Compile-time: static hoisting, patch flags, tree-shaking VNode
    </td>
    
    <td>
      Tidak dapat compile-time optimization
    </td>
  </tr>
  
  <tr>
    <td>
      Fleksibilitas
    </td>
    
    <td>
      Terbatas pada fitur directive
    </td>
    
    <td>
      Full power JS (programmatic, dynamic structure)
    </td>
  </tr>
  
  <tr>
    <td>
      Type-check
    </td>
    
    <td>
      Di-check Volar (<code>
        vue-tsc
      </code>
      
      )
    </td>
    
    <td>
      Di-check <code>
        tsc
      </code>
      
       biasa
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan pakai
    </td>
    
    <td>
      99% kasus; component UI
    </td>
    
    <td>
      Library tingkat rendah, tree yang sangat dinamis
    </td>
  </tr>
  
  <tr>
    <td>
      Referensi
    </td>
    
    <td>
      <a href="/concepts/learning/template-compilation">
        template-compilation
      </a>
    </td>
    
    <td>
      <a href="/concepts/learning/template-compilation">
        template-compilation
      </a>
      
       bagian render function
    </td>
  </tr>
</tbody>
</table>

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      Feature
    </th>
    
    <th>
      Syntax
    </th>
    
    <th>
      Contoh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Text Interpolation
    </td>
    
    <td>
      <code>
        {{ }}
      </code>
    </td>
    
    <td>
      <code>
        {{ message }}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Raw HTML
    </td>
    
    <td>
      <code>
        v-html
      </code>
    </td>
    
    <td>
      <code>
        <span v-html="rawHtml">
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Attribute Binding
    </td>
    
    <td>
      <code>
        :
      </code>
    </td>
    
    <td>
      <code>
        :href="url"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Boolean Attribute
    </td>
    
    <td>
      <code>
        :
      </code>
    </td>
    
    <td>
      <code>
        :disabled="isDisabled"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Multiple Attributes
    </td>
    
    <td>
      <code>
        v-bind
      </code>
    </td>
    
    <td>
      <code>
        v-bind="objectOfAttrs"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Same-name Shorthand
    </td>
    
    <td>
      <code>
        :attr
      </code>
    </td>
    
    <td>
      <code>
        <div :id>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Force DOM property
    </td>
    
    <td>
      <code>
        .prop
      </code>
      
       (shorthand <code>
        .
      </code>
      
      )
    </td>
    
    <td>
      <code>
        :value.prop="x"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      CamelCase attribute
    </td>
    
    <td>
      <code>
        .camel
      </code>
    </td>
    
    <td>
      <code>
        :view-box.camel="v"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Class — object
    </td>
    
    <td>
      <code>
        :class
      </code>
    </td>
    
    <td>
      <code>
        :class="{ active: isActive }"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Class — array
    </td>
    
    <td>
      <code>
        :class
      </code>
    </td>
    
    <td>
      <code>
        :class="[a, b]"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Style — object/array
    </td>
    
    <td>
      <code>
        :style
      </code>
    </td>
    
    <td>
      <code>
        :style="[base, override]"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      CSS custom property
    </td>
    
    <td>
      <code>
        :style
      </code>
    </td>
    
    <td>
      <code>
        :style="{ '--brand': color }"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Vendor prefix
    </td>
    
    <td>
      otomatis
    </td>
    
    <td>
      <code>
        :style="{ userSelect: 'none' }"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Event Handling
    </td>
    
    <td>
      <code>
        @
      </code>
    </td>
    
    <td>
      <code>
        @click="handler"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Conditional
    </td>
    
    <td>
      <code>
        v-if
      </code>
    </td>
    
    <td>
      <code>
        v-if="seen"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dynamic Argument
    </td>
    
    <td>
      <code>
        [expr]
      </code>
    </td>
    
    <td>
      <code>
        :[attr]="value"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Modifiers
    </td>
    
    <td>
      <code>
        .modifier
      </code>
    </td>
    
    <td>
      <code>
        @submit.prevent
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Selalu pakai shorthand** — `:` bukan `v-bind:`, `@` bukan `v-on:`
2. **Expression saja** — Jangan letakkan statements atau side effects di template
3. **Hindari v-html** — Kecuali trusted content, pakai text interpolation
4. **Boolean attributes** — `:disabled="condition"` bukan `disabled="{{condition}}"`
5. **Dynamic arguments** — Gunakan computed property untuk complex expressions
6. **Modifiers** — Manfaatkan built-in modifiers seperti `.prevent`, `.stop`, `.once`
7. **Class dinamis pakai object/array** — hindari concatenation; group kondisi lewat `computed` yang mengembalikan object
8. **Style pakai object & kebab/camelCase** — merge via array `[base, override]`; jangan sisipkan `;` di akhir value (Vue memberi warning di dev)
9. **CSS variable untuk theming** — `:style="{ '--brand': color }"` alih-alih merender `<style>` dari data user
10. **Component: sadari aturan merge class** — single root di-merge otomatis; multi-root harus `$attrs.class` eksplisit
11. **Di Nuxt, jangan tulis import yang tidak perlu** — components/composables auto-imported; pakai `#imports` hanya bila butuh eksplisit
12. **Type-check template di CI** — `vue-tsc --noEmit` (Vite tidak type-check saat dev)

## Sumber

- [Template Syntax — Vue.js Guide](https://vuejs.org/guide/essentials/template-syntax) — interpolation, attribute binding, expressions, directives (diakses 2026-10-09)
- [Class and Style Bindings — Vue.js Guide](https://vuejs.org/guide/essentials/class-and-style) — object/array syntax, components, auto-prefixing, multiple values (diakses 2026-10-09)
- [Built-in Directives — Vue.js API](https://vuejs.org/api/built-in-directives) — `v-bind` modifiers `.camel`/`.prop`/`.attr` (diakses 2026-10-09)
- [Security — Vue.js Guide](https://vuejs.org/guide/best-practices/security) — escaping otomatis, `v-html`, URL/style/JS injection (diakses 2026-10-09)
- [TypeScript Overview — Vue.js Guide](https://vuejs.org/guide/typescript/overview) — `vue-tsc`, Volar (diakses 2026-10-09)
- [TypeScript with Options API — Vue.js Guide](https://vuejs.org/guide/typescript/options-api) — augmentasi `ComponentCustomProperties` (diakses 2026-10-09)
- [Auto-imports — Nuxt Docs 4.x](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — components/composables auto-import, `#imports` (diakses 2026-10-09)
- `../../raw/Vue Templates.md` — sumber ingested lokal

## Related

- [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) — dasar penulisan template
- [template-directives](/concepts/learning/template-directives) — referensi lengkap built-in directives
- [template-compilation](/concepts/learning/template-compilation) — dari template ke render function
- [custom-directives](/concepts/learning/custom-directives) — membuat directive sendiri
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — `class`/`style` jatuh ke root component
- [props](/concepts/learning/props) — binding prop vs attribute
- [single-file-components](/concepts/learning/single-file-components) — tempat `<template>` ditulis
- [global-properties](/concepts/learning/global-properties) — menambah globals untuk template
- [component-registration](/concepts/learning/component-registration) — registrasi component yang di-bind
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #1 dan #8 dari 82 topik
