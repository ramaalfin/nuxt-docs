# Event Handling

> 

## Event Handling

> **Urutan baca**: posisi **#5, #7, #18** dari 82 (topik `binding-events`,
> `event-handling`, `inline--method-handlers`) · seksi 10. Event Handling —
> [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) · Sebelumnya: #4 rendering-lists → [template-directives](/concepts/learning/template-directives) ·
> Berikutnya: #6 events → [component-events](/concepts/learning/component-events)

**Kenapa event Vue tidak sama seperti onclick biasa?**
Karena Vue menambahkan tata bahasa di atas DOM events: shorthand `@click`,
handler method, modifiers seperti `.prevent` yang menggantikan
`event.preventDefault()` manual. Tanpa memahami pola ini, membaca kode Vue
akan terasa seperti membaca singkatan tanpa kunci. Halaman ini juga
menjelaskan perubahan di Vue 3 (tak ada lagi `.native`) yang sering membuat
kode Vue 2 error saat dimigrasikan.

Vue mendengarkan DOM event lewat directive **v-on**, dengan shorthand `@`.
Nilai dari `v-on` berupa salah satu dari dua hal:

1. **Inline handler** — ekspresi JavaScript inline yang dijalankan saat event
terjadi (mirip atribut `onclick` native).
2. **Method handler** — nama (atau path) method yang didefinisikan di komponen.

## v-on Syntax

```vue
<!-- full form -->
<button v-on:click="handler">Kirim</button>

<!-- shorthand (paling umum) -->
<button @click="handler">Kirim</button>

<!-- modifier -->
<form @submit.prevent="onSubmit">…</form>

<!-- event name dinamis (dynamic argument) -->
<a v-on:[eventName]="doSomething">…</a>
<a @[eventName]="doSomething">…</a>
```

Aturan sintaks dari halaman [Template Syntax](https://vuejs.org/guide/essentials/template-syntax):

- **Argument** `v-on:` = nama event (`click`, `submit`, `keydown`).
- **Dynamic argument** diapit `[...]]`, hasil evaluasi harus string; `null`
menghapus binding; nilai non-string memicu warning.
- Ekspresi dinamis tidak boleh mengandung spasi/tanda kutip di dalam atribut HTML
(mis. `:['foo' + bar]` → warning kompilasi).
- **Modifier** = postfix bertitik (`.prevent`, `.enter`, …).

```vue-html
<!-- nama event dari state -->
<input v-on:[eventName]="doSomething" />

<!-- null menghapus binding -->
<a :[attributeName]="url">…</a>   <!-- attributeName = null → binding dilepas -->
```

## Inline Handlers

Untuk kasus sederhana, ekspresi inline paling ringkas:

```vue
<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>

<template>
  <button @click="count++">Add 1</button>
  <p>Count is: {{ count }}</p>
</template>
```

Inline handler juga boleh memanggil method dengan argumen kustom:

```vue
<script setup>
function say(message) {
  alert(message)
}
</script>

<template>
  <button @click="say('hello')">Say hello</button>
  <button @click="say('bye')">Say bye</button>
</template>
```

## Method Handlers

Untuk logika yang lebih kompleks, bind nama method:

```vue
<script setup>
import { ref } from 'vue'

const name = ref('Vue.js')

function greet(event) {
  alert(`Hello ${name.value}!`)
  if (event) alert(event.target.tagName)   // event = native DOM Event
}
</script>

<template>
  <button @click="greet">Greet</button>
</template>
```

Method handler **otomatis menerima native DOM Event object** sebagai argumen pertama.

### Deteksi method vs inline

Kompilator template memutuskan berdasarkan nilai string `v-on`:

<table>
<thead>
  <tr>
    <th>
      Nilai <code>
        @x="..."
      </code>
    </th>
    
    <th>
      Dihitung sebagai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        foo
      </code>
    </td>
    
    <td>
      method handler
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        foo.bar
      </code>
    </td>
    
    <td>
      method handler (property path)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        foo['bar']
      </code>
    </td>
    
    <td>
      method handler (property path)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        foo()
      </code>
    </td>
    
    <td>
      <strong>
        inline
      </strong>
      
       handler
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        count++
      </code>
    </td>
    
    <td>
      <strong>
        inline
      </strong>
      
       handler
    </td>
  </tr>
</tbody>
</table>

Konsekuensinya: `@click="greet"` menerima event, sedangkan `@click="greet()"`**tidak** meneruskan event (sudah dipanggil tanpa argumen).

## Argumen Event: `$event`

Kadang inline handler tetap butuh akses DOM event asli. Dua cara:

```vue-html
<!-- 1. special variable $event -->
<button @click="warn('Form cannot be submitted yet.', $event)">Submit</button>

<!-- 2. inline arrow function -->
<button @click="(event) => warn('Form cannot be submitted yet.', event)">Submit</button>
```

```js
function warn(message, event) {
  if (event) event.preventDefault()
  alert(message)
}
```

### Urutan argumen pada inline handler

Handler dipanggil dengan **argumen persis sesuai yang tertulis di template** —
tidak ada argumen event yang disisipkan otomatis begitu kamu menulis argumen kustom:

```vue-html
<!-- ✅ save('draft', event) -->
<button @click="save('draft', $event)">Simpan draft</button>

<!-- ✅ arrow function: kontrol urutan sendiri -->
<button @click="(e) => save('draft', e)">Simpan draft</button>

<!-- ❌ Salah: save('draft') saja — event TIDAK ikut otomatis,
     padahal handler butuh event untuk preventDefault -->
<button @click="save('draft')">Simpan draft</button>
```

Untuk **component events**, `$event` adalah payload yang di-`emit` child (bukan
DOM event) — lihat bagian Custom Events.

## Event Modifiers

Modifier menghilangkan kebutuhan `event.preventDefault()` / `event.stopPropagation()`
manual agar handler murni soal data.

<table>
<thead>
  <tr>
    <th>
      Modifier
    </th>
    
    <th>
      Fungsi
    </th>
    
    <th>
      Setara <code>
        addEventListener
      </code>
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
    </td>
    
    <td>
      —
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
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .self
      </code>
    </td>
    
    <td>
      handler hanya jika <code>
        event.target
      </code>
      
       = elemen itu sendiri
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .capture
      </code>
    </td>
    
    <td>
      mode capture
    </td>
    
    <td>
      <code>
        { capture: true }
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
      handler sekali saja
    </td>
    
    <td>
      <code>
        { once: true }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .passive
      </code>
    </td>
    
    <td>
      menandai listener passive
    </td>
    
    <td>
      <code>
        { passive: true }
      </code>
    </td>
  </tr>
</tbody>
</table>

```vue-html
<!-- hentikan propagasi -->
<a @click.stop="doThis"></a>

<!-- submit tidak reload halaman -->
<form @submit.prevent="onSubmit"></form>

<!-- chaining -->
<a @click.stop.prevent="doThat"></a>

<!-- modifier saja (tanpa handler ekspresi) -->
<form @submit.prevent></form>

<!-- hanya jika target = elemennya sendiri, bukan child -->
<div @click.self="doThat">…</div>

<!-- capture: child ditangani sebelum handler di elemen ini -->
<div @click.capture="doThis">…</div>

<!-- sekali -->
<a @click.once="doThis"></a>

<!-- passive: scroll langsung jalan, tidak menunggu handler -->
<div @scroll.passive="onScroll">…</div>
```

**Urutan modifier penting** — kode di-generate mengikuti urutan penulisan:

```vue-html
<!-- prevent default click pada elemen INI dan anak-anaknya -->
<div @click.prevent.self="doThat">…</div>

<!-- hanya prevent default pada elemen INI sendiri -->
<div @click.self.prevent="doThat">…</div>
```

> Jangan gabungkan `.passive` dan `.prevent` — `.passive` sudah menyatakan bahwa
> kamu tidak akan mencegah default behavior, dan browser biasanya memberi warning.

## Key Modifiers

```vue-html
<!-- handler hanya saat key = Enter -->
<input @keyup.enter="submit" />
```

Setiap nama key dari
[`KeyboardEvent.key`](https://developer.mozilla.org/en-US/docs/Web/API/UI_Events/Keyboard_event_key_values)
boleh dipakai sebagai modifier dalam bentuk kebab-case:

```vue-html
<input @keyup.page-down="onPageDown" />   <!-- $event.key === 'PageDown' -->
<input @keyup.page-down.prevent="onPageDown" />
```

### Key aliases

<table>
<thead>
  <tr>
    <th>
      Alias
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
        .enter
      </code>
    </td>
    
    <td>
      Enter
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .tab
      </code>
    </td>
    
    <td>
      Tab
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .delete
      </code>
    </td>
    
    <td>
      Menangkap <strong>
        Delete
      </strong>
      
       dan <strong>
        Backspace
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .esc
      </code>
    </td>
    
    <td>
      Escape
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .space
      </code>
    </td>
    
    <td>
      Space
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .up
      </code>
      
       <code>
        .down
      </code>
      
       <code>
        .left
      </code>
      
       <code>
        .right
      </code>
    </td>
    
    <td>
      Panah
    </td>
  </tr>
</tbody>
</table>

### System modifier keys

`.ctrl` · `.alt` · `.shift` · `.meta`

```vue-html
<!-- Alt + Enter -->
<input @keyup.alt.enter="clear" />

<!-- Ctrl + Click -->
<div @click.ctrl="doSomething">Do something</div>
```

Catatan: di Mac, `meta` = Command (⌘); di Windows, `meta` = Windows key (⊞).
Untuk `keyup`, modifier key harus **sedang ditekan saat key lain dilepas** —
`keyup.ctrl` tidak terpicu kalau hanya melepas `ctrl` sendiri.

### `.exact`

Mengontrol kombinasi system modifier yang persis dibutuhkan:

```vue-html
<!-- tetap terpicu walau Alt/Shift ikut -->
<button @click.ctrl="onClick">A</button>

<!-- hanya saat Ctrl dan TIDAK ada key lain -->
<button @click.ctrl.exact="onCtrlClick">A</button>

<!-- hanya tanpa system modifier sama sekali -->
<button @click.exact="onClick">A</button>
```

### keyCode dihapus di Vue 3

- **BREAKING**: angka (keyCode) sebagai modifier `v-on` tidak lagi didukung
(`@keyup.13` → `@keyup.enter`).
- **BREAKING**: `config.keyCodes` tidak didukung — alias kustom harus diganti
kebabs-case nama key (`Vue.config.keyCodes = { f1: 112 }` tidak berlaku).
- Karakter tanda baca tertentu tidak bisa dipakai sebagai modifier (`"`, `'`,
`/`, `=`, `>`, `.`) — untuk karakter itu gunakan pengecekan manual di handler
(`@keydown` + `$event.key`).

## Mouse Button Modifiers

- `.left`
- `.right`
- `.middle`

```vue-html
<!-- alternatif A: event contextmenu native (paling umum untuk menu) -->
<li @contextmenu.prevent="openMenu($event, topic)">{{ topic.title }}</li>

<!-- alternatif B: membatasi event click biasa ke tombol kanan -->
<li @click.right.prevent="openMenu($event, topic)">{{ topic.title }}</li>
```

Catatan resmi: nama modifier mengikuti layout mouse kaku (**main**, **secondary**,
**auxiliary**) — bukan tombol fisik. Trackpad dua jari bisa memicu `.right`, satu
jari `.left`, dsb.

> Jangan bingung `@click.right` dengan `@contextmenu`: `contextmenu` adalah event
> native yang selalu terpicu klik kanan; `@click.right` membatasi `click` ke tombol
> kanan.

## Tidak Ada `.native` di Vue 3

- **BREAKING**: modifier `.native` untuk `v-on` **dihapus** di Vue 3.
- Di Vue 2, `@click.native` memasang native DOM listener ke root element child.
- Di Vue 3, listener yang **tidak** dideclare sebagai event komponen (di `emits`)
otomatis dipasang sebagai **native listener** ke root element child (kecuali
child menyetel `inheritAttrs: false`).

```vue
<!-- Vue 2 -->
<my-component @close="handleComponentEvent" @click.native="handleNativeClickEvent" />

<!-- Vue 3 -->
<my-component @close="handleComponentEvent" @click="handleNativeClickEvent" />
<!-- Child harus declare: emits: ['close'] -->
```

Strategi migrasi: hapus semua `.native`, dan pastikan setiap komponen mendeklarasikan
event-nya dengan `emits`/`defineEmits` (lihat [component-events](/concepts/learning/component-events),
[fallthrough-attributes](/concepts/learning/fallthrough-attributes)).

## Custom Events (Silang ke Component Events)

Saat listener dipasang pada **komponen**, ia mendengar `$emit`, bukan DOM event:

```vue
<!-- Child -->
<script setup>
const emit = defineEmits(['send', 'retry'])
function onKey() {
  if (input.value) emit('send', input.value)
}
</script>

<template>
  <textarea @keydown.enter.prevent="onKey" />
</template>

<!-- Parent -->
<ChatInput @send="handleSend" @retry="handleRetry" />
```

Fakta penting (dari [Component Events](https://vuejs.org/guide/components/events)):

- **Case transformation otomatis** — emit `someEvent`, listen `@some-event`;
**disarankan pakai kebab-case** di template.
- Modifier `.once` juga berlaku untuk listener komponen: `@some-event.once="cb"`.
- **Component events tidak bubble** — hanya direct child yang bisa didengar;
untuk sibling/deep nesting pakai state management (Pinia) atau emit ke parent.
- Extra argumen `$emit('foo', 1, 2, 3)` diteruskan ke listener (3 argumen).
- Mendeklarasikan event di `emits`/`defineEmits` membuat Vue mengecualikannya dari
fallthrough attributes, dan membatasi listener `click` ke event komponen saja.

```vue
<script setup>
const emit = defineEmits({
  submit: ({ email, password }) => !!(email && password)
})
</script>
```

## Contoh: `<script setup>`

### 1. Kirim pesan: `@keydown.enter.exact` (Shift+Enter tetap newline)

```vue
<script setup>
import { ref } from 'vue'

const text = ref('')
const emit = defineEmits(['send'])

function send() {
  const value = text.value.trim()
  if (!value) return
  emit('send', value)
  text.value = ''
}
</script>

<template>
  <!-- .exact: hanya Enter tanpa modifier sistem → Shift+Enter
       tidak terpicu dan tetap menghasilkan newline bawaan textarea -->
  <textarea
    v-model="text"
    placeholder="Tulis pesan…"
    @keydown.enter.exact.prevent="send"
  />
</template>
```

### 2. Form submit tanpa reload + akses `$event`

```vue
<script setup>
import { ref } from 'vue'

const email = ref('')
const error = ref('')

function onSubmit(message, event) {
  if (!email.value.includes('@')) {
    event.preventDefault()
    error.value = message
    return
  }
  error.value = ''
}
</script>

<template>
  <form @submit.prevent="onSubmit('Email tidak valid', $event)">
    <input v-model="email" type="email" />
    <button type="submit">Login</button>
    <p v-if="error">{{ error }}</p>
  </form>
</template>
```

### 3. Stop streaming + debounce pencarian (AskVue)

```vue
<script setup>
import { ref, onUnmounted } from 'vue'

const query = ref('')
const results = ref([])
let timer = null

function onSearch() {
  clearTimeout(timer)
  timer = setTimeout(async () => {
    if (!query.value) return (results.value = [])
    results.value = await $fetch('/api/topics', {
      query: { q: query.value }
    })
  }, 300) // debounce 300ms
}

onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <input
    v-model="query"
    @input="onSearch"
    @keydown.esc="query = ''"
  />
  <ul>
    <li v-for="t in results" :key="t.slug">{{ t.title }}</li>
  </ul>
</template>
```

### 4. Klik mouse kanan + `.self` + `.capture`

```vue
<script setup>
import { ref } from 'vue')

const menu = ref({ open: false, x: 0, y: 0 })

function openMenu(e) {
  menu.value = { open: true, x: e.clientX, y: e.clientY }
}
function close() {
  menu.value.open = false
}
</script>

<template>
  <!-- .capture: klik di child mana pun langsung menutup menu -->
  <main @click.capture="close">
    <ul>
      <li
        v-for="t in topics"
        :key="t.slug"
        @click.right.prevent="openMenu($event)"
      >
        {{ t.title }}
      </li>
    </ul>

    <!-- .self: klik panel kosong menutup, klik isi panel tidak -->
    <div v-if="menu.open" class="ctx-menu" @click.self="close">
      <button @click.stop="close">Buka topik</button>
    </div>
  </main>
</template>
```

### 5. `.passive` pada scroll

```vue
<script setup>
import { ref } from 'vue'
const scrolled = ref(false)

function onScroll(e) {
  scrolled.value = e.target.scrollTop > 40
}
</script>

<template>
  <!-- .passive: scroll tetap smooth walau handler berat -->
  <div class="chat-scroll" @scroll.passive="onScroll">
    <slot />
  </div>
</template>
```

## Contoh: Options API

```js
export default {
  data() {
    return { count: 0, log: [] }
  },
  methods: {
    greet(event) {
      // this = current active instance
      alert(`Hello ${this.name}!`)
      if (event) alert(event.target.tagName)
    },
    warn(message, event) {
      if (event) event.preventDefault()
      this.log.push(message)
    }
    // Catatan: arrow function di methods kehilangan `this`
  }
}
```

```vue-html
<button @click="greet">Greet</button>
<button @click="warn('stop', $event)">Stop</button>
<button @click="count++">Inline tetap boleh</button>
```

## Nuxt / SSR

- **Event handler tidak pernah berjalan di server.** Tidak ada DOM, tidak ada
user interaction. Server hanya menghasilkan HTML beserta atribut `@…` yang
dikompilasi menjadi listener client.
- **Hydration memasang listener.** Saat Vue hydrate, ia mencocokkan node dan
menyambungkan event listener — inilah kenapa hydration mismatch membuat tombol
tidak berfungsi (listener menempel ke node yang salah / dilepas ulang).
- **Jangan sentuh window/document di root scope** hanya untuk keperluan event
saat SSR; daftarkan listener di `onMounted` dan lepas di `onUnmounted`.
- **Native event pada komponen Nuxt** (`NuxtLink`, dsb) tetap diperlakukan sama:
`@click.prevent`, `@click.stop` berlaku pada elemen hasil render.

```vue
<script setup>
import { onMounted, onUnmounted } from 'vue'

let onKeydown

onMounted(() => {
  onKeydown = (e) => {
    if (e.key === 'k' && (e.metaKey || e.ctrlKey)) openPalette()
  }
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>
```

> Alternatif tanpa boilerplate: composable `useMagicKeys` /
> `useEventListener` dari [VueUse](https://vueuse.org) (lihat roadmap topik `vueuse`).

### Binding dinamis nama event di Nuxt

```vue
<script setup>
const eventName = ref('click')
</script>

<template>
  <button @[eventName]="onClick">…</button>
</template>
```

## Pitfall / Kesalahan Umum

### 1. Handler method dipanggil saat bind (tanpa tanda kurung sudah benar)

```vue
<script setup>
function submit() { /* ... */ }
</script>

<template>
<!-- ❌ Salah: submit() dievaluasi saat render, hasilnya (undefined) jadi handler -->
<button @click="submit()">Kirim</button>

<!-- ✅ Method handler -->
<button @click="submit">Kirim</button>

<!-- ✅ Inline handler dengan argumen -->
<button @click="submit('draft')">Simpan draft</button>
</template>
```

### 2. `.prevent` lupa pada form

```vue-html
<!-- ❌ reload halaman -->
<form @submit="onSubmit">

<!-- ✅ -->
<form @submit.prevent="onSubmit">
```

### 3. `.passive` + `.prevent`

```vue-html
<!-- ❌ browser warning: passive tidak boleh bersama prevent -->
<div @scroll.passive.prevent="onScroll">…</div>

<!-- ✅ -->
<div @scroll.passive="onScroll">…</div>
```

### 4. Pakai keyCode lama

```vue-html
<!-- ❌ Vue 3: modifier angka sudah dihapus -->
<input @keyup.13="submit" />

<!-- ✅ -->
<input @keyup.enter="submit" />
```

### 5. `.native` di Vue 3

```vue-html
<!-- ❌ modifier tidak ada lagi, justru listener jatuh ke root child -->
<Modal @click.native="open" />

<!-- ✅ declare event-nya, lalu listen normal -->
<Modal @open="open" />
```

### 6. `.self` vs `.stop` tertukar

```vue-html
<!-- ❌ Salah paham: .self TIDAK menghentikan bubbling, ia hanya
     mengabaikan event dari child -->
<div @click.self="onlyHere">…</div>

<!-- ✅ hentikan bubbling -->
<div @click.stop="doThat">…</div>
```

### 7. Event komponen dianggap bubble

```vue-html
<!-- ❌ listener ini hanya untuk <Child> langsung -->
<Parent>
  <Child @change="onChange" />
</Parent>

<!-- ✅ parent re-emit, atau pakai store -->
```

## Perbandingan

### Inline handler vs method handler

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Inline handler
    </th>
    
    <th>
      Method handler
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
        @click="count++"
      </code>
    </td>
    
    <td>
      <code>
        @click="increment"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Argumen event
    </td>
    
    <td>
      butuh <code>
        $event
      </code>
      
       eksplisit
    </td>
    
    <td>
      otomatis argumen pertama
    </td>
  </tr>
  
  <tr>
    <td>
      Argumen kustom
    </td>
    
    <td>
      langsung di template
    </td>
    
    <td>
      lewat inline: <code>
        @click="fn(a)"
      </code>
      
       atau arrow
    </td>
  </tr>
  
  <tr>
    <td>
      Deteksi
    </td>
    
    <td>
      mengandung <code>
        ()
      </code>
      
       atau operator (<code>
        foo()
      </code>
      
      , <code>
        count++
      </code>
      
      )
    </td>
    
    <td>
      identifier / property path (<code>
        foo
      </code>
      
      , <code>
        foo.bar
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Reuse & test
    </td>
    
    <td>
      sulit (tertulis di template)
    </td>
    
    <td>
      mudah (di <code>
        <script>
      </code>
      
      , bisa unit test)
    </td>
  </tr>
  
  <tr>
    <td>
      Kebacaan
    </td>
    
    <td>
      OK untuk 1–2 operasi
    </td>
    
    <td>
      untuk logika > 1 baris
    </td>
  </tr>
  
  <tr>
    <td>
      Rekomendasi
    </td>
    
    <td>
      komponen kecil, ekspresi trivial
    </td>
    
    <td>
      default untuk handler nyata
    </td>
  </tr>
</tbody>
</table>

### Modifier vs JS manual

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Dengan modifier
    </th>
    
    <th>
      JS manual
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Cegah reload form
    </td>
    
    <td>
      <code>
        @submit.prevent
      </code>
    </td>
    
    <td>
      <code>
        e.preventDefault()
      </code>
      
       di handler
    </td>
  </tr>
  
  <tr>
    <td>
      Stop bubbling
    </td>
    
    <td>
      <code>
        @click.stop
      </code>
    </td>
    
    <td>
      <code>
        e.stopPropagation()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Hanya elemen sendiri
    </td>
    
    <td>
      <code>
        @click.self
      </code>
    </td>
    
    <td>
      <code>
        if (e.target !== e.currentTarget) return
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Sekali jalan
    </td>
    
    <td>
      <code>
        @click.once
      </code>
    </td>
    
    <td>
      flag/<code>
        removeEventListener
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Scroll responsif
    </td>
    
    <td>
      <code>
        @scroll.passive
      </code>
    </td>
    
    <td>
      <code>
        { passive: true }
      </code>
      
       di <code>
        addEventListener
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kombinasi tombol
    </td>
    
    <td>
      <code>
        @click.ctrl.exact
      </code>
    </td>
    
    <td>
      pengecekan <code>
        e.ctrlKey && !e.altKey …
      </code>
    </td>
  </tr>
</tbody>
</table>

### Listener DOM vs listener komponen

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      DOM event (<code>
        <button>
      </code>
      
      , <code>
        <form>
      </code>
      
      )
    </th>
    
    <th>
      Component event (<code>
        <ChatInput>
      </code>
      
      )
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sumber
    </td>
    
    <td>
      browser (<code>
        click
      </code>
      
      , <code>
        keydown
      </code>
      
      )
    </td>
    
    <td>
      <code>
        $emit('send')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Bubble
    </td>
    
    <td>
      ya (sampai root)
    </td>
    
    <td>
      <strong>
        tidak
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Payload
    </td>
    
    <td>
      <code>
        Event
      </code>
      
       object
    </td>
    
    <td>
      data bebas
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .native
      </code>
    </td>
    
    <td>
      tidak relevan
    </td>
    
    <td>
      <strong>
        dihapus di Vue 3
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Declared via
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        defineEmits
      </code>
      
       / <code>
        emits
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Modifier
    </td>
    
    <td>
      lengkap (<code>
        .stop
      </code>
      
      , <code>
        .capture
      </code>
      
      , …)
    </td>
    
    <td>
      <code>
        .once
      </code>
      
       didukung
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
      Listen event
    </td>
    
    <td>
      <code>
        @click="handler"
      </code>
      
       / <code>
        v-on:click="handler"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Inline ekspresi
    </td>
    
    <td>
      <code>
        @click="count++"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Argumen kustom
    </td>
    
    <td>
      <code>
        @click="say('hi')"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses event asli
    </td>
    
    <td>
      <code>
        @click="fn('x', $event)"
      </code>
      
       atau <code>
        @click="(e) => fn('x', e)"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Stop bubbling
    </td>
    
    <td>
      <code>
        @click.stop
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Cegah default
    </td>
    
    <td>
      <code>
        @submit.prevent
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Capture phase
    </td>
    
    <td>
      <code>
        @click.capture
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Hanya elemen sendiri
    </td>
    
    <td>
      <code>
        @click.self
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Sekali
    </td>
    
    <td>
      <code>
        @click.once
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Passive scroll
    </td>
    
    <td>
      <code>
        @scroll.passive
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Enter kirim
    </td>
    
    <td>
      <code>
        @keydown.enter
      </code>
      
       / <code>
        @keyup.enter
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Esc tutup
    </td>
    
    <td>
      <code>
        @keydown.esc
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Ctrl+K
    </td>
    
    <td>
      <code>
        @keydown.ctrl.k
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kombinasi persis
    </td>
    
    <td>
      <code>
        @keydown.ctrl.exact.k
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Tombol mouse
    </td>
    
    <td>
      <code>
        @click.left
      </code>
      
       / <code>
        @click.right
      </code>
      
       / <code>
        @click.middle
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Event dinamis
    </td>
    
    <td>
      <code>
        @[eventName]="handler"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Chain modifier
    </td>
    
    <td>
      <code>
        @click.stop.prevent
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Component event
    </td>
    
    <td>
      <code>
        @send="handleSend"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Component sekali
    </td>
    
    <td>
      <code>
        @send.once="handleSend"
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Default pakai method handler** untuk logika apa pun selain ekspresi satu baris
— lebih mudah dites dan dibaca.
2. **Pakai modifier, bukan JS manual** — `@submit.prevent`, `@click.stop` lebih
jelas dan bebas duplikasi.
3. **.prevent wajib untuk <form @submit>** dan `@contextmenu` yang tidak boleh
muncul menu native.
4. **.passive untuk scroll/touchmove** di area performa-sensitive; jangan
digabung `.prevent`.
5. **.exact untuk shortcut keyboard/mouse** agar tidak bentrok dengan shortcut
browser/OS.
6. **Declare semua component event di defineEmits** — mencegah konflik native
listener dan membuat API komponen eksplisit (lihat [component-events](/concepts/learning/component-events)).
7. **Listener komponen pakai kebab-case** — `@increase-by`, bukan `@increaseBy`.
8. **Hindari $event berantai** — kalau handler perlu > 2 argumen, buat method
atau arrow function.
9. **Jangan pasang listener browser di root scope setup()** di Nuxt — daftarkan
di `onMounted`, lepas di `onUnmounted` (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks)).
10. **Untuk form kompleks** serahkan validasi ke library (`vee-validate`) dan
handler hanya menangani submit/orientasi alur.

## Sumber

- [https://vuejs.org/guide/essentials/event-handling.html](https://vuejs.org/guide/essentials/event-handling.html)
- [https://vuejs.org/guide/components/events.html](https://vuejs.org/guide/components/events.html)
- [https://vuejs.org/guide/essentials/template-syntax.html](https://vuejs.org/guide/essentials/template-syntax.html)
- [https://v3-migration.vuejs.org/breaking-changes/keycode-modifiers.html](https://v3-migration.vuejs.org/breaking-changes/keycode-modifiers.html)
- [https://v3-migration.vuejs.org/breaking-changes/v-on-native-modifier-removed.html](https://v3-migration.vuejs.org/breaking-changes/v-on-native-modifier-removed.html)

## Related

- [component-events](/concepts/learning/component-events) — `$emit`, `defineEmits`, payload, validasi event
- [template-syntax](/concepts/learning/template-syntax) — sintaks directive `v-on:`, dynamic argument, modifier
- [template-directives](/concepts/learning/template-directives) — `v-on` dalam daftar directive lengkap
- [component-v-model](/concepts/learning/component-v-model) — `v-model` sebagai shorthand `:modelValue` + `@update:modelValue`
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — listener jatuh ke root child bila tidak dideclare
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — kapan listener dipasang/dilepas, `onMounted` untuk listener browser
- [error-handling](/concepts/learning/error-handling) — error di dalam handler ditangkap `app.config.errorHandler`
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #5, #7, #18 pada urutan 82 topik
