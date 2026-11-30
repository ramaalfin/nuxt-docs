# Directives

> 

## Directives

> **Urutan baca**: #21–#40 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 4. Directives.
> Sebelumnya: #20 async-components → [async-components](/concepts/learning/async-components) · Berikutnya: #41 composition-api (Tahap 2) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa istilahnya "directive", bukan atribut biasa?**
Atribut HTML biasa bersifat statis; Vue butuh cara untuk menyatakan *perilaku*
yang mengikuti data: tampilkan kalau benar, ulangi kalau daftar panjang, pasang
listener saat diklik. Semua yang diawali `v-` itu = instruksi untuk Vue, bukan
untuk browser. Anggap seperti verb dalam kalimat template — `v-if` = "sembunyikan",
`v-for` = "ulangi" — sekali paham polanya, membaca template orang lain jadi mudah.

Directives adalah special attributes dengan prefix `v-` yang menghubungkan DOM behavior ke reactive data. Setiap directive bereaksi saat expression value berubah.

## Directive Syntax

```text
v-name:argument.modifier="expression"
│      │         │         │
│      │         │         └─ JavaScript expression (reactive)
│      │         └─ Modifier (optional, bisa chaining)
│      └─ Argument (optional)
└─ Directive name (v-bind, v-on, v-if, dll)
```

### Arguments

```vue
<!-- v-bind:argument -->
<a :href="url">Link</a>

<!-- v-on:argument -->
<button @click="handler">Click</button>

<!-- v-slot:argument -->
<template #header>Header</template>
```

### Dynamic Arguments

```vue
<!-- Dynamic attribute name -->
<a :[attributeName]="url">Link</a>

<!-- Dynamic event name -->
<a @[eventName]="handler">Click</a>
```

### Modifiers

```vue
<!-- Event modifiers -->
<form @submit.prevent="onSubmit">
  <input @keyup.enter="submit">
</form>

<!-- v-model modifiers -->
<input v-model.trim="text">
<input v-model.number="age">

<!-- v-bind tanpa modifier di Vue 3 (.sync sudah dihapus, gunakan v-model pada props) -->
<div :class="classes" :style="{ opacity }">
```

## Built-in Directives

### 1. `v-bind` — Attribute Binding

Menghubungkan attribute DOM ke reactive data.

```vue
<script setup>
const id = ref('my-id')
const classes = ref(['active', 'highlight'])
const style = ref({ color: 'red', fontSize: '16px' })
const attrs = { id: 'container', 'data-test': 'foo' }
</script>

<template>
  <!-- Basic -->
  <div v-bind:id="id"></div>

  <!-- Shorthand (recommended) -->
  <img :src="imageUrl" :alt="imageAlt">

  <!-- Boolean attribute -->
  <button :disabled="isDisabled">Click</button>

  <!-- Same-name shorthand (Vue 3.4+) -->
  <div :id></div>

  <!-- Multiple attributes sekaligus -->
  <div v-bind="attrs"></div>

  <!-- Class binding -->
  <div :class="{ active: isActive, 'text-danger': hasError }">Class</div>
  <div :class="[activeClass, errorClass]">Class Array</div>

  <!-- Style binding -->
  <div :style="{ color: activeColor, fontSize: size + 'px' }">Style</div>
  <div :style="[styleA, styleB]">Style Array</div>
</template>
```

**Behavior:**

- `null` / `undefined` → attribute di-remove
- `true` → attribute di-render (boolean attributes)
- `false` → attribute di-remove (boolean attributes)

---

### 2. `v-on` — Event Handling

Mendengar DOM events dan menjalankan JavaScript.

```vue
<script setup>
const count = ref(0)
function increment() { count.value++ }
function greet(name) { alert(`Hello ${name}!`) }
function handleEvent(event) { console.log(event.target) }
</script>

<template>
  <!-- Inline expression -->
  <button @click="count++">Inline: {{ count }}</button>

  <!-- Method reference -->
  <button @click="increment">Method: {{ count }}</button>

  <!-- Dengan arguments -->
  <button @click="greet('Alice')">Greet</button>

  <!-- Multiple handlers -->
  <button @click="handlerA; handlerB">Multi</button>

  <!-- Access event object -->
  <button @click="handleEvent($event)">Event</button>

  <!-- Event modifiers -->
  <form @submit.prevent="onSubmit">
    <input @keyup.enter="onEnter" />
    <input @keyup.esc="onEscape" />
    <div @click.self="onSelfClick">Self only</div>
  </form>
</template>
```

#### Event Modifiers

Modifier dievaluasi **berurutan dari kiri ke kanan** — kode yang di-generate Vue mengikuti urutan yang sama, jadi urutan menentukan perilaku.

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
        .stop
      </code>
    </td>
    
    <td>
      <code>
        event.stopPropagation()
      </code>
      
       — hentikan propagasi ke parent
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .prevent
      </code>
    </td>
    
    <td>
      <code>
        event.preventDefault()
      </code>
      
       — cegah default action (mis. reload halaman)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .capture
      </code>
    </td>
    
    <td>
      Pasang listener di capture phase (parent → child)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .self
      </code>
    </td>
    
    <td>
      Hanya trigger handler jika <code>
        event.target === element
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .once
      </code>
    </td>
    
    <td>
      Handler maksimal sekali
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .passive
      </code>
    </td>
    
    <td>
      Listener dengan <code>
        { passive: true }
      </code>
      
       — default tidak bisa di-prevent
    </td>
  </tr>
</tbody>
</table>

```vue
<!-- stop propagation -->
<a @click.stop="doThis">Stop</a>

<!-- prevent default -->
<form @submit.prevent="onSubmit"></form>

<!-- modifiers bisa di-chain -->
<a @click.stop.prevent="doThat">Stop + Prevent</a>

<!-- modifier tanpa expression (handler opsional) -->
<form @submit.prevent></form>

<!-- hanya element itu sendiri, bukan event dari child -->
<div @click.self="doThat">...</div>

<!-- capture mode: element dalam di-handle sebelum element luar -->
<div @click.capture="doThis">...</div>

<!-- click hanya di-trigger sekali -->
<a @click.once="doThis">Once</a>

<!-- passive scroll: onScroll tidak bisa membatalkan scroll -->
<div @scroll.passive="onScroll">...</div>
```

**Order sensitivity (urutan penting):**

```text
@click.prevent.self  →  preventDefault pada element ITU DAN semua children-nya
@click.self.prevent  →  preventDefault HANYA pada element itu sendiri
```

**Catatan:**

- `.capture`, `.once`, `.passive` adalah mirror dari options native `addEventListener`.
- Jangan pakai `.passive` bersamaan dengan `.prevent` — `.passive` sudah memberi tahu browser bahwa kamu tidak akan membatalkan default action, dan browser akan memberi warning.
- `.passive` dipakai untuk performa scroll/touch di mobile.
- Di Vue 2 ada modifier `.native` untuk mendengar native DOM event pada component; **di Vue 3 .native sudah dihapus** — listener yang tidak di-declare sebagai emit akan jatuh (fallthrough) ke root element sebagai native listener, lihat [fallthrough-attributes](/concepts/learning/fallthrough-attributes).
- Object syntax (`v-on="{ mousedown: doThis }"`) tidak mendukung modifiers.

#### Key Modifiers

Hanya untuk keyboard events. Vue menerima nama key apa pun dari
[`KeyboardEvent.key`](https://developer.mozilla.org/en-US/docs/Web/API/UI_Events/Keyboard_event_key_values)
yang di-conversi ke kebab-case (mis. `PageDown` → `.page-down`).

**Key aliases (daftar lengkap):**

```text
.enter  .tab  .delete  .esc  .space  .up  .down  .left  .right
```

**Tambahan (bukan alias, tapi valid sebagai nama key):**

```text
.page-up  .page-down  .home  .end  .backspace  .caps-lock  dll.
```

- `.delete` adalah **alias yang menangkap dua tombol**: "Delete" DAN "Backspace".
- Karena semua nama `KeyboardEvent.key` valid, `.backspace` juga bisa ditulis langsung (mis. hanya ingin Backspace, tanpa Delete).
- **keyCodes numeric sudah dihapus/deprecated** — `@keyup.13` (keyCode 13 = Enter) tidak didukung di Vue 3. Gunakan nama key: `@keyup.enter`.

```vue
<input @keyup.enter="submit" />
<input @keyup.page-down="onPageDown" />
<input @keyup.esc="cancel" />
```

**System modifier keys** — hanya trigger saat tombol sistem ditekan:

```text
.ctrl  .alt  .shift  .meta
```

```vue
<!-- Alt + Enter -->
<input @keyup.alt.enter="clear" />

<!-- Ctrl + Enter -->
<input @keyup.ctrl.enter="submit" />

<!-- Ctrl + Click -->
<div @click.ctrl="doSomething">Do something</div>
```

Catatan:

- `.meta` = Command (⌘) di Mac, Windows key (⊞) di Windows.
- Dengan `keyup`, system key harus **masih tertahan saat key dilepas** — melepas `.ctrl` sendirian tidak akan trigger `keyup.ctrl`.

**.exact modifier** — kontrol kombinasi system modifier yang benar-benar dibutuhkan:

```vue
<!-- tetap fire walau Alt/Shift juga tertahan -->
<button @click.ctrl="onClick">A</button>

<!-- hanya fire saat Ctrl saja, tanpa key lain -->
<button @click.ctrl.exact="onCtrlClick">A</button>

<!-- hanya fire tanpa system modifier apa pun -->
<button @click.exact="onClick">A</button>
```

#### Mouse Button Modifiers

```text
.left  .right  .middle
```

```vue
<!-- Klik kiri saja -->
<div @click.left="onPrimary">Main button</div>

<!-- Klik kanan: cegah context menu browser -->
<div @click.right.prevent="onContextMenu">Right click</div>

<!-- Klik tengah -->
<div @click.middle="onAuxiliary">Middle button</div>
```

Catatan:

- Nama modifier didasarkan pada layout mouse **right-handed**: `.left`/`.right`/`.middle` = "main"/"secondary"/"auxiliary", bukan tombol fisik literal.
- Trackpad: tap 1 jari → `.left`, tap 2 jari → `.right`, tap 3 jari → `.middle`.
- Tersedia native sejak Vue 2.2 (tanpa plugin), diimplementasikan dengan membandingkan `event.button` (`0`/`1`/`2`).
- `@click.right` dipakai bersama `.prevent` untuk mematikan context menu browser.

#### Contoh Gabungan (Practical)

```vue
<script setup>
const selected = ref([])
function toggleMulti(id, event) {
  if (event.ctrlKey || event.metaKey) {
    selected.value = selected.value.includes(id)
      ? selected.value.filter(s => s !== id)
      : [...selected.value, id]
  }
}
function closeModal() { isOpen.value = false }
function onSubmit() { /* data logic saja */ }
function onScroll() { /* load more */ }
</script>

<template>
  <!-- Ctrl + Click multi-select -->
  <div v-for="user in users" :key="user.id"
       @click.ctrl="toggleMulti(user.id, $event)">
    {{ user.name }}
  </div>

  <!-- Ctrl + Click EXACT (tanpa key lain) -->
  <div @click.ctrl.exact="setSingleSelect(user.id)">Exact Ctrl</div>

  <!-- TIDAK ada modifier bawaan ".close" — salah: @keydown.esc.close -->
  <!-- Benar: tutup modal di dalam handler -->
  <input @keydown.esc="closeModal" />

  <!-- atau chain modifier biasa -->
  <div @keydown.esc.stop.prevent="closeModal">Dialog</div>

  <!-- Form submit tanpa reload halaman -->
  <form @submit.prevent="onSubmit">
    <input v-model="text" />
    <button type="submit">Kirim</button>
  </form>

  <!-- Scroll listener yang tidak memblokir performa -->
  <div @scroll.passive="onScroll">Daftar panjang...</div>
</template>
```

> `@keydown.esc.close` **bukan** built-in — `.close` akan dianggap key alias yang tidak dikenal sehingga handler tidak akan pernah ter-trigger (tidak error, diam-diam tidak jalan).

---

### 3. `v-if` / `v-else-if` / `v-else` — Conditional Rendering

Menambahkan atau menghapus element dari DOM secara conditionally.

```vue
<script setup>
const score = ref(85)
const isLoggedIn = ref(true)
const showAdmin = ref(false)
</script>

<template>
  <!-- v-if / v-else-if / v-else -->
  <div v-if="score >= 90">Grade: A</div>
  <div v-else-if="score >= 80">Grade: B</div>
  <div v-else-if="score >= 70">Grade: C</div>
  <div v-else>Grade: F</div>

  <!-- v-if di <template> — grouping tanpa extra DOM -->
  <template v-if="isLoggedIn">
    <h2>Welcome!</h2>
    <p>Dashboard</p>
  </template>
  <template v-else>
    <h2>Please login</h2>
  </template>

  <!-- v-if dengan component -->
  <component :is="currentComponent" v-if="showComponent" />
</template>
```

**Behavior:**

- **Lazy render** — Tidak render sampai condition pertama kali true
- **Destroy & recreate** — Element di-hapus dari DOM saat false, dibuat ulang saat true
- **Tanpa extra wrapper** — `<template>` grouping tanpa menambah DOM node

---

### 4. `v-show` — CSS Display Toggle

Toggle visibility element dengan mengubah CSS `display`.

```vue
<template>
  <!-- Selalu di-render, toggle display -->
  <div v-show="showAdmin">Admin panel</div>
</template>
```

**Behavior:**

- **Selalu di-render** — Element tetap ada di DOM
- **Toggle display** — Hanya mengubah CSS `display: none`
- **Tidak bisa pakai <template>** — Karena `<template>` tidak punya DOM

---

### 5. `v-for` — List Rendering (rendering-list)

Membuat element berulang berdasarkan array, object, atau range.

```vue
<script setup>
const numbers = ref([1, 2, 3])
const users = ref([
  { id: 1, name: 'Alice', role: 'admin' },
  { id: 2, name: 'Bob', role: 'user' }
])
const myObject = ref({ title: 'Hello', author: 'John', publishedAt: '2026' })
const activeUsers = computed(() => users.value.filter(u => u.role === 'admin'))
</script>

<template>
  <!-- Array of primitives -->
  <ul>
    <li v-for="(num, index) in numbers" :key="index">
      {{ index }}: {{ num }}
    </li>
  </ul>

  <!-- Array of objects — gunakan unique key! -->
  <div v-for="user in users" :key="user.id" class="user-card">
    <h3>{{ user.name }}</h3>
  </div>

  <!-- Object iteration -->
  <div v-for="(value, key, index) in myObject" :key="key">
    {{ index }}. {{ key }}: {{ value }}
  </div>

  <!-- Range -->
  <span v-for="n in 10" :key="n">{{ n }} </span>

  <!-- Computed + v-for -->
  <div v-for="user in activeUsers" :key="user.id">
    {{ user.name }}
  </div>
</template>
```

**Key Best Practice:**

```text
✅ Gunakan unique ID sebagai key
   :key="user.id"

❌ Jangan gunakan index sebagai key
   :key="index"
   (menyebabkan unnecessary re-renders saat array berubah)
```

**v-for Argument Syntax:**

```text
v-for="(value, index) in array"
v-for="(value, key, index) in object"
v-for="item in items"
v-for="n in 10"              // range
```

---

### 6. `v-model` — Two-Way Binding

Syntactic sugar untuk `:value` + `@input`.

```vue
<script setup>
const text = ref('')
const checked = ref(false)
const selected = ref('A')
const multiSelected = ref([])
const age = ref(18)
</script>

<template>
  <!-- Text input -->
  <input v-model="text" placeholder="Type...">

  <!-- Checkbox (boolean) -->
  <input type="checkbox" v-model="checked">

  <!-- Checkbox (array) -->
  <input type="checkbox" v-model="multiSelected" value="A"> A
  <input type="checkbox" v-model="multiSelected" value="B"> B

  <!-- Radio -->
  <input type="radio" v-model="selected" value="A"> A
  <input type="radio" v-model="selected" value="B"> B

  <!-- Select -->
  <select v-model="selected">
    <option>A</option>
    <option>B</option>
  </select>

  <!-- Modifiers -->
  <input v-model.trim="text">
  <input v-model.number="age" type="number">
  <input v-model.lazy="text">
</template>
```

**v-model Modifiers:**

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
        .trim
      </code>
    </td>
    
    <td>
      Hapus whitespace dari kedua ujung
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .number
      </code>
    </td>
    
    <td>
      Cast input ke number
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .lazy
      </code>
    </td>
    
    <td>
      Sync pada event <code>
        change
      </code>
      
       bukan <code>
        input
      </code>
    </td>
  </tr>
</tbody>
</table>

**v-model Under the Hood:**

```text
v-model="text"                       <!-- pada <input> biasa -->
    ↓
:value="text"
@input="text = $event.target.value"

v-model="search"                     <!-- pada <MyInput> component -->
    ↓
:modelValue="search"
@update:modelValue="search = $event"

v-model:title="title"                <!-- argument v-model kustom -->
    ↓
:title="title"
@update:title="title = $event"
```

Pada **native input**, `v-model` adalah sugar untuk `:value` + `@input` (`change` bila pakai `.lazy`). Pada **component**, tidak ada atribut `value`/`input` bawaan — child component **wajib** mendclare prop `modelValue` dan emit `update:modelValue` (atau `title` + `update:title` untuk argumen kustom). Tanpa pasangan prop+emit itu, `v-model` hanya jatuh menjadi attrs biasa dan tidak ada dua arah sama sekali. Lihat [component-v-model](/concepts/learning/component-v-model).

---

### 7. `v-text` — Text Content

Update text content element dengan men-set property `textContent`.

```vue
<script setup>
const msg = ref('Hello Vue')
const count = ref(42)
</script>

<template>
  <span v-text="msg"></span>

  <!-- Sama persis dengan interpolation -->
  <span>{{ msg }}</span>

  <!-- Number di-coerce jadi string -->
  <span v-text="count"></span>

  <!-- TIDAK boleh dicampur — children di bawah akan dihapus -->
  <span v-text="msg">Teks ini hilang</span>

  <!-- Butuh update sebagian teks? Pakai interpolation -->
  <span>Punya teks tetap, bagian dinamis: {{ dynamicPortion }}</span>
</template>
```

**Behavior:**

- **Expects:** `string` — selain string di-coerce (angka → string) oleh `textContent`
- **null / undefined → element kosong** (textContent = `""`)
- **Overwrite seluruh children** — element apapun di dalamnya (tag, text lain) diganti total, jadi `v-text` **tidak bisa dicampur dengan konten lain**
- Setara 100% dengan mustache interpolation; bedanya hanya cara menulis, `{{ }}` lebih umum karena bisa digabung dengan teks statis

**Kapan dipakai:**

- Menampilkan satu teks tunggal dari data (plain text, tanpa markup)
- Ketika semua isi element memang harus diganti oleh satu expression

---

### 8. `v-html` — Raw HTML

Update `innerHTML` element — content di-insert sebagai **HTML mentah**, sintaks Vue di dalamnya TIDAK di-compile.

```vue
<script setup>
const trustedHtml = ref('<strong>Tebal</strong> dan <em>miring</em>')
</script>

<template>
  <div v-html="trustedHtml"></div>
</template>
```

**Security Warning — XSS:**

> Dynamically rendering arbitrary HTML bisa dengan mudah menyebabkan
> [XSS attacks](https://en.wikipedia.org/wiki/Cross-site_scripting).
> Hanya pakai `v-html` pada content yang trusted dan **JANGAN PERNAH** pada
> user-provided content.

```vue
<script setup>
// JANGAN PERNAH: HTML dari user (comment, profile bio, search result, dll)
const userComment = ref('Halo <img src=x onerror="alert(document.cookie)">')
</script>

<template>
  <!-- Gambar rusak → onerror dieksekusi → cookie user bisa dicuri -->
  <div v-html="userComment"></div>
</template>
```

**Sanitasi dengan DOMPurify (wajib untuk HTML semi-trusted):**

```vue
<script setup>
import DOMPurify from 'dompurify'

const rawHtml = ref(cmsContent) // content dari CMS / markdown hasil render
const safeHtml = computed(() => DOMPurify.sanitize(rawHtml.value))
</script>

<template>
  <!-- Tag berbahaya (script, onerror, javascript: URL) di-strip -->
  <div v-html="safeHtml"></div>
</template>
```

**Aturan:**

- **JANGAN PERNAH pakai v-html untuk user-generated content** — comment, bio, nama, hasil pencarian. Render sebagai text (`{{ }}` / `v-text`) saja.
- Jika butuh "compose template" dengan `v-html` → rethink: pakai **components**.
- **Scoped styles tidak berlaku** pada content `v-html` — HTML itu tidak lewat template compiler. Solusi: CSS modules atau global `<style>` dengan strategi scoping manual (mis. BEM).
- **SSR:** output `v-html` ikut di-serialize ke HTML yang dikirim server, jadi payload XSS tereksekusi saat browser mem-parse halaman (bahkan sebelum JavaScript runtime / hydration jalan). Sanitasi harus dilakukan **sebelum** render, idealnya di server.

**Perbandingan {{ }} vs v-text vs v-html:**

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
      HTML escaping
    </th>
    
    <th>
      Risiko XSS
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
        {{ }}
      </code>
    </td>
    
    <td>
      Text interpolation
    </td>
    
    <td>
      Di-escape (<code>
        <
      </code>
      
       → <code>
        &lt;
      </code>
      
      )
    </td>
    
    <td>
      Aman
    </td>
    
    <td>
      Default untuk semua text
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
    </td>
    
    <td>
      Di-escape (jadi text biasa)
    </td>
    
    <td>
      Aman
    </td>
    
    <td>
      Satu teks tunggal, overwrite children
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
        Tidak di-escape
      </strong>
    </td>
    
    <td>
      <strong>
        Tinggi jika input tidak trusted
      </strong>
    </td>
    
    <td>
      Hanya content trusted / sudah di-sanitize
    </td>
  </tr>
</tbody>
</table>

---

### 9. `v-slot` — Named Slot

Untuk content distribution di components.

```vue
<!-- Base component (template) -->
<template>
  <div class="wrapper">
    <header>
      <slot name="header"></slot>
    </header>
    <main>
      <slot></slot>  <!-- default slot -->
    </main>
    <footer>
      <slot name="footer"></slot>
    </footer>
  </div>
</template>

<!-- Usage -->
<template>
  <BaseLayout>
    <template #header>
      <h1>Page Title</h1>
    </template>

    <!-- Default slot content -->
    <p>Main content here</p>

    <template #footer>
      <p>Footer content</p>
    </template>
  </BaseLayout>
</template>
```

**Slot Props (scoped slots):**

```vue
<!-- Component -->
<template>
  <slot :item="item" :index="index"></slot>
</template>

<!-- Usage -->
<template>
  <MyComponent v-slot="{ item, index }">
    {{ index }}: {{ item.name }}
  </MyComponent>
</template>
```

---

### 10. `v-pre` — Skip Compilation

Skip compilation untuk element dan semua children-nya.

```vue
<template>
  <!-- {{ ini tidak akan di-compile -->
  <span v-pre>{{ raw mustache }}</span>

  <!-- Berguna untuk menampilkan raw {{ tanpa compilation -->
  <code v-pre>{{ literal }}</code>
</template>
```

**Use case:**

- Menampilkan raw `{{ }}` tanpa di-compile
- Optimasi performance untuk static content

---

### 11. `v-cloak` — Hide Un-compiled Template

Menyembunyikan element sampai template selesai di-compile. Hanya dibutuhkan pada setup **tanpa build step** (in-DOM template).

**FOUC (Flash of Un-compiled Content):** saat memakai template langsung di HTML, user bisa melihat teks mustache mentah (`{{ message }}`) sebelum instance component selesai mount. Setelah mount, Vue mengganti isi element dengan hasil render — tapi flash-nya sudah terlihat.

**CSS rule yang wajib ada** (tanpa ini `v-cloak` tidak berefek apa-apa):

```css
[v-cloak] {
  display: none;
}
```

**Contoh lengkap (no-build-step / in-DOM template):**

```html
<!-- index.html -->
<style>
  [v-cloak] {
    display: none;
  }
</style>

<div id="app" v-cloak>
  <p>{{ message }}</p>
</div>

<script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
<script>
  const { createApp } = Vue
  createApp({
    data() {
      return { message: 'Hello Vue' }
    }
  }).mount('#app')
</script>
```

Tanpa `v-cloak`, `{{ message }}` tampil beberapa milidetik sebelum Vue.js selesai memuat dan merender. Dengan `v-cloak` + CSS, `#app` tersembunyi sampai mount selesai, lalu muncul tanpa FOUC.

**Behavior:**

- **Plain attribute, bukan directive dengan value** — tidak menerima expression, argument, maupun modifier; cukup tulis `v-cloak` saja (kebalikan dari `v-if="show"` yang bernilai).
- **Attribute tetap menempel selama instance belum mounted**, lalu **di-remove otomatis oleh Vue saat app.mount() selesai** — element baru tampil begitu kompilasi selesai.
- **Pasang pada element container yang di-mount** (`<div id="app" v-cloak>`) — di Vue 3, runtime melepas `v-cloak` hanya dari container tersebut (template diambil dari `container.innerHTML`, container di-clear, lalu di-render ulang). `v-cloak` pada element anak di dalam template tidak ikut di-render, jadi tidak efektif.
- Tanpa CSS `[v-cloak] { display: none }`, attribute ini tidak berefek apa-apa.
- **Hanya dibutuhkan pada no-build-step setups** — dengan build step (Vite/webpack) template sudah ter-compile sebelum runtime, jadi FOUC jarang terjadi dan `v-cloak` biasanya tidak diperlukan.

---

### 12. `v-once` — One-Time Render

Render hanya sekali, tidak update saat data berubah.

```vue
<template>
  <!-- Render sekali, meski message berubah -->
  <p v-once>{{ message }}</p>

  <!-- Berguna untuk expensive computations -->
  <p v-once>{{ expensiveComputation() }}</p>
</template>
```

**Use case:**

- Static content yang tidak perlu re-render
- Expensive computations yang hasilnya tidak berubah
- Optimasi performance

---

### 13. `v-memo` — Memoized Sub-tree

Memoize rendered sub-tree berdasarkan dependencies.

```vue
<script setup>
const count = ref(0)
const selected = ref('A')
</script>

<template>
  <!-- Hanya re-render saat count berubah -->
  <div v-memo="[count]">
    <p>Count: {{ count }}</p>
    <p>Selected: {{ selected }}</p>  <!-- selected berubah TIDAK trigger re-render -->
  </div>

  <!-- v-for + v-memo -->
  <div v-for="item in list" :key="item.id" v-memo="[item.selected]">
    <p>{{ item.name }}</p>
    <p>{{ item.selected ? 'Active' : 'Inactive' }}</p>
  </div>
</template>
```

**Behavior:**

- Dependencies di-pass sebagai array `[dep1, dep2, ...]`
- Hanya re-render saat salah satu dependency berubah
- Sangat berguna untuk list items yang jarang berubah

---

## Directive Priority (Vue 3)

```text
1. v-if      (dievaluasi duluan)
2. v-for     (dievaluasi kedua)
3. v-show    (di-toggle terakhir)

Catatan: v-if punya prioritas lebih tinggi dari v-for di Vue 3
         (kebalikan dari Vue 2!)
```

> Warning dev terkait prioritas, `key`, dll. hanya muncul di **development build**. Production build membuang semua branch code khusus dev (warnings, props validation, devtools) untuk payload lebih kecil — lihat [Production Deployment](https://vuejs.org/guide/best-practices/production-deployment).

## Catatan Nuxt / SSR

### Directive built-in selalu tersedia (tanpa import)

- `v-if`, `v-bind`, `v-on`, `v-model`, `v-for`, dll. adalah bagian dari **runtime Vue** — tidak perlu di-import di mana pun, di Vue murni maupun Nuxt.
- **Auto-import Nuxt** hanya menyangkut *components* (`app/components/`), *composables* (`app/composables/`), dan *Vue APIs* (`ref`, `computed`, `watch`, `useFetch`, …). Jadi di `<script setup>` cukup `const show = ref(true)` tanpa `import { ref } from 'vue'`, dan component cukup `<MyCard />` tanpa import — lihat [template-syntax](/concepts/learning/template-syntax) bagian Nuxt.
- Import eksplisit tetap tersedia lewat `#imports`; nonaktifkan dengan `imports.autoImport: false` di `nuxt.config`.
- **Custom directive** tidak ikut auto-import — tetap harus didaftarkan lewat plugin (`nuxtApp.vueApp.directive`) — [custom-directives](/concepts/learning/custom-directives) bagian Nuxt.

### Rendering directive di server

- `v-if`, `v-for`, `v-else-if`, `v-text`, dan interpolasi `{{ }}` **di-render penuh di server** sesuai state yang tersedia saat SSR — HTML yang dikirim sudah memuat cabang yang benar.
- `v-show` **ikut di-serialize**: kondisi false menghasilkan element dengan inline `style="display: none;"` di HTML server (element tetap ada), sehingga hydration cocok. `v-show` juga memicu transitions saat kondisi berubah.
- `v-html` ikut ter-serialize **mentah** ke HTML — sanitasi harus dilakukan *sebelum* render (idealnya di server), karena payload XSS bisa dieksekusi browser bahkan sebelum JavaScript jalan.
- `v-cloak` **tidak diperlukan di Nuxt** — template sudah ter-compile saat build (setup no-build-step adalah satu-satunya tempat `v-cloak` dibutuhkan).
- Custom directive **tidak dijalankan saat SSR** (tidak ada DOM); hook `getSSRProps` dipakai untuk menyuplai atribut SSR — [custom-directives](/concepts/learning/custom-directives) bagian SSR.

### Hydration mismatch dengan `v-if` berbasis state client

```vue
<script setup>
// ❌ Salah: localStorage tidak ada di server → SSR error;
//    bila diambil dengan guard pun, isi client bisa beda dari
//    hasil render server → hydration mismatch
const theme = ref(typeof localStorage !== 'undefined'
  ? localStorage.getItem('theme') ?? 'light'
  : 'light')
</script>

<template>
  <div v-if="theme === 'dark'">…</div>
</template>
```

```vue
<script setup>
// ✅ Fix: state default identik di server & client,
//    baca sumber client-only SETELAH mount
import { ref, onMounted } from 'vue'
const theme = ref('light')
onMounted(() => { theme.value = localStorage.getItem('theme') ?? 'light' })
</script>

<template>
  <!-- awalnya false di dua sisi; setelah mount baru berubah -->
  <div v-if="theme === 'dark'">…</div>
</template>
```

Di Nuxt, alternatif yang lebih simpel:

- Bungkus bagian client-only dengan komponen `<ClientOnly>` — server tidak merendernya sama sekali, jadi tidak ada yang bisa mismatch.
- Baca `localStorage`/`window` hanya di `onMounted` / `useState` dengan default yang sama di server.
- Untuk mismatch yang disengaja, Vue 3.5+ menyediakan attribute `data-allow-mismatch` sebagai kontrol eksplisit.

## Pitfall / Kesalahan Umum

### 1. `v-if` + `v-for` pada element yang sama

```vue
<!-- ❌ Salah: v-if dievaluasi LEBIH DULU → "todo" tidak ada di scope -->
<li v-for="todo in todos" v-if="!todo.isComplete">
  {{ todo.name }}
</li>

<!-- ✅ Fix A: pindahkan v-for ke <template> wrapper (lebih eksplisit) -->
<template v-for="todo in todos">
  <li v-if="!todo.isComplete">{{ todo.name }}</li>
</template>

<!-- ✅ Fix B (filter): pakai computed -->
<script setup>
const activeTodos = computed(() => todos.value.filter(t => !t.isComplete))
</script>
<template>
  <li v-for="todo in activeTodos" :key="todo.id">{{ todo.name }}</li>
</template>
```

Untuk kasus "render list hanya jika list tampil" (`v-if="shouldShow"`), pindahkan `v-if` ke **container element** (`<ul v-if="shouldShow">`), bukan ke tiap item.

### 2. `key` tidak dipakai / memakai index

```vue
<!-- ❌ Salah: tanpa key, atau key = index
      → in-place patch: state form ikut menempel ke index, bukan item -->
<li v-for="(item, index) in items" :key="index">
  <input v-model="item.text" />
</li>

<!-- ✅ Fix: key unik & primitive (string/number) -->
<li v-for="item in items" :key="item.id">
  <input v-model="item.text" />
</li>

<!-- ✅ <template v-for>: key di <template>, bukan di anaknya -->
<template v-for="todo in todos" :key="todo.name">
  <li>{{ todo.name }}</li>
</template>
```

Catatan: `key` wajib **primitive** — jangan pakai object. Default in-place patch hanya aman bila output tidak bergantung pada component state atau DOM state sementara (nilai input). Untuk `<MyComponent v-for>` jangan lupa `:key` + pass data lewat props secara eksplisit.

### 3. `v-model` pada component tanpa prop + emit

```vue
<!-- ❌ Salah: child tidak declare modelValue dan tidak emit update:modelValue
      → v-model diam-diam hanya jatuh ke attrs, tidak ada dua arah -->
<MyInput v-model="query" />

<!-- ✅ Fix di child (manual) -->
<script setup>
const props = defineProps(['modelValue'])
const emit = defineEmits(['update:modelValue'])
</script>
<input
  :value="props.modelValue"
  @input="emit('update:modelValue', $event.target.value)"
/>

<!-- ✅ Fix (Vue 3.4+): defineModel() -->
<script setup>
const model = defineModel()
</script>
<input v-model="model" />
```

Detail: [component-v-model](/concepts/learning/component-v-model). Untuk argumen kustom (`v-model:title`) pasangannya jadi prop `title` + emit `update:title`.

### 4. `v-show` di `<template>` / dipakai dengan `v-else`

```vue
<!-- ❌ Salah: <template> tidak punya DOM → v-show tidak bisa bekerja -->
<template v-show="ok">
  <p>a</p>
  <p>b</p>
</template>

<!-- ❌ Salah juga: v-show tidak mendukung v-else -->
<div v-if="a">A</div>
<div v-show="b">B</div> <!-- ini BUKAN else-block -->

<!-- ✅ Fix: grouping pakai v-if di <template>, toggle cepat pakai element nyata -->
<template v-if="ok">
  <p>a</p>
  <p>b</p>
</template>

<div v-show="ok">A</div>
```

### 5. `v-html` untuk konten user tanpa sanitasi

```vue
<!-- ❌ Salah: XSS -->
<div v-html="userBio"></div>

<!-- ✅ Fix: DOMPurify, atau render sebagai teks -->
<div v-html="DOMPurify.sanitize(userBio)"></div>
<div>{{ userBio }}</div>
```

Jangan juga berharap `<style scoped>` men-target konten `v-html` — HTML itu tidak lewat template compiler; pakai CSS modules atau global style dengan strategi scoping manual (BEM).

### 6. Dynamic argument melanggar batasan

```vue
<!-- ❌ Salah: spasi/quote tidak valid di nama attribute → compiler warning -->
<a :['foo' + bar]="value">…</a>

<!-- ❌ Salah: selain string dan null → runtime warning (null = hapus binding) -->
<a :[42]="value">…</a>

<!-- ❌ in-DOM template: browser menurunkan huruf besar
      :[someAttr] → :[someattr] -->
<a :[someAttr]="value">…</a>

<!-- ✅ Fix: computed property untuk ekspresi kompleks -->
<a :[resolvedAttr]="value">…</a>
```

### 7. Urutan modifier salah

```text
@click.prevent.self  → preventDefault dijalankan DULU, lalu cek .self
                       → default event dicegah untuk element DAN event dari children
@click.self.prevent  → cek .self DULU: event dari children keluar sebelum prevent
                       → preventDefault HANYA untuk element itu sendiri
```

```vue
<!-- ❌ .passive memberi tahu browser bahwa default TIDAK akan dicegah;
      dipasangkan dengan .prevent → warning browser dan percuma -->
<div @scroll.prevent.passive="onScroll">…</div>

<!-- ✅ Fix: pilih salah satu -->
<div @scroll.passive="onScroll">…</div>

<!-- ❌ object syntax tidak mendukung modifiers sama sekali -->
<div v-on="{ click: handler }">…</div>
<!-- ✅ Fix: tulis eksplisit -->
<div @click.stop="handler">…</div>
```

### 8. `v-once` pada data yang seharusnya berubah

```vue
<!-- ❌ Salah: count tidak akan pernah tampil ter-update -->
<p v-once>{{ count }}</p>

<!-- ✅ Fix: hapus v-once; bila hanya sebagian besar yang statis,
      memoisasi subtree dengan v-memo (3.2+) -->
<p>{{ count }}</p>
<div v-memo="[count]">
  <!-- hanya subtree ini yang di-skip saat count tidak berubah -->
</div>
```

`v-once` cocok untuk konten yang **memang tidak pernah berubah** (footer statis, hasil komputasi tetap) — bukan untuk data dinamis.

### 9. `v-cloak` tanpa CSS atau di element yang salah

```vue
<!-- ❌ Salah: tanpa CSS, v-cloak tidak menyembunyikan apa pun -->
<style>/* hilang */</style>
<div id="app" v-cloak>{{ message }}</div>

<!-- ❌ Salah: di element anak — di Vue 3 v-cloak hanya dilepas
      dari container yang di-mount -->
<div id="app">
  <p v-cloak>{{ message }}</p>
</div>

<!-- ✅ Fix: CSS wajib + pasang pada container mount -->
<style>
  [v-cloak] { display: none; }
</style>
<div id="app" v-cloak>{{ message }}</div>
```

Dan ingat: `v-cloak` hanya relevan pada **no-build-step setup**; di Vite/Nuxt tidak diperlukan.

### 10. `v-memo` ditempatkan di dalam `v-for`

```vue
<!-- ❌ Salah: v-memo harus berada di element YANG SAMA dengan v-for -->
<div v-for="item in list" :key="item.id">
  <span v-memo="[item.selected]">{{ item.name }}</span>
</div>

<!-- ✅ Fix: satu element dengan keduanya -->
<div v-for="item in list" :key="item.id" v-memo="[item.selected]">
  <p>{{ item.name }}</p>
  <p>{{ item.selected ? 'Active' : 'Inactive' }}</p>
</div>
```

Dependency array yang salah (kosong / tidak lengkap) membuat update penting terlewat — `v-memo="[]"` setara dengan `v-once`.

## Perbandingan

### `v-if` vs `v-show`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        v-if
      </code>
    </th>
    
    <th>
      <code>
        v-show
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Mekanisme
    </td>
    
    <td>
      Tambah/hapus element dari DOM
    </td>
    
    <td>
      Toggle CSS <code>
        display
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kondisi awal <code>
        false
      </code>
    </td>
    
    <td>
      <strong>
        Tidak dirender sama sekali
      </strong>
      
       (lazy)
    </td>
    
    <td>
      Dirender, lalu <code>
        display: none
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Biaya toggle
    </td>
    
    <td>
      Tinggi: destroy & recreate (listeners/components dibuat ulang)
    </td>
    
    <td>
      Rendah: ganti CSS saja
    </td>
  </tr>
  
  <tr>
    <td>
      Biaya awal
    </td>
    
    <td>
      Rendah bila awalnya false
    </td>
    
    <td>
      Selalu render penuh
    </td>
  </tr>
  
  <tr>
    <td>
      Di <code>
        <template>
      </code>
    </td>
    
    <td>
      Didukung (grouping tanpa wrapper)
    </td>
    
    <td>
      <strong>
        Tidak didukung
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Dengan <code>
        v-else
      </code>
    </td>
    
    <td>
      Didukung
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Transitions
    </td>
    
    <td>
      Ikut terpicu saat kondisi berubah
    </td>
    
    <td>
      Ikut terpicu saat kondisi berubah
    </td>
  </tr>
  
  <tr>
    <td>
      Prioritas vs <code>
        v-for
      </code>
    </td>
    
    <td>
      Lebih tinggi (dievaluasi duluan)
    </td>
    
    <td>
      Tidak relevan
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan pakai
    </td>
    
    <td>
      Kondisi jarang berubah; konten berat/mahal
    </td>
    
    <td>
      Sering on/off; konten ringan
    </td>
  </tr>
</tbody>
</table>

### Filter list: `v-for` + `v-if` vs computed filtering

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        v-for
      </code>
      
       + <code>
        v-if
      </code>
      
       (dihindari)
    </th>
    
    <th>
      <code>
        computed
      </code>
      
       filtering
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Contoh
    </td>
    
    <td>
      <code>
        <li v-for="u in users" v-if="u.isActive">
      </code>
    </td>
    
    <td>
      <code>
        <li v-for="u in activeUsers">
      </code>
      
       dengan <code>
        computed(() => users.filter(...))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Prioritas
    </td>
    
    <td>
      <code>
        v-if
      </code>
      
       jalan duluan → variabel <code>
        v-for
      </code>
      
       belum tersedia (error)
    </td>
    
    <td>
      Tidak ada konflik prioritas
    </td>
  </tr>
  
  <tr>
    <td>
      Efisiensi
    </td>
    
    <td>
      Filter ulang tiap render tanpa caching
    </td>
    
    <td>
      Hasil di-cache, dihitung ulang hanya saat dependensi berubah
    </td>
  </tr>
  
  <tr>
    <td>
      Readability
    </td>
    
    <td>
      Tersembunyi di template
    </td>
    
    <td>
      Terlihat eksplisit di script
    </td>
  </tr>
  
  <tr>
    <td>
      Rekomendasi resmi
    </td>
    
    <td>
      <strong>
        Tidak disarankan
      </strong>
    </td>
    
    <td>
      Direkomendasikan untuk filtering/sorting
    </td>
  </tr>
  
  <tr>
    <td>
      Alternatif lain
    </td>
    
    <td>
      <code>
        v-if
      </code>
      
       di container (<code>
        <ul v-if="show">
      </code>
      
      ) bila hanya menampilkan/menyembunyikan seluruh list
    </td>
    
    <td>
      Method <code>
        even(numbers)
      </code>
      
       untuk loop bersarang tempat computed tidak praktis
    </td>
  </tr>
</tbody>
</table>

Hati-hati: `reverse()`/`sort()` **memutasi** array — jangan dipanggil langsung di computed getter; salin dulu: `[...numbers].reverse()`.

### Output teks: interpolation vs `v-text` vs `v-html`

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
      Escape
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
      Text interpolation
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
      
       (menimpa semua children)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Aman
    </td>
    
    <td>
      Satu teks tunggal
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
      Tinggi bila untrusted
    </td>
    
    <td>
      Markup bebas, sintaks Vue tidak di-compile
    </td>
  </tr>
</tbody>
</table>

(Rincian dan contoh: bagian `v-text` dan `v-html` di atas, serta [template-syntax](/concepts/learning/template-syntax).)

## Complete Quick Reference

<table>
<thead>
  <tr>
    <th>
      Directive
    </th>
    
    <th>
      Purpose
    </th>
    
    <th>
      Shorthand
    </th>
    
    <th>
      Example
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        v-bind
      </code>
    </td>
    
    <td>
      Attribute binding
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
      <code>
        v-on
      </code>
    </td>
    
    <td>
      Event handling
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
      <code>
        v-model
      </code>
    </td>
    
    <td>
      Two-way binding
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-model="text"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-text
      </code>
    </td>
    
    <td>
      Text content (<code>
        textContent
      </code>
      
      )
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-text="msg"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-html
      </code>
    </td>
    
    <td>
      Raw HTML (<code>
        innerHTML
      </code>
      
      )
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-html="html"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-if
      </code>
    </td>
    
    <td>
      Conditional render
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-if="show"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-else-if
      </code>
    </td>
    
    <td>
      Else-if condition
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-else-if="type === 'a'"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-else
      </code>
    </td>
    
    <td>
      Else condition
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-else
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-show
      </code>
    </td>
    
    <td>
      CSS display toggle
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-show="visible"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-for
      </code>
    </td>
    
    <td>
      List rendering
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-for="item in list"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-slot
      </code>
    </td>
    
    <td>
      Named slot
    </td>
    
    <td>
      <code>
        #
      </code>
    </td>
    
    <td>
      <code>
        #header
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-pre
      </code>
    </td>
    
    <td>
      Skip compilation
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-pre
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-cloak
      </code>
    </td>
    
    <td>
      Hide sampai ter-compile
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-cloak
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-once
      </code>
    </td>
    
    <td>
      One-time render
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-once
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-memo
      </code>
    </td>
    
    <td>
      Memoized sub-tree
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        v-memo="[dep]"
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Selalu pakai shorthand** — `:` bukan `v-bind:`, `@` bukan `v-on:`
2. **Gunakan v-if untuk kondisi jarang berubah** — Destroy/recreate DOM
3. **Gunakan v-show untuk sering on/off** — Toggle CSS display
4. **Jangan v-if + v-for di element sama** — Pakai `<template>` wrapper
5. **Unique key untuk v-for** — Gunakan ID, bukan index
6. **v-memo untuk optimasi** — List items yang jarang berubah
7. **v-once untuk static content** — Tidak perlu re-render
8. **v-pre untuk raw mustache** — Menampilkan `{{ }}` literal
9. **Sanitasi sebelum v-html** — Jangan pernah pakai `v-html` untuk user-generated content; sanitasi dengan DOMPurify (`DOMPurify.sanitize(html)`) atau render sebagai text biasa
10. **v-cloak wajib dibarengi CSS** — Pasang `[v-cloak] { display: none }` dan letakkan `v-cloak` pada element container yang di-mount (`#app`), bukan element anak
11. **v-model di component: siapkan pasangan prop + emit** — `modelValue` + `update:modelValue` (atau `defineModel()`); tanpa itu binding diam-diam mati
12. **Sadari konteks SSR** — `v-if` jangan bergantung pada state khusus client saat setup; `v-cloak` tidak perlu di Nuxt/Vite; custom directive butuh `getSSRProps` bila atributnya harus ada di HTML server
13. **Filter/sort lewat computed, bukan v-if dalam v-for** — lebih eksplisit dan ter-cache; jangan memutasi array di computed (pakai salinan)

## Sumber

- [Built-in Directives — Vue.js API](https://vuejs.org/api/built-in-directives.html) — v-text, v-html, v-cloak (diakses 2026-10-09)
- [Event Handling — Vue.js Guide](https://vuejs.org/guide/essentials/event-handling.html) — event modifiers, key modifiers, `.exact`, mouse button modifiers (diakses 2026-10-09)
- [Conditional Rendering — Vue.js Guide](https://vuejs.org/guide/essentials/conditional) — `v-if` vs `v-show`, `v-if` dengan `v-for`, `<template>` grouping (diakses 2026-10-09)
- [List Rendering — Vue.js Guide](https://vuejs.org/guide/essentials/list) — `key`, in-place patch, filtering/sorting via computed, deteksi perubahan array (diakses 2026-10-09)
- [Class and Style Bindings — Vue.js Guide](https://vuejs.org/guide/essentials/class-and-style) — binding class/style pada `v-bind` (diakses 2026-10-09)
- [Security — Vue.js Guide](https://vuejs.org/guide/best-practices/security) — XSS, HTML/URL/style/JS injection (diakses 2026-10-09)
- [Production Deployment — Vue.js Guide](https://vuejs.org/guide/best-practices/production-deployment) — dev warnings dibuang di production build (diakses 2026-10-09)
- [Auto-imports — Nuxt Docs 4.x](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — components/composables auto-import, `#imports` (diakses 2026-10-09)
- [plugins — Nuxt Docs 4.x](https://nuxt.com/docs/4.x/directory-structure/app/plugins) — registrasi custom directive, `.client`/`.server`, `getSSRProps` (diakses 2026-10-09)

## Related

- [template-syntax](/concepts/learning/template-syntax) — anatomi directive: argument, dynamic argument, modifiers, class/style binding
- [custom-directives](/concepts/learning/custom-directives) — membuat directive sendiri, hooks, SSR & Nuxt
- [event-handling](/concepts/learning/event-handling) — `v-on` (event/key/mouse modifiers) secara mendalam
- [component-v-model](/concepts/learning/component-v-model) — `v-model` pada component: prop + emit, `defineModel()`
- [slots](/concepts/learning/slots) — `v-slot` / `#` sebagai directive
- [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) — dasar penulisan template
- [template-compilation](/concepts/learning/template-compilation) — bagaimana directive dikompilasi
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — attribute yang jatuh ke root component
- [async-components](/concepts/learning/async-components) — `<Suspense>` untuk async render di SSR
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #21–#40 dari 82 topik
