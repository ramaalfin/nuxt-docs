# Options API vs Composition API

> 

## Options API vs Composition API

> **Urutan baca**: #42 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 7. API Styles (Tahap 2).
> Sebelumnya: #41 composition-api → [composition-api](/concepts/learning/composition-api) · Berikutnya: #43 api-calls → [data-fetching-patterns](/concepts/learning/data-fetching-patterns) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa Vue masih menyimpan Options API kalau Composition API lebih baru?**
Karena Options API tidak buruk — hanya berbeda titik ungkitnya. Untuk komponen
kecil, pengelompokan per-jenis (`data`, `methods`) justru ringkas dan mudah
dibaca. Vue bersikap progresif: tidak memaksa migrasi massal, tapi menyediakan
jalur inkremental (bahkan di Vue 2.7). Halaman ini membandingkan keduanya
jujur — termasuk kapan Options API tetap pilihan yang tepat, bukan hanya
"yang lama harus diganti".

Options API adalah gaya asli Vue: menulis komponen sebagai **objek opsi** terdeklarasi (`data`, `computed`, `methods`, `watch`, lifecycle, `props`, `emits`, ...) yang di-merge Vue menjadi component instance dengan `this` sebagai pusat akses. Composition API menulis logika yang sama sebagai **fungsi yang di-import**. Keduanya berjalan di atas **mesin reaktivitas yang sama** — pilihan gaya murni soal organisasi kode, reuse, dan tooling, bukan soal performa fundamental. Halaman ini: referensi lengkap Options API, empat fitur yang sama dalam dua gaya berdampingan, masalah mixins → solusi composables, kapan Options API tetap pilihan tepat, dan catatan Nuxt.

> **Catatan roadmap**: topik #42 di roadmap.sh/vue adalah **gap** pada kurikulum AskVue — Tahap 2 hanya membaca/memahami Options API lewat halaman ini, sedangkan **praktik kodenya ditunda ke Tahap 5** (Testing & Advanced Concepts), yaitu melalui 1 modul admin AskVue yang memang sengaja ditulis dengan Options API ([AskVue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md)). Jangan menghabiskan waktu berlatih Options API murni sekarang; kuasai dulu `<script setup>` (#41, [composition-api](/concepts/learning/composition-api)) sebagai gaya harian.

## A. Anatomi Options API

### `data()` — State Reaktif

```vue
<script>
export default {
  data() {
    return {
      count: 0,
      list: [],
      user: null        // placeholder untuk nilai yang belum tersedia
    }
  },
  created() {
    console.log(this.count)      // 1
    console.log(this.$data)      // { count: 0, list: [], user: null }
    console.log(this.count === this.$data.count)  // true — proxy
  }
}
</script>
```

Aturan (referensi `options-state`):

- `data` adalah **fungsi yang mengembalikan objek polos** — fungsi dipanggil per instance sehingga tiap instance punya salinan state sendiri.
- Objek yang kamu kembalikan dari `data()` akan Vue ubah jadi **reaktif**. Vue akan memantau setiap properti di dalamnya: jika nilainya berubah, Vue tahu dan akan memperbarui tampilan komponen. Karena Vue hanya memantau properti yang sudah ada sejak awal, **kamu wajib menuliskan semua properti top-level di dalam objek data()**. Jika ada properti yang nilainya belum diketahui (misalnya masih menunggu data dari API), tetap tulis propertinya dengan nilai `null` atau `undefined` dulu sebagai penanda, agar Vue tahu bahwa properti itu memang ada dan harus diikutkan dalam sistem reaktivitas.
- Penambahan properti baru ke `this.$data` dimungkinkan tapi **tidak disarankan** — deklarasikan sejak awal di `data()`.
- Properti ber-prefix `_` atau `$` **tidak di-proxy** ke instance (bentrok dengan API internal Vue) → akses manual `this.$data._x`.
- Jangan kembalikan objek ber-state sendiri (browser API, objek prototype) — hanya plain object state.
- Arrow function pada `data` membuat `this` bukan instance; gunakan argumen pertama: `data: (vm) => ({ a: vm.myProp })`.

### `computed` — Derived State (Cached)

```js
export default {
  data: () => ({ a: 1 }),        // arrow: pakai vm sebagai argumen pertama
  computed: {
    aDouble() { return this.a * 2 },                 // getter-only
    aPlus: {
      get() { return this.a + 1 },
      set(v) { this.a = v - 1 }                      // writable
    }
  }
}
```

- `this` otomatis ter-bind ke instance; getter **cached per dependency** — berbeda method yang dijalankan tiap render.
- Arrow function kehilangan `this` → pola resmi: `aDouble: (vm) => vm.a * 2`.
- Sejak 3.4, getter menerima nilai sebelumnya sebagai argumen terakhir: `alwaysSmall(_, previous)`.
- Getter wajib bebas side effect — detail & bandingkan dengan method ada di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

### `methods` — Aksi

```js
export default {
  data() { return { a: 1 } },
  methods: {
    plus() { this.a++ }
  },
  created() {
    this.plus()                 // this.a → 2
    const fn = this.plus        // tetap ter-bind saat dilewatkan
    fn()                        // this.a → 3
  }
}
```

Semua method ter-bind `this`-nya **bahkan saat di-pass-around**. Hindari arrow function saat deklarasi method — `this` tidak akan menunjuk instance.

### `watch` — Reaksi Perubahan

```js
export default {
  data() { return { a: 1, b: 2, c: { d: 4 }, e: 5, f: 6 } },
  watch: {
    a(val, oldVal) { /* top-level property */ },
    b: 'someMethod',                            // nama method
    c: { handler(v, o) { /* ... */ }, deep: true },
    'c.d'(val, oldVal) { /* dot path sederhana */ },
    e: { handler(v) { /* ... */ }, immediate: true },
    f: [ 'handle1', function handle2(v, o) { /* ... */ } ]   // array callback
  }
}
```

<table>
<thead>
  <tr>
    <th>
      Bentuk key/value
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
        key: fn
      </code>
    </td>
    
    <td>
      Callback langsung, terima <code>
        (newValue, oldValue)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        key: 'methodName'
      </code>
    </td>
    
    <td>
      Memakai method yang sudah dideklarasikan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        key: 'a.b.c'
      </code>
    </td>
    
    <td>
      Dot-delimited path — <strong>
        hanya path, tanpa ekspresi kompleks
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        { handler, immediate }
      </code>
    </td>
    
    <td>
      Jalan saat watcher dibuat; <code>
        oldValue
      </code>
      
       pertama <code>
        undefined
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        { handler, deep: true }
      </code>
    </td>
    
    <td>
      Traverse nested; <code>
        newValue === oldValue
      </code>
      
       saat mutasi nested
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        { handler, flush }
      </code>
    </td>
    
    <td>
      <code>
        'pre'
      </code>
      
       (default) / <code>
        'post'
      </code>
      
       / <code>
        'sync'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        [cb1, cb2]
      </code>
    </td>
    
    <td>
      Beberapa callback, dipanggil berurutan
    </td>
  </tr>
  
  <tr>
    <td>
      Sumber kompleks
    </td>
    
    <td>
      Pakai <code>
        this.$watch(source, cb, opts)
      </code>
      
       (imperatif)
    </td>
  </tr>
</tbody>
</table>

Arrow function pada watch callback kehilangan `this` — jangan dipakai.

### Lifecycle

```js
export default {
  beforeCreate() {},  created() {},
  beforeMount() {},   mounted() {},
  beforeUpdate() {},  updated() {},
  beforeUnmount() {}, unmounted() {},
  errorCaptured(err, instance, info) { return false },  // hentikan propagasi
  activated() {},     deactivated() {},                 // <KeepAlive>
  renderTracked(e) {}, renderTriggered(e) {},           // dev-only
  async serverPrefetch() { this.data = await fetchOnServer() }  // SSR
}
```

- `setup()` (Composition) dipanggil **sebelum semua hook ini, termasuk beforeCreate**.
- **SSR**: `beforeMount`, `mounted`, `beforeUpdate`, `updated`, `beforeUnmount`, `unmounted`, `activated`/`deactivated`, `renderTracked`/`renderTriggered` **tidak dipanggil di server**; `created`/`beforeCreate` jalan di server.
- `serverPrefetch()`: hanya di SSR; jika return Promise, server menunggu sebelum render — pasangan `mounted()` yang fetch di client bila data belum ada.
- **Jangan mutate state di updated** → peringatan resmi: berpotensi infinite update loop.
- `errorCaptured` menerima `(err, instance, info)`, bisa return `false` untuk menghentikan error; error tetap dikirim ke `app.config.errorHandler` kecuali di-`false`-kan.
- Peta lengkap fungsi `onXxx` setara: [lifecycle-hooks](/concepts/learning/lifecycle-hooks).

### Deklarasi `props`, `emits`, `slots`, `expose`

```js
export default {
  props: ['size'],                              // bentuk sederhana
  props: {
    age: { type: Number, default: 0, required: true,
           validator: (v) => v >= 0 }
  },
  emits: ['check'],
  emits: { submit: (payload) => !!(payload.email && payload.password) },
  expose: ['publicMethod'],                     // hanya ini yang terlihat parent
  slots: {},                                    // slot dipakai via $slots / template
  methods: {
    fire() { this.$emit('check') }
  }
}
```

- `props`: array string **atau** object dengan `type`/`default`/`required`/`validator`; `type: Boolean` mempengaruhi casting (boolean casting); object/array default wajib **fungsi**.
- `emits`: menandai event sebagai **component event** — listener-nya dihapus dari `$attrs` sehingga tidak ikut fall-through ke root element (lihat [fallthrough-attributes](/concepts/learning/fallthrough-attributes) dan [component-events](/concepts/learning/component-events)).
- `slots`: diakses `this.$slots` (non-reactive object) atau lewat `<slot>`/`v-slot` di template (lihat [slots](/concepts/learning/slots)).
- `expose: ['a']`: membatasi property publik saat diakses parent via template ref/`$parent`; built-in property tidak difilter.
- Composition counterpart: `defineProps<T>()`, `defineEmits<T>()`, `defineExpose()` — lihat [composition-api](/concepts/learning/composition-api) bagian D.

### Instance Members: `$refs`, `$el`, `$nextTick`, `$watch`, `$data`, `$props`

```vue
<template>
  <input ref="username" />
  <Child ref="child" />
</template>
<script>
export default {
  data() { return { text: '' } },
  mounted() {
    // $refs: terisi SETELAH mount — elemen DOM atau instance komponen
    this.$refs.username.focus()
    this.$refs.child.somePublicMethod()     // exposed method child

    // $el: root DOM node komponen (bisa undefined untuk komponen tanpa root sendiri)
    console.log(this.$el)

    // $nextTick: tunggu update DOM selesai (mutasi state tidak sinkron ke DOM)
    this.text = 'baru'
    this.$nextTick(() => {
      console.log(this.$el.textContent)     // sudah menampilkan 'baru'
    })
    // atau: await this.$nextTick()

    // $watch imperatif: sumber kompleks yang tak bisa ditulis sebagai key string
    const unwatch = this.$watch(
      () => this.text.trim(),               // getter seperti watch Composition
      (v) => console.log('trimmed:', v),
      { immediate: true }
    )
    unwatch()                                // hentikan watcher → best practice: stop di unmounted()

    // $data & $props: akses eksplisit ke objek data & props
    console.log(this.$data.text, this.$props.size)
  },
  unmounted() { this.$watch /* handle sudah di-stop manual bila disimpan */ }
}
</script>
```

Poin perilaku:

- **$refs diisi setelah mount** — membaca di `created`/`data` menghasilkan `undefined`; jangan jadikan sumber state (data harus reaktif, bukan DOM).
- **Method child via $refs** hanya yang diekspos — di `<script setup>` child, `defineExpose()` membatasi; di Options API child, opsi `expose`.
- **$nextTick()** mengembalikan Promise (bisa `await`); `nextTick` juga tersedia sebagai import `import { nextTick } from 'vue'` — mutasi state → DOM di-batch sampai tick berikutnya (lihat [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
- **$watch** mengembalikan fungsi unwatch — mirip `watch()` Composition, tapi harus dibuat sinkron di hook setelah instance siap (`created` ke atas) dan **wajib di-stop manual** bila komponen bisa hidup lama.
- Alternatif Composition: `useTemplateRef()` (3.5+) / `ref()` untuk `$refs`, `nextTick()` import untuk `$nextTick`, `watch()` untuk `$watch` — tanpa `this` sama sekali.

### `provide` / `inject` (Opsi)

```js
const s = Symbol()
export default {
  provide: { foo: 'foo', [s]: 'bar' },
  provide() { return { msg: this.msg } },   // per-instance, TAPI tidak reactive
  inject: ['foo'],
  inject: {
    bar: { from: 'foo', default: 'fallback' },
    list: { default: () => [1, 2, 3] }      // objek/array → factory
  }
}
```

- Binding `inject` **tidak reactive** (by design); properti **di dalam** objek reactive yang di-inject tetap reactive.
- `provide() { return { msg: this.msg } }` menyalin nilai saat itu juga — **tidak** mengikuti perubahan berikutnya; sediakan ref/reactive object agar reaktif (atau pakai `provide()` di `setup()`, lihat [provide-inject](/concepts/learning/provide-inject)).
- `extends` mirip mixins (diperlakukan sebagai mixin pertama) tapi untuk inheritance; **tidak meng-merge setup()** — dengan Composition API, docs menyarankan "compose over inheritance" → composable.

### `mixins` — Reuse Gaya Lama

```js
const baseMixin = {
  created() { console.log(1) },
  data() { return { shared: 'dari mixin' } }
}
export default {
  mixins: [baseMixin],
  created() { console.log(2) }
}
// output: 1 lalu 2 — hook mixin selalu lebih dulu
```

`mixins` menerima array objek opsi; semua opsi di-merge dengan **merge strategy** masing-masing. Warning resmi docs: meski didukung, **composable kini pendekatan yang dipilih** untuk reuse antar komponen; mixins dipertahankan demi migrasi/familiaritas. Detail masalahnya di bagian E.

## B. Di Balik Layar: Bagaimana Options API Bekerja

Pemahaman mekanisme internal menjelaskan kenapa `this` ada, kenapa arrow function berbahaya, dan kenapa Composition API bisa lebih ringan:

1. **Merge** — saat komponen dibuat, Vue menggabungkan objek opsi dengan **merge strategy** per opsi: `mixins`/`extends` di-merge lebih dulu (berurutan), lalu opsi komponen sendiri menang untuk key yang bertabrakan; lifecycle hooks di-*concat* (mixin dulu, komponen terakhir).
2. **Instansiasi** — `data()` dipanggil (sekali per instance), hasilnya dibungkus **reactive Proxy**; `computed` dikompilasi jadi getter/setter ber-cache; `methods` di-**bind** ke instance (itulah kenapa method tetap punya `this` yang benar saat di-pass sebagai callback — bind tidak mempan pada arrow function yang sudah meng-capture `this` lingkup lain).
3. **Public instance proxy** — Vue membuat proxy yang menyalurkan akses `this.xxx` ke props/data/computed/methods/`$`-members. Setiap `this.count` = dua lompatan (proxy → sumber), itulah "overhead" kecil yang dihilangkan `<script setup>` (template dikompilasi inline, variabel diakses langsung).
4. **Render effect** — state reactive yang dibaca saat render diregistrasikan sebagai dependensi; mutasi memicu re-render terbatas. Mesin reaktivitas ini **identik** untuk kedua gaya API.

Konsekuensi nyata: properti yang tidak ada di `data()` sejak awal tidak ikut ter-proxy dengan benar (pitfall #2), dan performa runtime keduanya setara untuk semua kasus praktis — pilihan gaya soal ergonomi, bukan kecepatan.

## C. Semantik `this` dan Merge Strategy

`this` adalah **proxy component public instance**: props, data, computed, methods, `$data`, `$props`, `$emit`, `$refs`, `$el`, `$nextTick`, `$watch`, dll. — termasuk ref yang di-expose `setup()` (ter-unwrap).

<table>
<thead>
  <tr>
    <th>
      Konteks
    </th>
    
    <th>
      <code>
        this
      </code>
      
       tersedia?
    </th>
    
    <th>
      Solusi bila tidak
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        data()
      </code>
      
      , <code>
        computed
      </code>
      
       (fungsi biasa), <code>
        methods
      </code>
      
      , watch callback
    </td>
    
    <td>
      Ya, otomatis
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Method yang di-pass ke pihak lain
    </td>
    
    <td>
      Ya (ter-bind)
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Arrow function di <code>
        methods
      </code>
      
      /<code>
        computed
      </code>
      
      /<code>
        watch
      </code>
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
    </td>
    
    <td>
      Fungsi biasa, atau argumen <code>
        (vm) =>
      </code>
      
       (resmi untuk <code>
        data
      </code>
      
      /<code>
        computed
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        setup()
      </code>
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
      
       (<code>
        undefined
      </code>
      
      )
    </td>
    
    <td>
      Argumen <code>
        props
      </code>
      
      , context <code>
        { emit, attrs, slots, expose }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Direktif/middleware pihak ketiga yang memanggil dengan <code>
        this
      </code>
      
       lain
    </td>
    
    <td>
      Bind ulang manual
    </td>
    
    <td>
      <code>
        vm.method.bind(vm)
      </code>
    </td>
  </tr>
</tbody>
</table>

**Merge strategy (urutan eksekusi & menang):**

<table>
<thead>
  <tr>
    <th>
      Opsi
    </th>
    
    <th>
      Strategi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Lifecycle hooks (<code>
        created
      </code>
      
      , <code>
        mounted
      </code>
      
      , ...)
    </td>
    
    <td>
      <strong>
        Concat
      </strong>
      
      : hook <code>
        extends
      </code>
      
       → tiap <code>
        mixin
      </code>
      
       berurutan → hook komponen sendiri terakhir
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        data
      </code>
      
      , <code>
        computed
      </code>
      
      , <code>
        methods
      </code>
    </td>
    
    <td>
      <strong>
        Merge per key
      </strong>
      
      ; bila tabrakan, milik <strong>
        komponen menang
      </strong>
      
       atas mixin
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        props
      </code>
      
       / <code>
        emits
      </code>
      
       / <code>
        mixins
      </code>
    </td>
    
    <td>
      Concat/union
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watch
      </code>
    </td>
    
    <td>
      Concat (callback bisa berupa array)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        extends
      </code>
    </td>
    
    <td>
      Diperlakukan sebagai mixin pertama
    </td>
  </tr>
</tbody>
</table>

Konsekuensi: komponen tidak pernah tahu dari mana properti datangnya bila memakai banyak mixin — akar dari masalah mixins (bagian E).

## D. Fitur yang Sama dalam Dua Gaya

### Pasangan 1 — Counter + Computed

```vue
<!-- Options API -->
<script>
export default {
  data() { return { count: 0, step: 1 } },
  computed: {
    double() { return this.count * 2 },
    label() { return `${this.count} (x2 = ${this.double})` },
    isZero: {
      get() { return this.count === 0 },
      set(v) { if (v) this.count = 0 }
    }
  },
  methods: { increment() { this.count += this.step } }
}
</script>
<template>
  <p>{{ label }}</p>
  <button @click="increment">+{{ step }}</button>
</template>
```

```vue
<!-- Composition API -->
<script setup>
import { ref, computed } from 'vue'
const count = ref(0)
const step = ref(1)
const double = computed(() => count.value * 2)
const label = computed(() => `${count.value} (x2 = ${double.value})`)
const isZero = computed({
  get: () => count.value === 0,
  set: (v) => { if (v) count.value = 0 }
})
function increment() { count.value += step.value }
</script>
<template>
  <p>{{ label }}</p>
  <button @click="increment">+{{ step }}</button>
</template>
```

Catatan: perilaku identik; bedanya eksposur (return/opsi vs otomatis), akses (`this.x` vs `x.value` di script), dan keterbacaan saat state tumbuh.

### Pasangan 2 — Watcher

```js
// Options API
export default {
  data() { return { question: '' } },
  watch: {
    question: {
      handler(newQ, oldQ) { this.answer = this.lookup(newQ) },
      immediate: true
    },
    'profile.id'(id) { this.load(id) },     // dot path
    deepSource: { handler(v) { /* ... */ }, deep: true }
  },
  created() {
    this.$watch(() => this.query.trim(), (q) => { /* sumber kompleks */ })
  }
}
```

```js
// Composition API
watch(question, (newQ, oldQ) => { answer.value = lookup(newQ) }, { immediate: true })
watch(() => profile.value.id, (id) => load(id))               // getter eksplisit
watch(deepSource, (v) => { /* ... */ }, { deep: true })
watch(() => query.value.trim(), (q) => { /* sama dengan $watch */ })
watchEffect(() => { /* auto-track, jalan langsung */ })
```

Options API hanya punya `watch` (path string tanpa ekspresi + `$watch` imperatif); Composition API menambah `watchEffect` (auto-dependency) dan kontrol `flush`/`once`/cleanup per-watcher. Semua opsi `immediate`/`deep`/`flush` identik.

### Pasangan 3 — Async Fetch di Lifecycle

```js
// Options API — fetch saat created + re-fetch saat prop berubah
export default {
  props: { id: { type: Number, required: true } },
  data() { return { post: null, loading: false, error: null } },
  async created() { await this.fetchPost() },
  watch: { id() { this.fetchPost() } },
  methods: {
    async fetchPost() {
      this.loading = true; this.error = null
      try {
        this.post = await fetch(`/api/posts/${this.id}`).then(r => r.json())
      } catch (e) { this.error = e }
      finally { this.loading = false }
    }
  }
}
```

```js
// Composition API — sama, dengan cleanup + guard race
const props = defineProps({ id: { type: Number, required: true } })
const post = ref(null), loading = ref(false), error = ref(null)
const fetchPost = async () => {
  loading.value = true; error.value = null
  try { post.value = await fetch(`/api/posts/${props.id}`).then(r => r.json()) }
  catch (e) { error.value = e }
  finally { loading.value = false }
}
onMounted(fetchPost)
watch(() => props.id, fetchPost)          // atau langsung: watchEffect(fetchPost)
// versi composable: const { data, pending, error } = useFetch(() => `/api/posts/${props.id}`)
```

Di Nuxt, kedua gaya memakai `useFetch`/`useAsyncData` (auto-import) — di Options API tetap dipanggil dari `setup()`/`created` yang punya konteks.

### Pasangan 4 — State Shared: Mixins vs Composables

```js
// Options API — mixin
const themeMixin = {
  data() { return { theme: 'light' } },
  created() { document.documentElement.dataset.theme = this.theme },
  methods: {
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      document.documentElement.dataset.theme = this.theme
    }
  }
}
export default { mixins: [themeMixin], methods: { report() { console.log(this.theme) } } }
```

```js
// Composition API — composable (kontrak eksplisit lewat return)
// composables/useTheme.js
import { ref, watchEffect } from 'vue'
export function useTheme() {
  const theme = ref('light')
  function toggleTheme() { theme.value = theme.value === 'light' ? 'dark' : 'light' }
  watchEffect(() => { document.documentElement.dataset.theme = theme.value })
  return { theme, toggleTheme }          // sumber properti jelas dari return
}
// komponen
const { theme, toggleTheme } = useTheme()   // rename bebas: const { theme: t } = useTheme()
```

```js
// Nuxt 4 — shared & SSR-safe
export const useTheme = () => useState('theme', () => 'light')
```

Composable menang di tiga hal: **sumber properti jelas** (return), **tanpa tabrakan namespace** (bisa rename saat destructure), dan **komunikasi eksplisit** (return composable A dijadikan argumen composable B) — persis tiga cacat mixins.

## E. Masalah Mixins → Solusi Composables

Tiga cacat resmi mixins (dokumen Composables):

1. **Sumber properti tidak jelas** — dengan banyak mixins, tak terlihat `this.xxx` datang dari mixin mana; mustahil melacak implementasi tanpa membuka semua mixin.
2. **Tabrakan namespace** — dua mixin penulis berbeda bisa mendaftarkan key yang sama; milik komponen menang, milik mixin terakhir menang → perilaku sunyi tanpa error.

```js
const analytics = { data() { return { user: null } } }   // mixin A
const auth = { data() { return { user: 'anon' } } }      // mixin B
export default {
  mixins: [analytics, auth],
  created() { console.log(this.user) }   // 'anon' — analytics tertimpa tanpa peringatan
}
// Composable: const { user: authUser } = useAuth() → rename, tabrakan tak mungkin
```

1. **Komunikasi antar-mixin implicit** — mixin yang saling butuh harus memakai key bersama → coupling tersembunyi. Composable: nilai return composable pertama di-pass sebagai argumen composable kedua — seperti fungsi biasa.

Rekomendasi docs: mixins **tidak lagi direkomendasikan** di Vue 3, dipertahankan untuk migrasi/familiaritas; `extends` juga tidak direkomendasikan bersama Composition API (tak meng-merge `setup()`).

## F. TypeScript di Options API

```ts
import { defineComponent } from 'vue'
export default defineComponent({
  props: { message: String },
  setup(props) { props.message /* string | undefined */ }
})
```

- Inferensi Options API membutuhkan `defineComponent()` (tanpa itu, tipe opsi hilang) dan — menurut FAQ — "type gymnastics yang sangat rumit" di dalam core (`componentPublicInstance`), dan **tetap bisa patah pada mixins dan dependency injection**.
- `props` kompleks perlu `PropType<T>` (`Object as PropType<Book>`); `data`/`computed`/`methods` butuh utilitas tipe `this` agar `this.x` ter-inferensi.
- Class API (`vue-class-component`) dulu jadi jalan keluar TS, tapi bergantung decorators (saat Vue 3 dibuat masih proposal tahap 2) dan menderita batasan organisasi/reuse yang sama → **Vue 3 tidak lagi merekomendasikan Class API**; Composition API menang karena berbasis variable/fungsi biasa yang alami bagi TS (lihat [composition-api](/concepts/learning/composition-api) bagian D untuk `defineProps<T>`/`defineEmits<T>`).
- Praktis: proyek TS modern = Composition API; Options API masih bisa TS asalkan `defineComponent` + disiplin tipe. Rincian ergonomi TS Options API (`PropType`, emits validator, computed type annotation, augmentasi `ComponentCustomProperties`/`ComponentCustomOptions`): [https://vuejs.org/guide/typescript/options-api](https://vuejs.org/guide/typescript/options-api).

## G. Strategi Migrasi Incremental (Dua API dalam Satu App)

FAQ resmi membolehkan — dan kadang merekomendasikan — **kedua gaya dalam satu codebase**; kuncinya adalah menjadwalkan migrasi per komponen, bukan per blok kode:

<table>
<thead>
  <tr>
    <th>
      Langkah
    </th>
    
    <th>
      Aksi
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      0. Baseline
    </td>
    
    <td>
      Pastikan semua test lulus sebelum mulai
    </td>
    
    <td>
      Vitest + Testing Library (seksi 13b. Testing di <a href="https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md" rel="nofollow">
        askvue-vue-roadmap
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      1. Komponen baru
    </td>
    
    <td>
      Tulis <code>
        <script setup>
      </code>
      
       sejak awal
    </td>
    
    <td>
      Jangan menulis gaya baru dengan opsi lama
    </td>
  </tr>
  
  <tr>
    <td>
      2. Jembatani library
    </td>
    
    <td>
      Komponen Options API yang perlu composable/library Composition → tambah opsi <code>
        setup()
      </code>
    </td>
    
    <td>
      Pola resmi yang direkomendasikan FAQ untuk integrasi
    </td>
  </tr>
  
  <tr>
    <td>
      3. Ekstrak logika
    </td>
    
    <td>
      Pindahkan blok fitur dari <code>
        data
      </code>
      
      /<code>
        methods
      </code>
      
      /<code>
        computed
      </code>
      
      /<code>
        watch
      </code>
      
       ke composable, hook <code>
        onXxx
      </code>
    </td>
    
    <td>
      Satu concern per migrasi; komponen tetap Options API di bagian lain
    </td>
  </tr>
  
  <tr>
    <td>
      4. Konversi penuh
    </td>
    
    <td>
      Ubah <code>
        <script>
      </code>
      
       → <code>
        <script setup>
      </code>
      
      : <code>
        data()
      </code>
      
       → <code>
        ref
      </code>
      
      , <code>
        computed:
      </code>
      
       → <code>
        computed()
      </code>
      
      , <code>
        methods
      </code>
      
       → fungsi biasa, <code>
        watch:
      </code>
      
       → <code>
        watch()
      </code>
      
      , <code>
        this.x
      </code>
      
       → <code>
        x.value
      </code>
    </td>
    
    <td>
      <code>
        props
      </code>
      
      /<code>
        emits
      </code>
      
       pindah ke <code>
        defineProps
      </code>
      
      /<code>
        defineEmits
      </code>
      
       (atau tetap opsi)
    </td>
  </tr>
  
  <tr>
    <td>
      5. Rapikan
    </td>
    
    <td>
      Hapus <code>
        setup()
      </code>
      
       opsi; set <code>
        __VUE_OPTIONS_API__: false
      </code>
      
       bila yakin tak ada lagi
    </td>
    
    <td>
      Flag berdampak juga ke dependency — uji dulu
    </td>
  </tr>
</tbody>
</table>

Aturan lantai:

- **Satu komponen, satu gaya** untuk logika inti; campur hanya di batas `props`/`emits`/`name` (tetap opsi).
- Migrasi boleh **dihentikan kapan saja** di tengah — kedua gaya sah bersamaan; jangan big-bang rewrite.
- Di Nuxt: `defineNuxtComponent` dibutuhkan untuk komponen non-SFC bergaya opsi yang memakai composable kontekstual (bagian I).

## H. Kapan Options API Masih Pilihan Tepat

FAQ resmi: **Options API tidak akan di-deprecate** — bagian integral Vue. Alasan memakainya:

<table>
<thead>
  <tr>
    <th>
      Skenario
    </th>
    
    <th>
      Kenapa Options API masuk akal
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Komponen kecil / sedikit concern
    </td>
    
    <td>
      Banyak manfaat Composition API baru terasa di proyek besar; opsi sudah cukup & lebih ringkas
    </td>
  </tr>
  
  <tr>
    <td>
      Tim besar dengan template sederhana
    </td>
    
    <td>
      "Rel panduan" menurunkan mental overhead & memaksa konsistensi struktur
    </td>
  </tr>
  
  <tr>
    <td>
      Migrasi bertahap Vue 2 → 3
    </td>
    
    <td>
      Kode lama tetap jalan tanpa rewrite; adopsi Composition per komponen
    </td>
  </tr>
  
  <tr>
    <td>
      Code generator / low-code / template engine
    </td>
    
    <td>
      Mudah dihasilkan sebagai objek opsi terdeklarasi
    </td>
  </tr>
  
  <tr>
    <td>
      Legacy Vue 2 / codebase turunan
    </td>
    
    <td>
      Kenalan dulu dengan opsi; perpindahan bisa nanti
    </td>
  </tr>
  
  <tr>
    <td>
      Dokumentasi & tutorial pemula
    </td>
    
    <td>
      Banyak materi (Vue 2 era) mengajarkan Options API lebih dulu
    </td>
  </tr>
  
  <tr>
    <td>
      Integrasi paksa library Composition
    </td>
    
    <td>
      Campur: komponen Options + <code>
        setup()
      </code>
      
       untuk fitur baru (disarankan FAQ hanya untuk kasus ini)
    </td>
  </tr>
</tbody>
</table>

Aturan main: **satu app boleh keduanya**; pilih per codebase/komponen, bukan berpindah-pindah per blok kode dalam satu concern.

## I. Catatan Nuxt 4

- **Options API berjalan normal di Nuxt** — semua opsi & perilaku Vue di atas berlaku; komponen halaman bisa ditulis `<script>` biasa dengan opsi.
- **Plugins & middleware bergaya opsi**: `nuxt.config.ts` adalah objek opsi; plugin via `defineNuxtPlugin` boleh berupa fungsi atau **mengembalikan objek opsi** (`name`, `enforce`, `dependsOn`, `setup`); route middleware dideklarasikan sebagai fungsi di `app/middleware/` — pola deklaratif mirip Options API meski bukan `export default { ... }` ala SFC.
- **defineNuxtComponent** untuk komponen/halaman bergaya opsi: dibutuhkan (vs `defineComponent`) ketika komponen non-SFC memakai composable kontekstual Nuxt agar **konteks tetap sinkron setelah await di setup()**; juga memungkinkan kunci gaya-opsi ala Nuxt (mis. `head`, `middleware`, `layout`) pada komponen yang tidak memakai `<script setup>`.
- **Auto-imports berlaku untuk kedua gaya**: `ref`/`computed`/`useFetch` tersedia tanpa import di `<script>` Options API juga; import eksplisit dari `vue`/`#imports` tetap valid (lihat Sumber).
- **State shared**: pola `useState` (SSR-friendly) dipanggil dari `setup()` mana pun — di Options API: `setup() { const c = useState('counter', () => 0); return { c } }`. Jangan `export const ref()` module-scope (bocor antar request).
- **TypeScript**: `nuxt typecheck` / `typescript.typeCheck: true`; type di `.nuxt/` + project references; strict aktif saat type-check aktif.

## J. Pitfall / Kesalahan Umum

### 1. Arrow function → `this` hilang

```js
export default {
  methods: {
    increment: () => { this.count++ }   // SALAH: this bukan instance (bisa ReferenceError/global)
  },
  watch: { q: (v) => this.load(v) }     // SALAH: this salah
}
```

Fix: fungsi biasa `increment() { this.count++ }`; khusus `data`/`computed` pola resmi pakai argumen `vm`: `computed: { double: (vm) => vm.a * 2 }`.

### 2. Menambah properti reactive tanpa mendeklarasikan di `data()`

```js
export default {
  created() {
    this.extra = 1                 // SALAH: tak masuk data() → tak ter-track (kebiasaan Vue 2 / Vue.set era)
  },
  data() { return { extra: null } }   // BENAR: deklarasikan dengan placeholder
}
```

Di Vue 3, properti baru yang dimutasi **lewat proxy reactive** terdeteksi (perbaikan atas `Object.defineProperty`), tapi yang ditambahkan langsung ke `this` di luar `data()` tetap bukan bagian state reaktif. Selalu deklarasikan semua di `data()`.

### 3. Tabrakan nama mixin

```js
const a = { methods: { save() { /* analitik */ } } }
const b = { methods: { save() { /* autosave */ } } }
export default { mixins: [a, b], created() { this.save() } }  // b menang, a tersembunyi
```

Fix: pakai composable + rename saat destructure, atau beri prefix nama mixin.

### 4. Salah urutan eksekusi (merge strategy)

```js
export default {
  mixins: [{ created() { console.log('mixin') } }],
  created() { console.log('komponen') }
}
// mixin → komponen (SELALU; hook mixin lebih dulu), bukan sebaliknya
```

Fix: jangan asumsikan hook sendiri jalan pertama; logika inisialisasi bergantung urutan → pindahkan ke composable dengan urutan eksplisit.

### 5. `data` sebagai objek literal, bukan fungsi

```js
export default { data: { count: 0 } }    // SALAH utk komponen: state bisa dipakai bersama
export default { data() { return { count: 0 } } }   // BENAR: salinan per instance
```

### 6. Memakai method untuk nilai turunan (vs computed)

```js
export default {
  methods: { totalPrice() { return this.items.reduce((s, i) => s + i.price, 0) } }
  // template: {{ totalPrice() }} → dihitung ulang SETIAP render, tanpa cache
}
export default {
  computed: { totalPrice() { return this.items.reduce((s, i) => s + i.price, 0) } }
  // {{ totalPrice }} → cached, re-evaluate hanya saat items berubah
}
```

Fix: derived value → `computed`; method untuk aksi/handler murah (rincian di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).

### 7. Key `watch` berupa ekspresi kompleks

```js
watch: { 'this.query.trim()': fn }        // SALAH: hanya dot-path didukung
watch: { 'query.trim()': fn }             // SALAH juga
created() { this.$watch(() => this.query.trim(), fn) }   // BENAR: getter
```

### 8. Mutate state di hook `updated`

```js
updated() { this.tick++ }   // SALAH: memicu update lagi → infinite loop (peringatan docs)
```

Fix: reaksi per state spesifik → `watch`; akses DOM setelah update → `this.$nextTick()`.

### 9. Properti `_` / `$` tidak ter-proxy

```js
data() { return { _secret: 1 } }
created() { console.log(this._secret) }          // undefined
console.log(this.$data._secret)                  // 1 — akses via $data
```

Fix: jangan pakai prefix `_`/`$` untuk data sendiri (reserved untuk internal Vue).

### 10. `provide()` dengan nilai snapshot non-reactive

```js
export default {
  data() { return { msg: 'halo' } },
  provide() { return { msg: this.msg } }   // child selalu 'halo', tak ikut berubah
}
// BENAR: provide ref/reactive object, atau provide() dari setup():
provide('msg', toRef(this, 'msg'))  // atau di Composition: provide('msg', msg)
```

Detail pola reactive provide/inject: [provide-inject](/concepts/learning/provide-inject).

## K. Perbandingan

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
      Organisasi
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
      
      /<code>
        watch
      </code>
      
      )
    </td>
    
    <td>
      Per logical concern (terkolokasi)
    </td>
  </tr>
  
  <tr>
    <td>
      Reuse
    </td>
    
    <td>
      Mixins / <code>
        extends
      </code>
      
       — sumber tak jelas, tabrakan, coupling implicit
    </td>
    
    <td>
      Composables — eksplisit, rename-able, komposisi fungsi
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      Butuh <code>
        defineComponent
      </code>
      
      ; inferensi rumit; patah di mixins/inject
    </td>
    
    <td>
      Inferensi penuh; kode TS ≈ JS
    </td>
  </tr>
  
  <tr>
    <td>
      Readability kecil
    </td>
    
    <td>
      Sangat tinggi (struktur baku)
    </td>
    
    <td>
      Sedang (butuh disiplin)
    </td>
  </tr>
  
  <tr>
    <td>
      Readability besar
    </td>
    
    <td>
      Concern terpencar → scroll & susah refactor
    </td>
    
    <td>
      Concern berblok → navigasi mudah
    </td>
  </tr>
  
  <tr>
    <td>
      Learning curve
    </td>
    
    <td>
      Rendah (rel panduan)
    </td>
    
    <td>
      Lebih tinggi (ref, <code>
        .value
      </code>
      
      , hook)
    </td>
  </tr>
  
  <tr>
    <td>
      Boilerplate
    </td>
    
    <td>
      Rendah
    </td>
    
    <td>
      Sedikit (import + hook manual); <code>
        <script setup>
      </code>
      
       meminimalkan
    </td>
  </tr>
  
  <tr>
    <td>
      Performance runtime
    </td>
    
    <td>
      Akses via instance proxy
    </td>
    
    <td>
      Template inline di scope script; minify lebih baik
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        this
      </code>
    </td>
    
    <td>
      Penuh (<code>
        $emit
      </code>
      
      , <code>
        $refs
      </code>
      
      , semua opsi)
    </td>
    
    <td>
      <code>
        undefined
      </code>
      
      ; lewat argumen/context
    </td>
  </tr>
  
  <tr>
    <td>
      Eksposur template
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
    </td>
  </tr>
  
  <tr>
    <td>
      Debugging
    </td>
    
    <td>
      Devtools: instance per opsi
    </td>
    
    <td>
      State logis per blok; stack trace fungsi biasa
    </td>
  </tr>
  
  <tr>
    <td>
      Migrasi Vue 2
    </td>
    
    <td>
      Cocok 1:1
    </td>
    
    <td>
      Vue 2.7+ / plugin <code>
        @vue/composition-api
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Status resmi
    </td>
    
    <td>
      Tidak di-deprecate
    </td>
    
    <td>
      Pendekatan utama docs; unggul skala besar
    </td>
  </tr>
</tbody>
</table>

## L. Quick Reference

<table>
<thead>
  <tr>
    <th>
      Opsi
    </th>
    
    <th>
      Bentuk singkat
    </th>
    
    <th>
      Catatan utama
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        data()
      </code>
    </td>
    
    <td>
      <code>
        data() { return { ... } }
      </code>
    </td>
    
    <td>
      Fungsi (salinan per instance); placeholder untuk properti belum ada; tanpa prefix <code>
        _
      </code>
      
      /<code>
        $
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        computed
      </code>
    </td>
    
    <td>
      <code>
        { get() {}, set(v) {} }
      </code>
      
       atau method
    </td>
    
    <td>
      Cached; <code>
        this
      </code>
      
       bound; arrow → <code>
        (vm) =>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        methods
      </code>
    </td>
    
    <td>
      <code>
        { name() {} }
      </code>
    </td>
    
    <td>
      <code>
        this
      </code>
      
       bound saat di-pass-around; tanpa arrow
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watch
      </code>
    </td>
    
    <td>
      <code>
        { key: fn | 'method' | 'a.b.c' | { handler, immediate, deep, flush } | [] }
      </code>
    </td>
    
    <td>
      Tanpa ekspresi; sumber kompleks → <code>
        this.$watch
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        props
      </code>
    </td>
    
    <td>
      <code>
        []
      </code>
      
       atau <code>
        { name: { type, default, required, validator } }
      </code>
    </td>
    
    <td>
      Boolean casting; default objek/array = fungsi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        emits
      </code>
    </td>
    
    <td>
      <code>
        []
      </code>
      
       atau <code>
        { name: validator }
      </code>
    </td>
    
    <td>
      Mengecualikan listener dari <code>
        $attrs
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        expose
      </code>
    </td>
    
    <td>
      <code>
        ['name']
      </code>
    </td>
    
    <td>
      Batasi API publik instance
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        provide
      </code>
    </td>
    
    <td>
      <code>
        obj
      </code>
      
       atau <code>
        fn() { return obj }
      </code>
    </td>
    
    <td>
      Fungsi per-instance; nilai snapshot → pakai ref
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        inject
      </code>
    </td>
    
    <td>
      <code>
        ['x']
      </code>
      
       atau <code>
        { x: { from, default } }
      </code>
    </td>
    
    <td>
      Binding tidak reactive; default objek = factory
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        mixins
      </code>
    </td>
    
    <td>
      <code>
        [objA, objB]
      </code>
    </td>
    
    <td>
      Hook mixin dulu; properti komponen menang; tak direkomendasikan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        extends
      </code>
    </td>
    
    <td>
      <code>
        Base
      </code>
    </td>
    
    <td>
      Seperti mixin pertama; tak merge <code>
        setup()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Lifecycle
    </td>
    
    <td>
      <code>
        beforeCreate
      </code>
      
      …<code>
        unmounted
      </code>
      
      , <code>
        errorCaptured
      </code>
      
      , <code>
        activated
      </code>
      
      /<code>
        deactivated
      </code>
      
      , <code>
        serverPrefetch
      </code>
      
      , <code>
        renderTracked
      </code>
      
      /<code>
        renderTriggered
      </code>
    </td>
    
    <td>
      <code>
        setup()
      </code>
      
       paling awal; sebagian tidak jalan di SSR
    </td>
  </tr>
  
  <tr>
    <td>
      Sisanya
    </td>
    
    <td>
      <code>
        name
      </code>
      
      , <code>
        inheritAttrs
      </code>
      
      , <code>
        components
      </code>
      
      , <code>
        directives
      </code>
    </td>
    
    <td>
      Masih dipakai bersama <code>
        <script setup>
      </code>
      
       via <code>
        defineOptions
      </code>
    </td>
  </tr>
</tbody>
</table>

## M. Best Practices

1. **Pilih satu gaya per codebase/komponen** — campur hanya pada batas jelas (`props`/`emits` tetap opsi; logika di `setup()`).
2. **Deklarasikan SEMUA state di data()** dengan placeholder — jangan tambah properti ke `this` di luar `data()`.
3. **data selalu fungsi**; objek/array default di `props`/`inject` selalu factory.
4. **Derived value → computed, aksi → methods, reaksi → watch** — jangan membalik fungsinya.
5. **Tulis tanpa arrow function** di `methods`/`computed`/`watch`; bila terlanjur butuh `vm`, ikuti pola resmi argumen pertama.
6. **Hindari mixins baru** — migrasi ke composable; mixins lama dibatasi jumlah & beri prefix nama.
7. **provide nilai reactive** (ref/reactive object) agar keturunan ikut berubah.
8. **updated read-only** — mutasi state → `watch`; akses DOM → `$nextTick()`.
9. **Untuk proyek baru dengan TS/Nuxt**: mulai `<script setup>` (Composition API); Options API untuk modul legacy/tertentu saja — contohnya modul admin AskVue yang sengaja ditulis Options API (lihat [AskVue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md)).
10. **Uji perilaku merge strategy saat menyentuh mixins/extends lama** — urutan hook & override properti mudah berubah setelah refactor.

## Sumber

Di-fetch sebelum menulis halaman ini:

- [https://vuejs.org/api/options-state](https://vuejs.org/api/options-state) — `data` (fungsi, placeholder, prefix `_`/`$`), `props` (type/default/required/validator), `computed` (getter/setter, arrow → `vm`), `methods` (binding, anti-arrow), `watch` (path/method/array/object + `immediate`/`deep`/`flush`), `emits`, `expose`
- [https://vuejs.org/api/options-composition](https://vuejs.org/api/options-composition) — `provide` (objek/fungsi, non-reactive snapshot), `inject` (`from`/`default`, factory), `mixins` (merge hooks, warning tidak direkomendasikan), `extends` (mirip mixin pertama, tak merge `setup()`, alternatif memanggil `Base.setup()`)
- [https://vuejs.org/api/options-lifecycle](https://vuejs.org/api/options-lifecycle) — daftar hook + tipe argumen, `setup()` sebelum `beforeCreate`, catatan SSR per hook, `errorCaptured` + aturan propagasi, `serverPrefetch`, `renderTracked`/`renderTriggered`, larangan mutasi di `updated`
- [https://vuejs.org/guide/extras/composition-api-faq](https://vuejs.org/guide/extras/composition-api-faq) — alasan Composition API (reuse, organisasi, type inference, bundle), trade-off "guard rails", kapan memakai keduanya, Options API tak di-deprecate, Class API tak direkomendasikan, perbandingan React Hooks
- [https://vuejs.org/guide/reusability/composables](https://vuejs.org/guide/reusability/composables) — definisi composable, konvensi `use*`/return refs/cleanup/usage restrictions, tiga cacat mixins (sumber tak jelas, tabrakan namespace, komunikasi implicit), vs renderless components, composable di Options API via `setup()`
- [https://vuejs.org/guide/essentials/application](https://vuejs.org/guide/essentials/application) — `createApp`, root component, `mount()`, konfigurasi sebelum mount, multiple app instances (konteks `createApp(App)` bergaya opsi)
- [https://vuejs.org/guide/typescript/composition-api](https://vuejs.org/guide/typescript/composition-api) — `defineComponent` mengaktifkan inferensi props `setup(props)`, type-based vs runtime declaration, `PropType`, `defineEmits`, `InjectionKey` (kontras dengan keterbatasan TS Options API)
- [https://vuejs.org/guide/typescript/options-api](https://vuejs.org/guide/typescript/options-api) — ergonomi TS Options API: `defineComponent` wajib untuk inferensi, `PropType<T>` untuk tipe kompleks, emits validator sebagai type check, anotasi explicit computed, augmentasi `ComponentCustomProperties`/`ComponentCustomOptions` (module augmentation + penempatan dalam module)
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — auto-import Vue API & composable, alias `#imports`, `imports.autoImport`/`scan`, aturan konteks + `defineNuxtComponent`, peringatan unwrap ref
- [https://nuxt.com/docs/4.x/guide/concepts/typescript](https://nuxt.com/docs/4.x/guide/concepts/typescript) — `nuxt typecheck`, `typescript.typeCheck`/`strict`, type di `.nuxt/`, project references
- [https://nuxt.com/docs/4.x/getting-started/state-management](https://nuxt.com/docs/4.x/getting-started/state-management) — `useState` vs `ref` module-scope, `callOnce`, shared state via composable, integrasi Pinia

Catatan URL: kedua halaman Vue `/api/options-*` dan `/guide/essentials/application` di-fetch via varian `.md` (konten identik). Tidak ada URL yang 404.

## Related

- [composition-api](/concepts/learning/composition-api) — halaman pasangan (#41): `setup()`, `<script setup>`, composables, TypeScript, Nuxt
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`/`computed`/`watch` yang menjadi padanan modern `data`/`computed`/`watch`
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — padanan `onXxx` untuk tiap hook daftar bagian A, aturan SSR
- [provide-inject](/concepts/learning/provide-inject) — `provide`/`inject` opsi vs fungsi di `setup()`, pola reactive
- [component-registration](/concepts/learning/component-registration) — `components` option, register global vs lokal (konteks `createApp`)
- [single-file-components](/concepts/learning/single-file-components) — tempat objek opsi (`<script>`) dan `<script setup>` hidup
- [props](/concepts/learning/props) / [component-events](/concepts/learning/component-events) / [slots](/concepts/learning/slots) / [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — kontrak antar-komponen dalam kedua gaya
- [error-handling](/concepts/learning/error-handling) — `errorCaptured`, `app.config.errorHandler`
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #42 dari 82 topik; `options-api` tercatat sebagai gap yang ditutup dengan modul legacy
- [AskVue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md) — proyek tempat modul admin sengaja ditulis dengan Options API
