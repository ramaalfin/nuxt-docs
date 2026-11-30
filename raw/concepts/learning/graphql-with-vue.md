# GraphQL with Vue — Apollo Client & vue-apollo v4

> 

## GraphQL with Vue — Apollo Client & vue-apollo v4

> **Urutan baca**: #47 apollo dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13g. API Calls (Tahap 2).
> Sebelumnya: #46 axios → [axios-interceptors](/concepts/learning/axios-interceptors) · Berikutnya: #48 tanstack-query → [vue-query](/concepts/learning/vue-query) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa GraphQL muncul di kelas Vue, bukan hanya REST?**
Karena REST punya batas: minta daftar produk lengkap = ikut membawa foto,
deskripsi, dan rating yang belum dibutuhkan; mau kurangi? tulis endpoint baru.
GraphQL membaliknya: frontend yang menentukan persis field apa yang diambil.
Di AskVue hal ini nyata dipakai (katalog topik via Rick and Morty API).
Halaman ini menjelaskan cara memakai Apollo di Vue — plus kapan REST tetap
lebih masuk akal (trade-off, bukan agama).

Halaman ini adalah referensi lengkap memakai **GraphQL di Vue/Nuxt** lewat **Apollo Client** + **@vue/apollo-composable** (vue-apollo v4). Tiga lapis yang dibedah: (1) konsep GraphQL itu sendiri, (2) inti Apollo Client (`ApolloClient`, `InMemoryCache`), (3) API komposable Vue-nya (`useQuery`, `useMutation`, `useSubscription`) plus catatan SSR/Nuxt. Contoh jalan memakai endpoint publik `https://rickandmortyapi.com/graphql` (diverifikasi via `curl` saat halaman ini ditulis).

---

## A. GraphQL Fundamentals

GraphQL adalah **query language untuk API** + runtime yang mengeksekusinya. Klien mengirim **satu string operasi** ke satu endpoint (`POST /graphql`), server menjawab dengan bentuk JSON yang **persis mengikuti bentuk query** — tidak lebih, tidak kurang.

### A.1 Tiga Jenis Operasi

<table>
<thead>
  <tr>
    <th>
      Operasi
    </th>
    
    <th>
      Kata kunci
    </th>
    
    <th>
      Sifat
    </th>
    
    <th>
      Efek samping
    </th>
    
    <th>
      Contoh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Query
      </strong>
    </td>
    
    <td>
      <code>
        query
      </code>
    </td>
    
    <td>
      Read-only, boleh diulang
    </td>
    
    <td>
      Tidak ada (harusnya)
    </td>
    
    <td>
      ambil daftar karakter
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Mutation
      </strong>
    </td>
    
    <td>
      <code>
        mutation
      </code>
    </td>
    
    <td>
      Write (create/update/delete)
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — boleh mengubah data
    </td>
    
    <td>
      tambah komentar
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Subscription
      </strong>
    </td>
    
    <td>
      <code>
        subscription
      </code>
    </td>
    
    <td>
      Long-lived, server push
    </td>
    
    <td>
      Tidak (listener)
    </td>
    
    <td>
      notifikasi pesan baru
    </td>
  </tr>
</tbody>
</table>

Dokumen operasi wajib diberi **nama** agar mudah dicari di Apollo Devtools:

```graphql
query GetCharacters($page: Int!) {
  characters(page: $page) {
    info { count pages next }
    results { id name status }
  }
}
```

Di JS, string GraphQL dibungkus `gql` (dari `graphql-tag`) menjadi `DocumentNode`:

```js
import gql from 'graphql-tag'
// atau: import { gql } from '@apollo/client/core'

export const GET_CHARACTERS = gql`
  query GetCharacters($page: Int!) {
    characters(page: $page) {
      info { count pages next }
      results { id name status }
    }
  }
`
```

### A.2 Variables — Pisahkan Data dari Query

Nilai **tidak** ditulis literal di query (itu berbahaya untuk injection & membuat cache sulit dicocokkan). Selalu pakai variabel:

```graphql
query GetCharacter($id: ID!) {
  character(id: $id) { id name status image }
}
```

```json
{ "query": "...", "variables": { "id": "1" } }
```

Variabel dideklarasikan di tanda kurung pertama (`$id: ID!`) dan dipakai dengan prefix `$`. Tanda `!` berarti **non-null** — server menolak jika nilainya `null`.

### A.3 Fragments — Reuse Seleksi Field

```graphql
fragment CharacterFields on Character {
  id
  name
  status
  species
}

query GetCharacters($page: Int!) {
  characters(page: $page) {
    results { ...CharacterFields }
  }
}
```

Fragment dideklarasikan pada **tipe** (`on Character`) sehingga satu paket field bisa dipakai di banyak query tanpa duplikasi — konsistensi field antar query juga memudahkan cache Apollo mencocokkan objek.

### A.4 Errors vs HTTP Status — Mental Model yang Sering Salah

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      REST klasik
    </th>
    
    <th>
      GraphQL
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Status HTTP saat query valid
    </td>
    
    <td>
      200 / 404 / 500
    </td>
    
    <td>
      <strong>
        200
      </strong>
      
       hampir selalu
    </td>
  </tr>
  
  <tr>
    <td>
      Error logis (field salah, auth)
    </td>
    
    <td>
      400/401/403
    </td>
    
    <td>
      200 + array <code>
        errors
      </code>
      
       di body
    </td>
  </tr>
  
  <tr>
    <td>
      Error jaringan / server mati
    </td>
    
    <td>
      non-2xx
    </td>
    
    <td>
      non-2xx (ini tetap HTTP error)
    </td>
  </tr>
  
  <tr>
    <td>
      Bentuk respons
    </td>
    
    <td>
      bebas
    </td>
    
    <td>
      selalu <code>
        { data, errors?, extensions? }
      </code>
    </td>
  </tr>
</tbody>
</table>

Karena itu **jangan pernah** hanya mengecek `response.ok`. Cek juga `body.errors`:

```json
{
  "data": { "character": null },
  "errors": [
    { "message": "Character with id '999' not found",
      "path": ["character"],
      "locations": [{ "line": 2, "column": 3 }] }
  ]
}
```

Apollo Client mengabstraksinya lewat `errorPolicy` (bagian B.5). Dari sisi Vue, penanganan error tetap mengalir ke ref `error` komposable — lihat pola error di [error-handling](/concepts/learning/error-handling).

### A.5 Over-fetching & Under-fetching — Kenapa GraphQL Ada

Bukti nyata dari API Rick and Morty (diverifikasi dengan `curl`):

**REST** `GET /api/character?page=1` mengembalikan **20 karakter dengan semua field** — termasuk `origin.url`, `location.url`, dan array `episode` berisi puluhan URL:

```json
{"id":1,"name":"Rick Sanchez","status":"Alive","species":"Human",
 "gender":"Male","origin":{"name":"Earth (C-137)","url":"..."},
 "location":{"name":"Citadel of Ricks","url":"..."},
 "image":"https://rickandmortyapi.com/api/character/avatar/1.jpeg",
 "episode":["https://rickandmortyapi.com/api/episode/1", "... x puluh lagi"],
 "created":"2017-11-04T18:48:46.250Z"}
```

**GraphQL** dengan query yang sama hanya mengambil 3 field:

```bash
curl -s -X POST https://rickandmortyapi.com/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ characters(page:1){info{count pages} results{name status}} }"}'
```

```json
{"data":{"characters":{"info":{"count":826,"pages":42},
 "results":[{"name":"Rick Sanchez","status":"Alive"}, ... 20 entri]}}}
```

<table>
<thead>
  <tr>
    <th>
      Masalah
    </th>
    
    <th>
      Definisi
    </th>
    
    <th>
      Contoh di Rick and Morty
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Over-fetching
      </strong>
    </td>
    
    <td>
      Klien menerima field yang tidak dipakai
    </td>
    
    <td>
      REST mengirim <code>
        episode[]
      </code>
      
       + <code>
        image
      </code>
      
       padahal hanya butuh <code>
        name
      </code>
      
      /<code>
        status
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Under-fetching
      </strong>
    </td>
    
    <td>
      Satu request tidak cukup → butuh request berantai
    </td>
    
    <td>
      Butuh detail episode → request kedua ke <code>
        /api/episode/{id}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Multiple endpoints
      </strong>
    </td>
    
    <td>
      Tiap resource punya URL sendiri → koordinasi di klien
    </td>
    
    <td>
      <code>
        /character
      </code>
      
      , <code>
        /episode
      </code>
      
      , <code>
        /location
      </code>
      
       = 3 request
    </td>
  </tr>
</tbody>
</table>

Satu query GraphQL bisa menarik hubungan bersarang dalam **satu** round-trip:

```graphql
query GetCharacterWithEpisodes($id: ID!) {
  character(id: $id) {
    name
    origin { name }
    episode { name }        # nested — tanpa request tambahan
  }
}
```

**Trade-off jujur**: GraphQL memindahkan kompleksitas ke **server** (resolver, N+1 query, pembatasan depth) dan menambah kebutuhan **caching terstruktur** di klien — di sinilah Apollo Client masuk.

---

## B. Apollo Client Core

### B.1 Instalasi & `ApolloClient`

```bash
npm install --save graphql graphql-tag @apollo/client
```

```js
import { ApolloClient, createHttpLink, InMemoryCache } from '@apollo/client/core'

const httpLink = createHttpLink({
  uri: 'https://rickandmortyapi.com/graphql',   // wajib absolute URL
})

const cache = new InMemoryCache()

export const apolloClient = new ApolloClient({
  link: httpLink,
  cache,
})
```

Bentuk lengkap opsi `ApolloClient`:

```js
new ApolloClient({
  link,                 // rantai Apollo Link (auth, retry, error, ws, dll.)
  cache,                // InMemoryCache (default) atau cache custom
  ssrMode: true,        // server: matikan polling/watch aktif
  ssrForceFetchDelay: 100, // client: tunda force-fetch setelah hydrate
  defaultOptions: {
    watchQuery: { fetchPolicy: 'cache-first', notifyOnNetworkStatusChange: false },
    query:      { fetchPolicy: 'cache-first' },
    mutate:     { fetchPolicy: 'network-only' },
  },
})
```

`ApolloClient` adalah **lapisan orkestrasi**: menerima operasi, mengecek cache, mengirim jaringan lewat `link`, menulis hasil ke cache, lalu memberitahu observer yang menonton field terkait.

### B.2 `InMemoryCache` & Normalisasi

Cache Apollo adalah **flat lookup table** berisi objek-objek yang saling merujuk (bukan pohon JSON). Alur normalisasi ([dokumen caching resmi](https://www.apollographql.com/docs/react/caching/overview)):

1. **Identifikasi objek** — setiap objek dalam respons dibedakan.
2. **Buat cache ID** — default: ``${__typename}:${id}`` (fallback `_id`). Contoh: `Character:1`, `Episode:5`.
3. **Ganti field objek dengan referensi** — `origin` menjadi `{ "__ref": "Location:1" }`.
4. **Simpan & merge** — objek dengan cache ID sama di-*merge*: field yang datang menimpa, field lain yang sudah ada dipertahankan.

Konsekuensi praktisnya **sangat penting**:

```graphql
# Query A dan B mengambil field berbeda pada objek yang sama
query A { character(id: 1) { name } }
query B { character(id: 1) { status } }
```

Begitu B selesai, **A ikut update** karena keduanya menunjuk `Character:1` yang sama. Inilah "automatic updates" yang dijanjikan vue-apollo di halaman utamanya.

**Aturan emas**: objek **tanpa** `id`/`_id` (atau tanpa `__typename`) tidak bisa dinormalisasi — ia disimpan inline di induknya, sehingga **tidak pernah di-update lintas query**.

### B.3 `id` + `__typename` — Dua Field Kunci

```graphql
query GetCharacters {
  characters { results { id name } }     # Apollo menyuntik __typename secara otomatis
}
```

Apollo **menambahkan __typename sendiri** ke setiap query (Anda tidak perlu menulisnya). Tapi `id` harus Anda minta secara eksplisit:

```graphql
results { id name status }    # BENAR → bisa dinormalisasi
results { name status }       # SALAH → duplikat & stale antar query
```

Untuk tipe tanpa `id`, daftarkan `keyFields` (bagian B.4).

### B.4 `typePolicies` — Konfigurasi Per-Tipe

```js
const cache = new InMemoryCache({
  typePolicies: {
    Character: {
      keyFields: ['id'],                    // default bila ada 'id'
      fields: {
        // merge field parsial saat query berbeda mengambil field berbeda
        name: {
          read(existing) {
            return existing ?? 'Unknown'
          },
        },
      },
    },
    Location: {
      keyFields: ['name', 'dimension'],     // composite key (tanpa id)
    },
    Query: {
      fields: {
        characters: {
          // merge argumen: dua query page berbeda bisa hidup berdampingan
          keyArgs: ['filter'],
          merge(existing = { results: [] }, incoming) {
            return { ...incoming, results: incoming.results }
          },
        },
      },
    },
  },
})
```

- `keyFields` → mengganti `id` sebagai identitas cache (boleh string atau array untuk komposit; `false` = jangan dinormalisasi).
- `fields` → `read`/`merge` untuk field yang butuh logika khusus (paginasi, default, penanganan field parsial).
- `keyArgs` → mengontrol bagaimana argumen query memisahkan entri cache (penting untuk paginasi).

### B.5 `watchQuery` vs `query` vs `mutate`

<table>
<thead>
  <tr>
    <th>
      Method
    </th>
    
    <th>
      Kapan dipakai
    </th>
    
    <th>
      Return
    </th>
    
    <th>
      Menulis ke cache
    </th>
    
    <th>
      Observer?
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        client.query({ query, variables })
      </code>
    </td>
    
    <td>
      Sekali jalan (imperatif, <code>
        await
      </code>
      
      )
    </td>
    
    <td>
      <code>
        Promise<FetchResult>
      </code>
    </td>
    
    <td>
      Ya (kecuali <code>
        no-cache
      </code>
      
      )
    </td>
    
    <td>
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        client.watchQuery({ query, variables })
      </code>
    </td>
    
    <td>
      <strong>
        Dipantau terus
      </strong>
      
       — dasar <code>
        useQuery
      </code>
    </td>
    
    <td>
      <code>
        ObservableQuery
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Ya, tiap perubahan field
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        client.mutate({ mutation, variables })
      </code>
    </td>
    
    <td>
      Tulis data
    </td>
    
    <td>
      <code>
        Promise<FetchResult>
      </code>
    </td>
    
    <td>
      Ya (hasil mutation)
    </td>
    
    <td>
      Tidak langsung
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        client.readQuery
      </code>
      
       / <code>
        writeQuery
      </code>
    </td>
    
    <td>
      Baca/tulis cache langsung
    </td>
    
    <td>
      data / void
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

`useQuery` di belakang layar memanggil `watchQuery` lalu subscribe — karena itu hasilnya **ref**, bukan promise.

```js
const client = useApolloClient().client

// sekali jalan — cocok untuk onMounted / prefetch
const { data } = await client.query({ query: GET_CHARACTERS, variables: { page: 1 } })

// imperative mutation
await client.mutate({ mutation: ADD_TODO, variables: { text: 'Halo' } })
```

### B.6 `fetchPolicy` — Lima Perilaku Bawaan

<table>
<thead>
  <tr>
    <th>
      Nilai
    </th>
    
    <th>
      Cek cache?
    </th>
    
    <th>
      Ke jaringan?
    </th>
    
    <th>
      Simpan ke cache?
    </th>
    
    <th>
      Kapan pakai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        cache-first
      </code>
      
       (<strong>
        default
      </strong>
      
      )
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Hanya bila cache belum lengkap
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Default aman, minim request
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        cache-and-network
      </code>
    </td>
    
    <td>
      Ya (langsung tampil)
    </td>
    
    <td>
      Selalu (background)
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Data harus tetap segar tanpa flicker kosong
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        network-only
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Selalu
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Wajib segar (setelah login, mis.)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        cache-only
      </code>
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      —
    </td>
    
    <td>
      Offline / data pasti sudah ada
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        no-cache
      </code>
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Selalu
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
    </td>
    
    <td>
      Data sensitif / sekali pakai
    </td>
  </tr>
</tbody>
</table>

(`standby` = seperti `cache-first` tapi tidak auto-update saat field berubah; masih bisa `refetch` manual.)

### B.7 `errorPolicy` — Tiga Perilaku Error GraphQL

<table>
<thead>
  <tr>
    <th>
      Nilai
    </th>
    
    <th>
      Data parsial
    </th>
    
    <th>
      <code>
        error
      </code>
      
       terisi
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
        none
      </code>
      
       (<strong>
        default
      </strong>
      
      )
    </td>
    
    <td>
      Dibuang
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Error GraphQL diperlakukan seperti error runtime
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        all
      </code>
    </td>
    
    <td>
      Dipertahankan
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Render parsial (mis. 1 dari 3 field gagal)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ignore
      </code>
    </td>
    
    <td>
      Dipertahankan
    </td>
    
    <td>
      Tidak
    </td>
    
    <td>
      Error dibuang; cek <code>
        data
      </code>
      
       untuk <code>
        undefined
      </code>
    </td>
  </tr>
</tbody>
</table>

---

## C. vue-apollo v4 — API Komposable

Paket: **@vue/apollo-composable** (Vue 3; dukungan Vue 2 lewat vue-demi).

```bash
npm install --save @vue/apollo-composable
```

### C.1 Wiring: Menyambungkan Client ke Vue

Mekanismenya adalah [provide-inject](/concepts/learning/provide-inject) dengan injection key `DefaultApolloClient`:

```js
// main.js
import { DefaultApolloClient } from '@vue/apollo-composable'
import { createApp, h, provide } from 'vue'
import { apolloClient } from './apollo'
import App from './App.vue'

const app = createApp({
  setup() {
    provide(DefaultApolloClient, apolloClient)
  },
  render: () => h(App),
})
app.mount('#app')
```

Multi-client memakai `ApolloClients` + opsi `clientId` per query:

```js
import { ApolloClients } from '@vue/apollo-composable'

provide(ApolloClients, { default: apolloClient, clientA: apolloClientA })
// lalu: useQuery(DOC, null, { clientId: 'clientA' })
```

**Di luar setup()** (utility biasa, composable non-komponen) provide/inject tidak tersedia → pakai `provideApolloClient`:

```js
import { provideApolloClient, useQuery } from '@vue/apollo-composable'
import { computed } from 'vue'
import { apolloClient } from './apollo'
import { HELLO } from './queries'

const query = provideApolloClient(apolloClient)(() =>
  useQuery(HELLO)
)
const hello = computed(() => query.result.value?.hello ?? '')
```

Multi-client: `provideApolloClients({ default, clientA, clientB })`.

### C.2 `useQuery` — Signature

```ts
useQuery(document, variables?, options?)
// document : DocumentNode | Ref<DocumentNode> | (() => DocumentNode)   — reaktif
// variables: object | Ref | reactive | (() => object)                   — default null
// options  : UseQueryOptions | Ref | (() => options)                    — default null
```

**Return (diverifikasi dari sumber v4 useQuery.ts):**

<table>
<thead>
  <tr>
    <th>
      Properti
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
        result
      </code>
    </td>
    
    <td>
      <code>
        Ref<TData | undefined>
      </code>
    </td>
    
    <td>
      Data hasil query — <strong>
        <code>
          undefined
        </code>
        
         sampai selesai
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        loading
      </code>
    </td>
    
    <td>
      <code>
        Ref<boolean>
      </code>
    </td>
    
    <td>
      Query sedang berjalan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        networkStatus
      </code>
    </td>
    
    <td>
      <code>
        Ref<NetworkStatus>
      </code>
    </td>
    
    <td>
      Status halus (<code>
        loading
      </code>
      
      , <code>
        refetch
      </code>
      
      , <code>
        poll
      </code>
      
      , <code>
        fetchMore
      </code>
      
      …)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        error
      </code>
    </td>
    
    <td>
      <code>
        Ref<ApolloError | null>
      </code>
    </td>
    
    <td>
      Error query
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        variables
      </code>
    </td>
    
    <td>
      <code>
        Ref<object>
      </code>
    </td>
    
    <td>
      Variabel aktif — bisa ditulis untuk ganti variabel
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        refetch(variables?)
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Jalankan ulang, opsional dengan variabel baru
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        fetchMore(options)
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Ambil halaman berikutnya (paginasi) lalu merge
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        subscribeToMore(options)
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Sematkan subscription ke query ini
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        updateQuery(fn)
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Update cache result query tanpa request
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        start()
      </code>
      
       / <code>
        stop()
      </code>
      
       / <code>
        restart()
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Kontrol siklus hidup query
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        query
      </code>
    </td>
    
    <td>
      <code>
        Ref<ObservableQuery>
      </code>
    </td>
    
    <td>
      Akses ObservableQuery (punya <code>
        startPolling
      </code>
      
      /<code>
        stopPolling
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        document
      </code>
      
       / <code>
        options
      </code>
    </td>
    
    <td>
      Ref
    </td>
    
    <td>
      Ref atas dokumen & opsi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onResult(fn)
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Event hook saat result baru (return <code>
        { off }
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        onError(fn)
      </code>
    </td>
    
    <td>
      fn
    </td>
    
    <td>
      Event hook saat error
    </td>
  </tr>
</tbody>
</table>

Catatan penting: **startPolling(ms) / stopPolling() TIDAK diekspor langsung** oleh `useQuery` (itu API yang di-return hook React). Di Vue, keduanya tersedia di `query.value` (ObservableQuery), dan cara paling umum adalah membuat opsi `pollInterval` jadi ref.

### C.3 Contoh Dasar `useQuery`

```vue
<script setup>
import { computed } from 'vue'
import { useQuery } from '@vue/apollo-composable'
import gql from 'graphql-tag'

const GET_USERS = gql`
  query GetUsers {
    users { id firstname lastname email }
  }
`

const { result, loading, error } = useQuery(GET_USERS)
const users = computed(() => result.value?.users ?? [])
</script>

<template>
  <div v-if="loading">Loading...</div>
  <div v-else-if="error">Error: {{ error.message }}</div>
  <ul v-else>
    <li v-for="user of users" :key="user.id">
      {{ user.firstname }} {{ user.lastname }}
    </li>
  </ul>
</template>
```

`result` adalah **Ref**, jadi di template `result.users` (auto-unwrap top-level) sedangkan di script `result.value.users` — aturannya sama dengan [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals). Karena `result` bisa `undefined`, selalu pakai optional chaining + default (`?? []`).

### C.4 Variables yang Reaktif — Empat Cara

```js
// 1) Variabel statis (objek biasa) — TIDAK reaktif
useQuery(DOC, { id: 'abc' })

// 2) Tulis ulang seluruh object lewat returned `variables` ref
const { result, variables } = useQuery(DOC, { id: 'abc' })
function selectUser(id) { variables.value = { id } }   // → re-fetch

// 3) Pass Ref
const id = ref('abc')
useQuery(DOC, { id })                 // objek berisi ref: dibaca ulang saat ref berubah

// 4) Pass reactive object / props (default paling umum di component)
const vars = reactive({ id: 'abc' })
useQuery(DOC, vars)
vars.id = 'xyz'                       // → re-fetch

// 4b) Pass function (auto-reactive, paling eksplisit)
useQuery(DOC, () => ({ id: props.id }))
```

Cara 4b juga yang disarankan untuk gabung beberapa ref:

```js
const search = ref(''), page = ref(1)
useQuery(SEARCH, () => ({ search: search.value, page: page.value }))
```

### C.5 Opsi `useQuery`

<table>
<thead>
  <tr>
    <th>
      Opsi
    </th>
    
    <th>
      Tipe / default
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
        enabled
      </code>
    </td>
    
    <td>
      <code>
        Ref<boolean>
      </code>
      
       / <code>
        true
      </code>
    </td>
    
    <td>
      Matikan query (dependent query)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        fetchPolicy
      </code>
    </td>
    
    <td>
      <code>
        cache-first
      </code>
    </td>
    
    <td>
      Perilaku cache (B.6)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        errorPolicy
      </code>
    </td>
    
    <td>
      <code>
        none
      </code>
    </td>
    
    <td>
      Perilaku error (B.7)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        pollInterval
      </code>
    </td>
    
    <td>
      <code>
        number
      </code>
      
       / tidak ada
    </td>
    
    <td>
      Refetch berkala (ms); <code>
        0
      </code>
      
       = tidak polling
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        prefetch
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      Prefetch saat SSR
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        notifyOnNetworkStatusChange
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      Update <code>
        networkStatus
      </code>
      
       saat refetch/poll
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        keepPreviousResult
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      Pertahankan result lama saat variabel berganti (anti-kedip)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        returnPartialData
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      Izinkan data parsial dari cache
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        debounce
      </code>
      
       / <code>
        throttle
      </code>
    </td>
    
    <td>
      ms
    </td>
    
    <td>
      Redam / batasi frekuensi request
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        clientId
      </code>
    </td>
    
    <td>
      <code>
        default
      </code>
    </td>
    
    <td>
      Pilih client bila multi-client
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        context
      </code>
    </td>
    
    <td>
      object
    </td>
    
    <td>
      Context untuk link chain (auth header dsb.)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        metadata
      </code>
    </td>
    
    <td>
      any
    </td>
    
    <td>
      Metadata debugging / devtools
    </td>
  </tr>
</tbody>
</table>

**Matikan query** (misal menunggu input valid):

```js
const enabled = ref(false)
const { result } = useQuery(GET_USERS, null, () => ({ enabled: enabled.value }))
function enableQuery() { enabled.value = true }
```

### C.6 Refetch & Polling

```vue
<script setup>
import { computed } from 'vue'
import { useQuery } from '@vue/apollo-composable'
import gql from 'graphql-tag'

const SEARCH_USERS = gql`
  query SearchUsers($search: String) {
    users(search: $search) { id firstname lastname }
  }
`

const { result, loading, error, refetch } = useQuery(SEARCH_USERS)
const users = computed(() => result.value?.users ?? [])
</script>

<template>
  <div v-if="loading">Loading...</div>
  <div v-else-if="error">Error: {{ error.message }}</div>
  <ul v-else>
    <li v-for="u of users" :key="u.id">{{ u.firstname }}</li>
    <button @click="refetch({ search: 'some search input' })">Cari</button>
  </ul>
</template>
```

- `refetch()` tanpa argumen memakai variabel sebelumnya.
- `refetch({ search: 'x' })` dengan **sebagian** variabel → variabel yang tidak disebut **memakai nilai lama** (bukan `undefined`).
- Polling: `useQuery(DOC, null, { pollInterval: 1000 })`, atau buat `pollInterval` sebagai ref lalu ubah `pollInterval.value = 0` untuk berhenti. Akses `query.value.startPolling(1000)` / `query.value.stopPolling()` bila butuh kontrol imperatif.

### C.7 Lazy Query — `useLazyQuery`

```vue
<script setup>
import { computed } from 'vue'
import { useLazyQuery } from '@vue/apollo-composable'
import gql from 'graphql-tag'

const LIST = gql`query List { list }`

const { result, load, refetch } = useLazyQuery(LIST)
const list = computed(() => result.value?.list ?? [])

// Dipanggil dari handler, bukan otomatis saat mount:
function loadOrRefetch() {
  load() || refetch()     // load() → false bila query sudah aktif (cek untuk refetch)
}
async function firstLoad() {
  try { const res = await load() } catch (e) { /* error */ }
}
</script>
<template><button @click="loadOrRefetch">Muat</button></template>
```

`load()` mengembalikan **Promise** hasil request pertama; `false` bila query sudah pernah diaktifkan (pakai `refetch()` untuk run berikutnya).

### C.8 Event Hooks — `onResult` / `onError`

```js
import { logErrorMessages } from '@vue/apollo-util'

const { onResult, onError } = useQuery(GET_USERS)

onResult((queryResult) => {
  console.log(queryResult.data, queryResult.loading, queryResult.networkStatus, queryResult.stale)
})

onError((error) => {
  if (import.meta.env.DEV) logErrorMessages(error)   // format error Apollo di console
})
```

Keduanya mengembalikan `{ off }` untuk lepas handler.

### C.9 `useResult` — Deprecated

```js
import { useResult } from '@vue/apollo-composable'
const users = useResult(result, [], (data) => data.users)   // console.warn: deprecated
// Pengganti yang disarankan docs:
const users = computed(() => result.value?.users ?? [])
```

`useResult(result, defaultValue?, pick?)` masih diekspor tetapi **menampilkan warning "deprecated, use computed instead"** di console. Pakai `computed` saja.

### C.10 `useMutation`

```ts
useMutation(document, options?)   // options boleh function → dievaluasi tiap mutate
```

**Return:** `mutate`, `loading`, `error`, `called`, `onDone(fn)`, `onError(fn)`.

```vue
<script setup>
import { ref } from 'vue'
import { useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'

const SEND_MESSAGE = gql`
  mutation SendMessage($text: String!) {
    sendMessage(text: $text) { id text }
  }
`

const text = ref('')
const { mutate: sendMessage, loading, error, onDone } = useMutation(
  SEND_MESSAGE,
  () => ({ variables: { text: text.value } })   // function → baca ref terbaru
)
onDone(() => { text.value = '' })
</script>

<template>
  <input v-model="text" placeholder="Tulis pesan">
  <button :disabled="loading" @click="sendMessage()">Kirim</button>
  <p v-if="error">{{ error.message }}</p>
</template>
```

**Jebakan klasik**: menulis `variables: { text: text.value }` sebagai objek biasa → nilai dibaca **sekali** saat setup dan selamanya `''`. Wajib function-opsi (atau pass variabel saat memanggil `mutate`):

```js
// dua cara benar
const { mutate } = useMutation(DOC, () => ({ variables: { text: text.value } }))
sendMessage({ text: text.value })            // variabel per pemanggilan
// merge: objek di options + objek di mutate digabung shallow
```

### C.11 Update Cache Setelah Mutation

<table>
<thead>
  <tr>
    <th>
      Situasi
    </th>
    
    <th>
      Strategi
    </th>
    
    <th>
      API
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Update 1 entitas (sudah ada <code>
        id
      </code>
      
       + <code>
        __typename
      </code>
      
      )
    </td>
    
    <td>
      <strong>
        Otomatis
      </strong>
      
       — tidak perlu kode
    </td>
    
    <td>
      cukup return <code>
        id
      </code>
      
       & field yang berubah
    </td>
  </tr>
  
  <tr>
    <td>
      Create / delete / ubah list
    </td>
    
    <td>
      <strong>
        Manual
      </strong>
    </td>
    
    <td>
      opsi <code>
        update(cache, result)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      List harus refetch dari server
    </td>
    
    <td>
      <strong>
        Refetch
      </strong>
    </td>
    
    <td>
      <code>
        refetchQueries: ['GetUsers']
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      UI harus terasa instan
    </td>
    
    <td>
      <strong>
        Optimistic
      </strong>
    </td>
    
    <td>
      <code>
        optimisticResponse
      </code>
      
       (update dipanggil 2×)
    </td>
  </tr>
</tbody>
</table>

```js
const MESSAGES = gql`query GetMessages { messages { id text } }`

const { mutate: sendMessage } = useMutation(
  gql`mutation SendMessage($text: String!) { sendMessage(text: $text) { id text } }`,
  () => ({
    variables: { text: newMessage.value },
    refetchQueries: [{ query: MESSAGES }],      // alternatif: nama query unik
    optimisticResponse: {
      __typename: 'Mutation',
      sendMessage: { __typename: 'Message', id: 'temp-1', text: newMessage.value },
    },
    update: (cache, { data: { sendMessage } }) => {
      let data = cache.readQuery({ query: MESSAGES })   // cache data IMMUTABLE
      data = { ...data, messages: [...data.messages, sendMessage] }
      cache.writeQuery({ query: MESSAGES, data })
    },
  })
)
onDone(() => { newMessage.value = '' })
```

Opsi lain: `updateQueries` (reducer per nama query), `awaitRefetchQueries`, `throws: 'auto' | 'always' | 'never'` (default `'auto'`: `mutate` melempar error **hanya** bila tidak ada `onError` yang didaftarkan).

### C.12 `useSubscription` & `subscribeToMore`

Transport WebSocket (protocol **graphql-ws** yang direkomendasikan; `subscriptions-transport-ws` sudah lama tidak dirawat):

```js
import { HttpLink, split } from '@apollo/client/core'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { getMainDefinition } from '@apollo/client/utilities'
import { createClient } from 'graphql-ws'

const httpLink = new HttpLink({ uri: 'https://example.com/graphql' })
const wsLink = new GraphQLWsLink(createClient({ url: 'wss://example.com/graphql' }))

const link = split(
  ({ query }) => {
    const def = getMainDefinition(query)
    return def.kind === 'OperationDefinition' && def.operation === 'subscription'
  },
  wsLink,
  httpLink
)
```

```vue
<script setup>
import { ref, watch } from 'vue'
import { useSubscription } from '@vue/apollo-composable'
import gql from 'graphql-tag'

const channelId = ref('abc')
const messages = ref([])

const { result, loading, error } = useSubscription(
  gql`
    subscription OnMessageAdded($channelId: ID!) {
      messageAdded(channelId: $channelId) { id text }
    }
  `,
  () => ({ channelId: channelId.value })
)

watch(result, (data) => {
  messages.value.push(data.messageAdded)
}, { lazy: true })     // lazy: jangan jalan saat handler baru didaftarkan
</script>
```

Return: `result`, `loading`, `error`, `variables`, `start`/`stop`/`restart`, `subscription`, `onResult`, `onError`. Opsi: `enabled`, `fetchPolicy`, `debounce`, `throttle`, `clientId`.

**Pembersihan**: subscription otomatis di-stop saat scope owner unmount (`onScopeDispose` di dalam implementasinya). Karena itu subscription **harus dibuat sinkron di <script setup>** — sama aturannya dengan watcher di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

Untuk menyematkan real-time ke dalam query yang sudah ada, pakai `subscribeToMore` yang di-return `useQuery`:

```js
const { result, subscribeToMore } = useQuery(MESSAGES, () => ({ channelId: props.channelId }))

subscribeToMore(() => ({
  document: gql`subscription OnMessageAdded($channelId: ID!) {
    messageAdded(channelId: $channelId) { id text }
  }`,
  variables: { channelId: props.channelId },
  updateQuery: (prev, { subscriptionData }) => ({
    ...prev,
    messages: [...prev.messages, subscriptionData.data.messageAdded],
  }),
}))
```

Kapan subscription layak (kutipan docs): (1) state awal besar tapi perubahan inkremental kecil, (2) butuh latensi rendah (chat). Untuk kasus lain, **polling/manual refetch sering lebih baik**.

---

## D. SSR & Nuxt — `prefetch`, Hydration, Cache

### D.1 Opsi `prefetch` & Mode Server

<table>
<thead>
  <tr>
    <th>
      Opsi
    </th>
    
    <th>
      Nilai default
    </th>
    
    <th>
      Arti
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        prefetch
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      Query dijalankan saat server render (bukan hanya di client)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ssrMode
      </code>
      
       (di <code>
        ApolloClient
      </code>
      
      )
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      Server: hentikan polling/watch, jangan force-fetch ulang
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ssrForceFetchDelay
      </code>
      
       (client)
    </td>
    
    <td>
      <code>
        0
      </code>
    </td>
    
    <td>
      Tunda force-fetch setelah hydration agar tak dobel request
    </td>
  </tr>
</tbody>
</table>

```js
// apollo.js — pabrik client per environment
import { ApolloClient, createHttpLink, InMemoryCache } from '@apollo/client/core'

export function createApolloClient(ssr = false) {
  const httpLink = new HttpLink({ uri: 'https://rickandmortyapi.com/graphql' })
  const cache = new InMemoryCache()

  if (!ssr && typeof window !== 'undefined' && window.__APOLLO_STATE__) {
    cache.restore(window.__APOLLO_STATE__)     // hydrate cache dari HTML
  }

  return new ApolloClient({
    link: httpLink,
    cache,
    ...(ssr
      ? { ssrMode: true }
      : { ssrForceFetchDelay: 100 }),
  })
}
```

### D.2 Mengekspor State — `ApolloSSR`

```js
import * as ApolloSSR from '@vue/apollo-ssr'

// opsi default: { exportNamespace: '' }
const states = ApolloSSR.getStates(apolloProvider.clients)      // → object JS
const script = ApolloSSR.exportStates(apolloProvider.clients)   // → string siap <script>
// opsi default exportStates:
// { globalName: '__APOLLO_STATE__', attachTo: 'window',
//   exportNamespace: '', useUnsafeSerializer: false }
```

`useUnsafeSerializer: false` (default) memakai **sanitize-js** untuk mencegah XSS saat state di-embed ke HTML; `true` = `JSON.stringify` biasa.

### D.3 Plugin Nuxt — Menyediakan ApolloClient

Pola yang direkomendasikan docs vue-apollo: satu plugin yang membuat client per-request di server, satu instance di client.

```ts
// plugins/apollo.ts
import type { InjectionKey } from 'vue'
import { ApolloClient, createHttpLink, InMemoryCache } from '@apollo/client/core'

export const ApolloClientKey: InjectionKey<ApolloClient> = Symbol('apollo')

export default defineNuxtPlugin((nuxtApp) => {
  const httpLink = createHttpLink({ uri: 'https://rickandmortyapi.com/graphql' })
  const cache = new InMemoryCache()

  // hydrate dari state yang sudah disuntikkan (jika ada)
  if (import.meta.client && window.__APOLLO_STATE__) {
    cache.restore(window.__APOLLO_STATE__)
  }

  const client = new ApolloClient({
    link: httpLink,
    cache,
    ssrMode: import.meta.server,
    ssrForceFetchDelay: import.meta.client ? 100 : 0,
  })

  // provide manual (Nuxt plugin tidak punya `setup()` root — provide di sini)
  nuxtApp.vueApp.provide(ApolloClientKey, client)
  return { provide: { apollo: client } }
})
```

Komponen memakainya lewat injeksi (pola [provide-inject](/concepts/learning/provide-inject)) atau `useApolloClient()`:

```vue
<script setup>
import { useApolloClient, useQuery } from '@vue/apollo-composable'
const { client } = useApolloClient()      // tanpa key → DefaultApolloClient
const { result } = useQuery(GET_CHARACTERS, () => ({ page: page.value }))
</script>
```

### D.4 Caveat Client-Only

- `ApolloClient` yang dibuat di module scope **dipakai bersama di semua request di server** → cache/`link` berbasis cookie bisa bocor antar user. Buat client **per-request** di server (pabrik `createApolloClient(ssr)`).
- Akses `window`/`localStorage` (mis. token auth di `setContext`) harus dibungkus guard `import.meta.client` — kalau tidak, hydration mismatch (lihat [lifecycle-hooks](/concepts/learning/lifecycle-hooks) untuk penanganan `onMounted` vs SSR).
- Query yang sengaja hanya client: set `prefetch: false` (query baru jalan setelah mount).
- Query `enabled: false` yang tidak pernah aktif akan **memblok render bila di-await** di server — jangan await `suspense` untuk query yang disabled.

### D.5 Alternatif di Nuxt: `useAsyncData` / `useFetch`

Bila API-nya REST, tidak perlu Apollo — cukup `useAsyncData`/`$fetch` bawaan Nuxt (payload otomatis di-serialize server → client, dedupe per key). Bandingkan di bagian F. Detail pemakaiannya ada di [data-fetching-patterns](/concepts/learning/data-fetching-patterns) (topik #43–#45).

---

## E. Contoh Nyata — Katalog Karakter Rick and Morty (GraphQL)

### E.1 Composable `useCharacters`

```js
// composables/useCharacters.js
import { computed, ref } from 'vue'
import { useQuery } from '@vue/apollo-composable'
import gql from 'graphql-tag'

export const GET_CHARACTERS = gql`
  query GetCharacters($page: Int!) {
    characters(page: $page) {
      info { count pages next }
      results { id name status species image }
    }
  }
`

export function useCharacters() {
  const page = ref(1)

  const { result, loading, error, refetch } = useQuery(
    GET_CHARACTERS,
    () => ({ page: page.value }),
    { fetchPolicy: 'cache-and-network' }   // tampilkan cache dulu, segarkan di background
  )

  const characters = computed(() => result.value?.characters?.results ?? [])
  const info = computed(() => result.value?.characters?.info ?? null)

  function nextPage() { if (info.value?.next) page.value++ }
  function prevPage() { if (page.value > 1) page.value-- }

  return { page, characters, info, loading, error, refetch, nextPage, prevPage }
}
```

### E.2 Komponen `CharacterList.vue`

```vue
<script setup>
import { useCharacters } from '../composables/useCharacters'

const { page, characters, info, loading, error, refetch, nextPage, prevPage } = useCharacters()
</script>

<template>
  <div>
    <p v-if="loading && !characters.length">Memuat karakter...</p>
    <p v-else-if="error">Gagal memuat: {{ error.message }}</p>

    <ul v-else>
      <li v-for="c of characters" :key="c.id">
        <img :src="c.image" :alt="c.name" width="48" height="48" loading="lazy">
        {{ c.name }} — {{ c.status }} ({{ c.species }})
      </li>
    </ul>

    <footer v-if="info">
      <button :disabled="page === 1" @click="prevPage">Sebelumnya</button>
      <span>Halaman {{ page }} / {{ info.pages }} (total {{ info.count }})</span>
      <button :disabled="!info.next" @click="nextPage">Berikutnya</button>
      <button @click="refetch()">Muat ulang</button>
    </footer>
  </div>
</template>
```

**Mengapa tidak ada state page yang di-reset?** Karena `page` adalah ref yang menjadi bagian dari `variables` — menaikkannya otomatis memicu query baru, dan berkat `fetchPolicy: 'cache-and-network'` halaman yang pernah dikunjungi tampil instan dari cache sambil disegarkan. Data per-`page` disimpan terpisah di cache (berkat `keyArgs`/variabel), jadi navigasi bolak-balik tidak selalu ke jaringan.

### E.3 Mutasi + Optimistic UI (contoh umum, backend sendiri)

```vue
<script setup>
import { ref, computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'

const TOPICS = gql`query GetTopics { topics { id title done } }`

const { result } = useQuery(TOPICS)
const topics = computed(() => result.value?.topics ?? [])

const title = ref('')
const { mutate: addTopic, loading: saving, onDone } = useMutation(
  gql`
    mutation AddTopic($title: String!) {
      addTopic(title: $title) { id title done }
    }
  `,
  () => ({
    variables: { title: title.value },
    optimisticResponse: {
      __typename: 'Mutation',
      addTopic: { __typename: 'Topic', id: `temp-${Date.now()}`, title: title.value, done: false },
    },
    update: (cache, { data: { addTopic } }) => {
      const data = cache.readQuery({ query: TOPICS })
      cache.writeQuery({ query: TOPICS, data: { ...data, topics: [...data.topics, addTopic] } })
    },
  })
)
onDone(() => { title.value = '' })
</script>

<template>
  <form @submit.prevent="addTopic()">
    <input v-model="title" :disabled="saving" required>
    <button :disabled="saving">{{ saving ? 'Menyimpan...' : 'Tambah' }}</button>
  </form>
  <ul><li v-for="t of topics" :key="t.id">{{ t.title }}</li></ul>
</template>
```

---

## F. Perbandingan: GraphQL+Apollo vs REST+$fetch/useAsyncData vs REST+Vue Query

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      GraphQL + Apollo (vue-apollo)
    </th>
    
    <th>
      REST + <code>
        $fetch
      </code>
      
      /<code>
        useAsyncData
      </code>
      
       (Nuxt)
    </th>
    
    <th>
      REST + Vue Query
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Bentuk API
    </td>
    
    <td>
      Satu endpoint, operasi di body
    </td>
    
    <td>
      Banyak endpoint, URL per resource
    </td>
    
    <td>
      Banyak endpoint, URL per resource
    </td>
  </tr>
  
  <tr>
    <td>
      Over/under-fetching
    </td>
    
    <td>
      Terhindar (field dipilih klien)
    </td>
    
    <td>
      Sesuai endpoint; bisa berlebih
    </td>
    
    <td>
      Sesuai endpoint; bisa berlebih
    </td>
  </tr>
  
  <tr>
    <td>
      Cache
    </td>
    
    <td>
      <strong>
        Normalized
      </strong>
      
       per entitas (<code>
        Character:1
      </code>
      
      ) — update lintas query otomatis
    </td>
    
    <td>
      Payload per key, hasil per komponen
    </td>
    
    <td>
      Cache per <code>
        queryKey
      </code>
      
      , tanpa normalisasi entitas
    </td>
  </tr>
  
  <tr>
    <td>
      Staleness
    </td>
    
    <td>
      <code>
        fetchPolicy
      </code>
      
       (<code>
        cache-first
      </code>
      
      , <code>
        cache-and-network
      </code>
      
      , …)
    </td>
    
    <td>
      Per key + <code>
        watch
      </code>
      
      /<code>
        refresh
      </code>
      
       manual
    </td>
    
    <td>
      <code>
        staleTime
      </code>
      
       + <code>
        gcTime
      </code>
      
       + auto background refetch
    </td>
  </tr>
  
  <tr>
    <td>
      Invalidasi setelah mutasi
    </td>
    
    <td>
      Otomatis (entitas) / <code>
        update
      </code>
      
       / <code>
        refetchQueries
      </code>
    </td>
    
    <td>
      <code>
        refreshNuxtData(key)
      </code>
      
       manual
    </td>
    
    <td>
      <code>
        invalidateQueries({ queryKey })
      </code>
      
       prefix-match
    </td>
  </tr>
  
  <tr>
    <td>
      Dedupe request
    </td>
    
    <td>
      By query + cache
    </td>
    
    <td>
      Ya (key sama → payload sama)
    </td>
    
    <td>
      Ya (key sama → satu fetch)
    </td>
  </tr>
  
  <tr>
    <td>
      Loading/error state
    </td>
    
    <td>
      <code>
        loading
      </code>
      
      , <code>
        error
      </code>
      
       (Ref)
    </td>
    
    <td>
      <code>
        status
      </code>
      
      , <code>
        error
      </code>
      
      , <code>
        data
      </code>
    </td>
    
    <td>
      <code>
        isPending
      </code>
      
      , <code>
        isFetching
      </code>
      
      , <code>
        isError
      </code>
      
      , <code>
        error
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Mutasi
    </td>
    
    <td>
      <code>
        useMutation
      </code>
      
       + <code>
        optimisticResponse
      </code>
    </td>
    
    <td>
      <code>
        $fetch.post()
      </code>
      
       + refresh manual
    </td>
    
    <td>
      <code>
        useMutation
      </code>
      
       + <code>
        onMutate
      </code>
      
       rollback
    </td>
  </tr>
  
  <tr>
    <td>
      Real-time
    </td>
    
    <td>
      <code>
        useSubscription
      </code>
      
       (WebSocket)
    </td>
    
    <td>
      SSE/polling manual
    </td>
    
    <td>
      <code>
        refetchInterval
      </code>
      
       / SSE manual
    </td>
  </tr>
  
  <tr>
    <td>
      SSR/hydration
    </td>
    
    <td>
      <code>
        prefetch
      </code>
      
       + <code>
        ApolloSSR
      </code>
      
       + <code>
        __APOLLO_STATE__
      </code>
    </td>
    
    <td>
      <strong>
        Bawaan
      </strong>
      
       — payload otomatis
    </td>
    
    <td>
      Plugin <code>
        VueQueryPlugin
      </code>
      
       + <code>
        dehydrate
      </code>
      
      /<code>
        hydrate
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Bobot klien
    </td>
    
    <td>
      Berat (Apollo Client + cache)
    </td>
    
    <td>
      Ringan (bawaan Nuxt)
    </td>
    
    <td>
      Sedang
    </td>
  </tr>
  
  <tr>
    <td>
      Butuh server GraphQL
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
      Tidak
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      Graph API, data relasional banyak, butuh sinkronisasi entitas
    </td>
    
    <td>
      CRUD sederhana, halaman Nuxt
    </td>
    
    <td>
      Banyak komponen membaca resource yang sama, butuh stale-while-revalidate
    </td>
  </tr>
</tbody>
</table>

Panduan singkat memilih:

1. **Backend sudah GraphQL** → Apollo (vue-apollo) — jangan tulis lapisan REST tiruan.
2. **Backend REST + Nuxt** → `useAsyncData`/`useFetch` untuk data per halaman.
3. **Banyak komponen membaca resource sama, butuh cache + invalidation** → Vue Query (topik #48 → [vue-query](/concepts/learning/vue-query)).
4. **Butuh update entitas otomatis lintas query** → hanya Apollo yang menormalisasi.

---

## G. Pitfall / Kesalahan Umum

### 1. Lupa `id` (dan `__typename`) → cache tidak pernah menyatu

```graphql
results { name status }        # SALAH: tak ada id → objek tak dinormalisasi
results { id name status }     # BENAR
```

Dampak: query lain yang mengambil `character(id:1)` menyimpan **salinan terpisah**, mutation tidak memperbarui list, data tampak stale. Untuk tipe tanpa `id`, daftarkan `keyFields` di `typePolicies`.

### 2. Variabel mutation dibaca sekali (objek statis)

```js
const text = ref('')
useMutation(DOC, { variables: { text: text.value } })   # SALAH: selamanya ''
useMutation(DOC, () => ({ variables: { text: text.value } }))  # BENAR
// atau: mutate({ text: text.value })
```

### 3. Query tidak reaktif karena variables objek biasa

```js
const vars = { id: props.id }              # SALAH: snapshot
useQuery(DOC, vars)                        # tidak re-run saat props berubah
useQuery(DOC, () => ({ id: props.id }))    # BENAR: auto-reactive
useQuery(DOC, reactive({ id: props.id }))  # BENAR juga (mutasi properti terpantau)
```

### 4. `result` dipakai sebelum query selesai → TypeError

```js
const { result } = useQuery(GET_USERS)
console.log(result.value.users)     # SALAH: result.value undefined saat loading
const users = computed(() => result.value?.users ?? [])   # BENAR
```

Di template: `v-if="result && result.users"` atau komputed dengan default.

### 5. Mutasi sukses tapi list tidak berubah (cache tidak ter-update)

Mutation yang **create/delete** tidak otomatis masuk ke list field. Solusi (pilih satu):

```js
refetchQueries: [{ query: MESSAGES }]                 // berat: request ulang
update: (cache, { data }) => { /* readQuery + writeQuery */ }   // lokal, instan
cache.modify({ fields: { todos(existing) { ... } } })           // patch field (Apollo core)
```

Selain itu, pastikan mutation mengembalikan `id` + field yang berubah agar entitas ter-normalisasi.

### 6. `useQuery`/`useSubscription` dipanggil di luar effect scope

Implementasi v4 memakai `onScopeDispose` untuk stop query. Di luar scope aktif muncul warning:

```text
[Vue apollo] useQuery() is called outside of an active effect scope
and the query will not be automatically stopped.
```

Artinya: query **tidak pernah dihentikan** (bocor subscription & network). Fix: panggil hanya di `<script setup>` / `setup()` / dalam `effectScope().run()`; untuk pemakaian non-setup pakai `provideApolloClient(...)` yang membungkusnya.

### 7. Subscription tidak dibersihkan / dibuat di callback asinkron

Subscription harus dibuat **sinkron** di setup agar terikat scope (lihat aturan identik di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)). Membuatnya setelah `await` → tidak auto-stop. Untuk kontrol manual gunakan `stop()` yang di-return, atau `enabled` ref.

### 8. Menyentuh `window`/`localStorage` saat SSR

```js
const token = localStorage.getItem('token')   # SALAH: ReferenceError di server
const token = import.meta.client ? localStorage.getItem('token') : null   # guard
```

Bungkus link auth dengan guard `import.meta.client` atau pindahkan ke `onMounted` — dampak salahnya adalah hydration mismatch (rujuk [lifecycle-hooks](/concepts/learning/lifecycle-hooks)).

### 9. Menganggap HTTP 200 berarti sukses

```js
const res = await fetch('/graphql', { method: 'POST', body })
const json = await res.json()
if (!res.ok) throw new Error('Gagal')          # TIDAK CUKUP
if (json.errors?.length) handleGraphQLErrors(json.errors)   # wajib
```

Atau serahkan ke Apollo: baca ref `error` + atur `errorPolicy` (bagian B.7), lalu tampilkan dengan pola [error-handling](/concepts/learning/error-handling).

### 10. `refetch` dengan sebagian variabel

```js
refetch({ page: 3 })   # variabel lain TETAP dipakai nilai sebelumnya
```

Ini sering disalahartikan sebagai "reset". Bila memang butuh reset, sebutkan **semua** variabel.

---

## H. Quick Reference

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Signature ringkas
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
        useQuery(doc, vars?, opts?)
      </code>
    </td>
    
    <td>
      → <code>
        { result, loading, error, variables, refetch, fetchMore, subscribeToMore, updateQuery, start, stop, restart, query, onResult, onError }
      </code>
    </td>
    
    <td>
      Otomatis jalan saat mount; <code>
        result
      </code>
      
       Ref bisa <code>
        undefined
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useLazyQuery(doc, vars?, opts?)
      </code>
    </td>
    
    <td>
      → <code>
        { ...useQuery, load }
      </code>
    </td>
    
    <td>
      <code>
        load()
      </code>
      
       Promise pertama, <code>
        false
      </code>
      
       bila sudah aktif
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useMutation(doc, opts?)
      </code>
    </td>
    
    <td>
      → <code>
        { mutate, loading, error, called, onDone, onError }
      </code>
    </td>
    
    <td>
      Opts berupa function agar baca ref terbaru
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useSubscription(doc, vars?, opts?)
      </code>
    </td>
    
    <td>
      → <code>
        { result, loading, error, variables, start, stop, restart, subscription, onResult, onError }
      </code>
    </td>
    
    <td>
      Butuh WebSocket link (<code>
        graphql-ws
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useApolloClient(key?)
      </code>
    </td>
    
    <td>
      → <code>
        { client }
      </code>
    </td>
    
    <td>
      <code>
        DefaultApolloClient
      </code>
      
       bila tanpa key
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        provideApolloClient(client)(fn)
      </code>
    </td>
    
    <td>
      wrap composable
    </td>
    
    <td>
      Pemakaian di luar <code>
        setup()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        provideApolloClients({ default, a })
      </code>
    </td>
    
    <td>
      multi-client
    </td>
    
    <td>
      + <code>
        clientId
      </code>
      
       di opsi query
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        useResult(result, def?, pick?)
      </code>
    </td>
    
    <td>
      → <code>
        Ref
      </code>
    </td>
    
    <td>
      <strong>
        Deprecated
      </strong>
      
       — pakai <code>
        computed
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Opsi query utama
    </td>
    
    <td>
      <code>
        enabled
      </code>
      
      , <code>
        fetchPolicy
      </code>
      
      , <code>
        errorPolicy
      </code>
      
      , <code>
        pollInterval
      </code>
      
      , <code>
        prefetch
      </code>
      
      , <code>
        keepPreviousResult
      </code>
      
      , <code>
        notifyOnNetworkStatusChange
      </code>
      
      , <code>
        debounce
      </code>
      
      , <code>
        throttle
      </code>
      
      , <code>
        clientId
      </code>
    </td>
    
    <td>
      Semua boleh Ref/function
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        fetchPolicy
      </code>
    </td>
    
    <td>
      <code>
        cache-first
      </code>
      
       | <code>
        cache-and-network
      </code>
      
       | <code>
        network-only
      </code>
      
       | <code>
        cache-only
      </code>
      
       | <code>
        no-cache
      </code>
    </td>
    
    <td>
      default <code>
        cache-first
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        errorPolicy
      </code>
    </td>
    
    <td>
      <code>
        none
      </code>
      
       | <code>
        all
      </code>
      
       | <code>
        ignore
      </code>
    </td>
    
    <td>
      default <code>
        none
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Opsi mutation
    </td>
    
    <td>
      <code>
        variables
      </code>
      
      , <code>
        update
      </code>
      
      , <code>
        refetchQueries
      </code>
      
      , <code>
        optimisticResponse
      </code>
      
      , <code>
        updateQueries
      </code>
      
      , <code>
        awaitRefetchQueries
      </code>
      
      , <code>
        throws
      </code>
    </td>
    
    <td>
      <code>
        update
      </code>
      
       dipanggil 2× saat optimistic
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ApolloSSR.getStates(clients, opts?)
      </code>
    </td>
    
    <td>
      → object
    </td>
    
    <td>
      state cache untuk di-embed
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ApolloSSR.exportStates(clients, opts?)
      </code>
    </td>
    
    <td>
      → string
    </td>
    
    <td>
      default <code>
        globalName: '__APOLLO_STATE__'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Client options
    </td>
    
    <td>
      <code>
        ssrMode
      </code>
      
      , <code>
        ssrForceFetchDelay
      </code>
      
      , <code>
        defaultOptions.watchQuery
      </code>
    </td>
    
    <td>
      server vs client
    </td>
  </tr>
</tbody>
</table>

---

## I. Best Practices

1. **Selalu minta id di setiap entitas** — prasyarat normalisasi; lengkapi dengan `__typename` (otomatis disuntik Apollo) dan `typePolicies` untuk tipe khusus.
2. **Nomori semua operasi** (`query GetUsers`) — memudahkan debugging di Apollo Client Devtools dan `refetchQueries` berbasis nama.
3. **Variabel selalu reaktif** — objek statis hanya untuk nilai tetap; untuk `props`/`ref` pakai `() => ({ ... })`.
4. **Wajib guard result** — `computed(() => result.value?.field ?? default)`; jangan akses langsung di script.
5. **Mutation dinamis pakai function options** — `() => ({ variables: {...} })` agar membaca nilai terbaru; `update` harus immutable (`spread`, bukan mutasi).
6. **Setelah mutation yang create/delete, update cache eksplisit** — `update` (instan) atau `refetchQueries` (sederhana); jangan berharap otomatis.
7. **errorPolicy: 'all' bila UI boleh menampilkan data parsial**; selalu cek `errors` di samping status HTTP.
8. **Panggil composable hanya di dalam scope aktif** — `<script setup>`, `setup()`, atau `effectScope()`; di luar scope itu pakai `provideApolloClient`.
9. **SSR: buat client per-request di server** (`createApolloClient(ssr)`), set `ssrMode: true`, dan hydrate `window.__APOLLO_STATE__` di client agar tidak ada double-fetch / bocor state antar request.
10. **prefetch: false untuk query berat yang tidak butuh SEO** — percepat TTFB, tangani loading di client.
11. **Polling seperlunya** — `pollInterval` kecil + `notifyOnNetworkStatusChange` bila UI harus menampilkan status; hentikan dengan `pollInterval = 0`.
12. **Kenali kapan TIDAK perlu GraphQL** — REST + `useAsyncData`/`useFetch` sudah cukup untuk kebanyakan halaman Nuxt; bandingkan di bagian F dan topik #48 → [vue-query](/concepts/learning/vue-query).

---

## Sumber

Di-fetch sebelum menulis halaman ini:

- [https://apollo.vuejs.org/](https://apollo.vuejs.org/) — navigasi & klaim fitur (auto updates, semua API Vue, SSR-ready)
- [https://apollo.vuejs.org/guide/installation](https://apollo.vuejs.org/guide/installation) — `npm i graphql graphql-tag @apollo/client`, `ApolloClient` + `createHttpLink` + `InMemoryCache`
- [https://apollo.vuejs.org/guide-composable/setup](https://apollo.vuejs.org/guide-composable/setup) — `DefaultApolloClient`, `ApolloClients`, `provideApolloClient` / `provideApolloClients`
- [https://apollo.vuejs.org/guide-composable/query](https://apollo.vuejs.org/guide-composable/query) — `useQuery`, bentuk `result`, variables (objek/Ref/reactive/function), `enabled`, `fetchPolicy`, polling (`pollInterval`), `refetch`, `onResult`/`onError`, `useLazyQuery`
- [https://apollo.vuejs.org/guide-composable/mutation](https://apollo.vuejs.org/guide-composable/mutation) — `useMutation`, options function, merge variables, `update` + `readQuery`/`writeQuery`, `loading`/`error`, `onDone`/`onError`
- [https://apollo.vuejs.org/guide-composable/subscription](https://apollo.vuejs.org/guide-composable/subscription) — setup `graphql-ws` + `split`, `useSubscription`, `subscribeToMore`, kapan pakai subscription
- [https://apollo.vuejs.org/api/use-query](https://apollo.vuejs.org/api/use-query) — parameter, daftar opsi (`prefetch`, `pollInterval`, `keepPreviousResult`, `debounce`, `throttle`, `returnPartialData`), return lengkap
- [https://apollo.vuejs.org/api/use-mutation](https://apollo.vuejs.org/api/use-mutation) — `throws: 'auto'|'always'|'never'`, `awaitRefetchQueries`, `optimisticResponse`, return `{ mutate, loading, error, called, onDone, onError }`
- [https://apollo.vuejs.org/api/use-subscription](https://apollo.vuejs.org/api/use-subscription) — opsi & return `useSubscription`
- [https://apollo.vuejs.org/api/ssr](https://apollo.vuejs.org/api/ssr) — `ApolloSSR.getStates` / `exportStates` + default opsi
- [https://apollo.vuejs.org/guide-advanced/ssr](https://apollo.vuejs.org/guide-advanced/ssr) — pabrik `createApolloClient(ssr)`, `ssrMode`, `ssrForceFetchDelay`, `cache.restore(window.__APOLLO_STATE__)` (halaman bertanda *Outdated* untuk Vue 2.6/vue-apollo lama — pola client-nya tetap relevan)
- [https://www.apollographql.com/docs/react/data/queries](https://www.apollographql.com/docs/react/data/queries) — konsep inti query: polling (`startPolling`/`stopPolling`), `networkStatus`, `fetchPolicy`, `nextFetchPolicy`, `errorPolicy`, `skipToken` (sintaks React, konsepnya sama)
- [https://www.apollographql.com/docs/react/data/mutations](https://www.apollographql.com/docs/react/data/mutations) — `refetchQueries` (array/`'active'`/`'all'`), fungsi `update` + `cache.modify`/`writeFragment`, `optimisticResponse`, `onQueryUpdated`
- [https://www.apollographql.com/docs/react/caching/overview](https://www.apollographql.com/docs/react/caching/overview) — normalisasi 4 langkah, cache ID `__typename:id`, `__ref`, merge field, `keyFields`
- [https://graphql.org/learn/queries/](https://graphql.org/learn/queries/) — referensi spesifikasi query/mutation
- [https://rickandmortyapi.com/graphql](https://rickandmortyapi.com/graphql) — endpoint GraphQL (diverifikasi `curl`: `characters(page:1){info{count pages next} results{name status}}`, serta query dengan `variables`)
- [https://rickandmortyapi.com/api/character?page=1](https://rickandmortyapi.com/api/character?page=1) — endpoint REST setara (mengembalikan semua field: `origin`, `location`, `episode[]`)
- [https://nuxt.com/docs/4.x/getting-started/data-fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching) — `useFetch`/`useAsyncData`/`$fetch` sebagai alternatif Nuxt-native

Catatan URL (koreksi setelah verifikasi):

- `https://www.apollographql.com/docs/react/data/queries/` dan `.../mutations/` (**dengan trailing slash**) mengembalikan **404**; versi tanpa slash (tercantum di atas) valid.
- `https://www.apollographql.com/docs/react/caching/cache-basics` mengembalikan **404** — halaman cache yang benar ada di `/docs/react/caching/overview` (dan `/caching/cache-configuration` untuk kustomisasi).
- `https://www.apollographql.com/docs/react/` (root) **404** — gunakan `/docs/react/data/queries` atau `https://www.apollographql.com/docs/llms.txt` sebagai direktori.
- `https://apollo.vuejs.org/guide-option/query.html` (gaya lama) **bukan** jalur docs v4; jalur yang benar untuk Composition API adalah `/guide-composable/query` dan `/api/use-query`.
- Return shape `useQuery`/`useMutation`/`useSubscription` diverifikasi langsung dari source v4 di `github.com/vuejs/apollo` (`packages/vue-apollo-composable/src/*.ts`) karena API docs tidak mencantumkan `start`/`stop`/`restart`/`query`.

## Related

- [vue-query](/concepts/learning/vue-query) — topik #48: alternatif cache server-state berbasis `queryKey` (tanpa GraphQL)
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — `ref`/`computed` yang menopang `result`, `variables`, dan `loading`
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — kapan query mulai/berhenti; `onMounted` untuk kode client-only saat SSR
- [error-handling](/concepts/learning/error-handling) — pola menampilkan `error` dari query/mutation di UI
- [provide-inject](/concepts/learning/provide-inject) — mekanisme `provide(DefaultApolloClient, ...)` yang dipakai vue-apollo
- [single-file-components](/concepts/learning/single-file-components) — seluruh contoh halaman ini memakai `<script setup>`
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #47 dari 82 topik, seksi 13g. API Calls
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — jalur belajar Vue secara menyeluruh
