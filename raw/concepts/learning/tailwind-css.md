# Tailwind CSS di Vue & Nuxt

> **Urutan baca**: #63 tailwind-css dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13e. Styling (Tahap 4).
> Sebelumnya: #58–#62 → [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) · Berikutnya: #64–65 transition → [vue-transitions](/concepts/learning/vue-transitions) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa memilih utility CSS, bukan framework komponen seperti Vuetify?**
Karena komponen framework membawa pendapat desain milik orang lain — sulit
disesuaikan tanpa melawan sistemnya. Utility-first seperti Tailwind
memberi bata kosong: lebih banyak menulis kelas, tapi hasilnya persis seperti
yang didesain. Di AskVue keputusannya Tailwind; Vuetify/Quasar/Element cukup
dipelajari tingkat "tahu kapan dipakai" — trade-off ini didiskusikan di
peta [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) (seksi 13e. Styling).

Tailwind CSS adalah framework CSS **utility-first**: alih-alih menulis class komponen sendiri (`.btn`, `.card`) di file `.css`, kamu merakit tampilan langsung di template dengan **utility class atomik** seperti `flex items-center gap-2 rounded-xl border border-slate-200`. Docs resminya mendefinisikan cara kerja inti begini: Tailwind **memindai semua file HTML/JS/template** kamu untuk menemukan nama class, lalu **membuat CSS yang sesuai dan menulisnya ke file statis** — hasilnya *fast, flexible, and reliable — with zero-runtime*. Tidak ada JS yang jalan di browser untuk styling; semua sudah jadi CSS murni di build output. Di AskVue (Nuxt 4 + Tailwind v4), integrasi dilakukan lewat **Vite plugin @tailwindcss/vite**, bukan module Nuxt — alasan dan detailnya di bagian B.

Struktur halaman:

<table>
<thead>
  <tr>
    <th>
      Bagian
    </th>
    
    <th>
      Topik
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
      Konsep utility-first
    </td>
    
    <td>
      kontras component-first, kontrak "kelas di template", kapan memilih
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      Setup AskVue/Nuxt 4
    </td>
    
    <td>
      <code>
        @tailwindcss/vite
      </code>
      
      , <code>
        @import 'tailwindcss'
      </code>
      
      , <code>
        nuxt.config
      </code>
      
      , perbandingan jalur module, SSR
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      v4 vs v3
    </td>
    
    <td>
      CSS-first config (<code>
        @theme
      </code>
      
      /<code>
        @utility
      </code>
      
      /<code>
        @variant
      </code>
      
      ), breaking changes, catatan upgrade
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      Utility pokok
    </td>
    
    <td>
      layout, spacing, typography, warna, responsive, state variants, dark mode, <code>
        aria-*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      Pola komponen Vue
    </td>
    
    <td>
      <code>
        :class
      </code>
      
       dinamis, helper <code>
        cn()
      </code>
      
      , class fallthrough, class map
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      Keamanan & performa
    </td>
    
    <td>
      source detection, string dinamis, <code>
        @source inline()
      </code>
      
      , bundle CSS
    </td>
  </tr>
  
  <tr>
    <td>
      G
    </td>
    
    <td>
      Pairing animasi
    </td>
    
    <td>
      <code>
        transition-*
      </code>
      
      , <code>
        duration-*
      </code>
      
      , <code>
        animate-*
      </code>
      
       → <a href="/concepts/learning/vue-transitions">
        vue-transitions
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      H
    </td>
    
    <td>
      Alternatif framework
    </td>
    
    <td>
      Tailwind vs Vuetify vs Quasar vs Element UI (#67–69)
    </td>
  </tr>
  
  <tr>
    <td>
      I
    </td>
    
    <td>
      Pendukung
    </td>
    
    <td>
      Pitfall, Quick Reference, Best Practices, Catatan Nuxt/SSR, Sumber
    </td>
  </tr>
</tbody>
</table>

## A. Konsep Utility-First

### A.1 Dua filosofi styling: component-first vs utility-first

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Component-first (Bootstrap, Vuetify, Element UI)
    </th>
    
    <th>
      Utility-first (Tailwind)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Unit penulisan
    </td>
    
    <td>
      class bernama milik library: <code>
        btn btn-primary
      </code>
      
      , <code>
        v-card
      </code>
    </td>
    
    <td>
      class atomik bawaan: <code>
        bg-indigo-600 text-white rounded-xl px-4 py-2
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      File CSS
    </td>
    
    <td>
      sering perlu override <code>
        .btn-primary
      </code>
      
       sendiri
    </td>
    
    <td>
      jarang menulis CSS; override di tempat lewat class lain
    </td>
  </tr>
  
  <tr>
    <td>
      Kustomisasi tema
    </td>
    
    <td>
      ubah variabel/scss theme library
    </td>
    
    <td>
      ubah nilai di <code>
        @theme
      </code>
      
       atau pakai arbitrary value <code>
        w-[13px]
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Komposisi
    </td>
    
    <td>
      komponen besar siap pakai, kadang "terlalu"
    </td>
    
    <td>
      komponen dirakit sendiri dari potongan kecil
    </td>
  </tr>
  
  <tr>
    <td>
      Ukuran CSS
    </td>
    
    <td>
      file CSS library besar meski pakai sedikit
    </td>
    
    <td>
      CSS dihasilkan <strong>
        hanya
      </strong>
      
       dari class yang terdeteksi di source
    </td>
  </tr>
  
  <tr>
    <td>
      Kontrol visual
    </td>
    
    <td>
      terikat opsi API komponen library
    </td>
    
    <td>
      kontrol penuh di tiap elemen template
    </td>
  </tr>
  
  <tr>
    <td>
      Risiko utama
    </td>
    
    <td>
      "bentrok theme" saat butuh desain non-default
    </td>
    
    <td>
      duplikasi panjang string class antar template
    </td>
  </tr>
</tbody>
</table>

Component-first menjawab pertanyaan *"sudah ada komponen X?"*; utility-first menjawab *"gaya spesifik apa yang aku butuh di elemen ini sekarang?"*. Keduanya sah — pilihan AskVue utility-first dijelaskan di bagian H.

### A.2 Kontrak: class hidup di template, bukan di file CSS

Dokumentasi Tailwind menekankan paradigma ini: satu class Tailwind = **satu properti CSS** (atau set kecil yang sangat sering dipakai bersama, mis. `flex` = `display: flex`). Konsekuensinya:

1. **Tidak ada class bespoke** seperti `.hero-title` di CSS project — kalau butuh nama domain, itu urusan *component* Vue (bagian E), bukan CSS layer.
2. **Styling terdekat dengan markup** — semua keputusan visual terlihat di template [single-file-components](/concepts/learning/single-file-components), bukan "lompat" ke file `.scss` terpisah.
3. **Variants = kondisi**, bukan state JS: `hover:`, `md:`, `dark:`, `disabled:` adalah *prefix* yang menghasilkan rule CSS bersyarat (lihat docs *Hover, focus, and other states*).
4. **CSS adalah output build**, bukan artefak yang ditulis tangan: menghapus/menambah class di template otomatis menambah/mengurangi rule di build berikutnya (HMR Vite memperbaruinya instan — lihat [Vite Features](https://vite.dev/guide/features) bagian HMR).

### A.3 Kapan memilih tiap pendekatan

Pilih **utility-first (Tailwind)** bila:

- Desain produk spesifik (brand sendiri), bukit komponen generik justru memperlambat.
- Tim kecil/solo yang nyaman membaca template panjang (AskVue: solo dev + LLM agent).
- Butuh konsistensi spacing/typography dari *satu scale* bawaan (`p-4` = 1rem di mana-mana).
- Ingin CSS bundle minimal: Tailwind hanya memasukkan class yang terdeteksi (build-time purge otomatis).

Pilih **component-first (Vuetify/Quasar/Element)** bila:

- Butuh banyak widget enterprise (data table berat, date picker lengkap) dengan API standar.
- Tim besar butuh "design system jadi" dan pola kontribusi yang sudah mapan.
- Kustomisasi visual cenderung standar/templat — override Tailwind justru lebih mahal daripada memakai komponen.

Hybrid (utility + headless component) juga umum: pakai primitif aksesibel (mis. Headless UI / Radix) lalu styling dengan Tailwind — AskVue memilih jalur ini secara manual: komponen sendiri + utility, tanpa library widget.

### A.4 Anatomy sebuah class Tailwind

```text
prefix variant : utilitas nilai
     hover:bg-indigo-700
     md:flex
     dark:text-slate-100
     focus-visible:outline-2
```

- **Utilitas** (`bg`, `text`, `flex`, `px`) menentukan properti CSS apa yang dihasilkan.
- **Nilai** mengikuti skala bawaan (`px-4` → `padding-inline: 1rem`) atau arbitrary value dalam kurung siku (`max-w-[min(46rem,85%)]` — pola nyata dari `ChatBubble.vue` AskVue).
- **Variants** bisa ditumpuk dan dibaca kiri-ke-kanan di v4 (perubahan urutan dibanding v3 — lihat C.4): `dark:md:hover:bg-fuchsia-600`.

## B. Setup di AskVue / Nuxt 4 (Tailwind v4)

### B.1 Jalur resmi v4: Vite plugin, tanpa module Nuxt

Docs *Installation → Using Vite* merekomendasikan jalur paling mulus untuk framework berbasis Vite (termasuk Nuxt):

```bash
npm install tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts (proyek Vue murni)
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss()],
})
```

```css
/* src/style.css — di v4 TIDAK ADA lagi @tailwind base/utilities */
@import "tailwindcss";
```

Di **Nuxt 4**, Vite config tidak ditulis langsung sebagai `vite.config.ts` — melainkan lewat kunci `vite` di `nuxt.config.ts`. Konfigurasi nyata AskVue (`nuxt.config.ts`):

```ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
  ],
  css: ['~/assets/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  // ...routeRules, nitro, runtimeConfig lain (lihat [[nuxt-ssr-plugins]])
})
```

```css
/* app/assets/main.css */
@import 'tailwindcss';
```

Urutan logikanya:

1. `@import 'tailwindcss'` meng-inline framework + preflight ke stylesheet entry.
2. `css: ['~/assets/main.css']` meminta Nuxt memuat stylesheet itu di setiap halaman (server & client).
3. `vite.plugins: [tailwindcss()]` mengaktifkan scanner Tailwind di pipeline Vite: saat dev, setiap edit `.vue` memicu HMR; saat build, semua class yang terdeteksi dikompilasi ke CSS final.

### B.2 Kenapa tanpa module `@nuxtjs/tailwindcss` (di Tailwind v4)

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Module <code>
        @nuxtjs/tailwindcss
      </code>
      
       (jalur v3)
    </th>
    
    <th>
      Vite plugin <code>
        @tailwindcss/vite
      </code>
      
       (jalur AskVue v4)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Cara kerja
    </td>
    
    <td>
      module Nuxt yang membungkus PostCSS plugin + konfigurasi Tailwind
    </td>
    
    <td>
      plugin Vite dedicated, di <code>
        vite.plugins
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Config file
    </td>
    
    <td>
      <code>
        tailwind.config.ts
      </code>
      
       + kunci <code>
        tailwind:
      </code>
      
       di nuxt.config
    </td>
    
    <td>
      CSS-first: <code>
        @theme
      </code>
      
      /<code>
        @utility
      </code>
      
       di <code>
        main.css
      </code>
      
      ; JS config opsional via <code>
        @config
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Auto-setup
    </td>
    
    <td>
      auto-import <code>
        @tailwind
      </code>
      
       directives, safelist, dark mode class
    </td>
    
    <td>
      manual: <code>
        @import 'tailwindcss'
      </code>
      
       + <code>
        css: ['~/assets/main.css']
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Performa build
    </td>
    
    <td>
      via PostCSS (lebih lambat di v4 — docs upgrade menyarankan migrasi ke Vite plugin <em>
        for improved performance
      </em>
      
      )
    </td>
    
    <td>
      pipeline Vite native; HMR lebih cepat
    </td>
  </tr>
  
  <tr>
    <td>
      Dependency
    </td>
    
    <td>
      satu module + tailwindcss
    </td>
    
    <td>
      <code>
        tailwindcss
      </code>
      
       + <code>
        @tailwindcss/vite
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Cocok untuk
    </td>
    
    <td>
      proyek lama v3 / butuh banyak konvensi module
    </td>
    
    <td>
      Nuxt 4 baru, kontrol penuh, setup minimal
    </td>
  </tr>
</tbody>
</table>

Kunci alasan AskVue: di Tailwind v4, **PostCSS plugin bukan lagi integrasi utama** — docs resmi bahkan menyebut `tailwindcss` sebagai PostCSS plugin hanya sebagai *legacy path* (`@tailwindcss/postcss`), dan merekomendasikan Vite plugin. Module Nuxt community pada umumnya dibangun di atas jalur PostCSS/config-JS yang di v4 bukan lagi default. Dengan Vite plugin, AskVue mendapat: dependensi lebih sedikit, konfigurasi 3 baris, dan tidak ada lapisan konfigurasi ganda (module ↔ nuxt config ↔ tailwind config).

### B.3 Dampak ke SSR

Tailwind **tidak menambah runtime sama sekali** di sisi server maupun client:

- Yang di-SSR adalah **HTML dengan atribut class** — string biasa. Nuxt merender `<div class="flex items-center gap-2">` di server; browser menerima HTML + `<link>` CSS statis.
- **Tidak ada hydration mismatch** dari styling: class di HTML server dan class yang dirender ulang di client identik (asal komponen deterministik — lihat [vue-performance](/concepts/learning/vue-performance) untuk aturan SSR deterministik).
- **CSS di-build sekali** di `nuxt build`, bukan dihitung per-request. File CSS jadi bagian dari payload statis / asset Nitro.
- Dark mode berbasis **class** (`<html class="dark">`) adalah satu-satunya area yang *bisa* menyebabkan flash/geser bila keputusan class terjadi hanya di client — solusinya di bagian I (hydration) dan Catatan Nuxt/SSR.

## C. Tailwind v4 vs v3

### C.1 Konfigurasi: dari JS file ke CSS-first

Perubahan filosofis terbesar v4 (docs *Upgrade guide* + *Functions and directives*): **design token dipindahkan ke CSS**. Tidak ada `tailwind.config.js` yang wajib; customisasi hidup di CSS entry via directive:

```css
@import 'tailwindcss';

@theme {
  /* warna brand AskVue — membuat utilitas baru: bg-brand-500 dst. */
  --color-brand-50: oklch(0.97 0.01 260);
  --color-brand-500: oklch(0.58 0.21 275);
  --color-brand-600: oklch(0.51 0.22 276);

  /* font & breakpoint custom */
  --font-display: "Satoshi", "sans-serif";
  --breakpoint-3xl: 120rem;

  /* easing untuk animasi */
  --ease-snappy: cubic-bezier(0.2, 0, 0, 1);
}

/* custom utility penuh (bisa dipakai hover:/md:) */
@utility tab-4 {
  tab-size: 4;
}

/* custom variant: selector sendiri */
@custom-variant dark (&:where(.dark, .dark *));
```

Directive & function penting di v4 (semua dari docs *Functions and directives*):

<table>
<thead>
  <tr>
    <th>
      Directive / function
    </th>
    
    <th>
      Peran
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
        @import 'tailwindcss'
      </code>
    </td>
    
    <td>
      menggantikan <code>
        @tailwind base/components/utilities
      </code>
    </td>
    
    <td>
      entry <code>
        main.css
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @theme { … }
      </code>
    </td>
    
    <td>
      definisi token → CSS variables + utility baru
    </td>
    
    <td>
      <code>
        --color-brand-500
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @utility
      </code>
    </td>
    
    <td>
      custom utility yang mendukung variants
    </td>
    
    <td>
      <code>
        @utility tab-4
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @variant
      </code>
    </td>
    
    <td>
      terapkan variant Tailwind di CSS custom
    </td>
    
    <td>
      <code>
        @variant dark { … }
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @custom-variant
      </code>
    </td>
    
    <td>
      daftarkan variant kustom
    </td>
    
    <td>
      dark mode selector, <code>
        aria-asc
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @source
      </code>
    </td>
    
    <td>
      tambah path scanner di luar deteksi otomatis
    </td>
    
    <td>
      <code>
        @source "../node_modules/ui-lib"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @source inline(…)
      </code>
    </td>
    
    <td>
      safelist: paksa generate utility tertentu
    </td>
    
    <td>
      <code>
        @source inline('bg-red-500')
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @apply
      </code>
    </td>
    
    <td>
      inline utility ke CSS custom kamu
    </td>
    
    <td>
      tetap ada di v4
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @reference
      </code>
    </td>
    
    <td>
      <strong>
        wajib
      </strong>
      
       di <code>
        <style>
      </code>
      
       SFC Vue bila pakai <code>
        @apply
      </code>
      
      /<code>
        @variant
      </code>
    </td>
    
    <td>
      <code>
        @reference "../../app.css"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @config
      </code>
    </td>
    
    <td>
      muat legacy <code>
        tailwind.config.js
      </code>
      
       (kompatibilitas)
    </td>
    
    <td>
      migrasi bertahap
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @plugin
      </code>
    </td>
    
    <td>
      muat plugin JS legacy (mis. typography)
    </td>
    
    <td>
      <code>
        @plugin "@tailwindcss/typography"
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --alpha(color / 50%)
      </code>
    </td>
    
    <td>
      build-time opacity via <code>
        color-mix()
      </code>
    </td>
    
    <td>
      <code>
        color: --alpha(var(--color-lime-300) / 50%)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --spacing(4)
      </code>
    </td>
    
    <td>
      hitung nilai dari skala spacing theme
    </td>
    
    <td>
      <code>
        margin: --spacing(4)
      </code>
      
       → <code>
        calc(var(--spacing) * 4)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        theme()
      </code>
    </td>
    
    <td>
      <strong>
        deprecated
      </strong>
      
       — pakai <code>
        var(--…)
      </code>
    </td>
    
    <td>
      <code>
        var(--color-red-500)
      </code>
    </td>
  </tr>
</tbody>
</table>

### C.2 Tabel perbandingan v3 → v4 (inti)

<table>
<thead>
  <tr>
    <th>
      Topik
    </th>
    
    <th>
      v3
    </th>
    
    <th>
      v4
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Entry CSS
    </td>
    
    <td>
      <code>
        @tailwind base; @tailwind components; @tailwind utilities;
      </code>
    </td>
    
    <td>
      <code>
        @import "tailwindcss";
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Config
    </td>
    
    <td>
      <code>
        tailwind.config.js
      </code>
      
       + <code>
        theme.extend
      </code>
    </td>
    
    <td>
      <code>
        @theme
      </code>
      
       di CSS (JS config via <code>
        @config
      </code>
      
      , opsional)
    </td>
  </tr>
  
  <tr>
    <td>
      Custom utility
    </td>
    
    <td>
      <code>
        @layer utilities { .tab-4 {…} }
      </code>
    </td>
    
    <td>
      <code>
        @utility tab-4 { … }
      </code>
      
       (otomatis dapat variants, sorting by property count)
    </td>
  </tr>
  
  <tr>
    <td>
      Custom variant
    </td>
    
    <td>
      <code>
        plugin(({ addVariant }))
      </code>
    </td>
    
    <td>
      <code>
        @custom-variant name (selector)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Safelist JS
    </td>
    
    <td>
      <code>
        safelist: ['bg-red-500']
      </code>
      
       di config
    </td>
    
    <td>
      <code>
        @source inline('…')
      </code>
      
       (opsi <code>
        safelist
      </code>
      
       JS <strong>
        tidak didukung
      </strong>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Container queries
    </td>
    
    <td>
      plugin terpisah
    </td>
    
    <td>
      <strong>
        bawaan
      </strong>
      
      : <code>
        @container
      </code>
      
      , <code>
        @sm
      </code>
      
      , <code>
        @md
      </code>
      
      , <code>
        @max-md
      </code>
      
      , container named <code>
        @container/main
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Prefix
    </td>
    
    <td>
      <code>
        md:bg-red-500
      </code>
      
       dengan <code>
        prefix: 'tw-'
      </code>
      
       → <code>
        tw-md:bg-red-500
      </code>
    </td>
    
    <td>
      prefix menyerupai variant: <code>
        tw:md:hover:bg-red-500
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Important modifier
    </td>
    
    <td>
      <code>
        !bg-red-500
      </code>
      
       (di depan)
    </td>
    
    <td>
      <code>
        bg-red-500!
      </code>
      
       (di <strong>
        akhir
      </strong>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Variabel arbitrary
    </td>
    
    <td>
      <code>
        bg-[--brand]
      </code>
    </td>
    
    <td>
      <code>
        bg-(--brand)
      </code>
      
       (tanda kurung)
    </td>
  </tr>
  
  <tr>
    <td>
      PostCSS plugin
    </td>
    
    <td>
      package <code>
        tailwindcss
      </code>
    </td>
    
    <td>
      package terpisah <code>
        @tailwindcss/postcss
      </code>
      
      ; Vite: <code>
        @tailwindcss/vite
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      CLI
    </td>
    
    <td>
      <code>
        tailwindcss
      </code>
      
       CLI
    </td>
    
    <td>
      <code>
        @tailwindcss/cli
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Sass/Less/Stylus
    </td>
    
    <td>
      bisa dicampur
    </td>
    
    <td>
      <strong>
        tidak didukung
      </strong>
      
       — Tailwind = preprocessor-mu
    </td>
  </tr>
  
  <tr>
    <td>
      Browser target
    </td>
    
    <td>
      lama
    </td>
    
    <td>
      Safari 16.4+, Chrome 111+, Firefox 128+ (butuh <code>
        @property
      </code>
      
      , <code>
        color-mix()
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ring
      </code>
      
       default
    </td>
    
    <td>
      3px, biru
    </td>
    
    <td>
      <strong>
        1px
      </strong>
      
      , <code>
        currentColor
      </code>
      
       → gunakan <code>
        ring-3 ring-blue-500
      </code>
      
       bila perlu gaya v3
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        border
      </code>
      
       default color
    </td>
    
    <td>
      <code>
        gray-200
      </code>
      
       (theme)
    </td>
    
    <td>
      <code>
        currentColor
      </code>
      
       — <strong>
        wajib
      </strong>
      
       tulis warna: <code>
        border border-slate-200
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        outline-none
      </code>
    </td>
    
    <td>
      outline tak terlihat
    </td>
    
    <td>
      diganti <code>
        outline-hidden
      </code>
      
      ; <code>
        outline-none
      </code>
      
       baru = <code>
        outline-style: none
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        shadow-sm
      </code>
      
      /<code>
        rounded
      </code>
      
      /<code>
        blur
      </code>
    </td>
    
    <td>
      skala lama
    </td>
    
    <td>
      digeser: <code>
        shadow-sm
      </code>
      
      →<code>
        shadow-xs
      </code>
      
      , <code>
        shadow
      </code>
      
      →<code>
        shadow-sm
      </code>
      
      , <code>
        rounded
      </code>
      
      →<code>
        rounded-sm
      </code>
      
      , dst.
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        space-x/y
      </code>
      
       selector
    </td>
    
    <td>
      <code>
        > :not([hidden]) ~ :not([hidden])
      </code>
    </td>
    
    <td>
      <code>
        > :not(:last-child)
      </code>
      
       (margin-bottom) — rekomendasi migrasi ke <code>
        gap
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Gradient + variant
    </td>
    
    <td>
      override <code>
        from-*
      </code>
      
       mereset <code>
        to-*
      </code>
    </td>
    
    <td>
      nilai dipertahankan; <code>
        via-none
      </code>
      
       bila perlu unset
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        hover
      </code>
      
       di touch
    </td>
    
    <td>
      selalu aktif
    </td>
    
    <td>
      hanya saat <code>
        @media (hover: hover)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Transform
    </td>
    
    <td>
      <code>
        transform-none
      </code>
      
       mereset semua
    </td>
    
    <td>
      reset per properti: <code>
        scale-none
      </code>
      
      , <code>
        translate-none
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Stack variant
    </td>
    
    <td>
      kanan-ke-kiri
    </td>
    
    <td>
      <strong>
        kiri-ke-kanan
      </strong>
      
       (mirip sintaks CSS)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        resolveConfig()
      </code>
    </td>
    
    <td>
      ada
    </td>
    
    <td>
      dihapus — pakai CSS variables + <code>
        getComputedStyle
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        corePlugins
      </code>
    </td>
    
    <td>
      bisa disable
    </td>
    
    <td>
      tidak didukung
    </td>
  </tr>
</tbody>
</table>

### C.3 Catatan upgrade v3 → v4

1. Jalur resmi: `npx @tailwindcss/upgrade` (butuh **Node 20+**); jalankan di **branch baru**, review diff, uji browser.
2. Manual minimum: ganti `@tailwind *` → `@import 'tailwindcss'`; pindah dari PostCSS plugin ke `@tailwindcss/vite` (Nuxt: `vite.plugins`).
3. Audit class renamed (`shadow-sm`, `rounded`, `outline-none`, `ring`) — paling sering bikin regresi visual diam-diam.
4. Di `<style>` SFC Vue, `@apply` **tidak lagi otomatis** melihat token/utility dari `app.css` — tambahkan `@reference "../../app.css"` atau tulis properti CSS biasa dengan `var(--color-…)` (docs upgrade bagian *Using @apply with Vue…*).
5. Kalau butuh legacy JS config sementara: `@config "../../tailwind.config.js"` — tapi `corePlugins`, `safelist`, `separator` tetap tidak didukung.

### C.4 Contoh migrasi class v3 → v4 di template Vue

```html
<!-- v3 -->
<button class="!bg-indigo-600 shadow rounded ring ring-blue-500 outline-none">
  Kirim
</button>

<!-- v4: important di akhir, ring 1px→3px eksplisit, outline-hidden, rounded scale baru -->
<button class="bg-indigo-600! shadow-sm rounded-sm ring-3 ring-blue-500 outline-hidden">
  Kirim
</button>
```

## D. Utility Pokok yang Dipakai di AskVue

### D.1 Layout: flex, grid, ukuran, gap

Pola layout dominan di AskVue (sidebar + area chat): flex container dengan `gap`, max-width terkontrol, dan responsive prefix.

```html
<!-- pola shell: flex penuh viewport, sidebar disembunyikan di mobile -->
<div class="flex h-dvh w-full bg-slate-50 text-slate-800">
  <aside
    class="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex"
  >
    <!-- daftar riwayat percakapan -->
  </aside>

  <main class="flex min-w-0 flex-1 flex-col">
    <header
      class="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3"
    >
      <h1 class="text-sm font-semibold text-slate-700">AskVue</h1>
    </header>

    <div class="flex-1 overflow-y-auto px-4 py-6">
      <!-- thread pesan -->
    </div>

    <footer class="border-t border-slate-200 bg-white p-4">
      <!-- ChatInput -->
    </footer>
  </main>
</div>
```

Utility layout yang paling sering muncul:

<table>
<thead>
  <tr>
    <th>
      Utility
    </th>
    
    <th>
      CSS yang dihasilkan
    </th>
    
    <th>
      Contoh pemakaian AskVue
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        flex
      </code>
      
       / <code>
        flex-col
      </code>
    </td>
    
    <td>
      <code>
        display: flex
      </code>
      
       / <code>
        flex-direction: column
      </code>
    </td>
    
    <td>
      shell, bubble header, form input
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        items-center
      </code>
      
       / <code>
        items-baseline
      </code>
      
       / <code>
        justify-between
      </code>
      
       / <code>
        justify-end
      </code>
    </td>
    
    <td>
      alignment flex
    </td>
    
    <td>
      header card, align bubble user
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        gap-2
      </code>
      
       / <code>
        gap-4
      </code>
    </td>
    
    <td>
      <code>
        gap
      </code>
      
       (ganti <code>
        space-y-*
      </code>
      
       — lihat C.2)
    </td>
    
    <td>
      form ChatInput, daftar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flex-1
      </code>
      
       / <code>
        shrink-0
      </code>
      
       / <code>
        min-w-0
      </code>
    </td>
    
    <td>
      grow/shrink flex
    </td>
    
    <td>
      area chat mengisi sisa tinggi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        hidden md:flex
      </code>
    </td>
    
    <td>
      <code>
        display:none
      </code>
      
       → flex di ≥48rem
    </td>
    
    <td>
      sidebar mobile-first
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        grid grid-cols-3 md:grid-cols-6
      </code>
    </td>
    
    <td>
      grid responsif
    </td>
    
    <td>
      katalog (opsional)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        max-w-[min(46rem,85%)]
      </code>
    </td>
    
    <td>
      arbitrary max-width bubble
    </td>
    
    <td>
      ChatBubble (lebar pesan)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        h-dvh
      </code>
      
       / <code>
        max-h-52
      </code>
    </td>
    
    <td>
      viewport/container height
    </td>
    
    <td>
      shell & auto-grow textarea
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        overflow-y-auto
      </code>
      
       / <code>
        overflow-x-auto
      </code>
    </td>
    
    <td>
      scroll
    </td>
    
    <td>
      thread, blok kode markdown
    </td>
  </tr>
</tbody>
</table>

### D.2 Spacing, typography, warna

Skala spacing Tailwind: `0.25rem × nilai` — `px-2` = 0.5rem, `py-3` = 0.75rem. Pola AskVue konsisten: `px-4 py-3` (card), `px-2 py-2` (input), `text-sm` (body), `text-xs` (meta).

```html
<p class="whitespace-pre-wrap text-sm text-slate-800">…</p>
<span class="font-medium">Asisten</span>
<time class="text-xs text-slate-400">09.41</time>
<h2 class="text-sm font-semibold text-slate-700">{{ title }}</h2>
```

<table>
<thead>
  <tr>
    <th>
      Kelompok
    </th>
    
    <th>
      Utility
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Font size
    </td>
    
    <td>
      <code>
        text-xs
      </code>
      
       … <code>
        text-4xl
      </code>
    </td>
    
    <td>
      skala ~1.25; <code>
        text-[0.925rem]
      </code>
      
       untuk nilai lepas
    </td>
  </tr>
  
  <tr>
    <td>
      Weight
    </td>
    
    <td>
      <code>
        font-medium
      </code>
      
      , <code>
        font-semibold
      </code>
    </td>
    
    <td>
      hindari <code>
        font-bold
      </code>
      
       berlebihan di UI padat
    </td>
  </tr>
  
  <tr>
    <td>
      Color
    </td>
    
    <td>
      <code>
        text-slate-400
      </code>
      
       … <code>
        text-slate-800
      </code>
    </td>
    
    <td>
      slate = netral AskVue
    </td>
  </tr>
  
  <tr>
    <td>
      Accent
    </td>
    
    <td>
      <code>
        text-indigo-500
      </code>
      
      , <code>
        bg-indigo-600
      </code>
    </td>
    
    <td>
      indigo = aksen primer/brand
    </td>
  </tr>
  
  <tr>
    <td>
      Misc
    </td>
    
    <td>
      <code>
        whitespace-pre-wrap
      </code>
      
      , <code>
        truncate
      </code>
      
      , <code>
        leading-tight
      </code>
    </td>
    
    <td>
      chat bubble & list
    </td>
  </tr>
</tbody>
</table>

### D.3 Border, rounded, shadow, effect

```html
<section
  class="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
>
```

- `rounded-xl` / `rounded-2xl` / `rounded-tl-sm` — sudut bubble chat (ujung pengirim dikecilkan: pola nyata ChatBubble).
- `border border-slate-200` — di v4 **wajib** menulis warna border (default `currentColor`).
- `shadow-sm` — elevasi halus card; ingat skala v4 (C.2).
- `bg-slate-50`, `bg-white` — permukaan bertingkat.

### D.4 Responsive prefixes (mobile-first)

Docs *Responsive design*: setiap utility bisa diberi prefix breakpoint. Default: `sm` ≥40rem (640px), `md` ≥48rem (768px), `lg` ≥64rem (1024px), `xl` ≥80rem, `2xl` ≥96rem — semua `@media (width >= …)`.

```html
<!-- mobile: kolom; md+: sidebar tetap; lg+: padding lebih lega -->
<div class="flex flex-col gap-4 p-4 md:flex-row lg:p-6">
  <div class="md:shrink-0">…</div>
</div>
```

Aturan mobile-first yang sering keliru: **sm: bukan "layar kecil"** — `sm:text-center` hanya aktif di ≥640px. Untuk mobile pakai utilitas tanpa prefix (`text-center sm:text-left`). Untuk rentang: `md:max-xl:flex`; arbitrary: `max-[600px]:bg-sky-300`.

**Container queries (bawaan v4)** — style berdasarkan lewat *parent*, bukan viewport:

```html
<div class="@container">
  <div class="flex flex-col gap-2 @md:flex-row @md:items-center">
    <!-- konten adaptif terhadap lebar container -->
  </div>
</div>
```

Sangat relevan untuk komponen chat yang dipakai ulang di sidebar sempit maupun halaman lebar.

### D.5 State variants: hover, focus, disabled, form

Docs *Hover, focus, and other states*: variant menambahkan kondisi pseudo-class/selector. Contoh dari `ChatInput.vue` & `ChatBubble.vue` AskVue:

```html
<form
  class="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:border-indigo-400"
>
  <textarea
    class="… placeholder:text-slate-400 focus:outline-none"
  />
  <button
    class="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
    :disabled="!model.trim() || pending"
  >
    Kirim
  </button>
</form>
```

```html
<button
  class="rounded px-2 py-0.5 text-xs text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
>
  Salin
</button>
```

Variant paling berguna di UI Vue:

<table>
<thead>
  <tr>
    <th>
      Variant
    </th>
    
    <th>
      Kapan aktif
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
        hover:
      </code>
    </td>
    
    <td>
      pointer hover (<strong>
        v4: hanya <code>
          hover:hover
        </code>
        
         media
      </strong>
      
       — aman di touch)
    </td>
    
    <td>
      <code>
        hover:bg-indigo-500
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        focus:
      </code>
      
       / <code>
        focus-visible:
      </code>
    </td>
    
    <td>
      fokus keyboard maupun mouse / hanya keyboard
    </td>
    
    <td>
      <code>
        focus-visible:outline-indigo-500
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        focus-within:
      </code>
    </td>
    
    <td>
      anak di dalam elemen mendapat fokus
    </td>
    
    <td>
      ring form saat textarea fokus
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        disabled:
      </code>
    </td>
    
    <td>
      <code>
        :disabled
      </code>
    </td>
    
    <td>
      <code>
        disabled:opacity-40
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        first:
      </code>
      
       / <code>
        last:
      </code>
      
       / <code>
        odd:
      </code>
      
       / <code>
        even:
      </code>
    </td>
    
    <td>
      posisi anak
    </td>
    
    <td>
      padding list
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        placeholder:
      </code>
    </td>
    
    <td>
      <code>
        ::placeholder
      </code>
    </td>
    
    <td>
      <code>
        placeholder:text-slate-400
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        group-hover:
      </code>
    </td>
    
    <td>
      induk (class <code>
        group
      </code>
      
      ) di-hover
    </td>
    
    <td>
      reveal ikon aksi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        peer-checked:
      </code>
      
       / <code>
        peer-invalid:
      </code>
    </td>
    
    <td>
      saudara sebelumnya (class <code>
        peer
      </code>
      
      )
    </td>
    
    <td>
      label error tanpa JS
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        has-checked:
      </code>
    </td>
    
    <td>
      mengandung child dengan <code>
        :checked
      </code>
    </td>
    
    <td>
      pilih kartu pembayaran
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        aria-expanded:
      </code>
      
       / <code>
        aria-checked:
      </code>
    </td>
    
    <td>
      atribut ARIA
    </td>
    
    <td>
      menu, toggle
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        data-active:
      </code>
    </td>
    
    <td>
      <code>
        data-*
      </code>
      
       attribute
    </td>
    
    <td>
      state komponen headless
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        motion-reduce:
      </code>
    </td>
    
    <td>
      <code>
        prefers-reduced-motion: reduce
      </code>
    </td>
    
    <td>
      matikan spinner/animasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        print:
      </code>
    </td>
    
    <td>
      saat mencetak
    </td>
    
    <td>
      <code>
        print:hidden
      </code>
      
       tombol
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        open:
      </code>
    </td>
    
    <td>
      <code>
        <details>
      </code>
      
      /<code>
        <dialog>
      </code>
      
       terbuka
    </td>
    
    <td>
      border disclosure
    </td>
  </tr>
</tbody>
</table>

**Group & peer pattern** (tanpa JS tambahan):

```html
<div class="group relative">
  <img src="/avatar.jpg" alt="" class="rounded-full" />
  <button
    class="invisible transition group-hover:visible focus-visible:visible"
    aria-label="Ubah avatar"
  >
    …
  </button>
</div>

<label class="block">
  <span class="text-sm font-medium text-slate-700">Email</span>
  <input type="email" class="peer …" />
  <p class="invisible text-xs text-pink-600 peer-invalid:visible">
    Masukkan email yang valid
  </p>
</label>
```

### D.6 Dark mode (class strategy)

Docs *Dark mode*: default v4 memakai `prefers-color-scheme`. Untuk **toggle manual** (pola yang dipakai aplikasi dengan settings user — konsisten dengan store [pinia-state-management](/concepts/learning/pinia-state-management)), override variant di CSS:

```css
/* main.css */
@import 'tailwindcss';

@custom-variant dark (&:where(.dark, .dark *));
```

```html
<html class="dark">
  <body class="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      …
    </div>
  </body>
</html>
```

Alternatif atribut data (tanpa class): `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));` — aktif saat `<html data-theme="dark">`.

Skrip sinkron preferensi (dari docs, untuk hindari FOUC — jalankan inline di `<head>`):

```js
document.documentElement.classList.toggle(
  'dark',
  localStorage.theme === 'dark' ||
    (!('theme' in localStorage) &&
      window.matchMedia('(prefers-color-scheme: dark)').matches),
)
```

Di Nuxt, tempatkan pilihan ini di plugin client-side dan **render class dark dari state server** (cookie/`useState`) agar SSR dan client setara — detail di bagian *Catatan Nuxt/SSR*.

### D.7 ARIA & accessibility variants

```html
<div
  role="checkbox"
  :aria-checked="checked"
  class="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2
         aria-checked:border-indigo-500 aria-checked:bg-indigo-50"
  @click="checked = !checked"
>
  Terima syarat
</div>
```

Boolean ARIA bawaan: `aria-busy`, `aria-checked`, `aria-disabled`, `aria-expanded`, `aria-hidden`, `aria-pressed`, `aria-readonly`, `aria-required`, `aria-selected`. Nilai kustom: `aria-[sort=ascending]:bg-sky-100` atau `@custom-variant aria-asc (&[aria-sort="ascending"])`. Dukungan RTL: `ltr:ml-3 rtl:mr-3`.

## E. Pola Komponen Vue

### E.1 `:class` dinamis — array dan objek

Vue menggabungkan `class` statis dengan `:class` (lihat [template-directives](/concepts/learning/template-directives) binding & [fallthrough-attributes](/concepts/learning/fallthrough-attributes)). Bentuk idiomatik:

```vue
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  role: 'user' | 'assistant'
  active?: boolean
}>()

// array: hanya menambah kondisi boolean
const containerClass = computed(() => [
  'flex w-full px-1',
  props.role === 'user' ? 'justify-end' : 'justify-start',
])

// objek: map "class => boolean"
const chipClass = computed(() => ({
  'rounded-full border px-2 py-0.5 text-xs': true,
  'border-indigo-200 bg-indigo-50 text-indigo-700': props.active,
  'border-slate-200 bg-white text-slate-500': !props.active,
}))
</script>

<template>
  <div :class="containerClass">
    <span :class="chipClass"><slot /></span>
  </div>
</template>
```

Aturan merging Vue: **kedua string digabung** (bukan ditimpa), sehingga class default dari parent tetap hidup — kunci pola "mewariskan class" di E.3.

### E.2 Helper `cn(...)` tanpa dependensi

`clsx`/`tailwind-merge` populer, tetapi AskVue sengaja **tidak menambah dependensi**. Helper manual cukup:

```ts
// app/utils/cn.ts
type ClassValue = string | false | null | undefined | ClassValue[]

/** Gabungkan class; buang falsy. Bukan tailwind-merge — urutkan manual bila bentrok. */
export function cn(...values: ClassValue[]): string {
  const out: string[] = []
  for (const v of values) {
    if (!v) continue
    if (Array.isArray(v)) {
      const nested = cn(...v)
      if (nested) out.push(nested)
    } else {
      out.push(v)
    }
  }
  return out.join(' ')
}
```

```vue
<script setup lang="ts">
const props = withDefaults(
  defineProps<{ size?: 'sm' | 'md'; tone?: 'primary' | 'ghost' }>(),
  { size: 'md', tone: 'primary' },
)

const btnClass = computed(() =>
  cn(
    'inline-flex items-center justify-center rounded-xl font-medium transition',
    props.size === 'sm' ? 'px-2 py-1 text-xs' : 'px-4 py-2 text-sm',
    props.tone === 'primary'
      ? 'bg-indigo-600 text-white hover:bg-indigo-500'
      : 'text-slate-600 hover:bg-slate-100',
  ),
)
</script>

<template>
  <button :class="btnClass"><slot /></button>
</template>
```

Catatan: helper ini **tidak** menghapus konflik dua utility sejenis (mis. `px-2` vs `px-4`) — itu urusan urutan/tailwind-merge. Lihat pitfall "konflik utility".

### E.3 Mewariskan class dari pengguna (fallthrough)

Setiap atribut non-prop yang tidak dideklarasikan (termasuk `class` dan `style`) **jatuh ke elemen root** komponen — mekanisme [fallthrough-attributes](/concepts/learning/fallthrough-attributes). Karena Vue meng-*merge* class, pengguna bisa menambah/mengubah tanpa API props khusus:

```vue
<!-- pemakaian -->
<LayoutCard class="mb-4 shadow-none">
  <template #header>Ringkasan</template>
  Isi kartu
</LayoutCard>
```

```vue
<!-- LayoutCard.vue: root section otomatis menerima "mb-4 shadow-none" -->
<section
  class="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
>
```

Bila komponen punya **beberapa root node**, fallthrough tidak otomatis — tentukan `inheritAttrs: false` lalu tempel `$attrs` manual ke elemen pilihan:

```vue
<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>

<template>
  <div class="grid gap-3">
    <aside class="rounded-xl border border-slate-200 bg-white" v-bind="$attrs">
      <slot name="sidebar" />
    </aside>
    <section class="min-w-0"><slot /></section>
  </div>
</template>
```

### E.4 Class map di `<script setup>`

Untuk enum kecil (role, variant, status), map objek di script membuat template tetap bersih dan tetap ter-scanner (string literal class ada di file `.vue`):

```vue
<script setup lang="ts">
import { computed } from 'vue'

type Role = 'user' | 'assistant'

const props = defineProps<{ role: Role }>()

const BUBBLE: Record<Role, string> = {
  assistant:
    'bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-tl-sm',
  user: 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm',
}

const ALIGN: Record<Role, string> = {
  assistant: 'justify-start',
  user: 'justify-end',
}

// pola nyata ChatBubble.vue AskVue
const bubbleClass = computed(() => BUBBLE[props.role])
const alignClass = computed(() => ALIGN[props.role])
</script>

<template>
  <article class="flex w-full" :class="alignClass" :data-role="role">
    <div class="max-w-[min(46rem,85%)]">
      <div class="px-4 py-3 shadow-sm" :class="bubbleClass">
        <slot />
      </div>
    </div>
  </article>
</template>
```

Mengapa map menang: semua kandidat class tertulis **utuh sebagai literal** di source → scanner Tailwind menemukannya (bandingkan dengan `bg-${color}-600` yang **tidak** terdeteksi — bagian F).

### E.5 `<style>` di SFC: kapan boleh, kapan jangan

Preferensi AskVue: **utility di template dulu**. `<style>` SFC hanya untuk:

- style yang tidak mewakili satu utility (mis. `.md-body pre { … }` di `MarkdownAnswer` — banyak properti turunan untuk konten markdown hasil `marked`, terlalu verbose bila dipaksa jadi utility di tiap `v-for`).
- keyframes/animasi kustom (bagian G).

Bila tetap butuh `@apply` di SFC v4, **wajib** `@reference`:

```vue
<style scoped>
@reference "../../assets/main.css";

.fancy-title {
  @apply text-lg font-semibold tracking-tight;
}
</style>
```

Atau tanpa `@apply` sama sekali (lebih cepat — Tailwind tak perlu memproses):

```vue
<style scoped>
.fancy-title {
  color: var(--color-slate-800);
  font-size: 1.125rem;
  font-weight: 600;
}
</style>
```

Catatan: Tailwind v4 **tidak mendukung** `<style lang="sass">` bersama Tailwind (docs upgrade: no Sass/Less/Stylus).

## F. Keamanan & Performa (source detection, safelist, bundle)

### F.1 Bagaimana Tailwind "tahu" class yang kamu pakai

Docs: Tailwind **memindai file sumber** (HTML, JS, template) dan menghasilkan CSS untuk class yang ditemukan. Di v4, **deteksi otomatis** mencakup seluruh proyek (menghormati `.gitignore`), tanpa `content: []` manual. Konsekuensi penting untuk Vue:

- Class dalam **string literal** di `<template>`, `<script setup>`, bahkan di dalam map/array → **aman**, terdeteksi.
- Class yang **dibangun dinamis dari potongan** → **tidak terdeteksi**, rule tidak dibuat, style "hilang" tanpa error di console.

```html
<!-- BAHAYA: scanner tidak melihat class hasil interpolasi -->
<div :class="`bg-${tone}-600`">…</div>

<!-- AMAN: literal utuh -->
<div :class="tone === 'danger' ? 'bg-red-600' : 'bg-indigo-600'">…</div>

<!-- AMAN: map literal di script (E.4) -->
<div :class="BUBBLE[role]">…</div>
```

### F.2 Safelist di v4: `@source inline()`

Opsi JS `safelist` dari v3 **tidak didukung** v4. Penggantinya:

```css
/* main.css */
@import 'tailwindcss';

/* paksa generate utility yang tidak pernah muncul sebagai literal */
@source inline('bg-red-500');
@source inline('bg-amber-500 hover:bg-amber-600');
```

Untuk path scanner tambahan (mis. component library internal monorepo):

```css
@source "../node_modules/@my-company/ui-lib";
```

Untuk pola berulang (10+ warna status), lebih hemat: definisikan class lengkap sebagai `@utility` atau class map literal — `inline()` untuk kasus kecil/one-off.

### F.3 Bundle CSS saat build

- **Dev**: Vite menyajikan CSS lewat pipeline; edit class → HMR langsung terlihat (Vite Features: HMR integrasi first-party untuk Vue SFC).
- **Build**: `nuxt build` mengompilasi **hanya utility yang terpakai** ke CSS final; file jadi kecil relatif terhadap framework component (tak ada 300KB CSS library yang di-load sebagian).
- **Code splitting CSS Vite**: CSS dari async chunk di-extract terpisah dan dimuat bersama chunk-nya — relevan bila route memakai komponen berat (lihat [vue-performance](/concepts/learning/vue-performance)).
- **Kaidah lintas tim** (AskVue):

  1. Class ditulis sebagai literal; komposisi via `cn()` + map literal.
  2. Warna dari palet tetap (slate/indigo + brand di `@theme`) — arbitrary value untuk kasus benar-benar one-off (`max-w-[min(46rem,85%)]`).
  3. Spacing ikut skala `0.25rem` — hindari `p-[13px]` kecuali hasil kebutuhan piksel-presisi.
  4. State interaktif pakai variant (`hover:`, `focus-visible:`, `disabled:`), bukan JS toggle class.
  5. Dark mode ditulis berpasangan (`bg-white dark:bg-slate-900`) saat menyentuh surface/text.

### F.4 Performa runtime

Tailwind menambah **nol beban runtime**: tidak ada library JS styling, tidak ada CSS-in-JS, tidak ada kalkulasi specificity dynamic. Optimasi sisanya murni CSS/browser: hapus rule tak terpakai (build), gunakan `transition` hemat (G), dan hindari utility yang memicu layout besar berulang (mis. animating `width` alih-alih `transform` — topik [vue-performance](/concepts/learning/vue-performance)).

## G. Pairing dengan Animasi: Jembatan ke Vue Transitions

Utility transisi Tailwind (docs *Transitions & Animation*):

<table>
<thead>
  <tr>
    <th>
      Utility
    </th>
    
    <th>
      Peran
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        transition
      </code>
    </td>
    
    <td>
      <code>
        transition-property: color, background-color, border-color, …, outline-color, transform, filter, backdrop-filter
      </code>
      
       + default duration/easing
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        transition-colors
      </code>
    </td>
    
    <td>
      subset warna saja
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        transition-opacity
      </code>
      
       / <code>
        transition-transform
      </code>
    </td>
    
    <td>
      property spesifik
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        duration-150
      </code>
      
       / <code>
        duration-200
      </code>
    </td>
    
    <td>
      <code>
        transition-duration
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ease-out
      </code>
      
       / <code>
        ease-in-out
      </code>
      
       / <code>
        ease-snappy
      </code>
      
       (custom <code>
        --ease-*
      </code>
      
      )
    </td>
    
    <td>
      <code>
        transition-timing-function
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        delay-75
      </code>
    </td>
    
    <td>
      <code>
        transition-delay
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        animate-spin
      </code>
      
       / <code>
        animate-pulse
      </code>
      
       / <code>
        animate-bounce
      </code>
    </td>
    
    <td>
      keyframes bawaan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        motion-safe:
      </code>
      
       / <code>
        motion-reduce:
      </code>
    </td>
    
    <td>
      gate <code>
        prefers-reduced-motion
      </code>
    </td>
  </tr>
</tbody>
</table>

Contoh nyata AskVue (cursor streaming di `ChatBubble.vue`):

```html
<span
  v-if="streaming"
  class="mt-1 inline-block h-4 w-2 animate-pulse bg-indigo-500 align-middle"
  aria-label="Sedang mengetik"
/>
```

```html
<!-- micro-interaction tombol salin -->
<button
  class="rounded px-2 py-0.5 text-xs text-slate-400 transition
         hover:bg-slate-100 hover:text-slate-600"
>
  Salin
</button>
```

**Batas dua sistem** — kapan pakai mana:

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
      Perubahan properti saat state berubah (warna, opasitas, shadow)
    </td>
    
    <td>
      utility <code>
        transition-*
      </code>
    </td>
    
    <td>
      tombol hover, border form <code>
        focus-within
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Mount/unmount
      </strong>
      
       elemen (v-if, list masuk-keluar, teleport)
    </td>
    
    <td>
      <code>
        <Transition>
      </code>
      
       Vue — <a href="/concepts/learning/vue-transitions">
        vue-transitions
      </a>
    </td>
    
    <td>
      toast, modal, empty-state
    </td>
  </tr>
  
  <tr>
    <td>
      Animasi kompleks berurutan / FLIP list
    </td>
    
    <td>
      <code>
        <TransitionGroup>
      </code>
      
       / JS hooks
    </td>
    
    <td>
      reorder riwayat chat
    </td>
  </tr>
  
  <tr>
    <td>
      Animasi dekoratif tanpa JS
    </td>
    
    <td>
      <code>
        animate-pulse
      </code>
    </td>
    
    <td>
      indikator streaming
    </td>
  </tr>
</tbody>
</table>

Gabungan yang benar: gunakan `transition` Tailwind untuk *keadaan*, dan `<Transition>` Vue untuk *kehidupan elemen* — keduanya bisa bersamaan, mis. `<Transition>` menaikkan `opacity` via class Tailwind (`enter-from:opacity-0 enter-active:transition enter-active:duration-200`). Jangan memaksa `v-if` + `transition-opacity` tanpa `<Transition>`: elemen hilang **instan** tanpa animasi keluar.

## H. Alternatif UI Component Framework (baca — #67–69)

Roadmap.sh vue bagian ini bertanda **baca** (memahami lanskap, tidak wajib implementasi): #67 Vuetify, #68 Quasar, #69 Element UI. AskVue memilih **utility-first** sejak awal; pembanding:

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Tailwind CSS (utility)
    </th>
    
    <th>
      Vuetify
    </th>
    
    <th>
      Quasar
    </th>
    
    <th>
      Element UI / Element Plus
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Paradigma
    </td>
    
    <td>
      utility class di template kamu
    </td>
    
    <td>
      komponen Material Design siap pakai (<code>
        v-btn
      </code>
      
      , <code>
        v-data-table
      </code>
      
      )
    </td>
    
    <td>
      komponen all-in-one + CLI scaffolding
    </td>
    
    <td>
      komponen Vue untuk dashboard/admin
    </td>
  </tr>
  
  <tr>
    <td>
      Fokus
    </td>
    
    <td>
      styling primitives
    </td>
    
    <td>
      design system Material, API props lengkap
    </td>
    
    <td>
      fullframework (build targets multi: SPA/SSR/PWA/Cordova/…)
    </td>
    
    <td>
      tabel/form admin, ekosistem China-first
    </td>
  </tr>
  
  <tr>
    <td>
      Kustomisasi
    </td>
    
    <td>
      tak terbatas di tiap elemen; token via <code>
        @theme
      </code>
    </td>
    
    <td>
      theme via Sass/SCSS + plugin theme generator
    </td>
    
    <td>
      theme builder; lebih berat di konvensi
    </td>
    
    <td>
      theming terbatas; override CSS
    </td>
  </tr>
  
  <tr>
    <td>
      Ukuran bundle
    </td>
    
    <td>
      CSS kecil (hanya class terpakai); nol JS styling
    </td>
    
    <td>
      JS + CSS komponen terpakai (tree-shaking ada, tetapi banyak)
    </td>
    
    <td>
      runtime cukup besar (banyak komponen & util)
    </td>
    
    <td>
      per-besar; tree-shaking lumayan di Element Plus
    </td>
  </tr>
  
  <tr>
    <td>
      SSR
    </td>
    
    <td>
      netral — kelas HTML murni
    </td>
    
    <td>
      supported (Vuetify 3 untuk Vue 3)
    </td>
    
    <td>
      supported (mode SSR Quasar)
    </td>
    
    <td>
      supported (Element Plus)
    </td>
  </tr>
  
  <tr>
    <td>
      Ekosistem
    </td>
    
    <td>
      Headless UI, Heroicons, integrasi komunitas luas
    </td>
    
    <td>
      addon: labs, i18n, date adapters
    </td>
    
    <td>
      CLI, i18n, icon set, testing helpers
    </td>
    
    <td>
      ekosistem admin template melimpah
    </td>
  </tr>
  
  <tr>
    <td>
      Kurva belajar
    </td>
    
    <td>
      rendah untuk CSS, sedang untuk disiplin utility
    </td>
    
    <td>
      sedang–tinggi (banyak API komponen)
    </td>
    
    <td>
      tinggi (banyak konsep build Quasar)
    </td>
    
    <td>
      rendah (API generik)
    </td>
  </tr>
  
  <tr>
    <td>
      Paling cocok
    </td>
    
    <td>
      produk brand-spesifik, tim kecil, desain custom
    </td>
    
    <td>
      app Material, butuh banyak widget enterprise
    </td>
    
    <td>
      app multi-platform dengan banyak widget
    </td>
    
    <td>
      admin/backoffice cepat
    </td>
  </tr>
</tbody>
</table>

**Alasan AskVue memilih utility-first:**

1. UI AskVue adalah *chat workspace* sederhana (sidebar, thread bubble, form) — 80% kebutuhan tercakup flex/grid/spacing/warna; komponen enterprise jadi beban.
2. Nuxt 4 + Tailwind v4 via Vite plugin: setup minimal, tanpa lapisan module (bagian B) — konsisten dengan filosofi "konfigurasi sedikit" Nuxt.
3. Kontrol bubble chat (`rounded-tl-sm` vs `rounded-tr-sm` per role, `max-w-[min(46rem,85%)]`) lebih natural di utility daripada prop API library.
4. Zero-runtime styling mendukung skor performa (bagian F/G, [vue-performance](/concepts/learning/vue-performance)).

Vuetify/Quasar/Element tetap **layak dibaca** (#67–69) sebagai referensi: kapan produk butuh data-table canggih, date-range, tree-select, dsb. — saat itulah hybrid (utility + 1–2 library widget headless) bisa dipertimbangkan, bukan migrasi penuh.

## Perbandingan Lain

### Pemilihan tool CSS di ekosistem Vue

<table>
<thead>
  <tr>
    <th>
      Tool
    </th>
    
    <th>
      Pendekatan
    </th>
    
    <th>
      Catatan untuk AskVue
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Tailwind v4
    </td>
    
    <td>
      utility, CSS-first
    </td>
    
    <td>
      <strong>
        dipakai
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      UnoCSS
    </td>
    
    <td>
      utility engine, atomic, sangat cepat
    </td>
    
    <td>
      API mirip; ekosistem lebih kecil
    </td>
  </tr>
  
  <tr>
    <td>
      Vanilla Extract / CSS Modules
    </td>
    
    <td>
      typed CSS-in-TS / scope kelas
    </td>
    
    <td>
      lebih banyak file CSS; kurang cocok alur template-satu-tempat
    </td>
  </tr>
  
  <tr>
    <td>
      Sass/SCSS
    </td>
    
    <td>
      preprocessor klasik
    </td>
    
    <td>
      <strong>
        tidak didukung
      </strong>
      
       bersama Tailwind v4
    </td>
  </tr>
  
  <tr>
    <td>
      styled-components (Vue)
    </td>
    
    <td>
      CSS-in-JS runtime
    </td>
    
    <td>
      ada runtime; tidak perlu untuk AskVue
    </td>
  </tr>
</tbody>
</table>

### `@apply` vs utility langsung vs CSS variable

<table>
<thead>
  <tr>
    <th>
      Pendekatan
    </th>
    
    <th>
      Kelebihan
    </th>
    
    <th>
      Kekurangan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Utility langsung di template
    </td>
    
    <td>
      terdekat, ter-scanner otomatis, HMR
    </td>
    
    <td>
      class panjang saat kombinasi rumit
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @apply
      </code>
      
       di <code>
        main.css
      </code>
      
       / <code>
        @utility
      </code>
    </td>
    
    <td>
      sekali definisi, reusable
    </td>
    
    <td>
      risau "CSS tersembunyi"; butuh <code>
        @reference
      </code>
      
       di SFC
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        var(--color-…)
      </code>
      
       polos
    </td>
    
    <td>
      paling cepat, tanpa proses Tailwind
    </td>
    
    <td>
      manual properti; tanpa variants bawaan
    </td>
  </tr>
</tbody>
</table>

## Pitfall / Kesalahan Umum

1. **Class dibangun dinamis tidak ter-scanner** — `:class="`text-${color}-500`"` menghasilkan CSS kosong tanpa error. *Solusi*: literal utuh / map literal (E.4) atau `@source inline('text-red-500')` (F.2).
2. **Konflik utility & urutan CSS** — `px-2 px-4` di satu elemen tidak error, tapi hasilnya bergantung urutan stylesheet, bukan urutan di template. *Solusi*: jangan ganda satu properti; kalau perlu gabung default+override, pakai satu sumber kebenaran (map/`cn()` dengan mutakhirkan class) — helper `cn()` AskVue tidak mengganti `tailwind-merge`.
3. **@apply berlebihan** — menumpuk utility di CSS custom menyulitkan debugging (gaya "tersembunyi") dan mengikat ke `@reference` di tiap SFC. *Solusi*: `@apply` hanya untuk fragment benar-benar reusable; sisanya utility di template atau `@utility` di `main.css`.
4. **Dark mode hydration / FOUC** — menambah class `dark` hanya di client (`onMounted`) membuat SSR mengirim tema terang lalu berkedip gelap. *Solusi*: baca preferensi di plugin server (cookie/`useState`) dan render `<html :class>` dari state yang sama; sinkronkan `localStorage` + `matchMedia` seperti docs dark mode; jangan toggle class setelah paint semata.
5. **Duplikasi class antar komponen** — string `rounded-xl border border-slate-200 bg-white shadow-sm` disalin di 10 file; ubah satu = ubah sepuluh. *Solusi*: class map/`cn()` (E.2–E.4) atau `@utility card { … }` di `main.css`; kalau benar-benar komponen, naikkan ke `LayoutCard.vue`.
6. **v4 tanpa PostCSS vs dengan PostCSS** — memasang `tailwindcss` lama sebagai PostCSS plugin (jalur v3) di v4 tidak direkomendasikan: performa lebih buruk, dan package-nya pun berbeda (`@tailwindcss/postcss`). *Solusi*: Nuxt 4 → `vite.plugins: [tailwindcss()]` + `@import 'tailwindcss'`; hanya pakai `@tailwindcss/postcss` bila build-mu memang non-Vite.
7. **@apply di <style scoped> SFC error/tanpa efek di v4** — stylesheet SFC tidak lagi otomatis melihat theme/utility. *Solusi*: `@reference "../../assets/main.css"` di awal blok style, atau tulis CSS biasa dengan `var(--…)` (C.3, E.5).
8. **Border/ring "hilang" setelah upgrade** — v4 mengubah default border ke `currentColor` dan `ring` ke 1px. *Solusi*: tulis eksplisit `border-slate-200`, `ring-3 ring-blue-500`; atau base layer pemulihan gaya v3 (docs upgrade).
9. **sm: dipakai untuk mobile** — `sm:text-center` tidak aktif di layar kecil (C.4). *Solusi*: mobile = tanpa prefix; override ke atas dengan `sm:`/`md:`.
10. **hidden attribute vs md:flex** — di v4, kelas `block`/`flex` tidak lagi mengalahkan atribut `hidden`. *Solusi*: hapus `hidden` dari DOM (v-if/v-show) bila elemen harus tampil; jangan mengandalkan class menimpa `hidden`.

## Quick Reference

### Utility vs makna (paling sering di AskVue)

<table>
<thead>
  <tr>
    <th>
      Class
    </th>
    
    <th>
      Menghasilkan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        flex items-center justify-between
      </code>
    </td>
    
    <td>
      flex row, center vertical, space-between
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flex flex-col gap-4
      </code>
    </td>
    
    <td>
      kolom, jarak antar anak 1rem
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        hidden md:flex
      </code>
    </td>
    
    <td>
      sembunyi di <768px, flex di ≥768px
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        w-64 shrink-0
      </code>
    </td>
    
    <td>
      lebar 16rem, jangan menyusut
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        flex-1 min-w-0
      </code>
    </td>
    
    <td>
      isi sisa ruang, boleh wrap/min-width 0
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        max-w-[min(46rem,85%)]
      </code>
    </td>
    
    <td>
      max-width arbitrer untuk bubble
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        px-4 py-3
      </code>
    </td>
    
    <td>
      padding 1rem / 0.75rem
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        text-sm font-medium text-slate-800
      </code>
    </td>
    
    <td>
      0.875rem, 500, slate-800
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        rounded-xl border border-slate-200 bg-white shadow-sm
      </code>
    </td>
    
    <td>
      kartu/permukaan standar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        rounded-2xl rounded-tl-sm
      </code>
    </td>
    
    <td>
      bubble asisten (sudut kiri-kecil)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        bg-indigo-600 text-white hover:bg-indigo-500
      </code>
    </td>
    
    <td>
      tombol primer
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        disabled:opacity-40 disabled:cursor-not-allowed
      </code>
    </td>
    
    <td>
      tombol mati
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        placeholder:text-slate-400 focus:outline-none
      </code>
    </td>
    
    <td>
      textarea rapi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        focus-within:border-indigo-400
      </code>
    </td>
    
    <td>
      form menyala saat fokus anak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500
      </code>
    </td>
    
    <td>
      cincin fokus keyboard
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        dark:bg-slate-900 dark:text-slate-100
      </code>
    </td>
    
    <td>
      pasangan tema gelap
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        transition hover:bg-slate-100
      </code>
    </td>
    
    <td>
      transisi halus saat hover
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        animate-pulse
      </code>
    </td>
    
    <td>
      indikator streaming
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        sr-only
      </code>
    </td>
    
    <td>
      tersembunyi visual, ada untuk screen reader
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        aria-checked:bg-indigo-500
      </code>
    </td>
    
    <td>
      style mengikuti ARIA
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        group-hover:visible
      </code>
    </td>
    
    <td>
      child terlihat saat induk di-hover
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        peer-invalid:visible
      </code>
    </td>
    
    <td>
      error muncul saat input tidak valid
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        @container @md:flex-row
      </code>
    </td>
    
    <td>
      responsif terhadap parent, bukan viewport
    </td>
  </tr>
</tbody>
</table>

### Directive CSS v4 cepat

```css
@import 'tailwindcss';              /* entry */
@theme { --color-brand-500: …; }   /* token + utility baru */
@utility card { …; }               /* custom utility */
@custom-variant dark (&:where(.dark, .dark *));
@source inline('bg-red-500');      /* safelist */
@reference '../../assets/main.css'; /* di <style> SFC */
```

## Best Practices

1. **Satu stylesheet entry** (`app/assets/main.css`) berisi `@import 'tailwindcss'` + `@theme` + `@utility`/`@custom-variant` — jangan sebar konfigurasi Tailwind ke banyak file.
2. **Literal class, komposisi via script**: map `Record<Variant, string>` + `computed` + `cn()` (E.2–E.4); larang interpolasi parsial (`bg-${x}`).
3. **Palet terbatas**: slate (netral) + indigo (aksen) + brand di `@theme`; arbitrary value hanya untuk ukuran unik.
4. **Mobile-first**: desain layout dasar dulu, layer `sm:`/`md:`/`lg:` di atas; sidebar via `hidden md:flex`.
5. **Interaksi via variant, bukan JS class toggle**: `hover:`, `focus-visible:`, `disabled:`, `group-*`, `peer-*`, `aria-*` (D.5–D.7).
6. **Dark mode berpasangan** pada surface/text utama + `@custom-variant dark` class strategy; state tema dari Pinia/cookie yang juga dipakai SSR.
7. **Aksesibilitas bawaan**: `focus-visible` outline jangan dihapus tanpa gantian; `sr-only` untuk label tersembunyi; `motion-reduce:` untuk animasi; jangan andalkan `hover:` saja (v4 sudah `hover:hover`, tapi tetap sediakan affordance non-hover).
8. **<style> SFC hemat**: hanya untuk rule multi-properti (mis. `.md-body` markdown) dan keyframes; bila perlu `@apply`, awali `@reference`.
9. **Micro-transition** `transition` + `duration-150/200` untuk perubahan state; **mount/unmount** serahkan ke `<Transition>` ([vue-transitions](/concepts/learning/vue-transitions)).
10. **Audit visual saat upgrade v3→v4**: cek `shadow`/`rounded`/`outline`/`ring`/`border` (C.2–C.3) sebelum merge.

## Catatan Nuxt/SSR

- **Tailwind = HTML + CSS statis**: Nuxt merender atribut `class` di server; tidak ada JS styling di client — aman untuk hydration selama isi komponen deterministik.
- **Pemasangan Nuxt 4**: `css: ['~/assets/main.css']` + `vite.plugins: [tailwindcss()]`; jangan pasang `@nuxtjs/tailwindcss` module di setup v4 baru (B.2).
- **Jangan** memasang utility Tailwind secara kondisional berdasarkan `import.meta.client` — class harus sama di server & client.
- **Dark mode**: render class tema di `<html>` dari state server (cookie/`useState`) untuk cegah flash; toggle client hanya untuk perubahan eksplisit user.
- **Prerender/SSG** (`routeRules: { '/artikel/**': { prerender: true } }` di AskVue): CSS final sudah komplit — halaman statis tidak membutuhkan Tailwind di runtime sama sekali.
- **CSP**: Tailwind v4 murni CSS (tanpa inline JS eval) — ramah Content-Security-Policy; nonce diperlukan hanya untuk script Nuxt itu sendiri.
- Keterkaitan performa menyeluruh: CSS kecil + zero-runtime + HMR cepat = kontribusi nyata ke metrik Tahap 4 (peta seksi 13e & 6) — lihat [vue-performance](/concepts/learning/vue-performance), dan untuk pola render/async terkait [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins), [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components).

## Sumber

Dokumentasi resmi (diverifikasi via fetch, 2026-10-16):

- Tailwind CSS Docs (utama, konsep utility-first & zero-runtime): [https://tailwindcss.com/docs](https://tailwindcss.com/docs)
- Installation → Using Vite (`npm i tailwindcss @tailwindcss/vite`, `@import "tailwindcss"`): [https://tailwindcss.com/docs/installation/using-vite](https://tailwindcss.com/docs/installation/using-vite)
- Responsive design (breakpoints, mobile-first, container queries): [https://tailwindcss.com/docs/responsive-design](https://tailwindcss.com/docs/responsive-design)
- Dark mode (`@custom-variant dark`, data attribute, system theme): [https://tailwindcss.com/docs/dark-mode](https://tailwindcss.com/docs/dark-mode)
- Hover, focus, and other states (variants, group/peer, ARIA, media queries): [https://tailwindcss.com/docs/hover-focus-and-other-states](https://tailwindcss.com/docs/hover-focus-and-other-states)
- Upgrade guide (v3 → v4, breaking changes, `@reference` di Vue SFC): [https://tailwindcss.com/docs/upgrade-guide](https://tailwindcss.com/docs/upgrade-guide)
- Functions and directives (`@theme`, `@utility`, `@source`, `@apply`, `@reference`): [https://tailwindcss.com/docs/functions-and-directives](https://tailwindcss.com/docs/functions-and-directives)
- Vite Features (HMR, CSS pipeline, code splitting CSS): [https://vite.dev/guide/features](https://vite.dev/guide/features)

Catatan URL: docs Tailwind v4 memakai `/docs/installation/using-vite` (bukan `/with-vite` — path lama nonaktif).

## Related

- [single-file-components](/concepts/learning/single-file-components) — tempat utility class hidup: `<template>` SFC
- [template-directives](/concepts/learning/template-directives) — binding `:class`, `v-if`/`v-show` vs atribut `hidden`
- [template-syntax](/concepts/learning/template-syntax) — ekspresi interpolasi yang aman untuk scanner
- [fallthrough-attributes](/concepts/learning/fallthrough-attributes) — mewariskan `class` ke root komponen
- [vue-transitions](/concepts/learning/vue-transitions) — mount/unmount animation (pasangan `transition-*`)
- [teleport-dynamic-components](/concepts/learning/teleport-dynamic-components) — styling overlay/modal yang di-teleport
- [vue-performance](/concepts/learning/vue-performance) — zero-runtime CSS, bundle, metrik Tahap 4
- [error-handling](/concepts/learning/error-handling) — state error UI (`bg-red-50`, `aria-invalid`)
- [pinia-state-management](/concepts/learning/pinia-state-management) — state tema dark mode & preferensi UI
- [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) — konteks SSR/routeRules AskVue
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — peta posisi #63, seksi 13e. Styling
