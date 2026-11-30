# Forms & Validasi — v-model, Form Handling, VeeValidate + Zod

> 

## Forms & Validasi

> **Urutan baca**: #49–#53 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 9. Forms Handling (#49–50) & 13c. Forms (library) (#51–53) (Tahap 2).
> Sebelumnya: #48 tanstack-query → [vue-query](/concepts/learning/vue-query) · Berikutnya: #54 state-management → [pinia-state-management](/concepts/learning/pinia-state-management) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa form adalah bagian tersulit di aplikasi web?**
Karena form adalah tempat data masuk — dan data yang masuk salah membuat
aplikasi ikut salah. Validasi manual (`if (!email) return`) bertebaran di
tiap komponen, gaya bisa beda-beda, dan lupa satu aturan = bug produksi.
Library seperti VeeValidate + Zod memusatkan aturan validasi jadi satu skema
yang bisa dibaca manusia. Di kelas [tutorial-vuejs-dasar-pzn](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/tutorial-vuejs-dasar-pzn.md) form belum
dibahas mendalam — di sinilah kelanjutannya, lengkap dengan pola state machine
submit.

Halaman ini menutup seluruh bagian **D. Forms** roadmap AskVue: binding native `v-model` (#49), pola penanganan form asinkron (#50), dan library validasi **vee-validate + Zod** (#51, implement). Dua alternatif — **Vuelidate** (#52) dan **FormKit** (#53) — ditandai `baca` di roadmap dan hanya dipahami konsepnya, tidak diimplement di [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md).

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
      Status
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      A
    </td>
    
    <td>
      #49 <code>
        forms
      </code>
      
       — native <code>
        v-model
      </code>
      
       & submit
    </td>
    
    <td>
      implement
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      #50 <code>
        forms-handling
      </code>
      
       — state machine, async, error
    </td>
    
    <td>
      implement
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      Skema Zod (fondasi #51)
    </td>
    
    <td>
      implement
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      #51 <code>
        vee-validate
      </code>
    </td>
    
    <td>
      <strong>
        implement
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      #52 <code>
        vuelidate
      </code>
      
      , #53 <code>
        formkit
      </code>
    </td>
    
    <td>
      <strong>
        baca saja
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      Nuxt server route & SSR
    </td>
    
    <td>
      implement
    </td>
  </tr>
</tbody>
</table>

## A. Fundamental Form Vue (roadmap #49)

### `v-model` = pasangan property + event per tipe elemen

Docs Vue: `v-model` mengekspansi ke pasangan property/event yang berbeda tergantung elemen:

<table>
<thead>
  <tr>
    <th>
      Elemen
    </th>
    
    <th>
      Property
    </th>
    
    <th>
      Event
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        <input>
      </code>
      
       tipe teks & <code>
        <textarea>
      </code>
    </td>
    
    <td>
      <code>
        value
      </code>
    </td>
    
    <td>
      <code>
        input
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <input type="checkbox">
      </code>
      
       / <code>
        type="radio"
      </code>
    </td>
    
    <td>
      <code>
        checked
      </code>
    </td>
    
    <td>
      <code>
        change
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <select>
      </code>
    </td>
    
    <td>
      <code>
        value
      </code>
      
       (prop)
    </td>
    
    <td>
      <code>
        change
      </code>
    </td>
  </tr>
</tbody>
</table>

Aturan paling penting (docs): **v-model mengabaikan atribut awal value, checked, atau selected** pada elemen form apa pun — JS state selalu *source of truth*. Nilai awal **wajib** dideklarasikan di JavaScript (`ref`/`reactive`), bukan di HTML.

Ekspansi compiler untuk teks: `<input v-model="x">` setara dengan `:value="x"` + `@input="x = $event.target.value"`.

```vue
<script setup>
import { ref } from 'vue'
const message = ref('')          // nilai awal di JS, bukan value="..." di HTML
</script>
<template>
  <p>Message is: {{ message }}</p>
  <input v-model="message" placeholder="edit me" />
  <textarea v-model="message" placeholder="add multiple lines"></textarea>
  <!-- SALAH: interpolasi di dalam <textarea> tidak bekerja -->
  <!-- <textarea>{{ message }}</textarea> -->
</template>
```

Catatan runtime:

- **IME composition** (China/Jepang/Korea): `v-model` tidak update selama composition berjalan. Bila harus merespons update tersebut, pakai binding `:value` manual + listener `@input` (docs menyarankan ini sebagai alternatif).
- `v-model` dan `v-bind` `value` bersamaan pada elemen yang sama = konflik; pilih salah satu.
- Detail directive & ekspresi: [template-directives](/concepts/learning/template-directives), [template-syntax](/concepts/learning/template-syntax).

### Checkbox: tunggal, array/Set, `true-value`/`false-value`

```vue
<script setup>
import { ref } from 'vue'
const checked = ref(false)          // checkbox tunggal → boolean
const checkedNames = ref([])        // banyak checkbox → array (boleh juga Set)
const agreed = ref('no')            // nilai custom true/false
</script>
<template>
  <input type="checkbox" id="c" v-model="checked" />
  <label for="c">{{ checked }}</label>

  <!-- nilai `value` tiap checkbox masuk/keluar dari array -->
  <input type="checkbox" value="Jack" v-model="checkedNames" />
  <input type="checkbox" value="John" v-model="checkedNames" />

  <!-- atribut Vue-specific: hanya bekerja bersama v-model -->
  <input type="checkbox" v-model="agreed" true-value="yes" false-value="no" />
</template>
```

- `true-value`/`false-value` **tidak** mempengaruhi atribut `value` form submission. Browser tidak menyertakan checkbox yang tidak dicentang dalam submission — untuk menjamin tepat satu dari dua nilai terkirim, gunakan **radio**.
- Array juga boleh `Set` (mutasi `Set` terdeteksi reaktivitas di Vue 3).

### Radio & value binding dinamis

```vue
<script setup>
import { ref } from 'vue'
const picked = ref('One')
const first = ref({ id: 1 })
const second = ref({ id: 2 })
const pickObj = ref(null)
</script>
<template>
  <input type="radio" id="one" value="One" v-model="picked" />
  <!-- :value = ekspresi JS; boleh objek → disimpan REFERENSI-nya, bukan JSON -->
  <input type="radio" v-model="pickObj" :value="first" />
  <input type="radio" v-model="pickObj" :value="second" />
</template>
```

`value` statis = string literal; `:value` mengevaluasi ekspresi sehingga angka/objek bisa jadi nilai binding.

### Select: tunggal, multiple, jebakan iOS

```vue
<script setup>
import { ref } from 'vue'
const selected = ref('')                       // '' = placeholder
const multi = ref([])                          // multiple → array
const options = ref([
  { text: 'One', value: 'A' },
  { text: 'Two', value: 'B' },
])
</script>
<template>
  <select v-model="selected">
    <!-- wajib di iOS: tanpa ini user tidak bisa memilih item pertama -->
    <option disabled value="">Please select one</option>
    <option v-for="o in options" :key="o.value" :value="o.value">{{ o.text }}</option>
  </select>

  <select v-model="multi" multiple>
    <option>A</option><option>B</option>
  </select>
</template>
```

- Bila nilai awal `v-model` tidak cocok dengan opsi mana pun, select dirender *unselected*; **di iOS change tidak fire** sehingga user tidak bisa memilih item pertama → selalu sediakan `<option disabled value="">`.
- `multiple` → bind ke **array**; `<option :value="{ number: 123 }">` menghasilkan objek (bukan string `"123"`).

### Modifier `.lazy`, `.number`, `.trim` (dan jebakan coercion)

<table>
<thead>
  <tr>
    <th>
      Modifier
    </th>
    
    <th>
      Perilaku sync
    </th>
    
    <th>
      Coercion / gotcha
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        .lazy
      </code>
    </td>
    
    <td>
      ganti trigger <code>
        input
      </code>
      
       → <code>
        change
      </code>
    </td>
    
    <td>
      state tidak ditulis tiap ketukan; hemat untuk validasi mahal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .number
      </code>
    </td>
    
    <td>
      <code>
        parseFloat(value)
      </code>
    </td>
    
    <td>
      gagal parse → <strong>
        string asli dipertahankan
      </strong>
      
      ; <strong>
        input kosong → <code>
          ""
        </code>
        
         (bukan <code>
          0
        </code>
        
        )
      </strong>
      
      ; otomatis aktif untuk <code>
        type="number"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        .trim
      </code>
    </td>
    
    <td>
      <code>
        value.trim()
      </code>
    </td>
    
    <td>
      whitespace hilang <strong>
        saat sync
      </strong>
      
      , bukan saat render
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup>
import { ref } from 'vue'
const age = ref(null)
const msg = ref('')
// setelah interaksi user:
//   kosong       → age.value === ''        (BUKAN 0, BUKAN null)
//   "abc"        → 'abc'                   (parseFloat gagal → string asli)
//   "12abc"      → 12                      (parseFloat berhenti di non-numeric)
//   ".number" di type="number"             → modifier aktif otomatis
</script>
<template>
  <input v-model.number="age" type="text" />
  <input v-model.lazy="msg" />
  <input v-model.trim="msg" />
</template>
```

Aturan presisi dari docs: kalau hasil `parseFloat()` tidak valid, **string asli dipakai** — perilaku ini **berbeda** dari DOM property `valueAsNumber` yang memberi `NaN`. Konsekuensi untuk form angka: kamu tetap harus menangani `''` *dan* string non-angka, jangan mengasumsikan selalu `number`. Urutan modifier dievaluasi berurutan (`v-model.lazy.number` ≠ `v-model.number.lazy` untuk kasus marginal).

### `v-model` pada komponen → [component-v-model](/concepts/learning/component-v-model)

Elemen bawaan HTML tidak selalu cukup; Vue membiarkan komponen sendiri yang menerima `v-model`:

```vue
<!-- CustomInput.vue — pola modern Vue 3.4+ -->
<script setup>
const model = defineModel()   // ref dua-arah: sync dengan parent + emit update
</script>
<template>
  <input v-model="model" />
</template>
```

```vue
<!-- Parent -->
<CustomInput v-model="searchText" />
<!-- multi binding: v-model:title, v-model:firstName, ... -->
<UserName v-model:first-name="first" v-model:last-name="last" />
```

Di balik layar: `v-model` komponen = prop `modelValue` + event `update:modelValue` (pre-3.4: deklarasi manual `defineProps`/`defineEmits`, atau `computed` get/set). Modifier komponen **tidak dijalankan otomatis** — child menerima `modifiers` (via tuple `defineModel()` / prop `modelModifiers`) dan mengimplementasikannya sendiri. Cakupan lengkap: [component-v-model](/concepts/learning/component-v-model).

### Controlled vs uncontrolled

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      Controlled (<code>
        v-model
      </code>
      
      )
    </th>
    
    <th>
      Uncontrolled (DOM)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sumber nilai
    </td>
    
    <td>
      state JS (ref)
    </td>
    
    <td>
      elemen DOM
    </td>
  </tr>
  
  <tr>
    <td>
      Baca nilai
    </td>
    
    <td>
      <code>
        form.email
      </code>
    </td>
    
    <td>
      <code>
        new FormData(e.target)
      </code>
      
       / ref elemen
    </td>
  </tr>
  
  <tr>
    <td>
      Nilai awal
    </td>
    
    <td>
      di JS (<code>
        initialValues
      </code>
      
      )
    </td>
    
    <td>
      atribut <code>
        value
      </code>
      
      /<code>
        checked
      </code>
      
       di HTML
    </td>
  </tr>
  
  <tr>
    <td>
      Reset
    </td>
    
    <td>
      tulis ulang state
    </td>
    
    <td>
      <code>
        form.reset()
      </code>
      
       native
    </td>
  </tr>
  
  <tr>
    <td>
      Di Vue
    </td>
    
    <td>
      <strong>
        default, direkomendasikan
      </strong>
    </td>
    
    <td>
      jarang; berguna saat bawa penuh form ke server tanpa state client
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup>
import { ref } from 'vue'
const formRef = ref(null)
function uncontrolledSubmit(e) {
  const data = Object.fromEntries(new FormData(e.target))  // baca DOM sekali saat submit
  console.log(data.email)
}
</script>
<template>
  <!-- uncontrolled: state tidak diikat, DOM memegang nilai -->
  <form ref="formRef" @submit.prevent="uncontrolledSubmit">
    <input name="email" defaultValue="a@b.com" />
    <button type="submit">Kirim</button>
  </form>
</template>
```

Sebagian besar form interaktif (live counter, error per field, validasi on-change) membutuhkan **controlled**. Pola state form sendiri dibahas di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) (`ref`/`reactive`/`computed`) — ingat: **jangan destructure** objek reactive form ke variabel primitive (reaksivitas putus).

### Submit: `@submit.prevent`, disabled async, `requestSubmit()`

```vue
<script setup>
import { ref } from 'vue'
const form = ref({ email: '', password: '', remember: false })
const submitting = ref(false)
const formRef = ref(null)

async function onSubmit() {
  if (submitting.value) return            // guard idempoten: klik/Enter ganda
  submitting.value = true
  try {
    await api.login({ ...form.value })    // selalu salin state sebelum kirim
  } finally {
    submitting.value = false              // selalu bersih, termasuk saat throw
  }
}
function shortcutSubmit() {
  formRef.value?.requestSubmit()          // API DOM: memicu event submit yang sama
}                                          // seperti klik tombol type="submit"
</script>

<template>
  <form ref="formRef" @submit.prevent="onSubmit" novalidate>
    <input v-model="form.email" type="email" required />
    <input v-model="form.password" type="password" />
    <input type="checkbox" v-model="form.remember" /> Ingat saya
    <button type="submit" :disabled="submitting" :aria-busy="submitting">
      {{ submitting ? 'Masuk…' : 'Masuk' }}
    </button>
    <!-- readonly: tak bisa diedit, tetap ikut submit; disabled: tak ikut submit -->
    <input value="tenant-a" readonly />
  </form>
</template>
```

- `@submit.prevent` mencegah reload halaman (pola event lengkap di [event-handling](/concepts/learning/event-handling)).
- `novalidate` mematikan bubble validasi HTML5 supaya tidak berebut dengan validasi custom/vee-validate.
- **requestSubmit()**: memanggil `form.requestSubmit()` memicu submit event (plus validasi HTML5 bila ada) persis seperti klik tombol submit — berguna untuk shortcut keyboard atau tombol di luar `<form>`. Tanpa ini, `form.submit()` native **langsung reload** tanpa memicu event `submit` (handler Vue tidak jalan).
- Selalu tampilkan **state pending** (label tombol + `disabled` + `aria-busy`) selama request berjalan.

## B. Form Handling Patterns (roadmap #50)

### 1. State machine: idle → submitting → success / error

```vue
<script setup>
import { ref, reactive, computed } from 'vue'

const STATUS = { IDLE: 'idle', SUBMITTING: 'submitting', SUCCESS: 'success', ERROR: 'error' }

const form = reactive({ title: '', body: '' })
const status = ref(STATUS.IDLE)
const serverErrors = reactive({})          // error per field dari API
const formError = ref('')                  // error non-field (jaringan, 500)
const submitCount = ref(0)

const isSubmitting = computed(() => status.value === STATUS.SUBMITTING)
const canSubmit = computed(() => !isSubmitting.value && !clientErrors.value.length)

async function submit() {
  if (isSubmitting.value) return                 // cegah double submit
  submitCount.value++
  status.value = STATUS.SUBMITTING
  formError.value = ''
  clearServerErrors()
  try {
    await api.create({ ...form })
    status.value = STATUS.SUCCESS                // setelah sukses: reset/redirect
    reset()
  } catch (err) {
    status.value = STATUS.ERROR
    mapServerErrors(err)
  }
  // tidak perlu finally: semua cabang sudah menentukan status akhir;
  // bila ada jalur lain, pakai try/finally untuk mengembalikan status ke IDLE
}
</script>

<template>
  <form @submit.prevent="submit" novalidate :aria-busy="isSubmitting"> ... </form>
</template>
```

Transisi yang wajib ditangani: `idle → submitting → success` (reset/redirect) atau `→ error` (isi `serverErrors`/`formError`, kembali bisa submit). `submitCount > 0` dipakai sebagai penanda "pernah mencoba submit" untuk timing tampil error.

### 2. Async submit pattern: `try/finally` dan guard

```js
async function submit() {
  if (isSubmitting.value) return            // 1. guard idempoten
  isSubmitting.value = true                 // 2. kunci UI
  try {
    const res = await api.post('/posts', payload)   // 3. kerja async
    emit('created', res.data)
    reset()                                  // 4. sukses: reset state
  } catch (err) {
    mapServerErrors(err)                     // 5. gagal: petakan ke field
  } finally {
    isSubmitting.value = false               // 6. buka kunci selalu
  }
}
```

<table>
<thead>
  <tr>
    <th>
      Strategi
    </th>
    
    <th>
      Kapan
    </th>
    
    <th>
      Risiko
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Pessimistic
      </strong>
      
       (default)
    </td>
    
    <td>
      login, bayar, create/edit penting
    </td>
    
    <td>
      UI terasa menunggu, tapi jujur
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Optimistic
      </strong>
    </td>
    
    <td>
      aksi reversible murah (toggle, tag)
    </td>
    
    <td>
      wajib rollback + tampilkan error saat API gagal
    </td>
  </tr>
</tbody>
</table>

### 3. Error server → field vs error form-level

```js
function mapServerErrors(err) {
  clearServerErrors()
  formError.value = ''
  const status = err?.response?.status ?? err?.status
  const data = err?.response?.data ?? err?.data
  const fields = data?.errors                        // kontrak: { email: ['...'] }

  if (status === 422 && fields) {
    for (const [k, v] of Object.entries(fields))     // field-level
      serverErrors[k] = Array.isArray(v) ? v[0] : v
  } else if (status === 401) {
    // jangan bocorkan field mana yang benar
    serverErrors.password = data?.message ?? 'Email atau password salah'
  } else if (status === 409) {
    serverErrors.email = data?.message ?? 'Email sudah terdaftar'
  } else {
    formError.value = 'Gagal terhubung ke server. Coba lagi.'   // form-level
  }
}
```

- **Field-level**: pesan melekat pada input tertentu → tampil di bawah input itu, terhubung via `aria-describedby`.
- **Form-level**: jaringan putus, 500, error lintas field → banner di atas/bawah form dengan `role="alert"`.
- Dengan vee-validate, seluruh fungsi ini tergantikan `setErrors()` (bagian D). Interceptor HTTP global dibahas di [axios-interceptors](/concepts/learning/axios-interceptors); error yang lepas dari handler masuk [error-handling](/concepts/learning/error-handling).

### 4. Timing validasi: touch / dirty / blur / submit

Aturan UX: **jangan tampilkan error sebelum user berinteraksi**. Tiga sinyal:

<table>
<thead>
  <tr>
    <th>
      Sinyal
    </th>
    
    <th>
      Arti
    </th>
    
    <th>
      Dipakai untuk
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        touched
      </code>
    </td>
    
    <td>
      field pernah <code>
        blur
      </code>
    </td>
    
    <td>
      sembunyikan error sampai user selesai mengetik
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        dirty
      </code>
    </td>
    
    <td>
      nilai berubah dari awal
    </td>
    
    <td>
      tombol "Simpan" aktif, deteksi perubahan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        submitCount > 0
      </code>
    </td>
    
    <td>
      pernah tekan Kirim
    </td>
    
    <td>
      paksa tampilkan semua error saat submit ditolak
    </td>
  </tr>
</tbody>
</table>

```js
const showErrors = computed(() =>
  submitCount.value > 0 || touched.email || dirty.value
    ? serverErrors.email ?? clientErrors.email
    : undefined
)
```

Kapan validasi dijalankan:

- **On-change/on-input**: form kecil, feedback instan; berisiko error muncul sebelum user selesai mengetik dan validasi mahal jalan tiap ketukan.
- **On-blur**: kompromi populer (default vee-validate untuk `blur` + `change`).
- **On-submit**: paling tenang untuk form panjang; pastikan submit memicu validasi seluruh field sekaligus.

### 5. Reset setelah sukses

```js
const initial = Object.freeze({ title: '', body: '' })
const form = reactive({ ...initial })

function reset() {
  Object.assign(form, initial)      // kembalikan nilai
  touched.title = false             // reset sinyal interaksi
  clearServerErrors()               // bersihkan error server lama
  submitCount.value = 0             // agar error tidak langsung muncul lagi
}
```

Reset parsial (`{ title: '' }` saja) sering meninggalkan state basi: `meta.dirty` masih `true`, error lama masih melekat, atau `initialValues` ikut menimpa (pada vee-validate: `resetForm({ values })` **merge** dengan initial lama — pakai `{ force: true }` untuk menimpa semua).

### 6. Keyboard behavior

- `<button type="submit">` + `<form @submit.prevent>`: **Enter di input mana pun** di dalam form sudah memicu submit — jangan tambah `@keydown.enter="submit"` di input (menyebabkan **submit ganda**: keydown + submit event).
- Tombol non-submit wajib `type="button"` (bawaan `<button>` adalah submit — lihat [fallthrough-attributes](/concepts/learning/fallthrough-attributes) untuk atribut yang jatuh ke elemen render).
- Shortcut khusus (mis. `Cmd+Enter`): handle di `@keydown` dengan `.exact` dan panggil `requestSubmit()`, bukan fungsi submit langsung (agar validasi/`preventDefault` tetap satu jalur). Detail modifier: [event-handling](/concepts/learning/event-handling).
- Setelah submit gagal, pindahkan fokus ke field error pertama (atau banner error) — jangan hanya menampilkan warna merah.

### 7. Disabled / pending UI

```vue
<template>
  <button type="submit" :disabled="isSubmitting" :aria-busy="isSubmitting">
    {{ isSubmitting ? 'Mengirim…' : 'Kirim' }}
  </button>
  <!-- readonly ≠ disabled: readonly tetap terkirim saat submit, disabled tidak -->
  <input :readonly="isSubmitting" :disabled="false" />
</template>
```

- Disable **tombol**, bukan seluruh form, selama submit — agar user masih bisa memperbaiki isi bila request gagal.
- `disabled` menghilangkan field dari submission; `readonly` tetap ikut. Untuk field hidden yang wajib terkirim (mis. tenant id), pakai `readonly` atau input tersembunyi.
- Tambahkan `aria-busy="true"` pada form/tombol selama pending.

### 8. SSR & hydration caveats (Nuxt)

- **Nilai awal harus deterministik**: `ref(new Date().toISOString())` / `Math.random()` di initial value membuat HTML server ≠ DOM client → **hydration mismatch** (warna kuning di devtools, listener bisa gagal terpasang). Sumber nilai harus identik server/client (lihat [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) bagian `useState`).
- `v-model` tidak berfungsi di server (tidak ada interaksi dua-arah sebelum hydration); ia hanya *mengisi* `value` dari state render.
- `focus()` / `document` / `localStorage` **hanya di client** → bungkus `onMounted()`; jangan di top-level `setup()`.
- `initialValues` yang datang dari fetch data: render server harus memakai data yang sama dengan yang di-hydrate (biasanya dari `useAsyncData`/`useState`), bukan fetch ulang dengan hasil berbeda.

### 9. Markup error yang aksesibel

Docs aksesibilitas Vue menekankan elemen semantik (`<form>`, `<label>`, `<input>`, `<button>`) dan penghubung ARIA:

```vue
<script setup>
import { ref, useId } from 'vue'
const email = ref('')
const emailError = ref('')
const emailId = useId()                     // id unik per instance komponen
</script>
<template>
  <form aria-describedby="form-errors">
    <label :for="`${emailId}-input`">Email</label>
    <input
      :id="`${emailId}-input`"
      v-model="email"
      type="email"
      :aria-invalid="emailError ? 'true' : undefined"
      :aria-describedby="emailError ? `${emailId}-error` : undefined"
    />
    <!-- pesan error dihubungkan ke input, dan diumumkan saat muncul -->
    <p v-if="emailError" :id="`${emailId}-error`" role="alert">{{ emailError }}</p>

    <!-- error form-level: live region agar screen reader membacanya -->
    <div id="form-errors" role="alert" aria-live="polite">{{ formError }}</div>

    <button type="submit">Kirim</button>
  </form>
</template>
```

- `label[for]` + `id` yang cocok → accessible name (lebih baik daripada label membungkus input; `aria-label`/`aria-labelledby` untuk kasus khusus).
- `aria-describedby` menghubungkan kriteria/pesan error ke input; `aria-invalid` menandai state; `role="alert"` (atau `aria-live="polite"`) mengumumkan pesan baru.
- `useId()` (Vue 3.5+) membuat id unik — jangan hardcode id di komponen yang bisa berulang.
- Jangan andalkan warna merah saja (WCAG: jangan warna sebagai satu-satunya indikator); jangan pakai placeholder sebagai label.

## C. Schema Validation dengan Zod (fondasi #51)

Zod adalah library validasi TypeScript-first: satu skema mendefinisikan **validasi runtime + type inference**. Dipakai dua kali di AskVue: sebagai aturan form vee-validate (bagian D) dan sebagai validasi di server route Nuxt (bagian F) — **satu sumber kebenaran**.

### Mendefinisikan skema

```ts
import * as z from 'zod'

const registerSchema = z.object({
  // string dasar
  username: z.string().min(3, { error: 'Minimal 3 karakter' })
               .max(20, { error: 'Maksimal 20 karakter' })
               .regex(/^[a-z0-9_]+$/, { error: 'Huruf kecil, angka, underscore' }),
  // format email: Zod 4 memakai top-level z.email()
  // (bentuk lama z.string().email() masih ada tetapi deprecated)
  email: z.email({ error: 'Format email tidak valid' }),
  // input form selalu string dari DOM → coerce ke number
  age: z.coerce.number().int().min(17, { error: 'Minimal 17 tahun' }),
  // enum: pass array LANSUNG (atau `as const`), jangan variabel biasa
  plan: z.enum(['free', 'pro', 'team']),
  bio: z.string().max(160).optional(),          // optional → boleh undefined
  website: z.url({ error: 'URL tidak valid' }).or(z.literal('')),
})

type RegisterValues = z.infer<typeof registerSchema>   // type output (setelah transform)
type RegisterInput  = z.input<typeof registerSchema>   // type sebelum coerce
```

Aturan object (docs `/api`):

- Default: semua key **wajib**; key tak dikenal **dibuang** dari hasil parse. `z.strictObject` menolak key asing, `z.looseObject` meneruskannya.
- Operator: `.optional()`, `.nullable()`, `.nullish()`, `.default(v)`, `.catchall(schema)`.
- String: `.min/.max/.length/.regex/.startsWith/.trim()`, format `z.email()`, `z.uuid()`, `z.url()`, `z.iso.date()`, dll.
- Number: `.min/.max/.gt/.lte/.positive()/.multipleOf()`; `z.coerce.number()` mengonversi input apa pun via `Number()`.
- `z.enum([...])` juga menerima objek literal `as const` atau TS enum (`z.nativeEnum` deprecated).

### `refine` / `superRefine` & komposisi skema

```ts
const password = z.string().min(8, { error: 'Minimal 8 karakter' })

const base = z.object({
  password,
  confirm: z.string().min(1, { error: 'Konfirmasi wajib diisi' }),
})

// refine: predicate boolean → 1 issue code "custom"; path menunjuk field tujuan error
const withConfirm = base.refine((v) => v.password === v.confirm, {
  error: 'Password tidak sama',
  path: ['confirm'],
})

// superRefine: banyak issue sekaligus lewat ctx.addIssue
const withStrength = base.superRefine((v, ctx) => {
  if (v.password.toLowerCase().includes('password')) {
    ctx.addIssue({
      code: 'custom',
      message: 'Terlalu mudah ditebak',
      path: ['password'],
    })
  }
})

// komposisi: extend/spread, pick/omit/partial/required, union
const extended = withConfirm.extend({ phone: z.e164() })
const loginOnly = base.pick({ password: true })
const patchBody = base.partial()
const idOrSlug = z.union([z.uuid(), z.string().min(1)])
```

> **Pitfall Zod × form** (dicatat docs vee-validate): `refine`/`superRefine` pada object **tidak dieksekusi saat key hilang** dari input — kasus klasik: `confirm` kosong → aturan "password tidak sama" tidak pernah jalan. Mitigasi: beri `.min(1)` pada kedua field agar key selalu ada sebelum refine, atau pindahkan cek cross-field ke level field.

### `parse` vs `safeParse` dan bentuk `.issues`

```ts
// parse: melempar ZodError — untuk kasus gagal = exceptional (boundary API, test)
const data = registerSchema.parse(input)

// safeParse: result object discriminated union — untuk form/handler
const result = registerSchema.safeParse(values)
if (!result.success) {
  result.error.issues
  /* [{ code: 'invalid_type', path: ['email'], message: '...', expected: 'string' }, ...] */
} else {
  result.data   // sudah tervalidasi & di-clone, type-safe
}

// varian async untuk refine/transform async
await registerSchema.safeParseAsync(values)

// hanya perlu boolean? .validate() tidak membangun error (hingga 16× lebih cepat
// dari safeParse().success) dan bertindak sebagai type guard
if (registerSchema.validate(input)) { /* ... */ }
```

`path` pada issue adalah kunci pemetaan ke nama field (`['address', 'city']` → `address.city` bila disambung `join('.')`). Formatter bawaan:

```ts
const flat = z.flattenError(result.error)
flat.fieldErrors.email        // string[] — cocok untuk objek errors form
z.treeifyError(result.error)  // struktur bersarang mengikuti skema
z.prettifyError(result.error) // string human-readable untuk logging
```

### Helper murni: Zod untuk test tanpa DOM

```ts
// src/validation/profile.ts — murni, tanpa Vue, tanpa DOM
export type FieldErrors = Record<string, string>

export function validateProfile(input: unknown):
  | { ok: true; data: z.infer<typeof profileSchema> }
  | { ok: false; fieldErrors: FieldErrors } {
  const result = profileSchema.safeParse(input)
  if (result.success) return { ok: true, data: result.data }

  const fieldErrors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_form'
    if (!fieldErrors[key]) fieldErrors[key] = issue.message   // error pertama menang
  }
  return { ok: false, fieldErrors }
}
```

```ts
// tests/unit/profile-schema.spec.ts — unit test murni, cepat
import { describe, it, expect } from 'vitest'
import { validateProfile } from '@/validation/profile'

describe('validateProfile', () => {
  it('menolak email kosong', () => {
    const r = validateProfile({ email: '', password: 'rahasia123' })
    expect(r.ok).toBe(false)
    expect(r.ok === false && r.fieldErrors.email).toBeTruthy()
  })
})
```

Karena helper murni, fungsi yang sama dipanggil di client (vee-validate), di server route (Nuxt), dan di test — tanpa duplikasi aturan.

### Kapan memvalidasi: submit vs on-change

<table>
<thead>
  <tr>
    <th>
      Pendekatan
    </th>
    
    <th>
      Cocok untuk
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Hanya saat submit
    </td>
    
    <td>
      form panjang, input mahal
    </td>
    
    <td>
      pesan muncul serentak setelah "Kirim"
    </td>
  </tr>
  
  <tr>
    <td>
      Submit + blur
    </td>
    
    <td>
      <strong>
        pilihan AskVue
      </strong>
      
       (default vee-validate)
    </td>
    
    <td>
      tenang saat mengetik, responsif saat selesai
    </td>
  </tr>
  
  <tr>
    <td>
      On-change/on-input
    </td>
    
    <td>
      form sangat kecil, feedback langsung
    </td>
    
    <td>
      siapkan debounce untuk aturan berat/async
    </td>
  </tr>
</tbody>
</table>

Dengan vee-validate kamu tidak menulis loop ini sendiri — trigger diatur per field (`validateOnBlur`, `validateOnInput`, …, bagian D).

## D. VeeValidate (roadmap #51 — implement)

Dua rasa API (docs resmi): **Composition API** (`useForm`/`useField`/`defineField` — fleksibel, bebas UI) dan **komponen HOC** (`<Form>`/`<Field>`/`<ErrorMessage>`/`<FieldArray>` — cepat untuk form sederhana). Keduanya boleh dicampur dalam satu form. UI agnostik: tidak ada style yang harus di-override.

```sh
npm i vee-validate zod @vee-validate/zod
# opsional, kumpulan rule global siap pakai:
npm i @vee-validate/rules
```

### `useForm` — argumen & API lengkap

```ts
const {
  errors,          // Ref<Record<string,string>> — error PERTAMA tiap field
  errorBag,        // Ref<Record<string,string[]>> — SEMUA error tiap field
  values,          // nilai form — BACA saja; tulis via setFieldValue/setValues
  meta,            // ComputedRef<FormMeta>:
                   //   { touched, dirty, valid, pending, initialValues }
  isSubmitting,    // Ref<boolean> — true selama handler submit berjalan (auto false)
  isValidating,    // Ref<boolean> — selama validate() berjalan
  submitCount,     // jumlah percobaan submit
  handleSubmit,    // (cb) => (evt?) => Promise<void> — auto preventDefault + validasi
  submitForm,      // handler native: submit bila valid, lanjut action/method form
  validate,        // () => Promise<{ valid, errors }>
  validateField,   // (field) => Promise<{ valid, errors: string[] }>
  setFieldError,   // (field, message | undefined) — undefined = bersihkan
  setErrors,       // (Record<string, string|undefined>) — field lain tak berubah
  setFieldValue,   // (field, value) — trigger validasi field itu
  setValues,       // (Record<string, any>) — merge semua nilai + validasi
  setFieldTouched, // (field, boolean)
  setTouched,      // (Record<string, boolean>) — tidak memvalidasi
  resetForm,       // (state?, { force? }) → nilai awal + reset meta & submitCount
  handleReset,     // aman langsung sebagai event handler reset
  defineField,     // (path, config?) => [model, props] — pengganti API lama
} = useForm({
  validationSchema,   // skema vee-validate/Zod (via toTypedSchema) atau object rules
  initialValues,      // boleh plain object atau ref
  initialErrors,      // berguna untuk SSR non-hydrated (mis. Laravel) → diterapkan onMounted
  initialTouched,
  validateOnMount,    // boolean: validasi seluruh field saat mount
  name,               // nama form di Vue devtools
})
```

Tiga cara mendapatkan **typing** field: generic `useForm<LoginForm>()`, infer otomatis dari `initialValues`, atau infer dari typed schema (Zod/Yup). Dengan typing, `setFieldValue('age', 5)` pada form tanpa `age` jadi error compile.

Catatan penting dari halaman API:

- `handleSubmit` mencegah submit native dan **hanya memanggil callback bila seluruh field valid**; callback menerima `(values, actions)` — `actions` membawa `setFieldValue/setValues/setFieldError/setErrors/resetForm`. Ada varian `handleSubmit.withControlled(values => …)` yang hanya mengirim field yang dikontrol `useField`/`defineField`.
- `resetForm({ values })` **merge** dengan initial values lama; `resetForm({ values }, { force: true })` menimpa semua. `FormState` = `{ errors, touched, values, submitCount }`.
- `setErrors` hanya mengubah field yang kamu sebut; field tak disentuh tidak berubah.
- API deprecated → penggantinya `defineField`: `useFieldModel`, `defineInputBinds`, `defineComponentBinds`.

### `defineField` & `useField`

```ts
// satu field: [model, props]
const [email, emailProps] = defineField('email', {
  label: 'Email',                 // dipakai pesan rule global
  validateOnBlur: true,
  validateOnChange: true,
  validateOnInput: false,         // default false
  validateOnModelUpdate: true,
  props(state) {                  // atribut dinamis dari state field
    return { 'aria-invalid': state.errors.length ? 'true' : undefined }
  },
})
```

```vue
<template>
  <input v-model="email" v-bind="emailProps" type="email" />
  <span v-if="errors.email">{{ errors.email }}</span>
</template>
```

`useField(name, rules, options)` — field lepas (tanpa form) atau primitif input custom:

```ts
const {
  value,         // Ref<T> — bind ke v-model; tiap update memicu validasi (default)
  setValue,      // (v) => set value + validasi
  errors,        // Ref<string[]>
  errorMessage,  // ComputedRef<string | undefined> — error pertama
  meta,          // { touched, dirty, valid, pending, initialValue }
  validate,      // () => Promise<{ errors }>
  handleChange,  // (evt|value, shouldValidate?) → update + validasi + set dirty
  handleBlur,    // (evt|value) → set touched (+ validasi default)
  setTouched, setErrors, resetField, handleReset,
  checked,       // hanya type: 'checkbox' | 'radio'
} = useField('username', rules, {
  type: 'text', label: 'Username', initialValue: '',
  validateOnMount: false,
  bails: true,                     // berhenti di rule pertama yang gagal
  standalone: false,               // true: tidak ikut <Form>/useForm
  validateOnValueUpdate: true,
  keepValueOnUnmount: undefined,
  syncVModel: true, checkedValue: undefined, uncheckedValue: undefined,
})
```

> **Peringatan meta.valid** (eksplisit di docs): flag `valid` selalu mulai `true` sesaat sebelum validasi pertama jalan — gabungkan dengan `dirty`/`touched` agar tidak salah baca.

### Bentuk rules

```ts
// 1. string rules global (sintaks ala Laravel, butuh defineRule)
useField('password', 'required|minLength:8')

// 2. object expression
useField('password', { required: true, minLength: 8 })

// 3. function rule murni (true = lolos, string = pesan error, false = gagal)
useField('email', (v) => (!!v && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) || 'Email tidak valid')

// 4. skema Yup / Zod per field
useField('email', toTypedSchema(z.email()))
```

Rule global didaftarkan **di entry-point aplikasi** (di Nuxt: plugin) sebelum form dipakai:

```js
import { defineRule } from 'vee-validate'
import { required, email, min } from '@vee-validate/rules'   // paket @vee-validate/rules

defineRule('required', required)
defineRule('email', email)
defineRule('min', min)
// custom: argumen kedua array, argumen ketiga ValidationContext
defineRule('minLength', (value, [limit]) => !value || value.length >= limit || `Minimal ${limit} karakter`)
defineRule('confirmed', (value, [target]) => value === ctx.form[target] || 'Password tidak sama')
// shorthand referensi field: rules="confirmed:@password"
```

`@vee-validate/rules` menyediakan rule siap pakai: `required`, `email`, `min`, `max`, `min_value`, `max_value`, `between`, `confirmed`, `regex`, `one_of`, `url`, `alpha`, `mimes`, `size`, `digits`, `length`, `integer`, `numeric`, dll. (daftar lengkap di halaman Global Validators). Pesan custom per rule: `defineRule(name, fn)` mengembalikan string pesan; untuk i18n global, docs menyediakan panduan Localization (vue-i18n) — pesan jadi fungsi `({ field }) => t('validation.' + field)`. Pesan dalam skema Zod ditulis inline (`{ error: '...' }` / `{ message: '...' }`) dalam bahasa lokal.

### `<Field>` / `<Form>` / `<ErrorMessage>` (terdokumentasi)

```vue
<template>
  <Form :validation-schema="validationSchema" :initial-values="initial" @submit="onSubmit">
    <!-- render default: tag <input>; as="select" / as="my-text-field" / scoped slot -->
    <Field name="email" type="email" v-slot="{ field, errorMessage, meta }">
      <input v-bind="field" />
      <span v-if="errorMessage && meta.touched">{{ errorMessage }}</span>
    </Field>
    <Field name="password" type="password" />
    <ErrorMessage name="password" v-slot="{ message }">
      <span class="error">{{ message }}</span>
    </ErrorMessage>
    <button type="submit">Kirim</button>
  </Form>
</template>
```

Props `<Field>` (dari halaman API): `name` (wajib), `rules`, `as` (default merender `input`), `type` (wajib untuk checkbox/radio), `value` (nilai awal), `validateOnMount: false`, `validateOnInput: false`, `validateOnChange: true`, `validateOnBlur: true`, `validateOnModelUpdate: true`, `bails: true`, `label`, `unchecked-value`, `standalone: false`, `keepValue`.

Slot default memberi: `meta`, `errors`, `value`, `errorMessage`, `resetField`, `handleReset`, `validate`, `handleChange`, `handleBlur`, `setTouched`, objek **field** (`value`, `name`, `onBlur`, `onInput`, `onChange`) dan **componentField** (nilai sebagai `modelValue` untuk komponen).

Aturan wajib dari docs:

- **Jangan** memakai `v-model` pada input yang juga memakai `v-bind="field"` — keduanya berebut update dan input bisa *freeze*. `v-model` ditaruh di tag `<Field>`: `<Field v-model="name" name="name" v-slot="{ field }"><input v-bind="field" /></Field>`.
- File input: tidak bisa dua-arah paksa → `v-slot="{ handleChange, handleBlur }"` + `@change="handleChange" @blur="handleBlur"`.
- `select[multiple]`: dukungan **parsial** — nilai terbaca benar, tapi state UI awal tidak di-set; pakai `v-model` di `<Field>` atau bind `:selected` via slot `value`.
- `<Form>`: props `validation-schema`, `initial-values`, `initial-errors`, `initial-touched`, `validate-on-mount`, `keep-values`, `name`; slot memberi `values`, `errors`, `errorBag`, `isSubmitting`, `meta`, `setErrors`, `resetForm`, dll.
- Array berulang: `<FieldArray name="links" v-slot="{ fields, push, remove }">` (mutator `push/prepend/remove/swap/insert/update/replace/move`; iterasi memakai `field.key`, bukan index murni) atau `useFieldArray(...)`.

### Integrasi Zod: `toTypedSchema`

`@vee-validate/zod` men-transform skema Zod lewat **toTypedSchema** — satu fungsi untuk level form maupun field:

```ts
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

// form-level
const validationSchema = toTypedSchema(z.object({
  email: z.email({ message: 'Email tidak valid' }),
  password: z.string().min(8, { message: 'Minimal 8 karakter' }),
}))
useForm({ validationSchema })                  // atau <Form :validation-schema="...">

// field-level
const emailRules = toTypedSchema(z.email())
useField('email', emailRules)                  // atau <Field :rules="emailRules" />
```

`toTypedSchema` juga yang membuat vee-validate bisa menyimpulkan type `values` (typed schema) sehingga `errors`/`setErrors` ter-type-check.

### Resep lengkap: Zod + vee-validate + server route Nuxt

```vue
<!-- app/pages/login.vue -->
<template>
  <form @submit="onSubmit" novalidate aria-describedby="login-error">
    <label for="email">Email</label>
    <input id="email" v-model="email" v-bind="emailProps" type="email"
           autocomplete="email" :aria-invalid="errors.email ? 'true' : undefined"
           aria-describedby="email-error" data-testid="email" />
    <p v-if="errors.email" id="email-error" role="alert" data-testid="email-error">
      {{ errors.email }}
    </p>

    <label for="password">Password</label>
    <input id="password" v-model="password" v-bind="passwordProps" type="password"
           autocomplete="current-password" :aria-invalid="errors.password ? 'true' : undefined"
           aria-describedby="password-error" data-testid="password" />
    <p v-if="errors.password" id="password-error" role="alert" data-testid="password-error">
      {{ errors.password }}
    </p>

    <button type="submit" :disabled="isSubmitting" :aria-busy="isSubmitting" data-testid="submit">
      {{ isSubmitting ? 'Masuk…' : 'Masuk' }}
    </button>
    <p v-if="formError" id="login-error" role="alert" data-testid="form-error">{{ formError }}</p>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useForm, defineField } from 'vee-validate'      // di Nuxt: auto-import via modul
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

const loginSchema = toTypedSchema(
  z.object({
    email: z.email({ error: 'Format email tidak valid' }),
    password: z.string().min(8, { error: 'Password minimal 8 karakter' }),
  })
)

const emit = defineEmits<{ loggedIn: [user: { email: string }] }>()
const { handleSubmit, isSubmitting, errors, setErrors, setFieldError, resetForm } = useForm({
  validationSchema: loginSchema,
  initialValues: { email: '', password: '' },
})
const [email, emailProps] = defineField('email')
const [password, passwordProps] = defineField('password')
const formError = ref('')

const onSubmit = handleSubmit(async (values, { setFieldError: setField }) => {
  formError.value = ''
  try {
    const user = await $fetch('/api/auth/login', { method: 'POST', body: values })
    emit('loggedIn', user)
    resetForm()                                        // sukses: reset eksplisit
  } catch (err: any) {
    const status = err?.response?.status ?? err?.status
    const data = err?.response?._data ?? err?.data
    if (status === 401) {
      setErrors({ password: data?.message ?? 'Email atau password salah' })
    } else if (status === 422 && data?.errors) {
      setErrors(data.errors)                           // { email: '...', password: '...' }
    } else if (status === 409) {
      setField('email', data?.message ?? 'Email sudah terdaftar')
    } else {
      formError.value = 'Gagal terhubung ke server. Coba lagi.'   // form-level
    }
  }
})
</script>
```

Alurnya: submit → `handleSubmit` **auto preventDefault** → seluruh field divalidasi Zod → invalid: callback tidak dipanggil dan `errors` terisi; valid: callback jalan dengan `values` bersih, `isSubmitting` otomatis `true` lalu `false` saat promise selesai → respons 401/422 dipetakan balik ke field lewat `setErrors`.

### Nuxt module: `@vee-validate/nuxt`

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@vee-validate/nuxt'],
  veeValidate: {
    autoImports: true,                 // composable di-auto-import
    componentNames: {                  // opsional: hindari bentrok dengan case-insensitive
      Form: 'VeeForm', Field: 'VeeField',
      FieldArray: 'VeeFieldArray', ErrorMessage: 'VeeErrorMessage',
    },
  },
})
```

Fitur modul: auto-import komponen + composable, dan **deteksi zod/yup** sehingga `toTypedSchema` yang sesuai tersedia otomatis. Type ekspol boros dihindari agar tidak bentrok dengan library lain — import manual dari `vee-validate` bila perlu.

## E. Alternatif (roadmap #52 & #53 — baca saja)

> **Keputusan pemilik proyek**: AskVue memakai **VeeValidate + Zod**. Vuelidate dan FormKit cukup **dipahami konsepnya** (tanda `baca` di [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)), tidak diimplement.

### #52 Vuelidate — model-based, ringan

Validation rules dideklarasikan **sebelah data** dengan struktur objek yang **identik dengan struktur state**, lalu diaktifkan lewat composable:

```js
import { reactive, computed } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required, email, minLength } from '@vuelidate/validators'

const state = reactive({ firstName: '', contact: { email: '' } })
const rules = computed(() => ({
  firstName: { required, minLength: minLength(3) },     // mencocokkan struktur state
  contact: { email: { required, email } },
}))
const v$ = useVuelidate(rules, state)                   // v$ adalah computed → .value di setup
```

Karakteristik (halaman Guide / Advanced Usage):

- **Hanya validasi** — tidak punya form state, submit handler, atau binding input; kamu tetap memegang `v-model` sendiri.
- State `v$` reaktif; properti kunci per node: `$dirty`, `$error`, `$invalid`, `$pending`, `$errors` (array objek `{ $property, $validator, $message, $uid }`), `$silentErrors`.
- Interaksi: `$touch()` / `$reset()` (bisa seluruh tree), proxy `v$.name.$model` (set value sekaligus `$touch`), `$autoDirty: true`, `$lazy: true` (validasi jalan setelah dirty).
- Submit: `const ok = await v$.$validate()` → boolean sekaligus menampilkan error yang tersembunyi.
- Collection: **$each dihapus di Vuelidate 2** → alternatif: `helpers.forEach({...})` (bisa mahal di collection besar), komponen `<ValidateEach>` dari `@vuelidate/components`, atau (recommended) **nested validations**: komponen child punya `useVuelidate` sendiri dan hasilnya terkumpul otomatis ke parent.
- Server error: `$externalResults` (ref/reactive) untuk pesan 422; i18n lewat `createI18nMessage({ t })`.
- **Status: LTS** — halaman resminya sendiri merekomendasikan alternatif aktif: **Regle** (model-based, TS lebih baik, integrasi Zod/Valibot), **vee-validate** (composable), **VueForm** (UI-based).

### #53 FormKit — form framework opinionated

Satu primitive `<FormKit type="...">` untuk input, label, help, validasi, dan **self-structuring data** — nested `group` otomatis membentuk objek tanpa binding manual (contoh homepage: `type="group" name="address"` → `values.address.*` tanpa satu pun `v-model`).

Fitur validasi (halaman Validation):

- Deklarasi inline: `validation="required|email"`, argumen dengan `:` (`between:20,50`), atau **array syntax** untuk tipe JS nyata (regex): `validation={[['matches', /^\d{3}-\d{3}-\d{4}$/]]}`.
- **30+ rule bawaan**: `required`, `email`, `min`, `max`, `length`, `between`, `confirm`, `matches`, `url`, `date_between`, `accepted`, `require_one`, dll; custom rule = fungsi `(node) => boolean`.
- `validation-visibility`: `blur` (default) | `live` | `dirty` | `submit` — inherit lewat `config` di level form/group.
- **Rule hints**: `(500)` debounce, `+` jalankan walau kosong, `*` paksa jalankan walau rule sebelumnya gagal, `?` optional (tidak memblokir submit).
- Pesan: `validation-messages` per input (string/fungsi), `validation-label`, pesan global via config `messages`; `<FormKitSummary>`/`getValidationMessages` untuk ringkasan error.
- Validasi selalu dihitung realtime oleh reaktivitas fine-grained — **memanggil validasi secara manual dianggap anti-pattern** di FormKit.
- Homepage menonjolkan *schema overrides* (form dinamis dari JSON/schema) dan lini **FormKit Pro** (berbayar) untuk input/fitur lanjutan.

### Kapan dipilih

<table>
<thead>
  <tr>
    <th>
      Kriteria
    </th>
    
    <th>
      <strong>
        VeeValidate
      </strong>
      
       (AskVue)
    </th>
    
    <th>
      Vuelidate
    </th>
    
    <th>
      FormKit
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Ruang lingkup
    </td>
    
    <td>
      validasi + state form (<strong>
        headless
      </strong>
      
      )
    </td>
    
    <td>
      validasi model saja
    </td>
    
    <td>
      framework form penuh (UI + state + validasi)
    </td>
  </tr>
  
  <tr>
    <td>
      Learning curve
    </td>
    
    <td>
      sedang (composable + skema)
    </td>
    
    <td>
      rendah (rules mirip state)
    </td>
    
    <td>
      tinggi (opini & API sendiri)
    </td>
  </tr>
  
  <tr>
    <td>
      Skema TypeScript
    </td>
    
    <td>
      <strong>
        Zod/Yup via <code>
          toTypedSchema
        </code>
      </strong>
    </td>
    
    <td>
      terbatas (validator per properti)
    </td>
    
    <td>
      milik sendiri (bukan Zod-first)
    </td>
  </tr>
  
  <tr>
    <td>
      Integrasi UI lib
    </td>
    
    <td>
      sangat baik (headless)
    </td>
    
    <td>
      sangat baik
    </td>
    
    <td>
      justru menyediakan UI-nya
    </td>
  </tr>
  
  <tr>
    <td>
      Ecosystem resolver
    </td>
    
    <td>
      <strong>
        resolver Zod/Yup resmi
      </strong>
    </td>
    
    <td>
      regle sebagai penerus
    </td>
    
    <td>
      tidak perlu resolver
    </td>
  </tr>
  
  <tr>
    <td>
      Status
    </td>
    
    <td>
      aktif
    </td>
    
    <td>
      <strong>
        LTS
      </strong>
      
       (rekomendasi migrasi)
    </td>
    
    <td>
      aktif (Pro berbayar)
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan dipilih
    </td>
    
    <td>
      form produksi dengan design system sendiri
    </td>
    
    <td>
      validasi murni di state yang sudah ada, dependency minimal
    </td>
    
    <td>
      banyak form seragam, siap ikut konvensi + UI bawaan
    </td>
  </tr>
  
  <tr>
    <td>
      AskVue
    </td>
    
    <td>
      <strong>
        ya — implement
      </strong>
    </td>
    
    <td>
      tidak (cukup <code>
        baca
      </code>
      
      )
    </td>
    
    <td>
      tidak (cukup <code>
        baca
      </code>
      
      )
    </td>
  </tr>
</tbody>
</table>

## F. Nuxt: Server Route untuk Submit (bagian dari #50/#51)

Server Nuxt = **Nitro** (di atas h3). File di `server/api/` otomatis jadi endpoint:

```ts
// server/api/auth/login.post.ts — suffix .post = hanya menerima POST (lain → 405)
import { z } from 'zod'

const bodySchema = z.object({
  email: z.email(),
  password: z.string().min(8),
})

export default defineEventHandler(async (event) => {
  // baca body; readValidatedBody memvalidasi dengan skema yang sama
  const body = await readValidatedBody(event, (b) => bodySchema.parse(b))
  // alternatif tanpa skema: const body = await readBody(event)

  const user = await authenticate(body)          // ke DB / layanan eksternal
  if (!user) {
    throw createError({ status: 401, message: 'Email atau password salah' })
  }
  return { email: user.email }                   // default 200 + JSON
})
```

- `readBody(event)` / `readValidatedBody(event, validator)` untuk body; `getQuery(event)` untuk query; `getRouterParam(event, 'id')` untuk param.
- Status code: **throw createError({ status, message })** untuk error (400/401/404/422/500) atau `setResponseStatus(event, 202)` untuk status sukses non-200. Tanpa error → `200 OK`; error tak tertangkap → `500`.
- `readBody` pada GET melempar **405 Method Not Allowed** — gunakan nama file `*.post.ts`.
- **Jangan impor kode Vue** (component/composable) ke `server/*` dan sebaliknya (batas build Nitro; `#server` alias hanya untuk kode server).

**Client validation ≠ server validation:**

```js
// client: UX — error cepat, tanpa round-trip (vee-validate + Zod)
// server: keamanan — WAJIB validasi ulang, jangan percaya client
const parsed = bodySchema.safeParse(await readBody(event))
if (!parsed.success) {
  throw createError({
    status: 422,
    data: { errors: Object.fromEntries(
      parsed.error.issues.map((i) => [i.path.join('.') || '_form', i.message])
    )},
  })
}
```

Kontrak error 422 `{ errors: { field: 'pesan' } }` persis yang dimetakan `setErrors` di bagian D — **skema Zod yang sama diimpor dari shared module** agar aturan tidak pernah drift (lihat pitfall #8).

Loading state di client: `isSubmitting` (vee-validate) menyalakan `disabled`/`aria-busy` tombol selama `$fetch` berjalan; jangan lupa `try/catch/finally` (bagian B). Endpoint & `runtimeConfig` dasar: halaman Server Nuxt; state lintas-rute (wizard) memakai `useState` — hati-hati aturan serialisasi di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

## Perbandingan

### Lima pendekatan dalam satu tabel

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Manual (<code>
        computed
      </code>
      
      /ref)
    </th>
    
    <th>
      <strong>
        VeeValidate
      </strong>
    </th>
    
    <th>
      Vuelidate (<code>
        baca
      </code>
      
      )
    </th>
    
    <th>
      FormKit (<code>
        baca
      </code>
      
      )
    </th>
    
    <th>
      Yup/Zod saja
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Roadmap
    </td>
    
    <td>
      —
    </td>
    
    <td>
      <strong>
        #51 implement
      </strong>
    </td>
    
    <td>
      #52 baca
    </td>
    
    <td>
      #53 baca
    </td>
    
    <td>
      pendukung #51
    </td>
  </tr>
  
  <tr>
    <td>
      Scope
    </td>
    
    <td>
      semua sendiri
    </td>
    
    <td>
      validasi + state form
    </td>
    
    <td>
      validasi model
    </td>
    
    <td>
      UI + state + validasi
    </td>
    
    <td>
      validasi data saja
    </td>
  </tr>
  
  <tr>
    <td>
      State form (<code>
        values
      </code>
      
      , <code>
        meta
      </code>
      
      )
    </td>
    
    <td>
      kumpulkan sendiri
    </td>
    
    <td>
      <strong>
        built-in
      </strong>
    </td>
    
    <td>
      sendiri
    </td>
    
    <td>
      <strong>
        built-in
      </strong>
    </td>
    
    <td>
      sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      Error per field
    </td>
    
    <td>
      manual
    </td>
    
    <td>
      <strong>
        <code>
          errors
        </code>
        
        /<code>
          errorBag
        </code>
      </strong>
    </td>
    
    <td>
      <code>
        $errors
      </code>
    </td>
    
    <td>
      <strong>
        built-in
      </strong>
    </td>
    
    <td>
      manual mapping <code>
        issues
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Submit handler
    </td>
    
    <td>
      sendiri
    </td>
    
    <td>
      <strong>
        <code>
          handleSubmit
        </code>
      </strong>
      
       (+auto prevent + tunggu async)
    </td>
    
    <td>
      sendiri (<code>
        $validate()
      </code>
      
      )
    </td>
    
    <td>
      <strong>
        <code>
          type="form"
        </code>
        
         + onSubmit
      </strong>
    </td>
    
    <td>
      sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      Validasi async
    </td>
    
    <td>
      manual
    </td>
    
    <td>
      <strong>
        built-in
      </strong>
      
       (<code>
        meta.pending
      </code>
      
      , menunggu saat submit)
    </td>
    
    <td>
      <code>
        $pending
      </code>
    </td>
    
    <td>
      built-in (hint debounce)
    </td>
    
    <td>
      <code>
        safeParseAsync
      </code>
      
       manual
    </td>
  </tr>
  
  <tr>
    <td>
      Timing trigger
    </td>
    
    <td>
      kamu tentukan
    </td>
    
    <td>
      konfigurasi per field
    </td>
    
    <td>
      <code>
        $lazy
      </code>
      
      /<code>
        $autoDirty
      </code>
    </td>
    
    <td>
      <code>
        validation-visibility
      </code>
    </td>
    
    <td>
      kamu tentukan
    </td>
  </tr>
  
  <tr>
    <td>
      Skema TS
    </td>
    
    <td>
      tulis tipe manual
    </td>
    
    <td>
      <strong>
        Zod/Yup → typed values
      </strong>
    </td>
    
    <td>
      terbatas
    </td>
    
    <td>
      milik sendiri
    </td>
    
    <td>
      <strong>
        <code>
          z.infer
        </code>
        
         terbaik
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Learning curve
    </td>
    
    <td>
      rendah (tapi banyak yang dikerjakan)
    </td>
    
    <td>
      sedang
    </td>
    
    <td>
      rendah
    </td>
    
    <td>
      tinggi
    </td>
    
    <td>
      rendah–sedang
    </td>
  </tr>
  
  <tr>
    <td>
      Resolver ecosystem
    </td>
    
    <td>
      n/a
    </td>
    
    <td>
      <strong>
        resmi: <code>
          @vee-validate/zod
        </code>
        
        , Yup
      </strong>
    </td>
    
    <td>
      tidak perlu (skema lewat Regle)
    </td>
    
    <td>
      tidak perlu
    </td>
    
    <td>
      n/a (dipakai library lain)
    </td>
  </tr>
  
  <tr>
    <td>
      UI
    </td>
    
    <td>
      kamu
    </td>
    
    <td>
      <strong>
        headless
      </strong>
    </td>
    
    <td>
      headless
    </td>
    
    <td>
      opinionated
    </td>
    
    <td>
      kamu
    </td>
  </tr>
  
  <tr>
    <td>
      Bundle / opini
    </td>
    
    <td>
      0 dependency
    </td>
    
    <td>
      ringan, headless
    </td>
    
    <td>
      sangat ringan
    </td>
    
    <td>
      paling berat/opinionated
    </td>
    
    <td>
      ringan
    </td>
  </tr>
  
  <tr>
    <td>
      Status
    </td>
    
    <td>
      —
    </td>
    
    <td>
      aktif
    </td>
    
    <td>
      <strong>
        LTS
      </strong>
    </td>
    
    <td>
      aktif (Pro)
    </td>
    
    <td>
      aktif
    </td>
  </tr>
  
  <tr>
    <td>
      Pilihan AskVue
    </td>
    
    <td>
      hanya form trivial
    </td>
    
    <td>
      <strong>
        ya
      </strong>
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      tidak
    </td>
    
    <td>
      ya (sebagai skema)
    </td>
  </tr>
</tbody>
</table>

### Decision guide

1. **1–3 field, aturan statis, tanpa library** → manual `computed` + `@submit.prevent` (bagian A/B).
2. **Form produksi, error per field, TypeScript, design system sendiri** → **VeeValidate + Zod** (bagian C/D). Inilah pilihan AskVue.
3. **Hanya butuh validasi murni di atas state yang sudah ada** → Vuelidate dipahami; untuk proyek baru pertimbangkan penerusnya (Regle).
4. **Banyak form sering sama, ingin UI + validasi + state sekaligus** → FormKit; siap mengadopsi konvensinya.
5. **Skema dibutuhkan di dua sisi (client & server)** → Zod tetap fondasinya, berapa pun library form yang dipilih.

## Pitfall / Kesalahan Umum

### 1. Validasi hanya di client

```js
// SALAH: form valid = data aman — user bisa bypass (fetch langsung, JS mati)
if (formValid.value) await api.post(form)
// BENAR: server tetap memvalidasi dengan skema yang sama
// (client validation = UX, bukan keamanan) — lihat bagian F
```

### 2. `.number` tidak pernah memberi `NaN` — dan tidak pernah memberi `0` untuk kosong

```vue
<input v-model.number="age" />
<!-- SALAH -->
<!-- if (age.value < 18) tolak()        → '' < 18 === true, padahal belum diisi -->
<!-- if (Number.isNaN(age.value)) ...   → hampir tidak pernah true -->
<!-- BENAR -->
<!-- if (age.value === '' || typeof age.value === 'string') tampilkan('Wajib angka')
     else if (age.value < 18) tampilkan('Minimal 18') -->
```

Ingat: `.number` mempertahankan string asli bila `parseFloat` gagal; `valueAsNumber` DOM memberi `NaN` — dua perilaku berbeda.

### 3. Mempercayai nilai awal dari data async tanpa reset

```js
// SALAH: initialValues_snapshot dibuat saat setup; data tiba belakangan
const { handleSubmit } = useForm({ initialValues: snapshot })   // snapshot = {}
watch(data, (d) => { /* isi form manual satu-satu */ })         // meta/initial basi

// BENAR: setelah data tiba, jadikan nilai baru sebagai initial
watch(data, (d) => { resetForm({ values: d }, { force: true }) })   // vee-validate
// atau untuk form manual: Object.assign(form, d) + simpan salinan initial baru
```

Tanpa reset, `meta.dirty` menyesatkan, tombol Simpan salah status, dan reset berikutnya mengembalikan data lama.

### 4. Salah memilih waktu validasi (on-type vs on-submit)

```js
// SALAH: aturan berat/async jalan tiap ketukan → flicker error + request beruntun
defineField('username', { validateOnInput: true })
// BENAR: validasi murah saat blur; aturan async saat blur/submit saja
defineField('username', { validateOnInput: false, validateOnBlur: true })
// form pendek: submit langsung memicu validasi semua field (vee-validate: handleSubmit)
```

UX yang benar: error muncul setelah `touched`/percobaan submit (bagian B.4), bukan sebelum user mengetik.

### 5. Lupa `await` pada async submit / race condition

```js
// SALAH: request dikirim tanpa menunggu hasil, error tak tertangkap
onSubmit = () => { api.post(values); reset() }
// SALAH: validasi manual tanpa await — rule async (cek unik) mungkin belum selesai
if ((await validate()).valid) send()   // bahkan begini pun handleSubmit lebih andal
// BENAR: serahkan ke handleSubmit — ia menunggu seluruh validasi (termasuk async)
const onSubmit = handleSubmit(send)
```

### 6. Double submit tanpa guard

```vue
<!-- SALAH: klik 2x / Enter+Klik = 2 request -->
<button type="submit">Kirim</button>
<!-- BENAR: kunci selama pending -->
<button type="submit" :disabled="isSubmitting">Kirim</button>
```

```js
async function submit() {
  if (submitting.value) return          // guard kedua di dalam handler
  submitting.value = true
  try { /* ... */ } finally { submitting.value = false }
}
```

Hindari juga `@keydown.enter="submit"` pada input dalam `<form @submit.prevent>` — submit jadi dobel (bagian B.6).

### 7. Pesan error tidak terhubung ke input (a11y)

```vue
<!-- SALAH: error hanya merah, screen reader tidak tahu, tidak ada label link -->
<input type="email" v-model="email" placeholder="Email" />
<span class="red">{{ emailError }}</span>

<!-- BENAR: label + aria-invalid + aria-describedby + role="alert" -->
<label for="email">Email</label>
<input id="email" v-model="email" type="email"
       aria-invalid="true" aria-describedby="email-error" />
<p v-if="emailError" id="email-error" role="alert">{{ emailError }}</p>
```

Detail pola: bagian B.9 dan docs Accessibility Vue.

### 8. Skema client/server drift

```js
// SALAH: aturan panjang password ditulis dua tempat lalu berbeda
// client: z.string().min(8)   ·   server: if (password.length < 10) tolak
// → user lolos client, ditolak server (atau sebaliknya)
// BENAR: satu skema di shared module, diimpor kedua sisi
import { bodySchema } from 'shared/validation'     // dipakai <Form> dan readValidatedBody
```

Kontrak error juga harus sama: `{ errors: { field: 'pesan' } }` (bagian F).

### 9. `v-model` pada komponen custom tanpa `defineModel`

```vue
<!-- SALAH: child tidak meng-emit apa pun → v-model parent tidak pernah berubah -->
<script setup>
const value = defineProps(['modelValue'])
</script>

<!-- BENAR (Vue 3.4+): ref dua-arah -->
<script setup>
const model = defineModel()
</script>
<template><input v-model="model" /></template>

<!-- alternatif pre-3.4: prop modelValue + emit update:modelValue, atau computed get/set -->
```

Begitu juga untuk multi-binding (`v-model:title` butuh `defineModel('title')`). Detail: [component-v-model](/concepts/learning/component-v-model).

### 10. `v-model` + `v-bind="field"` pada input yang sama (vee-validate)

```vue
<!-- SALAH: dua controller berebut value → input bisa freeze -->
<Field name="name" v-slot="{ field }">
  <input v-bind="field" v-model="name" />
</Field>

<!-- BENAR: v-model di tag <Field>, input hanya menerima v-bind="field" -->
<Field name="name" v-model="name" v-slot="{ field }">
  <input v-bind="field" />
</Field>
```

### 11. Bonus: destructure objek reactive form

```js
const form = reactive({ email: '' })
const { email } = form                // SALAH: snapshot string, reaktivitas putus
const { email } = toRefs(form)        // BENAR: Ref terhubung
// detail: [[reactivity-fundamentals]]
```

## Quick Reference

<table>
<thead>
  <tr>
    <th>
      Aksi
    </th>
    
    <th>
      Kode
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Binding teks / textarea
    </td>
    
    <td>
      <code>
        <input v-model="text">
      </code>
      
       · <code>
        <textarea v-model="text">
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Checkbox array / radio objek / select multiple
    </td>
    
    <td>
      <code>
        v-model="arr"
      </code>
      
       · <code>
        :value="obj"
      </code>
      
       · <code>
        <select multiple>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Modifier
    </td>
    
    <td>
      <code>
        v-model.lazy.trim.number
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Submit tanpa reload
    </td>
    
    <td>
      <code>
        <form @submit.prevent="onSubmit">
      </code>
      
       + <code>
        novalidate
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Programmatic submit
    </td>
    
    <td>
      <code>
        formRef.value?.requestSubmit()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Zod: skema
    </td>
    
    <td>
      <code>
        z.object({ email: z.email(), age: z.coerce.number() })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Zod: parse
    </td>
    
    <td>
      <code>
        schema.safeParse(v)
      </code>
      
       → <code>
        { success, data | error }
      </code>
      
       · <code>
        error.issues
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Zod: error → field
    </td>
    
    <td>
      <code>
        z.flattenError(e).fieldErrors
      </code>
      
       · <code>
        issues[].path.join('.')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Zod: type
    </td>
    
    <td>
      <code>
        type V = z.infer<typeof schema>
      </code>
      
       (input: <code>
        z.input<>
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useForm
      </code>
    </td>
    
    <td>
      <code>
        useForm({ validationSchema, initialValues })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Submit handler
    </td>
    
    <td>
      <code>
        const onSubmit = handleSubmit(async (values, actions) => …)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Field binding
    </td>
    
    <td>
      <code>
        const [email, emailProps] = defineField('email')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Field lepas form
    </td>
    
    <td>
      <code>
        useField('name', rules, { validateOnValueUpdate })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Error server
    </td>
    
    <td>
      <code>
        setErrors({ email: '…' })
      </code>
      
       / <code>
        setFieldError('email', …)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Reset / status
    </td>
    
    <td>
      <code>
        resetForm({ values }, { force: true })
      </code>
      
       · <code>
        handleReset
      </code>
      
       · <code>
        isSubmitting
      </code>
      
       · <code>
        isValidating
      </code>
      
       · <code>
        submitCount
      </code>
      
       · <code>
        meta
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Rule global
    </td>
    
    <td>
      <code>
        defineRule('min', fn)
      </code>
      
       + <code>
        'required|min:8'
      </code>
      
       / <code>
        { required: true, min: 8 }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Component API
    </td>
    
    <td>
      <code>
        <Form :validation-schema>
      </code>
      
       · <code>
        <Field name>
      </code>
      
       · <code>
        <ErrorMessage name>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Array field
    </td>
    
    <td>
      <code>
        <FieldArray name="x" v-slot="{ fields, push, remove }">
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Zod → vee
    </td>
    
    <td>
      <code>
        toTypedSchema(z.object({...}))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt module
    </td>
    
    <td>
      <code>
        modules: ['@vee-validate/nuxt']
      </code>
      
       (+ <code>
        veeValidate.componentNames
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Server route
    </td>
    
    <td>
      <code>
        defineEventHandler
      </code>
      
       · <code>
        readValidatedBody(event, schema.parse)
      </code>
      
       · <code>
        throw createError({ status: 422, data })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Vuelidate (<code>
        baca
      </code>
      
      )
    </td>
    
    <td>
      <code>
        v$ = useVuelidate(rules, state)
      </code>
      
       · <code>
        await v$.$validate()
      </code>
      
       · <code>
        v$.name.$errors
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      FormKit (<code>
        baca
      </code>
      
      )
    </td>
    
    <td>
      <code>
        <FormKit type="text" validation="required|email" validation-visibility="blur">
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **JS sebagai source of truth** — nilai awal di `ref`/`initialValues`, bukan atribut HTML; `v-model` mengabaikan atribut awal.
2. **Satu skema Zod untuk client dan server** — sumber kebenaran tunggal, bebas drift; letakkan di shared module dan uji dengan unit test murni.
3. **@submit.prevent + novalidate** selalu; jangan andalkan validasi HTML5 bila memakai validasi custom.
4. **Guard double-submit dua lapis**: `disabled` tombol (`isSubmitting`) + early-return di handler.
5. **Tampilkan error hanya setelah touched/percobaan submit** (`meta.touched || submitCount > 0`) — form tidak boleh terasa menyerang.
6. **Error server dipetakan ke field** (`setErrors`), error non-field (jaringan/500) ke banner form-level dengan `role="alert"`.
7. **Validasi mahal/async di blur atau submit** (`validateOnInput: false`); `handleSubmit` menunggu validasi async sampai selesai.
8. **Markup aksesibel**: `label[for]`+`id`, `aria-invalid`, `aria-describedby` menunjuk pesan error, `role="alert"`/`aria-live`, `aria-busy` saat pending; generate id dengan `useId()`.
9. **Reset eksplisit setelah sukses** (`resetForm`/`handleReset` + bersihkan sinyal touched/submitCount) agar `meta.dirty` tidak basi; ingat merge vs `force`.
10. **Jangan simpan token/rahasia di objek form** — bawa lewat header interceptor ([axios-interceptors](/concepts/learning/axios-interceptors)); `values` hanya berisi field payload.
11. **Simpan schema statis di <script setup> (atau markRaw)** — jangan masukkan ke `data()` yang di-deep-reactify (best practices vee-validate).
12. **SSR**: nilai awal deterministik, `focus()`/`document` hanya di `onMounted`, `v-model` baru hidup setelah hydration (bagian B.8).
13. **Test dua jalur wajib**: validasi gagal (request tidak keluar) dan sukses (values sampai ke handler) — plus test skema Zod murni tanpa DOM (bagian C).
14. **Pahami alternatif** (Vuelidate `baca`, FormKit `baca`) untuk wawancara/arsitektur, tapi konsisten dengan stack proyek: **vee-validate + Zod** di AskVue.

## Sumber

Di-fetch sebelum menulis halaman ini:

- [https://vuejs.org/guide/essentials/forms](https://vuejs.org/guide/essentials/forms) — pasangan property/event per elemen, abaikan atribut awal, checkbox array/Set, `true-value`/`false-value` (tidak memengaruhi submission), `:value` non-string, select + jebakan iOS, modifier `.lazy`/`.number`/`.trim` + aturan coercion (`''` bukan `0`, beda dari `valueAsNumber`), IME
- [https://vuejs.org/guide/components/v-model](https://vuejs.org/guide/components/v-model) — `defineModel()`, prop/event di balik layar, multi `v-model` (`v-model:title`), handling modifier komponen (`modifiers`, `set` option)
- [https://vuejs.org/guide/essentials/reactivity-fundamentals.md](https://vuejs.org/guide/essentials/reactivity-fundamentals.md) — cross-link `ref`/`reactive`/`computed`, destructure memutus reaktivitas, catatan SSR/hydration (diakses via varian `.md`)
- [https://vuejs.org/guide/best-practices/accessibility.md](https://vuejs.org/guide/best-practices/accessibility.md) — elemen semantik form, `label[for]`/`id`, `aria-label`/`aria-labelledby`/`aria-describedby`, `useId()`, `type` pada tombol
- [https://vee-validate.logaretm.com/v4/guide/overview/](https://vee-validate.logaretm.com/v4/guide/overview/) — dua flavor (composition & HOC), headless, instalasi
- [https://vee-validate.logaretm.com/v4/api/use-form/](https://vee-validate.logaretm.com/v4/api/use-form/) — arguments, `errors`/`errorBag`/`values`/`meta`, `handleSubmit` (+`withControlled`, `FormActions`), `submitForm`, `setErrors`/`setFieldError`/`resetForm`(+`force`)`/handleReset`, `defineField` (baru) vs `useFieldModel`/`defineInputBinds`/`defineComponentBinds` (deprecated), typing
- [https://vee-validate.logaretm.com/v4/api/use-field/](https://vee-validate.logaretm.com/v4/api/use-field/) — bentuk rules (string/object/function/yup), `value`/`errorMessage`/`meta`, `handleChange`/`handleBlur`, options (`validateOnValueUpdate`, `bails`, `standalone`, `syncVModel`, `checkedValue`, …), warning `meta.valid`
- [https://vee-validate.logaretm.com/v4/api/field/](https://vee-validate.logaretm.com/v4/api/field/) — props `as`/`type`/`validateOn*` (default: change+blur+modelUpdate), slot `field`/`componentField`, konflik `v-model` vs `v-bind="field"`, file input, `select[multiple]` parsial
- [https://vee-validate.logaretm.com/v4/guide/global-validators/](https://vee-validate.logaretm.com/v4/guide/global-validators/) — `defineRule`, argumen rule & `ValidationContext`, `confirmed:@field`, object expressions, `@vee-validate/rules`, daftar rule
- [https://vee-validate.logaretm.com/v4/integrations/zod-schema-validation/](https://vee-validate.logaretm.com/v4/integrations/zod-schema-validation/) — `toTypedSchema` field-level & form-level, install, issue `refine` saat key hilang
- [https://vee-validate.logaretm.com/v4/integrations/nuxt/](https://vee-validate.logaretm.com/v4/integrations/nuxt/) — auto-import, deteksi zod/yup, `autoImports`, `componentNames`
- [https://zod.dev/](https://zod.dev/) — overview Zod 4.6, fitur, instalasi, requirement `strict`
- [https://zod.dev/basics](https://zod.dev/basics) — `parse`/`safeParse`/`safeParseAsync`/`validate`, bentuk `error.issues`, `z.infer`/`z.input`/`z.output`
- [https://zod.dev/api](https://zod.dev/api) — `z.object` (strict/loose/catchall/extend/pick/omit/partial), `z.string` (min/max/regex), `z.email` top-level, `z.coerce`, `z.enum` (+`as const`), `.refine`/`.superRefine`, union/discriminatedUnion
- [https://nuxt.com/docs/4.x/getting-started/server](https://nuxt.com/docs/4.x/getting-started/server) — overview Nitro/h3, endpoint & middleware, hybrid rendering
- [https://nuxt.com/docs/4.x/directory-structure/server](https://nuxt.com/docs/4.x/directory-structure/server) — `defineEventHandler`, `readBody`/`readValidatedBody`, suffix method (405), `createError`, `setResponseStatus`, `#server` alias, larangan impor kode Vue
- [https://vuelidate-next.netlify.app/](https://vuelidate-next.netlify.app/) — `useVuelidate`, rules mencocokkan struktur state, bentuk `$errors`, **status LTS** + daftar alternatif (Regle, vee-validate, VueForm)
- [https://vuelidate-next.netlify.app/guide](https://vuelidate-next.netlify.app/guide) — `$dirty`/`$error`/`$invalid`, `$touch`/`$model`/`$autoDirty`/`$lazy`, `$validate()`, collective properties
- [https://vuelidate-next.netlify.app/advanced_usage](https://vuelidate-next.netlify.app/advanced_usage) — Composition API (refs/reactive/computed rules), nested validations, **$each dihapus** → `helpers.forEach` & `<ValidateEach>`, `$scope`/`$stopPropagation`, `$externalResults`, i18n `createI18nMessage`, `$validationGroups`
- [https://formkit.com/](https://formkit.com/) — single-component API, self-structuring data (`type="group"`), schema overrides, FormKit Pro
- [https://formkit.com/essentials/validation](https://formkit.com/essentials/validation) — string/array syntax, 30+ rule, `validation-visibility`, rule hints `(ms)`/`+`/`*`/`?`, custom rules `(node) => boolean`, `validation-messages`, `<FormKitSummary>`, "triggering validation = anti-pattern"

**Catatan URL (koreksi setelah fetch):**

- `https://vee-validate.logodesign.dev/` dan `https://vee-validate.logodesign.dev/integrations/zod` **gagal diakses** (transport error) — domain docs vee-validate yang hidup adalah **https://vee-validate.logaretm.com/v4/**; seluruh halaman vee-validate diambil dari sana (guide/overview, api/use-form, api/use-field, api/field, guide/global-validators, integrations/zod-schema-validation, integrations/nuxt).
- `https://vuejs.org/guide/best-practices/forms` **404** — Vue docs tidak punya halaman best-practices khusus forms; materi practices diturunkan dari docs vee-validate + halaman Accessibility Vue.
- `https://nuxt.com/docs/4.x/getting-started/server` hanya overview; detail body/status code ada di `https://nuxt.com/docs/4.x/directory-structure/server` (keduanya di-fetch).
- `https://vuelidate-next.netlify.app/` masih hidup (tidak perlu fallback ke README GitHub).
- Tidak diverifikasi dari URL terdaftar (pengetahuan umum platform web): API `HTMLFormElement.requestSubmit()` dan detail ARIA `role="alert"`/`aria-live` yang tidak tercantum eksplisit di halaman Accessibility Vue (pola `aria-describedby`/`aria-label` sendiri terverifikasi di halaman itu).

## Related

- [template-syntax](/concepts/learning/template-syntax) — ekspresi & interpolation yang dipakai untuk menampilkan nilai form/error
- [template-directives](/concepts/learning/template-directives) — `v-model` sebagai directive, sintaks binding
- [vue-template-fundamentals](/concepts/learning/vue-template-fundamentals) — struktur template & compiler yang mengekspansi `v-model`
- [single-file-components](/concepts/learning/single-file-components) — `<script setup>` tempat seluruh state form dideklarasikan
- [component-registration](/concepts/learning/component-registration) — komponen input custom yang diregistrasi & dipakai di form
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — atribut default (`type`, `required`, `id`) jatuh ke elemen render; relevan untuk `<Field>`/`defineField` props
- [props](/concepts/learning/props) — arah data satu-satunya; form state tidak boleh dimutasi lewat props
- [component-events](/concepts/learning/component-events) — `emit('loggedIn', …)` setelah submit sukses; `update:modelValue` di balik `v-model`
- [component-v-model](/concepts/learning/component-v-model) — `v-model` level komponen, `defineModel`, multi binding, modifier komponen
- [slots](/concepts/learning/slots) — scoped slot `<Field v-slot="{ field }">` dan slot state `<Form v-slot>`
- [provide-inject](/concepts/learning/provide-inject) — menyediakan konfigurasi validasi/i18n ke subtree form
- [async-components](/concepts/learning/async-components) — input berat (date picker, editor) dimuat lazy saat dibutuhkan form
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`/`reactive`/`computed` untuk state & turunan form, `useState` SSR
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — `onMounted` untuk focus/init client-only setelah hydration
- [event-handling](/concepts/learning/event-handling) — `@submit.prevent`, `@keydown.enter`, modifier event
- [global-properties](/concepts/learning/global-properties) — registrasi `defineRule` global / plugin vee-validate di entry-point
- [custom-directives](/concepts/learning/custom-directives) — pola directive untuk perilaku input reusable (mis. fokus/mask)
- [error-handling](/concepts/learning/error-handling) — error async di handler submit yang lolos try/catch
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #49–#53 (implement #49–#51, baca #52–#53) dari 82 topik
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — jalur belajar dasar Vue yang mendahului seksi Forms Handling
