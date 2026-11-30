# Reactivity Fundamentals — Ref, Reactive, Computed, Watchers

> 

## Reactivity Fundamentals

> **Urutan baca**: #9 computed-properties & #10 watchers dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 11. Computed Properties (#9) & 12. Advanced Topics (#10).
> Sebelumnya: #8 input-bindings → [template-syntax](/concepts/learning/template-syntax) · Berikutnya: #11 lifecycle-hooks → [lifecycle-hooks](/concepts/learning/lifecycle-hooks) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa tidak perlu document.getElementById lagi di Vue?**
Dulu (gaya jQuery), kita menarik data lalu menulis ulang elemen DOM satu per satu
— mudah lupa satu elemen, tampilan tidak sinkron. Di Vue cukup ubah si data;
tampilan ikut sendiri. Nah, mesin yang membuat "ubah data → tampilan ikut" itu
namanya **reaktivitas**. Halaman ini keempat pilarnya: `ref`, `reactive`,
`computed`, `watch` — plus jawaban kenapa di `<script>` pakai `.value` tapi di
template tidak.

Reaktivitas membuat Vue tahu **kapan** state berubah dan **komponen mana** yang harus di-render ulang. Halaman ini referensi empat pilar Composition API: `ref()`, `reactive()`, `computed()`, `watch()`/`watchEffect()` — plus API lanjutan (`shallow*`, `toRef(s)`, `customRef`, `effectScope`) dan catatan SSR Nuxt (`useState`, hydration).

## A. Reactive State

### `ref()` — Cara Utama Mendeklarasikan State

```js
import { ref } from 'vue'
const count = ref(0)
console.log(count)        // { value: 0 }  (RefImpl)
count.value++
console.log(count.value)  // 1
```

`ref()` membungkus nilai apapun dalam objek ref berm properti `.value`. Ref **mutable** (boleh tulis `.value`) dan **reactive** (baca di-track, tulis men-trigger effect). Ref berisi objek → objek itu dibuat **deep reactive** via `reactive()`, ref nested ikut di-unwrap:

```js
const obj = ref({ nested: { count: 0 }, arr: ['foo', 'bar'] })
obj.value.nested.count++   // terdeteksi
obj.value.arr.push('baz')  // terdeteksi
```

#### Aturan `.value`

<table>
<thead>
  <tr>
    <th>
      Konteks
    </th>
    
    <th>
      Tulis <code>
        .value
      </code>
      
      ?
    </th>
    
    <th>
      Alasan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Di <code>
        <script setup>
      </code>
      
       / JS
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — <code>
        count.value++
      </code>
    </td>
    
    <td>
      <code>
        .value
      </code>
      
       titik intercept get/set
    </td>
  </tr>
  
  <tr>
    <td>
      Di <code>
        <template>
      </code>
      
       top-level
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
      
       — <code>
        {{ count }}
      </code>
    </td>
    
    <td>
      Auto-unwrap ref top-level
    </td>
  </tr>
  
  <tr>
    <td>
      Handler <code>
        @click="count++"
      </code>
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
    </td>
    
    <td>
      Compiler mengubahnya jadi akses ref
    </td>
  </tr>
  
  <tr>
    <td>
      Sebagai argumen fungsi
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
      
       — pass ref-nya
    </td>
    
    <td>
      Menyimpan koneksi reaktivitas
    </td>
  </tr>
  
  <tr>
    <td>
      Elemen array/<code>
        Map
      </code>
      
       reactive
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — <code>
        arr[0].value
      </code>
    </td>
    
    <td>
      Tak ada unwrapping di koleksi
    </td>
  </tr>
  
  <tr>
    <td>
      Nested di template (<code>
        object.id
      </code>
      
      )
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       / destructure
    </td>
    
    <td>
      Unwrapping hanya di render context top-level
    </td>
  </tr>
  
  <tr>
    <td>
      Unwrapping di template hanya berlaku untuk ref top-level:
    </td>
    
    <td>
      
    </td>
    
    <td>
      
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup>
import { ref } from 'vue'
const count = ref(0)
const object = { id: ref(1) }
</script>
<template>
  {{ count + 1 }}      <!-- OK → 1 -->
  {{ object.id + 1 }}  <!-- SALAH → "[object Object]1" -->
  {{ object.id }}      <!-- OK → 1 (kemudahan text interpolation = {{ object.id.value }}) -->
</template>
```

Fix: destructure ke top-level — `const { id } = object` lalu `{{ id + 1 }}`.
**Kenapa butuh .value?** Variabel JS biasa tak bisa dipantau; `.value` adalah getter/setter tempat Vue menaruh `track()`/`trigger()` (pseudo code): baca → `track()` mencatat dependensi, tulis → `trigger()` mengabarkan ke dependen. Saat render pertama Vue **me-track** setiap ref yang dibaca; saat dimutasi Vue **trigger** re-render komponen pembacanya.
**ref di dalam objek reactive → auto-unwrap:**

```js
const count = ref(0)
const state = reactive({ count })
console.log(state.count)   // 0
state.count = 1
console.log(count.value)   // 1 — tetap terhubung
state.count = ref(2)       // ref baru menggantikan ref lama
console.log(count.value)   // 1 — ref lama terputus
```

Unwrapping hanya di **deep** reactive object — bukan di `shallowReactive`, bukan untuk elemen array/koleksi (`reactive([ref('Vue 3 Guide')])[0].value` tetap butuh `.value`; `reactive(new Map([['count', ref(0)]])).get('count').value` juga).
**ref sebagai argumen fungsi** — pass ref-nya, bukan `.value`-nya:

```js
function useCounter(countRef) { watch(countRef, (v) => console.log('berubah:', v)) }
const count = ref(0)
useCounter(count)       // BENAR — terpantau
useCounter(count.value) // SALAH — angka statis, tak ada yang dipantau
```

Karakteristik ini membuat ref bisa "dipindah" ke composable tanpa kehilangan koneksi reaktivitas. Di `<script setup>`, semua top-level import/variabel/fungsi otomatis tersedia di template (tak perlu `return` manual):

```vue
<script setup>
import { ref } from 'vue'
const count = ref(0)
function increment() { count.value++ }   // .value wajib di JS
</script>
<template><button @click="increment">{{ count }}</button></template>
```

**DOM update tidak sinkron** — Vue menunda update sampai "next tick" agar tiap komponen update sekali walau banyak mutasi: `count.value++; await nextTick()` (`import { nextTick } from 'vue'`).

### `reactive()` — Proxy Mendalam untuk Objek

```js
import { reactive } from 'vue'
const state = reactive({ count: 0 })
state.count++   // template: {{ state.count }}
const raw = {}, proxy = reactive(raw)
console.log(proxy === raw)              // false — proxy ≠ original
console.log(reactive(raw) === proxy)    // true  — idempotent
console.log(reactive(proxy) === proxy)  // true
proxy.nested = raw
console.log(proxy.nested === raw)       // false — nested ikut diproxy
```

`reactive()` mengembalikan **Proxy** atas objek asli sehingga Vue mengintercept semua akses/mutasi; konversinya **deep**, dan `ref()` memanggilnya di dalam saat value berupa objek. **Hanya proxy yang reactive** — mutasi objek asli tidak men-trigger apa pun → selalu akses state lewat proxy.

#### Batasan `reactive()` (alasan `ref()` jadi default)

1. **Tipe terbatas** — hanya objek, array, `Map`, `Set`; tak bisa memegang primitive.
2. **Tidak boleh reassign seluruh objek** — koneksi putus: `let s = reactive({c:0}); s = reactive({c:1})` → reactivity lost.
3. **Tidak ramah destructuring** — `let { count } = state; count++` tak mempengaruhi `state.count`; `callSomeFunction(state.count)` menerima angka statis dan tak bisa track (pass seluruh objeknya).
4. **Primitive replacement** — mengganti seluruh isi variabel reactive memutus track; mutasi per properti tetap aman.
**Array, Map, Set** (Vue 3: index assignment, `length`, `push`, `delete`, `map.set`, `set.add` semuanya terdeteksi; berbeda dari Vue 2). Ref sebagai elemen array/koleksi **tidak** di-unwrap:

```js
const state = reactive({ list: ['a'], map: new Map([['k', 1]]), set: new Set([1]) })
state.list.push('b'); state.list[0] = 'z'; state.map.set('k', 2); state.set.add(2)
console.log(reactive([ref('Vue 3 Guide')])[0].value)  // tetap butuh .value
```

### Deep Reactivity — Apa yang Di-track

Mekanismenya **ES Proxy**; "deep reactive by default" berarti nested object/array ikut terdeteksi.

<table>
<thead>
  <tr>
    <th>
      Trap
    </th>
    
    <th>
      Operasi yang di-track
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        get
      </code>
    </td>
    
    <td>
      baca properti, <code>
        for...in
      </code>
      
      , <code>
        Object.keys
      </code>
      
      , spread
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        set
      </code>
    </td>
    
    <td>
      tulis, <code>
        arr[i] = x
      </code>
      
      , <code>
        push
      </code>
      
      , <code>
        length = 0
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        deleteProperty
      </code>
    </td>
    
    <td>
      <code>
        delete state.foo
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        has
      </code>
      
       / <code>
        ownKeys
      </code>
    </td>
    
    <td>
      <code>
        'k' in state
      </code>
      
      , enumerasi
    </td>
  </tr>
  
  <tr>
    <td>
      Map/Set khusus
    </td>
    
    <td>
      <code>
        get/set/has/delete/add
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        TIDAK di-track
      </strong>
      
       (bukan dependency): <code>
        Date.now()
      </code>
      
      , <code>
        Math.random()
      </code>
      
      , variabel lokal, objek raw yang dimutasi di luar proxy, state internal library eksternal yang tak diganti referensinya, promise/stream.
    </td>
    
    <td>
      
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Caveat penambahan/penghapusan properti:
      </strong>
      
       di Vue 3, <code>
        state.newProp = 1
      </code>
      
       <strong>
        sudah
      </strong>
      
       terdeteksi (perbaikan atas Vue 2 <code>
        Object.defineProperty
      </code>
      
      ) asalkan dimutasi <strong>
        lewat proxy
      </strong>
      
       — bukan objek aslinya. Deep conversion <em>
        lazy
      </em>
      
      : objek yang disimpan mentah lalu diakses lewat proxy balik sebagai proxy, versi raw-nya sendiri tak reactive → potensi <em>
        identity hazard
      </em>
      
       (lihat <code>
        markRaw()
      </code>
      
      ). Di <strong>
        Options API
      </strong>
      
      , properti baru yang ditambahkan langsung ke <code>
        this
      </code>
      
       di luar <code>
        data()
      </code>
      
       <strong>
        tidak
      </strong>
      
       bisa trigger update — deklarasikan semua di <code>
        data()
      </code>
      
       dengan placeholder <code>
        null
      </code>
      
      /<code>
        undefined
      </code>
      
      . Kebiasaan Vue 2 style (tunggu <code>
        Object.defineProperty
      </code>
      
      ) tak berlaku lagi, tapi tetap hindari menyimpan referensi raw dan memakainya bergantian dengan proxy.
    </td>
    
    <td>
      
    </td>
  </tr>
</tbody>
</table>

### `ref` vs `reactive`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        ref()
      </code>
    </th>
    
    <th>
      <code>
        reactive()
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Bentuk
    </td>
    
    <td>
      Objek <code>
        { value }
      </code>
    </td>
    
    <td>
      Proxy objek asli
    </td>
  </tr>
  
  <tr>
    <td>
      Tipe
    </td>
    
    <td>
      Semua (termasuk primitive)
    </td>
    
    <td>
      Objek, array, <code>
        Map
      </code>
      
      , <code>
        Set
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses script
    </td>
    
    <td>
      <code>
        x.value
      </code>
    </td>
    
    <td>
      <code>
        state.count
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses template
    </td>
    
    <td>
      Auto-unwrap top-level
    </td>
    
    <td>
      Langsung
    </td>
  </tr>
  
  <tr>
    <td>
      Reassign seluruh state
    </td>
    
    <td>
      Boleh (<code>
        x.value = newObj
      </code>
      
      )
    </td>
    
    <td>
      <strong>
        Tidak boleh
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Destructure
    </td>
    
    <td>
      Aman
    </td>
    
    <td>
      <strong>
        Hilang reaktivitas
      </strong>
      
       (primitive)
    </td>
  </tr>
  
  <tr>
    <td>
      Pass ke fungsi
    </td>
    
    <td>
      Pass ref → reaktif
    </td>
    
    <td>
      Pass objek → aman; pass properti → hilang
    </td>
  </tr>
  
  <tr>
    <td>
      Rekomendasi docs
    </td>
    
    <td>
      <strong>
        Default utama
      </strong>
    </td>
    
    <td>
      Objek grup tanpa reassign/destructure
    </td>
  </tr>
</tbody>
</table>

### API Optimasi: `shallowRef` / `shallowReactive` / `triggerRef`

```js
import { shallowRef, shallowReactive, triggerRef } from 'vue'
const state = shallowRef({ count: 1 })
state.value.count = 2        // TIDAK trigger (nested)
state.value = { count: 2 }   // trigger (ganti referensi)
const s = shallowReactive({ foo: 1, nested: { bar: 2 } })
s.foo++;                     // reactive
s.nested.bar++;              // TIDAK reactive (isReactive(s.nested) === false)
const shallow = shallowRef({ greet: 'Hello, world' })
watchEffect(() => console.log(shallow.value.greet))  // log sekali
shallow.value.greet = 'Hello, universe'              // tak trigger
triggerRef(shallow)                                  // log "Hello, universe"
```

**Kapan pakai:** struktur besar/immutabel (hasil JSON besar dari API), integrasi state management eksternal (Redux/Immer/store), inner state dikelola pihak lain → hemat biaya observasi properti dalam. **Peringatan docs:** hanya untuk root-level komponen; jangan bersarang di dalam objek reactive mendalam (pohon reaktivitas jadi tak konsisten, sulit di-debug).

### `readonly()` / `shallowReadonly()`

```js
import { readonly, shallowReadonly } from 'vue'
const original = reactive({ count: 0 })
const copy = readonly(original)      // deep readonly
watchEffect(() => console.log(copy.count))
original.count++   // mutate original → watcher pada copy ikut jalan
copy.count++       // warning! mutation diblokir
const sh = shallowReadonly({ foo: 1, nested: { bar: 2 } })
sh.foo++;          // gagal (root readonly)
sh.nested.bar++;   // lolos (nested tak dikonversi)
```

`readonly()` me-unwrap ref seperti `reactive()`, hasilnya ikut readonly. Untuk state dishare agar tak disunting sembarangan / jaminan immutable pada data turunan.

### `toRef()` / `toRefs()` — Mengatasi Masalah Destructuring

```js
const state = reactive({ foo: 1, bar: 2 })
const fooRef = toRef(state, 'foo')   // ref sync dua-arah dgn properti sumber
fooRef.value++; console.log(state.foo)   // 2
state.foo++;   console.log(fooRef.value) // 3
// BUKAN ref(state.foo) — ref() bawa value statis, tak sync
const stateAsRefs = toRefs(state)   // { foo: Ref<number>, bar: Ref<number> }
```

**Kasus pakai:**

```js
function useFeatureX() {                 // return composable tetap bisa di-destructure
  const state = reactive({ foo: 1, bar: 2 })
  return toRefs(state)
}
const { foo, bar } = useFeatureX()
const props = defineProps(/* ... */)
useSomeFeature(toRef(() => props.foo))   // pass props ke composable (3.3+ getter syntax)
// toRef tetap bekerja walau properti belum ada (prop opsional);
// toRefs hanya membuat ref untuk properti enumerable saat dipanggil
```

`toRef` pada props tetap mengikuti aturan props — tulis `.value` = memutasi props (tak boleh); bila butuh tulis pakai `computed({ get, set })` (bagian B). `toValue(src)` (3.3+) menormalkan nilai/ref/getter → nilai.

### `customRef()` — Ref dengan Kontrol Manual (debounce)

```js
import { customRef } from 'vue'
export function useDebouncedRef(value, delay = 200) {
  let timeout
  return customRef((track, trigger) => ({
    get() { track(); return value },
    set(newValue) {
      clearTimeout(timeout)
      timeout = setTimeout(() => { value = newValue; trigger() }, delay)
    }
  }))
}
// <script setup> const text = useDebouncedRef('hello') </script> → <input v-model="text" />
```

Factory menerima `(track, trigger)` dan bebas memutuskan **kapan** keduanya dipanggil. **Peringatan docs:** bila getter mengembalikan **objek baru setiap kali** dan ref di-pass sebagai prop, parent bisa re-render karena state lain → nilai dievaluasi ulang → objek baru dibandingkan prop lama di child → dependency child ter-trigger padahal setter tak pernah dipanggil. Kembalikan referensi stabil.

### Batasan Reactivity (Sumber Non-Reaktif)

```js
const now = computed(() => Date.now())  // tak pernah re-evaluate
const random = ref(Math.random())       // freeze saat creation
const raw = { count: 0 }; const state = reactive({ raw })
raw.count++                              // tak trigger — harus lewat state.raw
const heavy = markRaw(new BigLibrary()) // isReactive(...) === false
```

Class instance kompleks / objek pihak ketiga sebaiknya tak di-proxy → `markRaw()` (alasan resmi: overhead + hazard identitas; juga untuk performa list besar data immutabel). **Identity hazard**: opt-out hanya root level — `foo.nested` yang tak di-mark tetap diproxy saat diakses lewat reactive object, sehingga `foo.nested === bar.nested` bisa `false`; konsisten pakai satu versi (proxy). Promise/stream/library state tak "reaktif" → trigger manual (`triggerRef`) atau ganti referensi.

### Catatan SSR Nuxt: `useState` vs `ref` + Hydration

`ref()` biasa hanya hidup di scope komponen; untuk state **shared & SSR-friendly** pakai `useState()`:

```ts
export function useState<T>(init?: () => T | Ref<T>): Ref<T>
export function useState<T>(key: string, init?: () => T | Ref<T>): Ref<T>
const counter = useState('counter', () => Math.round(Math.random() * 1000))
```

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      <code>
        ref()
      </code>
    </th>
    
    <th>
      <code>
        useState()
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Scope
    </td>
    
    <td>
      Lokal per komponen
    </td>
    
    <td>
      Shared via <code>
        key
      </code>
      
      , de-dup antar request
    </td>
  </tr>
  
  <tr>
    <td>
      SSR
    </td>
    
    <td>
      Fresh per request
    </td>
    
    <td>
      Nilai <strong>
        dipertahankan
      </strong>
      
       saat hydration
    </td>
  </tr>
  
  <tr>
    <td>
      Serialisasi
    </td>
    
    <td>
      Bebas
    </td>
    
    <td>
      <strong>
        Wajib JSON-serializable
      </strong>
      
       (tanpa class/function/symbol)
    </td>
  </tr>
  
  <tr>
    <td>
      Init
    </td>
    
    <td>
      <code>
        ref(value)
      </code>
    </td>
    
    <td>
      Factory lazy <code>
        () => value
      </code>
    </td>
  </tr>
</tbody>
</table>

```js
export const myState = ref({})                    // SALAH — bocor antar request di server
export const useColor = () => useState('color', () => 'pink')  // BENAR — factory
```

Aturan Nuxt: `useState` nama reserved (di-transform compiler) — jangan menamai fungsi sendiri begitu; data tak-serializable memicu `Cannot stringify arbitrary non-POJOs` (butuh `definePayloadPlugin`); perf: `useState('big', () => shallowRef(largeObject))`; inisialisasi async diisi `await callOnce(...)` di `app.vue`.
**Penyebab hydration mismatch (docs Nuxt):**

```vue
const userTheme = localStorage.getItem('theme')      <!-- SALAH: browser API di server -->
const userTheme = useCookie('theme', { default: () => 'light' })  <!-- BENAR -->
<div>{{ Math.random() }}</div>                        <!-- SALAH: data beda server/client -->
<div>{{ state }}</div> + useState('random', ...)       <!-- BENAR -->
<div v-if="window?.innerWidth > 768">                 <!-- SALAH: pakai CSS md:block -->
if (import.meta.client) lib.init()                    <!-- riskan: pindah ke onMounted -->
{{ greeting }} dari new Date()                        <!-- SALAH: pakai <NuxtTime> -->
```

Dampak: TTI naik, content flash, event listener tak terpasang (interaksi mati), state tak sinkron, SEO salah indeks. Prinsip: **nilai yang dirender harus dari sumber identik server & client** (`useState`, `useCookie`, `useAsyncData`), kode browser dipindah ke `onMounted` atau dibungkus `<ClientOnly>`.

## B. Computed Properties

Computed = **derived state**: nilai yang dideklarasikan deklaratif dari state lain, dengan **caching** berbasis dependency.

### Computed Getter

```vue
<script setup>
import { reactive, computed } from 'vue'
const author = reactive({
  name: 'John Doe',
  books: ['Vue 2 - Advanced Guide', 'Vue 3 - Basic Guide', 'Vue 4 - The Mystery']
})
const publishedBooksMessage = computed(() => author.books.length > 0 ? 'Yes' : 'No')
</script>
<template><span>{{ publishedBooksMessage }}</span></template>
```

`computed(getter)` mengembalikan **computed ref** — `.value` di script, auto-unwrap di template. Vue melacak dependency otomatis: `author.books` berubah → semua pembaca `publishedBooksMessage` ikut update. Getter harus fungsi murni tanpa argumen.

### Cache Behavior — Kapan Getter Re-evaluate

Computed **di-cache berdasarkan reactive dependencies**; getter hanya re-evaluate saat dependency berubah. Selama `author.books` tak berubah, akses berkali-kali langsung mengembalikan hasil tersimpan.

```js
const now = computed(() => Date.now())   // TIDAK PERNAH update: bukan reactive dependency
```

**Reasoning performa:**

```js
const expensiveList = computed(() => bigArray.value.filter(...).map(...))  // ~5 ms, 100rb item
// dipakai 3 tempat template + 2 computed lain:
// tanpa cache → 5 eksekusi × 5 ms = 25 ms tiap render
// dengan cache → 1 eksekusi per perubahan dependency, sisanya 0 ms
```

Sebaliknya **method invocation selalu menjalankan fungsi setiap render**. Kalau tak butuh caching (atau efek samping terkontrol), pakai method.

### Writable Computed

Default **getter-only**; menulis memunculkan runtime warning. Untuk butuh tulis, sediakan `get` + `set`:

```vue
<script setup>
import { ref, computed } from 'vue'
const firstName = ref('John'), lastName = ref('Doe')
const fullName = computed({
  get() { return firstName.value + ' ' + lastName.value },
  set(newValue) { [firstName.value, lastName.value] = newValue.split(' ') }
})
</script>
<template><input v-model="fullName" /></template>
```

`fullName.value = 'John Doe'` memanggil setter → kedua ref sumber berubah → getter re-evaluate. **Nilai sebelumnya (Vue 3.4+):** `computed((previous) => count.value <= 3 ? count.value : previous)`; writable: `get(previous)`; Options API: `alwaysSmall(_, previous)`. Signature: `getter(oldValue?: T) => T`.

### Getter Wajib Bebas Side Effect

**Jangan** memutasi state lain, request async, atau menyentuh DOM di computed getter — hanya hitung dan kembalikan nilai. Untuk side effect, gunakan watcher (bagian C).

```js
const total = computed(() => { api.logAnalytics(); return items.value.length })  // SALAH
watch(() => items.value.length, (n) => logAnalytics(n))                          // BENAR
```

### Computed vs Method

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        computed
      </code>
    </th>
    
    <th>
      Method
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Kapan jalan
    </td>
    
    <td>
      Saat dependency berubah
    </td>
    
    <td>
      Setiap dipanggil (tiap render)
    </td>
  </tr>
  
  <tr>
    <td>
      Caching
    </td>
    
    <td>
      Ya (lazy + cache)
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Getter mahal, multi-pakai
    </td>
    
    <td>
      Murah / sekali pakai / efek samping
    </td>
  </tr>
  
  <tr>
    <td>
      Return
    </td>
    
    <td>
      Ref (read-only kecuali ada set)
    </td>
    
    <td>
      Nilai biasa
    </td>
  </tr>
  
  <tr>
    <td>
      Di template
    </td>
    
    <td>
      <code>
        {{ fullName }}
      </code>
    </td>
    
    <td>
      <code>
        {{ format(x) }}
      </code>
      
      , <code>
        @click="fn"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Non-reactive dep
    </td>
    
    <td>
      Jalan sekali lalu diam
    </td>
    
    <td>
      Selalu dihitung ulang
    </td>
  </tr>
</tbody>
</table>

### Common Bugs pada Computed

```js
const plusOne = computed(() => count.value + 1)
plusOne.value++                  // BUG: readonly — error / warning
const list = computed(() => items.value.slice().sort())
list.value.push('x')             // BUG: memutasi snapshot, sumber tak berubah
computed(() => Date.now())       // BUG: tak pernah update
const sorted = computed(() => {  // BUG: mutasi source saat membaca → infinite risk
  items.value.sort(); return [...items.value]
})                               // fix: [...items.value].sort() (copy dulu)
// BUG: butuh "reaksi" (fetch/DOM) malah pakai computed → pakai watch/watchEffect
```

### Catatan TypeScript

```ts
function computed<T>(getter: (oldValue?: T) => T): Readonly<Ref<Readonly<T>>>
function computed<T>(options: { get: (oldValue?: T) => T; set: (v: T) => void }): Ref<T>
```

Read-only bertipe `Readonly<Ref<Readonly<T>>>` → tulis `.value` jadi error compile dan nilai hasil dianggap read-only; writable = `Ref<T>` biasa. Parameter opsional kedua: `debuggerOptions` (`onTrack`/`onTrigger`).

## C. Watchers

Computed untuk **nilai turunan**; watcher untuk **side effect** sebagai reaksi perubahan state: DOM, fetch, localStorage, analytics.

### `watch()` — Basic

```vue
<script setup>
import { ref, watch } from 'vue'
const question = ref(''), answer = ref('Questions usually contain a question mark. ;-)'), loading = ref(false)
watch(question, async (newQuestion) => {
  if (!newQuestion.includes('?')) return
  loading.value = true
  answer.value = 'Thinking...'
  try {
    const res = await fetch('https://yesno.wtf/api')
    answer.value = (await res.json()).answer
  } catch (error) {
    answer.value = 'Error! Could not reach the API. ' + error
  } finally {
    loading.value = false
  }
})
</script>
<template>
  <p>Ask: <input v-model="question" :disabled="loading" /></p>
  <p>{{ answer }}</p>
</template>
```

`watch()` **lazy**: callback hanya jalan saat source berubah (kecuali `immediate: true`).

### Source Types

```js
const x = ref(0), y = ref(0)
watch(x, (newX) => console.log(`x is ${newX}`))                 // single ref
watch(() => x.value + y.value, (sum) => console.log(sum))       // getter
watch([x, () => y.value], ([newX, newY], [oldX, oldY]) => {})   // array → dua array
const obj = reactive({ count: 0 })
watch(obj, (nv, ov) => { /* nested mutations; nv === ov (objek sama) */ })  // DEEP implisit
obj.count++
watch(obj.count, () => {})          // SALAH: angka statis, tak dipantau
watch(() => obj.count, (c) => {})   // BENAR: getter
```

**One-shot vs multiple:** satu source → callback `(newValue, oldValue)`; array source → callback dua array new/old berurutan dengan source. Ref, computed ref, reactive object, dan getter semuanya valid sebagai source.

### Opsi `watch`

```ts
interface WatchOptions extends WatchEffectOptions {
  immediate?: boolean      // default: false
  deep?: boolean | number  // default: false (angka: 3.5+, max depth)
  flush?: 'pre' | 'post' | 'sync'  // default: 'pre'
  onTrack?/onTrigger?: (e: DebuggerEvent) => void
  once?: boolean           // default: false (3.4+)
}
```

<table>
<thead>
  <tr>
    <th>
      Opsi
    </th>
    
    <th>
      Fungsi
    </th>
    
    <th>
      Perilaku
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        immediate: true
      </code>
    </td>
    
    <td>
      Jalan saat watcher dibuat
    </td>
    
    <td>
      <code>
        oldValue
      </code>
      
       = <code>
        undefined
      </code>
      
       di run pertama
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        deep: true
      </code>
    </td>
    
    <td>
      Traverse semua nested
    </td>
    
    <td>
      <code>
        newValue === oldValue
      </code>
      
       pada mutasi nested
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        deep: <number>
      </code>
    </td>
    
    <td>
      Batasi kedalaman (3.5+)
    </td>
    
    <td>
      Hemat pada objek besar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        once: true
      </code>
    </td>
    
    <td>
      Sekali jalan (3.4+)
    </td>
    
    <td>
      Otomatis stop setelah run pertama
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flush: 'pre'
      </code>
      
       (default)
    </td>
    
    <td>
      Setelah update parent, <strong>
        sebelum
      </strong>
      
       DOM owner
    </td>
    
    <td>
      DOM owner masih pre-update
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flush: 'post'
      </code>
    </td>
    
    <td>
      Setelah DOM di-update
    </td>
    
    <td>
      Aman untuk akses DOM sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flush: 'sync'
      </code>
    </td>
    
    <td>
      Sinkron tanpa batching
    </td>
    
    <td>
      Tiap mutasi langsung fire
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onTrack
      </code>
      
      /<code>
        onTrigger
      </code>
    </td>
    
    <td>
      Debug dependency
    </td>
    
    <td>
      Melihat kapan track/trigger terjadi
    </td>
  </tr>
  
  <tr>
    <td>
      Getter perlu dipaksa deep agar fire pada nested mutation:
    </td>
    
    <td>
      
    </td>
    
    <td>
      
    </td>
  </tr>
</tbody>
</table>

```js
const state = reactive({ someObject: {} })
watch(() => state.someObject, () => {})                          // hanya saat objek DIGANTI
watch(() => state.someObject, () => {}, { deep: true })          // tiap nested mutation
```

**Peringatan perf (docs):** deep watch menelusuri semua properti nested — mahal pada data besar. Alternatif: getter spesifik per properti, `deep: <number>`, atau `watchEffect()` (hanya track yang dibaca callback).

### Semantik `$event` / `oldValue`

```js
watch(count, (newVal, oldVal, onCleanup) => {})   // (newValue, oldValue, onCleanup)
watch(count, (n, o) => {}, { immediate: true })   // run pertama: oldValue undefined
watch(state, (nv, ov) => { /* nv === ov */ }, { deep: true })
export default {
  watch: {
    question(newQuestion, oldQuestion) { /* ... */ },
    'some.nested.key'(newValue) {}   // path string sederhana; ekspresi tak didukung
  }
}
```

`oldValue` inilah yang membuat `watch()` lebih presisi dari `watchEffect()` — cocok untuk reaksi berbasis perbandingan nilai.

### Membuat Watcher di `setup()` — Harus Sinkron

Watcher yang dibuat **sinkron** di `setup()`/`<script setup>` terikat instance pemilik dan **auto-stop** saat unmount:

```vue
<script setup>
import { watchEffect } from 'vue'
watchEffect(() => {})              // auto-stopped
setTimeout(() => { watchEffect(() => {}) }, 100)   // TIDAK auto-stopped → bocor
</script>
```

Butuh data async? Buat watch-nya tetap sinkron dengan guard, bukan dibuat di callback async:

```js
const data = ref(null)
watchEffect(() => { if (data.value) { /* lakukan sesuatu saat data dimuat */ } })
```

### `watchEffect()` — Automatic Dependency Tracking

```js
const todoId = ref(1), data = ref(null)
watch(todoId, async () => {          // dengan watch: sumber ditulis dua kali + immediate
  data.value = await fetch(`/todos/${todoId.value}`).then((r) => r.json())
}, { immediate: true })
watchEffect(async () => {            // watchEffect: jalan langsung, auto-track
  data.value = await fetch(`/todos/${todoId.value}`).then((r) => r.json())
})
```

- Berjalan **segera** (tanpa `immediate`), lalu re-run saat dependency berubah.
- **Hanya track dependency yang diakses selama eksekusi sinkron** — pada async callback, hanya properti sebelum `await` pertama yang di-track.
- Multi-dependensi: tak perlu maintain daftar source; properti bersarang biasanya lebih efisien daripada deep watch (hanya property yang dipakai callback yang di-track).

#### `watch` vs `watchEffect`

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      <code>
        watch
      </code>
    </th>
    
    <th>
      <code>
        watchEffect
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Dependency
    </td>
    
    <td>
      Hanya source eksplisit; isi callback tak di-track
    </td>
    
    <td>
      Auto-track semua yang dibaca saat sync run
    </td>
  </tr>
  
  <tr>
    <td>
      Eksekusi pertama
    </td>
    
    <td>
      Lazy (kecuali <code>
        immediate
      </code>
      
      )
    </td>
    
    <td>
      Selalu langsung
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        oldValue
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Kontrol
    </td>
    
    <td>
      Presisi kapan fire + old/new
    </td>
    
    <td>
      Ringkas, dependency implisit
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Reaksi spesifik, perbandingan, sekali-jalan
    </td>
    
    <td>
      Efek multi-dependensi, setup singkat
    </td>
  </tr>
  
  <tr>
    <td>
      Alias flush: <code>
        watchPostEffect(fn)
      </code>
      
       = <code>
        watchEffect
      </code>
      
       <code>
        flush: 'post'
      </code>
      
       (setelah Vue update); <code>
        watchSyncEffect(fn)
      </code>
      
       = <code>
        flush: 'sync'
      </code>
      
       (sinkron per mutasi).
    </td>
    
    <td>
      
    </td>
    
    <td>
      
    </td>
  </tr>
</tbody>
</table>

### Callback Flush Timing

Default `'pre'`: callback dipanggil **setelah update parent** dan **sebelum DOM owner update** → membaca DOM sendiri masih melihat versi pre-update.

```js
watch(source, cb, { flush: 'post' })    // DOM sudah ter-update
watchEffect(cb, { flush: 'post' })
watch(source, cb, { flush: 'sync' })    // invalidasi cache serentak — hati-hati
```

**Sync watchers tak di-batching** — fire di setiap mutasi. Aman untuk boolean sederhana; **hindari** untuk sumber yang dimutasi massal sinkron (mis. ratusan `push` ke array).

### Stopping Watchers & Cleanup

```js
const stop = watchEffect(() => {})   // handle dipanggil = stop
const unwatch = watch(source, cb); unwatch()       // sama dengan stop()
const { stop: st, pause, resume } = watchEffect(() => {})  // pause/resume: 3.5+
pause(); resume(); st()
import { effectScope, onScopeDispose, computed, watch } from 'vue'
const scope = effectScope()
scope.run(() => {
  const doubled = computed(() => counter.value * 2)
  watch(doubled, () => console.log(doubled.value))
  watchEffect(() => console.log('Count: ', doubled.value))
})
scope.stop()                       // hentikan SEMUA effect di dalamnya
onScopeDispose(() => { /* cleanup saat scope stop */ })  // pengganti onUnmounted di composable
const u2 = this.$watch('foo', cb)   // Options API juga mengembalikan unwatch
```

Tak ada API `onStop()` publik di Vue — "stop" disampaikan lewat **handle yang dikembalikan** (`stop()`/callable), `scope.stop()`, atau otomatis saat owner unmount. Cleanup side effect memakai `onWatcherCleanup` / `onCleanup`:

```js
import { watch, onWatcherCleanup } from 'vue'
watch(id, (newId) => {                             // Vue 3.5+ — wajib sinkron
  const controller = new AbortController()
  fetch(`/api/${newId}`, { signal: controller.signal })
  onWatcherCleanup(() => controller.abort())       // tak boleh setelah await
})
watch(id, (newId, oldId, onCleanup) => {           // argumen: tanpa batasan sinkron
  const controller = new AbortController()
  fetch(`/api/${newId}`, { signal: controller.signal })
  onCleanup(() => controller.abort())              // dipanggil sebelum re-run
})
watchEffect((onCleanup) => {                       // watchEffect: argumen pertama
  const { response, cancel } = doAsyncWork(newId)
  onCleanup(cancel); data.value = response
})
```

Tanpa cleanup, perubahan `id` sebelum request lama selesai tetap menulis data **stale**. Cleanup jalan tepat sebelum watcher re-run (dan saat stop).

### Error Handling dalam Watcher

```js
watch(id, async (newId) => {
  try {
    data.value = await fetch(`/api/${newId}`).then((r) => r.json())
  } catch (err) {
    error.value = err   // tangkap sendiri; atau lempar → onErrorCaptured /
    //                  app.config.errorHandler dengan info "watcher" (lihat [[error-handling]])
  }
})
```

Error di callback async tak otomatis masuk try/catch Vue; bungkus sendiri atau pasang global handler (`app.config.errorHandler`, Nuxt `onError`). Error dari `onWatcherCleanup` lewat pipeline yang sama — bersihkan secara idempotent (mis. `controller.abort()`). Untuk debugging dependency: `onTrack`/`onTrigger`.

### Pitfall Watcher (rincian di bagian F)

Infinite loop (callback memutasi source sendiri) · flush timing vs DOM · deep watch mahal · `oldValue === newValue` di deep watch · dependency setelah `await` tak di-track di `watchEffect` · watcher asinkron tak auto-stop.

## D. Perbandingan: ref vs reactive vs computed vs watch vs watchEffect

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        ref
      </code>
    </th>
    
    <th>
      <code>
        reactive
      </code>
    </th>
    
    <th>
      <code>
        computed
      </code>
    </th>
    
    <th>
      <code>
        watch
      </code>
    </th>
    
    <th>
      <code>
        watchEffect
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Peran
    </td>
    
    <td>
      State primer
    </td>
    
    <td>
      State primer (objek)
    </td>
    
    <td>
      Derived state (cache)
    </td>
    
    <td>
      Side effect reaktif
    </td>
    
    <td>
      Side effect reaktif
    </td>
  </tr>
  
  <tr>
    <td>
      Hasil
    </td>
    
    <td>
      <code>
        Ref<T>
      </code>
    </td>
    
    <td>
      Proxy objek
    </td>
    
    <td>
      <code>
        Readonly<Ref<T>>
      </code>
      
       (writable: <code>
        Ref
      </code>
      
      )
    </td>
    
    <td>
      <code>
        WatchHandle
      </code>
    </td>
    
    <td>
      <code>
        WatchHandle
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Evaluasi
    </td>
    
    <td>
      Nilai tersimpan
    </td>
    
    <td>
      Nilai tersimpan
    </td>
    
    <td>
      Lazy + cache per dependency
    </td>
    
    <td>
      Lazy (default)
    </td>
    
    <td>
      Langsung, lalu per dependency
    </td>
  </tr>
  
  <tr>
    <td>
      Baca di script
    </td>
    
    <td>
      <code>
        x.value
      </code>
    </td>
    
    <td>
      <code>
        state.x
      </code>
    </td>
    
    <td>
      <code>
        c.value
      </code>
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
      Baca di template
    </td>
    
    <td>
      auto-unwrap top-level
    </td>
    
    <td>
      langsung
    </td>
    
    <td>
      auto-unwrap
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
      <code>
        oldValue
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      —
    </td>
    
    <td>
      getter <code>
        oldValue
      </code>
      
       (3.4+)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Side effect
    </td>
    
    <td>
      Mutasi state
    </td>
    
    <td>
      Mutasi state
    </td>
    
    <td>
      <strong>
        Dilarang
      </strong>
    </td>
    
    <td>
      Ya (tujuannya)
    </td>
    
    <td>
      Ya (tujuannya)
    </td>
  </tr>
  
  <tr>
    <td>
      Reassign
    </td>
    
    <td>
      Boleh <code>
        .value =
      </code>
    </td>
    
    <td>
      Tidak boleh
    </td>
    
    <td>
      Hanya via setter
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
      Stop/cleanup
    </td>
    
    <td>
      —
    </td>
    
    <td>
      —
    </td>
    
    <td>
      Ikut owner
    </td>
    
    <td>
      <code>
        stop/pause/resume
      </code>
      
      , <code>
        onWatcherCleanup
      </code>
    </td>
    
    <td>
      Sama
    </td>
  </tr>
  
  <tr>
    <td>
      Kasus utama
    </td>
    
    <td>
      Default state apapun
    </td>
    
    <td>
      Objek grup tanpa reassign
    </td>
    
    <td>
      Transformasi/validasi nilai
    </td>
    
    <td>
      Reaksi presisi + old/new
    </td>
    
    <td>
      Efek multi-dependensi
    </td>
  </tr>
</tbody>
</table>

## E. Pola Nyata di AskVue / Chat App

### 1. Debounced Search (topik & Wikipedia)

```vue
<script setup>
import { ref, watch } from 'vue'
const query = ref(''), results = ref([]), loading = ref(false)
let timer
watch(query, async (q, _old, onCleanup) => {
  if (q.trim().length < 3) { results.value = []; return }
  clearTimeout(timer)
  timer = setTimeout(async () => {
    loading.value = true
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`)
      results.value = [await res.json()]
    } finally { loading.value = false }
  }, 300)
  onCleanup(() => clearTimeout(timer))
})
</script>
<template>
  <input v-model="query" placeholder="Cari topik..." />
  <p v-if="loading">Loading...</p>
</template>
```

Alternatif: `customRef` debounce (bagian A) atau `useDebounceFn` VueUse (topik `vueuse` di [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)).

### 2. Derived Counters (ringkasan sesi)

```vue
<script setup>
import { ref, computed } from 'vue'
const messages = ref([
  { role: 'user', content: 'Apa itu reaktivitas?' },
  { role: 'assistant', content: 'Reaktivitas adalah...' }
])
const userMessages = computed(() => messages.value.filter((m) => m.role === 'user').length)
const estimatedTokens = computed(() =>   // perkiraan ±4 karakter per token
  messages.value.reduce((n, m) => n + Math.ceil(m.content.length / 4), 0))
const summaryLabel = computed(() => {
  if (!messages.value.length) return 'Belum ada pesan'
  return `${messages.value.length} pesan · ${userMessages.value} dari Anda · ±${estimatedTokens.value} token`
})
</script>
<template><footer>{{ summaryLabel }}</footer></template>
```

Semua turunan **dihitung ulang hanya saat messages berubah** — tanpa logika formatting di template.

### 3. Theme Watcher (class ke `<html>`)

```vue
<script setup>
import { watch } from 'vue'
const theme = useState('theme', () => 'light')
watch(
  theme,
  (newTheme) => {
    if (!import.meta.client) return              // jangan sentuh DOM di server
    document.documentElement.classList.toggle('dark', newTheme === 'dark')
    document.documentElement.dataset.theme = newTheme
  },
  { immediate: true, flush: 'post' }
)
</script>
```

`flush: 'post'` + `immediate` + guard client: kelas diterapkan setelah DOM siap, nilai awal identik server/client (dari `useState`), tanpa akses `document` di server → bebas hydration mismatch. State chat memakai `export const useChatMessages = () => useState('chat-messages', () => [])` — jangan `export const messages = ref([])` (bocor antar request).

## F. Pitfall / Kesalahan Umum

### 1. Lupa `.value` di script

```js
const count = ref(0)
count++; console.log(count + 1)      // SALAH: "[object Object]1"
count.value++; console.log(count.value + 1)   // BENAR
```

### 2. Destructure reactive object → reactivity hilang

```js
const state = reactive({ query: '', page: 1 })
const { query } = state; watch(query, () => {})      // SALAH: string statis
watch(() => state.query, () => {})                   // BENAR: getter
const q = toRef(state, 'query')                      // atau jadikan ref
```

### 3. Reassign seluruh objek reactive

```js
let state = reactive({ count: 0 })
state = reactive({ count: 1 })      // SALAH: koneksi reaktivitas putus
const s = ref({ count: 0 })
s.value = { count: 1 }              // BENAR: mutasi via ref
```

### 4. Watch properti primitive objek reactive tanpa getter

```js
const obj = reactive({ count: 0 })
watch(obj.count, () => console.log('berubah'))   // SALAH: tak dipantau
watch(() => obj.count, (v) => console.log(v))    // BENAR
```

### 5. Menulis computed readonly / memutasi hasil derived

```js
const fullName = computed(() => first.value + ' ' + last.value)
fullName.value = 'X'                              // SALAH: readonly
items.value = sortedList.value                    // SALAH: timpa sumber dgn snapshot
const fullNameW = computed({                      // BENAR: writable
  get: () => first.value + ' ' + last.value,
  set: (v) => { [first.value, last.value] = v.split(' ') }
})
```

### 6. Side effect (fetch/DOM) di dalam computed

```js
const data = computed(async () => await fetch('/api/x').then((r) => r.json()))  // SALAH
const data2 = ref(null)                                                    // BENAR
watchEffect(async () => { data2.value = await fetch('/api/x').then((r) => r.json()) })
```

### 7. Async `watchEffect`: dependency setelah `await` tak di-track

```js
watchEffect(async () => {                       // SALAH: post.id dibaca setelah await
  const res = await fetch('/api')
  comments.value = await fetch(`/api/posts/${post.id}`).then((r) => r.json())
})
watchEffect(async () => {                       // BENAR: baca dependency dulu (sinkron)
  const id = post.id
  comments.value = await fetch(`/api/posts/${id}`).then((r) => r.json())
})
```

### 8. Watcher dibuat di callback asinkron → bocor

```js
onMounted(() => { setTimeout(() => {            // SALAH: tak auto-stop
  watchEffect(() => { /* ... */ }) }, 100) })
const stop = watchEffect(() => { /* ... */ })   // BENAR: sinkron + stop manual
onBeforeUnmount(stop)
```

### 9. Deep watch: `oldValue` mengecoh & biaya traverse

```js
watch(state, (nv, ov) => { if (nv !== ov) detectChange() }, { deep: true })  // nv === ov selalu
watch(() => state.count, (v, old) => { /* old benar nilai lama */ })          // BENAR
watch(() => state.someObject, cb, { deep: 2 })   // batasi kedalaman (3.5+)
```

### 10. Akses DOM di watcher default (flush 'pre')

```js
watch(count, () => { console.log(el.value.offsetHeight) })            // SALAH: DOM lama
watch(count, () => { console.log(el.value.offsetHeight) }, { flush: 'post' })  // BENAR
// atau: await nextTick() lalu baca DOM
```

### 11. State module scope / browser API saat SSR (Nuxt)

```js
export const userTheme = ref(localStorage.getItem('theme'))   // SALAH: bocor + mismatch
const userTheme = useState('theme', () => 'light')            // BENAR (+ useCookie)
onMounted(() => { userTheme.value = localStorage.getItem('theme') ?? 'light' })
```

## G. Quick Reference

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Signature (ringkas)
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
        ref(v)
      </code>
    </td>
    
    <td>
      <code>
        ref<T>(value: T): Ref<UnwrapRef<T>>
      </code>
    </td>
    
    <td>
      Default state; <code>
        .value
      </code>
      
       di script; auto-unwrap top-level template
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        reactive(o)
      </code>
    </td>
    
    <td>
      <code>
        reactive<T extends object>(target: T): UnwrapNestedRefs<T>
      </code>
    </td>
    
    <td>
      Proxy deep; tanpa reassign/destructure
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shallowRef(v)
      </code>
    </td>
    
    <td>
      <code>
        shallowRef<T>(value: T): ShallowRef<T>
      </code>
    </td>
    
    <td>
      Hanya <code>
        .value
      </code>
      
       yang di-track
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shallowReactive(o)
      </code>
    </td>
    
    <td>
      <code>
        shallowReactive<T extends object>(target: T): T
      </code>
    </td>
    
    <td>
      Hanya root-level; ref tak di-unwrap
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        triggerRef(r)
      </code>
    </td>
    
    <td>
      <code>
        triggerRef(ref: ShallowRef): void
      </code>
    </td>
    
    <td>
      Paksa trigger setelah mutasi dalam
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        readonly(o)
      </code>
    </td>
    
    <td>
      <code>
        readonly<T extends object>(target: T): DeepReadonly<...>
      </code>
    </td>
    
    <td>
      Deep read-only; mutasi → warning
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shallowReadonly(o)
      </code>
    </td>
    
    <td>
      <code>
        shallowReadonly<T extends object>(target: T): Readonly<T>
      </code>
    </td>
    
    <td>
      Read-only root-level saja
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toRaw(o)
      </code>
    </td>
    
    <td>
      <code>
        toRaw<T>(proxy: T): T
      </code>
    </td>
    
    <td>
      Objek asli (escape hatch)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        markRaw(o)
      </code>
    </td>
    
    <td>
      <code>
        markRaw<T extends object>(value: T): T
      </code>
    </td>
    
    <td>
      Tak akan pernah diproxy
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toRef(obj, key)
      </code>
    </td>
    
    <td>
      <code>
        toRef(object, key, defaultValue?): ToRef<T[K]>
      </code>
    </td>
    
    <td>
      Ref dua-arah; 3.3+ <code>
        toRef(() => x)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toRefs(o)
      </code>
    </td>
    
    <td>
      <code>
        toRefs<T extends object>(object): { [K]: ToRef<T[K]> }
      </code>
    </td>
    
    <td>
      Return composable; enumerable saat dipanggil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toValue(src)
      </code>
    </td>
    
    <td>
      <code>
        toValue<T>(source: T | Ref<T> | (() => T)): T
      </code>
    </td>
    
    <td>
      3.3+ — nilai/ref/getter → nilai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        unref(x)
      </code>
      
       / <code>
        isRef(x)
      </code>
    </td>
    
    <td>
      <code>
        unref(ref | T): T
      </code>
      
       / <code>
        isRef(r): r is Ref<T>
      </code>
    </td>
    
    <td>
      Sugar <code>
        isRef(x) ? x.value : x
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        customRef(f)
      </code>
    </td>
    
    <td>
      <code>
        customRef<T>((track, trigger) => { get, set }): Ref<T>
      </code>
    </td>
    
    <td>
      Kontrol manual (contoh debounce)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        computed(fn)
      </code>
    </td>
    
    <td>
      <code>
        computed<T>(getter): Readonly<Ref<Readonly<T>>>
      </code>
    </td>
    
    <td>
      Cache per dependency; side-effect free
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        computed(obj)
      </code>
    </td>
    
    <td>
      <code>
        computed<T>({ get, set }): Ref<T>
      </code>
    </td>
    
    <td>
      Writable; 3.4+ <code>
        get(oldValue)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watch(src, cb, opts)
      </code>
    </td>
    
    <td>
      <code>
        watch<T>(source | sources[], cb, options?): WatchHandle
      </code>
    </td>
    
    <td>
      Lazy; ref/getter/reactive/array
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watch
      </code>
      
       options
    </td>
    
    <td>
      <code>
        { immediate?, deep?: boolean|number, flush?, once?, onTrack?, onTrigger? }
      </code>
    </td>
    
    <td>
      <code>
        once
      </code>
      
       3.4+; <code>
        deep
      </code>
      
       angka 3.5+; default <code>
        'pre'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watchEffect(fn, opts)
      </code>
    </td>
    
    <td>
      <code>
        watchEffect(effect: (onCleanup) => void, options?): WatchHandle
      </code>
    </td>
    
    <td>
      Auto-track (sinkron saja); jalan langsung
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watchPostEffect
      </code>
      
       / <code>
        watchSyncEffect
      </code>
    </td>
    
    <td>
      alias <code>
        watchEffect
      </code>
      
       <code>
        flush: 'post'
      </code>
      
       / <code>
        'sync'
      </code>
    </td>
    
    <td>
      Setelah DOM / sinkron per mutasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onWatcherCleanup(fn, failSilently?)
      </code>
    </td>
    
    <td>
      3.5+
    </td>
    
    <td>
      Wajib dipanggil sinkron di dalam callback
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        WatchHandle
      </code>
    </td>
    
    <td>
      <code>
        (): void
      </code>
      
       + <code>
        stop()
      </code>
      
       + <code>
        pause()
      </code>
      
      /<code>
        resume()
      </code>
      
       (3.5+)
    </td>
    
    <td>
      Berhenti/jeda; tak ada <code>
        onStop()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        effectScope
      </code>
      
       / <code>
        onScopeDispose
      </code>
    </td>
    
    <td>
      <code>
        { run(fn), stop() }
      </code>
      
       / <code>
        fn, failSilently?
      </code>
    </td>
    
    <td>
      Batch stop computed + watcher; cleanup scope
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useState(key, init)
      </code>
    </td>
    
    <td>
      <code>
        useState<T>(key?, init?): Ref<T>
      </code>
      
       (Nuxt)
    </td>
    
    <td>
      SSR-friendly, shared via key, JSON-serializable
    </td>
  </tr>
</tbody>
</table>

## H. Best Practices

1. **Default ke ref()** — Rekomendasi resmi docs; `reactive()` hanya untuk objek grup tanpa reassign/destructure.
2. **.value di script, tanpa .value di template** — Aturan yang paling sering dilanggar.
3. **Pass ref, bukan .value, ke fungsi/composable** — Menjaga koneksi reaktivitas; bila input bisa nilai/ref/getter, normalisasi `toValue()`/`toRef()`.
4. **Derived state → computed** — Getter murni tanpa side effect; jangan mutasi hasilnya, ubah sumbernya.
5. **Side effect → watch/watchEffect** — `watch` untuk butuh `oldValue`/presisi/lazy; `watchEffect` untuk efek multi-dependensi.
6. **Bersihkan efek async** — `onCleanup` (argumen) atau `onWatcherCleanup()` (3.5+, sinkron) + `AbortController`/`clearTimeout` agar tak ada respons stale.
7. **Buat watcher sinkron di setup()** — Auto-stop saat unmount; bila asinkron, stop manual lewat handle.
8. **flush: 'post' untuk akses DOM, 'sync' hanya kasus mikro** — Default `'pre'` sudah batched dan aman untuk mayoritas kasus.
9. **Hindari deep watch pada data besar** — Getter per properti, `deep: <number>` (3.5+), `watchEffect`, atau `shallowRef` + `triggerRef`.
10. **Opt-out reaktivitas seperlunya** — `markRaw` untuk class instance pihak ketiga, `shallowRef` untuk hasil API besar, `readonly` untuk state dishare.
11. **Di Nuxt, state shared wajib useState** — Jangan `export const x = ref()` di module scope; nilai yang dirender harus dari sumber identik server/client agar bebas hydration mismatch.
12. **Composable non-komponen: effectScope + onScopeDispose** — Agar banyak computed/watcher berhenti bersama; test perilaku reaktivitas dengan Vitest, sesuai siklus di [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md).

## Sumber

Di-fetch sebelum menulis halaman ini:

- [https://vuejs.org/guide/essentials/reactivity-fundamentals.html](https://vuejs.org/guide/essentials/reactivity-fundamentals.html) — `ref()`, `reactive()`, deep reactivity, DOM update timing, methods, ref unwrapping caveats
- [https://vuejs.org/guide/essentials/computed.html](https://vuejs.org/guide/essentials/computed.html) — computed getter, caching vs methods, writable computed, previous value (3.4+), aturan side effect
- [https://vuejs.org/guide/essentials/watchers.html](https://vuejs.org/guide/essentials/watchers.html) — source types, deep/immediate/once, watchEffect, cleanup, flush timing, stopping
- [https://vuejs.org/api/reactivity-core.html](https://vuejs.org/api/reactivity-core.html) — signature `ref`, `computed`, `reactive`, `readonly`, `watch`, `watchEffect`, `watchPostEffect`, `watchSyncEffect`, `onWatcherCleanup`, `WatchHandle`
- [https://vuejs.org/api/reactivity-advanced.html](https://vuejs.org/api/reactivity-advanced.html) — `shallowRef`, `triggerRef`, `shallowReactive`, `shallowReadonly`, `toRaw`, `markRaw`, `customRef`, `effectScope`, `onScopeDispose`
- [https://vuejs.org/api/reactivity-utilities.html](https://vuejs.org/api/reactivity-utilities.html) — `isRef`, `unref`, `toRef`, `toValue`, `toRefs`, `isProxy`, `isReactive`, `isReadonly`, `isShallow`
- [https://vuejs.org/guide/extras/reactivity-transform.html](https://vuejs.org/guide/extras/reactivity-transform.html) — **Reactivity Transform dihapus di Vue 3.4** (`$ref`/`$()` hanya via Vue Macros)
- [https://nuxt.com/docs/4.x/getting-started/state-management](https://nuxt.com/docs/4.x/getting-started/state-management) — `useState` vs `ref`, shared state, serialisasi, Pinia
- [https://nuxt.com/docs/4.x/api/composables/use-state](https://nuxt.com/docs/4.x/api/composables/use-state) — signature `useState`, reserved name, `shallowRef`, troubleshooting payload
- [https://nuxt.com/docs/4.x/guide/best-practices/hydration](https://nuxt.com/docs/4.x/guide/best-practices/hydration) — penyebab & solusi hydration mismatch
Catatan URL: `https://vuejs.org/guide/essentials/reactivity-imports.html` mengembalikan **404** — halaman tersebut tidak ada; topik terkait (Reactivity Transform yang dihapus) ada di `/guide/extras/reactivity-transform` (sudah di-fetch, tercantum di atas).

## Related

- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — `onMounted` untuk init browser-only, `onBeforeUnmount` untuk stop stream/watcher
- [template-syntax](/concepts/learning/template-syntax) — auto-unwrap ref di template, ekspresi & directive
- [event-handling](/concepts/learning/event-handling) — handler `@click` yang memutasi ref, debounce event
- [props](/concepts/learning/props) — reactivity props, reactive props destructuring, `toRef(() => props.x)`
- [component-v-model](/concepts/learning/component-v-model) — `defineModel()` sebagai ref dua-arah dengan parent
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #9 & #10 dari 82 topik, praktik di AskVue
