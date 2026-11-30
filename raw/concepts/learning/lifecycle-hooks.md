# Lifecycle Hooks

> 

## Lifecycle Hooks

> **Urutan baca**: posisi **#11** dari 82 · seksi **8. Lifecycle Hooks** — [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) · Sebelumnya: [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) (#9–#10) · Berikutnya: [single-file-components](/concepts/learning/single-file-components) (#12)

**Kenapa komponen butuh "umur"?**
Komponen Vue lahir, tumbuh, dan mati — dan momen-momen itu menentukan kapan
kode Anda boleh jalan. Fetch data terlalu cepat (sebelum komponen muncul di
DOM) = sia-sia; lupa membersihkan interval saat komponen mati = memory leak
yang menumpuk diam-diam di aplikasi besar. Lifecycle hooks adalah daftar momen
resmi itu: `onMounted` saat sudah siap di DOM, `onUnmounted` saat waktunya
pergi. Di Nuxt, hooks ini juga yang menentukan kode jalan di server atau
browser.

Setiap instance komponen Vue melewati serangkaian langkah inisialisasi: menyiapkan
observasi data, mengompilasi template, mem-mount instance ke DOM, lalu memperbarui
DOM saat data berubah. Di sepanjang rangkaian itu Vue menjalankan fungsi-fungsi yang
disebut **lifecycle hooks**, sehingga kita bisa menaruh kode kita pada tahap yang tepat.

**Mengapa perlu hooks**:

1. **Efek samping yang butuh DOM** — akses elemen via template ref hanya mungkin
setelah DOM dibuat (`onMounted`).
2. **Pembersihan (cleanup)** — timer, event listener window, koneksi WebSocket harus
dihapus saat komponen dilepas (`onUnmounted`).
3. **Menjalankan kode hanya di client** — di bawah SSR, hook DOM hanya jalan di
browser (lihat bagian Nuxt/SSR).
4. **React terhadap update** — mengukur DOM setelah patch, atau menangkap error dari
subtree (`onErrorCaptured`, lihat [error-handling](/concepts/learning/error-handling)).

## Diagram Lifecycle

### Urutan penuh (satu instance komponen)

```text
CREATE / SETUP
 ─────────────────────────────────────────────────────────────►
 setup() / <script setup>          ← reactive state, props, computed,
 │                                  watchers, provide() disiapkan;
 │                                  register hook harus SINKRONON di sini
 ▼
 [server] onServerPrefetch()       ← hanya saat SSR, menunggu Promise
 │
 ▼
 onBeforeMount()  /  beforeMount() ← state siap, DOM belum ada
 │                                  (TIDAK jalan di server)
 ▼
 render effect pertama → DOM dibuat & di-insert ke parent container
 │
 ▼
 onMounted()  /  mounted()         ← SEMUA child sinkron ter-mount,
 │                                  DOM tree sudah in-document
 │                                  (TIDAK jalan di server)
 ▼
        ┌──────── state berubah ────────┐
        ▼                               │
 onBeforeUpdate() / beforeUpdate()      │  aman membaca & mengubah state
 │                                      │  sebelum patch DOM
 ▼                                      │
 patch DOM                               │
 │                                      │
 ▼                                      │
 onUpdated() / updated() ───────────────┘  parent updated SETELAH child
 │                                          (batching: bisa 1x untuk
 │                                           banyak perubahan → pakai
 │                                           nextTick() bila butuh ketepatan)
 ▼
 [opsional] <KeepAlive> toggle → onActivated() / onDeactivated()
 │
 ▼
 onBeforeUnmount() / beforeUnmount()  ← instance masih berfungsi penuh
 │
 ▼
 unmount: child di-unmount, semua reactive effect (render, computed,
 │        watcher dari setup) di-stop
 ▼
 onUnmounted() / unmounted()          ← tempat cleanup
```

### SSR → client sequence (Nuxt)

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Nitro (server)
    participant V as Vue SSR
    B->>N: GET /chat
    N->>N: server plugins → server middleware
    N->>V: app plugins → route validate → app middleware
    V->>V: render halaman + useFetch/useAsyncData (await payload)
    Note over V: onBeforeMount/onMounted/onUpdated/onUnmounted TIDAK jalan
    V->>N: app:rendered
    N->>B: HTML + __NUXT_DATA__ (payload)
    B->>B: app plugins (client) → validate → middleware
    Note over B: app:beforeMount → mount('#__nuxt') → hydrate → app:mounted
    B->>V: full Vue lifecycle (onMounted, onUpdated, dst. jalan di sini)
    Note over B: data useFetch diambil dari payload, TIDAK di-fetch ulang
```

## Aturan Pendaftaran

1. **Harus sinkron saat setup.** Vue mengasosiasikan callback dengan *active
component instance* yang sedang berjalan, jadi registrasi tidak boleh ditunda:```js
// ❌ tidak bekerja — hook terdaftar pada instance yang salah/tidak ada
setTimeout(() => {
  onMounted(() => {
    // this won't work
  })
}, 100)
```

<br />

Panggilan tidak harus secara leksikal di dalam `setup()`/`<script setup>` —
selama *call stack*-nya sinkron dan berawal dari `setup()`, memanggil
`onMounted()` dari fungsi helper eksternal tetap valid.
2. **this di Options API.** Semua lifecycle hook dipanggil dengan `this` yang
menunjuk ke active instance; karena itu **jangan** mendeklarasikan hook Options
API sebagai arrow function (arrow function meng-`bind` `this` lexical).
3. **setup() selalu duluan.** `setup()` dipanggil sebelum *semua* hook Options
API, termasuk `beforeCreate()`.
4. **Hook per-instance, bukan global.** Tidak ada API "hook untuk semua komponen";
gunakan global mixin/`app.mixin` hanya untuk kebutuhan legacy (tidak direkomendasikan,
lihat [global-properties](/concepts/learning/global-properties)).

## Composition API Hooks

Semua API di bawah wajib dipanggil **sinkron** selama fase `setup()`.

<table>
<thead>
  <tr>
    <th>
      Hook
    </th>
    
    <th>
      Signature
    </th>
    
    <th>
      Kapan dipanggil
    </th>
    
    <th>
      Di server?
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        onBeforeMount
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => void, target?: ComponentInternalInstance | null) => void
      </code>
    </td>
    
    <td>
      Setelah state siap, sebelum render pertama
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onMounted
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => void, target?) => void
      </code>
    </td>
    
    <td>
      Setelah child sinkron ter-mount + DOM in-document
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onBeforeUpdate
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => void, target?) => void
      </code>
    </td>
    
    <td>
      Sebelum patch DOM karena state berubah
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onUpdated
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => void, target?) => void
      </code>
    </td>
    
    <td>
      Setelah patch DOM; parent setelah child
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onBeforeUnmount
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => void, target?) => void
      </code>
    </td>
    
    <td>
      Sebelum instance dilepas, instance masih utuh
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onUnmounted
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => void, target?) => void
      </code>
    </td>
    
    <td>
      Setelah child dilepas + semua effect di-stop
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onActivated
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => void, target?) => void
      </code>
    </td>
    
    <td>
      Setelah masuk DOM dalam tree <code>
        <KeepAlive>
      </code>
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onDeactivated
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => void, target?) => void
      </code>
    </td>
    
    <td>
      Setelah keluar dari tree <code>
        <KeepAlive>
      </code>
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onServerPrefetch
      </code>
    </td>
    
    <td>
      <code>
        (cb: () => Promise<any>) => void
      </code>
    </td>
    
    <td>
      Sebelum komponen di-render di server; server menunggu Promise-nya
    </td>
    
    <td>
      <strong>
        Hanya server
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onErrorCaptured
      </code>
    </td>
    
    <td>
      <code>
        (cb: ErrorCapturedHook) => void
      </code>
    </td>
    
    <td>
      Error dari keturunan tertangkap
    </td>
    
    <td>
      Ya
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onRenderTracked
      </code>
    </td>
    
    <td>
      <code>
        (cb: DebuggerHook) => void
      </code>
    </td>
    
    <td>
      Dependency diretrack (hanya dev)
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onRenderTriggered
      </code>
    </td>
    
    <td>
      <code>
        (cb: DebuggerHook) => void
      </code>
    </td>
    
    <td>
      Dependency memicu render ulang (hanya dev)
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
</tbody>
</table>

Tipe pendukung:

```ts
type ErrorCapturedHook = (
  err: unknown,
  instance: ComponentPublicInstance | null,
  info: string
) => boolean | void

type DebuggerHook = (e: DebuggerEvent) => void
```

### `onBeforeMount()` / `onMounted()`

`onMounted` dipanggil setelah:

- semua child **sinkron** sudah ter-mount (async component dan isi `<Suspense>`**tidak** dihitung);
- DOM tree komponen sudah dibuat dan dimasukkan ke container parent (dijamin
in-document hanya jika root container aplikasi juga in-document).

Karena itu `onMounted` adalah tempat untuk efek samping yang butuh DOM — sekaligus
**batas aman** untuk kode khusus client di aplikasi server-rendered.

```vue
<script setup>
import { ref, onMounted } from 'vue'

const el = ref(null)
const show = ref(false)

onMounted(() => {
  console.log(el.value)          // <div>
  show.value = true              // trigger render kedua setelah DOM ada
})
</script>

<template>
  <div ref="el" v-if="show">Halo</div>
</template>
```

### `onBeforeUpdate()` / `onUpdated()`

- `onBeforeUpdate`: aman membaca DOM **dan** mengubah state sebelum patch.
- `onUpdated`: dipanggil setelah *setiap* update DOM. Banyak perubahan state bisa
di-batch menjadi satu siklus render, jadi kalau butuh DOM setelah perubahan
spesifik, gunakan `nextTick()`:

```vue
<script setup>
import { ref, nextTick, onUpdated } from 'vue')

const count = ref(0)

async function increment() {
  count.value++
  await nextTick()
  // DOM sudah pasti mencerminkan count.value terbaru
  console.log(document.getElementById('count').textContent)
}

onUpdated(() => {
  // dipanggil untuk SEMUA update, bisa berkali-kali
  console.log('render selesai')
})
</script>

<template>
  <button id="count" @click="increment">{{ count }}</button>
</template>
```

### `onBeforeUnmount()` / `onUnmounted()`

`onUnmounted` dipanggil setelah: semua child unmount, dan **semua** reactive
effect komponen (render effect, `computed`/`watcher` yang dibuat di `setup`)
di-stop. Gunakan untuk membersihkan efek manual.

```vue
<script setup>
import { onMounted, onUnmounted } from 'vue'

let intervalId

onMounted(() => {
  intervalId = setInterval(() => {
    /* tick */
  }, 1000)
})

onUnmounted(() => clearInterval(intervalId))
</script>
```

### `onActivated()` / `onDeactivated()`

Hanya dipanggil untuk komponen di dalam tree yang di-cache `<KeepAlive>`. Saat
komponen di-toggle, ia **tidak** unmount/mount ulang, sehingga `onMounted` tidak
dipanggil kembali — pakai `onActivated` untuk refresh data saat kembali tampil.

### `onServerPrefetch()`

Satu-satunya hook data yang berjalan **hanya di server**. Jika callback mengembalikan
Promise, server renderer menunggu sampai selesai sebelum me-render komponen:

```vue
<script setup>
import { ref, onServerPrefetch, onMounted } from 'vue'

const data = ref(null)

onServerPrefetch(async () => {
  // komponen bagian dari request awal → fetch di server (lebih cepat)
  data.value = await fetchOnServer(/* ... */)
})

onMounted(async () => {
  if (!data.value) {
    // null saat mount = komponen di-render di client → fetch di client
    data.value = await fetchOnClient(/* ... */)
  }
})
</script>
```

> Di Nuxt, pola ini sudah dibungkus `useFetch`/`useAsyncData` (lihat bagian SSR).

### `onErrorCaptured()`

Menangkap error yang merambat dari komponen keturunan: render, event handler,
lifecycle hook, `setup()`, watcher, directive hook, transition hook. Mengembalikan
`false` menghentikan propagasi (error dianggap sudah ditangani). Detail lengkap dan
error boundary pattern ada di [error-handling](/concepts/learning/error-handling).

```vue
<script setup>
import { ref, onErrorCaptured } from 'vue'

const error = ref(null)

onErrorCaptured((err, instance, info) => {
  error.value = { message: err.message, info }
  return false // hentikan propagasi ke parent
})
</script>

<template>
  <div v-if="error">
    <p>{{ error.message }}</p>
    <button @click="error = null">Coba lagi</button>
  </div>
  <slot v-else />
</template>
```

### `onRenderTracked()` / `onRenderTriggered()`

Debug hook **hanya mode development**, tidak jalan di server. Dipakai untuk
menyelidiki dependency apa yang me-trigger render ulang (lihat
[Reactivity in Depth](https://vuejs.org/guide/extras/reactivity-in-depth)).

## Options API Hooks

```js
export default {
  beforeCreate() {},  // instance initialized, props sudah di-resolve
  created() {},       // data/computed/methods/watcher siap, $el belum ada
  beforeMount() {},
  mounted() {},
  beforeUpdate() {},
  updated() {},
  beforeUnmount() {},
  unmounted() {},
  activated() {},     // <KeepAlive>
  deactivated() {},
  errorCaptured(err, instance, info) { return false },
  async serverPrefetch() { /* hanya di server */ },
  renderTracked(e) {},    // dev only
  renderTriggered(e) {}   // dev only
}
```

Catatan spesifik Options API:

- **beforeCreate / created** tidak punya padanan Composition API langsung —
fungsinya diambil alih oleh body `setup()` (state disiapkan di sana).
- **Semua hook menerima this** = current active instance → jangan pakai arrow
function.
- **errorCaptured(err, instance, info): boolean | void** — argumen sama persis
dengan `onErrorCaptured` tetapi dengan `this` di posisi pertama.
- **serverPrefetch(): Promise<any>** — harus mengembalikan Promise agar server
menunggu.
- **this.$nextTick(fn)** — versi instance dari `nextTick()`, mengembalikan
Promise; setara dengan `import { nextTick } from 'vue'`. Berguna setelah memprogram
state agar membaca DOM yang sudah ter-patch:```js
export default {
  methods: {
    async submit() {
      this.msg = 'Terkirim'
      await this.$nextTick()
      console.log(this.$refs.feedback.textContent)
    }
  }
}
```

## Contoh: `<script setup>`

### 1. Muat riwayat chat saat mount (AskVue)

```vue
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const messages = ref([])
const streaming = ref(false)
const controller = ref(null)

onMounted(async () => {
  const saved = localStorage.getItem('askvue:history')
  messages.value = saved ? JSON.parse(saved) : []
})

function stopStream() {
  streaming.value = false
  controller.value?.abort()
}

onBeforeUnmount(() => {
  // jangan tinggalkan stream terbuka saat pindah halaman
  controller.value?.abort()
})
</script>

<template>
  <ul>
    <li v-for="m in messages" :key="m.id">{{ m.text }}</li>
  </ul>
  <button v-if="streaming" @click="stopStream">Stop streaming</button>
</template>
```

### 2. Cleanup listener window + ResizeObserver

```vue
<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const width = ref(window.innerWidth)
let observer = null

function onResize() {
  width.value = window.innerWidth
}

onMounted(() => {
  window.addEventListener('resize', onResize)
  observer = new ResizeObserver((entries) => {
    console.log('sidebar size:', entries[0].contentRect)
  })
  observer.observe(document.getElementById('sidebar'))
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  observer?.disconnect()
})
</script>

<template>
  <aside id="sidebar">{{ width }}</aside>
</template>
```

### 3. Ukur DOM setelah update

```vue
<script setup>
import { ref, nextTick } from 'vue'

const items = ref([])
const listEl = ref(null)

async function addItem(name) {
  items.value.push({ id: crypto.randomUUID(), name })
  await nextTick()
  listEl.value.scrollTop = listEl.value.scrollHeight
}
</script>

<template>
  <div ref="listEl" class="chat-scroll">
    <p v-for="i in items" :key="i.id">{{ i.name }}</p>
  </div>
  <button @click="addItem('Pesan baru')">Kirim</button>
</template>
```

### 4. Registrasi hook dari helper (harus sinkron)

```vue
<script setup>
import { onMounted, onUnmounted } from 'vue'
import { track } from './analytics.js'

// ✅ call stack sinkron dari <script setup> → Vue tahu instance-nya
function mountTracking() {
  onMounted(() => track('component:mounted'))
  onUnmounted(() => track('component:unmounted'))
}

mountTracking()
</script>
```

## Contoh: Options API

```js
export default {
  data() {
    return { count: 0, log: [] }
  },
  mounted() {
    // this = instance; jangan pakai arrow function
    this.log.push('mounted')
    this.timer = setInterval(() => this.count++, 1000)
  },
  updated() {
    // jangan ubah state di sini → infinite loop
    this.log.push('updated ' + this.count)
  },
  unmounted() {
    clearInterval(this.timer)
  }
}
```

## App-Level Lifecycle

Lifecycle juga ada di level aplikasi (API: `createApp`/`app.mount`/`app.unmount`):

```js
import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App)

// semua konfigurasi & registrasi aset HARUS sebelum mount
app.config.errorHandler = (err, instance, info) => console.error(err, info)

app.mount('#app')          // → mengembalikan root component instance
// app.unmount()            // → menjalankan unmount hook di seluruh tree
app.onUnmount(() => { /* callback saat app dilepas */ })
```

- `createSSRApp()` = mode hydrate (dipakai Nuxt untuk hydration).
- `app.mount()` hanya boleh dipanggil **sekali** per app instance.
- Banyak app instance boleh hidup berdampingan di halaman yang sama, masing-masing
dengan scope config & aset global sendiri.

## Nuxt / SSR

### Mana yang jalan di server, mana di client

<table>
<thead>
  <tr>
    <th>
      Hook / mekanisme
    </th>
    
    <th>
      Server (SSR)
    </th>
    
    <th>
      Client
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
        setup()
      </code>
      
       / <code>
        <script setup>
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Berjalan dua kali (render server, lalu hydrate)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onServerPrefetch
      </code>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Server menunggu Promise-nya
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useFetch
      </code>
      
       / <code>
        useAsyncData
      </code>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       (default <code>
        server: true
      </code>
      
      )
    </td>
    
    <td>
      Ya (rehydrate dari payload)
    </td>
    
    <td>
      Data dibawa lewat payload
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onBeforeMount
      </code>
      
      , <code>
        onMounted
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      DOM hanya ada di browser
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onBeforeUpdate
      </code>
      
      , <code>
        onUpdated
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak ada dynamic update di server
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onBeforeUnmount
      </code>
      
      , <code>
        onUnmounted
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Jangan bersihkan efek di root scope <code>
        setup()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onActivated
      </code>
      
      , <code>
        onDeactivated
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      KeepAlive isomorfik tidak relevan di server
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onErrorCaptured
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Bisa dipakai error boundary dua sisi
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt app hooks <code>
        app:created
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Setelah app plugin
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app:rendered
      </code>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Setelah render Vue ke HTML
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app:beforeMount
      </code>
      
      , <code>
        app:mounted
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Sekitar <code>
        app.mount('#__nuxt')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page:start
      </code>
      
      , <code>
        page:finish
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Suspense di dalam <code>
        NuxtPage
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nitro <code>
        render:html
      </code>
      
      , <code>
        render:response
      </code>
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Manipulasi HTML sebelum dikirim
    </td>
  </tr>
</tbody>
</table>

Aturan penting dari dokumentasi Nuxt:

> "Since there are no dynamic updates and no DOM operations occur on the server,
> Vue lifecycle hooks such as `onBeforeMount`, `onMounted`, and subsequent hooks are
> **NOT** executed during SSR."

> "You should avoid code that produces side effects that need cleanup in root scope
> of `<script setup>` … because the unmount hooks will never be called during SSR,
> the timers will stay around forever. To avoid this, move your side-effect code into
> `onMounted` instead."

### Urutan server (setiap request awal)

1. Nitro server plugins (`server/plugins/`) — sekali saat server start
2. Server middleware (`server/middleware/`)
3. App plugins (built-in + `app/plugins/`, termasuk `.server.ts`) → hook `app:created`
4. Route validation (`definePageMeta.validate`)
5. App middleware (global/named/anonymous)
6. Render halaman & komponen + `useFetch`/`useAsyncData` (Vue DOM hooks **tidak** jalan)
7. Susun HTML + payload → hook `app:rendered` → Nitro `render:html`

### Urutan client

1. App plugins (built-in + `app/plugins/`, termasuk `.client.ts`) → `app:created`
2. Route validation
3. App middleware
4. `app:beforeMount` → `app.mount('#__nuxt')` → **hydration** → `app:mounted`
5. **Full Vue lifecycle** berjalan di browser (semua hook di tabel atas)

### useFetch: kapan datangnya

```vue
<script setup lang="ts">
// Blocking: menunggu data sebelum render (di server Nuxt tetap menunggu
// walau tanpa await)
const { data, status, refresh } = await useFetch('/api/chat/history')
</script>
```

- `server` default `true` → request dijalankan saat SSR, hasilnya masuk payload
(`__NUXT_DATA__`).
- Saat hydrate, default `getCachedData` membaca `nuxtApp.payload.data[key]` ketika
`nuxtApp.isHydrating === true` → **tidak ada request ganda**.
- `server: false` → data tidak diambil sampai hydration selesai; `data` tetap
`undefined` di dalam `<script setup>` meski di-await.
- `lazy: true` → tidak memblokir navigasi; tangani `status`/`error` sendiri.
- `immediate: false` → request tidak jalan otomatis.
- Komponen yang sama di tempat berbeda menghasilkan key berbeda → tidak berbagi
state; pakai `key` eksplisit untuk berbagi.

### Hydration

Hydration = Vue mencocokkan HTML server dengan client lalu memasang event listener.
Ketidakcocokan (mismatch) memaksa render ulang penuh: TTI naik, interaksi bisa
rusak, state tidak sinkron. Penyebab umum: `localStorage`/`window` di root scope,
`Math.random()`/`Date` di template, kondisi `window.innerWidth`, library pihak ketiga
yang menyentuh DOM. Solusinya: `useCookie`, `useState`, `useFetch`, `<ClientOnly>`,
dan pindahkan side effect ke `onMounted` (detail di
[Hydration](https://nuxt.com/docs/4.x/guide/best-practices/hydration)).

### Nuxt app hooks (`nuxtApp.hook`)

```ts
// app/plugins/test.ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('page:start', () => {
    /* selesai suspense halaman dimulai */
  })
  nuxtApp.hook('app:mounted', () => {
    /* app sudah ter-mount di browser */
  })
})
```

Hook bisa juga didaftarkan di komponen/composable selama ada akses ke `nuxtApp`
(plugin, Nuxt hook, middleware, atau fungsi `setup`). Daftar lengkap ada di
[Nuxt hooks](https://nuxt.com/docs/4.x/api/advanced/hooks).

## Pitfall / Kesalahan Umum

### 1. Mendaftarkan hook secara async

```vue
<script setup>
import { onMounted } from 'vue'

// ❌ Salah — hook tidak akan pernah terdaftar
setTimeout(() => {
  onMounted(() => console.log('tidak jalan'))
}, 100)

// ✅ Benar — fungsi sinkron yang dipanggil dari setup
function register() {
  onMounted(() => console.log('jalan'))
}
register()
</script>
```

### 2. Membersihkan efek di root scope `<script setup>` (SSR)

```vue
<script setup>
// ❌ Salah di Nuxt: interval dibuat saat SSR, onUnmounted tidak pernah
// dipanggil di server → timer bocor selamanya
const id = setInterval(tick, 1000)
onUnmounted(() => clearInterval(id))

// ✅ Benar — daftarkan & bersihkan di client
import { onMounted, onUnmounted } from 'vue'
let id
onMounted(() => { id = setInterval(tick, 1000) })
onUnmounted(() => clearInterval(id))
</script>
```

### 3. Mengubah state di `onUpdated`

```vue
<script setup>
import { ref, onUpdated } from 'vue'
const count = ref(0)

// ❌ Salah — memicu update loop tak terhingga
onUpdated(() => { count.value++ })

// ✅ Benar — baca DOM saja, atau pakai nextTick untuk tujuan tertentu
onUpdated(() => {
  console.log(document.getElementById('count').textContent)
})
</script>
```

### 4. Akses DOM di `setup()` sebelum mount

```vue
<script setup>
import { ref, onMounted } from 'vue'
const el = ref(null)

// ❌ Salah — DOM belum ada saat setup berjalan (apalagi saat SSR)
console.log(el.value?.offsetHeight)

// ✅ Benar
onMounted(() => console.log(el.value.offsetHeight))
</script>
```

### 5. Arrow function pada hook Options API

```js
export default {
  // ❌ this = undefined
  mounted: () => {
    console.log(this.count)
  },
  // ✅
  mounted() {
    console.log(this.count)
  }
}
```

### 6. Menganggap `onMounted` jalan di server

```vue
<script setup>
import { onMounted, useFetch } from '#imports'

// ❌ Salah — SSR tidak pernah memanggil ini, HTML dikirim tanpa data
onMounted(async () => {
  topics.value = await $fetch('/api/topics')
})

// ✅ Benar — data ikut ter-render di server
const { data: topics } = await useFetch('/api/topics')
</script>
```

## Perbandingan

### `mounted` vs `onMounted` vs `useFetch`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        mounted
      </code>
      
       (Options API)
    </th>
    
    <th>
      <code>
        onMounted
      </code>
      
       (Composition)
    </th>
    
    <th>
      <code>
        useFetch
      </code>
      
       (Nuxt)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Gaya API
    </td>
    
    <td>
      Options API
    </td>
    
    <td>
      <code>
        <script setup>
      </code>
    </td>
    
    <td>
      Composable Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan jalan
    </td>
    
    <td>
      Setelah DOM ter-mount
    </td>
    
    <td>
      Setelah DOM ter-mount
    </td>
    
    <td>
      Saat <code>
        setup()
      </code>
      
       (server lalu client)
    </td>
  </tr>
  
  <tr>
    <td>
      Jalan di server?
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Ya (default <code>
        server: true
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Butuh DOM?
    </td>
    
    <td>
      Ya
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
      Data ke client
    </td>
    
    <td>
      Tidak (harus fetch ulang)
    </td>
    
    <td>
      Tidak (harus fetch ulang)
    </td>
    
    <td>
      Ya, lewat payload
    </td>
  </tr>
  
  <tr>
    <td>
      Return
    </td>
    
    <td>
      <code>
        void
      </code>
    </td>
    
    <td>
      <code>
        void
      </code>
    </td>
    
    <td>
      <code>
        { data, status, error, refresh, clear }
      </code>
      
       + Promise
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Efek DOM, listener
    </td>
    
    <td>
      Efek DOM, listener
    </td>
    
    <td>
      Data fetching SSR-safe
    </td>
  </tr>
  
  <tr>
    <td>
      Cleanup
    </td>
    
    <td>
      <code>
        unmounted
      </code>
      
       / <code>
        beforeUnmount
      </code>
    </td>
    
    <td>
      <code>
        onUnmounted
      </code>
      
       / <code>
        onBeforeUnmount
      </code>
    </td>
    
    <td>
      Otomatis (dedupe, abort bila ada)
    </td>
  </tr>
</tbody>
</table>

### Hook lain vs alternatif

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Hook
    </th>
    
    <th>
      Alternatif
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Data saat SSR
    </td>
    
    <td>
      <code>
        onServerPrefetch
      </code>
    </td>
    
    <td>
      <code>
        useFetch
      </code>
      
       / <code>
        useAsyncData
      </code>
      
       (disarankan di Nuxt)
    </td>
  </tr>
  
  <tr>
    <td>
      Setelah state berubah, baca DOM
    </td>
    
    <td>
      <code>
        onUpdated
      </code>
    </td>
    
    <td>
      <code>
        nextTick()
      </code>
      
       setelah aksi spesifik
    </td>
  </tr>
  
  <tr>
    <td>
      Reaksi terhadap perubahan state
    </td>
    
    <td>
      <code>
        onUpdated
      </code>
    </td>
    
    <td>
      <code>
        watch
      </code>
      
       / <code>
        watchEffect
      </code>
      
       (lebih presisi, lihat <a href="/concepts/learning/reactivity-fundamentals">
        reactivity-fundamentals
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Error dari child
    </td>
    
    <td>
      <code>
        onErrorCaptured
      </code>
    </td>
    
    <td>
      <code>
        app.config.errorHandler
      </code>
      
       (global, lihat <a href="/concepts/learning/error-handling">
        error-handling
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Komponen diklik-klik balik (<code>
        KeepAlive
      </code>
      
      )
    </td>
    
    <td>
      <code>
        onActivated
      </code>
    </td>
    
    <td>
      Refetch data di <code>
        onActivated
      </code>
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
      Composition API
    </th>
    
    <th>
      Options API
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Setelah mount
    </td>
    
    <td>
      <code>
        onMounted(() => {})
      </code>
    </td>
    
    <td>
      <code>
        mounted() {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Sebelum mount
    </td>
    
    <td>
      <code>
        onBeforeMount(() => {})
      </code>
    </td>
    
    <td>
      <code>
        beforeMount() {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Setelah update
    </td>
    
    <td>
      <code>
        onUpdated(() => {})
      </code>
    </td>
    
    <td>
      <code>
        updated() {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Sebelum update
    </td>
    
    <td>
      <code>
        onBeforeUpdate(() => {})
      </code>
    </td>
    
    <td>
      <code>
        beforeUpdate() {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Sebelum lepas
    </td>
    
    <td>
      <code>
        onBeforeUnmount(() => {})
      </code>
    </td>
    
    <td>
      <code>
        beforeUnmount() {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Setelah lepas
    </td>
    
    <td>
      <code>
        onUnmounted(() => {})
      </code>
    </td>
    
    <td>
      <code>
        unmounted() {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      KeepAlive masuk/keluar
    </td>
    
    <td>
      <code>
        onActivated
      </code>
      
       / <code>
        onDeactivated
      </code>
    </td>
    
    <td>
      <code>
        activated
      </code>
      
       / <code>
        deactivated
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Fetch di server
    </td>
    
    <td>
      <code>
        onServerPrefetch(async () => {})
      </code>
    </td>
    
    <td>
      <code>
        async serverPrefetch() {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Tangkap error child
    </td>
    
    <td>
      <code>
        onErrorCaptured(fn)
      </code>
    </td>
    
    <td>
      <code>
        errorCaptured(err, i, info) {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Debug dependency
    </td>
    
    <td>
      <code>
        onRenderTracked
      </code>
      
       / <code>
        onRenderTriggered
      </code>
      
       (dev)
    </td>
    
    <td>
      <code>
        renderTracked
      </code>
      
       / <code>
        renderTriggered
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Tunggu DOM ter-update
    </td>
    
    <td>
      <code>
        await nextTick()
      </code>
    </td>
    
    <td>
      <code>
        await this.$nextTick()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Cleanup wajib
    </td>
    
    <td>
      <code>
        onUnmounted
      </code>
    </td>
    
    <td>
      <code>
        unmounted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Aplikasi dilepas
    </td>
    
    <td>
      <code>
        app.onUnmount(cb)
      </code>
    </td>
    
    <td>
      <code>
        app.onUnmount(cb)
      </code>
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Pakai onMounted untuk semua side effect yang butuh DOM/browser** —
`setup()` tidak menjamin DOM, dan hook DOM tidak jalan di server.
2. **Selalu bersihkan apa yang kamu buat** — `setInterval`, `addEventListener`,
`WebSocket`, `ResizeObserver` wajib dibersihkan di `onUnmounted`.
3. **Jangan taruh data fetching manual di onMounted saat Nuxt** — gunakan
`useFetch`/`useAsyncData` agar datang dari payload saat hydrate.
4. **Pindahkan kode khusus client ke onMounted** (atau `<ClientOnly>`) untuk
menghindari hydration mismatch.
5. **Jangan ubah state di onUpdated/updated** — pakai `watch` untuk reaksi
terhadap perubahan spesifik, dan `nextTick` bila butuh DOM terbaru.
6. **Daftarkan hook secara sinkron** — jangan bungkus dengan `setTimeout`/`await`;
helper function sinkron dari `setup()` masih aman.
7. **Jangan gunakan arrow function untuk hook Options API** — `this` akan hilang.
8. **Gunakan errorCaptured sebagai error boundary** per subtree, tetap pasang
`app.config.errorHandler` untuk logging global.
9. **Untuk async component / <Suspense>** — child async tidak dihitung saat
`onMounted` parent; andalkan `<Suspense>` `resolve` (atau Nuxt `page:finish`)
untuk momen "semua data siap".
10. **Pilih hook seperlunya** — kalau hanya butuh "setelah data siap", `await useFetch`
di `setup` lebih jelas daripada menumpuk hook.

## Sumber

- [https://vuejs.org/guide/essentials/lifecycle.html](https://vuejs.org/guide/essentials/lifecycle.html)
- [https://vuejs.org/api/composition-api-lifecycle.html](https://vuejs.org/api/composition-api-lifecycle.html)
- [https://vuejs.org/api/options-lifecycle.html](https://vuejs.org/api/options-lifecycle.html)
- [https://vuejs.org/api/application.html](https://vuejs.org/api/application.html) (app-level lifecycle: `createApp`, `app.mount`, `app.unmount`, `app.onUnmount`)
- [https://nuxt.com/docs/4.x/guide/concepts/nuxt-lifecycle](https://nuxt.com/docs/4.x/guide/concepts/nuxt-lifecycle)
- [https://nuxt.com/docs/4.x/guide/going-further/hooks](https://nuxt.com/docs/4.x/guide/going-further/hooks)
- [https://nuxt.com/docs/4.x/api/composables/use-fetch](https://nuxt.com/docs/4.x/api/composables/use-fetch)
- [https://nuxt.com/docs/4.x/guide/best-practices/hydration](https://nuxt.com/docs/4.x/guide/best-practices/hydration)
- [https://nuxt.com/docs/4.x/api/advanced/hooks](https://nuxt.com/docs/4.x/api/advanced/hooks) (tabel app/Nitro hooks)

## Related

- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`, `watch`, `nextTick` yang sering berpasangan dengan hooks
- [single-file-components](/concepts/learning/single-file-components) — tempat `<script setup>` men-declare hooks
- [error-handling](/concepts/learning/error-handling) — `onErrorCaptured`, `app.config.errorHandler`
- [async-components](/concepts/learning/async-components) — `defineAsyncComponent` + `<Suspense>` dan `onMounted`
- [component-events](/concepts/learning/component-events) — event handler yang hidup setelah mount
- [template-directives](/concepts/learning/template-directives) — `v-on` yang memicu handler
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #11 pada urutan 82 topik
