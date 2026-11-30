# Composition API

> 

## Composition API

> **Urutan baca**: #41 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 7. API Styles (Tahap 2).
> Sebelumnya: #40 custom-directives → [custom-directives](/concepts/learning/custom-directives) · Berikutnya: #42 options-api → [options-api-vs-composition](/concepts/learning/options-api-vs-composition) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa ada Composition API, bukan cukup satu gaya saja?**
Options API mengelompokkan kode per *jenis* (`data`, `methods`, `computed`) —
di komponen kecil rapi, tapi di komponen besar satu fitur tersebar di banyak
blok, sulit dipindah. Composition API membaliknya: logika dikelompokkan per
*fitur*, sehingga satu blok fitur bisa diangkat jadi composable dan dipakai
ulang. Di kelas [tutorial-vuejs-dasar-pzn](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/tutorial-vuejs-dasar-pzn.md), Eko juga menyebut gaya ini yang
direkomendasikan — dan di halaman ini dibahas lengkap sampai ke `effectScope`
dan auto-import Nuxt.

Composition API adalah kumpulan API yang menulis komponen Vue memakai **fungsi yang di-import**, bukan mendeklarasikan opsi. Istilah payung ini mencakup tiga keluarga API: **Reactivity API** (`ref()`, `reactive()`, `computed()`, `watch()`), **Lifecycle Hooks** (`onMounted()`, `onUnmounted()`, ...), dan **Dependency Injection** (`provide()`, `inject()`). Built-in di Vue 3 dan Vue 2.7 (Vue 2 lebih lama: plugin `@vue/composition-api`); di Vue 3 dipakai bersama `<script setup>` di Single-File Components. Penting: Composition API **bukan** functional programming — ia tetap berbasis paradigma reaktivitas mutable dan fine-grained milik Vue, bukan immutability.

```vue
<script setup>
import { ref, onMounted } from 'vue'

const count = ref(0)
function increment() { count.value++ }
onMounted(() => console.log(`Initial count: ${count.value}`))
</script>

<template><button @click="increment">Count is: {{ count }}</button></template>
```

## A. `setup()` — Entry Point Composition API

### Dua Bentuk Penulisan

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      Opsi <code>
        setup()
      </code>
    </th>
    
    <th>
      <code>
        <script setup>
      </code>
      
       (sugar)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Penulisan
    </td>
    
    <td>
      <code>
        export default { setup() { ... } }
      </code>
    </td>
    
    <td>
      <code>
        <script setup>
      </code>
      
       di SFC
    </td>
  </tr>
  
  <tr>
    <td>
      Expose ke template
    </td>
    
    <td>
      <strong>
        Harus <code>
          return
        </code>
        
         objek
      </strong>
    </td>
    
    <td>
      Otomatis: semua binding top-level
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan dipakai
    </td>
    
    <td>
      Tanpa build step; mengintegrasikan kode Composition ke komponen Options API
    </td>
    
    <td>
      <strong>
        Direkomendasikan
      </strong>
      
       docs untuk SFC
    </td>
  </tr>
  
  <tr>
    <td>
      Render function
    </td>
    
    <td>
      Boleh di-return langsung
    </td>
    
    <td>
      Pakai terpisah (<code>
        render()
      </code>
      
       di opsi lain / compiler)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        this
      </code>
    </td>
    
    <td>
      <code>
        undefined
      </code>
    </td>
    
    <td>
      Tidak ada <code>
        this
      </code>
      
       sama sekali
    </td>
  </tr>
</tbody>
</table>

### Bentuk 1: Opsi `setup()` — wajib return objek

```vue
<script>
import { ref } from 'vue'

export default {
  setup() {
    const count = ref(0)
    return { count }        // expose ke template DAN ke option lain
  },
  mounted() {
    console.log(this.count) // 0 — ref di-unwrap saat diakses via this
  }
}
</script>

<template><button @click="count++">{{ count }}</button></template>
```

Ref yang di-return `setup()` di-unwrap secara **shallow** saat diakses di template, sehingga tidak perlu `.value`; unwrap yang sama terjadi saat diakses lewat `this`.

### Bentuk 2: `<script setup>` — compiler sugar

```vue
<script setup>
import { ref } from 'vue'
const count = ref(0)
// tanpa return: compiler mengekspos SEMUA binding top-level ke template
</script>

<template><button @click="count++">{{ count }}</button></template>
```

Secara internal template dikompilasi sebagai fungsi yang **inline di scope yang sama** dengan kode `<script setup>` — tanpa instance proxy di antaranya. Konsekuensinya: akses variabel lebih cepat, dan nama variabel bisa dimiminimalkan aman oleh minifier (bundle lebih kecil & overhead lebih rendah dari Options API setara).

### Timing Eksekusi

`setup()` dipanggil **sebelum hook Options API mana pun, termasuk beforeCreate()** (ditegaskan di referensi `options-lifecycle`). Urutan lengkap fase inisialisasi:

```text
setup()  →  beforeCreate()  →  created()  →  beforeMount()  →  mounted()
```

- Semua state terkait (props, data, computed, methods, watchers Options API) belum tersedia saat `setup()` berjalan — `setup()` justru **membangun** state itu sendiri lewat fungsi Composition.
- Props sudah direstorasi dan reactive saat `setup(props)` dipanggil.
- `mounted()` (Options API) tetap bisa membaca nilai yang di-expose `setup()` karena ia jalan setelahnya.

### `this` adalah `undefined`

```js
export default {
  setup() {
    console.log(this)        // undefined — instance belum ada
    // Akses Composition-API values dari Options API boleh, bukan sebaliknya:
    // mounted() { console.log(this.count) }  → OK
    // setup() { console.log(this.count) }    → ERROR (this undefined)
  }
}
```

Instance publik dibuat **setelah** `setup()` selesai, sehingga `this` (proxy instance: `$el`, `$emit`, opsi lain) belum tersedia. Semua kebutuhan instance diakses lewat argumen (`props`, `context`) atau API Composition (`inject`, `getCurrentInstance` — jarang & tidak direkomendasikan untuk pemakaian normal).

### Argumen 1: `props` (reactive)

```js
export default {
  props: { title: String },
  setup(props) {
    console.log(props.title)        // reactive, ikut berubah saat parent update
    const { title } = props         // SALAH: destructure → hilang reaktivitas
    const t = toRef(props, 'title') // BENAR: ref yang sync dengan props.title
    const { title: t2 } = toRefs(props) // BENAR: seluruh props → objek ref
  }
}
```

Aturan: **selalu akses props.xxx**; bila wajib destructure atau meneruskan prop ke fungsi eksternal sambil mempertahankan reaktivitas, pakai `toRef()` / `toRefs()` (lihat [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).

### Argumen 2: Setup Context

```js
export default {
  setup(props, { attrs, slots, emit, expose }) {
    // attrs  → setara $attrs (objek non-reactive)
    // slots  → setara $slots (objek non-reactive)
    // emit   → setara $emit
    // expose → membatasi property publik saat diakses parent via template ref
  }
}
```

Context **boleh di-destructure** karena bukan reactive proxy. Tapi `attrs` dan `slots` adalah objek *stateful* yang selalu diganti saat komponen update — tetap referensikan sebagai `attrs.x` / `slots.x`, jangan simpan hasil destructure lama. Properti di dalamnya juga **tidak** reactive; bila butuh efek samping saat `attrs`/`slots` berubah, lakukan di hook `onBeforeUpdate`.

`expose()` mengunci instance dari parent:

```js
export default {
  setup(props, { expose }) {
    expose()                              // tertutup total
    const publicCount = ref(0)
    const privateCount = ref(0)
    expose({ count: publicCount })        // hanya ini yang terlihat parent
  }
}
```

### Return Value: Objek atau Render Function

`setup()` harus return objek **secara sinkron**. Alternatif kedua: return **render function** — kalau itu dilakukan, kamu tidak bisa mengembalikan apa pun lagi; untuk mengekspos method ke parent via template ref, gunakan `expose()`:

```js
import { h, ref } from 'vue'
export default {
  setup(props, { expose }) {
    const count = ref(0)
    const increment = () => ++count.value
    expose({ increment })          // tetap bisa dipanggil parent
    return () => h('div', count.value)
  }
}
```

### `async setup()` + Caveat Async Component

```js
export default {
  async setup() {
    const res = await fetch('/api/session')   // boleh hanya di sini
    const user = ref(await res.json())
    return { user }
  }
}
```

`async setup()` **hanya sah jika komponen adalah keturunan dari komponen <Suspense>**; tanpa Suspense, Vue tidak tahu kapan hasil promise siap dipakai render. Caveat terkait (dari referensi lifecycle):

- Saat `setup()` async melempar error, Vue **tetap mencoba me-render template** komponen — template bisa mengakses properti yang tidak ada karena konteks gagal, sehingga memunculkan error turunan. `errorCaptured` harus siap menangani error `setup()` (datang pertama) **dan** error render.
- Komponen async/suspense yang diganti parent di kedalaman `<Suspense>` bisa memicu hydration mismatch di SSR — pisahkan logika yang bisa gagal ke `setup()` parent dan `try/catch` di sana.
- Praktik aman: bungkus `<Suspense>` eksplisit; alternatif tanpa Suspense — fetch di `onMounted()` (client-only) atau state diisi perlahan (lihat [async-components](/concepts/learning/async-components) untuk lazy/async component).

## B. Kenapa Composition API: Pemisahan Logika, Bukan Pemisahan Opsi

### Batasan Pemisahan per Opsi

Options API mengatur kode ke dalam "wadah" per opsi (`data`, `methods`, `computed`, `watch`). Bagus untuk komponen sederhana, tapi berhenti bekerja saat satu komponen menangani banyak **logical concern**. Contoh dokumen resmi: komponen folder explorer Vue CLI menangani 6 concern (state folder, navigasi, folder baru, favorit, hidden files, working directory). Ditulis dengan Options API, kode untuk **satu** concern terpaksa terpecah di `data` + beberapa `methods` + `computed` + `watch` yang lokasinya berjauhan — memahami satu concern berarti scroll naik-turun ratusan baris, dan mengekstraknya jadi utilitas berarti menyusun ulang banyak potongan.

Setelah di-refactor ke Composition API, kode tiap concern **terkolokasi** dalam satu blok berurutan, dan blok itu bisa dipindah ke file eksternal dengan usaha minimal. FAQ menyebut *reduced friction for refactoring* sebagai kunci maintainability jangka panjang di codebase besar.

### Trade-off "Guard Rails"

Options API memberi rel/panduan ("berpikir lebih sedikit"), tapi mengunci pola organisasi tanpa jalan keluar. Composition API melepas rel itu: kamu bebas — dan **wajib** — menerapkan praktik organisasi JavaScript biasa (fungsi kecil, satu concern per fungsi, modul terpisah). FAQ menegaskan: jika kamu bisa menulis JavaScript terorganisir, kamu bisa menulis Composition API terorganisir.

### Pola Penulisan per Blok Fitur (state → computed → watch → methods → lifecycle)

Docs Composition API menyarankan (dan komunitas umumnya mengikuti) urutan blok yang sama di dalam `<script setup>` — bukan per API, tapi per **fitur**, dengan urutan tetap di dalam tiap blok:

```vue
<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

// ── 1. STATE (refs) — sumber kebenaran; semua turunan bergantung di sini
const keyword = ref('')
const results = ref([])
const loading = ref(false)

// ── 2. COMPUTED — derived state dari state di atas (dan props bila ada)
const hasQuery = computed(() => keyword.value.trim().length > 0)
const summary = computed(() => `${results.value.length} hasil untuk "${keyword.value}"`)

// ── 3. WATCH — side effect reaktif atas perubahan state/computed
watch(keyword, async (q, _old, onCleanup) => {
  if (!q.trim()) { results.value = []; return }
  const controller = new AbortController()
  onCleanup(() => controller.abort())          // selalu bersihkan efek async
  loading.value = true
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
      signal: controller.signal })
    results.value = await res.json()
  } finally { loading.value = false }
})

// ── 4. METHODS / fungsi aksi — mutasi state secara eksplisit
function clear() { keyword.value = ''; results.value = [] }

// ── 5. LIFECYCLE — init/cleanup berbasis DOM atau resource non-reactive
let observer
onMounted(() => {
  observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) loadMore() })
  // ...pasang observer
})
onBeforeUnmount(() => observer?.disconnect())
</script>
```

Urutan ini mencerminkan **dependensi data**: state dulu (paling bawah), lalu turunan, lalu efek, lalu aksi, lalu hook DOM. Konsekuensi praktis:

- Saat menambah fitur baru, kamu **menambah blok** — bukan melompat antar opsi seperti di Options API.
- Composable yang diekstrak hanyalah salah satu blok (atau gabungan blok) yang dipindah ke file `composables/` — tanpa menyusun ulang kode lain.
- Varian umum: composable dipanggil di atas ("import logika"), lalu blok di atas tinggal membungkus hasilnya.

### Reusable Logic → Composables

Composable = fungsi yang memakai Composition API untuk membungkus **stateful logic** (state yang berubah seiring waktu), bukan sekadar formatter murni. Dua composable nyata:

#### 1. `useCounter` — state + aksi + step

```js
// composables/useCounter.js
import { ref, computed } from 'vue'

export function useCounter(initial = 0, step = 1) {
  const count = ref(initial)
  const double = computed(() => count.value * 2)
  const isZero = computed(() => count.value === 0)

  function increment() { count.value += step }
  function decrement() { count.value -= step }
  function reset() { count.value = initial }

  return { count, double, isZero, increment, decrement, reset }
}
```

```vue
<script setup>
import { useCounter } from './composables/useCounter'
const { count, double, increment } = useCounter(10, 5)
</script>

<template>
  <p>{{ count }} (x2 = {{ double }})</p>
  <button @click="increment">+5</button>
</template>
```

Tiap pemanggil `useCounter()` membuat **salinan state sendiri** — tidak saling mengganggu. State yang harus dishare antar komponen = topik [provide-inject](/concepts/learning/provide-inject) / state management, bukan composable biasa.

#### 2. `useDebouncedRef` — ref dengan penundaan tulis

```js
// composables/useDebouncedRef.js
import { ref, watch } from 'vue'

export function useDebouncedRef(value, delay = 300) {
  const source = ref(value)
  const debounced = ref(value)
  let timer

  watch(source, (v) => {
    clearTimeout(timer)
    timer = setTimeout(() => { debounced.value = v }, delay)
  })

  // sinkronkan perubahan dari luar (mis. v-model mengubah debounced)
  watch(debounced, (v) => { if (v !== source.value) source.value = v })

  return { source, debounced }
}
```

```vue
<script setup>
import { useDebouncedRef } from './composables/useDebouncedRef'
const { debounced } = useDebouncedRef('', 400)   // auto-cleanup ikut owner
</script>

<template>
  <input v-model="debounced" />
</template>
```

Watcher yang dibuat **sinkron** di dalam composable terikat instance pemilik dan **auto-stop saat unmount** (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks) untuk aturan ini).

### Konvensi Composables (dokumen resmi)

<table>
<thead>
  <tr>
    <th>
      Konvensi
    </th>
    
    <th>
      Aturan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Naming
    </td>
    
    <td>
      camelCase diawali <code>
        use
      </code>
      
       (<code>
        useMouse
      </code>
      
      , <code>
        useFetch
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Input
    </td>
    
    <td>
      Terima ref/getter; normalisasi dengan <code>
        toValue()
      </code>
      
       agar bisa juga menerima nilai statis
    </td>
  </tr>
  
  <tr>
    <td>
      Return
    </td>
    
    <td>
      <strong>
        Objek polos berisi refs
      </strong>
      
       — agar destructure tetap reaktif; bungkus <code>
        reactive(useX())
      </code>
      
       bila mau properti object
    </td>
  </tr>
  
  <tr>
    <td>
      Side effect
    </td>
    
    <td>
      Boleh, tapi: efek DOM hanya di <code>
        onMounted()
      </code>
      
       (SSR aman) dan <strong>
        bersihkan di <code>
          onUnmounted()
        </code>
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Pemanggilan
    </td>
    
    <td>
      Hanya di <code>
        <script setup>
      </code>
      
       / <code>
        setup()
      </code>
      
      , dan <strong>
        sinkron
      </strong>
      
       — kecuali <code>
        <script setup>
      </code>
      
       (compiler memulihkan konteks aktif setelah <code>
        await
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Nesting
    </td>
    
    <td>
      Composable boleh memanggil composable lain → susun logika kompleks dari unit kecil
    </td>
  </tr>
</tbody>
</table>

Composable juga bisa dipakai dari Options API — cukup panggil di `setup()` dan return hasilnya, lalu `this.x` tersedia di opsi lain.

## C. Refs & Scoping: Aturan Eksposur dan Reaktivitas

### Eksposur Binding Top-level

- Di `<script setup>`: **semua** binding top-level (import, variabel, fungsi, komponen yang di-import) otomatis tersedia di template — tanpa `return`.
- Di `setup()`: hanya yang kamu `return` dalam objek yang tersedia di template dan di `this`.
- Yang **bukan** top-level (variabel di dalam blok `if`, variabel di dalam fungsi, hasil destructure bertingkat yang tidak di-assign ke top-level) tidak terlihat template:

```vue
<script setup>
import { ref } from 'vue'
const count = ref(0)
if (count.value > 0) { var hidden = 1 }  // bukan binding top-level yang diekspos
const { a, b } = { a: 1, b: 2 }           // top-level → template bisa akses {{ a }}
</script>
```

### Reaktivitas Bertahan Saat Dikembalikan dari Fungsi

Aturan inti: **kembalikan ref-nya, bukan .value-nya; pass ref-nya, bukan valuenya.**

```js
// BENAR — ref dilewatkan, koneksi reaktivitas utuh
function useShared(refInput) {
  watch(refInput, (v) => console.log('berubah:', v))
}
const count = ref(0)
useShared(count)         // terpantau
useShared(count.value)   // SALAH: angka statis, tak terpantau

// SALAH — composable mengembalikan objek reactive lalu di-destructure
function useBad() { return reactive({ n: 0 }) }
const { n } = useBad(); n++      // primitive lepas dari proxy → hilang reaktivitas

// BENAR — kembalikan objek berisi refs
function useGood() { return { n: ref(0) } }
const { n } = useGood(); n.value++  // aman

// Alternatif: bungkus hasil di komponen
const mouse = reactive(useMouse()) // properti object ter-unwrap, tetap terhubung
```

Props yang diteruskan ke fungsi memakai pola sama: `toRef(() => props.foo)` (getter syntax 3.3+) atau `toRef(props, 'foo')` — jangan `props.foo` (angka statis saat dipanggil).

### Cleanup Scope: effectScope + onScopeDispose

Efek yang dibuat sinkron di `setup()`/`<script setup>` (watcher, computed, lifecycle) terikat instance dan berhenti otomatis saat unmount. Tapi ada dua celah:

1. Efek yang dibuat **setelah await/di callback async** tidak terikat instance → bocor memori.
2. Composable dipakai **di luar komponen** (utilitas murni, plugin, test) — Vue tak punya instance pemilik, jadi tak ada auto-stop sama sekali.

Solusinya `effectScope()`: grup efek yang bisa di-stop massal, plus `onScopeDispose()` sebagai pengganti `onUnmounted` di dalam scope:

```js
// composables/useInterval.js — aman dipakai di komponen MAUPUN di luar komponen
import { ref, onScopeDispose, effectScope } from 'vue'

export function useInterval(callback, delay = 1000) {
  const tick = ref(0)
  const timer = setInterval(() => { tick.value++; callback() }, delay)
  onScopeDispose(() => clearInterval(timer))   // jalan saat scope owner berhenti
  return { tick }
}

// pemakaian di luar komponen (mis. di plugin atau test):
const scope = effectScope()
scope.run(() => {
  const { tick } = useInterval(() => console.log('tick', tick.value), 500)
  // seluruh computed/watcher/lifecycle yang dibuat di sini tergabung
})
// ... nanti, saat selesai:
scope.stop()          // memanggil SEMUA onScopeDispose di dalamnya — timer dibersihkan
```

Aturan:

- `onScopeDispose(fn)` hanya aktif **di dalam** `scope.run()` atau di dalam `setup()` komponen — dipanggil di luar scope mana pun hanya memicu warning dev.
- `scope.stop()` bersifat **idempotent** — memanggil dua kali aman; semua watcher/computed/effect di dalamnya berhenti dan cleanup dipanggil.
- Di dalam `setup()` komponen, scope aktif adalah instance itu sendiri → komposernya tak perlu membuat scope baru kecuali ingin bisa di-stop terpisah dari unmount komponen (mis. logika yang hidup lebih pendek dari komponen).
- Composable nested (useX memanggil useY) otomatis mewarisi scope pemanggilnya — satu `scope.stop()` di akhir membersihkan seluruh rantai.

Detail API reaktivitas terkait (`effectScope`, `onScopeDispose`, `watch` handle): [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals). Aturan sinkron & auto-stop di komponen: [lifecycle-hooks](/concepts/learning/lifecycle-hooks).

## D. Catatan TypeScript

### `defineProps<T>` — type-based vs runtime declaration

```vue
<script setup lang="ts">
// Type-based (type argument)
interface Props { foo: string; bar?: number }
const props = defineProps<Props>()
// Runtime declaration (argumen = opsi runtime)
const props2 = defineProps({ foo: { type: String, required: true }, bar: Number })
// Keduanya tidak boleh dipakai bersamaan
</script>
```

- Type-based menghasilkan opsi runtime yang **ekuivalen** dengan runtime declaration (compiler menginferensi `type`/`required`).
- Default nilai: **Reactive Props Destructure** — `const { msg = 'hello', labels = ['one'] } = defineProps<Props>()` — atau macro `withDefaults(defineProps<Props>(), { msg: 'hello', labels: () => ['one'] })`. Default tipe mutable (array/object) wajib fungsi di `withDefaults` agar tiap instance punya salinan sendiri.
- Sejak 3.3, tipe parameter boleh mereferensikan interface hasil import dan sejumlah tipe kompleks; **conditional types untuk seluruh objek props tidak didukung** (konversi masih AST-based).
- Tipe props kompleks: type-based cukup tulis `interface Book`; runtime perlu `Object as PropType<Book>`.
- Tanpa `<script setup>`: wajib `defineComponent()` agar inferensi props pada `setup(props)` bekerja.

### `defineEmits<T>` — dua sintaks type

```vue
<script setup lang="ts">
// Call signatures
const emit = defineEmits<{
  (e: 'change', id: number): void
  (e: 'update', value: string): void
}>()
// 3.3+: tuple syntax (lebih ringkas)
const emit2 = defineEmits<{
  change: [id: number]
  update: [value: string]
}>()
emit('change', 1)   // type-checked + autocomplete
</script>
```

Validasi runtime tetap bisa via object syntax: validator mengembalikan boolean. Tanpa `<script setup>`, `defineComponent({ emits: [...] })` menginferensi `emit` di setup context (lihat [component-events](/concepts/learning/component-events)).

### Generic Components

```vue
<script setup lang="ts" generic="ContentType extends string | number">
import { ref } from 'vue'
const content = ref<ContentType | null>(null)
const open = (v: ContentType) => (content.value = v)
defineExpose({ open })
</script>
```

Atribut `generic` mengaktifkan tipe generik ala fungsi TS pada komponen; komponen generic direferensikan lewat `ComponentExposed` dari `vue-component-type-helpers` (bukan `InstanceType` biasa).

### `Ref<T>` Unwrapping & Template Refs

```ts
const year = ref(2020)                 // Ref<number> — year.value = '2020' → TS error
const union = ref<string | number>('2020')
const n = ref<number>()                // Ref<number | undefined>
const el = ref<HTMLInputElement | null>(null)   // template ref: wajib null awal
// Vue 3.5+: useTemplateRef<HTMLInputElement>('el') — auto-inferensi dari atribut ref
```

Di **template**, ref top-level ter-unwrap sehingga `{{ year }}` bernilai number; di script tetap `.value`. Di dalam objek, unwrap hanya untuk properti top-level render context — detail lengkap di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals). Provide/inject bertipe memakai `InjectionKey<T>` (Simbol generic) agar provider & consumer sinkron tipenya. Definisi props/emits/komponen terkait: [props](/concepts/learning/props), [component-events](/concepts/learning/component-events).

`defineOptions` (3.3+) menarik opsi non-deklaratif ke `<script setup>`:

```vue
<script setup lang="ts">
defineOptions({ name: 'MyButton', inheritAttrs: false })
</script>
```

## E. Lifecycle & Provide/Inject di `setup()`

```vue
<script setup>
import { onMounted, onBeforeUnmount, provide, inject, ref } from 'vue'
import { themeKey } from './keys'

const theme = inject(themeKey, ref('light'))   // fallback bila tak ada provider
provide('user', ref(null))                     // ref → tetap reactive bagi penerima

let resizeHandler
onMounted(() => {
  resizeHandler = () => console.log(window.innerWidth)
  window.addEventListener('resize', resizeHandler)
})
onBeforeUnmount(() => window.removeEventListener('resize', resizeHandler))
</script>
```

- Hook Composition **harus dipanggil sinkron di setup()** agar terikat instance (setelah `await` hanya aman di `<script setup>`).
- Semua hook Options API tersedia sebagai fungsi `onXxx` (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks) untuk tabel lengkap + perilaku SSR — `beforeMount`/`mounted`/`beforeUpdate`/`updated`/`beforeUnmount`/`unmounted` **tidak dipanggil di server**).
- `provide`/`inject` di `setup()` otomatis reactive selama valuenya ref/reactive object — berbeda dengan opsi `provide: { msg: this.msg }` yang mem-bekukan nilai (detail di [provide-inject](/concepts/learning/provide-inject)).

## F. Mixing API dalam Satu Aplikasi

<table>
<thead>
  <tr>
    <th>
      Aturan
    </th>
    
    <th>
      Detail
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Urutan
    </td>
    
    <td>
      <code>
        setup()
      </code>
      
       selalu dulu, bahkan sebelum <code>
        beforeCreate()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses silang
    </td>
    
    <td>
      Options API <strong>
        boleh
      </strong>
      
       baca nilai hasil <code>
        setup()
      </code>
      
       via <code>
        this
      </code>
      
      ; <code>
        setup()
      </code>
      
       <strong>
        tidak
      </strong>
      
       bisa baca <code>
        this
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Opsi yang masih berlaku saat pakai Composition
    </td>
    
    <td>
      <code>
        props
      </code>
      
      , <code>
        emits
      </code>
      
      , <code>
        name
      </code>
      
      , <code>
        inheritAttrs
      </code>
      
       (3.3+ via <code>
        defineOptions
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan disarankan
    </td>
    
    <td>
      <strong>
        Hanya
      </strong>
      
       untuk codebase Options API lama yang perlu mengadopsi fitur/library Composition-based baru (kata FAQ)
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan Options API tetap fine
    </td>
    
    <td>
      Komponen kecil/sedikit concern, tim baru butuh onboarding cepat, migrasi bertahap — Options API <strong>
        tidak akan di-deprecate
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Bundle
    </td>
    
    <td>
      Ingin buang kode Options API sepenuhnya? Matikan lewat compile-time flag <code>
        __VUE_OPTIONS_API__
      </code>
      
       (berdampak juga ke komponen di dependency-mu)
    </td>
  </tr>
</tbody>
</table>

Satu komponen boleh memakai keduanya sekaligus (opsi biasa + `setup()`), tapi disiplin satu concern satu gaya per komponen lebih mudah dipelihara. Perbandingan penuh: [options-api-vs-composition](/concepts/learning/options-api-vs-composition).

## G. Catatan Nuxt 4

### Auto-imports

Nuxt meng-auto-import Vue API (`ref`, `computed`, `watch`, lifecycle), components (`app/components/`), composables (`app/composables/`) dan utilities (`app/utils/`) — tanpa `import`:

```vue
<script setup lang="ts">
const count = ref(1)          // ref auto-imported
const double = computed(() => count.value * 2)
const { data } = await useFetch('/api/hello')
</script>
```

- Import eksplisit **tetap valid** dan didukung: `import { ref, computed } from 'vue'`, atau dari alias `import { ref } from '#imports'`.
- Matikan total dengan `imports.autoImport: false`; matikan scan folder sendiri dengan `imports.scan: false` (fungsi framework tetap auto).
- Auto-import **memelihara tipings & IDE completion** dan hanya menyertakan apa yang dipakai di production code.
- Peringatan resmi: **ref/computed auto-import tidak di-unwrap bila bukan top-level di template** (kasus objek berisi ref) — tetap berlaku aturan unwrap Vue biasa.

### Directory `app/composables/` — Aturan Scan Nuxt

Nuxt meng-scan folder `app/composables/` (dan `app/utils/`) untuk mendaftarkan composable milikmu sendiri:

```ts
// app/composables/useFoo.ts — Method 1: named export (paling umum)
export const useFoo = () => {
  return useState('foo', () => 'bar')
}

// app/composables/use-foo.ts — Method 2: default export
// otomatis tersedia sebagai useFoo() (camelCase dari nama file)
export default function () {
  return useState('foo', () => 'bar')
}
```

```vue
<script setup lang="ts">
const foo = useFoo()        // auto-imported — tanpa import manual
</script>
```

Aturan scan yang wajib diingat:

<table>
<thead>
  <tr>
    <th>
      Aturan
    </th>
    
    <th>
      Detail
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Hanya top-level
    </td>
    
    <td>
      Hanya file <strong>
        langsung
      </strong>
      
       di <code>
        composables/
      </code>
      
       yang di-scan; subfolder TIDAK (mis. <code>
        composables/nested/utils.ts
      </code>
      
       terlewat)
    </td>
  </tr>
  
  <tr>
    <td>
      Nested modules
    </td>
    
    <td>
      Re-export dari <code>
        composables/index.ts
      </code>
      
       (disarankan) atau tambah <code>
        imports.dirs: ['~/composables/**']
      </code>
      
       di <code>
        nuxt.config
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Tipe
    </td>
    
    <td>
      Nuxt meng-generate <code>
        .nuxt/imports.d.ts
      </code>
      
      ; jalankan <code>
        nuxt dev
      </code>
      
      /<code>
        build
      </code>
      
      /<code>
        prepare
      </code>
      
       dulu — tanpa itu TS error <code>
        Cannot find name 'useBar'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nested composable
    </td>
    
    <td>
      Composable A boleh memanggil composable B (auto-import) dan mengakses injeksi plugin via <code>
        useNuxtApp()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Reactivity
    </td>
    
    <td>
      Directory ini <strong>
        tidak
      </strong>
      
       menambah mekanisme reaktivitas apa pun — semuanya tetap <code>
        ref
      </code>
      
      /<code>
        reactive
      </code>
      
       Composition API biasa
    </td>
  </tr>
</tbody>
</table>

### Composition API adalah Default di Nuxt

Semua halaman & komponen Nuxt 4 modern ditulis `<script setup>`. Nuxt juga menyediakan `useState()` sebagai pengganti `ref()` untuk state **shared & SSR-friendly** (nilai dipertahankan saat hydrate, wajib JSON-serializable):

```ts
export const useColor = () => useState<string>('color', () => 'pink')  // composable state
```

Jangan `export const state = ref({})` di module scope — state bocor antar request di server. Init async: `await callOnce(...)` di `app.vue`. Untuk store besar: Pinia (`npx nuxt module add pinia`). Detail & pitfall: [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) dan dokumen state-management di Sumber.

### Konteks Wajib (kesalahan "Nuxt instance is unavailable")

Banyak composable Nuxt/Vue bergantung pada instance aktif yang disimpan di global variable lalu di-unset di tick yang sama (di server: mencegah *cross-request state pollution*). Karena itu composable kontekstual hanya boleh dipanggil di dalam plugin, route middleware, atau setup komponen — **dan sinkron**, kecuali di `<script setup>`, setup komponen `defineNuxtComponent`, `defineNuxtPlugin`, `defineNuxtRouteMiddleware` (Nuxt melakukan transform agar konteks bertahan setelah `await`). Di komponen non-SFC yang butuh konteks Nuxt, bungkus dengan `defineNuxtComponent`, bukan `defineComponent`.

### TypeScript di Nuxt

- `nuxt dev`/`nuxt build` **tidak** mengecek type secara default (performa); aktifkan `typescript.typeCheck: true` di `nuxt.config` atau jalankan `npx nuxt typecheck` (butuh devDependency `vue-tsc` + `typescript`).
- Type di-generate di folder `.nuxt/` (jalankan `nuxt prepare` manual); `tsconfig` di situ memuat referensi auto-import dan alias — **jangan edit tsconfig.json langsung**, perluas lewat `nuxt.config.ts`.
- Project references: `tsconfig.app.json`, `tsconfig.server.json`, `tsconfig.shared.json`, `tsconfig.node.json` → build lebih cepat, IDE lebih responsif. Augmentasi type harus ditaruh di konteks yang tepat (`app/`, `server/`, `shared/`).
- Strict checks aktif saat `typeCheck` diaktifkan (bisa ditiadakan sementara `typescript.strict: false` saat migrasi).

## H. Pitfall / Kesalahan Umum

### 1. `this` di dalam `setup()`

```js
export default {
  setup() {
    console.log(this.$emit)   // SALAH: this === undefined → TypeError
  }
}
```

Fix: pakai argumen context — `setup(props, { emit })`; `this` baru ada di hook Options API setelah `setup()` selesai.

### 2. Destructure props langsung → reaktivitas hilang

```js
setup(props) {
  const { title } = props          // SALAH: snapshot statis
  watch(title, () => {})           // tak pernah fire saat parent update
}
```

Fix: `const title = toRef(props, 'title')` atau akses `props.title` langsung di dalam getter/kallback.

### 3. `async setup()` tanpa `<Suspense>`

```js
export default {
  async setup() {                  // SALAH tanpa Suspense di atasnya
    return { user: await fetchUser() }
  }
}
```

Fix: bungkus dengan `<Suspense><Comp /></Suspense>`, atau fetch di `onMounted()` / `watchEffect` dan isi ref perlahan.

### 4. Membuat lifecycle/watcher setelah `await` di `setup()`

```js
setup() {
  const data = ref(null)
  fetchData().then(() => {
    onMounted(() => {})            // SALAH: tak terdaftar / tak terikat instance
  })
  return { data }
}
```

Fix: daftarkan hook **sinkron**; jalankan kerja async setelahnya: `onMounted(async () => { data.value = await fetchData() })`.

### 5. Mengembalikan objek reactive dari composable lalu di-destructure

```js
function useList() { return reactive({ items: [] }) }
const { items } = useList(); items.push('a')   // SALAH: items primitive lepas proxy
```

Fix: return `{ items: ref([]) }` — objek polos berisi refs adalah konvensi resmi.

### 6. Mengira semua binding terlihat template

```vue
<script setup>
const config = {}
if (true) { var locale = 'id' }     // locale bukan binding top-level
</script>
<template>{{ locale }}</template>    // undefined / compile error di dev
```

Fix: deklarasikan di top-level script: `const locale = ref('id')`.

### 7. Mengandung `this`/instance Options API yang tak tersedia

```js
export default {
  setup() { const n = ref(0); return { n } },
  methods: { log() { console.log(this.n) } }   // OK (setelah setup)
}
export default {
  setup(props) { console.log(this.$refs) }     // SALAH — tak ada instance
}
```

Fix: kebutuhan `$refs` → `useTemplateRef`/`ref()` di `<script setup>`; kebutuhan `$emit` → argumen context.

### 8. Side effect berbasis `attrs`/`slots` di badan `setup()`

```js
setup(props, { attrs }) {
  console.log(attrs.class)                 // dibaca sekali, nilai awal
  watch(() => attrs.class, () => {})       // BENAR bila butuh reaksi perubahan
}
```

`attrs`/`slots` tidak reactive; baca ulang via getter, atau reaksi di `onBeforeUpdate`.

### 9. Composable kontekstual dipanggil di tempat salah (Nuxt)

```ts
const config = useRuntimeConfig()          // SALAH: module scope → "Nuxt instance is unavailable"
export const useMyComposable = () => {
  const config = useRuntimeConfig()        // BENAR: dipanggil dari konteks yang benar
  return config
}
```

Fix: pindahkan panggilan ke dalam composable yang hanya dipanggil dari setup/plugin/middleware.

### 10. Lupa `.value` di script / memakai `.value` di template

```vue
<script setup>
import { ref } from 'vue'
const count = ref(0)
count++ // SALAH: ref dioperasikan sebagai angka → NaN / "[object Object]"
</script>
<template>
  {{ count.value }} <!-- SALAH: count sudah di-unwrap → number.value === undefined → kosong -->
</template>
```

Fix: `.value` hanya di JavaScript; template akses polos: `count++` dan `{{ count }}` (aturan lengkap di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).

### 11. Arrow function di Options API → `this` hilang

Saat mencampur gaya, kebiasaan arrow function dari `<script setup>` masuk ke opsi dan memutus binding `this`:

```js
export default {
  setup() { const count = ref(0); return { count } },
  methods: {
    increment: () => { this.count++ }    // SALAH: this bukan instance → ReferenceError/salah sasaran
  },
  watch: {
    keyword: (v) => this.search(v)       // SALAH: this salah
  }
}
```

Fix: di `methods`/`computed`/`watch` Options API pakai **fungsi biasa**; khusus `data`/`computed` pola resmi menerima `vm` sebagai argumen pertama: `computed: { double: (vm) => vm.count * 2 }`. Rincian: [options-api-vs-composition](/concepts/learning/options-api-vs-composition) bagian J.

### 12. State di module scope tanpa `useState` → bocor & hydration mismatch (Nuxt)

```ts
// composables/useAuth.ts
export const user = ref(null)                        // SALAH: dibuat SEKALI di server,
//                                              // dipakai bersama semua request → bocor data antar user
export const useAuth = () => useState('user', () => null)   // BENAR: per-request, serializable
```

Varian lain yang memicu hydration mismatch: membaca `localStorage`/`window` saat setup (server ≠ client), `Math.random()`/`new Date()` di template. Fix: `useState(key, factory)` + `useCookie` untuk persistensi; pindahkan akses browser ke `onMounted` atau bungkus `<ClientOnly>`. Dampak mismatch: TTI naik, content flash, event listener tak terpasang. Rincian: [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) bagian SSR Nuxt.

### 13. Subscription tanpa cleanup → bocor memori & stale update

```js
// SALAH: listener/interval/timer/tidak pernah dilepas
onMounted(() => {
  window.addEventListener('resize', onResize)
  setInterval(() => poll(), 5000)
  const unsub = store.subscribe(() => {})
})

// BENAR: pasang + lepas berpasangan
let onResize, timer
onMounted(() => {
  window.addEventListener('resize', onResize = () => { /* ... */ })
  timer = setInterval(() => poll(), 5000)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  clearInterval(timer)
})

// LEBIH BENAR (composable): bersihkan lewat onScopeDispose agar ikut scope
onScopeDispose(() => clearInterval(timer))
```

Aturan docs: efek async/watcher harus punya jalur cleanup (`onCleanup`/`onWatcherCleanup` untuk request, `clearTimeout`/`clearInterval`/`removeEventListener` untuk resource); lihat pola AbortController di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

### 14. `effectScope` tidak di-stop

```js
// SALAH: scope dibuat tapi tak pernah stop — semua computed/watcher di dalamnya hidup selamanya
const scope = effectScope()
scope.run(() => { watchEffect(() => { /* ... */ }) })

// BENAR: stop saat selesai (plugin/test: eksplisit; komponen: ikut unmount)
onScopeDispose(() => scope.stop())   // atau simpan handle & stop() dari luar
```

Composable yang membuat scope sendiri wajib mengekspos jalur berhentinya (return `stop` atau daftarkan `onScopeDispose` ke owner) — satu-satunya cara pemanggil bisa melepas resource saat tak lagi butuh.

## I. Perbandingan: Options API vs Composition API

<table>
<thead>
  <tr>
    <th>
      Dimensi
    </th>
    
    <th>
      Options API
    </th>
    
    <th>
      Composition API
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Organisasi kode
    </td>
    
    <td>
      Per opsi (<code>
        data
      </code>
      
      /<code>
        methods
      </code>
      
      /<code>
        computed
      </code>
      
      ) — concern terpencar
    </td>
    
    <td>
      Per logical concern — terkolokasi
    </td>
  </tr>
  
  <tr>
    <td>
      Reuse logika
    </td>
    
    <td>
      Mixins (<code>
        extends
      </code>
      
      ) — sumber properti tak jelas, tabrakan namespace
    </td>
    
    <td>
      <strong>
        Composables
      </strong>
      
       — eksplisit, bisa rename, komposisi eksplisit
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      Inferensi rapuh (perlu <code>
        defineComponent
      </code>
      
      , type gymnastics; patah di mixins/inject)
    </td>
    
    <td>
      Plain variables/functions → inferensi penuh, kode TS ≈ JS
    </td>
  </tr>
  
  <tr>
    <td>
      Readability (komponen kecil)
    </td>
    
    <td>
      Sangat mudah: semua punya tempat
    </td>
    
    <td>
      Perlu disiplin; "terlalu bebas" bagi pemula
    </td>
  </tr>
  
  <tr>
    <td>
      Learning curve
    </td>
    
    <td>
      Rendah untuk pemula (rel panduan)
    </td>
    
    <td>
      Lebih tinggi: harus paham reaktivitas & <code>
        .value
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Performa / bundle
    </td>
    
    <td>
      Proxy <code>
        this
      </code>
      
       tiap akses properti
    </td>
    
    <td>
      Template inline di scope script → lebih kecil, minify-friendly
    </td>
  </tr>
  
  <tr>
    <td>
      Boilerplate
    </td>
    
    <td>
      Rendah (tak perlu import/hook manual)
    </td>
    
    <td>
      Sedikit lebih tinggi (import <code>
        ref
      </code>
      
      , <code>
        onMounted
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Eksposur ke template
    </td>
    
    <td>
      Deklaratif lewat opsi
    </td>
    
    <td>
      Otomatis (<code>
        <script setup>
      </code>
      
      ) / <code>
        return
      </code>
      
       (<code>
        setup()
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Akses instance
    </td>
    
    <td>
      <code>
        this
      </code>
      
       penuh
    </td>
    
    <td>
      <code>
        this === undefined
      </code>
      
      ; lewat argumen/context
    </td>
  </tr>
  
  <tr>
    <td>
      Migrasi Vue 2
    </td>
    
    <td>
      Aman apa adanya
    </td>
    
    <td>
      Vue 2.7+ atau plugin <code>
        @vue/composition-api
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Status resmi
    </td>
    
    <td>
      Tidak di-deprecate; tetap direkomendasikan untuk skenario low–medium
    </td>
    
    <td>
      Pendekatan utama docs; unggul di proyek skala besar
    </td>
  </tr>
  
  <tr>
    <td>
      State shared
    </td>
    
    <td>
      Mixins / Vuex
    </td>
    
    <td>
      Composables / <code>
        useState
      </code>
      
       / Pinia
    </td>
  </tr>
</tbody>
</table>

## J. Quick Reference

<table>
<thead>
  <tr>
    <th>
      API / Fitur
    </th>
    
    <th>
      Signature singkat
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
        setup(props, ctx)
      </code>
    </td>
    
    <td>
      <code>
        setup?(props, context): object | Function
      </code>
    </td>
    
    <td>
      Sebelum semua hook Options API; <code>
        this
      </code>
      
       undefined; return sinkron
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <script setup>
      </code>
    </td>
    
    <td>
      sugar SFC
    </td>
    
    <td>
      Auto-expose binding top-level; wajib <code>
        <script>
      </code>
      
       kalau perlu opsi biasa
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ctx
      </code>
    </td>
    
    <td>
      <code>
        { attrs, slots, emit, expose }
      </code>
    </td>
    
    <td>
      Boleh destructure; <code>
        attrs
      </code>
      
      /<code>
        slots
      </code>
      
       tidak reactive
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        expose(obj?)
      </code>
    </td>
    
    <td>
      di setup context / <code>
        defineExpose
      </code>
    </td>
    
    <td>
      Batasi API publik untuk template ref
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineProps<T>()
      </code>
    </td>
    
    <td>
      type-based / runtime
    </td>
    
    <td>
      Tak boleh dua-duanya; default via <code>
        withDefaults
      </code>
      
       / destructure reaktif
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineEmits<T>()
      </code>
    </td>
    
    <td>
      call signature / tuple 3.3+
    </td>
    
    <td>
      Type-checked
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineOptions({...})
      </code>
    </td>
    
    <td>
      3.3+
    </td>
    
    <td>
      <code>
        name
      </code>
      
      , <code>
        inheritAttrs
      </code>
      
       dsb. di <code>
        <script setup>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        defineModel()
      </code>
    </td>
    
    <td>
      3.4+
    </td>
    
    <td>
      ref dua-arah dengan parent (lihat <a href="/concepts/learning/component-v-model">
        component-v-model
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        generic="T"
      </code>
    </td>
    
    <td>
      atribut <code>
        <script setup>
      </code>
    </td>
    
    <td>
      Komponen generik
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useTemplateRef<T>(key)
      </code>
    </td>
    
    <td>
      3.5+
    </td>
    
    <td>
      Template ref ter-inferensi; fallback <code>
        ref<T | null>(null)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        async setup()
      </code>
    </td>
    
    <td>
      hanya dalam <code>
        <Suspense>
      </code>
    </td>
    
    <td>
      Caveat error render; pertimbangkan <code>
        onMounted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Flag <code>
        __VUE_OPTIONS_API__
      </code>
    </td>
    
    <td>
      compile-time
    </td>
    
    <td>
      Buang kode Options API dari bundle
    </td>
  </tr>
  
  <tr>
    <td>
      Composable convention
    </td>
    
    <td>
      <code>
        useXxx()
      </code>
      
       → objek refs
    </td>
    
    <td>
      Dipanggil sinkron di setup; cleanup di unmount
    </td>
  </tr>
</tbody>
</table>

## K. Best Practices

1. **Pakai <script setup>** sebagai default di SFC — tanpa `return`, eksposur otomatis, bundle lebih kecil; `setup()` opsi hanya untuk skenario tanpa build / integrasi legacy.
2. **Satu concern, satu blok, satu composable** — kelompokkan state + computed + watcher + cleanup per fitur; ekstrak ke `composables/` saat mulai dipakai lintas komponen.
3. **Kembalikan & pass ref, bukan nilai** — `return { count }`, `useFeature(count)`; jangan kembalikan objek reactive dari composable.
4. **Deklarasikan props/emits dengan tipe** — `defineProps<T>()` + `defineEmits<T>()` (tuple 3.3+); default pakai destructure reaktif atau `withDefaults`.
5. **Daftarkan semua hook sinkron** di `setup()`; kerja async setelahnya; bersihkan listener/timer di `onBeforeUnmount`/`onScopeDispose`.
6. **async setup() hanya dengan <Suspense>** — kalau ragu, fetch di `onMounted()` dan isi state bertahap.
7. **Jangan campur gaya dalam satu concern** — Options API `methods` + Composition `watch` untuk fitur yang sama membingungkan; campur hanya pada batas jelas (mis. `props`/`emits` tetap opsi).
8. **Di Nuxt: state shared = useState/Pinia**, bukan `ref` module-scope; composable kontekstual hanya dari konteks yang benar.
9. **Aktifkan type-check** — `nuxt typecheck` / `typescript.typeCheck: true`; `strict` boleh ditiadakan sementara saat migrasi.
10. **Pakai composable komunitas bila ada** (VueUse) sebelum menulis sendiri; pelajari pola & cara cleanup-nya.

## Sumber

Di-fetch sebelum menulis halaman ini:

- [https://vuejs.org/api/composition-api-setup](https://vuejs.org/api/composition-api-setup) — dasar `setup()`: return objek, akses props, Setup Context (`attrs`/`slots`/`emit`/`expose`), `this === undefined`, `async setup()` + Suspense, render function + `expose()`
- [https://vuejs.org/guide/extras/composition-api-faq](https://vuejs.org/guide/extras/composition-api-faq) — definisi & lingkup Composition API, alasan (logic reuse, organizasi kode, type inference, bundle), trade-off vs Options API, kapan keduanya dipakai bersama, komparasi React Hooks
- [https://vuejs.org/guide/extras/ways-of-using-vue](https://vuejs.org/guide/extras/ways-of-using-vue) — cara pakai Vue: standalone script, web components, SPA, SSR/fullstack, JAMStack/SSG, di luar web
- [https://vuejs.org/guide/typescript/composition-api](https://vuejs.org/guide/typescript/composition-api) — `defineProps` type-based/runtime, `withDefaults`, reactive props destructure, `defineEmits` (call signature & tuple), typing `ref`/`computed`, generic components, template refs, `InjectionKey`, typing custom directives
- [https://vuejs.org/guide/reusability/composables](https://vuejs.org/guide/reusability/composables) — definisi composable, contoh `useMouse`/`useFetch`, input reactive + `toValue`, konvensi naming/return/side-effect/usage restrictions, composables di Options API, perbandingan vs mixins/renderless/React Hooks
- [https://vuejs.org/api/options-lifecycle](https://vuejs.org/api/options-lifecycle) — urutan hook: `setup()` sebelum `beforeCreate()`, daftar hook + catatan SSR, `errorCaptured` & caveat async `setup()`, `serverPrefetch`
- [https://vuejs.org/guide/essentials/application](https://vuejs.org/guide/essentials/application) — `createApp` sebagai titik awal aplikasi, root component, `mount()`, konfigurasi sebelum mount, multiple app instances
- [https://vuejs.org/guide/essentials/reactivity-fundamentals](https://vuejs.org/guide/essentials/reactivity-fundamentals) — cross-check dasar: `ref()`/`<script setup>`/`reactive()`, kenapa `.value`, unwrap di template, methods & DOM update timing (materi rinci di halaman wiki [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals), tidak diduplikasi di sini)
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — auto-import Vue API/composable/component, alias `#imports`, `imports.autoImport`/`scan`, peringatan unwrap ref non-top-level, aturan konteks & `defineNuxtComponent`
- [https://nuxt.com/docs/4.x/directory-structure/app/composables](https://nuxt.com/docs/4.x/directory-structure/app/composables) — named vs default export, scan hanya top-level, re-export via `index.ts`, `imports.dirs`, `.nuxt/imports.d.ts` & `nuxt prepare`, nested composables & plugin injections
- [https://nuxt.com/docs/4.x/guide/concepts/typescript](https://nuxt.com/docs/4.x/guide/concepts/typescript) — `nuxt typecheck`, `typescript.typeCheck`, type di `.nuxt/`, project references, strict checks
- [https://nuxt.com/docs/4.x/getting-started/state-management](https://nuxt.com/docs/4.x/getting-started/state-management) — `useState` SSR-friendly, larangan `export const ref()` module-scope, `callOnce`, shared state via composable, Pinia

Catatan URL: halaman di-fetch memakai kanonik tanpa `.md`; tiga halaman Vue diakses via varian `/…​.md` (konten identik dengan halaman normal). Tidak ada URL yang 404.

## Related

- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`/`computed`/`watch` yang menjadi isi utama `setup()`, aturan `.value` & unwrap
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — padanan `onXxx` dari hook Options API, aturan sinkron & auto-stop
- [provide-inject](/concepts/learning/provide-inject) — `provide()`/`inject()` di `setup()` vs opsi `provide`/`inject`
- [async-components](/concepts/learning/async-components) — komponen async & kaitannya dengan `async setup()`/`<Suspense>`
- [component-events](/concepts/learning/component-events) — `defineEmits` vs opsi `emits`, `context.emit`
- [props](/concepts/learning/props) — `defineProps` vs opsi `props`, reactive props destructure
- [single-file-components](/concepts/learning/single-file-components) — tempat `<script setup>` hidup dan sintaks SFC
- [global-properties](/concepts/learning/global-properties) — alternatif `app.config.globalProperties` (cara Options API) vs inject/composable
- [error-handling](/concepts/learning/error-handling) — menangani error `async setup()`/watcher: `errorCaptured`, `app.config.errorHandler`, `onError` di Nuxt
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — peta besar Vue (ekosistem, SFC, tooling) tempat `<script setup>` diposisikan
- [options-api-vs-composition](/concepts/learning/options-api-vs-composition) — perbandingan penuh + contoh fitur yang sama dalam dua gaya (#42)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #41 dari 82 topik, penerapan `<script setup>` di AskVue
