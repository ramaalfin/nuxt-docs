# Component v-model

> 

## Component v-model

> **Urutan baca**: #8, #27 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 9. Forms Handling (#8) & 4. Directives (#27).
> Sebelumnya: #7 event-handling → [event-handling](/concepts/learning/event-handling) · Berikutnya: #9 computed-properties → [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa v-model di komponen custom terasa seperti sulap?**
Saat menulis `<InputCari v-model="kata">`, sebenarnya Vue mengubahnya jadi dua
hal: prop `modelValue` yang dikirim turun, dan event `update:modelValue` yang
dikirim balik — pola props+emit yang sudah dikenal, hanya distandarkan.
Memahami "isi sulapnya" membuat teman-teman bisa membuat komponen form
sendiri, bahkan dengan beberapa `v-model` sekaligus (mis. `v-model:nama` +
`v-model:email`) tanpa menunggu library orang.

`v-model` pada komponen memungkinkan **two-way binding** antara parent dan child. Sejak Vue 3.4, gunakan `defineModel()` macro untuk implementasi yang lebih simpel.

## Basic Usage

### Menggunakan `defineModel()` (Vue 3.4+ — Recommended)

```vue
<!-- Child component -->
<script setup>
const model = defineModel()

function update() {
  model.value++
}
</script>

<template>
  <div>Parent bound v-model is: {{ model }}</div>
  <button @click="update">Increment</button>
</template>
```

```vue
<!-- Parent component -->
<template>
  <Child v-model="countModel" />
</template>
```

`defineModel()` mengembalikan **ref** yang:

- `.value` nya disinkronkan dengan value dari parent `v-model`
- Saat dimutasi oleh child, parent bound value juga ikut update

### Wrap Native Input

```vue
<script setup>
const model = defineModel()
</script>

<template>
  <input v-model="model" />
</template>
```

## Under the Hood

`defineModel()` adalah convenience macro. Compiler mengubahnya menjadi:

```text
defineModel()
    ↓
modelValue prop + update:modelValue event
```

### Implementasi Manual (Pre 3.4)

```vue
<script setup>
const props = defineProps(['modelValue'])
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <input
    :value="props.modelValue"
    @input="emit('update:modelValue', $event.target.value)"
  />
</template>
```

### Apa yang Terjadi di Parent

```vue
<!-- Saat parent menulis: -->
<Child v-model="foo" />

<!-- Compiler mengubahnya menjadi: -->
<Child
  :modelValue="foo"
  @update:modelValue="$event => (foo = $event)"
/>
</template>
```

## Options API: Implementasi Manual v-model

Untuk komponen non-`<script setup>` (atau proyek Vue 3.3 ke bawah), v-model diimplementasikan dengan pasangan **prop modelValue + event update:modelValue**:

```vue
<script>
export default {
  props: ['modelValue'],
  emits: ['update:modelValue']
}
</script>

<template>
  <input
    :value="modelValue"
    @input="$emit('update:modelValue', $event.target.value)"
  />
</template>
```

### Versi Computed Getter/Setter

Cara kedua: membungkus prop + emit dalam writable `computed`, sehingga template child tetap bisa memakai `v-model` (dan modifier native) di elemen input:

```vue
<script>
export default {
  props: ['modelValue'],
  emits: ['update:modelValue'],
  computed: {
    value: {
      get() {
        return this.modelValue
      },
      set(value) {
        this.$emit('update:modelValue', value)
      }
    }
  }
}
</script>

<template>
  <input v-model="value" />
</template>
```

### Named v-model di Options API

```vue
<script>
export default {
  props: ['title'],
  emits: ['update:title']
}
</script>

<template>
  <input
    type="text"
    :value="title"
    @input="$emit('update:title', $event.target.value)"
  />
</template>
```

### Modifiers di Options API

Modifier datang sebagai prop dengan pola `arg + "Modifiers"` (default `modelModifiers`):

```vue
<script>
export default {
  props: {
    modelValue: String,
    modelModifiers: { default: () => ({}) }
  },
  emits: ['update:modelValue'],
  created() {
    console.log(this.modelModifiers) // { capitalize: true }
  },
  methods: {
    emitValue(e) {
      let value = e.target.value
      if (this.modelModifiers.capitalize) {
        value = value.charAt(0).toUpperCase() + value.slice(1)
      }
      this.$emit('update:modelValue', value)
    }
  }
}
</script>

<template>
  <input type="text" :value="modelValue" @input="emitValue" />
</template>
```

Dengan argument, prop-nya menjadi `titleModifiers`:

```vue
<!-- Parent: <MyComponent v-model:title.capitalize="myText" /> -->
<script>
export default {
  props: ['title', 'titleModifiers'],
  emits: ['update:title'],
  created() {
    console.log(this.titleModifiers) // { capitalize: true }
  }
}
</script>
```

## Prop Options

```vue
<script setup>
// Required
const model = defineModel({ required: true })

// Default value
const model = defineModel({ default: 0 })
</script>
```

### ⚠️ Peringatan: Default Value

Jika `defineModel()` punya `default` value dan parent TIDAK mengirim value, bisa terjadi **desync**:

```vue
<!-- Child -->
<script setup>
const model = defineModel({ default: 1 })
</script>

<!-- Parent -->
<script setup>
const myRef = ref() // undefined
</script>

<template>
  <!-- myRef = undefined, tapi model = 1 (desync!) -->
  <Child v-model="myRef" />
</template>
```

## v-model Arguments

`v-model` bisa menerima argument untuk target prop spesifik:

```vue
<!-- Parent -->
<MyComponent v-model:title="bookTitle" />
```

```vue
<!-- Child -->
<script setup>
const title = defineModel('title')
</script>

<template>
  <input type="text" v-model="title" />
</template>
```

### Dengan Prop Options

```js
const title = defineModel('title', { required: true })
```

### Implementasi Manual (Pre 3.4)

```vue
<script setup>
defineProps({ title: { required: true } })
defineEmits(['update:title'])
</script>

<template>
  <input
    type="text"
    :value="title"
    @input="$emit('update:title', $event.target.value)"
  />
</template>
```

## Multiple v-model Bindings

Satu komponen bisa punya beberapa v-model bindings:

```vue
<!-- Parent -->
<UserName
  v-model:first-name="first"
  v-model:last-name="last"
/>
```

```vue
<!-- Child -->
<script setup>
const firstName = defineModel('firstName')
const lastName = defineModel('lastName')
</script>

<template>
  <input type="text" v-model="firstName" />
  <input type="text" v-model="lastName" />
</template>
```

## Custom Modifiers

### Akses Modifiers

```vue
<!-- Parent -->
<MyComponent v-model.capitalize="myText" />
```

```vue
<!-- Child -->
<script setup>
const [model, modifiers] = defineModel()

console.log(modifiers) // { capitalize: true }
</script>

<template>
  <input type="text" v-model="model" />
</template>
```

### Implementasi Modifier dengan `set`

```vue
<script setup>
const [model, modifiers] = defineModel({
  set(value) {
    if (modifiers.capitalize) {
      return value.charAt(0).toUpperCase() + value.slice(1)
    }
    return value
  }
})
</script>

<template>
  <input type="text" v-model="model" />
</template>
```

### Implementasi Manual (Pre 3.4)

```vue
<script setup>
const props = defineProps({
  modelValue: String,
  modelModifiers: { default: () => ({}) }
})
const emit = defineEmits(['update:modelValue'])

function emitValue(e) {
  let value = e.target.value
  if (props.modelModifiers.capitalize) {
    value = value.charAt(0).toUpperCase() + value.slice(1)
  }
  emit('update:modelValue', value)
}
</script>

<template>
  <input type="text" :value="props.modelValue" @input="emitValue" />
</template>
```

## Modifiers dengan Arguments

```vue
<!-- Parent -->
<MyComponent v-model:title.capitalize="myText" />
```

```vue
<!-- Child -->
<script setup>
const [title, titleModifiers] = defineModel('title')

console.log(titleModifiers) // { capitalize: true }
</script>
```

### Multiple Modifiers + Multiple v-model

```vue
<!-- Parent -->
<UserName
  v-model:first-name.capitalize="first"
  v-model:last-name.uppercase="last"
/>
```

```vue
<!-- Child -->
<script setup>
const [firstName, firstNameModifiers] = defineModel('firstName')
const [lastName, lastNameModifiers] = defineModel('lastName')

console.log(firstNameModifiers) // { capitalize: true }
console.log(lastNameModifiers)  // { uppercase: true }
</script>
```

## TypeScript: `defineModel<T>`

### Dasar: Tipe Nilai Model

```vue
<script setup lang="ts">
// Ref<string | undefined> — undefined mungkin karena prop bisa absen
const model = defineModel<string>()

// required / default menghilangkan undefined → Ref<string>
const requiredModel = defineModel<string>({ required: true })
const withDefault = defineModel<string>('title', { default: 'Untitled' })
</script>
```

Bentuk overload-nya (Vue 3.5): `defineModel<T, M, G, S>` — tanpa `default`/`required` hasilnya `ModelRef<T | undefined>`, dengan keduanya hasilnya `ModelRef<T>`.

### Dengan Modifiers

```vue
<script setup lang="ts">
const [model, modifiers] = defineModel<string, 'trim' | 'uppercase'>()
//   ^? Ref<string | undefined>
//   ^? Record<'trim' | 'uppercase', true | undefined>

console.log(modifiers.trim) // true | undefined — key di luar union → TS error
</script>
```

Parameter kedua adalah union **nama modifier**, sehingga akses `modifiers.xxx` di-check oleh TypeScript.

### Dengan `get` / `set` Transformer

```vue
<script setup lang="ts">
const [model, modifiers] = defineModel<string, 'capitalize'>({
  // G/S di-generic-kan mengikuti bentuk value hasil transform
  set(value: string) {
    if (modifiers.capitalize) {
      return value.charAt(0).toUpperCase() + value.slice(1)
    }
    return value
  }
})
</script>
```

### Alternatif Manual (Pre-3.4) yang Tetap Ter-type

```vue
<script setup lang="ts">
const props = defineProps<{ modelValue?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
```

Catatan mode kontrol: bila parent **tidak** mengirim v-model yang sesuai, ref hasil `defineModel()` berperilaku seperti **local ref biasa** — child tetap bisa memutasi tanpa error, tetapi nilai tidak tersinkron ke mana pun.

## Perbandingan: defineModel() vs Manual

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        defineModel()
      </code>
      
       (3.4+)
    </th>
    
    <th>
      Manual props + emit
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Syntax
    </td>
    
    <td>
      1 baris
    </td>
    
    <td>
      Props + Emits
    </td>
  </tr>
  
  <tr>
    <td>
      Modifiers
    </td>
    
    <td>
      Destructuring <code>
        [model, mods]
      </code>
    </td>
    
    <td>
      <code>
        modelModifiers
      </code>
      
       prop
    </td>
  </tr>
  
  <tr>
    <td>
      Type inference
    </td>
    
    <td>
      TypeScript support (<code>
        defineModel<T, M>
      </code>
      
      )
    </td>
    
    <td>
      Manual typing (tulis sendiri tuple emit)
    </td>
  </tr>
  
  <tr>
    <td>
      Verbosity
    </td>
    
    <td>
      Simpel
    </td>
    
    <td>
      Verbose
    </td>
  </tr>
  
  <tr>
    <td>
      Compatibility
    </td>
    
    <td>
      Vue 3.4+
    </td>
    
    <td>
      Semua versi
    </td>
  </tr>
  
  <tr>
    <td>
      Local fallback
    </td>
    
    <td>
      Otomatis jadi local ref bila parent tidak bind
    </td>
    
    <td>
      Selalu menunggu prop dari parent
    </td>
  </tr>
  
  <tr>
    <td>
      Default / required
    </td>
    
    <td>
      Opsi di <code>
        defineModel({ default, required })
      </code>
    </td>
    
    <td>
      <code>
        defineProps({ default, required })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Kontrol transform
    </td>
    
    <td>
      Opsi <code>
        get
      </code>
      
       / <code>
        set
      </code>
    </td>
    
    <td>
      Fungsi manual sebelum <code>
        emit
      </code>
    </td>
  </tr>
</tbody>
</table>

## Pitfall / Kesalahan Umum

### 1. Default value menyebabkan desync (dan object/array harus function)

```vue
<!-- Child -->
<script setup>
// ❌ Parent tidak kirim value → child 1, parent undefined (desync)
const model = defineModel({ default: 1 })
</script>
```

```vue
<!-- Parent -->
<script setup>
const myRef = ref() // undefined
</script>

<template>
  <Child v-model="myRef" /> <!-- myRef = undefined, model = 1 -->
</template>
```

Untuk object/array, default **wajib function** agar tiap instance punya salinan sendiri (juga berlaku di `withDefaults`); reactive props destructure (3.5+) adalah pengecualian yang tidak perlu function:

```vue
<script setup>
// ✅ 3.5+ destructuring: tidak perlu factory
const { list = [] } = defineProps<{ list?: string[] }>()

// ✅ withDefaults: tetap perlu function
const props = withDefaults(defineProps<{ list?: string[] }>(), {
  list: () => []
})
</script>
```

### 2. Dua `defineModel()` dengan nama yang sama

```vue
<script setup lang="ts">
// ❌ Compile error: duplicate model name "modelValue"
const a = defineModel<string>()
const b = defineModel<string>()
</script>
```

```vue
<script setup lang="ts">
// ❌ Compile error: duplicate model name "count"
const a = defineModel<number>('count')
const b = defineModel<number>('count')
</script>
```

```vue
<script setup lang="ts">
// ✅ tiap binding butuh nama prop yang berbeda
const first = defineModel<string>('firstName')
const second = defineModel<string>('lastName')
</script>
```

Cek juga di parent: dua `v-model` tanpa argument pada komponen yang sama juga mengarah ke prop `modelValue` yang sama.

### 3. Modifiers tidak otomatis diterapkan (khusus komponen)

```vue
<!-- ❌ Salah paham: .trim/.number/.lazy built-in HANYA berlaku untuk
     elemen native. Di komponen, modifier dilempar ke child apa adanya -->
<MyInput v-model.trim="text" />
```

```vue
<!-- Child harus menanganinya sendiri -->
<script setup>
const [model, modifiers] = defineModel({
  set(value) {
    return modifiers.trim ? value.trim() : value
  }
})
</script>

<template>
  <input v-model="model" />
</template>
```

Bila child mengabaikan `modifiers`, teks tidak pernah di-trim — diam-diam. Untuk modifier bawaan pada input bungkus-an, lakukan transformasi di `set` (atau pakai `v-model` native di elemen input child, yang otomatis memakai modifier native-nya sendiri).

### 4. Nama argument harus sama dengan nama model di child

```vue
<!-- Parent -->
<UserName v-model:title="first" />
```

```vue
<!-- ❌ Salah: child mendeklarasikan model 'titleText', parent mengirim
     'title' → prop jatuh ke attrs dan tidak ada yang membacanya (senyap) -->
<script setup>
const first = defineModel('titleText')
</script>
```

```vue
<!-- ✅ nama model = nama argument -->
<script setup>
const first = defineModel('title')
</script>
```

Perbedaan casing aman karena Vue menormalisasi prop ke camelCase: `v-model:first-name` cocok baik dengan `defineModel('first-name')` maupun `defineModel('firstName')` — keduanya menghasilkan prop `first-name` / event `update:first-name` di parent, dan Vue mencocokkannya saat runtime. Yang tidak aman adalah **nama yang salah** (typo/argumen beda), karena tidak menghasilkan error, hanya binding yang mati.

Modifier menghasilkan prop `<arg>Modifiers`: `v-model:first-name.capitalize` → compiler menghasilkan prop `first-nameModifiers` (setara `firstNameModifiers` setelah normalisasi) — `defineModel('first-name')` di child mendeklarasikan nama yang sama.

### 5. `v-model` di native input vs di komponen

```vue
<!-- Native: compiler mengubah ke value + input -->
<input v-model="text" />
<!-- = -->
<input :value="text" @input="text = $event.target.value" />

<!-- Component: compiler mengubah ke modelValue + update:modelValue -->
<CustomInput v-model="text" />
<!-- = -->
<CustomInput :model-value="text" @update:model-value="text = $event" />
```

```vue
<!-- ❌ <CustomInput> yang tidak mendeklarasikan modelValue/update:modelValue
     tidak akan bereaksi sama sekali terhadap v-model -->
<script setup>
// kosong — v-model jadi no-op (prop jatuh ke attrs, event tidak didengar)
</script>

<!-- ✅ minimal -->
<script setup>
const model = defineModel()
</script>

<template>
  <input v-model="model" />
</template>
```

Native input juga memakai event `input` (atau `change` untuk `.lazy`), sedangkan komponen memakai event custom — karenanya `v-model` di komponen tidak memiliki perilaku `.lazy`/`.number`/`.trim` otomatis (lihat pitfall #3).

### 6. `defineModel()` butuh Vue 3.4+

```vue
<script setup>
// ❌ Vue < 3.4: defineModel tidak dikenal → error runtime/compile
const model = defineModel()
</script>
```

```vue
<script setup>
// ✅ Fallback universal: implementasi manual props + emit
const props = defineProps(['modelValue'])
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <input
    :value="props.modelValue"
    @input="emit('update:modelValue', $event.target.value)"
  />
</template>
```

Cek versi `vue` di `package.json` sebelum memakai macro; library yang dipublish ke npm sebaiknya menyediakan versi manual agar kompatibel ke bawah.

### 7. Lupa meng-emit saat memutasi manual

```vue
<script setup>
const props = defineProps(['modelValue'])

// ❌ Local copy berubah, parent tidak tahu — UI parent (validasi, counter) stale
function updateLocal(value) {
  // hanya menyimpan di local state...
}
</script>
```

```vue
<script setup>
const props = defineProps(['modelValue'])
const emit = defineEmits(['update:modelValue'])

// ✅ selalu emit perubahan ke parent
function update(value) {
  emit('update:modelValue', value)
}
</script>
```

Dengan `defineModel()`, `model.value = x` sudah otomatis meng-emit — jangan campur kedua pola dalam satu komponen.

## Catatan Nuxt: v-model & SSR

### v-model di Komponen Nuxt

```vue
<!-- app/pages/form.vue — cukup pakai, komponen auto-import -->
<template>
  <AppSearch v-model="query" />
</template>
```

- Komponen di `app/components/` auto-import; `defineModel` adalah compiler macro (3.4+) tanpa import; `ref`/`computed` auto-import.
- Nuxt tidak menge-check tipe secara default — jalankan `npx nuxt typecheck` agar `defineModel<string>` dan named tuple emit ikut ter-validasi ([TypeScript](https://nuxt.com/docs/4.x/guide/concepts/typescript)).

### SSR & Hydration

- **Tidak ada interaksi dua arah di server**: `v-model` hanya menghasilkan HTML + listener; nilai awal harus sudah final saat render server. Perubahan nilai hanya terjadi setelah hydration di browser.
- **Nilai awal wajib deterministik antara server dan client**: nilai dari `Date.now()`, `Math.random()`, atau timezone lokal pada binding `v-model` menyebabkan hydration mismatch. Solusi: seed dari payload (`useState`), render setelah mount (`v-if` + `onMounted` / `<ClientOnly>`), atau `data-allow-mismatch` (Vue 3.5+).
- **State yang di-bind ke v-model harus serializable** bila nilainya diambil dari data server: payload Nuxt (`useState`, hasil `useFetch`) di-JSON-kan — fungsi/class instance tidak bisa melintasi batas server → client.
- **Shared v-model memicu hydration dini**: pada komponen lazy hydration, setiap perubahan prop langsung memicu hydration — mengikat `v-model` ke beberapa komponen lazy berarti satu edit bisa me-hydrate semuanya (lihat [components](https://nuxt.com/docs/4.x/directory-structure/app/components)).
- `emit('update:modelValue')` yang terjadi saat render server memanggil handler parent di server (listener adalah function biasa) — hindari handler yang bergantung pada DOM sebelum hydration.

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
      Basic v-model
    </td>
    
    <td>
      <code>
        const model = defineModel()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Named v-model
    </td>
    
    <td>
      <code>
        const title = defineModel('title')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Required
    </td>
    
    <td>
      <code>
        defineModel({ required: true })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Default
    </td>
    
    <td>
      <code>
        defineModel({ default: 0 })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses modifiers
    </td>
    
    <td>
      <code>
        const [model, mods] = defineModel()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Transform value
    </td>
    
    <td>
      <code>
        defineModel({ set(v) { ... } })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TypeScript
    </td>
    
    <td>
      <code>
        defineModel<string>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TS required
    </td>
    
    <td>
      <code>
        defineModel<string>({ required: true })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TS named
    </td>
    
    <td>
      <code>
        defineModel<number>('count')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TS modifiers
    </td>
    
    <td>
      <code>
        const [m, mods] = defineModel<string, 'trim'>()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Parent bind
    </td>
    
    <td>
      <code>
        <Child v-model="val" />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Named bind
    </td>
    
    <td>
      <code>
        <Child v-model:title="val" />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      With modifiers
    </td>
    
    <td>
      <code>
        <Child v-model.capitalize="val" />
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Manual (pre-3.4)
    </td>
    
    <td>
      <code>
        defineProps(['modelValue'])
      </code>
      
       + <code>
        defineEmits(['update:modelValue'])
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Options API
    </td>
    
    <td>
      <code>
        props: ['modelValue']
      </code>
      
       + <code>
        computed: { value: { get, set } }
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Gunakan defineModel()** — Lebih simpel dari manual props + emit
2. **Hindari default value** — Bisa menyebabkan desync antara parent dan child
3. **Gunakan set untuk transform** — Daripada mutate langsung
4. **Declare named v-model** — Jika komponen punya multiple inputs
5. **Pahami under the hood** — Berguna saat debugging atau menggunakan pre 3.4
6. **Tipekan model dan modifiers** — `defineModel<string, 'trim'>()` agar akses modifiers ter-check
7. **Nama argument v-model = nama model di child** — kebab vs camel aman (Vue menormalisasi), tapi nama yang salah membuat binding mati tanpa error
8. **Jangan campur defineModel() dan manual emit** dalam satu komponen — pilih satu pola
9. **Pastikan nilai awal deterministik di SSR** — hindari random/timezone pada binding `v-model`
10. **Object/array default pakai function** (khusus `withDefaults`; destructuring 3.5+ tidak perlu)

## Sumber

- [https://vuejs.org/guide/components/v-model](https://vuejs.org/guide/components/v-model) — basic usage, under the hood (expand ke `modelValue`/`update:modelValue`), `v-model` arguments, multiple bindings, modifiers + `get`/`set`, warning default value, Options API manual implementation
- [https://vuejs.org/api/sfc-script-setup](https://vuejs.org/api/sfc-script-setup) — `defineModel()` macro (3.4+), opsi prop, modifiers & transformers, `withDefaults`, reactive props destructure, `Usage with TypeScript`
- [https://vuejs.org/guide/typescript/composition-api](https://vuejs.org/guide/typescript/composition-api) — typing component props/emits, `withDefaults` untuk default type-based
- [https://vuejs.org/guide/scaling-up/ssr](https://vuejs.org/guide/scaling-up/ssr) — hydration mismatch, determinisme render server/client, reaktivitas saat SSR
- [https://nuxt.com/docs/4.x/guide/concepts/typescript](https://nuxt.com/docs/4.x/guide/concepts/typescript) — `nuxt typecheck` / vue-tsc untuk validasi `defineModel<T>`
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — Vue APIs & komponen auto-import, `#imports`
- [https://nuxt.com/docs/4.x/directory-structure/app/components](https://nuxt.com/docs/4.x/directory-structure/app/components) — auto-import komponen, delayed hydration & dampak perubahan prop/`v-model` bersama
