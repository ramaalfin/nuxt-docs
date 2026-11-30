# Performa Vue

> **Urutan baca**: #70 performance, #71 optimizing-renders dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 6. App Configurations (#70) & 5. Rendering (#71) (Tahap 4).
> Sebelumnya: #63–66 → [tailwind-css](/concepts/learning/tailwind-css) dan [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components) · Berikutnya: #72 debugging → [vue-debugging](/concepts/learning/vue-debugging) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa aplikasi Vue terasa lambat padahal framework-nya cepat?**
Karena Vue tidak bisa menebak: menaruh `v-for` 10.000 item tanpa kunci, ref
berisi array besar yang di-render ulang tiap ketikan, atau komponen berat yang
dimuat sejak awal — semuanya keputusan pengembang, dan Vue hanya bisa
melaksanakannya. Halaman ini membahas cara menemukan dan memperbaikinya: dari
`v-memo` dan `shallowRef` sampai lazy loading — dengan contoh nyata di AskVue.

Dokumentasi Vue membuka bab *Performance* dengan pernyataan tegas: **Vue dirancang cukup cepat untuk sebagian besar kasus umum tanpa optimasi manual**. Halaman ini ada bukan untuk mengajarkan menulis kode Vue yang "secepat mungkin", melainkan untuk tiga hal: (1) memahami **di mana biaya sebenarnya muncul** saat render, (2) tahu **alat ukur** sebelum menyentuh kode, dan (3) memilih **teknik yang tepat sasaran** — `v-memo`, reaktivitas dangkal, virtualisasi list, dan pemangkasan bundle — hanya ketika pengukuran menunjukkan masalah.

Dokumentasi membagi performa web ke dua dimensi yang berbeda, dan keduanya butuh strategi berbeda:

<table>
<thead>
  <tr>
    <th>
      Dimensi
    </th>
    
    <th>
      Pertanyaan
    </th>
    
    <th>
      Metrik utama
    </th>
    
    <th>
      Contoh solusi di halaman ini
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Page load
      </strong>
    </td>
    
    <td>
      Seberapa cepat konten muncul dan aplikasi bisa dipakai saat kunjungan pertama
    </td>
    
    <td>
      LCP, TTFB, FCP, ukuran bundle
    </td>
    
    <td>
      code splitting (G), SSR/Nuxt (Catatan Nuxt/SSR), tree-shaking
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Update
      </strong>
    </td>
    
    <td>
      Seberapa cepat UI merespons input (ketik di pencarian, klik navigasi)
    </td>
    
    <td>
      INP, TBT (lab), durasi patch
    </td>
    
    <td>
      <code>
        v-memo
      </code>
      
       (C), <code>
        shallowRef
      </code>
      
       (D), virtual list (E), batching (F)
    </td>
  </tr>
</tbody>
</table>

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
      #70 <code>
        performance
      </code>
      
       (mental model)
    </td>
    
    <td>
      pipeline render, kapan Vue re-render, biaya deep proxy, misoptimization
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      #70 (compiler)
    </td>
    
    <td>
      static hoisting, patch flags, tree flattening, <code>
        v-if
      </code>
      
      /<code>
        v-for
      </code>
      
      , <code>
        v-once
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      #71 <code>
        optimizing-renders
      </code>
    </td>
    
    <td>
      <strong>
        <code>
          v-memo
        </code>
      </strong>
      
      : sintaks, cara kerja, syarat <code>
        v-for
      </code>
      
      , batas, vs <code>
        React.memo
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      #70/#71 (reactivity)
    </td>
    
    <td>
      <code>
        ref
      </code>
      
      /<code>
        shallowRef
      </code>
      
      /<code>
        reactive
      </code>
      
      /<code>
        markRaw
      </code>
      
      , <code>
        computed
      </code>
      
      /<code>
        watch
      </code>
      
      /<code>
        watchEffect
      </code>
      
      , <code>
        triggerRef
      </code>
      
      , <code>
        effectScope
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      #71 <code>
        optimizing-renders
      </code>
    </td>
    
    <td>
      list besar: virtual list, <code>
        content-visibility
      </code>
      
      , pagination, chunked rendering, FLIP
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      #70 (budget)
    </td>
    
    <td>
      debounce watch, event handler berat, Observer vs scroll listener, VueUse
    </td>
  </tr>
  
  <tr>
    <td>
      G
    </td>
    
    <td>
      #70 (bundle)
    </td>
    
    <td>
      dynamic import, route-level split Nuxt, tree-shaking, <code>
        nuxt analyze
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      H
    </td>
    
    <td>
      #70 (metrik)
    </td>
    
    <td>
      Core Web Vitals (LCP/CLS/INP), Lighthouse
    </td>
  </tr>
  
  <tr>
    <td>
      I
    </td>
    
    <td>
      praktik AskVue
    </td>
    
    <td>
      <code>
        v-memo
      </code>
      
       12 kartu topik, virtual list riwayat chat, analisis bundle katalog
    </td>
  </tr>
  
  <tr>
    <td>
      J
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

## A. Mental Model Biaya Render (roadmap #70)

### A.1 Pipeline: reactivity graph → render effect → patch

Dari [Rendering Mechanism](https://vuejs.org/guide/extras/rendering-mechanism.html), ada tiga fase saat komponen Vue hidup:

1. **Compile** — template dikompilasi menjadi *render function* (fungsi yang mengembalikan pohon vnode). Dilakukan sekali oleh build step, bukan di browser (dengan build, penghematan **14 kb min+gzip** karena kompiler tidak ikut dikirim).
2. **Mount** — runtime renderer memanggil render function, berjalan di pohon vnode, lalu membuat node DOM. **Langkah ini dijalankan sebagai reactive effect**: selama berjalan, semua `ref`/`computed`/properti reactive yang dibaca *diregistrasikan* sebagai dependensi.
3. **Patch** — begitu salah satu dependensi berubah, *effect yang sama* dijalankan ulang: vnode baru dibuat, dibandingkan dengan vnode lama (*diff*), lalu selisihnya diterapkan ke DOM.

Konsekuensi mental model yang paling penting untuk performa:

- **Satu kali baca ref di template = satu ketergantungan**. Kalau `title` berubah, seluruh render function komponen itu jalan lagi — bukan hanya `{{ title }}`.
- **Granularitas Vue adalah komponen, bukan ekspresi.** Vue membandingkan vnode per komponen. Beda dengan Solid/Svelte yang mengikat per ekspresi, Vue harus membuat ulang *seluruh subtree vnode* komponen lalu mengdiff-nya. Karena itu men-*split* komponen jadi dua bisa memperbaiki *atau* memperburuk performa (lihat A.5).
- **Update di-batch**. Mutasi sinkron serentak tidak langsung menyentuh DOM; Vue menumpuknya lalu menjalankannya pada *next tick* (detail `nextTick` di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)). Menulis `el.textContent = …` di dalam loop reaktivitas tidak membuat Vue bekerja lebih cepat — ia hanya menambah pekerjaan.

```vue
<script setup>
import { ref, computed, nextTick } from 'vue'

const first = ref('Vue')
const last = ref('Knows')
const now = ref(0)

// computed: hanya dihitung ulang saat first/last berubah,
// hasilnya dipakai di template → dependensi render = `full`
const full = computed(() => `${first.value} ${last.value}`)

// method: dievaluasi SETIAP render, berapa pun yang berubah
const stamp() {
  return `render ke-${++now.value} pada ${new Date().toISOString()}`
}

async function retype() {
  // 100 mutasi → hanya 1 patch (batching), bukan 100
  for (let i = 0; i < 100; i++) first.value = `Vue ${i}`
  await nextTick()
  // DOM sudah sinkron di sini
}
</script>

<template>
  <p>{{ full }}</p>
  <p>{{ stamp() }}</p>
  <button @click="retype">ketik 100x</button>
</template>
```

### A.2 Kapan Vue memutuskan menyusun ulang

Aturan operasionalnya sederhana:

<table>
<thead>
  <tr>
    <th>
      Pemicu
    </th>
    
    <th>
      Terjadi pada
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
        ref.value = nilaiBaru
      </code>
    </td>
    
    <td>
      semua effect yang membaca <code>
        .value
      </code>
      
       itu
    </td>
    
    <td>
      primitif: perbandingan <code>
        Object.is
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      mutasi properti objek reactive
    </td>
    
    <td>
      effect yang membaca properti itu
    </td>
    
    <td>
      lewat proxy trap <code>
        set
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      prop anak berubah
    </td>
    
    <td>
      <strong>
        anak
      </strong>
      
       re-render; parent <strong>
        tidak
      </strong>
    </td>
    
    <td>
      lihat <em>
        Props Stability
      </em>
      
       di B/<code>
        vue-transitions
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        computed
      </code>
      
       menghasilkan nilai <strong>
        berbeda
      </strong>
      
       (Vue 3.4+)
    </td>
    
    <td>
      effect yang membaca computed itu
    </td>
    
    <td>
      nilai sama → tidak memicu apa pun
    </td>
  </tr>
  
  <tr>
    <td>
      state berubah tapi <strong>
        tidak pernah dibaca
      </strong>
      
       saat render
    </td>
    
    <td>
      tidak ada
    </td>
    
    <td>
      dependensi tak terkumpul = tidak ada efek
    </td>
  </tr>
</tbody>
</table>

Vue 3.4+ menambah *computed stability*: `computed` hanya memicu effect bila **nilai hasilnya** berubah — bukan bila input berubah. Ini menutup banyak update sia-sia secara gratis, *kecuali* computed mengembalikan object literal baru setiap kali (kasusnya harus diperbaiki manual, contoh di D.4).

### A.3 Biaya reaktivitas yang dalam (deep proxy)

Reaktivitas Vue **deep by default**: setiap akses properti melewati *proxy trap* yang melakukan dependency tracking. Dokumentasi menyebut ini menjadi terasa saat satu render **membaca 100.000+ properti** — misal array besar berisi object bersarang. Sebelum angka itu tercapai, deep reaktivitas hampir selalu bukan masalahnya; **jumlah node DOM** jauh lebih sering jadi biaya utama (bagian E).

Tiga fakta yang berguna saat menyusun anggaran:

- `ref(obj)` memanggil `reactive()` untuk nilai non-primitif → seluruh objek dibungkus proxy, termasuk yang tidak pernah dibaca (lihat [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
- Membaca properti yang tidak pernah di-*track* tetap murah; **menulis** ke properti dalam struktur besar memicu `trigger` pada semua subscriber-nya.
- Untuk data besar yang tidak berubah (daftar statis, hasil API yang di-*cache*), `shallowRef`/`markRaw` memangkas seluruh biaya itu (bagian D).

```vue
<script setup>
import { ref, shallowRef, onRenderTracked, onRenderTriggered } from 'vue'

// 10.000 row, tiap row punya objek meta bersarang
const rows = shallowRef(
  Array.from({ length: 10_000 }, (_, i) => ({
    id: i,
    meta: { label: `Row ${i}`, tags: ['a', 'b'] },
  })),
)
const filter = ref('')

// Debug render — hanya berguna di dev, tidak di produksi
const trace = ref([])
onRenderTracked((e) => trace.value.push(['track', e.key]))
onRenderTriggered((e) => trace.value.push(['trigger', e.key]))

// shallowRef: mengganti .value memicu render…
function refresh() {
  rows.value = rows.value.map((r) => ({ ...r }))
}
// …tapi begini TIDAK memicu apa pun (tidak ada triggerRef):
function silentlyBreak() {
  rows.value[0].meta.label = 'diubah tanpa trigger'
}
</script>

<template>
  <input v-model="filter">
  <button @click="refresh">refresh (trigger)</button>
  <button @click="silentlyBreak">mutasi (no trigger)</button>
  <p>jejak reaktivitas: {{ trace.length }}</p>
</template>
```

Aktifkan marker performa Vue di Chrome DevTools dengan `app.config.performance = true` (di Nuxt: `vue: { config: { performance: true } }` di `nuxt.config.ts`), lalu lihat timeline *Performance* DevTools — detail alat di [vue-debugging](/concepts/learning/vue-debugging).

### A.4 "Misoptimization": empat pola optimasi yang salah sasaran

Dokumentasi Vue menekankan: sebelum mengoptimasi, ukur. Empat jebakan paling umum:

1. **Mengoptimasi list 50 item.** `v-memo`/virtual list dirancang untuk list ribuan; di list pendek biaya memoisasinya melebihi manfaatnya.
2. **Menambah abstraksi komponen demi "performa".** *Component instances jauh lebih mahal daripada node DOM biasa*. Di list 100 item, menghapus satu wrapper tak berisi bisa memangkas ratusan instance komponen — sebaliknya, menambah renderless component justru menambah biaya.
3. **Menyusun ulang komponen menjadi fragment kecil tanpa data.** Split hanya bermakna bila **sebagian besar** subtree tidak berubah saat state tertentu berubah (lihat *Props Stability* di B dan `vue-transitions`).
4. **Mengukur di dev server.** Development build Vue jauh lebih lambat karena assertion dev aktif. Ukurlah produksi (`nuxt build && nuxt preview`) untuk update, dan PageSpeed Insights/WebPageTest untuk load (H).

### A.5 Props stability: biaya update yang menular ke anak

Dokumentasi *Performance* memakai istilah **Props Stability**: anak komponen hanya di-update bila **salah satu prop-nya berubah**. Kalau parent meneruskan `activeId` lalu anak yang menghitung `item.id === activeId`, maka **setiap** perubahan `activeId` memaksa **semua** anak di list ikut render ulang — padahal hanya segelintir yang statusnya berubah.

```vue
<!-- app/components/TopicRow.vue -->
<script setup lang="ts">
const props = defineProps<{ id: string; title: string; active?: boolean }>()
// `active` sudah dihitung parent → 99% baris tidak pernah re-render
</script>

<template>
  <li class="row" :class="{ active: props.active }">{{ props.title }}</li>
</template>
```

```vue
<!-- app/pages/chat.vue -->
<script setup>
import { ref, computed } from 'vue'
import TopicRow from '~/components/TopicRow.vue'

const topics = ref([{ slug: 'a', title: 'A' }, { slug: 'b', title: 'B' }])
const activeId = ref('')

// SALAH: <TopicRow :active-id="activeId" /> → semua row re-render tiap klik
// BENAR: komputasikan di parent, kirim boolean yang sering tidak berubah
const rows = computed(() =>
  topics.value.map((t) => ({ ...t, active: t.slug === activeId.value })),
)
</script>

<template>
  <ul>
    <TopicRow
      v-for="row in rows"
      :key="row.slug"
      :id="row.slug"
      :title="row.title"
      :active="row.active"
      @click="activeId = row.slug"
    />
  </ul>
</template>
```

Prinsip yang sama berlaku juga untuk objek: jangan mengirim objek baru tiap render bila isinya sama (`() => ({ a: 1 })` di binding props), dan jangan menaruh fungsi baru di `:prop` untuk anak yang mahal — keduanya membuat prop *secara teknis* berubah setiap render (pola yang sama muncul di Pitfall #3 dan pada catatan `customRef` di D.1).

## B. Optimasi Level Compiler: Kenapa Template Biasanya Cukup

### B.1 Compiler-informed virtual DOM

Rekonsiliasi vDOM React murni *runtime*: tidak ada asumsi, semua vnode dibuat ulang tiap render, semua props di-diff. Vue mengontrol **compiler sekaligus runtime**, sehingga bisa menanam petunjuk statis ke kode hasil kompilasi — pendekatan yang disebut **Compiler-Informed Virtual DOM**. Empat optimasi utama:

<table>
<thead>
  <tr>
    <th>
      Optimasi
    </th>
    
    <th>
      Apa yang dilakukan
    </th>
    
    <th>
      Efek saat update
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Cache static / static hoisting
      </strong>
    </td>
    
    <td>
      vnode tanpa binding dinamis dibuat sekali, disimpan, dipakai ulang; rangkaian static panjang dipadatkan jadi satu <em>
        static vnode
      </em>
      
       yang dipasang via <code>
        innerHTML
      </code>
    </td>
    
    <td>
      node static <strong>
        tidak didiff sama sekali
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Patch flags
      </strong>
    </td>
    
    <td>
      tipe update tiap elemen dikodekan sebagai angka pada pemanggilan pembuatan vnode (<code>
        2 /* CLASS */
      </code>
      
      , dst.)
    </td>
    
    <td>
      runtime hanya cek flag dengan bitwise — kerja minimum
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Tree flattening / block
      </strong>
    </td>
    
    <td>
      tiap <em>
        block
      </em>
      
       (bagian template berstruktur stabil) menyimpan array <strong>
        keturunan dinamis saja
      </strong>
      
      , bukan seluruh pohon
    </td>
    
    <td>
      traversi hanya node dinamis
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        <code>
          v-if
        </code>
        
         / <code>
          v-for
        </code>
        
         sebagai block baru
      </strong>
    </td>
    
    <td>
      cabang yang tidak aktif <strong>
        tidak pernah dibuat
      </strong>
      
       menjadi vnode
    </td>
    
    <td>
      tidak ada vnode dari cabang mati; struktur parent tetap stabil
    </td>
  </tr>
</tbody>
</table>

Konsekuensi praktisnya: **<script setup> + template biasanya sudah optimal**. Sebagian besar "tips performa Vue" yang beredar di internet (mis. "jangan pakai `v-for` bersama `v-if`", "bungkus elemen statis") sudah ditangani compiler. Yang tersisa untuk developer hanyalah keputusan *struktural*: apa yang di-memo, kapan data dibuat dangkal, kapan list dipotong, berapa banyak JS yang dikirim.

```vue
<script setup>
// Semua elemen di bawah ini menghasilkan patch flag berbeda —
// periksa sendiri lewat Template Explorer (vuejs.org/play → "Render Function")
import { ref } from 'vue'

const active = ref(true)
const id = ref('card-1')
const dynamic = ref('teks')
</script>

<template>
  <!-- static: di-hoisting, tidak pernah di-diff -->
  <div class="card">
    <header>Judul Tetap</header>

    <!-- patch flag CLASS saja -->
    <div :class="{ active }">…</div>

    <!-- patch flag TEXT saja -->
    <p>{{ dynamic }}</p>

    <!-- patch flag PROPS (id) saja -->
    <section :id="id">…</section>

    <!-- v-if = block baru; cabang mati tidak dibuat vnode -->
    <aside v-if="active">panel aktif</aside>
    <aside v-else>panel idle</aside>
  </div>
</template>
```

### B.2 `v-once` — render sekali, abaikan semua update

Dari [API Built-in Directives](https://vuejs.org/api/built-in-directives.html#v-once): `v-once` merender elemen/komponen **sekali**; pada re-render berikutnya subtree itu dianggap konten static dan **dilewati selamanya**. Tidak butuh expression.

```vue
<script setup>
import { ref } from 'vue'

const msg = ref('Pesan awal')
const live = ref(0)
// msg tidak akan pernah tampil lagi di layar walau nilainya berubah
</script>

<template>
  <p v-once>{{ msg }}</p>
  <p>{{ live }}</p>
  <button @click="(msg = 'diubah', live++)">ubah keduanya</button>
</template>
```

**Kapan berguna**: konten yang memang tidak berubah setelah mount — header statis, aturan lisensi, timestamp sekali-baca, konten dari CMS yang sudah di-snapshot.
**Bahaya stale**: `v-once` pada subtree yang berisi binding dinamis = data di layar **tidak akan pernah sinkron lagi**, tanpa error apa pun. Ini bug sunyi yang paling sering muncul. Aturan praktis: bila ada keraguan sedikit pun apakah data akan berubah, jangan pakai `v-once` — pakai `v-memo` dengan dep eksplisit (C) atau perbaiki struktur data.

Karena `v-once` juga berguna untuk menghindari *mismatch* hydration, padanannya di Nuxt biasanya `<ClientOnly>` / konten yang memang sama di server dan client — lihat [async-components](/concepts/learning/async-components) bagian Catatan Nuxt.

### B.3 Kapan compiler TIDAK cukup

Compiler hanya tahu **struktur template**, bukan **seberapa sering** nilai berubah. Ia tidak bisa menebak bahwa `selected` akan berubah 60 kali per detik saat user menggeser list 5.000 baris. Di situlah `v-memo` (C), `shallowRef` (D), dan virtualisasi (E) masuk — semuanya adalah *keputusan runtime* yang harus dibuat developer.

## C. `v-memo`: Memoisasi Sub-tree (roadmap #71)

### C.1 Sintaks dan cara kerja

Dari [API `v-memo`](https://vuejs.org/api/built-in-directives.html#v-memo): directive ini **hanya tersedia di Vue 3.2+**, mengharapkan **array bertetap panjang** berisi nilai dependensi, dan dapat dipakai pada elemen maupun komponen.

Aturan kerjanya presisi:

- Saat komponen re-render, Vue membandingkan **setiap isi array** dengan versi render sebelumnya.
- **Semua isi sama** → update untuk seluruh sub-tree **dilewati**. Bahkan pembuatan VNode-nya pun dilewati — vnode hasil memoisasi dipakai ulang.
- **Ada satu pun yang beda** → sub-tree di-render normal (dan memo diperbarui).
- `v-memo="[]"` (array kosong) **secara fungsional sama dengan v-once**.

```vue
<script setup>
import { ref } from 'vue'

const selected = ref(null)
const items = ref(
  Array.from({ length: 5000 }, (_, i) => ({ id: i, name: `Item ${i}` })),
)
</script>

<template>
  <!-- Row hanya di-render ulang bila status selected-nya BERUBAH.
       Mengklik item yang sudah sama selected-nya tidak menghasilkan
       vnode baru untuk 4.999 row lainnya. -->
  <div
    v-for="item in items"
    :key="item.id"
    v-memo="[item.id === selected]"
    class="row"
    :class="{ active: item.id === selected }"
    @click="selected = item.id"
  >
    <strong>{{ item.id }}</strong> — {{ item.name }}
  </div>
</template>
```

### C.2 Syarat pemakaian bersama `v-for`

Dokumentasi memberi **peringatan keras**: saat memakai `v-memo` dengan `v-for`, keduanya **harus berada di elemen yang sama** — `v-memo` **tidak bekerja di dalam v-for** (yaitu menaruhnya pada anak-anak `v-for` tidak memberi efek yang diinginkan).

```vue
<script setup>
import { ref } from 'vue'
const selected = ref(1)
const list = ref([{ id: 1 }, { id: 2 }, { id: 3 }])
</script>

<template>
  <!-- BENAR: satu elemen membawa v-for + v-memo + :key -->
  <li v-for="item in list" :key="item.id" v-memo="[item.id === selected]">
    {{ item.id }}
  </li>

  <!-- SALAH: v-memo di anak → tidak mememo baris -->
  <ul>
    <li v-for="item in list" :key="item.id">
      <span v-memo="[item.id === selected]">{{ item.id }}</span>
    </li>
  </ul>
</template>
```

Dua catatan pelengkap yang sering ditanya:

- **item.id tidak perlu dimasukkan ke array dependensi.** Vue sudah menyimpulkannya dari `:key` baris itu, karena `key` adalah bagian dari identitas vnode.
- **Beri :key yang stabil.** Tanpa `key`, Vue memakai indeks sebagai identitas — ketika list disaring/diurutkan ulang, "baris ke-3" berubah isi total tetapi dianggap sama oleh memo → **update salah yang tertinggal (stale)**. `:key` dari data adalah prasyarat kebenaran `v-memo`.

### C.3 Kapan `v-memo` TIDAK membantu (dan kapan justru merugikan)

Poin yang paling sering disalahpahami: **array dependensi dibuat ulang sebagai objek/array baru setiap render — dan itu tidak masalah**. Yang dibandingkan Vue adalah **isi** array, bukan identitas referensinya. Jadi `v-memo="[query, tab]"` tetap bekerja meski `[query, tab]` adalah array baru tiap render.

Yang mahal justru kebalikannya:

<table>
<thead>
  <tr>
    <th>
      Skenario
    </th>
    
    <th>
      Hasil
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Deps jarang berubah, list panjang
    </td>
    
    <td>
      <strong>
        membantu
      </strong>
      
       — sebagian besar render diskip total
    </td>
  </tr>
  
  <tr>
    <td>
      Deps berubah <strong>
        sangat sering
      </strong>
      
       (mis. <code>
        v-memo="[scrollTop]"
      </code>
      
      , <code>
        v-memo="[now]"
      </code>
      
      )
    </td>
    
    <td>
      <strong>
        merugikan
      </strong>
      
       — memo selalu "bocor", plus biaya membangun array + perbandingan tiap render
    </td>
  </tr>
  
  <tr>
    <td>
      Deps berisi object/array baru dengan isi sama
    </td>
    
    <td>
      tetap <strong>
        oke
      </strong>
      
       (perbandingan isi), asal tidak ada <code>
        Object.is
      </code>
      
       pada nilai berbeda identitas… maka jangan taruh object mentah yang selalu baru dan ingin dibedakan
    </td>
  </tr>
  
  <tr>
    <td>
      List pendek (<±100 item)
    </td>
    
    <td>
      <strong>
        netral/negatif
      </strong>
      
       — biaya overhead > manfaat
    </td>
  </tr>
  
  <tr>
    <td>
      Deps salah (lupa <code>
        item.flag
      </code>
      
      , urutan berubah)
    </td>
    
    <td>
      <strong>
        bug stale
      </strong>
      
       — lihat Pitfall #3
    </td>
  </tr>
</tbody>
</table>

Dokumentasi menyebut `v-memo` sebagai *"solely for micro optimizations in performance-critical scenarios and should be rarely needed"* — gunakan hanya setelah pengukuran menunjukkan list itu memang jadi bottleneck.

### C.4 Perbandingan konseptual dengan `React.memo`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        React.memo
      </code>
      
       (React)
    </th>
    
    <th>
      <code>
        v-memo
      </code>
      
       (Vue)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Bentuk
    </td>
    
    <td>
      HOC/wrapper pada komponen: <code>
        memo(Component)
      </code>
    </td>
    
    <td>
      directive pada elemen/komponen dalam template
    </td>
  </tr>
  
  <tr>
    <td>
      Yang diskip
    </td>
    
    <td>
      seluruh <em>
        re-render komponen child
      </em>
      
       (props di-shallow-compare)
    </td>
    
    <td>
      seluruh <em>
        sub-tree elemen
      </em>
      
       (isi array dependensi di-shallow-compare)
    </td>
  </tr>
  
  <tr>
    <td>
      Granularitas
    </td>
    
    <td>
      per komponen
    </td>
    
    <td>
      per elemen — <strong>
        tidak perlu membuat komponen hanya untuk memoisasi
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Default deps
    </td>
    
    <td>
      semua props (shallow)
    </td>
    
    <td>
      array eksplisit yang kamu tulis
    </td>
  </tr>
  
  <tr>
    <td>
      Perbandingan
    </td>
    
    <td>
      <code>
        Object.is
      </code>
      
       per prop
    </td>
    
    <td>
      per elemen array, shallow
    </td>
  </tr>
  
  <tr>
    <td>
      Jebakan klasik
    </td>
    
    <td>
      object/function prop baru tiap render → memo tidak pernah aktif
    </td>
    
    <td>
      deps salah / key index → update tertinggal
    </td>
  </tr>
  
  <tr>
    <td>
      Analogi Vue terdekat
    </td>
    
    <td>
      pembungkus komponen anak + <code>
        :props-stable
      </code>
    </td>
    
    <td>
      <code>
        v-memo
      </code>
      
       (lebih murah, tanpa overhead komponen)
    </td>
  </tr>
</tbody>
</table>

Intuisi yang tepat: `v-memo` adalah *React.memo tanpa harus memecah template menjadi komponen*. Karena komponen lebih mahal dari node DOM (A.4), dalam Vue lebih hemat memoisasi di level elemen.

## D. Biaya Reaktivitas dan Pilihan API

### D.1 Tabel pilihan API reaktivitas

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Seberapa dalam
    </th>
    
    <th>
      Kapan pakai
    </th>
    
    <th>
      Biaya
    </th>
    
    <th>
      Jebakan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        ref(initial)
      </code>
    </td>
    
    <td>
      <strong>
        dalam
      </strong>
      
       (objek dibungkus <code>
        reactive
      </code>
      
      )
    </td>
    
    <td>
      default untuk semua state; primitif & object kecil-sedang
    </td>
    
    <td>
      proxy trap per akses; <code>
        trigger
      </code>
      
       per tulis
    </td>
    
    <td>
      destructure memutus reaktivitas; membawa ref ke dalam <code>
        reactive
      </code>
      
       → unwrap otomatis
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shallowRef(initial)
      </code>
    </td>
    
    <td>
      <strong>
        dangkal
      </strong>
      
       — hanya <code>
        .value
      </code>
    </td>
    
    <td>
      struktur besar yang <strong>
        diganti utuh
      </strong>
      
      , atau di-manage pustaka luar (chart, editor, virtual list)
    </td>
    
    <td>
      sangat murah: tanpa proxy bersarang
    </td>
    
    <td>
      mutasi nested <strong>
        tidak memicu apa pun
      </strong>
      
       → wajib <code>
        triggerRef()
      </code>
      
       atau ganti <code>
        .value
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shallowReactive(obj)
      </code>
    </td>
    
    <td>
      <strong>
        dangkal
      </strong>
      
       — properti root saja
    </td>
    
    <td>
      state root komponen yang berisi objek berat
    </td>
    
    <td>
      murah untuk root; nested bebas
    </td>
    
    <td>
      <code>
        ref
      </code>
      
       di dalamnya <strong>
        tidak auto-unwrap
      </strong>
      
      ; jangan bersarang di dalam <code>
        reactive
      </code>
      
       (pohon reaktivitas jadi tak konsisten)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        reactive(obj)
      </code>
    </td>
    
    <td>
      <strong>
        dalam
      </strong>
    </td>
    
    <td>
      objek kecil yang sering di-mutasi nested
    </td>
    
    <td>
      sama dengan <code>
        ref
      </code>
      
       untuk objek
    </td>
    
    <td>
      tidak bisa menampung primitif; referensi tidak boleh diganti; tidak ramah destructure
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        markRaw(obj)
      </code>
    </td>
    
    <td>
      <strong>
        tanpa proxy sama sekali
      </strong>
    </td>
    
    <td>
      instance class pihak ketiga, objek yang tidak pernah jadi state reaktif
    </td>
    
    <td>
      nol
    </td>
    
    <td>
      opt-out hanya di root; nested yang tidak di-mark tetap diproxy → <em>
        identity hazard
      </em>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toRaw(proxy)
      </code>
    </td>
    
    <td>
      kembali ke objek asli
    </td>
    
    <td>
      baca/tulis <strong>
        tanpa
      </strong>
      
       tracking/trigger (sekali pakai)
    </td>
    
    <td>
      lepas dari tracking
    </td>
    
    <td>
      jangan menyimpan referensi asli secara persisten
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        customRef(fn)
      </code>
    </td>
    
    <td>
      kamu yang tentukan <code>
        track
      </code>
      
      /<code>
        trigger
      </code>
    </td>
    
    <td>
      ref ber-debounce/kontrol khusus
    </td>
    
    <td>
      sesuai implementasi
    </td>
    
    <td>
      getter yang mengembalikan object baru tiap kali → prop child tidak stabil
    </td>
  </tr>
</tbody>
</table>

Contoh `customRef` — pola resmi dari dokumentasi untuk membatasi laju update (dipakai untuk input pencarian yang memicu render mahal):

```vue
<script setup>
import { customRef } from 'vue'

function useDebouncedRef(value, delay = 200) {
  let timeout
  return customRef((track, trigger) => ({
    get() {
      track() // daftarkan pembaca sebagai dependensi
      return value
    },
    set(newValue) {
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        value = newValue
        trigger() // baru di sini effect diberitahu
      }, delay)
    },
  }))
}

const text = useDebouncedRef('hello', 250)
// catatan dokumentasi: jangan mengembalikan object baru dari getter
// bila ref ini diteruskan sebagai props ke child — prop dianggap selalu berubah
</script>

<template>
  <input v-model="text">
  <p>{{ text }}</p>
</template>
```

### D.2 `ref` vs `shallowRef`: pola kerja yang benar

```vue
<script setup>
import { ref, shallowRef, triggerRef, watchEffect } from 'vue'

// --- A. shallowRef: ganti seluruh .value (cara termudah & aman) ---
const members = shallowRef([
  { id: 1, name: 'A' },
  { id: 2, name: 'B' },
])

function rename(id, name) {
  // SALAH (diam): members.value.find(m => m.id === id).name = name
  // BENAR: bangun ulang, ganti root
  members.value = members.value.map((m) => (m.id === id ? { ...m, name } : m))
}

// --- B. mutasi dalam-dalam setelah data lama, lalu beritahu Vue ---
const cache = shallowRef(null)
watchEffect(() => {
  console.log('row pertama:', cache.value?.[0]?.name)
})

function load(data) {
  cache.value = data // memicu render
}
function patchInPlace() {
  if (!cache.value) return
  cache.value[0].name = 'Dipatch' // TIDAK memicu
  triggerRef(cache) // ← wajib: paksa dependensi cache terpicu
}

// --- C. markRaw untuk objek yang tidak boleh ikut reaktivitas ---
import { markRaw, reactive } from 'vue'
const chartLibrary = markRaw({
  render(el) { /* objek pihak ketiga berat */ },
})
const state = reactive({ chart: chartLibrary })
// state.chart TIDAK akan pernah jadi proxy → akses cepat
</script>

<template>
  <button @click="rename(1, 'AA')">rename A</button>
  <button @click="patchInPlace">patch in place</button>
  <ul>
    <li v-for="m in members" :key="m.id">{{ m.name }}</li>
  </ul>
</template>
```

Aturan pemasangan dari dokumentasi: **shallowReactive hanya untuk state root komponen** — jangan menaruhnya di dalam `reactive` yang dalam, karena itu menciptakan pohon dengan perilaku reaktivitas campur yang sulit di-debug.

### D.3 `computed` vs method vs `watch`

```vue
<script setup>
import { ref, computed, watch, watchEffect } from 'vue'

const items = ref([{ id: 1, done: false }, { id: 2, done: true }])
const query = ref('')

// computed: CACHED. Dihitung ulang hanya saat items/query berubah.
// Dipakai 5x di template → tetap 1 hitungan.
const filtered = computed(() =>
  items.value.filter((i) => String(i.id).includes(query.value)),
)

// method: dihitung ulang SETIAP render komponen, walau tak ada yang berubah.
// OK untuk operasi murah; mahal bila di dalamnya ada sort/filter ribuan baris.
function filteredNow() {
  return items.value.filter((i) => String(i.id).includes(query.value))
}

// watch: side effect terhadap sumber eksplisit (lazy, tidak jalan saat mount)
watch(query, (q, old) => {
  console.log('query berubah', old, '→', q)
  // …batalin request lama, sync ke URL, dll.
})

// watchEffect: jalan SEGERA + track semua yang dibaca saat eksekusi sinkron
watchEffect(() => {
  document.title = `Hasil: ${filtered.value.length}`
})
</script>

<template>
  <input v-model="query">
  <p>{{ filtered.length }} / {{ filteredNow().length }}</p>
</template>
```

Poin kritis terkait performa (dari dokumentasi *Performance*):

- **Computed stability (Vue 3.4+)**: computed hanya memicu effect bila **hasilnya berubah**. `count % 2 === 0` yang tetap `true` tidak memicu apa pun walau `count` naik.
- **Tetapi** computed yang mengembalikan object baru selalu dianggap berbeda. Solusinya: bandingkan lalu kembalikan nilai lama.

```js
const computedObj = computed((oldValue) => {
  const newValue = { isEven: count.value % 2 === 0 }
  // hitung dulu supaya dependensi terkumpul di setiap run,
  // baru bandingkan — kalau sama, kembalikan objek lama
  if (oldValue && oldValue.isEven === newValue.isEven) return oldValue
  return newValue
})
```

- **computed tidak boleh punya side effect.** Ia dinilai ulang saat dibaca oleh effect lain; efek samping (menulis state lain, fetch, `console.log`) bisa menimbulkan re-run tak terduga dan render loop (Pitfall #6).

### D.4 `watch` vs `watchEffect`

Keduanya menjalankan side effect reaktif; perbedaannya **cara dependensi dikumpulkan**:

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      <code>
        watch(source, cb)
      </code>
    </th>
    
    <th>
      <code>
        watchEffect(cb)
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Dependensi
    </td>
    
    <td>
      <strong>
        eksplisit
      </strong>
      
       — hanya <code>
        source
      </code>
      
       yang kamu sebut; isi callback <strong>
        tidak
      </strong>
      
       di-track
    </td>
    
    <td>
      <strong>
        otomatis
      </strong>
      
       — semua yang dibaca selama eksekusi sinkron
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan jalan pertama
    </td>
    
    <td>
      lazy; <code>
        immediate: true
      </code>
      
       untuk jalan saat mount
    </td>
    
    <td>
      <strong>
        selalu segera
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Nilai lama
    </td>
    
    <td>
      tersedia (<code>
        newVal
      </code>
      
      , <code>
        oldVal
      </code>
      
      )
    </td>
    
    <td>
      tidak ada
    </td>
  </tr>
  
  <tr>
    <td>
      Kontrol presisi
    </td>
    
    <td>
      tinggi — trigger hanya saat sumber berubah
    </td>
    
    <td>
      lebih longgar
    </td>
  </tr>
  
  <tr>
    <td>
      Performa
    </td>
    
    <td>
      hemat bila dependensi sedikit dan diketahui
    </td>
    
    <td>
      bisa lebih hemat daripada <code>
        deep: true
      </code>
      
       karena hanya track yang dipakai
    </td>
  </tr>
  
  <tr>
    <td>
      Kelemahan
    </td>
    
    <td>
      daftar dependensi harus dirawat manual
    </td>
    
    <td>
      pada callback <code>
        async
      </code>
      
      , <strong>
        hanya yang dibaca sebelum <code>
          await
        </code>
        
         pertama
      </strong>
      
       yang di-track
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup>
import { ref, watch, watchEffect, onWatcherCleanup } from 'vue'

const todoId = ref(1)
const data = ref(null)

// watch: dependensi eksplisit + immediate + cleanup request basi
watch(
  todoId,
  async (id) => {
    const controller = new AbortController()
    const res = await fetch(`/api/todos/${id}`, { signal: controller.signal })
    data.value = await res.json()
    onWatcherCleanup(() => controller.abort()) // Vue 3.5+, dipanggil sinkron
  },
  { immediate: true },
)

// watchEffect: setara, dependensi dipetakan otomatis
watchEffect(async () => {
  const res = await fetch(`/api/todos/${todoId.value}`)
  data.value = await res.json() // hanya todoId.value sebelum await yang di-track
})

// flush: 'post' → setelah DOM diperbarui (aman bila menyentuh DOM)
// flush: 'sync' → per mutasi, TANPA batching → hindari untuk array
const scrollTop = ref(0)
watch(scrollTop, (v) => console.log('sinkron tiap perubahan', v), { flush: 'sync' })
</script>

<template>
  <button @click="todoId++">todo berikutnya</button>
  <pre>{{ data }}</pre>
</template>
```

Watcher yang dibuat **sinkron di dalam setup()/<script setup>** otomatis berhenti saat komponen unmount. Watcher yang dibuat di dalam callback asinkron (`setTimeout`, `await`) **tidak** ikut terikat komponen dan harus dihentikan manual — pola ini dibahas lengkap di [composition-api](/concepts/learning/composition-api) dan [lifecycle-hooks](/concepts/learning/lifecycle-hooks).

### D.5 `triggerRef` dan `effectScope`

- **triggerRef(shallowRef)** — memaksa semua effect yang bergantung pada shallow ref itu berjalan. Satu-satunya cara memicu update setelah mutasi nested yang tidak mengganti root (contoh di D.2B). Tidak diperlukan untuk `ref` biasa.
- **effectScope(detached?)** — membuat lingkup yang **menangkap semua computed & watcher** yang dibuat di dalamnya, lalu menghentikan semuanya sekaligus dengan `scope.stop()`. Interface: `scope.run(fn)`, `scope.stop()`.
- **getCurrentScope()** / **onScopeDispose(fn)** — `onScopeDispose` adalah pengganti `onUnmounted` yang **tidak terikat komponen**, cocok untuk composable yang dipakai di luar komponen. Tanpa scope aktif, ia melempar warning (bisa ditekan dengan argumen kedua `true` pada Vue 3.5+).

```js
import { effectScope, computed, watch, onScopeDispose, getCurrentScope } from 'vue'

const scope = effectScope() // detached: tidak ikut scope induk
scope.run(() => {
  const doubled = computed(() => counter.value * 2)
  watch(doubled, () => console.log(doubled.value))
  watchEffect(() => console.log('Count:', doubled.value))
  onScopeDispose(() => console.log('dibersihkan bersama scope'))
})

scope.stop() // semua effect di atas berhenti sekaligus

// Di <script setup>, setup() sendiri sudah berjalan di dalam effect scope,
// jadi watcher/computed dibuat di top-level ikut auto-stop saat unmount.
console.log(getCurrentScope() !== undefined)
```

Penggunaan nyata: composable yang membuat puluhan watcher (mis. pemetaan papan tulis, sinkronisasi banyak sumber), atau saat kamu membangun "aplikasi dalam komponen" yang hidup/mati tanpa unmount komponen Vue.

## E. List Besar: Virtual List, CSS, dan Pemotongan (roadmap #71)

### E.1 Masalahnya: O(n) di DOM, bukan di JavaScript

Dokumentasi Vue menyebut list besar sebagai **salah satu masalah performa paling umum di semua aplikasi frontend**: berapa pun cepatnya framework, merender ribuan item tetap lambat karena **jumlah node DOM yang harus ditangani browser**. Setiap baris yang ditambahkan membawa:

- pembuatan vnode + patch (CPU utama Vue),
- elemen DOM nyata (memori + style/layout),
- listener & observer per baris,
- dan bila pakai animasi per item, biaya layout ulang lagi (E.5).

Karena layar hanya menampilkan beberapa baris, strategi utamanya adalah **jangan merender sisanya**.

### E.2 Windowing / virtual list: konsep dan implementasi ringkas

Tiga konsep inti:

1. **Fixed height** — setiap baris punya tinggi `ROW_H` px yang diketahui. Tanpa ini, perlu pengukuran per baris (lebih mahal dan rapuh).
2. **Window (viewport slice)** — hanya baris di rentang `startIndex…endIndex` yang dirender, dihitung dari `scrollTop`: `startIndex = floor(scrollTop / ROW_H)`.
3. **Overscan** — beberapa baris tambahan di atas/bawah viewport agar tidak terlihat "kosong" saat scroll cepat (umumnya 3–6 baris).

Total tinggi container = `total * ROW_H` (dihitung dari **semua** data, walau yang dirender sedikit), sehingga scrollbar tetap akurat.

```vue
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const ROW_H = 44
const OVERSCAN = 6

const rows = ref(
  Array.from({ length: 50_000 }, (_, i) => ({
    id: i,
    title: `Riwayat #${i}`,
    body: `Isi baris ke-${i}`,
  })),
)

const viewportH = ref(480)
const scrollTop = ref(0)
let el = ref(null)

function onScroll() {
  scrollTop.value = el.value.scrollTop
}
function onResize(entries) {
  viewportH.value = entries[0].contentRect.height
}

let ro
onMounted(() => {
  ro = new ResizeObserver(onResize)
  ro.observe(el.value)
})
onUnmounted(() => ro?.disconnect())

const startIndex = computed(() =>
  Math.max(0, Math.floor(scrollTop.value / ROW_H) - OVERSCAN),
)
const endIndex = computed(() =>
  Math.min(
    rows.value.length,
    Math.ceil((scrollTop.value + viewportH.value) / ROW_H) + OVERSCAN,
  ),
)
const visible = computed(() => rows.value.slice(startIndex.value, endIndex.value))
const offsetY = computed(() => startIndex.value * ROW_H)
const totalH = computed(() => rows.value.length * ROW_H)

function jumpTo(id) {
  // programatik: set scrollTop → onScroll memperbarui window
  el.value.scrollTop = id * ROW_H
}
</script>

<template>
  <div ref="el" class="viewport" @scroll.passive="onScroll">
    <div :style="{ height: totalH + 'px', position: 'relative' }">
      <div :style="{ transform: `translateY(${offsetY}px)` }">
        <div
          v-for="row in visible"
          :key="row.id"
          class="row"
          :style="{ height: ROW_H + 'px' }"
        >
          {{ row.title }} — {{ row.body }}
        </div>
      </div>
    </div>
  </div>
  <button @click="jumpTo(42_000)">lompat ke baris 42000</button>
</template>

<style scoped>
.viewport {
  height: 480px;
  overflow-y: auto;
  contain: strict;
}
.row {
  box-sizing: border-box;
  border-bottom: 1px solid #e5e7eb;
}
</style>
```

Yang harus diperhatikan saat memakai pendekatan ini:

- **contentRect.height dari ResizeObserver**, bukan `window.onresize` — mengukur elemen tidak bisa lewat event resize jendela.
- **@scroll.passive** — listener pasif memberi tahu browser bahwa tidak akan ada `preventDefault()`, sehingga scrolling tidak menunggu JS.
- **Item tinggi variabel**: harus menyimpan tinggi tiap baris (cache pengukuran) atau memakai pustaka (`vue-virtual-scroller`, `vue-virtual-scroll-grid`, `vueuc/VVirtualList` — daftar resmi di dokumentasi Vue).
- **Komposisi dengan virtual list**: dengan windowing kecil, `v-memo` hampir tidak diperlukan (yang dirender memang sedikit); `v-memo` justru berguna bila kamu *tidak* memakai virtualisasi.

### E.3 `content-visibility: auto` — virtualisasi oleh browser

CSS punya mekanisme sejenis yang tidak butuh JavaScript:

```css
.row {
  content-visibility: auto; /* lewati layout & render saat offscreen */
  contain-intrinsic-size: auto 44px; /* perkiraan tinggi saat belum dirender */
}
```

`content-visibility: auto` membiarkan browser melewati *layout/style/paint* untuk subtree di luar viewport, sambil tetap mempertahankan semantik (a11y, find-in-page, anchor). `contain-intrinsic-size` mencegah tinggi scrollbar melompat saat baris belum pernah dirender. Kelebihan: nol JavaScript, kompatibel dengan `v-for` biasa. Kekurangan: **jumlah node DOM tetap penuh di memori**, dan perilaku di Firefox/Safari berbeda dari Chrome — untuk 50.000 baris, windowing (E.2) tetap lebih kuat. Pada daftar ratusan baris, `content-visibility` sering sudah cukup.

### E.4 Pagination, infinite scroll, dan chunked rendering

**Pagination / infinite scroll** mengurangi biaya dengan cara paling tua dan paling andal: hanya data yang dimuat yang dirender. Pola fetch-nya (page/limit, cursor, `load more`, dedup) dibahas di [data-fetching-patterns](/concepts/learning/data-fetching-patterns) bagian *Waterfall vs Paralel, Pagination, Optimistic UI* — halaman ini hanya menambahkan sisi render-nya: **render data yang sudah ada, jangan render yang belum**.

**Chunked rendering** memecah satu render besar menjadi beberapa frame agar *main thread* tetap bisa melayani input (relevan untuk INP):

```vue
<script setup>
import { ref, nextTick, onMounted, onUnmounted } from 'vue'

const rows = ref([])
let rafId = 0
let cancelled = false

async function renderChunked(source, perFrame = 200) {
  rows.value = []
  cancelled = false
  for (let i = 0; i < source.length; i += perFrame) {
    if (cancelled) return
    rows.value.push(...source.slice(i, i + perFrame))
    // beri jeda satu frame supaya browser bisa paint & terima input
    await nextTick()
    await new Promise((r) => {
      rafId = requestAnimationFrame(r)
    })
  }
}

onMounted(() => renderChunked(Array.from({ length: 20_000 }, (_, i) => ({ id: i }))))
onUnmounted(() => {
  cancelled = true
  cancelAnimationFrame(rafId)
})
</script>

<template>
  <p>{{ rows.length }} baris dirender berjenjang</p>
  <ul>
    <li v-for="r in rows" :key="r.id">{{ r.id }}</li>
  </ul>
</template>
```

Catatan: chunking menunda *selesai*-nya render, jadi **total** waktu bisa lebih lama — manfaatnya UX (UI tetap responsif), bukan kecepatan total. Untuk list yang benar-benar besar, virtualisasi (E.2) tetap jawabannya.

### E.5 Kenapa `<TransitionGroup>` / FLIP mahal di list besar

FLIP (*First, Last, Invert, Play*) bekerja dengan **mengukur posisi tiap item sebelum dan sesudah**, lalu membalik selisihnya dengan `transform`. Untuk N item yang berubah posisi, itu N pengukuran layout + N animasi komposit. Di list kecil terasa mulus; di list besar pengukuran layout-nya memicu *reflow* massal dan menumpuk puluhan animasi sekaligus — lihat analisis lengkap, alternatif per-item, dan angka praktisnya di [vue-transitions](/concepts/learning/vue-transitions) bagian **F. Animasi List Besar dan Performa**. Ringkasnya: animasikan **item yang terlihat saja**, dan jangan menggabungkan virtualisasi dengan `<TransitionGroup>` yang memindahkan banyak baris sekaligus.

## F. Rendering Budget: Menjaga Main Thread Bebas

### F.1 Anggaran satu frame

Layar 60 Hz memberi **±16,7 ms per frame** (90 Hz: ±11 ms; 120 Hz: ±8,3 ms). Dalam satu frame browser harus menjalankan JS (handler + render effect Vue), style, layout, paint, dan composite. Bila JS melewati batas itu, frame berikutnya terlewat → terasa *janky*. INP (H) adalah metrik lapangan yang persis mengukur ini.

Anggaran praktis: sisakan **≤ 4–5 ms** untuk JS per frame setelah kebutuhan browser. Artinya: satu update yang mempatch 5.000 baris + 10 watcher mendalam hampir pasti melanggar.

### F.2 Banyak watcher kecil vs satu `computed`

```vue
<script setup>
import { ref, computed, watch, watchEffect } from 'vue'

const orders = ref([])

// MAHAL: 4 watcher, masing-masing track & bandingkan, 4 callback per perubahan
const subtotal = ref(0)
const tax = ref(0)
const shipping = ref(0)
const grand = ref(0)
watch(orders, () => { subtotal.value = calcSubtotal(orders.value) })
watch(subtotal, () => { tax.value = subtotal.value * 0.11 })
watch([subtotal, tax], () => { shipping.value = subtotal.value > 100_000 ? 0 : 25_000 })
watch([subtotal, tax, shipping], () => { grand.value = subtotal.value + tax.value + shipping.value })

// HEMAT: satu graph computed — di-cache, hanya nilai berbeda yang memicu
const subtotal2 = computed(() => orders.value.reduce((s, o) => s + o.price * o.qty, 0))
const tax2 = computed(() => subtotal2.value * 0.11)
const shipping2 = computed(() => (subtotal2.value > 100_000 ? 0 : 25_000))
const grand2 = computed(() => subtotal2.value + tax2.value + shipping2.value)

// HEMAT LAGI: satu watchEffect untuk side effect tunggal
watchEffect(() => {
  document.title = `Total ${grand2.value}`
})

function calcSubtotal(list) {
  return list.reduce((s, o) => s + o.price * o.qty, 0)
}
</script>

<template>
  <p>Grand total: {{ grand2 }}</p>
</template>
```

Aturannya: **turunan data = computed** (ter-cache, deklaratif), **reaksi terhadap perubahan = watch/watchEffect**, dan **satu side effect = satu watcher**, bukan empat.

### F.3 Event handler yang berat

Event seperti `scroll`, `resize`, `pointermove`, dan `input` pada pencarian bisa berpuluh kali per detik. Tiga tingkat penanganan:

<table>
<thead>
  <tr>
    <th>
      Teknik
    </th>
    
    <th>
      Kapan
    </th>
    
    <th>
      Cara singkat
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        <code>
          passive
        </code>
      </strong>
    </td>
    
    <td>
      semua listener scroll/touch yang tidak memanggil <code>
        preventDefault
      </code>
    </td>
    
    <td>
      <code>
        @scroll.passive="onScroll"
      </code>
      
       (Vue: modifier <code>
        .passive
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Debounce
      </strong>
    </td>
    
    <td>
      reaksi terhadap <em>
        akhir
      </em>
      
       dari serangkaian event (ketikan pencarian)
    </td>
    
    <td>
      tunda 150–300 ms setelah input terakhir
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Throttle
      </strong>
    </td>
    
    <td>
      reaksi <em>
        per interval
      </em>
      
       (sekali tiap 100 ms selama scroll)
    </td>
    
    <td>
      jalankan paling cepat tiap N ms
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        <code>
          requestIdleCallback
        </code>
      </strong>
    </td>
    
    <td>
      pekerjaan yang boleh menunggu (analytics, precompute)
    </td>
    
    <td>
      jalankan saat main thread menganggur
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        <code>
          IntersectionObserver
        </code>
      </strong>
    </td>
    
    <td>
      "apakah terlihat?" — tanpa event scroll
    </td>
    
    <td>
      lihat F.4
    </td>
  </tr>
</tbody>
</table>

```vue
<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'

const query = ref('')
const results = ref([])

// Debounce pencarian: hanya request terakhir yang dipakai
let debounced = 0
watch(query, (q) => {
  clearTimeout(debounced)
  debounced = setTimeout(async () => {
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
    results.value = await res.json()
  }, 250)
})
onUnmounted(() => clearTimeout(debounced))

// Throttle handler scroll (tanpa library)
let last = 0
let raf = 0
function onScroll(e) {
  const now = performance.now()
  if (now - last < 100) return // paling cepat tiap 100 ms
  last = now
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(() => {
    // kerja berat di sini — dipukul maksimal sekali per frame
    console.log('posisi', e.target.scrollTop)
  })
}
onUnmounted(() => cancelAnimationFrame(raf))

// Pekerjaan non-kritis saat thread idle
function scheduleIdle(fn) {
  if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 2000 })
  else setTimeout(fn, 200)
}
onMounted(() => scheduleIdle(() => console.log('analytics siap')))
</script>

<template>
  <input v-model="query">
  <div @scroll.passive="onScroll">…</div>
</template>
```

Referensi debounce/throttle per instance (bukan fungsi stateful bersama) dan pitfall `methods` ber-debounce dibahas di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) bagian *Stateful Methods*.

### F.4 `ResizeObserver` / `IntersectionObserver` vs scroll listener

Scroll listener di `window` dipanggil pada hampir setiap frame dan memaksa browser menghitung posisi; Observer menyerahkan perhitungan itu ke browser dan **hanya memanggil kamu saat relevan**:

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Alat
    </th>
    
    <th>
      Contoh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      "Elemen ini masuk/keluar layar?"
    </td>
    
    <td>
      <code>
        IntersectionObserver
      </code>
    </td>
    
    <td>
      lazy-load gambar, prefetch rute saat link terlihat, load-more otomatis, virtualisasi
    </td>
  </tr>
  
  <tr>
    <td>
      "Elemen ini berubah ukuran?"
    </td>
    
    <td>
      <code>
        ResizeObserver
      </code>
    </td>
    
    <td>
      tinggi virtual list, grafik, sidebar
    </td>
  </tr>
  
  <tr>
    <td>
      "Posisi scroll persis berapa?"
    </td>
    
    <td>
      <code>
        scroll
      </code>
      
       (pasif)
    </td>
    
    <td>
      parallax, sticky progress, highlight nav
    </td>
  </tr>
  
  <tr>
    <td>
      "Kursor di mana?"
    </td>
    
    <td>
      <code>
        pointermove
      </code>
      
       (dengan <code>
        pointer-events
      </code>
      
      )
    </td>
    
    <td>
      drag & drop
    </td>
  </tr>
</tbody>
</table>

Di AskVue, direktif `v-lazy` sudah memakai `IntersectionObserver` dengan fallback untuk browser lawas (`app/plugins/lazy.ts`) — pola yang sama dipakai untuk memicu `load more` dan untuk `hydrate-on-visible`.

### F.5 VueUse

Semua pola di atas (debounce, throttle, `useScroll`, `useIntersectionObserver`, `useResizeObserver`, `useRafFn`, `useEventListener` dengan auto-cleanup, `usePerformanceObserver`) sudah tersedia sebagai composable siap pakai di **VueUse** — pustaka composable Vue yang dirancang untuk hal ini. Manfaatnya bukan hanya baris kode lebih sedikit: cleanup otomatis saat scope berhenti, SSR aman, dan perilaku teruji lintas browser. Pemakaian di Nuxt cukup `npm i @vueuse/nuxt` lalu auto-import. Status halaman `[[vueuse]]` di wiki ini: topik #78 pada jalur AskVue — bila halamannya belum ada, rujukan ini adalah antar-jemput sementara.

## G. Bundle & Code Splitting (roadmap #70)

### G.1 Dynamic import dan `defineAsyncComponent`

Cara paling ampuh menurunkan *time to interactive* adalah **mengirim lebih sedikit JavaScript di awal**. Bundler (Rollup/Vite) memecah bundle otomatis begitu melihat `import()` dinamis:

```vue
<script setup>
import { ref, defineAsyncComponent } from 'vue'

// 1) Komponen berat → chunk terpisah, diambil saat dirender
const ChartReport = defineAsyncComponent(() => import('~/components/ChartReport.vue'))

// 2) Dengan opsi: loading & error state
const HeavyTable = defineAsyncComponent({
  loader: () => import('~/components/HeavyTable.vue'),
  loadingComponent: () => import('~/components/SpinnerBlock.vue'),
  delay: 200,
  timeout: 5000,
  errorComponent: () => import('~/components/LoadError.vue'),
})

const show = ref(false)
</script>

<template>
  <button @click="show = true">buka laporan</button>
  <ChartReport v-if="show" />
  <HeavyTable v-if="show" />
</template>
```

Di Nuxt, ada jalan yang lebih pendek lagi: tambahkan prefix `Lazy` — `<LazyChartReport />` (lihat [async-components](/concepts/learning/async-components), termasuk `Suspense`, lazy hydration, dan perbandingannya dengan `useLazyAsyncData`).

### G.2 Route-level split: otomatis di Nuxt

Setiap file di `app/pages/` menjadi rute, dan Vue Router merekomendasikan (dengan dukungan eksplisit) **lazy loading komponen rute**. Nuxt menerapkannya secara default, jadi halaman `/katalog` tidak ikut memuat kode `/admin`. Dilengkapi *smart prefetching*: `<NuxtLink>` mengunduh JS halaman tujuan ketika link terlihat di viewport (atau saat interaksi bila dikonfigurasi), sehingga navigasi terasa instan tanpa membebani first load.

```vue
<script setup>
// app/pages/katalog.vue — chunk sendiri, tidak masuk bundle halaman chat
import { useQuery } from '@tanstack/vue-query'
import { ref } from 'vue'

const filter = ref('')
const { data, suspense } = useQuery({
  queryKey: ['katalog', filter],
  queryFn: () => $fetch(`/api/items?q=${filter.value}`),
})
await suspense()
</script>

<template>
  <input v-model="filter">
  <ul>
    <li v-for="item in data" :key="item.id">{{ item.name }}</li>
  </ul>
</template>
```

### G.3 Tree-shaking ES module

- Pakai **build step**. Selain mengompilasi template (menghemat 14 kb min+gzip kompiler runtime), build membuat semua modul berupa ESM yang bisa di-*shake*.
- API Vue sendiri *tree-shakable*: kalau tidak pernah memakai `<Transition>`, komponennya tidak masuk bundle produksi.
- **Pilih dependensi yang ramah ESM**: `lodash-es` alih-alih `lodash`. Periksa ukuran riil dengan build kamu sendiri, bukan hanya angka di README (tools seperti bundlejs.com hanya untuk cek cepat).
- Hati-hati **menambah dependensi besar tanpa sadar** — dokumentasi menyebut ini penyebab bundle membengkak paling umum di aplikasi nyata.
- Jangan lupa **komponen yang tidak pernah dipakai**: util/composable mati tetap ikut bila diimpor statis.

```js
// MAHAL: seluruh modul lodash (tanpa ESM) ikut ter-bundle
import _ from 'lodash'
_.debounce(fn, 200)

// LEBIH HEMAT: lodash-es berbasis ESM → hanya debounce yang ikut
import { debounce } from 'lodash-es'
debounce(fn, 200)

// MAHAM: komponen berat diimpor statis di app.vue → selalu ikut
// import ChartReport from '~/components/ChartReport.vue'

// HEMAT: dynamic import → chunk terpisah, diambil saat dibutuhkan
const ChartReport = defineAsyncComponent(() => import('~/components/ChartReport.vue'))

// HEMAT: pustaka yang bisa di-shake per fungsi
import { format, parseISO } from 'date-fns' // bukan: import dateFns from 'date-fns'
```

Ukuran riil hanya bisa dilihat dari build sendiri; angka di README/`bundlejs.com` hanyalah perkiraan awal (G.4).

### G.4 Mengukur: `nuxt analyze`, `build.analyze`, dan Vite

Dari [Nuxt Configuration → `build.analyze`](https://nuxt.com/docs/4.x/api/nuxt-config#analyze):

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  build: {
    analyze: true, // setara object berisi { enabled: true }
    // atau dengan opsi (webpack: webpack-bundle-analyzer, vite: rollup-plugin-visualizer)
    // analyze: { template: 'treemap', gzipSize: true, brotliSize: true },
  },
})
```

Default-nya: `{ template: 'treemap', projectRoot: '<rootDir>', filename: '<rootDir>/.nuxt/analyze/{name}.html'}`. Hasil tersimpan di `analyzeDir` (default `.nuxt/analyze`).

Cara yang lebih langsung — perintah CLI (status **experimental**):

```bash
npx nuxt analyze                 # build + visualisasi, hasil diserve di server lokal
npx nuxt analyze --name=catalog  # beri nama analisis
npx nuxt analyze --no-serve      # hanya menulis file (dipakai di CI; otomatis saat CI=1)
npx nuxt analyze --prerender     # ikut merender rute saat menganalisis
```

Fakta penting dari docs perintah: `analyze` menyetel `NODE_ENV=production`, **tidak melakukan prerender** rute saat menganalisis (prerender menjalankan aplikasi sehingga hasilnya bukan yang diukur), dan menampilkan catatan **"Do not deploy analyze results"** — jalankan `nuxt build` bersih sebelum deploy. Hasilnya dua visualisasi: `/client` (bundle Vue) dan `/nitro` (bundle server).

Interpretasi hasil (dari *Nuxt performance*):

- **Blok besar berisi banyak modul** → impor komponen/fungsi individual, jangan seluruh modul.
- **Blok besar tunggal** → pertimbangkan lazy loading alih-alih masuk bundle utama.
- Blok mencurigakan biasanya: pustaka GraphQL penuh, pustaka tanggal/i18n, atau library UI yang diimpor seluruhnya.

Untuk Vite murni: `vite build` menghasilkan ringkasan ukuran per chunk di terminal; analisis mendalam memakai `rollup-plugin-visualizer` (yang juga dipakai Nuxt di balik `build.analyze`). Dari [Building for Production](https://vite.dev/guide/build): `build.rolldownOptions.output.codeSplitting` mengatur strategi perpecahan chunk, `vite build --watch` untuk rebuild otomatis, dan event `vite:preloadError` untuk menangani kegagalan memuat chunk dinamis setelah deploy baru (chunk lama sudah terhapus dari hosting) — relevan untuk aplikasi yang memakai `defineAsyncComponent` di G.1.

## H. Ukuran Nyata: Core Web Vitals dan Lighthouse

### H.1 Tiga metrik inti (dari web.dev)

<table>
<thead>
  <tr>
    <th>
      Metrik
    </th>
    
    <th>
      Mengukur
    </th>
    
    <th>
      Ambang "baik"
    </th>
    
    <th>
      Kaitan dengan Vue
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        LCP
      </strong>
      
       — Largest Contentful Paint
    </td>
    
    <td>
      kecepatan <strong>
        memuat
      </strong>
      
      : elemen terbesar yang terlihat muncul
    </td>
    
    <td>
      <strong>
        ≤ 2,5 detik
      </strong>
      
       sejak mulai load
    </td>
    
    <td>
      bundle awal terlalu besar (G), SSR/SSG, gambar tak teroptimasi, render-blocking
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        CLS
      </strong>
      
       — Cumulative Layout Shift
    </td>
    
    <td>
      <strong>
        kestabilan visual
      </strong>
      
      : elemen bergeser tanpa diminta
    </td>
    
    <td>
      <strong>
        ≤ 0,1
      </strong>
    </td>
    
    <td>
      elemen muncul tanpa dimensi (<code>
        width
      </code>
      
      /<code>
        height
      </code>
      
      ), font fallback, konten dimuat setelah layout
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        INP
      </strong>
      
       — Interaction to Next Paint
    </td>
    
    <td>
      <strong>
        interaktivitas
      </strong>
      
      : respons terhadap interaksi
    </td>
    
    <td>
      <strong>
        ≤ 200 ms
      </strong>
    </td>
    
    <td>
      render effect mahal, list besar (E), handler berat (F), watcher sync
    </td>
  </tr>
</tbody>
</table>

Catatan penting dari dokumentasi yang sama:

- INP menggantikan FID dan menjadi metrik stabil pada **2024**; FID sudah pensiun.
- **Lighthouse tidak bisa mengukur INP** (tidak ada input pengguna di lingkungan lab) — penggantinya di lab adalah **Total Blocking Time (TBT)**. Optimasi yang memperbaiki TBT umumnya memperbaiki INP di lapangan.
- TTFB dan FCP bukan Core Web Vitals, tetapi sangat berguna untuk **mendiagnosis** LCP.
- Ukur dengan data lapangan (CrUX, RUM) untuk mengetahui pengalaman pengguna sebenarnya; data lab (Lighthouse, DevTools) untuk mendiagnosis.

Instalasi ringkas untuk pengukuran lapangan:

```js
import { onCLS, onINP, onLCP } from 'web-vitals'
function sendToAnalytics(metric) { /* kirim ke endpoint */ }
onLCP(sendToAnalytics)
onCLS(sendToAnalytics)
onINP(sendToAnalytics)
```

### H.2 Umpan balik: metrik → rekomendasi di halaman ini

<table>
<thead>
  <tr>
    <th>
      Gejala di metrik
    </th>
    
    <th>
      Periksa di
    </th>
    
    <th>
      Perbaikan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      LCP buruk
    </td>
    
    <td>
      ukuran chunk utama, TTFB, gambar hero
    </td>
    
    <td>
      G.1–G.4 (split), Nuxt prerender/SSR, <code>
        NuxtImg
      </code>
      
       + <code>
        fetchpriority="high"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      CLS buruk
    </td>
    
    <td>
      gambar/tanpa dimensi, slot konten kosong
    </td>
    
    <td>
      beri <code>
        width
      </code>
      
      /<code>
        height
      </code>
      
      , skeleton berdimensi tetap, hindari sisipkan konten di atas
    </td>
  </tr>
  
  <tr>
    <td>
      INP buruk
    </td>
    
    <td>
      rekaman Performance DevTools, durasi handler & patch
    </td>
    
    <td>
      E (virtual list), F (debounce/observer), C/D (<code>
        v-memo
      </code>
      
      , <code>
        shallowRef
      </code>
      
      ), hindari <code>
        flush: 'sync'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      TBT tinggi di Lighthouse
    </td>
    
    <td>
      <em>
        Reduce JavaScript execution time
      </em>
      
      , <em>
        Minimize main-thread work
      </em>
    </td>
    
    <td>
      G (pangkas bundle), F (pekerjaan ke idle callback)
    </td>
  </tr>
  
  <tr>
    <td>
      Skor performa turun mendadak setelah rilis
    </td>
    
    <td>
      <code>
        nuxt analyze
      </code>
      
       diff sebelum/sesudah
    </td>
    
    <td>
      dependensi baru besar (G.3)
    </td>
  </tr>
</tbody>
</table>

### H.3 Lighthouse

Dari [Introduction to Lighthouse](https://developer.chrome.com/docs/lighthouse/overview): Lighthouse adalah **alat open-source, otomatis** untuk menilai kualitas halaman — performa, aksesibilitas, SEO, best practices — dengan laporan berpoin. Cara menjalankannya: DevTools → tab **Lighthouse** → *Analyze page load*; atau CLI `npx lighthouse <url>` untuk CI.

Yang perlu diingat agar tidak salah baca:

- **Lab, bukan lapangan**: hasil Lighthouse disimulasikan (perangkat & jaringan terkendali), sehingga tidak mewakili pengguna nyata; INP tidak terukur di sini (H.1).
- Audit seperti *Reduce JavaScript execution time*, *Avoid enormous network payloads*, *Minimize main-thread work*, dan *Optimize DOM size* adalah **penerjemahan langsung** dari G, E, dan F ke daftar periksa.
- Untuk CI/budget, gabungkan dengan **Lighthouse CI** (target di AskVue: *Lighthouse CI pass* pada verifikasi Tahap 4 di [askvue-progress](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-progress.md)).

Alternatif yang juga disebut dokumentasi Vue/Nuxt untuk profil beban: **PageSpeed Insights** (gabung lab + lapangan), **WebPageTest** (pengujian mendalam, lintas lokasi/kondisi jaringan), **Chrome DevTools Performance panel**, **Vue DevTools** (profil render), dan **Nuxt DevTools** (tab *Timeline*, *Assets*, *Render Tree*, *Inspect*).

## I. Praktik AskVue (Nuxt 4)

Konteks: Nuxt 4 + Vue 3.5 di `/Users/apple/Documents/work/my_project/askvue`.

### I.1 `v-memo` untuk 12 kartu topik

`app/pages/chat.vue` me-render daftar topik dengan `v-for="topic in filteredTopics"` — sekitar belas kartu yang stabil, hanya *status pilihan* yang berubah. Daftar sekecil ini **tidak butuh virtual list**; yang berguna adalah mencegah 12 subtree di-render ulang saat state lain berubah:

```vue
<script setup>
import { ref, computed } from 'vue'

const topics = ref([{ slug: 'vue-fundamentals', title: 'Vue Fundamentals' } /* … */])
const activeSlug = ref('')

const filteredTopics = computed(() => topics.value /* filter sesuai kebutuhan */)
</script>

<template>
  <li
    v-for="topic in filteredTopics"
    :key="topic.slug"
    v-memo="[topic.slug === activeSlug]"
    class="rounded-xl border p-3"
    :class="{ 'border-vue-500': topic.slug === activeSlug }"
    @click="activeSlug = topic.slug"
  >
    {{ topic.title }}
  </li>
</template>
```

Aturan yang dipakai: `:key` dari data (`slug`), dep memo hanya **status aktif** (bukan objek `topic`), `v-memo` sebaris dengan `v-for`.

### I.2 Virtual list untuk riwayat chat panjang

`app/pages/chat.vue` juga me-render `v-for="message in messages"` — daftar yang tumbuh tanpa batas selama sesi. Untuk riwayat ratusan+ pesan, terapkan pola E.2: viewport `overflow-y: auto` dengan tinggi tetap (area chat memang tinggi tetap), window + overscan, dan `transform` offset. Dua penyesuaian khusus chat:

1. **Anchor ke bawah**: setelah data berubah, set `scrollTop = totalH` agar tampak *scroll to bottom* (gunakan `await nextTick()` dulu, lihat [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals)).
2. **Pesan dengan tinggi variabel** (Markdown panjang): pakai `contain-intrinsic-size` + `content-visibility` sebagai layer pertama (E.3), atau pustaka virtual list dengan tinggi dinamis. Streaming dari `useChatStream` ([data-fetching-patterns](/concepts/learning/data-fetching-patterns)) memanggil update bertahap — batasi jumlah yang dirender per frame (E.4) supaya tiap token tidak memicu patch besar.

### I.3 Bundle analysis untuk katalog

`app/pages/katalog.vue` memuat dua stack data sekaligus: **@tanstack/vue-query** (REST) dan **@apollo/client** + `graphql` (GraphQL). Keduanya kandidat utama penyumbang bundle. Langkah yang dijadwalkan:

```ts
// nuxt.config.ts — aktifkan analisis sebelum optimasi
export default defineNuxtConfig({
  build: { analyze: true },
  // sourcemap client: 'hidden' bila perlu melacak asal ukuran di produksi
  sourcemap: { client: 'hidden', server: false },
})
```

```bash
npx nuxt analyze --name=katalog-sebelum
# …lakukan optimasi (dynamic import Apollo, impor fungsi spesifik)…
npx nuxt analyze --name=katalog-sesudah
```

Target tindak lanjut yang mengikuti G.4: (a) pastikan `graphql`/`@apollo/client` hanya masuk lewat halaman yang benar-benar memakainya (route-level split sudah default di Nuxt, pastikan tidak ada import statis dari `app.vue`), (b) ganti impor lebar dengan impor fungsi bila memungkinkan, (c) pantau blok besar di visualisasi `client.html`, lalu verifikasi lewat Lighthouse CI (H.3).

### I.4 Observasi yang sudah ada

- `app/plugins/lazy.ts` — direktif `v-lazy` berbasis `IntersectionObserver` dengan fallback: pola F.4 yang sudah berjalan.
- Tidak ditemukan pemakaian `shallowRef`, `v-memo`, atau virtual list di kode saat ini — ketiganya adalah pekerjaan Tahap 4 sesuai tabel di [askvue-progress](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-progress.md).
- `nuxt.config.ts` belum mengaktifkan `build.analyze` maupun `sourcemap` — diaktifkan hanya untuk sesi pengukuran, bukan permanen (ukuran build & waktu build bertambah).

## Pitfall / Kesalahan Umum

### 1. `shallowRef` dipakai, lalu properti nested dimutasi tanpa `triggerRef`

```vue
<script setup>
import { shallowRef, triggerRef, watchEffect } from 'vue'

const state = shallowRef({ count: 0 })
watchEffect(() => console.log(state.value.count))

// SALAH: tidak memicu apa pun — tampilan tidak pernah berubah
function mutate() { state.value.count++ }

// BENAR A: ganti root
function replace() { state.value = { count: state.value.count + 1 } }

// BENAR B: mutasi lalu beritahu Vue
function mutateAndTrigger() {
  state.value.count++
  triggerRef(state)
}
</script>

<template>
  <button @click="mutateAndTrigger">{{ state.count }}</button>
</template>
```

Gejala klasik: data di log berubah, UI diam. Solusi: `triggerRef()` atau ganti `.value` seluruhnya (D.2). Hati-hati juga `shallowReactive` — properti root reaktif, nested tidak.

### 2. `watch` `deep: true` pada array/object besar

```js
// MAHAL: setiap mutasi menyebabkan traversal seluruh struktur
watch(hugeList, handler, { deep: true })

// LEBIH HEMAT: hanya sumber yang benar-benar relevan
watch(() => hugeList.value.map((i) => i.id).join(','), handler)
// atau watchEffect yang hanya membaca field yang dipakai
```

Dokumentasi: *"deep watch requires traversing all nested properties… can be expensive when used on large data structures."* Sejak Vue 3.5, `deep` boleh berupa **angka** untuk membatasi kedalaman traversal: `watch(obj, cb, { deep: 3 })`.

### 3. `v-memo` dengan dependensi tak stabil / `key` berupa index

```vue
<!-- SALAH: key index → saat difilter, identitas baris bergeser,
     memo menganggap baris "sama" padahal isinya berbeda → data basi -->
<li v-for="(item, i) in items" :key="i" v-memo="[selected]">…</li>

<!-- SALAH: dependensi berupa object baru tiap render + sering berubah -->
<li v-for="item in items" :key="item.id" v-memo="[ { q, tab } ]">…</li>

<!-- BENAR: key dari data + dependensi skalar yang jarang berubah -->
<li v-for="item in items" :key="item.id" v-memo="[item.id === selected]">…</li>
```

Ingat juga: `v-memo` harus **sebaris dengan v-for** (C.2), dan `v-memo="[]"` = `v-once` (update tidak akan pernah sampai).

### 4. Micro-premature-optimize sebelum mengukur

Tanda-tandanya: menambahkan `v-memo` pada list 12 item, memecah komponen jadi banyak tanpa data, mengganti `reactive` ke `shallowRef` pada object 5 properti — tanpa pernah membuka DevTools atau `nuxt analyze`. Dokumentasi Vue membuka bab performa dengan peringatan bahwa Vue sudah cepat untuk kasus umum. Urutan yang benar: **ukur → temukan bottleneck → optimasi → ukur ulang** (H, G.4, dan alat di [vue-debugging](/concepts/learning/vue-debugging)).

### 5. `computed` dengan side effect

```js
// SALAH: computed bisa dievaluasi ulang kapan saja saat dibaca effect lain
const list = computed(() => {
  fetch('/api/x') // side effect!
  return items.value.filter(Boolean)
})

// BENAR: turunan di computed, reaksi di watch
const list = computed(() => items.value.filter(Boolean))
watch(list, (v) => sendToAnalytics(v.length))
```

### 6. Render loop: ref diubah di dalam template

```vue
<script setup>
import { ref, watchEffect } from 'vue'
const count = ref(0)
// SALAH: menulis state dari dalam effect yang membaca state itu sendiri
watchEffect(() => { if (count.value < 10) count.value++ })
</script>

<template>
  <!-- SALAH: expression dengan side effect — dievaluasi tiap render -->
  <p>{{ (count = count + 1) }}</p>
</template>
```

Gejala: *Maximum recursive updates exceeded* di konsol dev, komponen membeku. Perbaiki: pindahkan mutasi ke event handler/lifecycle, jangan ke render (lihat [error-handling](/concepts/learning/error-handling) untuk menangkap galat serupa via `app.config.errorHandler`).

### 7. `localStorage` / observer di top-level setup (memblokir & merusak SSR)

```js
// SALAH: jalan di server → ReferenceError: localStorage is not defined
const saved = localStorage.getItem('k')

// SALAH: jalan sebelum DOM ada → observer tidak pernah terpasang
new IntersectionObserver(() => {}).observe(document.body)

// BENAR: tunda ke client
import { ref, onMounted, watch } from 'vue'
const saved = ref('')
onMounted(() => { saved.value = localStorage.getItem('k') ?? '' })
watch(saved, (v) => localStorage.setItem('k', v))
```

Selain error SSR, pekerjaan sinkron berat di top-level `setup()` menunda first render (buruk untuk LCP). Pola aman beserta variasinya (`<ClientOnly>`, plugin `.client.ts`, `onNuxtReady`) ada di [lifecycle-hooks](/concepts/learning/lifecycle-hooks) dan [async-components](/concepts/learning/async-components).

### 8. Listener `scroll` tanpa `passive`, dan pekerjaan berat di dalamnya

```vue
<!-- SALAH: browser harus menunggu JS sebelum melakukan scroll -->
<div @scroll="handleScroll">

<!-- BENAR -->
<div @scroll.passive="handleScroll">
```

Ditambah throttle/debounce (F.3). Untuk kebutuhan "saat terlihat", ganti dengan `IntersectionObserver` (F.4).

### 9. `<TransitionGroup>` + virtual list / FLIP di ribuan baris

Menggabungkan keduanya membuat pengukuran posisi (FLIP) berjalan pada data yang justru sedang di-window, sering menghasilkan animasi pindah yang salah dan reflow besar. Lihat analisis serta batasnya di [vue-transitions](/concepts/learning/vue-transitions) bagian F; pilih satu: animasikan item terlihat saja, atau virtualisasi tanpa perpindahan massal.

### 10. Optimasi yang mematikan fitur platform

Menonaktifkan `sourcemap` lalu tidak bisa mendiagnosis error produksi, mematikan prerender demi angka lab yang lebih bagus, atau mengganti `IntersectionObserver` dengan polling `setInterval`. Setiap optimasi punya biaya kualitas — catat komprominya, dan verifikasi dengan Lighthouse + log error (H.3, [vue-debugging](/concepts/learning/vue-debugging)).

## Perbandingan

### `computed` vs `watch` vs `watchEffect`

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
      Tujuan
    </td>
    
    <td>
      <strong>
        nilai turunan
      </strong>
      
       (deklaratif)
    </td>
    
    <td>
      <strong>
        side effect
      </strong>
      
       terhadap sumber tertentu
    </td>
    
    <td>
      side effect dengan dependensi otomatis
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan jalan
    </td>
    
    <td>
      saat dibaca & dependensi berubah
    </td>
    
    <td>
      saat sumber berubah (lazy)
    </td>
    
    <td>
      segera, lalu saat dependensi berubah
    </td>
  </tr>
  
  <tr>
    <td>
      Hasil
    </td>
    
    <td>
      mengembalikan nilai, <strong>
        ter-cache
      </strong>
    </td>
    
    <td>
      tidak ada return value
    </td>
    
    <td>
      tidak ada return value
    </td>
  </tr>
  
  <tr>
    <td>
      Nilai lama
    </td>
    
    <td>
      tidak ada
    </td>
    
    <td>
      <code>
        newVal
      </code>
      
      , <code>
        oldVal
      </code>
    </td>
    
    <td>
      tidak ada
    </td>
  </tr>
  
  <tr>
    <td>
      Biaya render
    </td>
    
    <td>
      hemat (sekali hitung, dipakai ulang)
    </td>
    
    <td>
      hemat bila sumber sedikit
    </td>
    
    <td>
      hemat bila hanya baca sedikit
    </td>
  </tr>
  
  <tr>
    <td>
      Larangan
    </td>
    
    <td>
      <strong>
        tanpa side effect
      </strong>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      hati-hati di callback <code>
        async
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Pembersih
    </td>
    
    <td>
      otomatis (scope komponen)
    </td>
    
    <td>
      <code>
        onWatcherCleanup
      </code>
      
       / argumen <code>
        onCleanup
      </code>
    </td>
    
    <td>
      sama
    </td>
  </tr>
</tbody>
</table>

### `ref` vs `shallowRef`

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
        shallowRef
      </code>
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Kedalaman
    </td>
    
    <td>
      dalam (objek → <code>
        reactive
      </code>
      
      )
    </td>
    
    <td>
      hanya <code>
        .value
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Mutasi nested
    </td>
    
    <td>
      memicu update
    </td>
    
    <td>
      <strong>
        tidak memicu
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Update root (<code>
        x.value = …
      </code>
      
      )
    </td>
    
    <td>
      memicu
    </td>
    
    <td>
      memicu
    </td>
  </tr>
  
  <tr>
    <td>
      Setelah mutasi nested
    </td>
    
    <td>
      tidak perlu apa pun
    </td>
    
    <td>
      <code>
        triggerRef(x)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Biaya
    </td>
    
    <td>
      proxy per akses
    </td>
    
    <td>
      nyaris nol
    </td>
  </tr>
  
  <tr>
    <td>
      Kasus ideal
    </td>
    
    <td>
      state kecil-menengah, sering dimutasi
    </td>
    
    <td>
      list besar, data immutable, integrasi pustaka luar
    </td>
  </tr>
</tbody>
</table>

### `v-memo` vs kondisi manual `v-if`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      <code>
        v-memo
      </code>
    </th>
    
    <th>
      Menyusun kondisi manual (<code>
        v-if
      </code>
      
       per bagian / komponen terpisah)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Cakupan
    </td>
    
    <td>
      seluruh sub-tree elemen
    </td>
    
    <td>
      sebesar elemen/komponen yang dikondisikan
    </td>
  </tr>
  
  <tr>
    <td>
      Perubahan kode
    </td>
    
    <td>
      satu atribut di template
    </td>
    
    <td>
      restrukturisasi template/komponen
    </td>
  </tr>
  
  <tr>
    <td>
      Risiko
    </td>
    
    <td>
      dependensi salah → update tertinggal
    </td>
    
    <td>
      komponen ekstra → overhead instance
    </td>
  </tr>
  
  <tr>
    <td>
      Kapan dipakai
    </td>
    
    <td>
      list panjang, hanya segelintir baris berubah
    </td>
    
    <td>
      bagian UI yang benar-benar mutually exclusive
    </td>
  </tr>
  
  <tr>
    <td>
      Biaya tambahan
    </td>
    
    <td>
      array dependensi dibuat + dibanding tiap render
    </td>
    
    <td>
      nol saat cabang tidak aktif
    </td>
  </tr>
</tbody>
</table>

### Virtual list vs pagination vs `content-visibility`

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Virtual list (E.2)
    </th>
    
    <th>
      Pagination / infinite scroll (E.4)
    </th>
    
    <th>
      <code>
        content-visibility: auto
      </code>
      
       (E.3)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Node DOM aktif
    </td>
    
    <td>
      hanya window + overscan
    </td>
    
    <td>
      hanya halaman aktif
    </td>
    
    <td>
      semua node, <strong>
        render/layout
      </strong>
      
       dipangkas
    </td>
  </tr>
  
  <tr>
    <td>
      JavaScript
    </td>
    
    <td>
      sedang-tinggi (scroll math, tinggi)
    </td>
    
    <td>
      rendah (fetch + render)
    </td>
    
    <td>
      <strong>
        nol
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Jumlah data di memori
    </td>
    
    <td>
      semua, di JS
    </td>
    
    <td>
      per halaman
    </td>
    
    <td>
      semua, di DOM
    </td>
  </tr>
  
  <tr>
    <td>
      Scroll tanpa batas
    </td>
    
    <td>
      ya
    </td>
    
    <td>
      ya (infinite)
    </td>
    
    <td>
      ya
    </td>
  </tr>
  
  <tr>
    <td>
      Temuan di find-in-page
    </td>
    
    <td>
      terbatas pada yang dirender
    </td>
    
    <td>
      terbatas
    </td>
    
    <td>
      ya (node tetap ada)
    </td>
  </tr>
  
  <tr>
    <td>
      Kompleksitas
    </td>
    
    <td>
      tinggi (tinggi variabel, anchor)
    </td>
    
    <td>
      rendah (sudah ada pola fetch)
    </td>
    
    <td>
      rendah
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      riwayat chat panjang, log, 10k+ baris
    </td>
    
    <td>
      katalog, daftar hasil pencarian
    </td>
    
    <td>
      daftar ratusan baris, cepat diadopsi
    </td>
  </tr>
</tbody>
</table>

## Quick Reference

### Directive terkait performa

<table>
<thead>
  <tr>
    <th>
      Directive
    </th>
    
    <th>
      sintaks
    </th>
    
    <th>
      efek
    </th>
    
    <th>
      risiko
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        v-once
      </code>
    </td>
    
    <td>
      <code>
        v-once
      </code>
      
       (tanpa expression)
    </td>
    
    <td>
      render sekali, lewati semua update berikutnya
    </td>
    
    <td>
      data tidak akan pernah segar; <code>
        v-memo="[]"
      </code>
      
       = ini
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-memo
      </code>
    </td>
    
    <td>
      <code>
        v-memo="[dep1, dep2]"
      </code>
    </td>
    
    <td>
      lewati update sub-tree bila <strong>
        isi
      </strong>
      
       array sama
    </td>
    
    <td>
      dep salah / <code>
        key
      </code>
      
       index → update tertinggal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-pre
      </code>
    </td>
    
    <td>
      <code>
        v-pre
      </code>
    </td>
    
    <td>
      lewati kompilasi total (menampilkan mustache mentah)
    </td>
    
    <td>
      tidak ada reaktivitas sama sekali
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-memo
      </code>
      
       + <code>
        v-for
      </code>
    </td>
    
    <td>
      wajib <strong>
        satu elemen yang sama
      </strong>
    </td>
    
    <td>
      memo per baris
    </td>
    
    <td>
      tidak bekerja bila ditaruh di dalam <code>
        v-for
      </code>
    </td>
  </tr>
</tbody>
</table>

### API reaktivitas: cheat sheet

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Fungsi utama
    </th>
    
    <th>
      Pemicu update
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
      wrapper <code>
        .value
      </code>
      
      , deep
    </td>
    
    <td>
      <code>
        .value = v
      </code>
      
       dan mutasi nested
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shallowRef(v)
      </code>
    </td>
    
    <td>
      wrapper <code>
        .value
      </code>
      
      , shallow
    </td>
    
    <td>
      <code>
        .value = v
      </code>
      
       saja
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        triggerRef(r)
      </code>
    </td>
    
    <td>
      paksa trigger shallow ref
    </td>
    
    <td>
      manual
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        reactive(o)
      </code>
    </td>
    
    <td>
      proxy deep pada objek
    </td>
    
    <td>
      mutasi properti (root & nested)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shallowReactive(o)
      </code>
    </td>
    
    <td>
      proxy shallow
    </td>
    
    <td>
      mutasi properti root saja
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        markRaw(o)
      </code>
    </td>
    
    <td>
      cegah proxy selamanya
    </td>
    
    <td>
      tidak pernah (bukan state)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toRaw(p)
      </code>
    </td>
    
    <td>
      ambil objek asli
    </td>
    
    <td>
      lepas dari tracking
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        customRef(fn)
      </code>
    </td>
    
    <td>
      kontrol <code>
        track
      </code>
      
      /<code>
        trigger
      </code>
    </td>
    
    <td>
      sesuai implementasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        computed(fn)
      </code>
    </td>
    
    <td>
      nilai ter-cache
    </td>
    
    <td>
      dependensi berubah <strong>
        dan
      </strong>
      
       hasil berubah (3.4+)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watch(src, cb)
      </code>
    </td>
    
    <td>
      side effect eksplisit
    </td>
    
    <td>
      sumber berubah; opsi <code>
        immediate
      </code>
      
      , <code>
        once
      </code>
      
      , <code>
        deep
      </code>
      
      , <code>
        flush
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        watchEffect(fn)
      </code>
    </td>
    
    <td>
      side effect otomatis
    </td>
    
    <td>
      apa pun yang dibaca saat run sinkron
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        effectScope()
      </code>
    </td>
    
    <td>
      kelompokkan & hentikan semua effect
    </td>
    
    <td>
      <code>
        scope.stop()
      </code>
    </td>
  </tr>
</tbody>
</table>

### Perintah pengukuran

<table>
<thead>
  <tr>
    <th>
      Perintah / fitur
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
        npx nuxt analyze [--name=x] [--no-serve] [--prerender]
      </code>
    </td>
    
    <td>
      build produksi + visualisasi chunk (experimental)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        build.analyze: true
      </code>
      
       di <code>
        nuxt.config.ts
      </code>
    </td>
    
    <td>
      aktifkan analisis bundle pada <code>
        nuxt build
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        analyzeDir
      </code>
      
       (default <code>
        .nuxt/analyze
      </code>
      
      )
    </td>
    
    <td>
      lokasi hasil analisis
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vite build
      </code>
    </td>
    
    <td>
      ringkasan ukuran chunk; <code>
        --watch
      </code>
      
       untuk rebuild
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        app.config.performance = true
      </code>
      
       / <code>
        vue.config.performance
      </code>
      
       (Nuxt)
    </td>
    
    <td>
      marker Vue di timeline DevTools
    </td>
  </tr>
  
  <tr>
    <td>
      DevTools → Performance
    </td>
    
    <td>
      rekam update, LCP/CLS/INP, main-thread
    </td>
  </tr>
  
  <tr>
    <td>
      DevTools → Lighthouse
    </td>
    
    <td>
      audit lab (performa/a11y/SEO/best practices)
    </td>
  </tr>
  
  <tr>
    <td>
      PageSpeed Insights / WebPageTest
    </td>
    
    <td>
      lab + lapangan untuk produksi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        web-vitals
      </code>
      
       (<code>
        onLCP
      </code>
      
      /<code>
        onCLS
      </code>
      
      /<code>
        onINP
      </code>
      
      )
    </td>
    
    <td>
      ukur metrik di pengguna nyata
    </td>
  </tr>
</tbody>
</table>

## Best Practices

1. **Ukur dulu, optimasi kemudian** — buka DevTools Performance atau `nuxt analyze` sebelum menyentuh kode (H, G.4).
2. **Pisahkan dua dimensi**: load (bundle, SSR, gambar) ≠ update (render effect, list, watcher). Solusi satu tidak menyelesaikan yang lain.
3. **Pertahankan <script setup> + template biasa** — compiler sudah melakukan static hoisting, patch flags, dan tree flattening (B); jangan "mengoptimasi" yang sudah otomatis.
4. **v-memo hanya untuk list kritis** (>±1000 baris, segelintir yang berubah) dan selalu bersama `:key` dari data (C).
5. **shallowRef untuk struktur besar yang diganti utuh**; kalau dipakai, putuskan sejak awal apakah mutasi nested diizinkan — kalau ya, selalu `triggerRef()` (D).
6. **Turunan data = computed, reaksi = watch/watchEffect**; satu side effect satu watcher; jangan `deep: true` membabi buta (D.4, F.2).
7. **Potong list di sumbernya**: virtual list untuk daftar sangat panjang, `content-visibility` untuk daftar sedang, pagination bila datanya memang bisa dipaginasi (E).
8. **Serahkan pekerjaan ke browser**: `passive` untuk scroll, `IntersectionObserver`/`ResizeObserver` untuk deteksi, `requestIdleCallback` untuk non-kritis (F).
9. **Pangkas bundle secara agresif**: dynamic import untuk komponen berat, andalkan route-split Nuxt, pilih dependensi ESM yang ramping (G).
10. **Jadikan metrik sebagai target**: LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms; pantau lewat Lighthouse CI + `web-vitals` (H).
11. **Jangan lupakan kualitas saat mengoptimasi** — sourcemap, prerender, dan penanganan error tetap harus hidup (Pitfall #10, [error-handling](/concepts/learning/error-handling)).
12. **Komposisikan optimasi menjadi composable** (mis. `useDebouncedRef`, `useVirtualList`) agar bisa diuji — lihat pola pengujian di [vue-testing](/concepts/learning/vue-testing) dan konvensi composable di [composition-api](/concepts/learning/composition-api).

## Catatan Nuxt/SSR

### Fitur Nuxt yang otomatis menguntungkan performa

- **Route-level code splitting** — semua `app/pages/*.vue` jadi chunk terpisah (G.2), tanpa konfigurasi.
- **Smart prefetching <NuxtLink>** — JS halaman tujuan diunduh saat link terlihat; bisa dipindah ke mode interaksi lewat `experimental.defaults.nuxtLink.prefetchOn`.
- **Payload SSR** — `useFetch`/`useAsyncData` meneruskan data dari server ke client, menghindari fetch ganda yang menunda interaktivitas (lihat [data-fetching-patterns](/concepts/learning/data-fetching-patterns)).
- **Lazy hydration** — `<LazyMyComponent hydrate-on-visible />` menunda hydration sampai elemen terlihat, menurunkan pekerjaan main thread saat load; berguna untuk blok bawah halaman.
- **Lazy prefix** — lazy-load komponen tanpa menulis `defineAsyncComponent` (G.1).

### Konfigurasi yang relevan

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  build: {
    analyze: process.env.ANALYZE === '1', // nuxt analyze juga menyalakan ini
  },
  sourcemap: {
    client: 'hidden', // tetap bisa melacak ukuran/error tanpa mengekspos path di bundle
    server: false,
  },
  vue: {
    config: { performance: true }, // marker Vue — matikan untuk rilis
  },
  // hybrid rendering: atur per rute sesuai kebutuhan load
  routeRules: {
    '/': { prerender: true },
    '/artikel/**': { isr: 3600 },
    '/admin/**': { ssr: false },
  },
})
```

Aturan SSR yang berdampak pada performa:

- **Jangan menjalankan pekerjaan berat di plugin/setup tanpa kondisi** — semua itu menunda TTFB/LCP. Dokumentasi Nuxt menyoroti *overusing plugins* sebagai masalah umum: periksa apakah plugin bisa jadi composable/util yang dipanggil saat dibutuhkan.
- **shallowRef/markRaw aman di server** selama nilainya serialisasi bila ikut payload. Yang tidak boleh ada di payload: nilai non-JSON (class, function, symbol) — aturan `useState` sama seperti di [pinia-state-management](/concepts/learning/pinia-state-management).
- **Watcher yang dibuat saat SSR** hanya yang sinkron di `setup()`; yang di dalam callback asinkron tidak ikut unmount (D.4).
- **content-visibility dan virtual list** bekerja penuh di client; untuk konten pertama kali tampil, pastikan baris yang terlihat sudah ada di HTML hasil SSR agar LCP tidak bergantung hydration.
- **Dev vs produksi**: dev build jauh lebih lambat. Angka performa yang sah hanya dari `nuxt build` + `nuxt preview`, atau dari URL produksi (H).
- **Jangan deploy hasil analyze** — jalankan `nuxt build` bersih sebelum rilis (G.4).

## Sumber

**Terverifikasi (di-fetch sebelum menulis):**

- [Guide — Performance](https://vuejs.org/guide/best-practices/performance.html) — dua aspek web performance (page load vs update), opsi profiling (`app.config.performance`), *Choosing the Right Architecture*, bundle size & tree-shaking, code splitting, **Props Stability**, **v-once**, **v-memo**, **Computed Stability (Vue 3.4+)**, virtualisasi list, *Reduce Reactivity Overhead for Large Immutable Structures*, *Avoid Unnecessary Component Abstractions*
- [Guide — Rendering Mechanism](https://vuejs.org/guide/extras/rendering-mechanism.html) — pipeline Compile/Mount/Patch, render sebagai reactive effect, Compiler-Informed Virtual DOM, **Cache Static**, **Patch Flags**, **Tree Flattening**, `v-if`/`v-for` sebagai block baru, dampak ke SSR hydration
- [API — Reactivity Advanced](https://vuejs.org/api/reactivity-advanced.html) — `shallowRef()`, `triggerRef()`, `customRef()`, `shallowReactive()`, `shallowReadonly()`, `toRaw()`, `markRaw()` (termasuk *identity hazard*), `effectScope()`, `getCurrentScope()`, `onScopeDispose()`
- [API — Built-in Directives](https://vuejs.org/api/built-in-directives.html#v-memo) — `v-memo` (Vue 3.2+, expects `any[]`, skipping pembuatan VNode, `[]` = `v-once`, aturan bersama `v-for`, `:key` disimpulkan Vue) dan `v-once` (`#v-once`), plus `v-pre`
- [Guide — Reactivity Fundamentals](https://vuejs.org/guide/essentials/reactivity-fundamentals.html) — track/trigger pada getter/setter ref, deep reaktivitas, opt-out via shallow refs, DOM update timing & `nextTick`, batasan `reactive()`, ref unwrapping, *Stateful Methods* (debounce)
- [Guide — Watchers](https://vuejs.org/guide/essentials/watchers.html) — sumber `watch`, deep/eager/once watcher, `watchEffect` vs `watch`, `onWatcherCleanup`, flush `pre`/`post`/`sync`, cleanup, *Stopping a Watcher* (sinkron vs asinkron)
- [Nuxt 4 — Nuxt Configuration `build.analyze`](https://nuxt.com/docs/4.x/api/nuxt-config#analyze) — tipe `object`, default `{ template: 'treemap', projectRoot, filename }`, opsi webpack (webpack-bundle-analyzer) & vite (rollup-plugin-visualizer), `analyzeDir`
- [Nuxt 4 — `nuxt analyze`](https://nuxt.com/docs/4.x/api/commands/analyze) — sintaks CLI, opsi `--name`/`--serve`/`--no-serve`/`--prerender`, `NODE_ENV=production`, rute tidak di-prerender saat analisis
- [Nuxt 4 — Nuxt performance](https://nuxt.com/docs/4.x/guide/best-practices/performance) — `<NuxtLink>` prefetch, hybrid rendering, `Lazy` prefix, lazy hydration, Nuxi Analyze (blok besar → split/lazy), Nuxt DevTools (Timeline/Assets/Render Tree/Inspect), Chrome DevTools & Lighthouse, PageSpeed Insights, WebPageTest, *Common Problems* (overusing plugins, unused deps, tidak memakai tips Vue: `shallowRef`/`v-memo`/`v-once`)
- [Vite — Building for Production](https://vite.dev/guide/build) — target browser default (Baseline Widely Available), `build.rolldownOptions.output.codeSplitting`, `vite build --watch`, event `vite:preloadError` untuk chunk yang hilang setelah deploy
- [Chrome — Introduction to Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) — alat open-source & otomatis, kategori audit (performa, a11y, best practices, SEO), menjalankan lewat DevTools *Lighthouse* → *Analyze page load*
- [web.dev — Web Vitals](https://web.dev/articles/vitals) — ambang LCP ≤ 2,5 dtk, INP ≤ 200 ms, CLS ≤ 0,1; INP stabil 2024 (FID pensiun); Lighthouse tidak bisa mengukur INP → TBT sebagai proksi lab; `web-vitals` (`onCLS`/`onINP`/`onLCP`); TTFB/FCP untuk diagnosa LCP

**Gagal / disesuaikan setelah fetch:**

- `https://vuejs.org/guide/extras/performance.html` → **404**. Bab performa ada di lokasi baru: **https://vuejs.org/guide/best-practices/performance.html** (diverifikasi, dijadikan sumber utama).
- `https://vuejs.org/api/render-function.html` → **OK, tetapi tidak memuat v-memo/v-once**. Kedua directive ada di **https://vuejs.org/api/built-in-directives.html#v-memo** dan **#v-once** (diverifikasi, dipakai sebagai sumber utama bagian C).
- `https://vuejs.org/api/directives.html` → **404** (path yang benar `built-in-directives.html`).
- `https://nuxt.com/docs/api/configuration/nuxt-config#analyze` → **404**. Path Nuxt 4: **https://nuxt.com/docs/4.x/api/nuxt-config#analyze** (diverifikasi).
- `https://nuxt.com/docs/api/nuxt-config#analyze` dan `https://nuxt.com/docs/api/nuxt-config` → **404** (sama; struktur docs Nuxt 4 memakai prefiks `/4.x/`).
- `https://nuxt.com/docs/api/commands/analyze` → **404**; versi terverifikasi: **https://nuxt.com/docs/4.x/api/commands/analyze**.
- Sebagian halaman (web.dev, Lighthouse) mengembalikan banyak chrome navigasi saat di-fetch; kutipan ambang metrik dan definisi Lighthouse diverifikasi dari badan artikel di dalam hasil fetch tersebut, bukan dari tebak-tebakan.

## Related

- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — track/trigger, deep vs shallow, `nextTick`, pola debounce; fondasi seluruh bagian A dan D
- [composition-api](/concepts/learning/composition-api) — penataan `setup()`, lifetime watcher/composable, tempat keputusan optimasi dideklarasikan
- [async-components](/concepts/learning/async-components) — `defineAsyncComponent`, `<Suspense>`, lazy hydration, `Lazy*` Nuxt → penjawa bagian G.1/G.2
- [vue-debugging](/concepts/learning/vue-debugging) — Vue DevTools & Nuxt DevTools, source map, `app.config.errorHandler`; langkah "ukur" sebelum optimasi
- [vue-testing](/concepts/learning/vue-testing) — menguji composable optimasi (virtual list, debounce) agar refactor performa tidak merusak perilaku
- [vue-transitions](/concepts/learning/vue-transitions) — FLIP/`<TransitionGroup>`, batas animasi di list besar, alternatif per-item → bagian E.5
- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — pagination, infinite scroll, optimisme, cancel/stale guard → bagian E.4 dan I.2
- [error-handling](/concepts/learning/error-handling) — menangkap galat di render effect, async component, dan handler event yang dioptimasi
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — penempatan observer, `localStorage`, dan pembersihan efek (Pitfall #7)
- [tailwind-css](/concepts/learning/tailwind-css) — styling virtual list & state kartu topik tanpa menambah selector berat
- [vueuse](/concepts/learning/vueuse) — `useDebounceFn`, `useVirtualList`, `useIntersectionObserver`, `usePerformanceObserver`, `useRafFn` (topik #78; halaman belum tersedia)
- [pinia-state-management](/concepts/learning/pinia-state-management) — `useState`/store dan aturan serialisasi payload SSR (Catatan Nuxt/SSR)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #70–#71 dari 82, seksi 6. App Configurations & 5. Rendering, Tahap 4; target praktik `v-memo`, virtual list, bundle analysis
