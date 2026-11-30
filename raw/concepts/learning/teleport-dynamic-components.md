# Teleport & komponen dinamis — modal portal, <component :is>, KeepAlive

> 

## Teleport & Komponen Dinamis

> **Urutan baca**: #66 teleport-components dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 12. Advanced Topics (Tahap 4).
> Sebelumnya: #64–65 transition → [vue-transitions](/concepts/learning/vue-transitions) · Berikutnya: #67–69 baca alternatif UI → ringkas di [tailwind-css](/concepts/learning/tailwind-css) bagian H · lalu #70 performance → [vue-performance](/concepts/learning/vue-performance) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa modal harus "di-teleport", bukan biasa saja?**
Coba buat modal dengan `position: fixed` di komponen yang kebetulan berada di
dalam container ber-`overflow: hidden` — modalnya terpotong, dan memperbaikinya
dengan z-index berlapis adalah perjalanan ke frustasi klasik. `<Teleport>`
memindahkan render modal langsung ke `<body>`, keluar dari semua "kotak"
tak terlihat. Ditambah dynamic components (`<component :is>`) — dua alat untuk
menyusun UI yang tampil sesuai konteks.

Halaman ini menutup topik **#66 teleport-components** — dua mekanisme inti Vue untuk **struktur render yang fleksibel**: `<Teleport>` (memindahkan sebagian template ke node DOM di luar hierarki komponen, bagian A–C) dan **komponen dinamis** (`<component :is>`, `<KeepAlive>`, async component + `<Suspense>`, bagian D–F). Di AskVue, keduanya menopang UI kritis: `ConfirmDialog` yang di-teleport ke `body` dengan animasi fade (bagian G), panel navigasi mobile, dan render editor markdown per topik lewat `defineAsyncComponent`.

Struktur halaman:

<table>
<thead>
  <tr>
    <th>
      Bagian
    </th>
    
    <th>
      Topik
    </th>
    
    <th>
      Isi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      A
    </td>
    
    <td>
      <code>
        <Teleport>
      </code>
    </td>
    
    <td>
      kenapa portal dibutuhkan, prop <code>
        to
      </code>
      
      /<code>
        disabled
      </code>
      
      /<code>
        defer
      </code>
      
      , multi-teleport
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      Runtime & perilaku
    </td>
    
    <td>
      kapan node dipindah, <code>
        <Transition>
      </code>
      
      , fokus keyboard, Escape
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      SSR/Nuxt
    </td>
    
    <td>
      render server, hydration mismatch, <code>
        document
      </code>
      
       guard
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      <code>
        <component :is>
      </code>
    </td>
    
    <td>
      string/component object, vs <code>
        v-if
      </code>
      
       chain, props/events/slots, identity
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      <code>
        <KeepAlive>
      </code>
    </td>
    
    <td>
      <code>
        include
      </code>
      
      /<code>
        exclude
      </code>
      
      /<code>
        max
      </code>
      
      , <code>
        onActivated
      </code>
      
      /<code>
        onDeactivated
      </code>
      
      , NuxtPage keepalive
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      Async component
    </td>
    
    <td>
      <code>
        defineAsyncComponent
      </code>
      
       + <code>
        :is
      </code>
      
       + <code>
        <Suspense>
      </code>
      
      , code splitting
    </td>
  </tr>
  
  <tr>
    <td>
      G
    </td>
    
    <td>
      Praktik AskVue
    </td>
    
    <td>
      <code>
        ConfirmDialog
      </code>
      
      , panel nav mobile, editor markdown per topik
    </td>
  </tr>
  
  <tr>
    <td>
      H
    </td>
    
    <td>
      Pitfall, Perbandingan, Quick Reference, Best Practices, Nuxt/SSR, Sumber, Related
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

## A. `<Teleport>`: Portal keluar dari pohon komponen

### A.1 Kenapa portal dibutuhkan

Docs Vue mendefinisikan `<Teleport>` sebagai komponen built-in yang mengizinkan kita "meng-teleport" sebagian template komponen ke **node DOM yang ada di luar hierarki DOM komponen itu**. Kasus paling umum: **full-screen modal** — secara logis tombol pemicu dan modal milik komponen yang sama (state open/close sama), tetapi secara visual modal harus muncul di tempat lain di DOM.

Masalah nyata tanpa Teleport (semua diverifikasi dari docs):

1. **position: fixed relatif terhadap viewport hanya berlaku jika tidak ada ancestor dengan transform, perspective, atau filter**. Jika `<div class="outer">` dianimasikan dengan transform, layout modal pecah.
2. **z-index dibatasi oleh containing element** — elemen lain yang overlap dengan ancestor dan punya `z-index` lebih tinggi akan menutupi modal.
3. **Overflow terpotong** — ancestor dengan `overflow: hidden/auto` (kartu, sidebar, tabel scroll) memotong konten `absolute` yang jadi anaknya, meski `fixed` tidak selamat dari kasus transform di poin 1.
4. **Aksesibilitas fokus** — focus trap dan urutan tab pada modal bekerja lebih bersih ketika modal fisiknya berada di akhir `<body>` (satu stacking context yang sama, tidak tercampur DOM aplikasi).

Struktur HTML tanpa Teleport (dari docs):

```html
<div class="outer">
  <h3>Vue Teleport Example</h3>
  <div>
    <MyModal />
  </div>
</div>
```

`MyModal` tanpa Teleport — modal jadi anak dalam pohon Vue, ikut masalah di atas:

```vue
<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <button @click="open = true">Open Modal</button>

  <div v-if="open" class="modal">
    <p>Hello from the modal!</p>
    <button @click="open = false">Close</button>
  </div>
</template>

<style scoped>
.modal {
  position: fixed;
  z-index: 999;
  top: 20%;
  left: 50%;
  width: 300px;
  margin-left: -150px;
}
</style>
```

Dengan Teleport, fragmen yang sama dipindah ke `<body>`:

```vue
<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <button @click="open = true">Open Modal</button>

  <Teleport to="body">
    <div v-if="open" class="modal">
      <p>Hello from the modal!</p>
      <button @click="open = false">Close</button>
    </div>
  </Teleport>
</template>
```

### A.2 Prop `to`: selector CSS atau node DOM

`to` **wajib** (required). Docs API menyebutnya: *"Specify target container. Can either be a selector or an actual element."* Bentuk yang didukung:

```vue
<Teleport to="#some-id" />
<Teleport to=".some-class" />
<Teleport to="[data-teleport]" />

<!-- berupa ref ke elemen DOM nyata -->
<script setup>
import { ref } from 'vue'
const sidebarEl = ref(null)   // <aside ref="sidebarEl"> di template lain
</script>

<Teleport :to="sidebarEl">
  <div>Di dalam sidebar</div>
</Teleport>
```

Aturan penting dari guide: **target to harus sudah ada di DOM saat <Teleport> di-mount**. Idealnya target berada **di luar seluruh aplikasi Vue** (mis. `body` atau elemen statis di `index.html`). Jika target dirender oleh Vue, elemen itu harus ter-mount **sebelum** `<Teleport>` — atau gunakan `defer` (A.4).

### A.3 `disabled`: Teleport responsif (overlay desktop, inline mobile)

Prop `disabled` (boolean, bisa berubah dinamis) membuat konten tetap di lokasi aslinya alih-alih dipindah. Kasus docs: render komponen sebagai overlay di desktop, inline di mobile.

```vue
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const isMobile = ref(false)

function onResize() {
  isMobile.value = window.matchMedia('(max-width: 767px)').matches
}

onMounted(() => {
  onResize()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <!-- mobile: drawer tetap di alur layout; desktop: overlay ke body -->
  <Teleport to="body" :disabled="isMobile">
    <nav class="nav-panel" :class="{ 'nav-panel--inline': isMobile }">
      <slot />
    </nav>
  </Teleport>
</template>
```

Catatan SSR: `window.matchMedia` tidak ada di server — inisialisasi `false` lalu update di `onMounted` (hook hanya jalan di klien) menghindari hydration mismatch; detail di bagian C.

### A.4 `defer` (Vue 3.5+): target yang dirender belakangan

Props lengkap `Teleport` dari API reference:

```ts
interface TeleportProps {
  to: string | HTMLElement   // wajib
  disabled?: boolean
  defer?: boolean            // 3.5+
}
```

Dengan `defer`, resolusi target ditunda sampai bagian aplikasi lain selesai mount — memungkinkan target berupa elemen yang dirender Vue di bagian **lebih bawah** template:

```vue
<template>
  <Teleport defer to="#late-div">...</Teleport>

  <!-- di bagian template yang sama, muncul belakangan -->
  <div id="late-div"></div>
</template>
```

Batasan dari docs: elemen target **harus dirender di mount/update tick yang sama** — jika `<div>` hanya muncul satu detik kemudian, Teleport tetap melaporkan error. `defer` bekerja mirip hook `mounted`.

### A.5 Beberapa Teleport ke target yang sama

Untuk komponen `Modal` yang bisa punya banyak instance aktif bersamaan, beberapa `<Teleport>` boleh memount ke target yang sama. Urutannya **append biasa**: pemasangan (mount) yang lebih lambat ditempatkan setelah yang lebih awal, semuanya di dalam target itu.

```vue
<Teleport to="#modals">
  <div>A</div>
</Teleport>
<Teleport to="#modals">
  <div>B</div>
</Teleport>
```

Hasil render:

```html
<div id="modals">
  <div>A</div>
  <div>B</div>
</div>
```

Pola ini berguna untuk stack modal/z-index: setiap modal baru otomatis "di atas" lewat urutan DOM dalam satu container, bukan perangkat angka `z-index` manual.

### A.6 Hanya mengubah DOM, bukan hierarki logis

Pernyataan eksplisit dari docs: `<Teleport>` **hanya mengubah struktur DOM hasil render — tidak memengaruhi hierarki logis komponen**. Konsekuensinya:

- Komponen di dalam `<Teleport>` tetap **anak logis** komponen induk: props passing dan event emitting berjalan normal.
- `provide`/`inject` dari induk tetap bekerja seperti biasa (injection tidak ikut "terteleport" — konteksnya pohon logis, bupa DOM; rujuk pola di [template-syntax](/concepts/learning/template-syntax) untuk binding lain).
- Di Vue Devtools, komponen tetap bertengger di bawah induk, bukan di tempat konten fisik berpindah.

```vue
<!-- Parent.vue -->
<script setup>
import { ref } from 'vue'
import MyModal from './MyModal.vue'

const message = ref('halo dari parent')
</script>

<template>
  <!-- MyModal tetap child logis: props & events tetap jalan -->
  <Teleport to="body">
    <MyModal :msg="message" @close="message = 'ditutup'" />
  </Teleport>
</template>
```

## B. Runtime & perilaku: kapan node dipindah, Transisi, fokus

### B.1 Kapan node dipindahkan

Secara runtime, saat `<Teleport>` mount (dan `disabled` false, target ada), Vue merender slot content sebagaimana biasa lalu **memindahkan node DOM tersebut** ke dalam target. Saat `disabled` berubah dari true ke false, konten ikut berpindah; kembali ke true, konten dikembalikan ke posisi inline (sebagai anak logis di template). `v-if` pada isi `<Teleport>` (bukan pada `<Teleport>` itu sendiri) mengontrol keberadaan konten di dalam target.

### B.2 Menggabungkan dengan `<Transition>`: modal fade

Docs Teleport menunjuk ke contoh modal gabungan dengan `<Transition>`. Pola standar (rincian kelas transisi di [vue-transitions](/concepts/learning/vue-transitions)):

```vue
<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <button @click="open = true">Buka modal</button>

  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="open" class="modal-overlay" @click.self="open = false">
        <div class="modal" role="dialog" aria-modal="true" aria-label="Konfirmasi">
          <p>Halo dari modal!</p>
          <button @click="open = false">Tutup</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1050;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / 0.45);
}
.modal {
  background: white;
  border-radius: 8px;
  padding: 1.25rem;
  min-width: 280px;
}
</style>
```

Urutan nesting yang didokumentasikan untuk kombinasi lebih kompleks: `<Transition>` → `<KeepAlive>` → `<Suspense>` → `<component :is>` (lihat E.4 dan F.3).

### B.3 Focus trap sederhana + Escape key menutup

Karena modal dirender di `body`, handler keyboard global justru lebih andal daripada mengandalkan event bubbling dari pohon komponen lama. Contoh lengkap `ConfirmDialog` yang: mengunci fokus ke dalam dialog, merotasi fokus dengan Tab, menutup dengan Escape, dan melepas listener saat unmount:

```vue
<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
})
const emit = defineEmits(['confirm', 'cancel'])

const dialogEl = ref(null)
const cancelButton = ref(null)

function onKeydown(e) {
  if (!props.open) return
  if (e.key === 'Escape') {
    emit('cancel')
    return
  }
  if (e.key === 'Tab' && dialogEl.value) {
    const focusables = dialogEl.value.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

watch(
  () => props.open,
  async (val) => {
    if (val) {
      window.addEventListener('keydown', onKeydown)
      await nextTick()
      cancelButton.value?.focus()
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  }
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="cd-overlay">
      <div
        ref="dialogEl"
        class="cd-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cd-title"
      >
        <h2 id="cd-title"><slot name="title">Konfirmasi</slot></h2>
        <p><slot>Apakah kamu yakin?</slot></p>
        <div class="cd-actions">
          <button ref="cancelButton" @click="emit('cancel')">Batal</button>
          <button @click="emit('confirm')">Ya, lanjutkan</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
```

Penggunaan induk:

```vue
<script setup>
import { ref } from 'vue'
import ConfirmDialog from './ConfirmDialog.vue'

const open = ref(false)

function onConfirm() {
  console.log('aksi dijalankan')
  open.value = false
}
</script>

<template>
  <button @click="open = true">Hapus riwayat</button>
  <ConfirmDialog :open="open" @confirm="onConfirm" @cancel="open = false">
    Semua percakapan di perangkat ini akan dihapus permanen.
  </ConfirmDialog>
</template>
```

Catatan: listener `keydown` dipasang di `window` (bukan di elemen dialog) supaya tetap menerima event walau fokus sempat berpindah; pembahasan binding event lain di [template-syntax](/concepts/learning/template-syntax) dan pola emit kontrak di [error-handling](/concepts/learning/error-handling) untuk jalur error. Komunikasi induk–anak konvensional tetap di [component-events](/concepts/learning/component-events) bila dibutuhkan.

### B.4 `aria-modal` dan `role`

Modal yang baik mendeklarasikan `role="dialog"`/`alertdialog` dan `aria-modal="true"` (contoh di B.3). Karena konten dipindah ke `body`, referensi `aria-labelledby` harus menunjuk id yang unik di seluruh dokumen — perhatikan collision bila `ConfirmDialog` dipakai berkali-kali (solusi: `useId()` atau id konstan per instance via `getCurrentInstance().uid`).

## C. SSR/Nuxt: Teleport saat render server

### C.1 Perilaku render server

Bagian *Teleports* di guide SSR Vue menyatakan: teleports memerlukan perlakuan khusus saat SSR — **jika aplikasi yang dirender berisi Teleport, konten yang diteleport TIDAK akan menjadi bagian dari string hasil render**. Solusi yang disebut docs sebagai "lebih mudah": **render Teleport secara kondisional setelah mount** (klien saja):

```vue
<script setup>
import { ref, onMounted } from 'vue'

const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
</script>

<template>
  <Teleport v-if="mounted" to="body">
    <div class="toast">Tersimpan</div>
  </Teleport>
</template>
```

Di Nuxt, padanan yang lebih bersih adalah `<ClientOnly>` (jangan paksa `document` check manual). Pola `v-if="mounted"` setara secara runtime.

### C.2 Hydrating konten teleported: `ctx.teleports`

Jika memang perlu meng-hydrate konten teleported, konten itu diekspos di properti `teleports` pada objek SSR context:

```js
// kode server (vanilla Vue SSR — di Nuxt ditangani framework)
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'

const ctx = {}
const app = createSSRApp(App)
const html = await renderToString(app, ctx)

console.log(ctx.teleports) // { '#teleported': 'teleported content' }
```

Markup teleport harus diinjeksi ke lokasi yang tepat di HTML halaman akhir — analog dengan injeksi markup aplikasi utama.

### C.3 Jangan target `body` saat SSR

Tips eksplisit dari docs Vue: **hindari menargetkan body ketika memakai Teleport + SSR** — biasanya `<body>` sudah berisi konten server-rendered lain, sehingga Teleport tidak bisa menentukan posisi awal yang benar untuk hydration. Sebaliknya, pilih **container khusus** yang hanya berisi konten teleported:

```html
<!-- shell HTML di index.html / app.html Nuxt -->
<body>
  <div id="app"></div>
  <div id="teleported"></div>
</body>
```

```vue
<Teleport to="#teleported">
  <div class="toast">Tersimpan</div>
</Teleport>
```

### C.4 Guard `document`/`window` dan hydration mismatch

Aturan umum SSR (lihat juga [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) untuk konteks Nuxt penuh): kode universal tidak boleh berasumsi ada `window`/`document` — akan melempar error di Node.js. Lifecycle `mounted`/`onMounted` hanya jalan di klien; akses browser API dijadwalkan di sana atau di plugin klien. Contoh aman untuk deteksi mobile (dipakai ulang di AskVue):

```vue
<script setup>
import { ref, onMounted } from 'vue'

const isMobile = ref(false) // default identik server & klien pertama

onMounted(() => {
  isMobile.value = window.matchMedia('(max-width: 767px)').matches
})
</script>

<template>
  <Teleport to="body" :disabled="isMobile"> ... </Teleport>
</template>
```

Jika nilai berbeda antara server dan klien pada render pertama (mis. langsung `ref(window.innerWidth < 768)`), terjadi **hydration mismatch** — Vue akan mencoba memulihkan DOM secara otomatis (beberapa performa hilang karena node dibuang/dipasang ulang), tapi sebaiknya dihilangkan sejak awal. Untuk mismatch yang tak terhindarkan di Vue 3.5+, ada atribut `data-allow-mismatch`.

Rekomendasi Nuxt ringkas (sintesis docs Nuxt + Vue):

<table>
<thead>
  <tr>
    <th>
      Situasi
    </th>
    
    <th>
      Rekomendasi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Modal/toast yang tidak perlu muncul di HTML awal
    </td>
    
    <td>
      <code>
        <ClientOnly>
      </code>
      
       atau render setelah <code>
        onMounted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Perlu SEO/crawl konten teleport
    </td>
    
    <td>
      Target container stabil selain <code>
        body
      </code>
      
      , siapkan injeksi <code>
        ctx.teleports
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Target elemen Vue yang mount belakangan
    </td>
    
    <td>
      <code>
        defer
      </code>
      
       (Vue 3.5+) atau <code>
        v-if
      </code>
      
       pada <code>
        <Teleport>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Deteksi viewport
    </td>
    
    <td>
      <code>
        ref(false)
      </code>
      
       + update di <code>
        onMounted
      </code>
    </td>
  </tr>
</tbody>
</table>

## D. `<component :is>`: komponen dinamis

### D.1 Dua bentuk nilai `:is`

Docs *Components Basics* (bagian Dynamic Components): `<component :is="...">` menerima **nama string komponen yang terdaftar**, **objek komponen hasil import**, atau — bonus — nilai `is` bisa dipakai untuk membuat elemen HTML biasa.

```vue
<script setup>
import { ref, shallowRef } from 'vue'
import TabHome from './TabHome.vue'
import TabProfile from './TabProfile.vue'

// bentuk 1: objek component (disarankan di <script setup>)
const tabs = { home: TabHome, profile: TabProfile }
const currentTab = shallowRef(TabHome)

// bentuk 2: string nama global (mis. registrasi global / auto-import Nuxt lama)
const currentName = ref('TabHome')
</script>

<template>
  <!-- objek component -->
  <component :is="tabs[currentTab]" />

  <!-- string nama terdaftar -->
  <component :is="currentName" />

  <!-- memaksa elemen HTML biasa (harus pakai bentuk object) -->
  <component :is="cond ? 'button' : 'a'" :href="cond ? undefined : '#'">Aksi</component>
</template>
```

Peringatan praktis: `shref`/`shallowRef` disarankan untuk menyimpan referensi komponen agar tidak di-"reactify" objeknya; bila `:is` diikat ke `ref` biasa berisi definisi komponen, Vue menangani ini, tapi pola umum adalah `shallowRef` + `triggerRef`/ganti nilai.

### D.2 String nama dan global registration (Nuxt)

Dengan `<script setup>`, komponen yang di-import otomatis tersedia di template (lihat [single-file-components](/concepts/learning/single-file-components)) — karenanya bentuk objek paling umum. Bentuk string butuh **registrasi global** (atau nama yang dikenali resolver). Di Nuxt, komponen di `app/components/` di-auto-import dengan nama PascalCase (mis. `AppEditor.vue` → `AppEditor`); pada Nuxt 4 resolver komponen modern memetakan nama ke file, sehingga `<component :is="'AppEditor'">` bisa bekerja — tapi mengikat langsung ke import tetap lebih eksplisit dan aman untuk tree-shaking.

```vue
<script setup>
import { ref } from 'vue'
// import eksplisit = aman untuk code splitting manual & refactor
import ChatPane from '~/components/ChatPane.vue'
import SettingsPane from '~/components/SettingsPane.vue'

const panes = { chat: ChatPane, settings: SettingsPane }
const active = ref('chat')
</script>

<template>
  <button v-for="(label, key) in { chat: 'Chat', settings: 'Setelan' }"
          :key="key" @click="active = key">
    {{ label }}
  </button>

  <component :is="panes[active]" />
</template>
```

### D.3 Props, event, slots tetap bekerja

Sifat dasar komponen dinamis: ia **adalah** komponen itu, sehingga seluruh kontrak berjalan normal — props diikat seperti biasa, events bisa didengar, slot (termasuk scoped slots) teruskan via `v-bind="$attrs"` atau slot eksplisit; rujuk [slots](/concepts/learning/slots) untuk mekanisme slot.

```vue
<script setup>
import { ref } from 'vue'
import EditorMarkdown from './EditorMarkdown.vue'
import EditorPlain from './EditorPlain.vue'

const editors = { markdown: EditorMarkdown, plain: EditorPlain }
const mode = ref('markdown')
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <component
    :is="editors[mode]"
    v-model="model"
    placeholder="Tulis catatan..."
    @save="$emit('save', model)"
  >
    <!-- slot footer diteruskan ke komponen dinamis mana pun -->
    <template #footer>
      <small>Mode {{ mode }}</small>
    </template>
  </component>
</template>
```

Catatan koersi: `is` yang berupa string tidak "dikorersi" menjadi objek — Vue me-resolve string terhadap registry; nilai tak dikenal menghasilkan peringatan dan render kosong (lihat bagian H).

### D.4 vs rantai `v-if`/`v-else-if`

Tabel keputusan dari docs dan praktik:

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        <component :is>
      </code>
    </th>
    
    <th>
      Rantai <code>
        v-if
      </code>
      
      /<code>
        v-else
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Jumlah cabang
    </td>
    
    <td>
      Skalabel (peta objek/array)
    </td>
    
    <td>
      Berantakan di >3 cabang
    </td>
  </tr>
  
  <tr>
    <td>
      Keterbacaan data-driven
    </td>
    
    <td>
      Tinggi (mapping key → komponen)
    </td>
    
    <td>
      Rendah (logika tersebar di template)
    </td>
  </tr>
  
  <tr>
    <td>
      Import di <code>
        <script setup>
      </code>
    </td>
    
    <td>
      Semua di-import (bisa di-map)
    </td>
    
    <td>
      Bisa lazy via dynamic import
    </td>
  </tr>
  
  <tr>
    <td>
      Pemilihan saat runtime
    </td>
    
    <td>
      Resolusi nilai binding
    </td>
    
    <td>
      Cabang eksplisit
    </td>
  </tr>
  
  <tr>
    <td>
      Transition antar cabang
    </td>
    
    <td>
      Sintaks bersih: <code>
        <Transition><component :is>
      </code>
    </td>
    
    <td>
      Bisa, tapi membungkus tiap cabang
    </td>
  </tr>
  
  <tr>
    <td>
      KeepAlive antar cabang
    </td>
    
    <td>
      Alami dibungkus <code>
        <KeepAlive>
      </code>
    </td>
    
    <td>
      Harus satu anak aktif di dalam KeepAlive
    </td>
  </tr>
  
  <tr>
    <td>
      Debug
    </td>
    
    <td>
      Satu titik resolusi
    </td>
    
    <td>
      Nama tag eksplisit di template
    </td>
  </tr>
</tbody>
</table>

`RouterView`/`<NuxtPage>` pada dasarnya adalah pola `<component :is>` tingkat framework dengan `v-slot="{ Component }"` (bandingkan bagian E.5).

### D.5 Identity: `:is` berubah = remount

Perilaku runtime penting (docs Dynamic Components): saat berganti nilai `:is`, komponen lama **di-unmount** dan yang baru **di-mount** — state hilang. Inilah alasan `<KeepAlive>` ada. Selain mengganti tipe komponen, mengganti `key` juga memaksa remount:

```vue
<template>
  <!-- dua "identitas" berbeda untuk komponen type sama -->
  <component :is="Comp" :key="userId" :user-id="userId" />
</template>
```

Kapan memakai `key` untuk remount vs membiarkan patch: saat kamu **ingin** reset state (form per entitas, editor per dokumen). Kapan menghindarinya: saat pergantian `:is` terjadi "tidak sengaja" akibat referensi objek baru tiap render (lihat pitfall H).

## E. `<KeepAlive>`: cache instance dinamis

### E.1 Masalah dan dasar

Tanpa `<KeepAlive>`, beralih komponen meng-unmount yang lama dan **state berubah hilang**; kembali menampilkan instance baru dengan state awal. `<KeepAlive>` membungkus dynamic component dan meng-cache instance non-aktif (docs KeepAlive):

```vue
<template>
  <KeepAlive>
    <component :is="activeComponent" />
  </KeepAlive>
</template>
```

Batasan dari API reference: hanya boleh ada **satu anak aktif** langsung pada satu waktu (baik via `<component :is>` maupun cabang `v-if`/`v-else` yang saling eksklusif).

### E.2 `include` / `exclude`: mencocokkan nama komponen

Kedua props menerima **string dipisah koma**, **RegExp**, atau **array** dari keduanya; pencocokan dilakukan terhadap opsi `name` komponen — komponen yang ingin dikontrol caching-nya harus punya `name`. Sejak Vue 3.2.34, SFC ber-`script setup` mendapat `name` otomatis dari nama file.

```vue
<template>
  <!-- string dipisah koma -->
  <KeepAlive include="ChatPane,SettingsPane">
    <component :is="view" />
  </KeepAlive>

  <!-- regex (wajib v-bind) -->
  <KeepAlive :include="/Chat|Settings/">
    <component :is="view" />
  </KeepAlive>

  <!-- array (wajib v-bind) -->
  <KeepAlive :exclude="['ToastBox']">
    <component :is="view" />
  </KeepAlive>
</template>
```

### E.3 `max`: cache LRU

Dengan `max`, `<KeepAlive>` berperilaku seperti **LRU cache**: saat jumlah instance hingga batas, instance yang paling lama tidak diakses dihancurkan untuk memberi ruang.

```vue
<KeepAlive :max="10">
  <component :is="activeComponent" />
</KeepAlive>
```

### E.4 Lifecycle instance yang di-cache

Saat instance dihapus dari DOM tetapi bagian pohon yang di-cache, ia masuk status **deactivated** (bukan unmounted); saat dimasukkan kembali, **activated**. Hook Composition API: `onActivated` / `onDeactivated` (detail hook di [lifecycle-hooks](/concepts/learning/lifecycle-hooks)).

```vue
<script setup>
import { onActivated, onDeactivated, ref } from 'vue'

const scrollPos = ref(0)
const listEl = ref(null)

onActivated(() => {
  // dipanggil saat mount awal DAN setiap re-insert dari cache
  if (listEl.value) listEl.value.scrollTop = scrollPos.value
})

onDeactivated(() => {
  // dipanggil saat keluar DOM ke cache, dan juga saat unmount
  if (listEl.value) scrollPos.value = listEl.value.scrollTop
})
</script>

<template>
  <ul ref="listEl"> ... </ul>
</template>
```

Catatan penting dari docs: `onActivated` juga dipanggil pada mount awal; `onDeactivated` juga dipanggil saat unmount. Keduanya berlaku bukan hanya untuk root yang di-cache tapi juga **semua keturunan** di pohon itu — berguna untuk membatalkan timer/subscription turunan saat deactivate (pembersihan ala [error-handling](/concepts/learning/error-handling)/lifecycle tetap diperlukan untuk unmount sungguhan).

### E.5 NuxtPage keepalive: pola dynamic route view

`<NuxtPage>` adalah wrapper `<RouterView>` yang di dalamnya sudah membungkus `Transition` → `KeepAlive` → `Suspense` → `<component :is>` (secara opsional). Docs Nuxt: secara default Nuxt **tidak** mengaktifkan `<Transition>`/`<KeepAlive>`; aktifkan lewat prop `keepalive` pada `<NuxtPage>` atau `definePageMeta`:

```vue
<!-- app/app.vue -->
<template>
  <NuxtPage :keepalive="{ max: 5, include: ['pages-history', 'pages-chat'] }" />
</template>
```

```vue
<!-- app/pages/history.vue -->
<script setup lang="ts">
definePageMeta({
  keepalive: true, // atau objek KeepAliveProps
})
</script>
```

Atau lewat prop global `keepalive` (bertipe `boolean | KeepAliveProps`). Perhatikan perbedaan lifecycle Nuxt vs Vue biasa (dokumen Nuxt): karena `<Suspense>`, halaman baru di-mount **sebelum** halaman lama unmount. Untuk kapan `:key` halaman di-reset, gunakan `pageKey`/`definePageMeta({ key })` — bukan objek `$route` mentah yang bisa bermasalah bersama Suspense.

## F. Async component + `:is` + `<Suspense>`

### F.1 `defineAsyncComponent`

Pola inti (rincian API di [async-components](/concepts/learning/async-components)): bungkus import komponen agar dijadikan chunk terpisah, lalu render via `<component :is>` — cocok untuk fitur berat (editor, chart, viewer PDF) yang tidak boleh menambah bundle awal.

```vue
<script setup>
import { defineAsyncComponent, ref, shallowRef } from 'vue'

const EditorMarkdown = defineAsyncComponent({
  loader: () => import('~/components/editors/EditorMarkdown.vue'),
  loadingComponent: { template: '<div>Memuat editor…</div>' },
  delay: 200,
  errorComponent: { template: '<div>Gagal memuat editor.</div>' },
  timeout: 10_000,
})

const editors = shallowRef({ markdown: EditorMarkdown })
const active = ref('markdown')
</script>

<template>
  <component :is="editors[active]" />
</template>
```

### F.2 Mengapa penting untuk bundle (code splitting)

Komponen async dijadikan **chunk terpisah oleh bundler** (Vite/Rollup dynamic `import()`) — diunduh saat dibutuhkan, bukan di bundle utama. Ini menekan first load, sejalan tujuan bagian G (Performance & Quality) di [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md). Tanpa `defineAsyncComponent`/dynamic import, semua editor ikut terbundel di awal.

### F.3 `<Suspense>`: async dependency & fallback

Docs Suspense (fitur **eksperimental**, API bisa berubah): `<Suspense>` mengorkestrasi dependency async di subtree; punya dua slot — `#default` dan `#fallback` (masing-masing maksimal satu immediate child). Dependency async yang ditunggu: (1) komponen dengan async `setup()`, termasuk `<script setup>` dengan top-level `await`; (2) **async components** — yang **"suspensible" secara default**; bisa opt-out via `suspensible: false`.

```vue
<script setup>
import { defineAsyncComponent, shallowRef } from 'vue'

const Dashboard = defineAsyncComponent(() => import('~/components/Dashboard.vue'))
const current = shallowRef(Dashboard)
</script>

<template>
  <Suspense>
    <component :is="current" />

    <template #fallback>
      <div role="status">Memuat…</div>
    </template>
  </Suspense>
</template>
```

Perilaku runtime: initial render, `#default` dirender **di memori**; bila menemukan dependency async → status **pending** → `#fallback` tampil; semua resolve → status **resolved**. Setelah resolved, hanya root node `#default` yang diganti yang memicu revert ke pending; dependency async **lebih dalam** tidak. Untuk revert, konten lama tetap tampil sampai yang baru siap — dikendalikan prop `timeout` (`0` = langsung fallback). Events: `pending`, `resolve`, `fallback`. Error handling tidak disediakan Suspense sendiri — tangkap via `onErrorCaptured` di induk (lihat [error-handling](/concepts/learning/error-handling)).

Kombinasi nesting yang didokumentasikan (untuk router view):

```vue
<RouterView v-slot="{ Component }">
  <template v-if="Component">
    <Transition mode="out-in">
      <KeepAlive>
        <Suspense>
          <component :is="Component"></component>

          <template #fallback>
            Loading...
          </template>
        </Suspense>
      </KeepAlive>
    </Transition>
  </template>
</RouterView>
```

Catatan: lazy-loaded route component via dynamic import **bukan** async component dan tidak memicu `<Suspense>` — tapi keturunannya bisa. Nested `<Suspense>` (3.3+) memakai `suspensible` untuk menyerahkan penanganan ke induk.

### F.4 Pola halaman loading AskVue

Gabungan ketiganya untuk panel editor per topik:

```vue
<script setup>
import { defineAsyncComponent, shallowRef, watch } from 'vue'

const registry = {
  markdown: defineAsyncComponent(() => import('~/components/editors/MarkdownEditor.vue')),
  code: defineAsyncComponent(() => import('~/components/editors/CodeEditor.vue')),
  diagram: defineAsyncComponent(() => import('~/components/editors/DiagramEditor.vue')),
}

defineProps({ topicType: { type: String, required: true } })
const activeEditor = shallowRef(registry.markdown)

watch(
  () => useAttrs().topicType,
  (t) => {
    activeEditor.value = registry[t] ?? registry.markdown
  },
  { immediate: true }
)
</script>

<template>
  <Suspense>
    <component :is="activeEditor" :key="topicType" />

    <template #fallback>
      <div class="editor-skeleton" aria-busy="true">Memuat editor…</div>
    </template>
  </Suspense>
</template>
```

`key="topicType"` memaksa remount per topik (state editor tidak bocor antar topik) — keputusan identity yang disengaja, bukan kebocoran (bandingkan pitfall H).

## G. Praktik AskVue

Konteks: Nuxt 4 di `/Users/apple/Documents/work/my_project/askvue`.

### G.1 `ConfirmDialog` teleport ke `body` — hapus riwayat chat

Ringkasan implementasi ada di B.3–B.4. Yang dipakai di AskVue:

- `<Teleport to="body">` — dialog tidak terpotong overflow sidebar riwayat, z-index di atas seluruh layout.
- `<Transition name="modal-fade">` — fade + overlay, konsisten dengan bahas [vue-transitions](/concepts/learning/vue-transitions).
- Focus ke tombol Batal saat buka, focus trap Tab, Escape = cancel, listener dibersihkan `onBeforeUnmount`.
- Kontrak event: `@confirm` / `@cancel` mengikuti pola props/emits AskVue lainnya; riwayat chat sendiri dikelola store (lihat [pinia-state-management](/concepts/learning/pinia-state-management)).

### G.2 Panel navigasi teleport di mobile

Drawer navigasi mobile dirender via Teleport `disabled` (A.3): di mobile `disabled=true` (drawer ikut alur layout, di dalam shell aplikasi — penting untuk transisi slide dan CSS scroll lock); di desktop `disabled=false` (menjadi floating panel di `body`). Deteksi `matchMedia` selalu setelah `onMounted` agar SSR aman.

### G.3 Editor markdown per topik (fitur Tahap 3 yang ditunda)

Rencana: setiap topik di hub bisa menampilkan editor sesuai tipe (`markdown`/`code`/`diagram`). Desainnya memakai pola F.4 — `defineAsyncComponent` per editor + `<component :is>` + `<Suspense>` fallback skeleton. Saat ditunda, bundle awal AskVue tidak membawa berat-berat library editor; saat diaktifkan, chunk mengunduh sendiri. Keputusan KeepAlive: cache editor per `topicType` dengan `:max` kecil agar kembali ke topik sebelumnya tanpa reload penuh, sambil tetap memaksa remount saat `topicType` berubah (E.4).

## Pitfall / Kesalahan Umum

1. **Target to belum ada di DOM saat <Teleport> mount** — Vue melaporkan error (target harus sudah ada; idealnya di luar app Vue).
*Solusi*: pakai `body`/elemen statis di shell HTML; atau `defer` (3.5+) bila target dirender di tick mount yang sama; atau `v-if` sampai target terpasang.
2. **Hydration mismatch Teleport di SSR** — konten teleported tidak ikut string render; targeting `body` membuat posisi hydration tak tentu.
*Solusi*: render teleported setelah mount (`v-if` + `onMounted`, atau `<ClientOnly>` di Nuxt); untuk hydrate penuh, pakai container stabil selain `body` dan injeksi `ctx.teleports` (bagian C).
3. **:is dengan string nama yang tak dikenal** — Vue memberi warning dan tidak merender apa pun (nama tidak ada di registry).
*Solusi*: di `<script setup>`/Nuxt, ikat langsung ke objek hasil import; bila tetap pakai string, pastikan komponen terdaftar global/ter-resolver dan beri fallback `errorComponent`.
4. **KeepAlive + ganti key → tetap ter-cache** — mengganti `key` membuat instance "berbeda", tapi instance lama tetap berada di cache KeepAlive (memori membengkak) sampai `max`/eviction.
*Solusi*: gunakan `include`/`exclude` untuk membatasi yang di-cache, set `max`, dan pastikan `key` benar-benar ingin "banyak instance"; untuk form per-user yang harus segar, pertimbangkan tanpa KeepAlive.
5. **Komponen dinamis berganti identity tanpa sengaja** — nilai `:is` berupa objek component yang dibuat ulang tiap render (ekspor inline, computed yang mengembalikan objek baru, array `.map` baru) bisa memicu perilaku remount/patch tak terduga; tab state atau scroll hilang padahal "tipe komponennya sama".
*Solusi*: simpan referensi komponen di module scope/`shallowRef` stabil; jangan bangun peta komponen baru di dalam `computed`/template.
6. **Teleport ke id yang dirender setelah mount tanpa disabled/client-only** — error target hilang, atau di SSR konten menghilang.
*Solusi*: `:disabled="!clientReady"` (clientReady di-set di `onMounted`) atau `<ClientOnly>`; untuk target Vue yang mendahului Teleport di tree, urutkan penempatan atau pakai `defer`.
7. **KeepAlive include tidak match (cache tidak aktif)** — pencocokan terhadap `name` komponen; SFC tanpa nama (kombinasi tooling lama / komponen non-file) tak pernah match.
*Solusi*: pastikan Vue ≥ 3.2.34 agar `name` infer dari filename, atau deklarasikan `defineOptions({ name: 'ChatPane' })`; verifikasi dengan Vue Devtools.
8. **onActivated dianggap hanya untuk "kembali dari cache"** — hook itu juga dipanggil saat mount awal; menggandakan fetch di mount + activated.
*Solusi*: guard dengan flag atau pindahkan logika ke `onActivated` saja bila komponen selalu di bawah KeepAlive.
9. **Menaruh focus trap yang membaca document di setup** — crash saat SSR.
*Solusi*: pasang listener di `watch`/`onMounted` (klien saja) seperti B.3; bersihkan di `onBeforeUnmount`.

## Perbandingan

### Teleport vs `position: fixed` biasa vs library modal

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        <Teleport>
      </code>
      
       (built-in)
    </th>
    
    <th>
      CSS <code>
        position: fixed
      </code>
      
       biasa
    </th>
    
    <th>
      Library modal (Headless UI, dll.)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Keluar dari ancestor
    </td>
    
    <td>
      Ya, pindah node fisik
    </td>
    
    <td>
      Tidak (tetap anak; kena transform ancestor)
    </td>
    
    <td>
      Umumnya ya (internal portal)
    </td>
  </tr>
  
  <tr>
    <td>
      Kontrol z-index
    </td>
    
    <td>
      Pindah ke stacking context target
    </td>
    
    <td>
      Rentan tertutup elemen lain
    </td>
    
    <td>
      Terkelola library
    </td>
  </tr>
  
  <tr>
    <td>
      Bundle
    </td>
    
    <td>
      Nol (built-in, tree-shakeable)
    </td>
    
    <td>
      Nol
    </td>
    
    <td>
      +dependensi
    </td>
  </tr>
  
  <tr>
    <td>
      Focus trap/Escape
    </td>
    
    <td>
      Manual (B.3)
    </td>
    
    <td>
      Manual
    </td>
    
    <td>
      Biasanya bawaan
    </td>
  </tr>
  
  <tr>
    <td>
      SSR
    </td>
    
    <td>
      Perlu perlakuan khusus (C)
    </td>
    
    <td>
      Aman
    </td>
    
    <td>
      Bervariasi per library
    </td>
  </tr>
  
  <tr>
    <td>
      Transisi
    </td>
    
    <td>
      Gabung <code>
        <Transition>
      </code>
    </td>
    
    <td>
      CSS murni
    </td>
    
    <td>
      API transisi library
    </td>
  </tr>
</tbody>
</table>

### `<component :is>` vs rantai `v-if` vs `RouterView`/`<NuxtPage>`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        <component :is>
      </code>
    </th>
    
    <th>
      Rantai <code>
        v-if
      </code>
      
      /<code>
        v-else
      </code>
    </th>
    
    <th>
      <code>
        <RouterView>
      </code>
      
      /<code>
        <NuxtPage>
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sumber pemilihan
    </td>
    
    <td>
      State aplikasi (ref/string/objek)
    </td>
    
    <td>
      Cabang eksplisit
    </td>
    
    <td>
      matched route
    </td>
  </tr>
  
  <tr>
    <td>
      Scope
    </td>
    
    <td>
      Di mana pun di tree
    </td>
    
    <td>
      Di mana pun di tree
    </td>
    
    <td>
      Outlet rute
    </td>
  </tr>
  
  <tr>
    <td>
      KeepAlive/Suspense
    </td>
    
    <td>
      Bungkus manual
    </td>
    
    <td>
      Bungkus manual (satu aktif)
    </td>
    
    <td>
      Prop <code>
        keepalive
      </code>
      
      , built-in Suspense (Nuxt)
    </td>
  </tr>
  
  <tr>
    <td>
      Lazy load
    </td>
    
    <td>
      <code>
        defineAsyncComponent
      </code>
      
      /dynamic import
    </td>
    
    <td>
      Dynamic import per cabang
    </td>
    
    <td>
      Lazy route components
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Tab, editor per tipe, pane
    </td>
    
    <td>
      Sedikit cabang, logika beda per cabang
    </td>
    
    <td>
      Navigasi halaman
    </td>
  </tr>
</tbody>
</table>

## Quick Reference

```vue
<!-- Teleport dasar -->
<Teleport to="body">
  <div v-if="open">Modal</div>
</Teleport>

<!-- Teleport nonaktif responsif -->
<Teleport to="body" :disabled="isMobile"> ... </Teleport>

<!-- Teleport target Vue belakangan (3.5+) -->
<Teleport defer to="#late-div"> ... </Teleport>

<!-- Komponen dinamis -->
<component :is="Comp" />
<component :is="map[key]" v-model="text" @save="onSave" />

<!-- Cache -->
<KeepAlive include="ChatPane,SettingsPane" :max="10">
  <component :is="view" />
</KeepAlive>

<!-- Async + Suspense -->
<Suspense>
  <component :is="asyncEditor" />
  <template #fallback>Loading…</template>
</Suspense>

<!-- Lifecycle cache (Composition) -->
onActivated(() => { /* mount awal + tiap re-insert */ })
onDeactivated(() => { /* ke cache + saat unmount */ })

<!-- NuxtPage keepalive -->
<NuxtPage :keepalive="{ max: 5, include: ['pages-chat'] }" />
```

Props `<Teleport>`: `to` (string | HTMLElement, wajib), `disabled` (boolean), `defer` (boolean, 3.5+).
Props `<KeepAlive>`: `include` / `exclude` (string | RegExp | array), `max` (number | string).
Props `<Suspense>`: `timeout`, `suspensible`; events: `pending`, `resolve`, `fallback`.

## Best Practices

1. **Modal selalu ke container di luar app** — `body` (SPA murni) atau container khusus bila SSR (C.3); jangan pernah target elemen yang ikut di-scroll/transform.
2. **Selalu gabung <Teleport> + <Transition>** untuk overlay agar penutupan tidak "kedip" (B.2, [vue-transitions](/concepts/learning/vue-transitions)).
3. **Fokus kembali ke pemicu saat dialog ditutup** — simpan `document.activeElement` sebelum buka, kembalikan setelah tutup (a11y).
4. **shallowRef untuk peta komponen** — jangan biarkan definisi komponen direaktivasi/re dibuat tiap render (pitfall H.5).
5. **Batas cache eksplisit** — `include` + `max` pada `<KeepAlive>`; jangan cache komponen yang subscribe data real-time tanpa `onDeactivated` cleanup.
6. **Async component untuk berat/opsional saja** — editor, chart, PDF viewer; jangan fragmentasi berlebih (tiap chunk = request).
7. **key identity disengaja** — gunakan `key` ketika remount memang diinginkan (per entity), hindari key yang berubah tiap render.
8. **SSR: semua akses window/document setelah onMounted** atau di plugin klien; default state harus identik server-klien (C.4, [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins)).
9. **Verifikasi warning dev** — peringatan Vue soal target teleport, hydration mismatch, dan `is` tak dikenal adalah sinyal bug nyata; jangan diabaikan (terkait observabilitas di [error-handling](/concepts/learning/error-handling)).
10. **Struktur SFC tetap rapi** — Teleport/KeepAlive/Suspense adalah bagian template; jangan sampai mengaburkan kontrak props/events/slots komponen ([single-file-components](/concepts/learning/single-file-components)).

## Catatan Nuxt/SSR

- `<NuxtPage>` = wrapper `<RouterView>` dengan kerangka `Transition`→`KeepAlive`→`Suspense`→`component :is`; aktifkan `transition`/`keepalive` via prop halaman, `definePageMeta`, atau `nuxt.config` (docs Nuxt 4.x `<NuxtPage>`).
- Karena Suspense internal Nuxt, halaman baru mount **sebelum** halaman lama unmount — beda dengan Vue+Router biasa; perhatikan saat menaruh logika di `onUnmounted` halaman lama.
- `pageKey`/`definePageMeta({ key })` mengontrol kapan halaman re-render; hindari mengikat `$route` object mentah di situ (peringatan docs Nuxt).
- Untuk konten teleported di Nuxt, `body` aman **hanya bila tidak perlu hydrate konten itu**; jika perlu, ikuti saran Vue: container khusus, bukan `body` (C.3).
- Auto-import komponen Nuxt membuat string `:is="'AppEditor'"` bisa jalan, tapi import eksplisit tetap disarankan untuk ketahanan refactor.
- Konteks SSR Nuxt yang lebih luas (plugin, `useState`, client-only) dibahas di [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins); prinsip universal code di sini berlaku sama.

## Sumber

- Vue Guide — Teleport: [https://vuejs.org/guide/built-ins/teleport.html](https://vuejs.org/guide/built-ins/teleport.html)
- Vue API — Built-in Components (`<Teleport>` props `to`/`disabled`/`defer`, `<KeepAlive>`, `<Suspense>`): [https://vuejs.org/api/built-in-components.html#Teleport](https://vuejs.org/api/built-in-components.html#Teleport)
- Vue Guide — Components Basics, bagian Dynamic Components (`:is` string/object, unmount saat switch, KeepAlive): [https://vuejs.org/guide/essentials/component-basics.html#dynamic-components](https://vuejs.org/guide/essentials/component-basics.html#dynamic-components)
- Vue Guide — Components Basics (halaman penuh, in-DOM caveats, registration): [https://vuejs.org/guide/essentials/component-basics.html](https://vuejs.org/guide/essentials/component-basics.html)
- Vue Guide — Suspense (async dependencies, slots, events, nesting dengan Transition/KeepAlive, nested Suspense 3.3+): [https://vuejs.org/guide/built-ins/suspense.html](https://vuejs.org/guide/built-ins/suspense.html)
- Vue Guide — KeepAlive (basic, include/exclude, max LRU, activated/deactivated): [https://vuejs.org/guide/built-ins/keep-alive.html](https://vuejs.org/guide/built-ins/keep-alive.html)
- Vue Guide — SSR, bagian Teleports (`ctx.teleports`, hindari `body`, render setelah mount): [https://vuejs.org/guide/scaling-up/ssr.html#teleports](https://vuejs.org/guide/scaling-up/ssr.html#teleports)
- Nuxt 4.x API — `<NuxtPage>` (wrapper RouterView, keepalive/transition props, pageKey, urutan mount vs unmount): [https://nuxt.com/docs/4.x/api/components/nuxt-page](https://nuxt.com/docs/4.x/api/components/nuxt-page)

## Related

- [async-components](/concepts/learning/async-components) — `defineAsyncComponent`, loader/loading/error component, suspensible.
- [vue-transitions](/concepts/learning/vue-transitions) — `<Transition>`, mode, kelas CSS, dipakai modal fade di bagian B.
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — `onMounted`/`onBeforeUnmount`, plus `onActivated`/`onDeactivated` untuk instance di-cache.
- [slots](/concepts/learning/slots) — slot & scoped slot pada komponen dinamis dan di dalam Teleport.
- [template-syntax](/concepts/learning/template-syntax) — `v-if`/`v-bind`/binding dinamis yang menopang `:is` dan `disabled`.
- [single-file-components](/concepts/learning/single-file-components) — struktur `<script setup>` tempat seluruh contoh halaman ini hidup.
- [error-handling](/concepts/learning/error-handling) — `onErrorCaptured` untuk error async dependency di luar Suspense.
- [pinia-state-management](/concepts/learning/pinia-state-management) — state yang dibuka/ditutup modal dan riwayat chat di AskVue.
- [tailwind-css](/concepts/learning/tailwind-css) — styling utility untuk overlay/dialog (posisi, z-index, transisi).
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #66 di seksi 12. Advanced Topics.
