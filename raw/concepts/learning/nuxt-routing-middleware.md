# Vue Router & Nuxt Routing — SPA Routing, Navigation Guards, File-Based Routing, Middleware

> 

## Vue Router & Nuxt Routing

> **Urutan baca**: #56 vue-router, #57 routing dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13d. Routing (Tahap 3).
> Sebelumnya: #54–#55 state/pinia → [pinia-state-management](/concepts/learning/pinia-state-management) · Berikutnya: #58 ssr → [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa aplikasi Vue butuh router, bukan banyak file HTML?**
Web lama punya banyak file HTML — tiap pindah halaman, browser muat ulang
semuanya, state hilang. Vue memakai pendekatan **single-page application**: satu
HTML yang berpindah "halaman" di dalam browser tanpa reload. Nah, yang
mengatur pindahnya itulah router — dan di Nuxt tugas ini diambil alih oleh
**file-based routing**: buat file di `pages/`, rute jadi ada. Halaman ini juga
membahas guard auth — tempat Anda berkata "yang belum login, jangan lewat sini".

Halaman ini menutup dua topik berurutan di peta seksi **13d. Routing**: **#56 vue-router** — library routing resmi Vue, konsep SPA routing, guards, dan lazy loading (bagian A) — lalu **#57 routing** — routing level aplikasi di Nuxt: file-based routing, `definePageMeta`, layouts, dan route middleware (bagian B).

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
      Inti
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      A
    </td>
    
    <td>
      #56 <code>
        vue-router
      </code>
    </td>
    
    <td>
      <code>
        RouterLink
      </code>
      
      /<code>
        RouterView
      </code>
      
      , dynamic & nested routes, guards, lazy loading, history mode
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      #57 <code>
        routing
      </code>
    </td>
    
    <td>
      <code>
        app/pages/
      </code>
      
      , <code>
        navigateTo
      </code>
      
      , <code>
        definePageMeta
      </code>
      
      , layouts, route middleware Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      —
    </td>
    
    <td>
      Perbandingan
    </td>
    
    <td>
      Vue Router manual (di Nuxt) vs routing bawaan Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      —
    </td>
    
    <td>
      Pitfall
    </td>
    
    <td>
      10 kesalahan umum + solusi
    </td>
  </tr>
</tbody>
</table>

## A. Vue Router Core (roadmap #56)

### A.1 SPA routing: URL = state yang bisa dibagikan

Vue Router adalah solusi **client-side routing** resmi untuk Vue. Docs-nya mendefinisikan intinya begini: SPA menautkan **browser URL** ke **konten yang dilihat user** — saat user berpindah halaman, URL ikut berubah, tetapi **tidak ada reload dari server**. Route dideklarasikan sebagai pemetaan `path → component`, dan `<RouterView>` adalah tempat komponen itu dirender.

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      MPA (Multi Page App)
    </th>
    
    <th>
      SPA (Single Page App + router)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Navigasi
    </td>
    
    <td>
      request baru ke server, HTML baru
    </td>
    
    <td>
      ganti URL via History API, render component baru
    </td>
  </tr>
  
  <tr>
    <td>
      Reload
    </td>
    
    <td>
      penuh (putih sesaat)
    </td>
    
    <td>
      tidak ada (kecuali refresh manual)
    </td>
  </tr>
  
  <tr>
    <td>
      State antar halaman
    </td>
    
    <td>
      hilang (hidup di server/cookie)
    </td>
    
    <td>
      hidup di JS (store/in-memory)
    </td>
  </tr>
  
  <tr>
    <td>
      URL sebagai state
    </td>
    
    <td>
      alami (server yang menentukan)
    </td>
    
    <td>
      harus dirancang sendiri (path/query)
    </td>
  </tr>
  
  <tr>
    <td>
      SEO
    </td>
    
    <td>
      alami
    </td>
    
    <td>
      butuh SSR/prerender (topik #58–62 di <a href="/concepts/learning/nuxt-ssr-plugins">
        nuxt-ssr-plugins
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Setup server
    </td>
    
    <td>
      tidak perlu konfigurasi khusus
    </td>
    
    <td>
      <strong>
        HTML5 mode: wajib fallback <code>
          index.html
        </code>
      </strong>
      
       (A.8)
    </td>
  </tr>
</tbody>
</table>

Instans router dibuat dengan `createRouter()` lalu didaftarkan sebagai plugin Vue:

```js
// main.js
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import HomeView from './views/HomeView.vue'
import AboutView from './views/AboutView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/about', component: AboutView },
]

const router = createRouter({
  history: createWebHistory(),   // URL normal tanpa '#'
  routes,
})

const app = createApp(App)
app.use(router)                  // wajib sebelum mount()
app.mount('#app')
```

Tanggung jawab `app.use(router)` (dokumentasi resmi):

1. **Mendaftarkan global** komponen `RouterView` dan `RouterLink` (oleh karena itu tidak perlu di-import manual di template — konsep registrasi komponen di [component-registration](/concepts/learning/component-registration)).
2. Menambahkan properti global `$router` dan `$route` (bentuk global properties, lihat [global-properties](/concepts/learning/global-properties)).
3. Mengaktifkan composable `useRouter()` dan `useRoute()`.
4. Memicu router untuk **resolve rute awal** (initial navigation).

Mengakses router dari komponen:

```vue
<script setup>
// Composition API — lihat [[composition-api]]
import { useRoute, useRouter } from 'vue-router'
const router = useRouter()   // instance router
const route = useRoute()     // rute saat ini (reactive object)
</script>

<script>
// Options API
export default {
  methods: {
    goToAbout() { this.$router.push('/about') },
    pathNow()   { return this.$route.fullPath },
  },
}
</script>

<template>
  <!-- di template keduanya tersedia tanpa import -->
  <p>{{ $route.fullPath }}</p>
  <button @click="$router.push('/about')">About</button>
</template>
```

> `route` (tanpa "r") = lokasi saat ini; `router` (dengan "r") = instance. Salah ketik `this.$route.push()` adalah bug klasik.

### A.2 `RouterLink` — navigasi deklaratif

`<RouterLink>` menggantikan `<a href>` biasa: click-nya memanggil `router.push()` internal, sehingga URL berubah **tanpa reload**, plus encoding URL, pembuatan href, dan penentuan class aktif ditangani router.

```vue
<template>
  <nav>
    <RouterLink to="/">Home</RouterLink>
    <RouterLink to="/about">About</RouterLink>

    <!-- bentuk object (boleh bertopang) -->
    <RouterLink :to="{ path: '/register', query: { plan: 'private' } }">Register</RouterLink>

    <!-- named route + params (dianjurkan) -->
    <RouterLink :to="{ name: 'user', params: { username: 'erina' } }">Profil</RouterLink>

    <!-- replace: tidak menumpuk history -->
    <RouterLink to="/faq" replace>FAQ</RouterLink>
  </nav>
</template>
```

Aturan `to` sama persis dengan argumen `router.push()`: string path, `{ path }`, `{ name, params }`, plus `query` dan `hash`. **params diabaikan bila path juga diberikan** (lihat A.6).

Props `RouterLink` (halaman API `routerlinkprops`/guide):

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
        to
      </code>
    </td>
    
    <td>
      string | object
    </td>
    
    <td>
      wajib
    </td>
    
    <td>
      tujuan navigasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        replace
      </code>
    </td>
    
    <td>
      boolean
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      ganti entry, bukan push
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        activeClass
      </code>
    </td>
    
    <td>
      string
    </td>
    
    <td>
      <code>
        router-link-active
      </code>
    </td>
    
    <td>
      class saat route record cocok
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        exactActiveClass
      </code>
    </td>
    
    <td>
      string
    </td>
    
    <td>
      <code>
        router-link-exact-active
      </code>
    </td>
    
    <td>
      class saat cocok persis (tanpa leluhur)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ariaCurrentValue
      </code>
    </td>
    
    <td>
      string
    </td>
    
    <td>
      <code>
        page
      </code>
    </td>
    
    <td>
      nilai <code>
        aria-current
      </code>
      
       link aktif
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        custom
      </code>
    </td>
    
    <td>
      boolean
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      render slot saja, tanpa <code>
        <a>
      </code>
      
       bawaan
    </td>
  </tr>
</tbody>
</table>

**Class aktif** (halaman *Active links*): link dianggap **active** bila (1) cocok dengan *route record* yang sama dengan lokasi saat ini dan (2) `params`-nya sama. `query` **tidak** diperhitungkan. Link ke leluhur (nested route) juga aktif selama params cocok; `exact-active` **tidak** menyertakan leluhur.

```js
const router = createRouter({
  linkActiveClass: 'border-indigo-500',     // override global
  linkExactActiveClass: 'border-indigo-700',
  routes: [/* ... */],
})
```

```vue
<!-- per-link override -->
<RouterLink activeClass="underline" exactActiveClass="font-bold" to="/docs">
  Docs
</RouterLink>

<!-- custom rendering: slot memberi route, href, isActive, isExactActive, navigate -->
<RouterLink to="/about" v-slot="{ route, href, isActive, navigate }">
  <a :href="href" :class="{ 'is-on': isActive }" @click.prevent="navigate">
    About ({{ route.path }})
  </a>
</RouterLink>
```

Logika di balik `RouterLink` bisa dipakai tanpa render lewat composable `useLink(props)` → `{ route, href, isActive, isExactActive, navigate }` — berguna untuk membangun link custom (mis. tombol, menu accordion) tanpa kehilangan perilaku aktif/prefetch.

### A.3 `RouterView` dan named views

`<RouterView>` (outlet) menampilkan komponen yang cocok dengan rute saat ini. Boleh ditaruh di mana pun (biasanya di root/App), tetapi **wajib ada** — tanpa itu tidak ada yang dirender.

```js
const routes = [
  {
    path: '/',
    components: {                 // "components" (berpangkat s) untuk banyak outlet
      default: Home,              // → <RouterView />  (tanpa nama = "default")
      sidebar: MainSidebar,       // → <RouterView name="sidebar" />
      footer: MainToolbar,        // → <RouterView name="footer" />
    },
  },
]
```

```vue
<template>
  <div class="layout">
    <RouterView name="sidebar" />
    <main><RouterView /></main>
    <RouterView name="footer" />
  </div>
</template>
```

Named views bisa bersarang: beri **nama pada <RouterView> child** dan daftarkan `components` pada child record:

```js
{
  path: '/settings',
  component: UserSettings,
  children: [
    { path: 'emails', component: UserEmailsSubscriptions },
    {
      path: 'profile',
      components: { default: UserProfile, helper: UserProfilePreview },
    },
  ],
}
```

```vue
<!-- UserSettings.vue -->
<div>
  <h1>User Settings</h1>
  <NavBar />
  <RouterView />              <!-- default child -->
  <RouterView name="helper" />
</div>
```

Props `RouterView`: `name` (default `default`) dan `route` (render lokasi lain tanpa navigasi). Slot-nya memberi `{ Component, Route }` — dipakai untuk `<Transition>`/`<KeepAlive>` di sekitar komponen rute.

### A.4 Dynamic matching: `/user/:id` dan sintaks lanjutan

Param ditandai `:`. Saat route cocok, nilainya muncul di `route.params` di **semua** komponen yang terlibat:

```js
const routes = [
  { path: '/users/:id', component: User },
]
```

<table>
<thead>
  <tr>
    <th>
      pattern
    </th>
    
    <th>
      path tercocokkan
    </th>
    
    <th>
      <code>
        route.params
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        /users/:username
      </code>
    </td>
    
    <td>
      <code>
        /users/eduardo
      </code>
    </td>
    
    <td>
      <code>
        { username: 'eduardo' }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        /users/:username/posts/:postId
      </code>
    </td>
    
    <td>
      <code>
        /users/eduardo/posts/123
      </code>
    </td>
    
    <td>
      <code>
        { username: 'eduardo', postId: '123' }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        /:pathMatch(.*)*
      </code>
    </td>
    
    <td>
      <code>
        /a/b/c
      </code>
    </td>
    
    <td>
      <code>
        { pathMatch: ['a','b','c'] }
      </code>
      
       (<strong>
        array
      </strong>
      
      )
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup>
import { watch } from 'vue'
import { useRoute, onBeforeRouteUpdate } from 'vue-router'

const route = useRoute()

// Penting: pindah /users/1 → /users/2 MEMAKAI ULANG instance komponen yang sama.
// Lifecycle mount tidak dipanggil lagi, jadi watch param wajib:
watch(() => route.params.id, async (newId) => {
  user.value = await fetchUser(newId)
})

// alternatif: guard yang juga bisa membatalkan navigasi
onBeforeRouteUpdate(async (to) => {
  user.value = await fetchUser(to.params.id)
})
</script>
```

**Tipe nilai params** (aturan dari *Programmatic Navigation* + *Matching Syntax*):

<table>
<thead>
  <tr>
    <th>
      Bentuk param
    </th>
    
    <th>
      Nilai di <code>
        route.params
      </code>
    </th>
    
    <th>
      Saat <code>
        push
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        :id
      </code>
      
       (biasa)
    </td>
    
    <td>
      <code>
        string
      </code>
      
       — selalu string, walau URL-nya angka
    </td>
    
    <td>
      kirim <code>
        string
      </code>
      
      /<code>
        number
      </code>
      
       (di-string-kan)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        :chapters+
      </code>
      
       / <code>
        :chapters*
      </code>
      
       (repeatable)
    </td>
    
    <td>
      <strong>
        <code>
          string[]
        </code>
      </strong>
    </td>
    
    <td>
      wajib kirim <strong>
        array
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        :id?
      </code>
      
       (opsional)
    </td>
    
    <td>
      <code>
        string | undefined
      </code>
    </td>
    
    <td>
      <code>
        ''
      </code>
      
       atau <code>
        null
      </code>
      
       untuk menghapus
    </td>
  </tr>
</tbody>
</table>

Sintaks lanjutan (sama dengan Nuxt, karena Nuxt memakai vue-router):

```js
const routes = [
  { path: '/:orderId(\\d+)' },              // custom regex: hanya angka (escape backslash!)
  { path: '/users/:userId?' },              // opsional: /users dan /users/42
  { path: '/:chapters+' },                  // 1 atau lebih segmen → array
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound },  // catch-all 404
  { path: '/users/:id', sensitive: true },  // case-sensitive per route
]
const router = createRouter({ history: createWebHistory(), strict: true, routes })
```

- Default: **case-insensitive** dan trailing slash bebas (`/users` = `/Users` = `/users/`); atur dengan `strict`/`sensitive` di level router atau route.
- `.*` yang diulang (`(.*)*`) + segmen statis setelahnya = **regex lambat**; pakai match-all hanya di **akhir** URL.
- Debug ranking route: tool resmi `paths.esm.dev`.

### A.5 Nested routes (children + `RouterView` bersarang)

Segmen URL dipetakan ke hierarki komponen. Komponen induk menyediakan `<RouterView>` sendiri, child record diisi lewat `children`:

```js
const routes = [
  {
    path: '/user/:id',
    component: User,
    children: [
      { path: '', component: UserHome },     // path kosong = child default saat /user/:id
      { path: 'profile', component: UserProfile },   // relatif → /user/:id/profile
      { path: 'posts', component: UserPosts },
    ],
  },
]
```

```vue
<!-- User.vue -->
<div class="user">
  <h2>User {{ $route.params.id }}</h2>
  <RouterView />
</div>
```

Aturan penting:

- Child `path` **relatif** (tanpa `/`); diawali `/` berarti path absolut dari root.
- `children` juga array route biasa — boleh bersarang tanpa batas.
- **Mengosongkan component induk** (Vue Router 4.1+): parent hanya untuk grouping path/guard/meta, `<RouterView>` root langsung memakai komponen child:

```js
{
  path: '/admin',
  children: [
    { path: '', component: AdminOverview },
    { path: 'users', component: AdminUserList },
    { path: 'users/:id', component: AdminUserDetails },
  ],
}
```

- Nama route biasanya diberikan ke **child** (`{ path: '', name: 'user', ... }`) agar navigasi bernama selalu menampilkan child default; memakai nama induk membuat reload tetap jatuh ke child.

### A.6 Named routes, query, params, hash

```js
const routes = [
  { path: '/user/:username', name: 'profile', component: User },
]

router.push({ name: 'profile', params: { username: 'erina' } })   // → /user/erina
router.push({ path: '/register', query: { plan: 'private' } })    // → /register?plan=private
router.push({ path: '/about', hash: '#team' })                    // → /about#team
```

Keuntungan route bernama (dokumentasi resmi): **tanpa URL hardcode**, **encoding params otomatis**, bebas salah ketik path, dan bisa menembus ranking path. Nama **wajib unik** — duplikat membuat router menyimpan yang terakhir.

Jebakan yang didokumentasikan eksplisit:

```js
router.push({ path: '/user', params: { username } })  // SALAH: params diabaikan → /user
router.push({ name: 'user', params: { username } })   // BENAR → /user/erina%2Fsan%20martin
router.push(`/user/${encodeURIComponent(username)}`)  // boleh, tapi encoding manual
```

Objek `route` (hasil normalisasi) yang sering dipakai:

<table>
<thead>
  <tr>
    <th>
      Field
    </th>
    
    <th>
      Isi
    </th>
    
    <th>
      Contoh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        route.params
      </code>
    </td>
    
    <td>
      param path
    </td>
    
    <td>
      <code>
        { id: '42' }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.query
      </code>
    </td>
    
    <td>
      query object (boleh array/<code>
        null
      </code>
      
      )
    </td>
    
    <td>
      <code>
        { tags: ['a','b'], q: '' }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.hash
      </code>
    </td>
    
    <td>
      hash dengan <code>
        #
      </code>
    </td>
    
    <td>
      <code>
        '#team'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.path
      </code>
    </td>
    
    <td>
      path encoded tanpa query
    </td>
    
    <td>
      <code>
        /user/42
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.fullPath
      </code>
    </td>
    
    <td>
      path + query + hash
    </td>
    
    <td>
      <code>
        /user/42?tab=posts#bio
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.name
      </code>
    </td>
    
    <td>
      nama record
    </td>
    
    <td>
      <code>
        'profile'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.matched
      </code>
    </td>
    
    <td>
      array record induk→child
    </td>
    
    <td>
      untuk meta & guard
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.meta
      </code>
    </td>
    
    <td>
      meta field gabungan
    </td>
    
    <td>
      <code>
        { requiresAuth: true }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.redirectedFrom
      </code>
    </td>
    
    <td>
      asal redirect
    </td>
    
    <td>
      deteksi redirect (A.11)
    </td>
  </tr>
</tbody>
</table>

`query` bisa berupa `string | string[] | null` (`null` = kunci ada tanpa `=`). Saat menulis query, `undefined` menghapus kunci.

### A.7 Redirect dan alias

```js
const routes = [
  // 1. redirect statis — URL berubah menjadi tujuan
  { path: '/home', redirect: '/' },
  // 2. redirect bernama
  { path: '/home', redirect: { name: 'homepage' } },
  // 3. redirect dinamis (fungsi menerima target `to`)
  { path: '/search/:searchText',
    redirect: to => ({ path: '/search', query: { q: to.params.searchText } }) },

  // 4. alias — URL TETAP /home, tetapi di-match seolah mengunjungi '/'
  { path: '/', component: Homepage, alias: '/home' },
  // alias array + param wajib disertakan pada alias absolut
  { path: 'profile', component: UserDetails, alias: ['/:id', ''] },
]
```

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      Redirect
    </th>
    
    <th>
      Alias
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      URL di browser
    </td>
    
    <td>
      diganti tujuan
    </td>
    
    <td>
      tetap seperti diketik
    </td>
  </tr>
  
  <tr>
    <td>
      Record yang di-render
    </td>
    
    <td>
      tujuan
    </td>
    
    <td>
      record asli
    </td>
  </tr>
  
  <tr>
    <td>
      Guard <code>
        beforeEnter
      </code>
    </td>
    
    <td>
      <strong>
        tidak
      </strong>
      
       jalan di record redirect, hanya di tujuan
    </td>
    
    <td>
      jalan normal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        component
      </code>
    </td>
    
    <td>
      boleh dihilangkan (kecuali punya <code>
        children
      </code>
      
      )
    </td>
    
    <td>
      wajib ada
    </td>
  </tr>
  
  <tr>
    <td>
      SEO
    </td>
    
    <td>
      alami
    </td>
    
    <td>
      definisikan <strong>
        canonical link
      </strong>
    </td>
  </tr>
</tbody>
</table>

### A.8 History mode: hash vs HTML5 + konfigurasi server

<table>
<thead>
  <tr>
    <th>
      Mode
    </th>
    
    <th>
      Factory
    </th>
    
    <th>
      URL
    </th>
    
    <th>
      Server
    </th>
    
    <th>
      SEO
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        HTML5
      </strong>
      
       (disarankan)
    </td>
    
    <td>
      <code>
        createWebHistory()
      </code>
    </td>
    
    <td>
      <code>
        /user/42
      </code>
      
       (normal)
    </td>
    
    <td>
      <strong>
        wajib fallback
      </strong>
      
       ke <code>
        index.html
      </code>
    </td>
    
    <td>
      baik
    </td>
    
    <td>
      langsung 404 bila tidak dikonfigurasi
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Hash
      </strong>
    </td>
    
    <td>
      <code>
        createWebHashHistory()
      </code>
    </td>
    
    <td>
      <code>
        /#/user/42
      </code>
    </td>
    
    <td>
      tidak perlu
    </td>
    
    <td>
      <strong>
        buruk
      </strong>
    </td>
    
    <td>
      bagus untuk <code>
        file://
      </code>
      
       / host tanpa kontrol
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Memory
      </strong>
    </td>
    
    <td>
      <code>
        createMemoryHistory()
      </code>
    </td>
    
    <td>
      tidak pakai browser URL
    </td>
    
    <td>
      —
    </td>
    
    <td>
      —
    </td>
    
    <td>
      untuk SSR/Node/Playground; <strong>
        wajib
      </strong>
      
       <code>
        push
      </code>
      
       navigasi awal; di browser: tidak ada tombol back/forward
    </td>
  </tr>
</tbody>
</table>

Konfigurasi server (dari halaman *History modes* — asumsi deploy di root; di subfolder sesuaikan base/`RewriteBase`):

<table>
<thead>
  <tr>
    <th>
      Server
    </th>
    
    <th>
      Konfigurasi inti
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        nginx
      </strong>
    </td>
    
    <td>
      <code>
        location / { try_files $uri $uri/ /index.html; }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Apache
      </strong>
    </td>
    
    <td>
      <code>
        RewriteCond %{REQUEST_FILENAME} !-f
      </code>
      
       + <code>
        !-d
      </code>
      
       → <code>
        RewriteRule . index.html [L]
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Node (native)
      </strong>
    </td>
    
    <td>
      handler <code>
        http.createServer
      </code>
      
       selalu kirim <code>
        index.html
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Express
      </strong>
    </td>
    
    <td>
      middleware <code>
        connect-history-api-fallback
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Caddy v2
      </strong>
    </td>
    
    <td>
      <code>
        try_files {path} /
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Netlify
      </strong>
    </td>
    
    <td>
      file <code>
        _redirects
      </code>
      
      : <code>
        /* /index.html 200
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Vercel
      </strong>
    </td>
    
    <td>
      <code>
        vercel.json
      </code>
      
       → <code>
        "rewrites": [{ "source": "/:path*", "destination": "/index.html" }]
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Firebase
      </strong>
    </td>
    
    <td>
      <code>
        firebase.json
      </code>
      
       → <code>
        rewrites
      </code>
      
       <code>
        **
      </code>
      
       → <code>
        /index.html
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        IIS
      </strong>
    </td>
    
    <td>
      <code>
        web.config
      </code>
      
       + URL Rewrite: bukan file/bukan dir → rewrite <code>
        /
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Azure SWA
      </strong>
    </td>
    
    <td>
      <code>
        staticwebapp.config.json
      </code>
      
       → <code>
        navigationFallback.rewrite: "/index.html"
      </code>
    </td>
  </tr>
</tbody>
</table>

**Caveat**: karena semua path kini dilayani `index.html`, server tidak pernah memberi 404 → pasang route catch-all **di aplikasi**:

```js
const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/:pathMatch(.*)*', component: NotFoundComponent }],
})
```

Di Nuxt semua ini **tidak perlu** — Nitro sudah menangani fallback (bagian B).

### A.9 Lazy loading routes (code splitting)

Bundle yang membesar memperlambat load; solusinya memecah komponen per route dengan **dynamic import**:

```js
// ganti import statis…
// import UserDetails from './views/UserDetails.vue'
// …dengan fungsi pengembali Promise:
const UserDetails = () => import('./views/UserDetails.vue')

const router = createRouter({
  routes: [
    { path: '/users/:id', component: UserDetails },
    // atau langsung:
    { path: '/posts/:id', component: () => import('./views/PostView.vue') },
  ],
})
```

Perilaku runtime: Vue Router **hanya mengambil chunk saat pertama kali rute dimasuki**, lalu memakai versi cache. Dengan bundler (Vite/webpack) ini otomatis menghasilkan **code splitting**. Docs menyarankan: **selalu pakai dynamic import untuk semua route**.

Hubungan dengan [async-components](/concepts/learning/async-components) — fitur berbeda, jangan tertukar:

- Lazy **route**: fungsi `() => import(...)` di record route → di-resolve oleh router.
- Async **component**: `defineAsyncComponent()` → di-resolve oleh Vue saat komponen dirender.
- **Jangan** memakai async component sebagai route component; async component boleh dipakai **di dalam** halaman route.

Pengelompokan chunk (satu request untuk satu bagian route):

```js
// Vite — vite.config.js
export default defineConfig({
  build: { rollupOptions: { output: {
    manualChunks: { 'group-user': ['./src/UserDetails', './src/UserDashboard'] },
  }}},
})

// webpack — komentar magic
const UserDetails = () =>
  import(/* webpackChunkName: "group-user" */ './UserDetails.vue')
```

Catatan: route component berupa **functional component** wajib diberi `displayName` agar tidak disalahartikan sebagai lazy loader.

### A.10 Navigation guards

Guard dipakai untuk **mengalihkan** atau **membatalkan** navigasi. Empat level: global, per-route, in-component, dan (di Nuxt) middleware — bagian B.

**Global guards** dibuat sekali di setup router; dipanggil **berurutan sesuai urutan deklarasi**; boleh async — navigasi dianggap *pending* sampai semua guard selesai. Setiap guard menerima `to` dan `from` (route ternormalisasi) dan boleh mengembalikan:

<table>
<thead>
  <tr>
    <th>
      Return value
    </th>
    
    <th>
      Efek
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        undefined
      </code>
      
       / <code>
        true
      </code>
      
       / tanpa return
    </td>
    
    <td>
      navigasi <strong>
        valid
      </strong>
      
      , lanjut ke guard berikutnya
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      <strong>
        batalkan
      </strong>
      
      ; URL (bila sudah berubah) dikembalikan ke <code>
        from
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Route location (<code>
        { name }
      </code>
      
      , <code>
        '/login'
      </code>
      
      , <code>
        { path, query, replace: true }
      </code>
      
      )
    </td>
    
    <td>
      <strong>
        redirect
      </strong>
      
       — navigasi saat ini dibuang, navigasi baru dibuat
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        throw Error
      </code>
    </td>
    
    <td>
      batalkan + memicu <code>
        router.onError()
      </code>
    </td>
  </tr>
</tbody>
</table>

```js
router.beforeEach(async (to, from) => {
  const authed = await checkAuth()
  if (!authed && to.name !== 'Login') {
    // PENTING: hindari infinite redirect: cek tujuan sebelum mengalihkan
    return { name: 'Login', query: { redirect: to.fullPath } }
  }
  // return false   → batalkan
  // return true / undefined / tidak ada → lanjut
})

router.beforeResolve(async (to) => {
  // dipanggil SETELAH semua in-component guard & async component selesai,
  // tepat sebelum navigasi dikonfirmasi — tempat terbaik untuk fetch data
  if (to.meta.requiresCamera) await askForCameraPermission()
})

router.afterEach((to, from, failure) => {
  if (!failure) sendToAnalytics(to.fullPath)   // failure = navigasi gagal/dibatalkan
  if (!failure && typeof to.meta.title === 'string') document.title = to.meta.title
})
```

> **Catatan next()**: versi lama memakai argumen ketiga `next`. API ini masih didukung tetapi **sumber kesalahan utama** dan sudah lewat RFC untuk dihapus. Bila dipakai, `next` **wajib dipanggil tepat sekali** per guard: `if (batal) next('/login'); else next()` — memanggil `next()` dua kali membuat hook tak pernah selesai. Cara modern: **return value** (tabel di atas).

Sejak Vue 3.3, `inject()` boleh dipakai **di dalam guard** — termasuk akses Pinia store (`useAuthStore()`) untuk cek auth (topik #54–#55 → [pinia-state-management](/concepts/learning/pinia-state-management)).

**Per-route guard** `beforeEnter` — hanya dipanggil saat **masuk** route, **tidak** saat `params`/`query`/`hash` berubah di route yang sama:

```js
const routes = [
  {
    path: '/users/:id',
    component: UserDetails,
    beforeEnter: (to, from) => false,                 // tolak masuk
  },
  {
    path: '/about',
    // boleh array fungsi untuk reuse guard
    beforeEnter: [removeQueryParams, removeHash],
  },
  {
    path: '/user',
    beforeEnter() { /* ... */ },                      // induk: TIDAK jalan saat pindah antar child
    children: [
      { path: 'list', component: UserList },
      { path: 'details', component: UserDetails },    // taruh guard di sini bila per child
    ],
  },
]
```

**In-component guards** — hanya ada di **Options API** sebagai opsi komponen:

<table>
<thead>
  <tr>
    <th>
      Guard
    </th>
    
    <th>
      Kapan
    </th>
    
    <th>
      Punya <code>
        this
      </code>
      
      ?
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        beforeRouteEnter(to, from)
      </code>
    </td>
    
    <td>
      sebelum route dikonfirmasi, komponen <strong>
        belum dibuat
      </strong>
    </td>
    
    <td>
      <strong>
        tidak
      </strong>
      
       — akses instance via <code>
        next(vm => ...)
      </code>
      
       (satu-satunya guard yang mendukung callback)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        beforeRouteUpdate(to, from)
      </code>
    </td>
    
    <td>
      komponen <strong>
        dipakai ulang
      </strong>
      
       (params berubah)
    </td>
    
    <td>
      ya
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        beforeRouteLeave(to, from)
      </code>
    </td>
    
    <td>
      akan meninggalkan halaman
    </td>
    
    <td>
      ya — cocok untuk konfirmasi <em>
        unsaved changes
      </em>
    </td>
  </tr>
</tbody>
</table>

```js
export default {
  beforeRouteLeave(to, from) {
    const ok = window.confirm('Ada perubahan belum disimpan. Tinggalkan?')
    if (!ok) return false            // batalkan navigasi
  },
  beforeRouteUpdate(to, from) {
    this.name = to.params.name       // this sudah tersedia
  },
}
```

**Workaround Composition API** (karena guard `beforeRoute*` tidak ada di `<script setup>` — lihat [options-api-vs-composition](/concepts/learning/options-api-vs-composition) untuk kontras gaya):

```vue
<script setup>
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

onBeforeRouteLeave((to, from) => {
  if (hasUnsaved.value && !confirm('Tinggalkan?')) return false
})
onBeforeRouteUpdate(async (to, from) => {
  if (to.params.id !== from.params.id) data.value = await fetch(to.params.id)
})

// beforeRouteEnter TIDAK punya padanan composable.
// Alternatif: jalankan logika "saat masuk" langsung di <script setup>
// (setup berjalan saat komponen dibuat untuk rute baru), atau pakai
// router.beforeEach/beforeResolve global, atau data fetching per rute.
</script>
```

Guard komposisi ini boleh dipanggil di **komponen mana pun yang dirender <RouterView>**, tidak harus komponen route-nya sendiri.

**Urutan resolusi navigasi penuh** (12 langkah, halaman *Navigation Guards*):

```text
1.  Navigasi dipicu (klik link / router.push / back-forward)
2.  beforeRouteLeave      pada komponen yang ditinggalkan
3.  global beforeEach      (berurutan deklarasi)
4.  beforeRouteUpdate      pada komponen yang dipakai ulang
5.  beforeEnter            pada konfigurasi route
6.  resolve async route component  (lazy loading, A.9)
7.  beforeRouteEnter       pada komponen yang baru masuk
8.  global beforeResolve   (guard terakhir sebelum konfirmasi)
9.  Navigasi DIKONFIRMASI
10. global afterEach       (tidak bisa membatalkan)
11. Update DOM
12. callback next(vm => ...) dari beforeRouteEnter dieksekusi (instance sudah jadi)
```

**Menangani kegagalan** — semua method navigasi mengembalikan **Promise** (A.12). Navigasi yang digagalkan me-resolve jadi `NavigationFailure` (truthy), sukses = falsy (`undefined`):

```js
import { NavigationFailureType, isNavigationFailure } from 'vue-router'

const failure = await router.push('/articles/2')
if (isNavigationFailure(failure, NavigationFailureType.aborted)) {
  showToast('Ada perubahan belum disimpan!')
  failure.to.path    // '/articles/2'
  failure.from.path  // '/'
}
```

Tiga tipe: `aborted` (guard `return false`), `cancelled` (navigasi baru datang sebelum selesai), `duplicated` (sudah berada di tujuan). **Redirect bukan kegagalan** — deteksi via `route.redirectedFrom`. Kegagalan global juga terlihat di argumen ketiga `afterEach((to, from, failure) => ...)`.

### A.11 `scrollBehavior`

Opsional di `createRouter`; hanya bekal bila browser mendukung `history.pushState`. Argumen: `(to, from, savedPosition)` — `savedPosition` hanya terisi pada navigasi **popstate** (tombol back/forward):

```js
const router = createRouter({
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition          // back/forward: posisi lama
    if (to.hash) return { el: to.hash, behavior: 'smooth' }   // anchor
    return { top: 0 }                                // default: ke atas
  },
  routes: [/* ... */],
})
```

- Return `{ el: '#main', top: 10 }` → offset relatif elemen; nilai falsy = tidak scroll.
- Bisa mengembalikan **Promise** (mis. tunggu 500 ms / selesai transisi) sebelum resolve posisi.
- Mengisi `scrollBehavior` menyetel `history.scrollRestoration` ke `manual` (router yang menghitung); tanpa `scrollBehavior`, biarkan browser menangani natif agar hemat layout recalculation.

### A.12 Navigasi programmatic dan catatan popstate

<table>
<thead>
  <tr>
    <th>
      Declarative
    </th>
    
    <th>
      Programmatic
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        <RouterLink :to="...">
      </code>
    </td>
    
    <td>
      <code>
        router.push(...)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        <RouterLink :to="..." replace>
      </code>
    </td>
    
    <td>
      <code>
        router.replace(...)
      </code>
      
       / <code>
        router.push({ path, replace: true })
      </code>
    </td>
  </tr>
</tbody>
</table>

```js
await router.push('/users/eduardo')   // selalu await bila butuh urutan/perilaku setelahnya
router.back()      // = go(-1)
router.forward()   // = go(1)
router.go(3)       // maju 3; go(-100) GAGAL DIAM (silent) bila tidak cukup record
```

`push`/`replace`/`go` adalah padanan `window.history.pushState/replaceState/go` dan **bekerja konsisten** di semua history mode. Catatan popstate:

- Back/forward browser memicu **popstate** — di sinilah `savedPosition` terisi; `scrollBehavior` bergantung pada event ini.
- Router menyimpan state navigasinya di `history.state` — **jangan** memanggil `history.pushState` manual di luar router, karena posisi/scroll restoration bisa rusak.
- Navigasi bersifat **asinkron**: `router.push()` lalu langsung menyentuh state sering terlalu dini — `await` dulu, baru lanjut (lihat *Navigation Failures*).

### A.13 Typing TypeScript

- `route.params`/`route.query` ternormalisasi bertipe longgar: nilai param = `string | string[] | undefined`, query = `LocationQuery` (`string | string[] | null`). **Parse dan validasi manual** (Pitfall #1).
- Tipe utama di halaman API: `RouteLocationNormalizedLoaded` (siap render), `RouteLocationRaw` (argumen `push`), `RouteParams<T>`, `RouteMeta` (augment untuk meta custom), `NavigationGuard`, `NavigationFailure`.
- Vue Router punya **typed routes** (`guide/advanced/typed-routes`) yang membuat `{ name, params }` ter-check; di Nuxt padanannya `experimental.typedPages` (B.9).
- Augment meta custom agar `to.meta.requiresAuth` ter-type:

```ts
declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    title?: string
  }
}
```

## B. Nuxt Routing & Middleware (roadmap #57)

Nuxt memakai **vue-router** di balik layar, tetapi seluruh konfigurasi route diambil dari **struktur file**. Konsekuensinya: setup router manual, history mode, dan fallback server tidak lagi urusan kamu.

### B.1 File-based routing: `app/pages/`

Setiap file Vue di `app/pages/` menjadi satu route (dengan dynamic import per halaman → code splitting bawaan). Ekstensi yang diterima: `.vue`, `.js`, `.jsx`, `.mjs`, `.ts`, `.tsx`.

```bash
app/
├── app.vue                 # wajib pakai <NuxtPage /> untuk menampilkan halaman
└── pages/
    ├── index.vue           # /
    ├── about.vue           # /about
    └── posts/
        └── [id].vue        # /posts/:id
```

```vue
<!-- app/app.vue -->
<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
```

Konvensi penamaan (semua berbasis vue-router):

<table>
<thead>
  <tr>
    <th>
      File
    </th>
    
    <th>
      Route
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
        pages/index.vue
      </code>
    </td>
    
    <td>
      <code>
        /
      </code>
    </td>
    
    <td>
      
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pages/about.vue
      </code>
    </td>
    
    <td>
      <code>
        /about
      </code>
    </td>
    
    <td>
      
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pages/posts/[id].vue
      </code>
    </td>
    
    <td>
      <code>
        /posts/:id
      </code>
    </td>
    
    <td>
      dynamic, <code>
        route.params.id
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pages/users-[group]/[id].vue
      </code>
    </td>
    
    <td>
      <code>
        /users-:group/:id
      </code>
    </td>
    
    <td>
      statis + param bercampur
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pages/[[slug]].vue
      </code>
    </td>
    
    <td>
      <code>
        /
      </code>
      
       <strong>
        dan
      </strong>
      
       <code>
        /test
      </code>
    </td>
    
    <td>
      <strong>
        opsional
      </strong>
      
       (double bracket)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pages/[...slug].vue
      </code>
    </td>
    
    <td>
      catch-all
    </td>
    
    <td>
      <code>
        route.params.slug
      </code>
      
       = <strong>
        array
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pages/parent.vue
      </code>
      
       + <code>
        pages/parent/child.vue
      </code>
    </td>
    
    <td>
      <code>
        /parent
      </code>
      
       → children <code>
        /parent/child
      </code>
    </td>
    
    <td>
      nama child: <code>
        parent-child
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pages/(marketing)/about.vue
      </code>
    </td>
    
    <td>
      <code>
        /about
      </code>
    </td>
    
    <td>
      <strong>
        route group
      </strong>
      
       — folder diabaikan di URL
    </td>
  </tr>
</tbody>
</table>

```vue
<!-- app/pages/[...slug].vue — catch-all; di AskVue dipakai untuk Nuxt Content -->
<script setup lang="ts">
const route = useRoute()
// /hello/world → route.params.slug === ['hello', 'world']
</script>
```

Aturan tambahan dari docs `pages`:

- **app.vue wajib memuat <NuxtPage />** — tanpa itu halaman tidak pernah tampil (lihat pemakaian di [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md)).
- **Single root element**: komponen halaman harus punya **tepat satu root** — komentar HTML pun dihitung elemen. Pelanggaran membuat transisi route gagal dan halaman tidak render saat navigasi client-side.
- Route induk bernama **mengalahkan** dynamic child: `foo.vue` menang untuk `/foo/hello` dibanding `foo/[slug].vue` — pakai `foo/index.vue` + `foo/[slug].vue` bila keduanya dibutuhkan.
- **Named views** (Nuxt 4.5): file `child@sidebar.vue` merender ke `<NuxtPage name="sidebar" />` di induk; meta dibaca hanya dari file default.
- Client-only: suffix `.client.vue`; server-only: `.server.vue`.
- Route name dihasilkan dari path (`about` → `about`, `posts/[id]` → `posts-id`), bisa dioverride via `definePageMeta({ name })`.

Navigasi antar halaman:

```vue
<template>
  <NuxtLink to="/about">About</NuxtLink>
  <NuxtLink :to="{ path: '/posts/1' }">Post 1</NuxtLink>
  <NuxtLink external href="https://nuxt.com">Nuxt</NuxtLink>
</template>
```

`<NuxtLink>` merender `<a href>` (bisa dibuka tab baru/SEO), lalu setelah hydration navigasi dilakukan di JS. Saat masuk viewport, Nuxt **memprefetch** komponen + payload halaman tujuan.

### B.2 Navigasi programmatic: `navigateTo`, `useRouter`, `useRoute`

Ketiganya **auto-import** — tidak perlu import manual (halaman *Auto-imports*; sama seperti `ref`, `computed`, `useFetch`):

```vue
<script setup lang="ts">
const route = useRoute()        // wrapper Nuxt dari vue-router
const router = useRouter()      // instance router (identik vue-router bila ada pages/)

// cara utama pindah halaman
async function search() {
  await navigateTo({
    path: '/search',
    query: { name: name.value, type: type.value },
  })
  // selalu await ATAU return hasil navigateTo
}
</script>
```

**navigateTo(to, options?)** — berjalan di server **dan** client:

<table>
<thead>
  <tr>
    <th>
      Opsi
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
        replace
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      ganti entry history
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        redirectCode
      </code>
    </td>
    
    <td>
      <code>
        302
      </code>
    </td>
    
    <td>
      kode HTTP saat redirect terjadi di <strong>
        server
      </strong>
      
       (301 untuk permanen)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        external
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
      
       + URL eksternal = <strong>
        error
      </strong>
      
      ; <code>
        true
      </code>
      
       + URL internal = full reload
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        open
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      buka di tab/jendela baru (<code>
        target
      </code>
      
      , <code>
        windowFeatures
      </code>
      
      ) — client saja
    </td>
  </tr>
</tbody>
</table>

```ts
await navigateTo('https://nuxt.com', { external: true })          // URL eksternal
await navigateTo('/blog', { replace: true })
await navigateTo({ name: 'product', params: { id: 1 } })
await navigateTo('https://nuxt.com', { open: { target: '_blank' } })
// dalam Nitro/server route: JANGAN navigateTo → pakai sendRedirect dari h3
```

**useRoute() versi Nuxt ≠ versi vue-router**: implementasi Nuxt memperbarui route **hanya setelah konten halaman berubah** (menghindari sinkronisasi template yang salah), sementara versi vue-router update seketika. Karena itu:

```ts
import { useRoute } from 'vue-router'   // SALAH: jangan — lewati implementasi Nuxt
import { useRoute } from '#app'          // BENAR: (atau biarkan auto-import)
```

**useRouter()** identik vue-router: `push`, `replace`, `back`, `forward`, `go`, `addRoute`, `removeRoute`, `getRoutes`, `hasRoute`, `resolve`, `beforeEach`, `afterEach`, `beforeResolve`, `isReady`, `onError`. Docs Nuxt menyarankan **navigateTo untuk push/replace**, dan **route middleware** untuk guard (B.5). Di template tersedia `$router`/`$route` tanpa composable.

### B.3 `definePageMeta` — API lengkap

Compiler macro (seperti `defineProps`/`defineEmits`, lihat [single-file-components](/concepts/learning/single-file-components)) untuk halaman di `app/pages/`. **Dihapus saat compile dan di-hoist keluar komponen** — karena itu:

```vue
<script setup lang="ts">
import { someData } from '~/utils/example'

function validateIdParam(route) { return /^\d+$/.test(route.params.id) }

const title = ref('')

definePageMeta({
  validate: validateIdParam,   // BENAR: pure function lokal boleh
  someData,                    // BENAR: imported binding boleh
  title,                       // SALAH: ref di-hoist → hilang reaktivitas & menyebabkan bug
})
</script>
```

Referensi **data reaktif atau fungsi ber-side-effect dilarang**. Meta dibaca dari `route.meta`; pada nested route, meta seluruh record **digabung** jadi satu object.

Signature & seluruh field (halaman API `define-page-meta`):

```ts
definePageMeta(meta: PageMeta): void

interface PageMeta {
  name?: string
  path?: string                                   // custom regex path
  props?: RouteRecordRaw['props']                 // params sebagai props halaman
  alias?: string | string[]
  groups?: string[]                               // otomatis dari route group (v4.3)
  layout?: false | LayoutKey | Ref<LayoutKey> | ComputedRef<LayoutKey>
        | { name?: LayoutKey | false, props?: Record<string, unknown> }
  middleware?: MiddlewareKey | NavigationGuard | Array<MiddlewareKey | NavigationGuard>
  validate?: (route) => boolean | Promise<boolean> | Partial<NuxtError> | Promise<Partial<NuxtError>>
  redirect?: RouteRecordRedirectOption
  key?: false | string | ((route) => string)      // kapan <NuxtPage> re-render
  keepalive?: boolean | KeepAliveProps
  pageTransition?: boolean | TransitionProps
  layoutTransition?: boolean | TransitionProps
  viewTransition?: boolean | 'always' | ViewTransitionPageOptions   // experimental
  scrollToTop?: boolean | ((to, from) => boolean)
  [key: string]: unknown                          // meta custom (type-safe via augment)
}
```

Contoh gabungan:

```vue
<script setup lang="ts">
definePageMeta({
  layout: 'admin',                    // atau { name: 'panel', props: { sidebar: true } }
  middleware: ['auth', 'analytics'],  // string, fungsi, atau array campuran
  alias: ['/u/:id'],
  name: 'user-profile',
  key: (route) => route.fullPath,     // re-render penuh tiap perubahan fullPath
  keepalive: { exclude: ['modal'] },
  pageTransition: { name: 'fade' },
  scrollToTop: true,
  pageType: 'Checkout',               // meta custom
})
</script>
```

Dua field terpenting untuk routing aplikasi:

- **layout** — pilih layout per halaman (B.4).
- **middleware** — daftarkan named/inline middleware (B.5).
- **validate** — validasi route (B.7).

### B.4 Layouts

Layout mengemas pola UI bersama (nav, sidebar, footer) terpisah dari halaman. Diaktifkan dengan `<NuxtLayout>` di `app.vue`:

```vue
<!-- app/app.vue -->
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

```vue
<!-- app/layouts/default.vue — dipakai bila tidak ada layout yang dipilih -->
<template>
  <div>
    <SiteNav />
    <main><slot /></main>     <!-- isi halaman masuk lewat slot -->
  </div>
</template>
```

```bash
app/layouts/
├── default.vue      # → 'default'
└── custom.vue       # → 'custom'
```

```vue
<!-- app/pages/about.vue -->
<script setup lang="ts">
definePageMeta({ layout: 'custom' })   // nama dinormalisasi kebab-case: someLayout → some-layout
</script>
```

Aturan resmi:

- Default: `app/layouts/default.vue`; **bila hanya punya satu layout, gunakan app.vue saja**.
- Layout **wajib single root element** dan root itu **tidak boleh <slot />** (syarat transisi antar layout).
- Nama layout dari path file: `layouts/desktop/default.vue` → `desktop-default`; `layouts/desktop/index.vue` → `desktop`.
- Layout dari direktori bersarang tetap diakses dengan nama hasil normalisasi.
- Ganti layout **dinamis**: `setPageLayout('custom')`, atau set `<NuxtLayout :name="layout" />` langsung dari state.
- Matikan layout per halaman: `definePageMeta({ layout: false })` lalu render `<NuxtLayout name="custom">` sendiri di dalam halaman (jangan jadikan root element bila transisi aktif).
- Props ke layout (4.4+): `layout: { name: 'panel', props: { sidebar: true } }` — **fully typed** dari `defineProps` layout; atau `setPageLayout('panel', { sidebar: true })`.
- Route rules: `routeRules: { '/admin': { appLayout: 'admin' } }` — pengaturan terpusat di `nuxt.config` untuk rute tanpa page component (mis. catch-all).

### B.5 Route middleware — global, named, inline

Nuxt punya **tiga jenis route middleware** (semua dijalankan di bagian Vue aplikasi, sebagai navigation guard):

<table>
<thead>
  <tr>
    <th>
      Jenis
    </th>
    
    <th>
      Penulisan
    </th>
    
    <th>
      Kapan jalan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Global
      </strong>
    </td>
    
    <td>
      <code>
        app/middleware/*.global.ts
      </code>
    </td>
    
    <td>
      <strong>
        setiap
      </strong>
      
       perubahan route
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Named
      </strong>
    </td>
    
    <td>
      <code>
        app/middleware/auth.ts
      </code>
      
       + <code>
        middleware: 'auth'
      </code>
      
       di <code>
        definePageMeta
      </code>
    </td>
    
    <td>
      hanya halaman yang menyebutnya (lazy import)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Inline/anonymous
      </strong>
    </td>
    
    <td>
      fungsi langsung di <code>
        definePageMeta({ middleware: [...] })
      </code>
    </td>
    
    <td>
      hanya halaman itu
    </td>
  </tr>
</tbody>
</table>

```ts
// app/middleware/auth.ts
export default defineNuxtRouteMiddleware((to, from) => {
  const authed = useState('auth').value.authenticated   // akses store, topik #54–#55
  if (!authed) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
  // return tanpa nilai → lanjut; return abortNavigation() → batalkan
})
```

```vue
<!-- app/pages/dashboard.vue -->
<script setup lang="ts">
definePageMeta({ middleware: 'auth' })   // string tunggal BUKAN array juga valid
</script>
```

**Tidak ada argumen next()** — seperti vue-router modern, arah ditentukan oleh **return value**:

<table>
<thead>
  <tr>
    <th>
      Return
    </th>
    
    <th>
      Efek
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      (kosong)
    </td>
    
    <td>
      lanjut ke middleware berikutnya / selesaikan navigasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        return navigateTo('/')
      </code>
    </td>
    
    <td>
      redirect; kode <strong>
        302
      </strong>
      
       bila terjadi di server (<code>
        redirectCode: 301
      </code>
      
       untuk permanen)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        return abortNavigation()
      </code>
    </td>
    
    <td>
      hentikan navigasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        return abortNavigation(error)
      </code>
    </td>
    
    <td>
      hentikan + reject dengan error
    </td>
  </tr>
  
  <tr>
    <td>
      value lain dari vue-router (mis. <code>
        false
      </code>
      
      )
    </td>
    
    <td>
      bisa berfungsi, tetapi <strong>
        tidak dijamin
      </strong>
      
       — docs menyarankan hanya helper Nuxt
    </td>
  </tr>
</tbody>
</table>

**Urutan eksekusi** (dari halaman middleware):

```text
1. Global middleware   (urut alfabet nama file: analytics.global.ts → setup.global.ts)
2. Middleware halaman  (sesuai urutan array di definePageMeta: inline dulu, lalu 'auth')
```

Aturan penamaan/registrasi:

- Nama dinormalisasi **kebab-case**: `someMiddleware` → `some-middleware`.
- Hanya file **top-level** (atau `index.ts` di subfolder — namanya dari folder) yang terdaftar.
- Ingin urutan global yang pasti? awali dengan **penomoran alfabet**: `01.setup.global.ts`, `02.analytics.global.ts` (ingat: `10.x` urut sebelum `2.x` karena string).
- Tambah middleware dari plugin: `addRouteMiddleware('name', fn, { global: true })`.
- Setel massal di build: hook `pages:extend` di `nuxt.config` (menimpa `definePageMeta`).

**Kapan middleware jalan**: pada halaman awal (SSR/prerender) middleware berjalan **di server lalu lagi di client**. Untuk melewati salah satu sisi:

```ts
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return                    // lewati di server
  if (import.meta.client) return                    // lewati di client
  const nuxtApp = useNuxtApp()
  if (nuxtApp.isHydrating && nuxtApp.payload.serverRendered) return  // lewati saat hydrasi awal
})
```

**Akses route di middleware: selalu pakai to/from, jangan useRoute().** Tidak ada konsep "current route" di middleware (navigasi bisa dibatalkan/dialihkan) — memanggil `useRoute()` (langsung atau lewat composable lain) memicu warning dan hasil yang tidak akurat.

**Route middleware vs server middleware** (jangan tertukar):

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      Route middleware (<code>
        app/middleware/
      </code>
      
      )
    </th>
    
    <th>
      Server middleware (<code>
        server/middleware/
      </code>
      
      )
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Berjalan di
    </td>
    
    <td>
      bagian <strong>
        Vue
      </strong>
      
       (client & server render)
    </td>
    
    <td>
      bagian <strong>
        Nitro
      </strong>
      
       (server)
    </td>
  </tr>
  
  <tr>
    <td>
      Untuk request
    </td>
    
    <td>
      navigasi halaman / route app
    </td>
    
    <td>
      <strong>
        semua
      </strong>
      
       request, termasuk <code>
        /api/*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Membungkus
    </td>
    
    <td>
      <code>
        defineNuxtRouteMiddleware
      </code>
    </td>
    
    <td>
      <code>
        defineEventHandler
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Dampak
    </td>
    
    <td>
      tidak berjalan untuk server route
    </td>
    
    <td>
      berjalan bahkan sebelum routing Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      Contoh
    </td>
    
    <td>
      auth cek store → <code>
        navigateTo
      </code>
    </td>
    
    <td>
      CORS, logging, token parsing global
    </td>
  </tr>
</tbody>
</table>

Route middleware **tidak** dipakai untuk `/api/*` — untuk itu gunakan server middleware. Detail server/Nitro, plugin, dan rendering: topik **#58–62 (SSR, plugins, data fetching, deploy)** → [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins).

### B.6 Pola auth lengkap: redirect roundtrip

```ts
// app/middleware/auth.global.ts — contoh global (cek tiap rute)
export default defineNuxtRouteMiddleware((to) => {
  const auth = useState<{ token: string | null }>('auth', () => ({ token: null }))
  const publik = ['login', 'register', 'index']     // route name yang bebas

  if (!auth.value.token && !publik.includes(String(to.name))) {
    // PENTING: SELALU cek tujuan dulu agar tidak infinite redirect
    if (to.path === '/login') return
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
  if (auth.value.token && to.path === '/login') {
    return navigateTo('/')                          // sudah login, jangan tampilkan login
  }
})
```

```vue
<!-- app/pages/login.vue -->
<script setup lang="ts">
const route = useRoute()
const auth = useState('auth')

async function onSubmit(values) {
  const user = await $fetch('/api/auth/login', { method: 'POST', body: values })
  auth.value.token = user.token
  // roundtrip: kembali ke halaman yang dimaksud sebelum logout/redirect
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  await navigateTo(redirect, { replace: true })     // selalu string absolut + await
}
</script>
```

Catatan penting:

- `to.fullPath` (path + query + hash) disimpan ke query `redirect`, sehingga filter/pencarian user ikut pulih.
- `route.query.redirect` berupa **string** — validasi bahwa diawali `/` sebelum dipakai (mencegah open redirect `//evil.com`).
- `navigateTo` di middleware **wajib di-return**, bukan dipanggil lalu `return` kosong — kalau tidak, perilakunya tidak terdokumentasi.

### B.7 Route validation → 404

`validate` di `definePageMeta` memutus apakah halaman boleh merender route itu:

```vue
<!-- app/pages/posts/[id].vue -->
<script setup lang="ts">
definePageMeta({
  validate(route) {
    // hanya angka yang valid; selain itu → 404
    return typeof route.params.id === 'string' && /^\d+$/.test(route.params.id)
  },
})
</script>
```

- Return `true` = valid; `false` = **404** (bila tidak ada match lain).
- Bisa return `{ status, statusText }` (atau `Partial<NuxtError>`) untuk menentukan error sendiri — match lain **tidak** dicek lagi.
- `validate` boleh async (`Promise<boolean>`).
- Kasus lebih rumit (kondisi lintas field, akses store): pakai **inline middleware**.

Hubungkan dengan [error-handling](/concepts/learning/error-handling): `validate` menghasilkan error 404 yang ditangkap sistem error Nuxt (`error.vue`), sama seperti `throw createError({ status: 404 })` dari halaman.

### B.8 Route rules & prerender (pointer)

`routeRules` di `nuxt.config` memungkinkan aturan per pola route dari konfigurasi terpusat — misal `prerender: true` untuk halaman statis, `appLayout`, `swr`/`isr`/`cache`, proxy, dan redirect. Pola umum:

```ts
// nuxt.config.ts — gambaran umum; detail hybrid rendering & ISR di topik #58–62
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },
    '/blog/**': { prerender: true },
    '/admin/**': { appLayout: 'admin', ssr: false },
  },
})
```

Detail opsi route rules, hybrid rendering, prerender `crawlLinks`, dan deployment dibahas di topik **#58–62** → [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins).

### B.9 Typed routes (Nuxt experimental)

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  experimental: {
    typedPages: true,   // experimental typed router
  },
})
```

Dengan `typedPages`: `navigateTo`, `<NuxtLink to>`, dan `router.push()` menerima **nama route & params yang ter-check compile-time**, dan `const route = useRoute('route-name')` memberi **params ter-tipe** untuk rute itu. (Nama lama `typedRoutes` sudah tidak dipakai; cek halaman *Experimental Features* untuk opsi terkini seperti `routeTypedFetch` — itu untuk server route, bukan halaman.)

### B.10 Kustomisasi lebih lanjut

Saat file-based routing tidak cukup (halaman *Custom Routing*):

```ts
// app/router.options.ts — override/extend routes & opsi router
import type { RouterConfig } from '@nuxt/schema'
export default {
  routes: _routes => [/* route tambahan/replace */],
  scrollBehavior(to, from, savedPosition) { /* override scroll Nuxt */ },
} satisfies RouterConfig

// nuxt.config.ts — opsi JSON-serializable
export default defineNuxtConfig({
  router: {
    options: {
      linkActiveClass: 'is-active',
      sensitive: true,        // case-sensitive (default di compatibilityVersion 5)
      hashMode: false,        // true = SPA hash mode (ssr: false)
      scrollBehaviorType: 'smooth',
    },
  },
  hooks: {
    'pages:extend'(pages) { /* tambah/hapus route saat build */ },
  },
})
```

Untuk Nuxt module: `extendPages()` dari `@nuxt/kit`.

## Perbandingan

### Vue Router manual (di Nuxt) vs Nuxt routing

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Vue Router manual (A)
    </th>
    
    <th>
      Nuxt routing (B)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Roadmap
    </td>
    
    <td>
      <strong>
        #56
      </strong>
    </td>
    
    <td>
      <strong>
        #57
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Siapa memegang konfigurasi route
    </td>
    
    <td>
      kamu: <code>
        createRouter({ routes })
      </code>
    </td>
    
    <td>
      <strong>
        struktur file
      </strong>
      
       <code>
        app/pages/
      </code>
      
       (+ hook <code>
        pages:extend
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Registrasi plugin
    </td>
    
    <td>
      <code>
        app.use(router)
      </code>
      
       manual
    </td>
    
    <td>
      otomatis oleh Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      History mode
    </td>
    
    <td>
      pilih <code>
        createWebHistory
      </code>
      
      /<code>
        createWebHashHistory
      </code>
      
      /<code>
        createMemoryHistory
      </code>
    </td>
    
    <td>
      otomatis HTML5; <code>
        router.options.hashMode
      </code>
      
       untuk hash
    </td>
  </tr>
  
  <tr>
    <td>
      Fallback server 404
    </td>
    
    <td>
      <strong>
        kamu konfigurasi
      </strong>
      
       (nginx/Netlify/Vercel/…, A.8)
    </td>
    
    <td>
      <strong>
        otomatis
      </strong>
      
       oleh Nitro
    </td>
  </tr>
  
  <tr>
    <td>
      Route component lazy
    </td>
    
    <td>
      tulis <code>
        () => import()
      </code>
      
       per route
    </td>
    
    <td>
      otomatis (dynamic import per halaman)
    </td>
  </tr>
  
  <tr>
    <td>
      Link
    </td>
    
    <td>
      <code>
        <RouterLink to>
      </code>
    </td>
    
    <td>
      <code>
        <NuxtLink to>
      </code>
      
       (+ prefetch payload)
    </td>
  </tr>
  
  <tr>
    <td>
      Navigasi programmatic
    </td>
    
    <td>
      <code>
        router.push/replace/go
      </code>
    </td>
    
    <td>
      <strong>
        <code>
          navigateTo()
        </code>
      </strong>
      
       (rekomendasi), <code>
        useRouter()
      </code>
      
       tetap tersedia
    </td>
  </tr>
  
  <tr>
    <td>
      Guard global
    </td>
    
    <td>
      <code>
        router.beforeEach/beforeResolve/afterEach
      </code>
    </td>
    
    <td>
      <strong>
        route middleware global
      </strong>
      
       <code>
        *.global.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Guard per-route
    </td>
    
    <td>
      <code>
        beforeEnter
      </code>
      
       di record
    </td>
    
    <td>
      <code>
        definePageMeta({ middleware })
      </code>
      
       (named/inline)
    </td>
  </tr>
  
  <tr>
    <td>
      Guard per-komponen
    </td>
    
    <td>
      <code>
        beforeRouteEnter/Update/Leave
      </code>
      
       (Options API)
    </td>
    
    <td>
      <code>
        onBeforeRouteUpdate/Leave
      </code>
      
       + inline middleware
    </td>
  </tr>
  
  <tr>
    <td>
      Signature guard
    </td>
    
    <td>
      <code>
        (to, from)
      </code>
      
       → return value; <code>
        next()
      </code>
      
       legacy
    </td>
    
    <td>
      <code>
        defineNuxtRouteMiddleware((to, from))
      </code>
      
       → <strong>
        wajib return
      </strong>
      
       helper
    </td>
  </tr>
  
  <tr>
    <td>
      Validasi rute
    </td>
    
    <td>
      meta + guard manual
    </td>
    
    <td>
      <code>
        definePageMeta({ validate })
      </code>
      
       → 404
    </td>
  </tr>
  
  <tr>
    <td>
      Layout
    </td>
    
    <td>
      tidak ada konsep (kamu bikin sendiri)
    </td>
    
    <td>
      <code>
        app/layouts/
      </code>
      
       + <code>
        <NuxtLayout>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Meta route
    </td>
    
    <td>
      <code>
        meta
      </code>
      
       di record + augment TS
    </td>
    
    <td>
      <code>
        definePageMeta
      </code>
      
       (macro, ter-hoist)
    </td>
  </tr>
  
  <tr>
    <td>
      Akses route di guard
    </td>
    
    <td>
      <code>
        to
      </code>
      
      /<code>
        from
      </code>
      
       (boleh <code>
        useRoute
      </code>
      
       di component)
    </td>
    
    <td>
      <code>
        to
      </code>
      
      /<code>
        from
      </code>
      
       saja — <strong>
        <code>
          useRoute()
        </code>
        
         dilarang di middleware
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan jalan
    </td>
    
    <td>
      client (plus SSR bila di-setup server)
    </td>
    
    <td>
      initial load: <strong>
        server lalu client
      </strong>
      
       (hydration)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.fullPath
      </code>
    </td>
    
    <td>
      aman di client
    </td>
    
    <td>
      bisa beda server/client (hash tidak dikirim server) → hati-hati hydration
    </td>
  </tr>
  
  <tr>
    <td>
      Untuk <code>
        /api/*
      </code>
    </td>
    
    <td>
      tidak relevan
    </td>
    
    <td>
      pakai <strong>
        server middleware
      </strong>
      
       (Nitro)
    </td>
  </tr>
  
  <tr>
    <td>
      Typing
    </td>
    
    <td>
      vue-router typed routes
    </td>
    
    <td>
      <code>
        experimental.typedPages
      </code>
    </td>
  </tr>
</tbody>
</table>

### Vue Router dipakai langsung vs lewat Nuxt

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      Vue Router di SPA Vue murni
    </th>
    
    <th>
      Vue Router di dalam Nuxt
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Route definition
    </td>
    
    <td>
      array <code>
        routes
      </code>
      
       manual
    </td>
    
    <td>
      file <code>
        pages/**
      </code>
      
       → di-scan Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      Guards
    </td>
    
    <td>
      <code>
        beforeEach
      </code>
      
       global tunggal
    </td>
    
    <td>
      middleware terpisah per kebutuhan (global/named/inline)
    </td>
  </tr>
  
  <tr>
    <td>
      Server
    </td>
    
    <td>
      konfigurasi fallback manual
    </td>
    
    <td>
      Nitro menangani + <code>
        routeRules
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Data per rute
    </td>
    
    <td>
      fetch di guard / component
    </td>
    
    <td>
      <code>
        useFetch
      </code>
      
      /<code>
        useAsyncData
      </code>
      
       per halaman (lihat <a href="/concepts/learning/nuxt-ssr-plugins">
        nuxt-ssr-plugins
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      State global
    </td>
    
    <td>
      store (Pinia) manual
    </td>
    
    <td>
      <code>
        useState()
      </code>
      
       SSR-safe + Pinia
    </td>
  </tr>
</tbody>
</table>

## Pitfall / Kesalahan Umum

### 1. `route.params` selalu string (dan catch-all = array)

```js
// SALAH: /posts/12 → '12' < 18 selalu false untuk string… malah perilaku tak terduga
if (route.params.age < 18) tolak()
if (route.params.slug.length === 3) // panjang STRING, bukan jumlah segmen

// BENAR: parse + validasi eksplisit
const id = Number(route.params.id)
if (!Number.isInteger(id) || id <= 0) return showError({ statusCode: 404 })
// catch-all: route.params.slug === ['hello','world'] → kerjakan array-nya
```

Sama untuk `query`: `route.query.page` bisa `string | string[] | null` — konversi `Number(...)` dan tangani `undefined`.

### 2. Infinite redirect di middleware

```ts
// SALAH: middleware global yang redirect ke '/' — semua rute non-root memicu loop
export default defineNuxtRouteMiddleware(() => navigateTo('/'))

// BENAR: cek tujuan sebelum mengalihkan (docs Nuxt mencontohkan ini eksplisit)
export default defineNuxtRouteMiddleware((to) => {
  if (to.path !== '/' && to.path !== '/login') return navigateTo('/login')
})
```

Jebakan serupa: guard `beforeEach` yang `return { name: 'Login' }` tanpa cek `to.name !== 'Login'` → loop sampai `RangeError`.

### 3. `next()` — lupa, dobel, atau dipakai di Nuxt

```js
// SALAH (vue-router legacy): next dipanggil dua kali pada cabang yang sama
router.beforeEach((to, from, next) => {
  if (!authed) next({ name: 'Login' })
  next()              // SALAH: hook tak pernah resolve bila cabang tumpang tindih
})

// SALAH (Nuxt): navigateTo dipanggil tanpa di-return
export default defineNuxtRouteMiddleware(() => { navigateTo('/login'); return })

// BENAR: vue-router modern → return value
router.beforeEach((to, from) => (!authed && to.name !== 'Login' ? { name: 'Login' } : true))
// BENAR: Nuxt → return helper-nya
export default defineNuxtRouteMiddleware((to) => to.path !== '/x' ? navigateTo('/x') : undefined)
```

### 4. Navigasi di `onMounted` / akses `route` sebelum hydration

```js
// SALAH: redirect di setup/onMounted → render server dan client berbeda = hydration mismatch
onMounted(() => { if (!authed) router.push('/login') })   // server sudah render konten dulu

// BENAR: putuskan di middleware (jalan di server DAN client pada navigasi awal)
export default defineNuxtRouteMiddleware(() =>
  useAuth().value ? undefined : navigateTo('/login'))

// BENAR (client-only state): jalan sekali di client saja
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return
  /* ... */
})
```

Terkait: memakai `route.fullPath` di template bisa memicu mismatch karena **fragment (#…) tidak dikirim browser ke server** — hash ada di client, tidak di server (dokumentasi `useRoute`).

### 5. Path relatif vs absolut di `navigateTo` / `push`

```js
navigateTo('login')        // SALAH: relatif terhadap rute saat ini → bisa jadi /dashboard/login
navigateTo('/login')       // BENAR: absolut
navigateTo({ name: 'login' })   // BENAR: paling aman (bernama)

// dan: path string + params
router.push({ path: '/user', params: { username } })  // SALAH: params diabaikan
router.push({ name: 'user', params: { username } })   // BENAR
```

Untuk URL eksternal, `navigateTo` melempar **error** kecuali `{ external: true }`.

### 6. Salah bentuk key `middleware` di `definePageMeta` & nama yang tidak match

```vue
<script setup lang="ts">
definePageMeta({
  middleware: 'auth',                  // BENAR: string = named middleware app/middleware/auth.ts
  // middleware: ['auth', 'log'],      // BENAR: array campuran string & fungsi
  // middleware: function (to, from) { // BENAR: inline
  //   if (to.meta.guest) return navigateTo('/')
  // },
  // middlewares: 'auth',              // SALAH: key salah, middleware tidak pernah jalan
})
</script>
```

Nama file dinormalisasi kebab-case: `app/middleware/checkAuth.ts` dirujuk sebagai **'check-auth'**, bukan `'checkAuth'`. Typo di sini membuat middleware **diam-diam tidak jalan** (tidak ada error).

### 7. Bentuk `to.meta` dan meta yang digabung

```ts
// meta CHILD menimpa/menggabung induk — akses lewat matched bila spesifik record
export default defineNuxtRouteMiddleware((to) => {
  const needs = to.meta.requiresAuth        // gabungan seluruh record pada path itu
  const raw = to.matched.at(-1)?.meta       // meta record paling dalam
})

// meta custom → augment type agar tidak `any`
declare module '#app' { interface PageMeta { requiresAuth?: boolean } }
export {}
```

Jangan asumsikan `to.meta.middleware` berisi array — tergantung ditulis string, fungsi, atau array; dan **middleware dari pages:extend menimpa** yang di `definePageMeta`.

### 8. State filter/pencarian disimpan di path, bukan query

```js
// SALAH: /products/sepatu/42/page-2 → URL tak bisa diedit, back/forward membingungkan,
// dan params tipe-nya string semua
router.push({ path: `/products/${q}/${cat}/page-${p}` })

// BENAR: path untuk identitas entitas, query untuk state view
router.replace({ path: '/products', query: { q, cat, page: p } })
// → /products?q=sepatu&cat=alas&42&page=2  (mudah dibagikan, mudah di-sync)
```

`router-link` aktif tidak memperhitungkan `query` — bila indicator aktif harus berubah mengikuti query, atur manual dari `route.query`.

### 9. Watch seluruh objek `route`

```js
// SALAH: watch(route) — object route di-normalisasi ulang tiap navigasi, sering over-trigger
watch(route, () => refresh())     // dan di Nuxt, route baru "setelah konten berubah"

// BENAR: watch property yang berubah
watch(() => route.params.id, (id) => load(id))
watch(() => [route.query.page, route.query.q], () => load())
```

### 10. Async component sebagai route component (dan `useRoute` di middleware)

```js
// SALAH: vue-router butuh fungsi Promise murni, bukan wrapper defineAsyncComponent
{ path: '/x', component: defineAsyncComponent(() => import('./X.vue')) }

// BENAR
{ path: '/x', component: () => import('./X.vue') }
// async component boleh dipakai DI DALAM halaman route (lihat [[async-components]])
```

```ts
// SALAH di Nuxt: useRoute() dalam middleware (warning + hasil tidak akurat)
export default defineNuxtRouteMiddleware((to) => {
  const route = useRoute()          // SALAH
  doSomething(route)                // SALAH: composable lain yang memanggil useRoute ikut kena
  doSomething(to)                   // BENAR: teruskan `to` sebagai argumen
})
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
      Buat router
    </td>
    
    <td>
      <code>
        createRouter({ history: createWebHistory(), routes, scrollBehavior })
      </code>
      
       + <code>
        app.use(router)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Akses
    </td>
    
    <td>
      <code>
        useRouter()
      </code>
      
       / <code>
        useRoute()
      </code>
      
       (composition) · <code>
        $router
      </code>
      
       / <code>
        $route
      </code>
      
       (template & Options)
    </td>
  </tr>
  
  <tr>
    <td>
      Link
    </td>
    
    <td>
      <code>
        <RouterLink to="…" replace activeClass exactActiveClass custom>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Outlet
    </td>
    
    <td>
      <code>
        <RouterView name="default" />
      </code>
      
       · <code>
        components: { default, sidebar }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Param
    </td>
    
    <td>
      <code>
        { path: '/u/:id' }
      </code>
      
       → <code>
        route.params.id
      </code>
      
       (string) · <code>
        /:chapters+
      </code>
      
       → array
    </td>
  </tr>
  
  <tr>
    <td>
      Route bernama
    </td>
    
    <td>
      <code>
        { name: 'profile', params: { username } }
      </code>
      
       · <code>
        router.push({ name, params })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Query/hash
    </td>
    
    <td>
      <code>
        router.push({ path, query: { q }, hash: '#top' })
      </code>
      
       → <code>
        route.query
      </code>
      
       / <code>
        route.hash
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nested
    </td>
    
    <td>
      <code>
        children: [{ path: '', component }]
      </code>
      
       + <code>
        <RouterView>
      </code>
      
       di induk
    </td>
  </tr>
  
  <tr>
    <td>
      Redirect / alias
    </td>
    
    <td>
      <code>
        { path: '/home', redirect: '/' }
      </code>
      
       · <code>
        { path: '/', alias: '/home' }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      History
    </td>
    
    <td>
      <code>
        createWebHistory()
      </code>
      
       (server fallback) · <code>
        createWebHashHistory()
      </code>
      
       · <code>
        createMemoryHistory()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nginx fallback
    </td>
    
    <td>
      <code>
        try_files $uri $uri/ /index.html;
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Lazy route
    </td>
    
    <td>
      <code>
        component: () => import('./View.vue')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Guard global
    </td>
    
    <td>
      <code>
        router.beforeEach((to, from) => false | redirect | undefined)
      </code>
      
       · <code>
        beforeResolve
      </code>
      
       · <code>
        afterEach(to, from, failure)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Guard per-route
    </td>
    
    <td>
      <code>
        beforeEnter: [fn]
      </code>
      
       (hanya saat masuk, tidak saat params berubah)
    </td>
  </tr>
  
  <tr>
    <td>
      Guard komponen
    </td>
    
    <td>
      <code>
        beforeRouteEnter/Update/Leave
      </code>
      
       (Options) · <code>
        onBeforeRouteUpdate/Leave
      </code>
      
       (composition)
    </td>
  </tr>
  
  <tr>
    <td>
      Gagal navigasi
    </td>
    
    <td>
      <code>
        const f = await router.push(…); isNavigationFailure(f, NavigationFailureType.aborted)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Scroll
    </td>
    
    <td>
      <code>
        scrollBehavior(to, from, savedPosition)
      </code>
      
       → <code>
        { top }
      </code>
      
       / <code>
        { el, top }
      </code>
      
       / <code>
        savedPosition
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      History API
    </td>
    
    <td>
      <code>
        router.push/replace/go/back/forward
      </code>
      
       (await push bila perlu)
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt: halaman
    </td>
    
    <td>
      <code>
        app/pages/*.vue
      </code>
      
       · <code>
        index.vue
      </code>
      
       → <code>
        /
      </code>
      
       · <code>
        [id]
      </code>
      
       · <code>
        [[opt]]
      </code>
      
       · <code>
        [...slug]
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt: outlet
    </td>
    
    <td>
      <code>
        <NuxtPage />
      </code>
      
       di <code>
        app.vue
      </code>
      
       · nested: <code>
        <NuxtPage>
      </code>
      
       di parent
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt: link
    </td>
    
    <td>
      <code>
        <NuxtLink to="…">
      </code>
      
       (prefetch otomatis)
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt: navigasi
    </td>
    
    <td>
      <code>
        await navigateTo('/x', { replace, redirectCode, external, open })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Nuxt: route
    </td>
    
    <td>
      <code>
        const route = useRoute()
      </code>
      
       · <code>
        const router = useRouter()
      </code>
      
       (auto-import; pakai versi Nuxt)
    </td>
  </tr>
  
  <tr>
    <td>
      Page meta
    </td>
    
    <td>
      <code>
        definePageMeta({ layout, middleware, validate, alias, name, key, keepalive, pageTransition, scrollToTop })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Layout
    </td>
    
    <td>
      <code>
        <NuxtLayout>
      </code>
      
       di <code>
        app.vue
      </code>
      
       · <code>
        app/layouts/default.vue
      </code>
      
       · <code>
        setPageLayout('admin')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Middleware
    </td>
    
    <td>
      <code>
        app/middleware/auth.ts
      </code>
      
       + <code>
        defineNuxtRouteMiddleware((to, from) => navigateTo(…)|abortNavigation())
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Global middleware
    </td>
    
    <td>
      <code>
        app/middleware/analytics.global.ts
      </code>
      
       (urut alfabet)
    </td>
  </tr>
  
  <tr>
    <td>
      Inline middleware
    </td>
    
    <td>
      <code>
        definePageMeta({ middleware: [function (to, from) {…}, 'auth'] })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Validasi route
    </td>
    
    <td>
      <code>
        definePageMeta({ validate: (route) => /^\d+$/.test(route.params.id) })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Typed routes
    </td>
    
    <td>
      <code>
        experimental: { typedPages: true }
      </code>
      
       → <code>
        useRoute('route-name')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Server vs route mw
    </td>
    
    <td>
      <code>
        server/middleware/*.ts
      </code>
      
       (Nitro, untuk <code>
        /api/*
      </code>
      
      ) vs <code>
        app/middleware/*.ts
      </code>
      
       (Vue)
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Pakai named route + object location** (`{ name, params, query }`) — encoding otomatis, refactor aman, bebas typo path.
2. **Selalu dynamic import semua route** (`() => import(...)`) — code splitting gratis; jangan campur dengan `defineAsyncComponent` (B.9/A.9).
3. **HTML5 mode wajib fallback server** + catch-all 404 di aplikasi; di Nuxt serahkan ke Nitro.
4. **Guard modern pakai return value**, bukan `next()` — dan **satu keputusan per guard** (return redirect / false / undefined).
5. **Hindari infinite redirect**: selalu cek `to.name`/`to.path` sebelum `navigateTo`/redirect (Pitfall #2).
6. **await/return semua navigateTo** — di middleware wajib `return navigateTo(...)`, di `<script setup>` wajib `await`.
7. **Simpan state view (filter, page, tab) di query, identitas entitas di params** — URL tetap bisa dibagikan dan back/forward masuk akal.
8. **Fetch data di beforeResolve (Vue Router) / per halaman Nuxt**, bukan `beforeEach` — agar data hanya dimuat saat navigasi benar-benar dikonfirmasi (lihat [data-fetching-patterns](/concepts/learning/data-fetching-patterns)).
9. **Watch property route yang spesifik** (`route.params.id`), jangan objek `route` utuh.
10. **Di Nuxt middleware: hanya to/from** — `useRoute()` dan composable yang memanggilnya dilarang; teruskan `to` sebagai argumen.
11. **Middleware global untuk lintas-rute** (analytics, auth kasar), **named untuk kelompok halaman**, **inline untuk kebutuhan sekali pakai** — dan beri prefix penomoran bila urutan global kritis.
12. **validate untuk cek format param** (404 murah), inline middleware untuk cek yang butuh store/asinkron.
13. **Single root element** untuk halaman dan layout Nuxt — komentar HTML ikut dihitung; pelanggaran membuat transisi/nav client gagal.
14. **Layout hanya bila polanya benar-benar berulang**; satu layout → cukup `app.vue` (aturan resmi docs).
15. **definePageMeta tidak boleh menyentuh ref/side-effect** (di-hoist) — hanya imported binding & pure function.
16. **Pisahkan route middleware (Vue) dan server middleware (Nitro)** — route middleware tidak melindungi `/api/*`.
17. **Tangani navigation failure** setelah `await router.push()` bila UI bergantung pada berhasil-tidaknya navigasi (tutup menu hanya saat sukses).
18. **SSR-safe**: keputusan auth/redirect di middleware (jalan server + client), akses `document`/`localStorage` hanya client — cross-link [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) dan [lifecycle-hooks](/concepts/learning/lifecycle-hooks).

## Sumber

Di-fetch sebelum menulis halaman ini:

**Vue Router (router.vuejs.org):**

- [https://router.vuejs.org/guide/](https://router.vuejs.org/guide/) — `createRouter`, registrasi plugin + 4 tanggung jawabnya, `RouterLink`/`RouterView`, `useRouter`/`useRoute`, konvensi penamaan
- [https://router.vuejs.org/guide/essentials/dynamic-matching](https://router.vuejs.org/guide/essentials/dynamic-matching) — param `:id`, tabel multi-param, instance di-reuse (watch/`beforeRouteUpdate`), catch-all `/:pathMatch(.*)*` + push array
- [https://router.vuejs.org/guide/essentials/route-matching-syntax](https://router.vuejs.org/guide/essentials/route-matching-syntax) — custom regex (escape `\`), repeatable `+`/`*` → array, optional `?`, `strict`/`sensitive`, regex lambat `.*`
- [https://router.vuejs.org/guide/essentials/named-routes](https://router.vuejs.org/guide/essentials/named-routes) — `name` unik, keuntungan (encoding otomatis, tanpa hardcode), `push({ name, params })`
- [https://router.vuejs.org/guide/essentials/nested-routes](https://router.vuejs.org/guide/essentials/nested-routes) — `children`, path kosong default, path absolut, omitting parent (4.1+), nested named routes
- [https://router.vuejs.org/guide/essentials/navigation](https://router.vuejs.org/guide/essentials/navigation) — `push`/`replace`/`go`, **params diabaikan saat path ada**, encoding manual, tipe param (string/number/array), Promise
- [https://router.vuejs.org/guide/essentials/named-views](https://router.vuejs.org/guide/essentials/named-views) — `components` (berpangkat s), default, nested named views
- [https://router.vuejs.org/guide/essentials/redirect-and-alias](https://router.vuejs.org/guide/essentials/redirect-and-alias) — redirect statis/named/fungsi/relatif, guard tidak jalan di record redirect, alias array + param, canonical SEO
- [https://router.vuejs.org/guide/essentials/active-links](https://router.vuejs.org/guide/essentials/active-links) — aturan active (record + params, query diabaikan), exact vs active, prop `activeClass`/`exactActiveClass`, opsi global
- [https://router.vuejs.org/guide/essentials/history-mode.html](https://router.vuejs.org/guide/essentials/history-mode.html) — HTML5/hash/memory, daftar konfigurasi server (Apache, nginx, Node, Express, IIS, Caddy, Firebase, Netlify, Vercel, Azure), caveat 404 + catch-all
- [https://router.vuejs.org/guide/advanced/navigation-guards.html](https://router.vuejs.org/guide/advanced/navigation-guards.html) — **(URL dikoreksi; yang diminta guide/essentials/navigation-guards.html = 404)** — `beforeEach`/`beforeResolve`/`afterEach`, return values, `next()` legacy + aturan panggil sekali, `beforeEnter` (array, tidak jalan saat params berubah), guard komponen + `next(vm=>)`, `inject()` di guard, **flow 12 langkah**
- [https://router.vuejs.org/guide/advanced/lazy-loading.html](https://router.vuejs.org/guide/advanced/lazy-loading.html) — **(URL dikoreksi; guide/advanced/lazy-loading-routes.html = 404)** — `() => import()`, cache pertama kali, hubungan dengan async component, `displayName` functional, grouping chunk Vite/webpack
- [https://router.vuejs.org/guide/advanced/scroll-behavior](https://router.vuejs.org/guide/advanced/scroll-behavior) — `savedPosition` (popstate), `el`+offset, Promise delay, `history.scrollRestoration`
- [https://router.vuejs.org/guide/advanced/navigation-failures](https://router.vuejs.org/guide/advanced/navigation-failures) — Promise push, `isNavigationFailure`, tipe aborted/cancelled/duplicated, `failure.to/from`, `redirectedFrom`
- [https://router.vuejs.org/guide/advanced/composition-api](https://router.vuejs.org/guide/advanced/composition-api) — `useRoute`/`useRouter` di setup, hindari watch route utuh, `onBeforeRouteLeave`/`onBeforeRouteUpdate`, `useLink`
- [https://router.vuejs.org/api/](https://router.vuejs.org/api/) — variabel `RouterView`/`RouterLink`, fungsi `useRoute`/`useRouter`/`useLink`/`onBeforeRouteLeave`/`onBeforeRouteUpdate`/`createWeb*History`, tipe `RouteLocationNormalized*`, `NavigationGuard`, `RouteParams`, `RouteMeta`

**Nuxt 4 (nuxt.com/docs/4.x):**

- [https://nuxt.com/docs/4.x/getting-started/routing](https://nuxt.com/docs/4.x/getting-started/routing) — **(URL yang diminta guide/routing = 404; jalur benar getting-started/routing)** — file-system routing, code splitting default, `<NuxtLink>` prefetch, `useRoute`, 3 jenis middleware, route validation
- [https://nuxt.com/docs/4.x/directory-structure/app/pages](https://nuxt.com/docs/4.x/directory-structure/app/pages) — **(diminta guide/directory-structure/pages = 404)** — `NuxtPage`, single root element, dynamic/`[[opt]]`/catch-all, nested + `pageKey`, named views `name@view.vue` (4.5), route groups, seluruh metadata `definePageMeta`, navigasi & `navigateTo`
- [https://nuxt.com/docs/4.x/directory-structure/app/middleware](https://nuxt.com/docs/4.x/directory-structure/app/middleware) — **(diminta guide/directory-structure/middleware = 404)** — 3 jenis middleware, `defineNuxtRouteMiddleware`, return values + `redirectCode`, urutan (global alfabet → array halaman), kapan jalan (server+client), larangan `useRoute`, `addRouteMiddleware`, `pages:extend`
- [https://nuxt.com/docs/4.x/directory-structure/app/layouts](https://nuxt.com/docs/4.x/directory-structure/app/layouts) — **(diminta guide/directory-structure/layouts = 404)** — `<NuxtLayout>`, default/named layout, normalisasi nama, single root + bukan `<slot/>`, `setPageLayout`, `appLayout` route rules, props layout (4.4)
- [https://nuxt.com/docs/4.x/api/utils/navigate-to](https://nuxt.com/docs/4.x/api/utils/navigate-to) — signature + opsi `replace`/`redirectCode`/`external`/`open`, wajib `await`/`return`, tidak bisa di Nitro (pakai `sendRedirect`)
- [https://nuxt.com/docs/4.x/api/utils/define-page-meta](https://nuxt.com/docs/4.x/api/utils/define-page-meta) — interface `PageMeta` lengkap (`validate` dengan `Partial<NuxtError>`, `redirect`, `path`, `props`, `alias`, `key`, `keepalive`, `layout` object, `scrollToTop`, meta custom)
- [https://nuxt.com/docs/4.x/api/composables/use-route](https://nuxt.com/docs/4.x/api/composables/use-route) — wrapper Nuxt vs vue-router (update setelah konten berubah), field route, 3 pitfall: import salah, di middleware, `fullPath`+hash hydration
- [https://nuxt.com/docs/4.x/api/composables/use-router](https://nuxt.com/docs/4.x/api/composables/use-router) — metode router lengkap, rekomendasi `navigateTo` untuk push/replace, guard via middleware, universal router tanpa `pages/`
- [https://nuxt.com/docs/4.x/guide/concepts/auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) — auto-import `ref`/`useFetch`/router utils, alias `#imports`, `imports.autoImport`/`scan`, konteks composable (`Nuxt instance is unavailable`)
- [https://nuxt.com/docs/4.x/guide/recipes/custom-routing](https://nuxt.com/docs/4.x/guide/recipes/custom-routing) — `router.options.ts` (`routes`, `history`, `scrollBehavior`), hook `pages:extend`, kit `extendPages`, opsi `router.options` di `nuxt.config` (`linkActiveClass`, `hashMode`, `scrollBehaviorType`)
- [https://nuxt.com/docs/4.x/guide/going-further/experimental-features](https://nuxt.com/docs/4.x/guide/going-further/experimental-features) — **experimental.typedPages** (typed `navigateTo`/`<NuxtLink>`/`router.push`, `useRoute('route-name')`), plus `routeTypedFetch`/`strictRouteTypes` (server route, bukan halaman)
- [https://nuxt.com/docs/4.x/guide/concepts/rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering) — hybrid rendering & `routeRules` prerender (dijelaskan singkat; detail topik #58–62)

**Catatan URL (koreksi setelah fetch):**

- `https://router.vuejs.org/guide/essentials/navigation-guards.html` → **404**; jalur benar **https://router.vuejs.org/guide/advanced/navigation-guards.html** (navigation guards ada di bagian *Advanced*).
- `https://router.vuejs.org/guide/advanced/lazy-loading-routes.html` → **404**; jalur benar **https://router.vuejs.org/guide/advanced/lazy-loading.html**.
- `https://nuxt.com/docs/4.x/guide/routing`, `.../guide/directory-structure/{pages,middleware,layouts}` → **404**; jalur Nuxt 4 tanpa segmen `guide/` pada directory-structure: **directory-structure/app/{pages,middleware,layouts}**, dan routing di **getting-started/routing**.
- Halaman esensial Vue Router tambahan (dynamic-matching, route-matching-syntax, named-routes, nested-routes, navigation, named-views, redirect-and-alias, active-links, scroll-behavior, navigation-failures, composition-api) diambil dari **sumber markdown docs resmi** repositori `vuejs/router` (`packages/docs/guide/...`) — konten identik dengan yang disajikan router.vuejs.org (path-nya terverifikasi dari sidebar halaman yang di-fetch).
- `useRoute` Nuxt punya halaman sendiri (`api/composables/use-route`) — versi vue-router ada di halaman API `router.vuejs.org/api/` (fungsi `useRoute`/`useRouter`).
- Tidak diverifikasi langsung dari URL terdaftar: detail operasional `routeRules` per opsi (mis. bentuk `prerender`/`swr`/`isr`) — hanya dicek keberadaannya di docs rendering/nuxt-config; **detailnya di topik #58–62 → nuxt-ssr-plugins**. Flag `typedRoutes` lama **tidak ditemukan** di docs 4.x — padanan saat ini `experimental.typedPages`.

## Related

- [composition-api](/concepts/learning/composition-api) — `useRouter`/`useRoute`/`onBeforeRouteLeave` hidup di `setup()`
- [options-api-vs-composition](/concepts/learning/options-api-vs-composition) — guard `beforeRoute*` hanya Options API; padanan composition
- [async-components](/concepts/learning/async-components) — pembedaan lazy route vs async component (Pitfall #10)
- [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) — topik #58–#62: SSR, plugins, data fetching, route rules, deploy
- [pinia-state-management](/concepts/learning/pinia-state-management) — store global (auth) yang dicek oleh route middleware
- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — fetch di guard vs fetch per halaman (topik #58–62 untuk Nuxt)
- [error-handling](/concepts/learning/error-handling) — `validate` false → 404, `abortNavigation(error)`, error page Nuxt
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `watch` pada property route; `useState` untuk state lintas-rute (auth)
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — instance route di-reuse, mount tidak berulang saat params berubah
- [global-properties](/concepts/learning/global-properties) — `$route`/`$router` ditambahkan oleh plugin router
- [single-file-components](/concepts/learning/single-file-components) — `definePageMeta` sebagai compiler macro di `<script setup>`
- [component-registration](/concepts/learning/component-registration) — `RouterView`/`RouterLink` terdaftar global via `app.use(router)`
- [forms-validation](/concepts/learning/forms-validation) — pola `redirect` query roundtrip dipakai kembali setelah submit login
- [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md) — `app.vue` dengan `<NuxtPage>`/`<NuxtLayout>`, catch-all `app/pages/[...slug].vue`, rencana middleware auth
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #56–#57 (seksi 13d. Routing, Tahap 3) dari 82 topik
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — dasar Vue yang mendahului pemakaian router
