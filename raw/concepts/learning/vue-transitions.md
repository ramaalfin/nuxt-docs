# Transisi & Animasi di Vue

> **Urutan baca**: #64 transition, #65 transition-group dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 12. Advanced Topics (Tahap 4).
> Sebelumnya: #63 tailwind → [tailwind-css](/concepts/learning/tailwind-css) · Berikutnya: #66 teleport → [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa menambah animasi bukan sekadar hiasan?**
Saat daftar riwayat bertambah tanpa transisi, pengguna tidak melihat item baru
muncul di mana — perubahan mendadak membuat mata kehilangan jejak. Transisi
memberi petunjuk visual: "ini muncul dari sini, ini hilang ke sana". Vue
menyediakan `<Transition>` dan `<TransitionGroup>` sehingga animasi dideklarasikan
di template, bukan ditulis ulang sebagai kode animasi imperatif di tiap
komponen.

Vue menyediakan **dua komponen bawaan** untuk animasi terikat state: `<Transition>` untuk satu elemen yang masuk/keluar DOM, dan `<TransitionGroup>` untuk daftar `v-for` (sisip, hapus, dan **pindah posisi**). Keduanya *built-in* — tidak perlu di-import di template, bisa di-import eksplisit dari `'vue'` bila dipakai di render function (`h(Transition, …)`), dan **tree-shakeable**: hanya ikut bundle kalau dipakai. Selain dua komponen ini, dokumentasi Vue juga mengajarkan teknik animasi lain yang tidak lewat enter/leave: toggle class CSS, animasi digerakkan state (`style` binding), dan animasi lewat `watch` (bagian C dan G).

Struktur halaman:

<table>
<thead>
  <tr>
    <th>
      Bagian
    </th>
    
    <th>
      Topik roadmap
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
      #64 <code>
        transition
      </code>
    </td>
    
    <td>
      6 class, alur runtime, <code>
        appear
      </code>
      
      , <code>
        mode
      </code>
      
      , <code>
        css
      </code>
      
      , <code>
        type
      </code>
      
      , <code>
        duration
      </code>
      
      , easing
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      #64 (lanjutan)
    </td>
    
    <td>
      8 hook JS, dua cara pemasangan, Web Animations API, <code>
        done
      </code>
      
       callback
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      #64 (lanjutan)
    </td>
    
    <td>
      custom <code>
        *-class
      </code>
      
      , CSS modules, <code>
        <style scoped>
      </code>
      
       + <code>
        :deep()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      #64/#65 + SSR
    </td>
    
    <td>
      <code>
        appear
      </code>
      
       vs hydration, transisi saat first paint, arah ke Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      #65 <code>
        transition-group
      </code>
    </td>
    
    <td>
      <code>
        tag
      </code>
      
      , <code>
        key
      </code>
      
      , <code>
        moveClass
      </code>
      
      , teknik FLIP langkah demi langkah
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      #65 + performa
    </td>
    
    <td>
      kapan FLIP mahal, alternatif per-item, <code>
        transform
      </code>
      
      /<code>
        opacity
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      G
    </td>
    
    <td>
      praktik AskVue
    </td>
    
    <td>
      bubble chat, sidebar <code>
        out-in
      </code>
      
      , riwayat chat, integrasi Tailwind v4
    </td>
  </tr>
  
  <tr>
    <td>
      H
    </td>
    
    <td>
      penutup
    </td>
    
    <td>
      Pitfall, Perbandingan, Quick Reference, Best Practices, Nuxt/SSR, Sumber
    </td>
  </tr>
</tbody>
</table>

## A. `<Transition>` — Element Tunggal (roadmap #64)

### A.1 Pemicu dan syarat

`<Transition>` hanya membalut **satu** anak: satu elemen DOM, atau satu komponen yang root-nya tunggal. Kalau slot-nya berisi lebih dari satu elemen (fragment), atau komponen dengan banyak root, transisi tidak sah.

Pemicu yang dikenali (dari dokumentasi resmi):

1. **v-if** — elemen benar-benar disisipkan/dihapus dari DOM.
2. **v-show** — elemen tetap di DOM, hanya `display` diubah; transisi tetap jalan.
3. **<component :is>** — komponen dinamis berganti.
4. **Perubahan atribut key** — memaksa re-render elemen sehingga Vue punya "dua elemen" untuk dipindahkan.

```vue
<template>
  <button @click="show = !show">Toggle</button>

  <Transition>
    <p v-if="show">hello</p>
  </Transition>

  <!-- v-show: elemen tidak pernah di-unmount -->
  <Transition name="fade">
    <p v-show="show">tetap di DOM</p>
  </Transition>

  <!-- key: paksa elemen baru (lihat A.2 dan Pitfall #1) -->
  <Transition>
    <span :key="count">{{ count }}</span>
  </Transition>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const show = ref(true)
const count = ref(0)
setInterval(() => count.value++, 1000)
</script>
```

### A.2 Enam class dan alur runtime — fase **enter**

Nama class default berprefix `v-` (ganti dengan `name`, lihat A.6). Urutan runtime-nya persis seperti dokumentasi:

<table>
<thead>
  <tr>
    <th>
      Class
    </th>
    
    <th>
      Kapan ditambahkan
    </th>
    
    <th>
      Kapan dihapus
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        v-enter-from
      </code>
    </td>
    
    <td>
      <strong>
        sebelum
      </strong>
      
       elemen disisipkan
    </td>
    
    <td>
      satu frame <strong>
        setelah
      </strong>
      
       elemen disisipkan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-enter-active
      </code>
    </td>
    
    <td>
      <strong>
        sebelum
      </strong>
      
       elemen disisipkan
    </td>
    
    <td>
      saat transisi/animasi <strong>
        selesai
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-enter-to
      </code>
    </td>
    
    <td>
      satu frame setelah disisipkan (bersamaan penghapusan <code>
        enter-from
      </code>
      
      )
    </td>
    
    <td>
      saat transisi <strong>
        selesai
      </strong>
    </td>
  </tr>
</tbody>
</table>

Alur konkret ketika `show` berubah `false → true`:

1. Vue menyisipkan elemen, tetapi **dulu** menempelkan `v-enter-from` + `v-enter-active` (state awal: mis. `opacity: 0`).
2. Elemen masuk ke DOM. Karena `from` dan `to` berbeda nilai, browser mulai menginterpolasi (asal `v-enter-active` punya `transition: …`).
3. Satu frame kemudian: `v-enter-from` dilepas, `v-enter-to` dipasang (state akhir).
4. Saat `transitionend`/`animationend` pertama tiba (atau `duration` tercapai): `v-enter-active` dan `v-enter-to` dilepas. Elemen kini bersih dari class transisi.

Catatan runtime penting (dokumentasi): Vue **mendeteksi otomatis** apakah elemen punya CSS transition/animation; kalau ya, class dipasang/dilepas pada timing yang tepat; kalau ada listener hook JS, hook dipanggil; dan **kalau tidak ada CSS maupun hook JS**, operasi DOM tetap ditunda ke **animation frame berikutnya** (artinya `v-if` tidak pernah benar-benar sinkron).

### A.3 Alur runtime — fase **leave**

<table>
<thead>
  <tr>
    <th>
      Class
    </th>
    
    <th>
      Kapan ditambahkan
    </th>
    
    <th>
      Kapan dihapus
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        v-leave-from
      </code>
    </td>
    
    <td>
      <strong>
        seketika
      </strong>
      
       saat leave dipicu
    </td>
    
    <td>
      setelah satu frame
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-leave-active
      </code>
    </td>
    
    <td>
      <strong>
        seketika
      </strong>
      
       saat leave dipicu
    </td>
    
    <td>
      saat transisi selesai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-leave-to
      </code>
    </td>
    
    <td>
      satu frame setelah dipicu (bersamaan penghapusan <code>
        leave-from
      </code>
      
      )
    </td>
    
    <td>
      saat transisi selesai
    </td>
  </tr>
</tbody>
</table>

Setelah leave selesai, elemen **dihapus dari DOM** (untuk `v-if`; untuk `v-show` elemen tetap ada dengan `display: none`).

### A.4 Contoh penuh: fade + slide dengan `<style scoped>`

```vue
<!-- components/InlineNotice.vue -->
<template>
  <div class="relative">
    <button class="rounded-md bg-slate-900 px-3 py-1.5 text-white" @click="open = !open">
      {{ open ? 'Tutup' : 'Buka' }}
    </button>

    <Transition name="slide-fade">
      <div v-if="open" class="mt-2 rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
        Konten notifikasi inline — transisi hanya menyentuh elemen ini.
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const open = ref(false)
</script>

<style scoped>
/* enter dan leave boleh punya durasi + easing berbeda */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.8s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
```

### A.5 `appear` — transisi pada render awal

Secara default **render pertama tidak dianimasikan** (tidak ada leave sebelumnya, tidak ada enter yang dipicu). Prop `appear` membuat Vue menjalankan fase *enter* juga saat render awal:

```vue
<Transition appear name="fade">
  <div v-if="visible">muncul saat mount</div>
</Transition>
```

Ada tiga event ekstra khusus appear: `@appear`, `@after-appear`, `@appear-cancelled`, plus tiga prop kelas `appear-from-class` / `appear-active-class` / `appear-to-class`. Perilaku `appear` pada konteks SSR/hydration dibahas di bagian **D** dan **Catatan Nuxt/SSR**.

### A.6 `mode` — urutan enter vs leave

Tanpa `mode` (default, `mode="default"`), leave dan enter berjalan **bersamaan**: kedua elemen ada di DOM sekaligus selama tumpang tindih. Konsekuensinya layout melompat, kecuali kamu memberi `position: absolute` pada elemen selama transisi.

```vue
<!-- A: default (simultaneous) — butuh absolute agar tidak melompat -->
<Transition>
  <button v-if="docState === 'saved'">Edit</button>
  <button v-else>Save</button>
</Transition>

<!-- B: out-in — keluar dulu, baru elemen baru masuk (paling umum) -->
<Transition mode="out-in">
  <component :is="activeView"></component>
</Transition>

<!-- C: in-out — masuk dulu, elemen lama baru keluar (jarang dipakai) -->
<Transition mode="in-out">
  <p v-if="show">a</p>
</Transition>
```

`TransitionGroup` **tidak** punya `mode` (tidak ada elemen saling menggantikan). Untuk `<component :is>` gabungan dengan `<KeepAlive>`, lihat [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components) untuk pola overlay dan [lifecycle-hooks](/concepts/learning/lifecycle-hooks) untuk hook `activated`/`deactivated`.

### A.7 `name`, transisi dinamis, dan multiple branches

```vue
<template>
  <!-- name="fade" → class jadi .fade-enter-active, .fade-leave-to, dst. -->
  <Transition :name="transitionName" mode="out-in">
    <button v-if="docState === 'saved'">Edit</button>
    <button v-else-if="docState === 'edited'">Save</button>
    <button v-else>Cancel</button>
  </Transition>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const docState = ref<'saved' | 'edited' | 'editing'>('saved')
const transitionName = ref('fade')

function cycle() {
  docState.value = docState.value === 'saved' ? 'edited' : 'saved'
  // nama bisa berganti dinamis sesuai state
  transitionName.value = docState.value === 'saved' ? 'fade' : 'slide'
}
</script>
```

Syarat `v-if`/`v-else-if`/`v-else` di dalam `<Transition>`: **hanya satu** cabang yang tampil pada satu waktu.

### A.8 `css` — mematikan deteksi CSS

```vue
<!-- murni JS: Vue tidak memasang class CSS apa pun -->
<Transition :css="false" @enter="onEnter" @leave="onLeave">
  <div v-if="show">JS-only</div>
</Transition>
```

- `css` default `true`. Dengan `:css="false"`, deteksi CSS otomatis dilewati (sedikit lebih hemat) dan CSS tidak akan ikut campur.
- Konsekuensinya: **done callback di @enter/@leave jadi wajib**. Tanpa `done`, hook dipanggil sinkron dan transisi langsung dianggap selesai (dokumentasi).

### A.9 `type` — siapa yang menentukan durasi

Vue harus mendengarkan event akhir transisi: `transitionend` **atau** `animationend`. Bila elemen hanya punya salah satu, Vue mendeteksi sendiri. Masalah muncul kalau **keduanya ada** pada elemen yang sama — mis. animasi `@keyframes` yang dipicu Vue, ditambah `transition` hover. Dalam kasus itu wajib menentukan `type`:

```vue
<Transition type="animation">...</Transition>
<Transition type="transition">...</Transition>
```

Per API resmi: perilaku default adalah **mendeteksi tipe yang durasinya lebih panjang**, lalu menunggu event tipe itu. Lihat Pitfall #6 untuk contoh bug-nya.

### A.10 `duration` — memaksa durasi eksplisit

```vue
<!-- satu angka (ms) untuk enter dan leave -->
<Transition :duration="550">...</Transition>

<!-- terpisah -->
<Transition :duration="{ enter: 500, leave: 800 }">...</Transition>
```

Default-nya Vue menunggu **transitionend/animationend pertama pada elemen root transisi**. Ini bermasalah untuk transisi bersarang (nested), di mana child punya `transition-delay` sendiri: event pertama tiba sebelum animasi dalam selesai. Solusinya: `duration` total = delay + durasi child. Contoh nested:

```vue
<template>
  <Transition name="nested" :duration="550">
    <div v-if="show" class="outer">
      <div class="inner">Hello</div>
    </div>
  </Transition>
</template>

<style scoped>
.nested-enter-active,
.nested-leave-active {
  transition: all 0.3s ease-in-out;
}
.nested-enter-from,
.nested-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
/* stagger: tahan child selama 250ms → total 300 + 250 = 550ms */
.nested-enter-active .inner {
  transition-delay: 0.25s;
}
</style>
```

### A.11 Easing custom dan properti yang layak dianimasikan

`*-enter-active` / `*-leave-active` adalah tempat menaruh durasi, delay, dan easing:

```css
.ease-snap-enter-active {
  transition: all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.ease-snap-leave-active {
  transition: all 0.4s ease-in;
}
```

Pilihan easing: `ease`/`ease-in`/`ease-out`/`ease-in-out`, `linear`, `cubic-bezier(x1, y1, x2, y2)`, `steps(n)`, dan fungsi easing baru (`linear()`, `spring()`) pada browser modern (MDN: *CSS easing functions*). Dokumentasi Vue menekankan: animasikan **transform dan opacity** — keduanya tidak memicu layout dan bisa di-GPU-accelerate; hindari `height`, `margin`, `top/left` karena memicu layout tiap frame.

### A.12 `@keyframes` vs `transition-property`

Dua gaya CSS berbeda, sintaks class-nya sama:

```vue
<template>
  <Transition name="bounce">
    <p v-if="show">Hello here is some bouncy text!</p>
  </Transition>
</template>

<style scoped>
/* Gaya 1: CSS animation (@keyframes) */
.bounce-enter-active {
  animation: bounce-in 0.5s;
}
.bounce-leave-active {
  animation: bounce-in 0.5s reverse;
}
@keyframes bounce-in {
  0% { transform: scale(0); }
  50% { transform: scale(1.25); }
  100% { transform: scale(1); }
}
</style>
```

Perbedaan perilaku runtime: pada CSS **transition**, `*-enter-from` dilepas tepat satu frame setelah insert; pada CSS **animation**, `*-enter-from` baru dilepas saat `animationend` (dokumentasi). CSS animation unggul untuk multi-keyframe (lebih dari dua state), transisi unggul untuk interpolasi halus dua state dengan kontrol easing per fase.

## B. Hook JavaScript Lengkap

### B.1 Delapan event (plus tiga appear)

```js
// before-enter  → sebelum elemen disisipkan; tempat menyetel state "enter-from"
// enter         → satu frame setelah disisipkan; tempat memulai animasi (ada argumen `done`)
// after-enter   → transisi enter selesai
// enter-cancelled → enter dibatalkan sebelum selesai
// before-leave  → sebelum leave; sebagian besar kasus cukup pakai leave
// leave         → leave dimulai (ada argumen `done`)
// after-leave   → leave selesai dan elemen sudah dihapus
// leave-cancelled → leave dibatalkan — HANYA tersedia untuk transisi berbasis v-show
```

Varian appear: `@appear`, `@after-appear`, `@appear-cancelled`.

### B.2 Dua cara memasang hook

**Cara 1 — listener template** (`@before-enter="…"`) seperti pada [event-handling](/concepts/learning/event-handling):

```vue
<template>
  <Transition
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @after-enter="onAfterEnter"
    @enter-cancelled="onEnterCancelled"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
    @after-leave="onAfterLeave"
    @leave-cancelled="onLeaveCancelled"
  >
    <div v-if="show">konten</div>
  </Transition>
</template>

<script setup lang="ts">
import type { Element } from 'vue' // ilustrasi tipe; param runtime berupa HTMLElement

function onBeforeEnter(el: HTMLElement) {}
function onEnter(el: HTMLElement, done: () => void) {
  done() // opsional bila masih ada CSS; wajib bila :css="false"
}
function onAfterEnter(el: HTMLElement) {}
function onEnterCancelled(el: HTMLElement) {}
function onBeforeLeave(el: HTMLElement) {}
function onLeave(el: HTMLElement, done: () => void) {
  done()
}
function onAfterLeave(el: HTMLElement) {}
function onLeaveCancelled(el: HTMLElement) {}
</script>
```

**Cara 2 — object binding** lewat `v-on` dengan sintaks objek (berguna kalau hook-nya dibangkitkan/dikomposisikan):

```vue
<template>
  <Transition v-on="transitionHooks">
    <div v-if="show">konten</div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFlyIn } from '@/composables/useFlyIn'

const { show, hooks } = useFlyIn()
const transitionHooks = computed(() => hooks.value)
// hooks.value = { 'before-enter': fn, enter: fn, 'after-leave': fn, ... }
</script>
```

Di **Nuxt**, hook ketiga masuk sebagai **properti objek** pada `pageTransition` di `definePageMeta` (`onBeforeEnter`, `onEnter`, `onAfterEnter`) — lihat bagian **Catatan Nuxt/SSR**.

### B.3 Web Animations API di dalam `onEnter`

Kapan `el.animate()` layak dipakai: saat animasi dihitung dari data (durasi/offset per item), atau saat kamu tidak ingin menulis CSS class sama sekali. `Element.animate(keyframes, options)` mengembalikan objek `Animation`; selesaikan transisi dengan `anim.onfinish = done` atau `anim.finished.then(done)`.

```vue
<template>
  <div>
    <button @click="show = !show">Toggle kartu</button>

    <Transition
      :css="false"
      @before-enter="onBeforeEnter"
      @enter="onEnter"
      @after-enter="onAfterEnter"
      @enter-cancelled="onEnterCancelled"
      @before-leave="onBeforeLeave"
      @leave="onLeave"
      @after-leave="onAfterLeave"
    >
      <article v-if="show" class="card">Ringkasan jawaban</article>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const show = ref(false)
let current: Animation | null = null

function onBeforeEnter(el: HTMLElement) {
  el.style.opacity = '0'
  el.style.transform = 'translateY(12px) scale(0.98)'
}

function onEnter(el: HTMLElement, done: () => void) {
  current = el.animate(
    [
      { opacity: 0, transform: 'translateY(12px) scale(0.98)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ],
    {
      duration: 240,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      fill: 'both',
    },
  )
  current.onfinish = () => {
    current = null
    done()
  }
}

function onAfterEnter(el: HTMLElement) {
  // bersihkan inline style supaya tidak mengunci layout
  el.style.opacity = ''
  el.style.transform = ''
}

function onEnterCancelled() {
  current?.cancel()
  current = null
}

function onBeforeLeave(el: HTMLElement) {
  el.style.opacity = '1'
}

function onLeave(el: HTMLElement, done: () => void) {
  current = el.animate(
    [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-8px)' },
    ],
    { duration: 180, easing: 'ease-in', fill: 'both' },
  )
  current.onfinish = () => {
    current = null
    done()
  }
}

function onAfterLeave(el: HTMLElement) {
  el.style.opacity = ''
  el.style.transform = ''
}
</script>

<style scoped>
.card {
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1rem;
  /* tanpa transition CSS — semuanya diatur JS */
}
</style>
```

Aturan main `:css="false"` (dokumentasi): kamu **bertanggung jawab penuh** atas kapan transisi berakhir; `done` pada `@enter`/`@leave` wajib, kalau tidak hook dipanggil sinkron dan transisi langsung selesai. Library lain yang sah dipakai di hook yang sama: GSAP, Anime.js, Motion One.

### B.4 `@enter` saat masih ada CSS

Bila CSS tetap dibiarkan (`css` default), `done` **opsional** — Vue menunggu `transitionend`/`animationend`. Pola aman untuk transisi campuran: CSS menangani props sederhana, JS menangani koreksi posisi:

```vue
<Transition
  name="hybrid"
  @enter="(el, done) => { el.style.setProperty('--boost', '1'); done?.() }"
>
  <div v-if="show">campuran CSS + JS</div>
</Transition>
```

### B.5 Hook pada `<TransitionGroup>`: stagger per item

```vue
<template>
  <TransitionGroup
    tag="ol"
    :css="false"
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @leave="onLeave"
  >
    <li
      v-for="(item, index) in items"
      :key="item.id"
      :data-index="index"
      class="py-1"
    >
      {{ item.text }}
    </li>
  </TransitionGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref([{ id: 1, text: 'Satu' }, { id: 2, text: 'Dua' }])

function onBeforeEnter(el: HTMLElement) {
  el.style.opacity = '0'
}

function onEnter(el: HTMLElement, done: () => void) {
  const delay = Number(el.dataset.index) * 60 // stagger 60ms per item
  const anim = el.animate(
    [{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }],
    { duration: 260, delay, easing: 'ease-out', fill: 'both' },
  )
  anim.onfinish = done
}

function onLeave(el: HTMLElement, done: () => void) {
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }).onfinish = done
}
</script>
```

Pola `:data-index` + delay ini diadopsi langsung dari dokumentasi (yang memakai GSAP); versi di atas memakai Web Animations bawaan browser sehingga 0 dependensi tambahan.

## C. Custom Class, CSS Modules, dan Scoped CSS

### C.1 Prop `*-class` — mengganti nama class default

Enam prop override class enter/leave, plus tiga untuk appear:

```vue
<Transition
  name="custom-classes"
  enter-from-class="opacity-0 scale-95"
  enter-active-class="transition duration-200 ease-out"
  enter-to-class="opacity-100 scale-100"
  leave-from-class="opacity-100"
  leave-active-class="transition duration-150 ease-in"
  leave-to-class="opacity-0 -translate-y-1"
>
  <p v-if="show">hello</p>
</Transition>
```

Nilainya string bebas — jembatan ke library animasi pihak ketiga (dokumentasi mencontohkan Animate.css: `enter-active-class="animate__animated animate__tada"`), dan jembatan ke utility class Tailwind (praktik AskVue, bagian G).

### C.2 CSS Modules (`<style module>`)

Bisa, tapi tidak umum untuk transisi. Vue meng-expose class sebagai objek `$style` (lihat [single-file-components](/concepts/learning/single-file-components)):

```vue
<template>
  <Transition
    :enter-active-class="$style.fadeEnterActive"
    :enter-from-class="$style.fadeEnterFrom"
    :leave-active-class="$style.fadeLeaveActive"
    :leave-to-class="$style.fadeLeaveTo"
  >
    <p v-if="show">hashed class</p>
  </Transition>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const show = ref(true)
</script>

<style module>
/* tulis nama camelCase agar bisa diakses langsung sebagai $style.fadeEnterActive */
.fadeEnterActive {
  transition: opacity 0.3s ease;
}
.fadeEnterFrom {
  opacity: 0;
}
.fadeLeaveActive {
  transition: opacity 0.2s ease;
}
.fadeLeaveTo {
  opacity: 0;
}
</style>
```

Kelebihan: nama class di-hash, bebas bentrok antar SFC. Kekurangan: tidak ada class transitif yang bisa dibaca di DOM saat debugging, dan dokumentasi Vue tidak menjamin konversi kebab-case → camelCase, karena itu contoh di atas menulis nama class dalam bentuk camelCase sejak awal.

### C.3 `<style scoped>`, `:deep()`, dan komponen transisi reusable

Aturan main (dokumentasi CSS Features):

- Class transisi ditempelkan ke **elemen anak langsung** `<Transition>`. Bila elemen itu ada di template SFC yang sama, selector scoped (`.fade-enter-active[data-v-xxxx]`) cocok dan bekerja normal.
- **Anak komponen / konten slot** tidak punya attribute `data-v` milik SFC ini → pakai `:deep()`: `.fade-enter-active :deep(.inner) { … }`.
- Untuk **komponen transisi reusable** (SFC pembungkus `<Transition>` yang menerima `<slot>`), dokumentasi secara eksplisit melarang `<style scoped>`: *"avoid using <style scoped> here since it does not apply to slot content"* — CSS-nya harus global (atau memakai nama class unik).

```vue
<!-- components/MyTransition.vue -->
<script setup lang="ts">
function onEnter(el: HTMLElement, done?: () => void) {
  /* hook logic … */
  done?.()
}
</script>

<template>
  <Transition name="my-transition" @enter="onEnter" @leave="onLeave">
    <slot />
  </Transition>
</template>

<style>
/* global — slot content tidak punya attribute scoped milik SFC ini */
.my-transition-enter-active,
.my-transition-leave-active {
  transition: opacity 0.25s ease;
}
.my-transition-enter-from,
.my-transition-leave-to {
  opacity: 0;
}
</style>
```

Pemakaian: `<MyTransition><div v-if="x">…</div></MyTransition>` — sama seperti built-in, tapi dengan hook dan CSS yang dikapsulasi namun tetap menjangkau slot.

### C.4 Easing/durasi lewat class, bukan inline

Semua durasi, delay, dan easing hidup di `*-active`; `*-from`/`*-to` hanya menyimpan **nilai state**. Membalik peran ini (mis. menaruh `transition` di `*-from`) membuat transisi tidak sempat berjalan karena Vue melepas `from` satu frame setelah insert.

## D. SSR dan `appear`: kapan transisi tidak jalan

Tiga fakta yang sering membingungkan:

1. **Server tidak menjalankan animasi apa pun.** Tidak ada DOM, tidak ada `transitionend`. Yang dikirim server hanyalah HTML final beserta CSS-nya.
2. **Render awal (first paint) tidak dianimasikan**, karena `<Transition>` tanpa `appear` tidak memicu fase enter pada mount. Elemen sudah tampil "jadi" begitu HTML dirender; tidak ada animasi dari kosong ke tampil.
3. **appear + SSR** membuat fase enter dijalankan di client ketika elemen di-mount/hydrate. Risikonya bukan hydration mismatch struktural (class ditambahkan oleh Vue di client), melainkan **kedip visual**: HTML server sudah menampilkan state akhir, lalu client menambahkan `*-enter-from` (mis. `opacity: 0`) → elemen hilang sesaat lalu muncul lagi. Karena itu `appear` untuk elemen above-the-fold dipilih seperlunya.

Yang benar-benar memicu **hydration mismatch** adalah: state pemicu `v-if` berbeda antara server dan client (server `show = true`, client `show = false` untuk animasi masuk). `appear` tidak menyelamatkan kasus ini — struktur DOM awal saat hydration sudah beda. Keputusan render yang berbeda antar environment harus ditaruh di plugin/middleware, bukan di dalam elemen transisi (pola yang sama dengan [error-handling](/concepts/learning/error-handling) dan [lifecycle-hooks](/concepts/learning/lifecycle-hooks) untuk keputusan awal aplikasi).

Detail implementasi Nuxt (page/layout transition, View Transitions API) ada di bagian **Catatan Nuxt/SSR**.

## E. `<TransitionGroup>` — Daftar (roadmap #65)

### E.1 Perbedaan dari `<Transition>`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        <Transition>
      </code>
    </th>
    
    <th>
      <code>
        <TransitionGroup>
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Jumlah anak
    </td>
    
    <td>
      <strong>
        satu
      </strong>
      
       elemen/komponen (root tunggal)
    </td>
    
    <td>
      banyak, dari <code>
        v-for
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        mode
      </code>
    </td>
    
    <td>
      <code>
        default
      </code>
      
       / <code>
        out-in
      </code>
      
       / <code>
        in-out
      </code>
    </td>
    
    <td>
      <strong>
        tidak tersedia
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Wrapper DOM
    </td>
    
    <td>
      tidak ada
    </td>
    
    <td>
      default <strong>
        fragment
      </strong>
      
      ; bisa pakai prop <code>
        tag
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        key
      </code>
    </td>
    
    <td>
      tidak wajib (kecuali untuk memaksa re-render)
    </td>
    
    <td>
      <strong>
        wajib unik
      </strong>
      
       di setiap anak
    </td>
  </tr>
  
  <tr>
    <td>
      Target class
    </td>
    
    <td>
      anak langsung
    </td>
    
    <td>
      <strong>
        tiap item
      </strong>
      
      , bukan kontainer
    </td>
  </tr>
  
  <tr>
    <td>
      Class ekstra
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <code>
        <name>-move
      </code>
      
       (atau prop <code>
        moveClass
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Event
    </td>
    
    <td>
      8 + 3 appear
    </td>
    
    <td>
      sama
    </td>
  </tr>
</tbody>
</table>

### E.2 Enter/leave pada list

```vue
<template>
  <div>
    <button @click="add">Add at random index</button>
    <button @click="remove">Remove at random index</button>

    <TransitionGroup name="list" tag="ul">
      <li v-for="item in items" :key="item">
        {{ item }}
      </li>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref([1, 2, 3, 4, 5])

function add() {
  items.value.splice(Math.floor(Math.random() * items.value.length), 0, items.value.length + 1)
}

function remove() {
  if (items.value.length) items.value.splice(Math.floor(Math.random() * items.value.length), 1)
}
</script>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
```

Versi di atas masih punya kekurangan klasik: item yang tersisa **meloncat** begitu ada sisipan/penghapusan. Perbaikannya di E.3.

### E.3 `moveClass` dan teknik FLIP

Dokumentasi: *"<TransitionGroup> supports moving transitions via CSS transform. When a child's position on screen has changed after an update, it will get applied a moving CSS class … If the CSS transform property is 'transition-able' when the moving class is applied, the element will be smoothly animated to its destination using the FLIP technique."*

Aturan CSS-nya (nama class move = `<name>-move`):

```css
.list-move,             /* diterapkan ke item yang posisinya berubah */
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

/* item yang keluar harus keluar dari alur layout agar posisi
   item lain bisa dihitung dengan benar selama animasi */
.list-leave-active {
  position: absolute;
}
```

Nama class move bisa diganti lewat prop `moveClass` (di template: `move-class="…"`) — tetapi cukup tulis `<name>-move` di CSS, seperti contoh E.3.

**FLIP = First, Last, Invert, Play** — empat langkah, dan Vue mengerjakan langkah pengukuran untukmu:

1. **First** — sebelum patch DOM, rekam posisi (rect) tiap item yang masih ada.
2. **Last** — setelah patch (ada sisipan/penghapusan/shuffle), ukur lagi posisi tiap item; catat selisihnya `(dx, dy)`.
3. **Invert** — terapkan `transform: translate(-dx, -dy)` agar item secara visual masih berada di posisi lamanya, padahal layout baru sudah final.
4. **Play** — tambahkan class `<name>-move` yang mendefinisikan `transition: transform …`, lalu lepas invert. Karena `transform` kini berubah dari "terbalik" ke `none`, browser menginterpolasi item dari posisi lama ke posisi baru secara halus.

Mengapa tidak cukup menulis `transition` biasa di item? Karena ketika item lain disisipkan/dihapus, **tidak ada properti CSS pada item itu sendiri yang berubah nilainya** — layout langsung reflow dan item melompat ke posisi baru dalam satu frame. CSS transition butuh perubahan nilai properti pada elemen yang sama untuk memicu interpolasi; FLIP "memalsukan" perubahan itu lewat transform.

### E.4 `tag`, `key` stabil, dan urutan DOM

```vue
<template>
  <!-- tag="ul" → <ul class="..."><li>…</li></ul>; tanpa tag → fragment -->
  <TransitionGroup tag="ul" name="slide" class="divide-y divide-slate-100">
    <li v-for="row in rows" :key="row.id" class="py-2">
      {{ row.label }}
    </li>
  </TransitionGroup>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ items: { id: string; label: string }[]; q: string }>()

const rows = computed(() => props.items.filter((r) => r.label.includes(props.q)))
</script>
```

Tiga syarat wajib:

1. **key unik dan stabil** (biasanya id data, bukan index). Tanpanya Vue tidak bisa mencocokkan elemen lama ↔ baru, jadi semua item dianggap baru: enter/leave salah sasaran dan FLIP tidak jalan.
2. **tag** hanya untuk kebutuhan markup (list semantics, class layout). Dalam template in-DOM tulis `<transition-group>` (case-sensitive).
3. Class transisi menempel ke **item**, bukan ke `<ul>` pembungkus.

Untuk kaitan dengan rendering daftar conditional, lihat [template-directives](/concepts/learning/template-directives) (`v-for` + `key`) dan pola komponen daftar di [event-handling](/concepts/learning/event-handling).

### E.5 Jebakan `position: absolute` pada item yang bergerak

`position: absolute` pada `*-leave-active` adalah resep resmi dari dokumentasi, tetapi punya efek samping:

- Item yang keluar **keluar dari alur layout** selama leave → ukuran kontainer menyusut seketika, sementara item yang bergerak masih menghitung FLIP dari posisi lama. Kalau kontainer punya `overflow: hidden` atau tinggi berkurang drastis, item yang bergerak bisa terpotong.
- Item keluar kecenderungan menumpuk di atas item lain (perlu `position: relative` pada kontainer, dan sering `z-index` untuk item leave).
- Alternatif tanpa absolute: `mode` tidak tersedia di TransitionGroup, jadi atasi lewat **leave yang lebih cepat** daripada move, atau animasikan tinggi kontainer secara terpisah.

Contoh komplit item bergerak dengan shuffle:

```vue
<template>
  <div class="flex gap-2">
    <button @click="add">Add</button>
    <button @click="remove">Remove</button>
    <button @click="shuffle">Shuffle</button>
  </div>

  <TransitionGroup name="list" tag="ul" class="relative mt-3 space-y-1">
    <li v-for="item in items" :key="item" class="rounded bg-slate-100 px-2 py-1">
      {{ item }}
    </li>
  </TransitionGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref([1, 2, 3, 4, 5])

function add() {
  items.value.splice(Math.floor(Math.random() * items.value.length), 0, items.value.length + 1)
}
function remove() {
  if (items.value.length) items.value.splice(Math.floor(Math.random() * items.value.length), 1)
}
function shuffle() {
  items.value = [...items.value].sort(() => Math.random() - 0.5)
}
</script>

<style scoped>
.list-move {
  transition: transform 0.5s ease;
}
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
.list-leave-active {
  position: absolute;
}
</style>
```

## F. Animasi List Besar dan Performa

### F.1 Kapan FLIP menjadi mahal

FLIP berbiaya dua kali **ukuran layout** per update: mengukur rect sebelum patch (memaksa reflow bila ada write tertunda) dan mengukur ulang sesudah patch, lalu menulis `transform` untuk tiap item yang bergerak. Untuk daftar 10–50 item biasanya murah; untuk ratusan item dalam satu update massal (mis. filter yang menghapus 300 node sekaligus):

- pengukuran rect memicu **layout thrashing** bila diselang-seling dengan write DOM;
- jumlah animasi berjalan paralel besar → main thread sibuk, `transitionend` berdatangan bersamaan;
- item yang keluar dengan `position: absolute` menumpuk dan menambah compositing cost.

Aturan praktis: kalau item terlihat di layar lebih dari ±50, animasikan hanya **item yang terlihat**; kalau daftarnya virtual, animasi per-item lebih cocok daripada FLIP (lihat [vue-performance](/concepts/learning/vue-performance)).

### F.2 Alternatif: Web Animations per item

Alih-alih membiarkan Vue mem FLIP semuanya, ambil alih dengan `:css="false"` dan animasikan hanya item yang masuk/keluar (contoh lengkap ada di B.5), atau animasikan state tanpa menyentuh DOM struktural:

```vue
<template>
  <ul>
    <li
      v-for="item in visibleItems"
      :key="item.id"
      :class="['py-1', item.flash ? 'bg-amber-50' : '']"
      @animationend="item.flash = false"
    >
      {{ item.text }}
    </li>
  </ul>
</template>
```

Untuk kecepatan, patuhi batasan dokumentasi Vue: animasikan **transform dan opacity**; `height`, `margin`, `top` memicu kalkulasi layout tiap frame. Tambahkan `will-change: transform` dengan hemat (terlalu banyak layer justru boros memori GPU).

### F.3 Kapan memakai apa (ringkas; tabel lengkap di bagian Perbandingan)

- Daftar pendek dengan sisipan/hapus/shuffle → `<TransitionGroup>` + FLIP.
- Daftar panjang dengan virtualisasi → virtual list + animasi per item yang terlihat (lihat [vue-performance](/concepts/learning/vue-performance)).
- Animasi yang tidak terikat insert/remove (toast berkedip, loading skeleton, hover) → toggle class + `@keyframes` (disebut docs: *class-based animations*), tanpa `<Transition>`.
- Angka/nilai interpolasi (counter, progress) → `watch` + library tween.

## G. Praktik AskVue (Nuxt 4 + Tailwind v4)

Konteks: `/Users/apple/Documents/work/my_project/askvue` — Nuxt 4, Tailwind v4, composable chat streaming.

### G.1 Bubble chat masuk — `<Transition name="bubble">`

Satu bubble asisten yang muncul saat streaming mulai (satu elemen, `v-if`):

```vue
<!-- app/components/Chat/StreamBubble.vue -->
<template>
  <Transition name="bubble" mode="out-in">
    <div
      v-if="pending || streaming"
      :key="streaming ? 'streaming' : 'pending'"
      class="max-w-[85%] self-start rounded-2xl rounded-bl-md bg-slate-100 px-3 py-2 text-sm text-slate-800"
    >
      <span v-if="!streaming" class="text-slate-500">Mengetik…</span>
      <slot v-else />
    </div>
  </Transition>
</template>

<script setup lang="ts">
defineProps<{ pending: boolean; streaming: boolean }>()
</script>

<style scoped>
.bubble-enter-active {
  transition: all 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.bubble-leave-active {
  transition: all 0.15s ease-in;
}
.bubble-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.96);
}
.bubble-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
```

`mode="out-in"` dipilih karena hanya satu bubble aktif pada satu waktu: state lama harus menutup sebelum state baru muncul (hindari tumpang tindih "Mengetik…" dan bubble jawaban).

### G.2 Sidebar slide dengan `mode="out-in"`

```vue
<!-- app/components/Chat/SidebarRail.vue -->
<template>
  <div class="relative h-full">
    <button
      class="rounded-md border border-slate-200 px-2 py-1 text-xs"
      aria-controls="sidebar"
      :aria-expanded="open"
      @click="open = !open"
    >
      {{ open ? 'Tutup' : 'Buka' }} riwayat
    </button>

    <Transition name="sidebar" mode="out-in">
      <aside v-if="open" id="sidebar" class="mt-2 w-64 border-r border-slate-200 pr-3">
        <slot />
      </aside>
      <aside v-else id="sidebar" class="mt-2 w-10 border-r border-slate-100 pr-2">
        <span class="text-[10px] uppercase tracking-wide text-slate-400">rail</span>
      </aside>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const open = ref(true)
</script>

<style scoped>
.sidebar-enter-active,
.sidebar-leave-active {
  transition: all 0.2s ease-out;
}
.sidebar-enter-from,
.sidebar-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}
</style>
```

Kedua cabang sengaja dibuat **elemen berbeda dengan konten berbeda** — kalau hanya `v-if`/`v-show` pada elemen yang sama, gunakan `v-show` agar elemen tidak di-unmount (lihat Pitfall #2).

### G.3 Riwayat chat dengan `<TransitionGroup>`

```vue
<!-- app/components/Chat/HistoryList.vue -->
<template>
  <TransitionGroup tag="ul" name="history" class="relative space-y-1.5">
    <li
      v-for="entry in entries"
      :key="entry.id"
      class="group flex items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-slate-50"
    >
      <NuxtLink :to="`/chat/${entry.id}`" class="truncate text-sm text-slate-700">
        {{ entry.title }}
      </NuxtLink>
      <button
        class="opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        @click="$emit('remove', entry.id)"
      >
        Hapus
      </button>
    </li>
  </TransitionGroup>
</template>

<script setup lang="ts">
defineProps<{ entries: { id: string; title: string }[] }>()
defineEmits<{ remove: [id: string] }>()
</script>

<style scoped>
.history-move {
  transition: transform 0.35s ease;
}
.history-enter-active,
.history-leave-active {
  transition: all 0.35s ease;
}
.history-enter-from,
.history-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}
.history-leave-active {
  position: absolute;
  right: 0;
  left: 0;
}
</style>
```

`key` memakai `entry.id` (stabil) — bukan index — supaya FLIP dan delete-animation tidak salah sasaran.

### G.4 Integrasi utility Tailwind v4

Dua pendekatan yang terverifikasi:

**(a) Lewat prop *-class** — Tailwind jadi satu-satunya sumber class transisi, tanpa blok `<style>`:

```vue
<Transition
  enter-from-class="opacity-0 translate-y-1"
  enter-active-class="transition duration-200 ease-out"
  leave-active-class="transition duration-150 ease-in"
  leave-to-class="opacity-0 translate-y-0.5"
>
  <div v-if="toast" class="fixed bottom-4 right-4 rounded-lg bg-slate-900 px-3 py-2 text-white">
    {{ toast }}
  </div>
</Transition>
```

**(b) Lewat name + class Tailwind biasa di <style>** — bila kamu tetap ingin file CSS terpusat:

```css
/* app/assets/css/main.css — dengan @import "tailwindcss"; */
.fade-enter-active {
  transition: opacity 0.2s ease-out;
}
.fade-leave-active {
  transition: opacity 0.15s ease-in;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
```

**Catatan verifikasi**: dokumentasi Vue **tidak** menambahkan atribut `data-*` apa pun ke elemen selama transisi — penanda satu-satunya adalah class (`*-from`/`*-active`/`*-to`). Karena itu tidak ada variant bawaan semacam `data-[v-leave-active]:…` yang bisa dipakai apa adanya; kalau butuh selector conditional, definisikan variant sendiri (Tailwind v4: `@custom-variant`) atau — cara yang disarankan — pakai pendekatan (a) sehingga kebutuhan itu hilang. Utility `transition`, `duration-200`, `ease-out`, `opacity-0`, `translate-y-1` adalah utility standar Tailwind dan valid di v4. Hubungan lebih lanjut ke gaya dan utility: [tailwind-css](/concepts/learning/tailwind-css).

## Pitfall / Kesalahan Umum

### 1. Elemen berganti tanpa `key` → transisi tidak terpicu

```vue
<!-- SALAH: hanya text node yang diganti, elemennya sama → tidak ada enter/leave -->
<Transition><span>{{ count }}</span></Transition>

<!-- BENAR: key memaksa Vue membuat elemen baru -->
<Transition><span :key="count">{{ count }}</span></Transition>
```

Sama untuk `<TransitionGroup>`: tanpa `key` unik, Vue tidak bisa memetakan item lama ↔ baru (lihat Pitfall #5).

### 2. `v-if` vs `v-show` — leave yang tidak pernah terjadi

```vue
<!-- SALAH untuk kasus "elemen harus tetap hidup": v-if menghapus node,
     jadi setelah leave selesai node hilang dan state berikutnya mulai dari nol -->
<Transition><div v-if="open">…</div></Transition>

<!-- BENAR: v-show mempertahankan node; juga satu-satunya jalan ke @leave-cancelled -->
<Transition @leave-cancelled="onLeaveCancelled">
  <div v-show="open">…</div>
</Transition>
```

Panduan: butuh node tetap di DOM (posisi scroll, fokus input, video yang jangan sampai restart) → `v-show`; butuh node benar-benar keluar (hemat node, elemen berbeda per cabang) → `v-if`. `@leave-cancelled` **hanya** tersedia untuk `v-show` (dokumentasi). Perbandingan conditional lain: [template-directives](/concepts/learning/template-directives).

### 3. Default `mode` membuat dua elemen tumpang tindih

```vue
<!-- SALAH (default): elemen lama dan baru ada bersamaan → layout melompat -->
<Transition>…</Transition>

<!-- BENAR A: out-in untuk ganti konten -->
<Transition mode="out-in">…</Transition>

<!-- BENAR B: tetap simultan, tapi amankan layout -->
<Transition>
  <div class="relative">…</div> <!-- atau beri position:absolute pada state leave -->
</Transition>
```

### 4. `appear` vs hydration mismatch

```vue
<!-- SALAH: server render show=true (HTML sudah tampil), client show=false untuk animasi
     → struktur awal hydration beda = hydration mismatch -->
<Transition appear><div v-if="show">…</div></Transition>

<!-- BENAR: state sama di server & client; animasi hanya di client setelah mount,
     atau tunda animasi sampai aplikasi siap -->
<Transition appear><div v-if="showOnClient">…</div></Transition>
```

`appear` tidak menyelesaikan mismatch; ia hanya menjalankan fase enter di client. Yang aman: state identik server/client, `appear` untuk elemen yang memang ingin dianimasikan saat mount (lihat bagian D).

### 5. `<TransitionGroup>` tanpa `key` unik atau `tag` yang salah

```vue
<!-- SALAH: key index → saat item dihapus, semua key di bawahnya bergeser,
     Vue menganggap hampir semua item "baru" → animasi kacau -->
<TransitionGroup tag="ul" name="list">
  <li v-for="(item, i) in items" :key="i">{{ item }}</li>
</TransitionGroup>

<!-- BENAR: key dari data -->
<TransitionGroup tag="ul" name="list">
  <li v-for="item in items" :key="item.id">{{ item.title }}</li>
</TransitionGroup>
```

`tag` juga wajib benar untuk markup: tanpa `tag`, TransitionGroup render sebagai fragment — `<li>` langsung jadi anak `<div>` parent, bukan `<ul>` (pelanggaran semantik/a11y). Dalam template in-DOM pakai `<transition-group>`.

### 6. Durasi salah karena ada `animation` **dan** `transition` di elemen yang sama

```vue
<!-- SALAH: elemen punya @keyframes untuk enter DAN transition untuk hover;
     Vue bisa selesai di event pertama yang datang → animasi terputus -->
<Transition name="combo">…</Transition>

<!-- BENAR: tentukan tipe event yang ditunggu -->
<Transition name="combo" type="animation">…</Transition>
<!-- atau paksa durasi eksplisit -->
<Transition name="combo" :duration="600">…</Transition>
```

Aturan: `type="animation"` → Vue menunggu `animationend`; `type="transition"` → menunggu `transitionend`. Default API: mendeteksi tipe dengan durasi lebih panjang.

### 7. Leave tidak terjadi karena parent ikut di-unmount

```vue
<!-- SALAH: kondisi yang menghilangkan <Transition> ada di parent yang sama;
     begitu show=false, seluruh subtree (termasuk Transition) dihapus sinkron
     → leave hook tidak sempat berjalan -->
<Transition name="fade"><div v-if="show">…</div></Transition>
<!-- ...dan parent-nya: -->
<div v-if="show"><Child /></div>

<!-- BENAR: pisahkan pemicu — parent tetap mounted, hanya anaknya yang toggle -->
<div>
  <Child />  <!-- Child selalu ada, di dalamnya: <Transition><div v-if="inner">…</div></Transition> -->
</div>
```

Atau gunakan `mode="out-in"` pada pembungkus luar, dan pastikan elemen yang membawa `<Transition>` tidak ikut terhapus pada saat yang sama.

### 8. `:css="false"` tanpa memanggil `done`

```vue
<!-- SALAH: hook dipanggil sinkron, transisi dianggap selesai seketika -->
<Transition :css="false" @enter="onEnter"><!-- onEnter tidak memanggil done -->

<!-- BENAR -->
<Transition :css="false" @enter="(el, done) => el.animate([...], { duration: 200 }).onfinish = done">
```

### 9. Transisi bersarang tanpa `duration`

Child dengan `transition-delay` membuat `transitionend` pertama datang terlalu awal → class dibersihkan sebelum animasi dalam selesai. Solusi: `<Transition :duration="550">` (total delay + durasi child), seperti contoh A.10.

### 10. Animasi `height`/`margin` memicu jank

```css
/* MAHAL: layout dihitung ulang tiap frame */
.bad-enter-active { transition: all 0.3s; } /* + .bad-enter-from { height: 0; margin-top: 0 } */

/* HEMAT: hanya compositing */
.good-enter-active { transition: opacity 0.3s ease, transform 0.3s ease; }
```

## Perbandingan

<table>
<thead>
  <tr>
    <th>
      Pendekatan
    </th>
    
    <th>
      Kapan pakai
    </th>
    
    <th>
      SSR
    </th>
    
    <th>
      Kontrol
    </th>
    
    <th>
      Bundle
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        <code>
          <Transition>
        </code>
      </strong>
    </td>
    
    <td>
      satu elemen/komponen masuk-keluar (<code>
        v-if
      </code>
      
      /<code>
        v-show
      </code>
      
      /<code>
        <component>
      </code>
      
      /<code>
        key
      </code>
      
      )
    </td>
    
    <td>
      CSS-nya ikut terkirim; animasi jalan di client; tanpa <code>
        appear
      </code>
      
       tidak animasi di first paint
    </td>
    
    <td>
      sedang: 6 class + 8 hook JS + <code>
        mode
      </code>
      
      /<code>
        type
      </code>
      
      /<code>
        duration
      </code>
    </td>
    
    <td>
      <strong>
        0
      </strong>
      
       — built-in, tree-shakeable (ikut hanya saat dipakai)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        <code>
          <TransitionGroup>
        </code>
      </strong>
    </td>
    
    <td>
      daftar <code>
        v-for
      </code>
      
      : sisip, hapus, <strong>
        pindah posisi
      </strong>
      
       (FLIP)
    </td>
    
    <td>
      sama seperti di atas; layout server tanpa animasi
    </td>
    
    <td>
      sedang-tinggi: + <code>
        tag
      </code>
      
      , <code>
        moveClass
      </code>
      
      , stagger via hook
    </td>
    
    <td>
      <strong>
        0
      </strong>
      
       — built-in, tree-shakeable
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        CSS <code>
          @keyframes
        </code>
        
         manual
      </strong>
      
       (toggle class)
    </td>
    
    <td>
      elemen tidak masuk/keluar DOM: shake, pulse, loading, hover
    </td>
    
    <td>
      aman — murni CSS, ikut stylesheet
    </td>
    
    <td>
      rendah: on/off, easing via CSS; koreksi via JS
    </td>
    
    <td>
      <strong>
        0
      </strong>
      
       JS
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        JS Web Animations
      </strong>
      
       (<code>
        el.animate
      </code>
      
      )
    </td>
    
    <td>
      animasi dihitung dari data, stagger per item, tanpa class CSS
    </td>
    
    <td>
      jalan di client saja (perlu penjaga <code>
        import.meta.client
      </code>
      
       bila di SSR)
    </td>
    
    <td>
      tinggi: keyframe, delay, <code>
        fill
      </code>
      
      , bisa <code>
        cancel()
      </code>
      
      /<code>
        pause()
      </code>
    </td>
    
    <td>
      <strong>
        0
      </strong>
      
       — API native browser
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Library JS
      </strong>
      
       (GSAP, Anime.js, Motion One, Velocity)
    </td>
    
    <td>
      timeline kompleks, physics, animasi SVG/angka; hook Vue dipakai sebagai penggerak
    </td>
    
    <td>
      client saja
    </td>
    
    <td>
      tinggi: timeline, sequence, ease kustom
    </td>
    
    <td>
      <strong>
        bertambah
      </strong>
      
       — kirim lazy bila hanya untuk kasus tertentu
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        framer-motion
      </strong>
    </td>
    
    <td>
      <strong>
        React-only
      </strong>
      
       — tidak dapat dipakai di Vue (di Vue, ekuivalennya adalah paket Motion untuk Vue)
    </td>
    
    <td>
      n/a
    </td>
    
    <td>
      n/a
    </td>
    
    <td>
      n/a
    </td>
  </tr>
</tbody>
</table>

Panduan singkat: mulai dari `<Transition>`/`<TransitionGroup>`; kalau butuh koreksi per frame atau komputasi dari state, naik ke hook JS + Web Animations; kalau butuh timeline berantai, baru masukkan library.

## Quick Reference

### Class transition (default prefix `v-`, ganti dengan `name`)

<table>
<thead>
  <tr>
    <th>
      Class
    </th>
    
    <th>
      Fase
    </th>
    
    <th>
      Ditambahkan
    </th>
    
    <th>
      Dihapus
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        v-enter-from
      </code>
    </td>
    
    <td>
      enter
    </td>
    
    <td>
      sebelum insert
    </td>
    
    <td>
      1 frame setelah insert
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-enter-active
      </code>
    </td>
    
    <td>
      enter
    </td>
    
    <td>
      sebelum insert
    </td>
    
    <td>
      saat selesai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-enter-to
      </code>
    </td>
    
    <td>
      enter
    </td>
    
    <td>
      1 frame setelah insert
    </td>
    
    <td>
      saat selesai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-leave-from
      </code>
    </td>
    
    <td>
      leave
    </td>
    
    <td>
      seketika saat dipicu
    </td>
    
    <td>
      setelah 1 frame
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-leave-active
      </code>
    </td>
    
    <td>
      leave
    </td>
    
    <td>
      seketika saat dipicu
    </td>
    
    <td>
      saat selesai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-leave-to
      </code>
    </td>
    
    <td>
      leave
    </td>
    
    <td>
      1 frame setelah dipicu
    </td>
    
    <td>
      saat selesai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <name>-move
      </code>
    </td>
    
    <td>
      pindah (TransitionGroup)
    </td>
    
    <td>
      saat posisi di layar berubah
    </td>
    
    <td>
      setelah transform selesai
    </td>
  </tr>
</tbody>
</table>

### Prop `<Transition>`

<table>
<thead>
  <tr>
    <th>
      Prop
    </th>
    
    <th>
      Tipe
    </th>
    
    <th>
      Default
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
        name
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      <code>
        v
      </code>
    </td>
    
    <td>
      prefix class (<code>
        fade-enter-active
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        css
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
      
       = murni JS, lewati deteksi CSS
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        type
      </code>
    </td>
    
    <td>
      <code>
        'transition' | 'animation'
      </code>
    </td>
    
    <td>
      auto (durasi terpanjang)
    </td>
    
    <td>
      event akhir yang ditunggu
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        duration
      </code>
    </td>
    
    <td>
      <code>
        number | { enter, leave }
      </code>
    </td>
    
    <td>
      event pertama di root
    </td>
    
    <td>
      durasi eksplisit (ms)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        mode
      </code>
    </td>
    
    <td>
      <code>
        'default' | 'out-in' | 'in-out'
      </code>
    </td>
    
    <td>
      <code>
        'default'
      </code>
      
       (simultan)
    </td>
    
    <td>
      urutan leave/enter
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        appear
      </code>
    </td>
    
    <td>
      <code>
        boolean
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      animasikan render awal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        enter-from-class
      </code>
      
       … <code>
        leave-to-class
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      override 6 class (kebab-case di template)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        appear-from-class
      </code>
      
       / <code>
        appear-active-class
      </code>
      
       / <code>
        appear-to-class
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      override class appear
    </td>
  </tr>
</tbody>
</table>

### Event `<Transition>` / `<TransitionGroup>`

<table>
<thead>
  <tr>
    <th>
      Event
    </th>
    
    <th>
      Argumen
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        @before-enter
      </code>
    </td>
    
    <td>
      <code>
        el
      </code>
    </td>
    
    <td>
      set state awal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @enter
      </code>
    </td>
    
    <td>
      <code>
        el, done?
      </code>
    </td>
    
    <td>
      <code>
        done
      </code>
      
       wajib bila <code>
        :css="false"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @after-enter
      </code>
    </td>
    
    <td>
      <code>
        el
      </code>
    </td>
    
    <td>
      bersihkan inline style
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @enter-cancelled
      </code>
    </td>
    
    <td>
      <code>
        el
      </code>
    </td>
    
    <td>
      enter terputus
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @before-leave
      </code>
      
       / <code>
        @leave
      </code>
      
       / <code>
        @after-leave
      </code>
    </td>
    
    <td>
      <code>
        el[, done]
      </code>
    </td>
    
    <td>
      serupa fase enter
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @leave-cancelled
      </code>
    </td>
    
    <td>
      <code>
        el
      </code>
    </td>
    
    <td>
      <strong>
        hanya <code>
          v-show
        </code>
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @appear
      </code>
      
       / <code>
        @after-appear
      </code>
      
       / <code>
        @appear-cancelled
      </code>
    </td>
    
    <td>
      <code>
        el[, done]
      </code>
    </td>
    
    <td>
      butuh <code>
        appear
      </code>
    </td>
  </tr>
</tbody>
</table>

### Prop `<TransitionGroup>` (di luar prop `<Transition>`, tanpa `mode`)

<table>
<thead>
  <tr>
    <th>
      Prop
    </th>
    
    <th>
      Tipe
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
        tag
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      elemen pembungkus (default: fragment)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        moveClass
      </code>
    </td>
    
    <td>
      <code>
        string
      </code>
    </td>
    
    <td>
      override class untuk item yang bergerak
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Animasikan transform dan opacity** — satu-satunya properti yang aman untuk performa (dokumentasi Vue); `height`/`margin`/`top` untuk kasus jarang dan pendek.
2. **Pakai mode="out-in"** untuk ganti konten satu-per-satu; sisakan default hanya kalau layout sudah aman (`relative`/`absolute`).
3. **key dari data, bukan index** — untuk `<Transition>` yang memaksa re-render dan untuk semua `<TransitionGroup>`.
4. **Durasi 150–300ms** untuk micro-interaction; leave sedikit lebih cepat dari enter (atau sebaliknya, asal konsisten) supaya UI terasa responsif.
5. **Pisahkan pemicu** — elemen pembawa `<Transition>` harus tetap mounted selama leave berjalan (Pitfall #7).
6. **Bersihkan inline style di after-enter/after-leave** agar CSS kembali memegang kendali (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks) untuk pola hook serupa).
7. **Hormati prefers-reduced-motion** — dokumentasi Nuxt untuk View Transitions merekomendasikan menonaktifkan animasi bila `prefers-reduced-motion: reduce`; hal yang sama berlaku untuk transisi CSS (media query).
8. **Komposisikan, jangan duplikasi** — bila pola transisi dipakai di banyak tempat, bungkus `<Transition>` jadi komponen reusable dengan `<slot>` (ingat: `<style>` global, bukan scoped).
9. **Fallback bila animasi gagal** — transisi yang error jangan merusak render; kaitkan ke pola penanganan error aplikasi di [error-handling](/concepts/learning/error-handling).
10. **Satu sumber class per elemen** — kalau memakai Tailwind, serahkan class transisi ke prop `*-class` (bagian G.4) agar tidak ada dua deklarasi `transition-property` yang berebut cascade.

## Catatan Nuxt/SSR

### Page transitions dan layout transitions

Nuxt membungkus `<NuxtPage>`/`<NuxtLayout>` dengan Vue `<Transition>`; konfigurasinya di `nuxt.config.ts`:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },   // mode 'out-in' = default Nuxt
    layoutTransition: { name: 'layout', mode: 'out-in' },
  },
})
```

```vue
<!-- app/app.vue — CSS-nya ditaruh di sini agar berlaku untuk semua halaman -->
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: all 0.4s;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  filter: blur(1rem);
}
</style>
```

- **Override per halaman** lewat `definePageMeta({ pageTransition: { name: 'rotate' }, layoutTransition: { name: 'slide-in' } })`.
- **Nonaktifkan** per rute: `definePageMeta({ pageTransition: false, layoutTransition: false })`; global: `app: { pageTransition: false }`.
- **Prop transition pada <NuxtPage>** di `app.vue` juga bisa dipakai, tetapi dalam mode itu transisi **tidak bisa** dioverride oleh `definePageMeta`.
- Ganti `name` → ganti juga nama CSS class-nya (peringatan dokumentasi).
- **Syarat keras**: halaman/layout yang dianimasikan harus punya **satu root element**. Fragment → transisi tidak jalan dan navigasi bisa error; Nuxt memberi warning di development.
- **Hook JS** juga tersedia sebagai properti objek: `definePageMeta({ pageTransition: { name: 'custom', onBeforeEnter: (el) => {}, onEnter: (el, done) => {}, onAfterEnter: (el) => {} } })`.
- **Transisi dinamis** (mis. arah navigasi) bisa diatur lewat inline middleware yang menulis `to.meta.pageTransition.name`.
- **View Transitions API (experimental)**: `experimental.viewTransition: true` / `'always'`, dengan view transition `types` (mis. `slide-left`/`slide-right`) sejak Nuxt 4.4; bila `true`, Nuxt otomatis menonaktifkan saat `prefers-reduced-motion: reduce`.

### Kapan transisi tidak jalan saat first paint SSR

<table>
<thead>
  <tr>
    <th>
      Situasi
    </th>
    
    <th>
      Perilaku
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Load halaman pertama (SSR → hydration)
    </td>
    
    <td>
      <strong>
        tidak ada animasi
      </strong>
      
      : <code>
        <Transition>
      </code>
      
       tanpa <code>
        appear
      </code>
      
       tidak memicu enter saat mount; Nuxt pun tidak menambahkan <code>
        appear
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Navigasi rute di client
    </td>
    
    <td>
      <code>
        pageTransition
      </code>
      
      /<code>
        layoutTransition
      </code>
      
       berjalan normal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        appear
      </code>
      
       aktif + SSR
    </td>
    
    <td>
      fase enter dijalankan client saat hydration — berisiko kedip (FOUC) dari state akhir → state awal
    </td>
  </tr>
  
  <tr>
    <td>
      Server <code>
        v-if
      </code>
      
       ≠ client <code>
        v-if
      </code>
      
       pada elemen transisi
    </td>
    
    <td>
      <strong>
        hydration mismatch
      </strong>
      
       — perbaiki di plugin/middleware, bukan dengan <code>
        appear
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Fragment (multi root) pada halaman/layout
    </td>
    
    <td>
      transisi tidak jalan + warning dev
    </td>
  </tr>
  
  <tr>
    <td>
      CSS transisi tidak terdeteksi & tanpa hook JS
    </td>
    
    <td>
      operasi DOM ditunda ke animation frame berikutnya (bukan sinkron)
    </td>
  </tr>
</tbody>
</table>

Pola aman untuk elemen "harus terlihat saat load": jangan animasikan (tanpa `appear`), atau jadikan `client-only`/tunda sampai `onNuxtReady` bila animasinya esensial. Urutan plugin, hydration, dan rendering SSR sendiri dibahas di [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins); keputusan awal aplikasi yang memengaruhi elemen transisi mengikuti pola di [lifecycle-hooks](/concepts/learning/lifecycle-hooks) dan penanganan galat mengikuti [error-handling](/concepts/learning/error-handling).

## Sumber

**Terverifikasi (di-fetch sebelum menulis):**

- [Guide — Transition](https://vuejs.org/guide/built-ins/transition.html) — 6 class, hook JS, mode, duration, custom class, nested, key
- [Guide — TransitionGroup](https://vuejs.org/guide/built-ins/transition-group.html) — `tag`, move transitions, `position: absolute`, stagger
- [API — Built-in Components `<Transition>`](https://vuejs.org/api/built-in-components.html#Transition) — interface props/events lengkap, `appear-*`, tree-shaking
- [API — Built-in Components `<TransitionGroup>`](https://vuejs.org/api/built-in-components.html#TransitionGroup) — `tag`, `moveClass`, catatan FLIP
- [Guide — Animation Techniques](https://vuejs.org/guide/extras/animation.html) — class-based, state-driven, watcher
- [API — Render Function](https://vuejs.org/api/render-function.html) — `h()`; import eksplisit `Transition` di render function (tidak kedaluwarsa)
- [API — SFC CSS Features](https://vuejs.org/api/sfc-css-features.html) — scoped CSS, `:deep()`, CSS Modules, `v-bind()` di CSS
- [Nuxt 4 — Transitions](https://nuxt.com/docs/4.x/getting-started/transitions) — `pageTransition`, `layoutTransition`, JS hooks, View Transitions API
- [MDN — CSS transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transitions) — `transition-*`, `@starting-style`, `TransitionEvent`
- [MDN — `Element.animate()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate) — sintaks keyframes/options, `Animation` object

**Gagal/tidak dipakai:**

- `https://nuxt.com/docs/guide/features/transitions` → **404** (struktur docs Nuxt 4 berubah); diganti dengan `https://nuxt.com/docs/4.x/getting-started/transitions` yang diverifikasi.
- `https://vuejs.org/api/render-function.html` → **OK, tidak kedaluwarsa** (dipakai sebagai referensi import `Transition` di render function).

## Related

- [tailwind-css](/concepts/learning/tailwind-css) — utility `transition`/`duration-*`/`ease-*` dan penerapannya lewat prop `*-class`
- [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components) — `<Teleport>` + `<component :is>` untuk overlay/modal yang beranimasi
- [template-directives](/concepts/learning/template-directives) — `v-if`, `v-show`, `v-for`, `key`, dan event modifiers yang jadi pemicu transisi
- [event-handling](/concepts/learning/event-handling) — pola `@event` yang sama dipakai untuk hook transisi
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — urutan mount/update/unmount dan perbandingannya dengan hook transisi
- [vue-performance](/concepts/learning/vue-performance) — virtual list, render batching, dan batas FLIP pada daftar besar
- [error-handling](/concepts/learning/error-handling) — agar kegagalan animasi tidak merusak render aplikasi
- [single-file-components](/concepts/learning/single-file-components) — `<style scoped>`, `:deep()`, CSS Modules sebagai wadah CSS transisi
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #64–#65 dalam urutan 1–82 dan Tahap 4 AskVue
