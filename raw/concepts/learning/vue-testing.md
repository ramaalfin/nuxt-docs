# Testing Vue: Vitest, Vue Testing Library & Playwright

> **Urutan baca**: #74 vitest, #75 vue-testing-library, #76 playwright dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 13b. Testing (Tahap 4).
> Sebelumnya: #72–73 debugging → [vue-debugging](/concepts/learning/vue-debugging) dan [error-handling](/concepts/learning/error-handling) · Berikutnya: #77 cypress (gap — ditutup Tahap 5), #78 vueuse → [vueuse](/concepts/learning/vueuse) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa menulis test di Vue bukan sekadar expect(component).toBeOk?**
Karena yang diuji bukan tampilan, tapi **perilaku**: saat pengguna mengklik
tombol, apakah state berubah, apakah request terkirim, apakah error tampil?
Vue Testing Library memaksa menulis test dari sudut pandang pengguna (query
by role, klik by text) sehingga test tidak rusak saat implementasi direfactor.
Di AskVue semua pola ini dipraktikkan: unit test composable, component test,
dan E2E Playwright.

Halaman ini menutup **tiga topik di seksi 13b. Testing peta Vue**: #74 **Vitest** (runner unit/component test berbasis Vite), #75 **Vue Testing Library** (pustaka render + query berbasis DOM, bukan instance komponen), dan #76 **Playwright** (runner E2E di browser sungguhan). Docs Vue di halaman `Scaling Up → Testing` memberi kerangkanya: ada **tiga tipe test** — *unit*, *component*, *end-to-end* — masing-masing melindungi dari jenis bug berbeda, dan rekomendasi resminya adalah **Vitest** untuk unit/component serta **Playwright** untuk E2E.

Konteks nyata yang dipakai sebagai contoh sepanjang halaman: **AskVue** (Nuxt 4 + Vue 3.5) dengan **Vitest 5** (`vitest@^5.0.3`), **Vue Testing Library 8** (`@testing-library/vue@^8.1.0`), `@vue/test-utils@^2.5.1`, **jsdom 30**, tanpa `@nuxt/test-utils` dan tanpa Playwright (E2E dijadwalkan Tahap 4). Saat ini: **6 file spec, 48 test, semua hijau** (`npm test` → `vitest run`). Detail inventaris di bagian H.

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
      Strategi
    </td>
    
    <td>
      piramida 4 lapis, anatomi test, behavior vs implementation
    </td>
  </tr>
  
  <tr>
    <td>
      B
    </td>
    
    <td>
      Vitest
    </td>
    
    <td>
      config nyata AskVue, <code>
        describe/it/expect
      </code>
      
      , hooks, <code>
        vi.*
      </code>
      
      , fake timers, coverage
    </td>
  </tr>
  
  <tr>
    <td>
      C
    </td>
    
    <td>
      Vue Testing Library
    </td>
    
    <td>
      filosofi, <code>
        render
      </code>
      
      , queries, <code>
        fireEvent
      </code>
      
       vs <code>
        userEvent
      </code>
      
      , async, cleanup
    </td>
  </tr>
  
  <tr>
    <td>
      D
    </td>
    
    <td>
      Layer per lapis
    </td>
    
    <td>
      zod murni, store Pinia, middleware, composable SSE, komponen
    </td>
  </tr>
  
  <tr>
    <td>
      E
    </td>
    
    <td>
      Mocking rules
    </td>
    
    <td>
      batas modular, auto-import Nuxt, <code>
        import.meta.client
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      F
    </td>
    
    <td>
      Playwright E2E
    </td>
    
    <td>
      anatomi, locator, web-first assertions, <code>
        page.route
      </code>
      
      , server, CI
    </td>
  </tr>
  
  <tr>
    <td>
      G
    </td>
    
    <td>
      Coverage & quality
    </td>
    
    <td>
      apa yang layak dicover, threshold ≥80%
    </td>
  </tr>
  
  <tr>
    <td>
      H
    </td>
    
    <td>
      Praktik AskVue
    </td>
    
    <td>
      48 test, rencana unit <code>
        useChatStream
      </code>
      
       + E2E login→chat→riwayat
    </td>
  </tr>
  
  <tr>
    <td>
      I–O
    </td>
    
    <td>
      Pitfall, Perbandingan, Quick Reference, Best Practices, Nuxt/SSR, Sumber, Related
    </td>
    
    <td>
      
    </td>
  </tr>
</tbody>
</table>

## A. Piramida & Strategi Pengujian

### A.1 Empat lapis (plus visual) dan biayanya

Docs Vue mendefinisikan tiga tipe test; praktik modern menambah lapis **integration in-process** (store + middleware + API client dalam satu proses test) dan opsional **visual regression**. Tabel berikut adalah panduan pemilihan lapis, bukan aturan kaku:

<table>
<thead>
  <tr>
    <th>
      Lapis
    </th>
    
    <th>
      Alat
    </th>
    
    <th>
      Kecepatan per test
    </th>
    
    <th>
      Flake
    </th>
    
    <th>
      Biaya tulis/run
    </th>
    
    <th>
      Apa yang diuji
    </th>
    
    <th>
      Contoh di AskVue
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Unit murni
      </strong>
      
       (tanpa DOM)
    </td>
    
    <td>
      Vitest, <code>
        environment: 'node'
      </code>
    </td>
    
    <td>
      ~1–5 ms
    </td>
    
    <td>
      nihil
    </td>
    
    <td>
      sangat rendah
    </td>
    
    <td>
      logika fungsi, skema zod, parser
    </td>
    
    <td>
      <code>
        validateLogin
      </code>
      
      , <code>
        parseSseChunk
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Unit komponen/composable
      </strong>
    </td>
    
    <td>
      Vitest + jsdom
    </td>
    
    <td>
      ~10–50 ms
    </td>
    
    <td>
      rendah
    </td>
    
    <td>
      rendah
    </td>
    
    <td>
      render, props, emit, reaktivitas
    </td>
    
    <td>
      <code>
        ChatBubble
      </code>
      
      , <code>
        MarkdownAnswer
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Integration in-process
      </strong>
    </td>
    
    <td>
      Vitest + VTL + Pinia
    </td>
    
    <td>
      ~30–100 ms
    </td>
    
    <td>
      rendah–sedang
    </td>
    
    <td>
      sedang
    </td>
    
    <td>
      store + middleware + API client + form
    </td>
    
    <td>
      <code>
        stores.spec.ts
      </code>
      
      , <code>
        login-form.spec.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        E2E
      </strong>
    </td>
    
    <td>
      Playwright (browser nyata)
    </td>
    
    <td>
      ~1–10 dtk
    </td>
    
    <td>
      sedang–tinggi
    </td>
    
    <td>
      tinggi
    </td>
    
    <td>
      lintas halaman, router, SSR/CSR, jaringan, storage
    </td>
    
    <td>
      login → chat → riwayat (rencana)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Visual regression
      </strong>
    </td>
    
    <td>
      Playwright <code>
        toHaveScreenshot
      </code>
      
      , Vitest Browser Mode
    </td>
    
    <td>
      ~1–3 dtk
    </td>
    
    <td>
      sedang
    </td>
    
    <td>
      tinggi
    </td>
    
    <td>
      pixel/perubahan tampilan
    </td>
    
    <td>
      belum dipakai (opsional)
    </td>
  </tr>
</tbody>
</table>

Prinsip dari docs Vue yang menentukan isi tiap lapis:

- **Unit test** memverifikasi input → output/side effect satu fungsi, class, composable, atau module; boleh mock lingkungan besar (state awal, class kompleks, modul pihak ketiga, jaringan).
- **Component test** memverifikasi komponen *mount*, *render*, bisa diajak berinteraksi, dan berperilaku benar; lebih berat dari unit, dan **seharusnya tidak mock komponen anak** — interaksilah seperti pengguna.
- **E2E test** memverifikasi fitur lintas halaman terhadap aplikasi **build produksi**, dengan request jaringan sungguhan; inilah yang menangkap masalah router, store top-level, layout, aset publik, dan penanganan request yang mustahil terdeteksi dari dua lapis di atas.

### A.2 Anatomi satu test

Kerangka dasar Vitest sama dengan Jest (`describe` → `it`/`test` → `expect`), sehingga pola pikirnya bisa dibawa dari materi mana pun:

```ts
// tests/unit/sum.spec.ts — anatomi minimal
import { describe, it, expect } from 'vitest'

function increment(current: number, max = 10): number {
  return current < max ? current + 1 : current
}

describe('increment', () => {
  it('menambah 1', () => {
    expect(increment(0, 10)).toBe(1)
  })

  it('berhenti di max', () => {
    expect(increment(10, 10)).toBe(10)
  })

  it('default max 10', () => {
    expect(increment(10)).toBe(10)
  })
})
```

Bagian-bagiannya:

<table>
<thead>
  <tr>
    <th>
      Bagian
    </th>
    
    <th>
      Fungsi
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
        describe(name, fn)
      </code>
    </td>
    
    <td>
      mengelompokkan test yang saling terkait
    </td>
    
    <td>
      boleh bersarang; nama grup = unit/kelas/komponen
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        it
      </code>
      
       / <code>
        test(name, fn)
      </code>
    </td>
    
    <td>
      satu perilaku yang bisa lulus/gagal
    </td>
    
    <td>
      sinonim di Vitest; tulis dalam bentuk kalimat hasil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        expect(value)
      </code>
    </td>
    
    <td>
      membangun assertion
    </td>
    
    <td>
      matcher: <code>
        toBe
      </code>
      
       (referensi/primitif), <code>
        toEqual
      </code>
      
       (deep)
    </td>
  </tr>
  
  <tr>
    <td>
      hook <code>
        beforeEach
      </code>
      
      /<code>
        afterEach
      </code>
    </td>
    
    <td>
      setup/teardown per test
    </td>
    
    <td>
      jalur tercepat ke test yang bocor antar kasus
    </td>
  </tr>
  
  <tr>
    <td>
      hook <code>
        beforeAll
      </code>
      
      /<code>
        afterAll
      </code>
    </td>
    
    <td>
      setup/teardown per file
    </td>
    
    <td>
      untuk resource mahal (build, server)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        async
      </code>
      
       test
    </td>
    
    <td>
      perilaku berbasis Promise
    </td>
    
    <td>
      selalu <code>
        await
      </code>
      
       API async, jangan andalkan urutan mikrotask
    </td>
  </tr>
</tbody>
</table>

Pemberian nama yang baik: tulis **perilaku yang diharapkan**, bukan implementasi — `"login gagal 400 → loginError terisi, token tetap null"` jauh lebih berguna daripada `"test store #2"`. Nama test yang baik membuat test berfungsi sebagai dokumentasi hidup (bagian G).

### A.3 Test behavior, jangan implementation detail

DO/DON'T dari docs Vue (`Component Testing → Recommendation`):

<table>
<thead>
  <tr>
    <th>
      DO
    </th>
    
    <th>
      DON'T
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Untuk logika visual: assert output render yang benar dari props/slot masukan
    </td>
    
    <td>
      Assert state privat instance komponen (<code>
        wrapper.vm.*
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Untuk logika perilaku: assert update render atau event ter-emit sebagai respons input pengguna
    </td>
    
    <td>
      Uji method privat — membuat test rapuh terhadap refactor
    </td>
  </tr>
  
  <tr>
    <td>
      Klik elemen <strong>
        sebagaimana pengguna mengklik
      </strong>
    </td>
    
    <td>
      Andalkan snapshot HTML murni sebagai satu-satunya assertion
    </td>
  </tr>
  
  <tr>
    <td>
      Test publik interface: props, events, slots, DOM yang terlihat
    </td>
    
    <td>
      Mock komponen anak (kecuali whitebox test yang disadari)
    </td>
  </tr>
  
  <tr>
    <td>
      Kalau method perlu diuji berat → ekstrak jadi util murni, tulis unit test khusus
    </td>
    
    <td>
      Menembak ref internal (<code>
        ref="inputEl"
      </code>
      
      , <code>
        setupState
      </code>
      
      ) dari luar
    </td>
  </tr>
</tbody>
</table>

Kalimat kunci docs Vue: **"test what a component does, not how it does it."** Dan kutipan Kent C. Dodds yang dikutip docs Vue: *"The more your tests resemble how your software is used, the more confidence they can give you."* — inilah dasar filosofi Vue Testing Library di bagian C.

Dua mode pengujian komponen menurut docs Vue:

1. **Whitebox (unit testing)** — sadar akan detail implementasi; fokus *mengisolasi* komponen; lazimnya mock anak, siapkan state plugin (Pinia). Murah, tapi rapuh.
2. **Blackbox (component testing)** — tidak peduli detail implementasi; mock sesedikit mungkin; render semua anak; dekat dengan *integration test*. Lebih lambat sedikit, jauh lebih tahan refactor.

AskVue memakai keduanya: `ChatBubble.spec.ts` blackbox (render + assert DOM), sementara `login-form.spec.ts` *partly* whitebox (stub `useRouter`/`useRoute` global agar alur navigasi bisa diajak bicara).

### A.4 Aturan pemilihan lapis (decision rules)

<table>
<thead>
  <tr>
    <th>
      Pertanyaan
    </th>
    
    <th>
      Lapis
    </th>
    
    <th>
      Alasan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Ini fungsi murni / skema / parser?
    </td>
    
    <td>
      Unit murni
    </td>
    
    <td>
      tanpa DOM = tanpa flake, debugging milidetik
    </td>
  </tr>
  
  <tr>
    <td>
      Ini composable yang hanya pakai reaktivitas?
    </td>
    
    <td>
      Unit — panggil langsung
    </td>
    
    <td>
      lihat bagian D.4 & <a href="/concepts/learning/composition-api">
        composition-api
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      Ini composable yang pakai lifecycle/provide-inject?
    </td>
    
    <td>
      Unit + host component kecil (<code>
        withSetup
      </code>
      
      )
    </td>
    
    <td>
      docs Vue: perlu wrapper host
    </td>
  </tr>
  
  <tr>
    <td>
      Ini komponen dengan props/emit/template?
    </td>
    
    <td>
      Component (VTL)
    </td>
    
    <td>
      assert DOM + <code>
        emitted()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Ini interaksi form + store + navigasi?
    </td>
    
    <td>
      Integration in-process
    </td>
    
    <td>
      satu file spec, mock batas API
    </td>
  </tr>
  
  <tr>
    <td>
      Ini alur lintas halaman / storage / SSR / router nyata?
    </td>
    
    <td>
      E2E Playwright
    </td>
    
    <td>
      sat-satunya yang melihat ketiganya
    </td>
  </tr>
  
  <tr>
    <td>
      Ini kepekaan visual (layout, tema, a11y role)?
    </td>
    
    <td>
      Component + role assertion; opsional visual
    </td>
    
    <td>
      role = a11y sekaligus kontrak
    </td>
  </tr>
</tbody>
</table>

Aturan ekonomi: **tulis test di lapis termurah yang bisa menangkap bug-nya.** E2E dulu (segalanya E2E) membuat suite lambat dan flaky; unit saja tanpa E2E meninggalkan celah integrasi router/store. Keseimbangan AskVue: unit murni + component + integration menebar jaring rapat, E2E hanya untuk 3 alur kritikal (bagian H).

## B. Vitest

### B.1 Setup: `vitest.config.ts` AskVue (nyata, bisa dijalankan)

Vitest membaca `vite.config.*` secara bawaan; karena Nuxt sudah memiliki dunia Vite-nya sendiri, AskVue memakai **config terpisah** khusus test:

```ts
// vitest.config.ts — AskVue (asli, 23 baris)
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  define: {
    // Meniru build client Nuxt — jsdom adalah browser-simulator
    'import.meta.client': 'true',
  },
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./app', import.meta.url)),
      '@': fileURLToPath(new URL('./app', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.spec.ts'],
    css: false,
  },
})
```

Kenapa tiap opsi ada (semua keputusan ini punya pitfall-nya sendiri — lihat bagian I):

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
      Kalau dihilangkan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        plugins: [vue()]
      </code>
    </td>
    
    <td>
      compile <code>
        .vue
      </code>
      
       (SFC) saat di-import test
    </td>
    
    <td>
      <code>
        Failed to resolve import: *.vue
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        define: { 'import.meta.client': 'true' }
      </code>
    </td>
    
    <td>
      meniru build client Nuxt
    </td>
    
    <td>
      cabang <code>
        if (import.meta.client)
      </code>
      
       di kode app tidak pernah terbaca benar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        resolve.alias ~/@ → ./app
      </code>
    </td>
    
    <td>
      membolehkan <code>
        import ... from '~/components/X.vue'
      </code>
      
       persis seperti di app
    </td>
    
    <td>
      semua import path spec harus relatif (<code>
        ../../app/...
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        environment: 'jsdom'
      </code>
    </td>
    
    <td>
      DOM + <code>
        window
      </code>
      
       + <code>
        localStorage
      </code>
      
       sungguhan
    </td>
    
    <td>
      <code>
        document is not defined
      </code>
      
      ; jsdom 30 dipilih di atas <code>
        happy-dom
      </code>
      
       (docs Vue memakai <code>
        happy-dom
      </code>
      
      , keduanya sah)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        globals: true
      </code>
    </td>
    
    <td>
      <code>
        describe/it/expect/vi
      </code>
      
       global + <strong>
        global <code>
          afterEach
        </code>
      </strong>
    </td>
    
    <td>
      VTL tidak auto-<code>
        cleanup()
      </code>
      
       (lihat C.5); perlu import manual & <code>
        types: ["vitest/globals"]
      </code>
      
       di tsconfig
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        include: ['tests/**/*.spec.ts']
      </code>
    </td>
    
    <td>
      pola file yang dijalankan
    </td>
    
    <td>
      default Vitest mencari <code>
        *.test.*
      </code>
      
      /<code>
        *.spec.*
      </code>
      
       di mana pun, bisa ketemu file lama
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        css: false
      </code>
    </td>
    
    <td>
      jangan parse CSS Tailwind 4
    </td>
    
    <td>
      run lebih lambat, tanpa nilai tambah untuk assertion DOM
    </td>
  </tr>
</tbody>
</table>

Tambahan di `tsconfig.json` ketika `globals: true`:

```json
{
  "compilerOptions": {
    "types": ["vitest/globals"]
  }
}
```

Skrip di `package.json` AskVue:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

Perintah yang lazim: `npx vitest` (watch), `npx vitest run` (sekali), `npx vitest run tests/unit/stores.spec.ts` (satu file), `npx vitest -t "persist"` (filter nama test), `npx vitest --coverage` (bagian B.8), `npx vitest --ui` (Vitest UI).

### B.2 API inti: `describe`, `it`, `test`, hooks, filter

```ts
import { describe, it, test, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from 'vitest'

describe('group', () => {
  // sekali per file
  beforeAll(() => { /* mis. siapkan fixture berat */ })
  afterAll(() => { /* tutup */ })

  // sekali per test di dalam grup ini
  beforeEach(() => { localStorage.clear() })
  afterEach(() => { vi.restoreAllMocks() })

  it('satu perilaku', () => { expect(1).toBe(1) })
  test('alias it', () => { expect(true).toBe(true) })

  it.skip('dilewati sementara', () => {})
  it.todo('belum ditulis — tercatat di hasil run')
  it.only('hanya ini yang jalan — jangan di-commit')
  it.concurrent('bisa paralel dalam satu file', async () => {
    await Promise.resolve()
  })
})
```

<table>
<thead>
  <tr>
    <th>
      API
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
        beforeEach
      </code>
      
       / <code>
        afterEach
      </code>
    </td>
    
    <td>
      dijalankan mengelilingi <strong>
        setiap
      </strong>
      
       <code>
        it
      </code>
      
       di scope-nya; urutan: hook luar → hook dalam
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        beforeAll
      </code>
      
       / <code>
        afterAll
      </code>
    </td>
    
    <td>
      sekali per file (atau per <code>
        describe
      </code>
      
       bila dideklarasi di dalamnya)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        it.skip
      </code>
      
       / <code>
        it.only
      </code>
      
       / <code>
        it.todo
      </code>
    </td>
    
    <td>
      lewati / jalankan hanya ini / catat sebagai rencana
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        it.concurrent
      </code>
    </td>
    
    <td>
      test dalam satu file dijalankan paralel — aman hanya bila tidak berbagi state
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        sequence.hooks
      </code>
      
       config
    </td>
    
    <td>
      <code>
        stack
      </code>
      
       (default, semua <code>
        beforeEach
      </code>
      
       luar dulu) vs <code>
        list
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        testTimeout
      </code>
      
       (default 5000 ms)
    </td>
    
    <td>
      timeout per test; naikkan per-file dengan <code>
        it('...', fn, 20_000)
      </code>
      
       atau <code>
        vi.setConfig({ testTimeout })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        allowOnly: false
      </code>
      
       di CI
    </td>
    
    <td>
      mencegah <code>
        it.only
      </code>
      
       lolos ke produksi CI
    </td>
  </tr>
</tbody>
</table>

### B.3 Matcher `expect`

<table>
<thead>
  <tr>
    <th>
      Matcher
    </th>
    
    <th>
      Kegunaan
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
        toBe(x)
      </code>
    </td>
    
    <td>
      keseimbangan ketat <code>
        ===
      </code>
      
       (primitif, referensi)
    </td>
    
    <td>
      <code>
        expect(count.value).toBe(1)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toEqual(x)
      </code>
    </td>
    
    <td>
      deep equality (objek/array, tanpa metode)
    </td>
    
    <td>
      <code>
        expect(err).toEqual({ email: '…' })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toMatchObject(x)
      </code>
    </td>
    
    <td>
      sebagian properti cocok
    </td>
    
    <td>
      <code>
        expect(res).toMatchObject({ response: { status: 401 } })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toBeTruthy
      </code>
      
       / <code>
        toBeFalsy
      </code>
      
       / <code>
        toBeNull
      </code>
      
       / <code>
        toBeUndefined
      </code>
      
       / <code>
        toBeNaN
      </code>
    </td>
    
    <td>
      nilai kebenaran/kekosongan
    </td>
    
    <td>
      <code>
        expect(token).toBeNull()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toContain(x)
      </code>
      
       / <code>
        toContainEqual(x)
      </code>
    </td>
    
    <td>
      array/string/stringify
    </td>
    
    <td>
      <code>
        expect(messages).toContainEqual(…)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toHaveLength(n)
      </code>
      
       / <code>
        toHaveLength
      </code>
    </td>
    
    <td>
      panjang array/string/node list
    </td>
    
    <td>
      <code>
        expect(alerts).toHaveLength(2)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toHaveBeenCalled*
      </code>
    </td>
    
    <td>
      panggilan mock: <code>
        Times(n)
      </code>
      
      , <code>
        With(…)
      </code>
      
      , <code>
        Once
      </code>
    </td>
    
    <td>
      <code>
        expect(apiMock.post).not.toHaveBeenCalled()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toHaveResolvedWith
      </code>
      
       / <code>
        toHaveThrown
      </code>
    </td>
    
    <td>
      hasil mock async
    </td>
    
    <td>
      <code>
        expect(store.refresh).toHaveBeenCalledTimes(1)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toThrow(err?)
      </code>
    </td>
    
    <td>
      exception sinkron
    </td>
    
    <td>
      <code>
        expect(() => parse(bad)).toThrow()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        rejects
      </code>
      
       / <code>
        resolves
      </code>
    </td>
    
    <td>
      unwrap Promise
    </td>
    
    <td>
      <code>
        await expect(client.get('/x')).rejects.toMatchObject({…})
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        expect.any(Type)
      </code>
      
       / <code>
        expect.stringContaining()
      </code>
    </td>
    
    <td>
      matcher asimetris
    </td>
    
    <td>
      <code>
        expect.any(String)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        expect.closeTo(n, digits)
      </code>
    </td>
    
    <td>
      floating point
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toMatchSnapshot()
      </code>
      
       / <code>
        toMatchInlineSnapshot()
      </code>
    </td>
    
    <td>
      snapshot — <strong>
        pelengkap, bukan pengganti
      </strong>
      
       assertion perilaku
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        expect.soft(x)
      </code>
    </td>
    
    <td>
      assertion gagal tetap lanjut ke assertion berikutnya
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

### B.4 `vi.fn`, `vi.spyOn`, `vi.mocked` — mock fungsi

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('mock fungsi', () => {
  it('vi.fn tanpa implementasi → undefined, catat argumen', () => {
    const fn = vi.fn()
    fn('a', 1)

    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('a', 1)
    expect(fn).toHaveReturnedWith(undefined)
  })

  it('mockReturnValue / Once / Implementation', () => {
    const rand = vi.fn(() => 0.5)
    rand.mockReturnValueOnce(0.1)

    expect(rand()).toBe(0.1) // sekali saja
    expect(rand()).toBe(0.5) // sisanya
  })

  it('vi.spyOn mempertahankan implementasi asli sampai di-override', () => {
    const cart = { getApples: () => 42 }
    const spy = vi.spyOn(cart, 'getApples').mockImplementation(() => 7)

    expect(cart.getApples()).toBe(7)
    expect(spy).toHaveBeenCalled()
    spy.mockRestore() // kembali ke 42
    expect(cart.getApples()).toBe(42)
  })

  it('vi.mocked memberi tipe TypeScript pada ekspor yang di-mock', () => {
    const post = vi.fn()
    vi.mocked(post).mockResolvedValue({ data: {} })
    expect(typeof post).toBe('function')
  })
})
```

Metode instance mock: `mockClear()` (hapus riwayat panggilan), `mockReset()` (riwayat + hapus implementasi), `mockRestore()` (kembali ke asli; hanya untuk `vi.spyOn`), `mockImplementation(fn)`, `mockImplementationOnce(fn)`, `mockReturnValue*`, `mockResolvedValue*`, `mockRejectedValue*`, `getMockImplementation()`. Untuk membersihkan global: `vi.clearAllMocks()`, `vi.resetAllMocks()`, `vi.restoreAllMocks()` (biasanya di `afterEach`, atau set `test.restoreMocks: true` di config).

Pilihan di AskVue: `apiMock.post.mockReset()` dipanggil di `beforeEach` (riwayat bersih tiap test), sementara `vi.restoreAllMocks()` dipakai di `api-client.spec.ts` karena spec itu memakai adapter fungsional, bukan spy.

### B.5 `vi.mock` — mengganti seluruh modul

`vi.mock(path, factory?)` **di-hoisting ke puncak file**: posisi penulisan tidak berpengaruh, ia selalu dieksekusi sebelum semua `import`. Konsekuensinya aturan emas: **variabel luar tidak boleh dipakai di dalam factory** — kecuali dibuat lewat `vi.hoisted` (B.6).

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createApiClient } from '~/utils/api-client'

// Factory menolak variabel luar → buat dulu di vi.hoisted
const apiMock = vi.hoisted(() => ({ post: vi.fn() }))

// Path memakai alias Vite yang sama dengan config test
vi.mock('~/utils/api-client', () => ({
  createApiClient: () => apiMock,
  isAxiosError: (error: unknown) =>
    Boolean((error as { isAxiosError?: boolean })?.isAxiosError),
}))

describe('api-client ter-mock', () => {
  beforeEach(() => apiMock.post.mockReset())

  it('memanggil mock, bukan jaringan sungguhan', async () => {
    apiMock.post.mockResolvedValueOnce({ data: { token: 'jwt-xyz' } })
    const client = createApiClient({} as never, 'https://api.test')

    expect(typeof client).toBe('function')
  })
})
```

Fakta penting dari halaman API `vi`:

- Hanya modul yang di-`import` (keyword `import`) yang bisa di-mock; **require tidak didukung**.
- Bila `factory` diberikan, semua ekspor mengembalikan isi factory; factory dipanggil **sekali** lalu di-cache sampai `vi.unmock`/`vi.doMock`.
- Export default ESM: kunci `default` wajib ada di objek balasan factory.
- `vi.mock(path, { spy: true })` (Vitest 5) = automock tapi **implementasi tetap jalan**, hanya menambah kemampuan assert panggilan — cocok untuk mengawasi util tanpa merusak perilakunya.
- `vi.importActual(path)` di dalam factory = ambil modul asli, lalu timpa sebagian: `{ ...original, get: vi.fn() }`.
- `vi.doMock` = versi **tidak** di-hoisting (bisa akses variabel file), tapi hanya mempengaruhi *dynamic import* berikutnya.
- `vi.unmock` / `vi.doUnmock` membatalkan mock; `vi.resetModules` mengosongkan cache modul ( berguna bila ada state module-level yang bocor antar test).
- Modul yang di-import di `setupFiles` tidak bisa di-mock dari file test — panggil `vi.resetModules()` di dalam `vi.hoisted` bila perlu.

### B.6 `vi.hoisted` — kode yang jalan SEBELUM import

`import` statis di ESM selalu di-hoisting, sehingga kode yang ditulis *di atas* import justru dieksekusi *sesudah* import selesai. `vi.hoisted(factory)` mengubah import statis menjadi dinamik dengan live-binding dipertahankan, sehingga `factory` benar-benar berjalan paling awal — dan **mengembalikan nilai factory** untuk dipakai di `vi.mock`.

Batas keras: di dalam `vi.hoisted` **tidak boleh ada referensi ke binding hasil import** — error `Cannot access '__vi_import_0__' before initialization`. Bila sangat perlu, lakukan dynamic `await import(...)` di dalamnya (tapi docs Vitest menyarankan tidak perlu meng-import di sana).

**Kasus nyata AskVue** — middleware Nuxt dibungkus `defineNuxtRouteMiddleware(...)` yang *dievaluasi saat modul di-import*, dan `navigateTo` adalah auto-import Nuxt yang tidak ada di Vitest. Stub harus sudah terpasang **sebelum** `import authMiddleware from '~/middleware/auth'`:

```ts
// tests/unit/auth-middleware.spec.ts — pola vi.hoisted (asli, dipadatkan)
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import authMiddleware from '~/middleware/auth'
import { useUserStore } from '~/stores/user'

// vi.hoisted berjalan SEBELUM import modul middleware — stub harus sudah
// ada ketika `defineNuxtRouteMiddleware(...)` dievaluasi saat import.
const { navigateTo } = vi.hoisted(() => {
  const navigateTo = vi.fn((to: unknown) => ({ redirected: to }))
  // Middleware Nuxt dibungkus defineNuxtRouteMiddleware — di test, bypass
  ;(globalThis as Record<string, unknown>).defineNuxtRouteMiddleware = (
    fn: (...args: unknown[]) => unknown,
  ) => fn
  ;(globalThis as Record<string, unknown>).navigateTo = navigateTo
  return { navigateTo }
})

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  navigateTo.mockClear()
})

describe('auth middleware (#57)', () => {
  it('tanpa token → redirect /login dengan query redirect tujuan asli', () => {
    const result = authMiddleware({ fullPath: '/admin' } as never)

    expect(navigateTo).toHaveBeenCalledWith({
      path: '/login',
      query: { redirect: '/admin' },
    })
    expect(result).toBeTruthy() // nilai return = navigate → navigation dibatalkan
  })

  it('sudah login → lanjut tanpa redirect', () => {
    useUserStore().token = 'jwt-abc'

    const result = authMiddleware({ fullPath: '/admin' } as never)

    expect(navigateTo).not.toHaveBeenCalled()
    expect(result).toBeUndefined()
  })
})
```

Pola yang sama dipakai untuk `vi.stubGlobal` pada composable router di spec halaman login:

```ts
import { vi } from 'vitest'

const push = vi.fn()
const routeState = vi.hoisted(() => ({ query: {} as Record<string, unknown> }))
vi.stubGlobal('useRouter', () => ({ push }))
vi.stubGlobal('useRoute', () => ({ query: routeState.query }))

// di afterEach / selamatkan nilai asli:
// vi.unstubAllGlobals()
```

`vi.stubGlobal(name, value)` menulis ke `globalThis` (dan `window` bila jsdom/happy-dom), `vi.unstubAllGlobals()` mengembalikan kondisi awal — gunakan stub, bukan penugasan `globalThis.x = ...` langsung, supaya bisa dipulihkan.

### B.7 Fake timers untuk debounce & timeout

`vi.useFakeTimers()` mengganti `setTimeout`, `setInterval`, `clearTimeout`, `clearInterval`, `setImmediate`, dan `Date` dengan implementasi yang hanya maju saat Anda menyuruhnya. Komponen dengan debounce search (topik #51, lihat [forms-validation](/concepts/learning/forms-validation)) atau retry backoff jadi testable dalam milidetik:

```ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

function useDebouncedSearch(fn: (q: string) => void, delay = 300) {
  let timer: ReturnType<typeof setTimeout> | undefined = undefined
  return (q: string) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(q), delay)
  }
}

describe('debounce dengan fake timers', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers() // WAJIB — kalau tidak, file berikutnya keracunan timer
  })

  it('hanya memanggil sekali setelah jeda', () => {
    const spy = vi.fn()
    const search = useDebouncedSearch(spy, 300)

    search('v')
    search('vu')
    search('vue')
    expect(spy).not.toHaveBeenCalled() // belum ada yang dipanggil

    vi.advanceTimersByTime(300)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith('vue')
  })

  it('ketik lagi → timer di-reset, jadi tidak pernah fire', () => {
    const spy = vi.fn()
    const search = useDebouncedSearch(spy, 300)

    search('a')
    vi.advanceTimersByTime(200)
    search('ab') // reset
    vi.advanceTimersByTime(200) // total 400ms sejak yang pertama
    expect(spy).not.toHaveBeenCalled()

    vi.advanceTimersByTime(100)
    expect(spy).toHaveBeenCalledTimes(1)
  })
})
```

API timer lengkap:

<table>
<thead>
  <tr>
    <th>
      API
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
        vi.useFakeTimers(config?)
      </code>
    </td>
    
    <td>
      aktifkan; <code>
        toFake: ['setTimeout', 'nextTick']
      </code>
      
       menyaring mana yang dipalsukan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.useRealTimers()
      </code>
    </td>
    
    <td>
      kembalikan timer asli; timer yang terjadwal dibuang
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.advanceTimersByTime(ms)
      </code>
    </td>
    
    <td>
      jalankan semua timer sampai <code>
        ms
      </code>
      
       berlalu (sinkron)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        await vi.advanceTimersByTimeAsync(ms)
      </code>
    </td>
    
    <td>
      sama, termasuk timer yang menyetel timer lain secara async
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.advanceTimersToNextTimer()
      </code>
      
       / <code>
        ...Async()
      </code>
    </td>
    
    <td>
      maju tepat satu langkah — enak untuk assert antar tahap
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.runAllTimers()
      </code>
      
       / <code>
        await vi.runAllTimersAsync()
      </code>
    </td>
    
    <td>
      kosongkan antrean; <strong>
        melempar error
      </strong>
      
       bila ada <code>
        setInterval
      </code>
      
       tak berujung (limit 10.000)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.runOnlyPendingTimers()
      </code>
      
       / <code>
        ...Async()
      </code>
    </td>
    
    <td>
      jalankan hanya yang sudah terjadwal saat dipanggil (aman untuk interval)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.setSystemTime(date)
      </code>
    </td>
    
    <td>
      set <code>
        Date.now()
      </code>
      
      /<code>
        new Date()
      </code>
      
       tanpa menjalankan timer
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.getTimerCount()
      </code>
      
       / <code>
        vi.clearAllTimers()
      </code>
    </td>
    
    <td>
      jumlah timer / buang semuanya
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.waitFor(cb, { timeout, interval })
      </code>
    </td>
    
    <td>
      polling; <strong>
        otomatis memajukan fake timers
      </strong>
      
       di tiap percobaan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.setTimerTickMode('manual' | 'nextTimerAsync' | 'interval', ms?)
      </code>
    </td>
    
    <td>
      kontrol mode maju otomatis (Vitest 4.1+)
    </td>
  </tr>
</tbody>
</table>

Catatan: `vi.useFakeTimers()` **tidak** memalsukan `process.nextTick` dan `queueMicrotask` kecuali diminta via `toFake`; dan mocking `nextTick` tidak didukung bila Vitest berjalan dengan `--pool=forks`. Detail konflik fake timers × `waitFor` dibahas di pitfall I.6.

### B.8 Coverage dengan provider v8

Docs coverage Vitest: provider default **v8** (native, tanpa pre-instrumentasi, lebih cepat & hemat memori; sejak Vitest 3.2 remapping berbasis AST membuat akurasinya setara Istanbul). Alternatif `istanbul` butuh pre-instrumentasi Babel. Instalasi: `npm i -D @vitest/coverage-v8`.

```ts
// vitest.config.ts — blok coverage (target ≥80% ala Verifikasi Tahap 4)
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8', // default; opsi lain: 'istanbul', 'custom'
      reporter: ['text', 'html', 'lcov'], // html → buka report/idx
      include: ['app/**/*.{ts,vue}'], // WAJIB: tanpa ini hanya file yang di-import saat run yang muncul
      exclude: [
        'app/**/*.d.ts',
        'app/plugins/**',          // tipikal: hanya dijalankan di runtime
        'app/**/*.story.*',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
        // perFile: true, // boleh juga: tiap file wajib ≥80
      },
    },
  },
})
```

```json
{
  "scripts": {
    "test": "vitest run",
    "coverage": "vitest run --coverage"
  }
}
```

Hal-hal penting dari halaman coverage:

- **coverage.include wajib** kalau Anda ingin file yang *tidak tersentuh* test pun muncul di laporan; default Vitest hanya menampilkan file yang di-import selama run.
- Threshold membuat `vitest run --coverage` **exit code non-zero** saat turun di bawah angka — inilah gerbang CI.
- Report `html` (default) + `lcov` untuk CI service; `text` untuk terminal; `skipFull: true` menyembunyikan file 100% dari output terminal.
- Ignore hint butuh `-- @preserve` karena esbuild membuang komentar non-hukum: `/* v8 ignore next -- @preserve */`.
- Selain coverage, ada browser-level metrics untuk performa — kaitkan dengan [vue-performance](/concepts/learning/vue-performance) (Lighthouse CI di Verifikasi Tahap 4) dan [vue-debugging](/concepts/learning/vue-debugging) untuk menyelidiki test yang gagal.

## C. Vue Testing Library

### C.1 Filosofi: uji DOM, bukan instance komponen

Dari halaman intro Testing Library: pustaka ini melakukan tiga hal — (1) *re-export* seluruh query DOM Testing Library, (2) **menyembunyikan** method `@vue/test-utils` yang bertentangan dengan *Guiding Principle*, (3) menyetel sebagian method dari kedua sumber. Guiding principle-nya:

> *"The more your tests resemble the way software is used, the more confidence they can give you."*

Konsekuensi praktisnya: test bekerja dengan **node DOM sungguhan**, dicari sebagaimana pengguna mencarinya — lewat label, teks tombol, role aksesibilitas — dan `data-testid` hanya **escape hatch** untuk elemen yang tidak masuk akal dicari dengan teks/label. Anda tidak pernah memanggil `wrapper.vm.someInternalRef()`.

Catatan resmi dari docs Vue yang wajib disadari: `@vue/test-utils` (VTU) adalah pustaka low-level resmi dan menjadi fondasi VTL; **docs Vue merekomendasikan VTU untuk komponen aplikasi**, dan `@testing-library/vue` *"has issues with testing asynchronous component with Suspense, so it should be used with caution"*. Artinya: komponen ber-Suspense/async berat lebih aman diuji dengan VTU atau E2E. AskVue memakai VTL untuk komponen murni (`ChatBubble`, `MarkdownAnswer`, `pages/login.vue`) — tidak ada Suspense di jalur itu.

### C.2 `render(Component, options)` dan hasilnya

`render` adalah satu-satunya cara merender komponen di VTL. Ia meneruskan opsi ke `mount()` VTU, plus opsi khas: `props`, `slots`, `container`, `baseElement`, `store` (Vuex), `routes` (Vue Router), `global: { stubs, mocks, directives, plugins, ... }` (kotak VTU).

```ts
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/vue'
import ChatBubble from '~/components/ChatBubble.vue'

describe('ChatBubble', () => {
  it('memitkan event copy berisi teks asli saat tombol Salin diklik', async () => {
    const result = render(ChatBubble, {
      props: { role: 'user', content: 'Teks yang akan disalin' },
    })

    const button = screen.getByRole('button', { name: 'Salin pesan Kamu' })
    await fireEvent.click(button) // fireEvent selalu di-await (lihat C.4)

    const emitted = result.emitted('copy')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]).toEqual(['Teks yang akan disalin'])
  })
})
```

Bentuk hasil `render` (sesuai halaman API VTL):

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
        ...queries
      </code>
    </td>
    
    <td>
      <code>
        getBy*
      </code>
      
      , <code>
        queryBy*
      </code>
      
      , <code>
        findBy*
      </code>
      
      , <code>
        *AllBy*
      </code>
    </td>
    
    <td>
      query ter-<code>
        bind
      </code>
      
       ke <code>
        baseElement
      </code>
      
       — juga tersedia via <code>
        screen
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        container
      </code>
    </td>
    
    <td>
      <code>
        HTMLElement
      </code>
    </td>
    
    <td>
      akar render (default <code>
        <div>
      </code>
      
      ); <code>
        container.firstChild
      </code>
      
       = root; <strong>
        jangan dipakai untuk query
      </strong>
      
       selain kasus aneh (<code>
        <table>
      </code>
      
       body dsb.)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        baseElement
      </code>
    </td>
    
    <td>
      <code>
        HTMLElement
      </code>
    </td>
    
    <td>
      default <code>
        document.body
      </code>
      
      ; dasar query dan output <code>
        debug()
      </code>
      
      ; berguna untuk portal/Teleport
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        debug(element?)
      </code>
    </td>
    
    <td>
      <code>
        () => void
      </code>
    </td>
    
    <td>
      shortcut <code>
        console.log(prettyDOM(element))
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        unmount()
      </code>
    </td>
    
    <td>
      <code>
        () => void
      </code>
    </td>
    
    <td>
      alias <code>
        wrapper.unmount()
      </code>
      
       VTU
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        html()
      </code>
    </td>
    
    <td>
      <code>
        () => string
      </code>
    </td>
    
    <td>
      alias <code>
        wrapper.html()
      </code>
      
       VTU
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        emitted()
      </code>
    </td>
    
    <td>
      <code>
        () => Record<string, unknown[][]>
      </code>
    </td>
    
    <td>
      alias <code>
        wrapper.emitted()
      </code>
      
       VTU — kunci = nama event, nilai = array argumen
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        rerender(props)
      </code>
    </td>
    
    <td>
      <code>
        (props) => Promise<void>
      </code>
    </td>
    
    <td>
      alias <code>
        setProps()
      </code>
      
      , tapi <strong>
        mengembalikan Promise
      </strong>
      
       → selalu <code>
        await
      </code>
    </td>
  </tr>
</tbody>
</table>

Contoh `rerender` + query async dari spec `MarkdownAnswer` AskVue:

```ts
it('me-render ulang ketika prop markdown berubah', async () => {
  const result = render(MarkdownAnswer, { props: { markdown: '# Lama' } })

  await screen.findByTestId('markdown-body')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Lama')

  await result.rerender({ markdown: '**Baru**' })

  expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
  expect(screen.getByText('Baru')).toBeTruthy()
})
```

`global.stubs` dipakai AskVue saat merender halaman Nuxt penuh agar `NuxtLink` tidak butuh router sungguhan:

```ts
const { container } = render(Login, { global: { stubs: { NuxtLink: true } } })
```

Untuk slot:

```ts
render(MyCard, {
  slots: {
    default: 'Default',
    header: h('h1', {}, 'Judul modal'),
    footer: FooterComponent,
  },
  props: { title: 'x' },
})
```

### C.3 Queries: mana yang dipakai

Semua query punya tiga varian sinkron/nullable/async — dan `*AllBy` untuk plural:

<table>
<thead>
  <tr>
    <th>
      Varian
    </th>
    
    <th>
      Ketemu
    </th>
    
    <th>
      Tidak ketemu
    </th>
    
    <th>
      Salah (multi-match)
    </th>
    
    <th>
      Menunggu
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        getBy*
      </code>
    </td>
    
    <td>
      elemen
    </td>
    
    <td>
      <strong>
        lempar error
      </strong>
    </td>
    
    <td>
      error (strict)
    </td>
    
    <td>
      tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryBy*
      </code>
    </td>
    
    <td>
      elemen
    </td>
    
    <td>
      <code>
        null
      </code>
    </td>
    
    <td>
      error (strict)
    </td>
    
    <td>
      tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        findBy*
      </code>
    </td>
    
    <td>
      elemen
    </td>
    
    <td>
      timeout → error
    </td>
    
    <td>
      error (strict)
    </td>
    
    <td>
      ya (polling, default 1000 ms)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        getAllBy*
      </code>
    </td>
    
    <td>
      array (wajib ≥1)
    </td>
    
    <td>
      lempar error
    </td>
    
    <td>
      tidak ada error
    </td>
    
    <td>
      tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        queryAllBy*
      </code>
    </td>
    
    <td>
      array (boleh <code>
        []
      </code>
      
      )
    </td>
    
    <td>
      <code>
        []
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      tidak
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        findAllBy*
      </code>
    </td>
    
    <td>
      array (wajib ≥1)
    </td>
    
    <td>
      timeout
    </td>
    
    <td>
      —
    </td>
    
    <td>
      ya
    </td>
  </tr>
</tbody>
</table>

Fungsi query yang tersedia (di-`re-export` dari DOM Testing Library):

```ts
screen.getByRole('button', { name: /kirim/i })
screen.getByLabelText('Email')
screen.getByPlaceholderText('nama@contoh.com')
screen.getByText('Halo Vue')
screen.getByDisplayValue('eve.holt@reqres.in')
screen.getByAltText('logo')
screen.getByTitle('Tutup')
screen.getByTestId('markdown-body')
```

Urutan pemakaian yang direkomendasikan (semakin ke bawah semakin "melawan" prinsip Testing Library):

1. **getByRole** + `name` — elemen interaktif (button, link, heading, checkbox, alert); sekaligus assertion aksesibilitas.
2. **getByLabelText** — kontrol form yang punya `<label>`.
3. **getByPlaceholderText / getByText** — input tanpa label; teks non-interaktif.
4. **getByDisplayValue** — nilai terisi input/select/textarea.
5. **getByAltText / getByTitle** — `<img>`, tooltip native.
6. **getByTestId** — escape hatch terakhir.

Query terbatas dalam scope elemen memakai `within` (ikut ter-`re-export`):

```ts
import { within } from '@testing-library/vue'

const dialog = screen.getByRole('dialog')
const save = within(dialog).getByRole('button', { name: 'Simpan' })
```

`findBy*` = `getBy*` + `waitFor`. Gunakan **hanya** bila memang ada proses async (lihat C.5 & pitfall I.1):

```ts
// setelah onMounted mengisi data
const heading = await screen.findByRole('heading', { level: 2 })
expect(heading.textContent).toContain('Judul')
```

### C.4 `fireEvent` vs `userEvent`

Halaman API VTL: karena Vue menerapkan update DOM secara **asynchronous** saat re-render, semua `fireEvent` di VTL dikembalikan sebagai fungsi `async` — **selalu await**. VTL menambah dua method: `fireEvent.update(elem, value)` (menangani input terkontrol `v-model`: mengubah `value` + memancarkan event native yang tepat) dan `fireEvent.touch(elem)` (= `focus()` + `blur()`).

```ts
import { render, screen, fireEvent, waitFor } from '@testing-library/vue'

async function fillAndSubmit(email: string, password: string): Promise<void> {
  const form = document.querySelector('form')!
  await fireEvent.update(screen.getByLabelText('Email'), email)
  await fireEvent.update(screen.getByLabelText('Password'), password)
  await fireEvent.submit(form)
}
```

Dari halaman intro `user-event`: **fireEvent mengirim DOM event tunggal**, sedangkan **user-event mensimulasikan interaksi penuh** — bisa memicu banyak event sekaligus sambil melakukan cek: elemen harus *visible* dan *interactable*, browser tidak mengizinkan mengklik elemen tersembunyi atau mengetik di input `disabled`, dan mengetik benar-benar mengubah `value` + selection. Karena itu `user-event` untuk interaksi nyata, `fireEvent` untuk kasus yang belum tercakup.

```ts
import userEvent from '@testing-library/user-event'
import { render, screen } from '@testing-library/vue'

it('userEvent meniru mengetik karakter demi karakter', async () => {
  const user = userEvent.setup() // PANGGIL SEBELUM render, di dalam test
  render(ChatInput)

  const textarea = screen.getByLabelText('Tulis pesan')
  await user.click(textarea)
  await user.keyboard('Halo{Enter}') // {Enter} = tombol khusus

  expect(textarea).toHaveValue('Halo')
})
```

Aturan dari docs `user-event`:

- `userEvent.setup()` direkomendasikan dipanggil **di dalam test**, sebelum `render`; **jangan** di `before`/`after` hook (hindari nesting).
- Instance hasil `setup()` membawa state pointer/keyboard/kalender antar langkah — `await user.pointer(...)`, `await user.keyboard(...)`, `await user.upload(...)`, `await user.hover/dblClick/tripleClick/...`.
- `userEvent.click(el)` langsung (tanpa `setup()`) masih didukung v14 untuk test sederhana/migrasi v13, tapi tidak membawa state antar-langkah.
- `fireEvent` tetap sah untuk interaksi yang belum direplikasi `user-event` — dengan syarat Anda sadar test kini bergantung pada asumsi Anda tentang event konkret.

Panduan pemakaian di AskVue saat ini (`@testing-library/user-event` **belum** terpasang di `package.json`):

<table>
<thead>
  <tr>
    <th>
      Situasi
    </th>
    
    <th>
      Pakai
    </th>
    
    <th>
      Alasan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Update nilai input <code>
        v-model
      </code>
      
       + assert error per-field
    </td>
    
    <td>
      <code>
        fireEvent.update
      </code>
    </td>
    
    <td>
      ringan, sudah cukup untuk validasi Zod/vee-validate
    </td>
  </tr>
  
  <tr>
    <td>
      Klik tombol → assert emit/DOM
    </td>
    
    <td>
      <code>
        fireEvent.click
      </code>
      
       (di-await)
    </td>
    
    <td>
      satu event, tanpa state
    </td>
  </tr>
  
  <tr>
    <td>
      Mengetik panjang, urutan keystroke penting, <code>
        {Enter}
      </code>
      
       submit, combobox
    </td>
    
    <td>
      <strong>
        <code>
          userEvent
        </code>
      </strong>
    </td>
    
    <td>
      replika interaksi asli
    </td>
  </tr>
  
  <tr>
    <td>
      Elemen <code>
        disabled
      </code>
      
      /<code>
        hidden
      </code>
      
       harus ditolak
    </td>
    
    <td>
      <strong>
        <code>
          userEvent
        </code>
      </strong>
    </td>
    
    <td>
      <code>
        fireEvent
      </code>
      
       tetap "berhasil" → test bohong
    </td>
  </tr>
</tbody>
</table>

### C.5 Async `findBy*`, hydration/`onMounted`, dan `cleanup` otomatis

Vue memasang `onMounted` setelah komponen ter-mount; bila di dalamnya ada operasi async (fetch, parse, render Markdown), DOM hasilnya muncul **setelah** `render()` selesai. Contoh nyata AskVue — `MarkdownAnswer` menghitung/memerender di `onMounted`, sehingga kontennya tidak ada di siklus sinkron pertama:

```ts
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/vue'
import MarkdownAnswer from '~/components/MarkdownAnswer.vue'

describe('MarkdownAnswer', () => {
  it('merender heading, daftar, dan blok kode', async () => {
    const { container } = render(MarkdownAnswer, {
      props: {
        markdown: '## Judul\n\n- satu\n- dua\n\n```js\nconst x = 1\n```',
      },
    })

    await screen.findByTestId('markdown-body') // tunggu hasil async onMounted

    expect(container.querySelector('h2')?.textContent).toContain('Judul')
    expect(container.querySelectorAll('li')).toHaveLength(2)
    expect(container.querySelector('pre code')?.textContent).toContain('const x = 1')
  })

  it('menampilkan placeholder saat konten kosong', () => {
    // cabang sinkron → getBy cukup, tanpa await
    render(MarkdownAnswer, { props: { markdown: '   ' } })
    expect(screen.getByTestId('markdown-placeholder')).toBeTruthy()
  })
})
```

`findByTestId` = polling sampai ketemu (default timeout 1000 ms, interval 50 ms, bisa diubah via `configure({ waitForOptions })`). Variasi pendukung: `findAllBy*` bila elemennya banyak (mis. `await screen.findAllByRole('alert')` pada form login AskVue), dan `queryBy*` untuk **assert tidak ada** (mengembalikan `null`, bukan error).

**cleanup**: VTL membongkar semua tree yang di-`render` setelah test. Docs VTL: fungsi ini dipanggil **otomatis bila framework test menyuntikkan global afterEach()** (mocha/Jest/Jasmine — dan Vitest dengan `globals: true`). Tanpa itu, Anda wajib memanggil `cleanup()` sendiri; kalau lupa: memory leak + test tidak idempoten (node dari test sebelumnya masih ada di `document.body`, sehingga `getBy*` bisa salah match). Inilah salah satu alasan `globals: true` ada di config AskVue.

### C.6 Assertion aksesibilitas (role)

Karena `getByRole` memakai *accessible name* (WAI-ARIA accname), assertion DOM sekaligus assertion a11y:

```ts
// ChatBubble — aria-label dipakai sebagai kontrak, sekaligus bukti a11y
const { container } = render(ChatBubble, { props: { role: 'user', content: 'Halo Vue' } })

const article = container.querySelector('article')
expect(article?.getAttribute('aria-label')).toBe('Pesan dari Kamu')
expect(screen.getByRole('article', { name: 'Pesan dari Kamu' })).toBeTruthy()

// indikator streaming punya label untuk screen reader
render(ChatBubble, { props: { role: 'assistant', content: 'Sedang…', streaming: true } })
expect(await screen.findByLabelText('Sedang mengetik')).toBeTruthy()

// error validasi harus berperan sebagai alert — dicek pengguna layar baca
expect(await screen.findByRole('alert')).toHaveTextContent('Email wajib diisi')
```

Praktik yang terbukti di AskVue: `role="alert"` untuk pesan error form (lihat [forms-validation](/concepts/learning/forms-validation)), `aria-label` pada setiap bubble chat, `data-testid` hanya untuk kontainer markdown (`markdown-body`, `markdown-placeholder`) yang isinya berupa HTML hasil konversi.

## D. Testing Layer per Lapis di Nuxt/Vue

Peta pemilihan pola — satu baris = satu jenis kode, satu file spec:

<table>
<thead>
  <tr>
    <th>
      Lapis kode
    </th>
    
    <th>
      Environment
    </th>
    
    <th>
      Yang di-mock
    </th>
    
    <th>
      Contoh file spec
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      util murni / skema zod
    </td>
    
    <td>
      jsdom (boleh node)
    </td>
    
    <td>
      tidak ada
    </td>
    
    <td>
      <code>
        login-form.spec.ts
      </code>
      
       bagian awal
    </td>
  </tr>
  
  <tr>
    <td>
      store Pinia + persist
    </td>
    
    <td>
      jsdom
    </td>
    
    <td>
      API client saja
    </td>
    
    <td>
      <code>
        stores.spec.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      route middleware Nuxt
    </td>
    
    <td>
      jsdom
    </td>
    
    <td>
      <code>
        navigateTo
      </code>
      
      , <code>
        defineNuxtRouteMiddleware
      </code>
    </td>
    
    <td>
      <code>
        auth-middleware.spec.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      composable fetch/SSE
    </td>
    
    <td>
      jsdom
    </td>
    
    <td>
      <code>
        fetch
      </code>
      
       / <code>
        ReadableStream
      </code>
    </td>
    
    <td>
      (rencana) <code>
        useChatStream.spec.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      komponen + form
    </td>
    
    <td>
      jsdom + VTL
    </td>
    
    <td>
      API client, <code>
        useRouter
      </code>
      
      /<code>
        useRoute
      </code>
    </td>
    
    <td>
      <code>
        login-form.spec.ts
      </code>
      
      , <code>
        ChatBubble.spec.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      API client axios (interceptor)
    </td>
    
    <td>
      jsdom
    </td>
    
    <td>
      <strong>
        adapter
      </strong>
      
       axios (tanpa mock modul)
    </td>
    
    <td>
      <code>
        api-client.spec.ts
      </code>
    </td>
  </tr>
</tbody>
</table>

### D.1 Util & skema murni (zod) — tanpa DOM

Lapis termurah; inilah yang paling layak dapat coverage tertinggi:

```ts
import { describe, it, expect } from 'vitest'
import { validateLogin, loginSchema } from '~/utils/login-schema'

describe('validateLogin — skema Zod murni', () => {
  it('mengembalikan error untuk input kosong', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Email wajib diisi',
      password: 'Password minimal 8 karakter',
    })
  })

  it('menolak format email yang salah', () => {
    expect(validateLogin({ email: 'bukan-email', password: 'panjangsekali' })).toEqual({
      email: 'Format email tidak valid',
    })
  })

  it('menerima kredensial valid (di-trim)', () => {
    expect(validateLogin({ email: ' eve.holt@reqres.in ', password: 'cityslicka' })).toEqual({})
  })

  it('skema mentah meng-trim email', () => {
    const result = loginSchema.safeParse({ email: '  eve.holt@reqres.in  ', password: 'cityslicka' })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.email).toBe('eve.holt@reqres.in')
  })
})
```

Pola `safeParse` + narrowing (`if (result.success)`) membuat test sekaligus dokumentasi bentuk data keluaran — berkaitan dengan [data-fetching-patterns](/concepts/learning/data-fetching-patterns) bagian validasi respons.

### D.2 Store Pinia + plugin persist

Aturan dasar: **setActivePinia(createPinia()) di beforeEach** agar tiap test punya store singleton baru. Ketika ada plugin persist (`pinia-plugin-persistedstate`), pelajaran nyata AskVue: `pinia.use(plugin)` **sebelum** `app.use(pinia)` menahan plugin di antrean `toBeInstalled`; install() baru benar-benar dipanggil saat app kecil di-`use`-kan. Ditambah lagi: persist menulis lewat `$subscribe` yang masuk **job queue Vue**, jadi harus di-flush dulu.

```ts
// tests/unit/stores.spec.ts — bagian setup (asli)
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createApp, h } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'
import { useChatStore } from '~/stores/chat'
import { useSettingsStore } from '~/stores/settings'

const apiMock = vi.hoisted(() => ({ post: vi.fn() }))

vi.mock('~/utils/api-client', () => ({
  createApiClient: () => apiMock,
  isAxiosError: (error: unknown) =>
    Boolean((error as { isAxiosError?: boolean })?.isAxiosError),
}))

/** Tunggu flush $subscribe Pinia (job queue Vue) menulis ke localStorage. */
function flushPersistence(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

function freshPinia(): void {
  const pinia = createPinia()
  // Plugin persist dipasang manual — di Nuxt modulnya mendaftarkan ini.
  // PENTING: pinia.use() SEBELUM app.use(pinia) menahan plugin di antrean
  // `toBeInstalled` — jadi app kecil dipakai untuk menjalankan install().
  pinia.use(createPersistedState())
  const app = createApp({ render: () => h('div') })
  app.use(pinia)
  setActivePinia(pinia)
}

beforeEach(() => {
  localStorage.clear()
  freshPinia()
  apiMock.post.mockReset()
})
```

Test perilaku store + persist:

```ts
describe('chat store — riwayat + persist', () => {
  it('ensureSeed mengisi pesan demo hanya sekali', () => {
    const chat = useChatStore()

    chat.ensureSeed()
    expect(chat.messages).toHaveLength(2)

    chat.pushUser('tambah')
    chat.ensureSeed()
    expect(chat.messages).toHaveLength(3) // tidak dobel
  })

  it('alur bubble assistant: create → patch → finalize', () => {
    const chat = useChatStore()
    const id = chat.createAssistant()

    expect(chat.messages.find((m) => m.id === id)?.streaming).toBe(true)

    chat.patchMessage(id, 'sebagian')
    chat.finalizeMessage(id)
    expect(chat.messages.find((m) => m.id === id)?.streaming).toBe(false)
  })

  it('riwayat dipersist ke localStorage', async () => {
    const chat = useChatStore()
    chat.pushUser('pesan uji persist')
    await flushPersistence() // ← tanpa ini, localStorage masih kosong

    const raw = localStorage.getItem('chat')
    expect(raw).toBeTruthy()
    const parsed = JSON.parse(raw!) as { messages: Array<{ content: string }> }
    expect(parsed.messages.some((m) => m.content === 'pesan uji persist')).toBe(true)
  })

  it('streaming flag TIDAK hidup lagi setelah hydrate ulang', async () => {
    const id = useChatStore().createAssistant()
    await flushPersistence()

    freshPinia() // simulasi tab baru
    const restored = useChatStore()

    expect(restored.messages.find((m) => m.id === id)?.streaming).toBe(false)
  })
})
```

Kaitan konsep: store = state global yang dibahas [pinia-state-management](/concepts/learning/pinia-state-management); perilaku persist & `$subscribe` ada di halaman yang sama. Bila nanti memakai `@nuxt/test-utils` (environment `nuxt`), Pinia sudah terpasang lewat plugin Nuxt sehingga `setActivePinia` tidak diperlukan — tapi AskVue sengaja memakai Vitest polos agar test unit tetap super cepat.

### D.3 Route middleware Nuxt

Pola lengkapnya (vi.hoisted + stubGlobal) ada di B.6. Ringkas alurnya:

1. Auto-import Nuxt (`defineNuxtRouteMiddleware`, `navigateTo`) tidak ada di Vitest → daftarkan sendiri di `globalThis` **sebelum** import modul middleware (via `vi.hoisted`).
2. Bungkus: `(globalThis).defineNuxtRouteMiddleware = (fn) => fn` supaya `export default defineNuxtRouteMiddleware(...)` menghasilkan fungsi middleware biasa.
3. `setActivePinia(createPinia())` + `localStorage.clear()` tiap test (middleware membaca store/persist).
4. Panggil `authMiddleware({ fullPath: '/admin' } as never)`; `to` cukup separuh yang dipakai middleware.
5. Assert: `navigateTo` dipanggil dengan `{ path, query }`, dan **nilai return truthy** berarti navigasi membatalkan yang asli (kontrak Nuxt).

Untuk alur router penuh (spy `push`, baca `route.query`), spec login AskVue memakai `vi.stubGlobal('useRouter', ...)`/`vi.stubGlobal('useRoute', ...)` — stub disimpan di `vi.hoisted` agar bisa dipakai di `vi.stubGlobal`. Detail routing & middleware: [nuxt-routing-middleware](/concepts/learning/nuxt-routing-middleware).

### D.4 Composable fetch/SSE — mock stream + fake timers

Composable murni reaktivitas bisa dipanggil langsung (docs Vue); yang memakai `onScopeDispose`/lifecycle perlu host component. AskVue `useChatStream` memakai `fetch` + `ReadableStream` + `AbortController` (pola dari [data-fetching-patterns](/concepts/learning/data-fetching-patterns)), sehingga test-nya = mock `fetch` yang mengembalikan stream terkontrol:

```ts
// tests/unit/useChatStream.spec.ts — rencana Tahap 4 (bisa dijalankan)
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useChatStream } from '~/composables/useChatStream'

/** Buat Response ber-SSE dari daftar baris data. */
function sseResponse(lines: string[]): Response {
  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const line of lines) controller.enqueue(encoder.encode(line))
      controller.close()
    },
  })
  return new Response(body, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' },
  })
}

const DONE = 'data: [DONE]'
function delta(text: string): string {
  return `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}`
}

describe('useChatStream', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('menggabungkan delta dari banyak baris SSE', async () => {
    fetchMock.mockResolvedValueOnce(
      sseResponse([delta('Halo '), delta('Vue'), DONE]),
    )
    const { send, streaming, error } = useChatStream()

    const promise = send([{ role: 'user', content: 'hai' }])
    expect(streaming.value).toBe(true) // masih berjalan

    const text = await promise

    expect(text).toBe('Halo Vue')
    expect(streaming.value).toBe(false)
    expect(error.value).toBeNull()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('pollinations'),
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('menangani potongan data terpotong antar read', async () => {
    const encoder = new TextEncoder()
    fetchMock.mockResolvedValueOnce(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(encoder.encode('data: {"choices":[{"del')) // terpotong
            controller.enqueue(encoder.encode('ta":{"content":"ta"}}]}\ndata: [DONE]\n'))
            controller.close()
          },
        }),
      ),
    )
    const { send } = useChatStream()

    expect(await send([{ role: 'user', content: 'x' }])).toBe('tata')
  })

  it('HTTP 500 → error terisi, teks kosong', async () => {
    fetchMock.mockResolvedValueOnce(new Response('boom', { status: 500 }))
    const { send, error } = useChatStream()

    expect(await send([])).toBe('')
    expect(error.value).toBe('HTTP 500')
  })

  it('abort → pesan "Dibatalkan."', async () => {
    fetchMock.mockImplementationOnce((_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError')),
        )
      }),
    )
    const { send, abort, error } = useChatStream()

    const promise = send([])
    abort()

    await promise
    expect(error.value).toBe('Dibatalkan.')
  })
})
```

Untuk bagian yang butuh jeda waktu (retry backoff, debounce tombol kirim) gabungkan dengan fake timers B.7: `vi.useFakeTimers()` → jalankan aksi → `await vi.advanceTimersByTimeAsync(300)` → assert. Jangan mencampur `await waitFor(...)` milik Testing Library dengan fake timers dalam satu test (pitfall I.6).

Composable yang memakai `onMounted`/`provide`-`inject` butuh host component — pola resmi dari docs Vue:

```ts
// tests/helpers/withSetup.ts
import { createApp } from 'vue'
import type { Composable } from 'vue'

export function withSetup<T>(composable: Composable<T>): [T, ReturnType<typeof createApp>] {
  let result!: T
  const app = createApp({
    setup() {
      result = composable()
      return () => {} // suppress missing template warning
    },
  })
  app.mount(document.createElement('div'))
  return [result, app]
}

// pemakaian
// const [result, app] = withSetup(() => useCounter())
// expect(result.count.value).toBe(0)
// app.unmount()
```

### D.5 Komponen: VTL + mock jaringan

Dua strategi network mock untuk komponen, dengan konsekuensi berbeda:

**Strategi 1 — vi.mock module API client** (dipakai spec form AskVue):

```ts
const apiMock = vi.hoisted(() => ({ post: vi.fn() }))

vi.mock('~/utils/api-client', () => ({
  createApiClient: () => apiMock,
  isAxiosError: (error: unknown) =>
    Boolean((error as { isAxiosError?: boolean })?.isAxiosError),
}))
```

**Strategi 2 — ganti adapter axios** (dipakai `api-client.spec.ts`; *tanpa* mock modul sama sekali — Anda tetap menguji interceptor sungguhan):

```ts
import { AxiosError } from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { createApiClient } from '~/utils/api-client'

function okResponse(config: InternalAxiosRequestConfig, data: unknown): AxiosResponse {
  return { data, status: 200, statusText: 'OK', headers: {}, config }
}

it('pada 401: refresh token sekali lalu replay request dengan token baru', async () => {
  let token = 'token-lama'
  const store = {
    getToken: () => token,
    setToken: (next: string | null) => { token = next },
    refresh: vi.fn(async () => { token = 'token-baru'; return token }),
    onLogout: vi.fn(),
  }
  const client = createApiClient(store, 'https://api.test')

  const calls: string[] = []
  client.defaults.adapter = async (config) => {
    const header = String(config.headers.get('Authorization') ?? '')
    calls.push(header)
    if (header !== 'Bearer token-baru') {
      const response: AxiosResponse = { data: {}, status: 401, statusText: 'Unauthorized', headers: {}, config }
      throw new AxiosError('Request failed with status code 401', 'ERR_BAD_REQUEST', config, undefined, response)
    }
    return okResponse(config, { data: 'rahasia' })
  }

  const result = await client.get<{ data: string }>('/protected')

  expect(calls).toEqual(['Bearer token-lama', 'Bearer token-baru'])
  expect(store.refresh).toHaveBeenCalledTimes(1)
  expect(result.data.data).toBe('rahasia')
})
```

Ini contoh terbaik dari prinsip **"mock di batas modular"** (bagian E): perilaku interceptor — termasuk anti-loop refresh — tetap asli dan teruji ([axios-interceptors](/concepts/learning/axios-interceptors)), hanya transport jaringan yang dipalsukan. Perilaku error → state store → pesan UI sendiri teruji di spec form (pemetaan error global: [error-handling](/concepts/learning/error-handling)).

Contoh komponen penuh dengan assert interaksi + emit:

```ts
import { render, screen, fireEvent } from '@testing-library/vue'
import ChatBubble from '~/components/ChatBubble.vue'

it('tidak menginterpretasi markdown/HTML pada pesan user', () => {
  const { container } = render(ChatBubble, {
    props: { role: 'user', content: '<b>Tebal</b> **bintang**' },
  })

  screen.getByText('<b>Tebal</b> **bintang**') // teks harfiah
  expect(container.querySelector('b')).toBeNull()
})

it('menampilkan indikator mengetik saat streaming', async () => {
  render(ChatBubble, { props: { role: 'assistant', content: 'Sedang…', streaming: true } })
  expect(await screen.findByLabelText('Sedang mengetik')).toBeTruthy()
})

it('merender elemen time dengan atribut datetime', () => {
  const { container } = render(ChatBubble, {
    props: { role: 'user', content: 'halo', createdAt: '2026-10-09T09:00:00.000Z' },
  })
  expect(container.querySelector('time')?.getAttribute('datetime')).toBe('2026-10-09T09:00:00.000Z')
})
```

Catatan: `container.querySelector` di atas dipakai untuk elemen **tanpa teks/role** (`<time>`, `<pre>`); dokumen VTL sendiri memperingatkan agar tidak memakai `container` sebagai query utama — struktur internal boleh berubah, teks/role tidak.

## E. Aturan Mocking

### E.1 Mock di batas modular

<table>
<thead>
  <tr>
    <th>
      Zona
    </th>
    
    <th>
      Contoh
    </th>
    
    <th>
      Mock?
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Batas modular
      </strong>
      
       (keluar dari proses test)
    </td>
    
    <td>
      HTTP client, <code>
        fetch
      </code>
      
      , storage eksternal, API pihak ketiga (Pollinations, ReqRes), jam, RNG
    </td>
    
    <td>
      <strong>
        Ya
      </strong>
      
       — inilah yang dimaksud docs Vue dengan "may mock large parts of your environment"
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Internal aplikasi
      </strong>
    </td>
    
    <td>
      store Pinia, composable sendiri, util sendiri, komponen anak
    </td>
    
    <td>
      <strong>
        Tidak
      </strong>
      
       — itu yang sedang diuji
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Internal Vue/Vitest
      </strong>
    </td>
    
    <td>
      scheduler Vue, <code>
        nextTick
      </code>
      
      , reactivity system, lifecycle
    </td>
    
    <td>
      <strong>
        Tidak pernah
      </strong>
      
       — merusak mekanisme yang menopang test
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Global runtime Nuxt
      </strong>
    </td>
    
    <td>
      <code>
        navigateTo
      </code>
      
      , <code>
        useRouter
      </code>
      
      , <code>
        defineNuxtRouteMiddleware
      </code>
    </td>
    
    <td>
      <strong>
        Ya, tapi sadar
      </strong>
      
      : ini stub pengganti auto-import, bukan mock logika
    </td>
  </tr>
</tbody>
</table>

Test yang mock internal aplikasi sendiri hanya membuktikan bahwa mock-nya bekerja — coverage naik, kepercayaan tidak. Sebaliknya, membiarkan request nyata ke API eksternal membuat test lambat, flaky (rate-limit!), dan tidak deterministik.

### E.2 Auto-import Nuxt tidak ada di Vitest

Nuxt meng-compile ulang kode dengan auto-import (`ref`, `useRoute`, `navigateTo`, komponen, dsb.) — Vitest dengan `plugins: [vue()]` polos **tidak** menjalankan transformasi itu. Tiga solusi, dari yang paling disarankan:

1. **Import eksplisit di kode yang diuji** (pilihan AskVue untuk util/store): `import { ref } from 'vue'`, `import { createApiClient } from '~/utils/api-client'`. Kode aplikasi tetap bisa memakai auto-import, asalkan modul yang diuji sendiri meng-import dependensinya secara eksplisit.
2. **Stub global** untuk API runtime Nuxt yang tak bisa di-import (`defineNuxtRouteMiddleware`, `navigateTo`, `useRouter`) via `vi.hoisted` + penugasan `globalThis` atau `vi.stubGlobal` (B.6, D.3).
3. **Pakai environment Nuxt resmi** `@nuxt/test-utils` → `defineVitestProject({ test: { environment: 'nuxt' } })`: auto-import, plugin, dan injection hidup sungguhan; helper `mountSuspended`, `renderSuspended`, `mockNuxtImport`, `mockComponent`, `registerEndpoint`. Ini jalur "benar" menurut docs Nuxt, dengan harga: setup lebih berat dan test jalan di dalam app Nuxt global. Lihat bagian M.

### E.3 `import.meta.client` harus di-`define`

Kode Nuxt penuh dengan penjaga mode: `if (import.meta.client)`, `if (import.meta.server)`. Di test (jsdom), `import.meta.client` **tidak terdefinisi secara otomatis** — untuk itu config AskVue menambahkan `define: { 'import.meta.client': 'true' }` yang secara tekstual mengganti ekspresi itu menjadi `true` (persis seperti build client). Tanpanya:

- blok client-side (akses `localStorage`, `window`) tidak pernah dijalankan → test **hijau palsu**;
- atau sebaliknya, kode yang menganggap `import.meta.server === true` mencoba akses API server → error.

Pelajaran nyata: **keputusan config test = keputusan meniru runtime produksi.** Setiap env flag (`import.meta.dev`, `process.dev`, `import.meta.prerender`) yang dipakai aplikasi layak ditambahkan ke `define` test — dan hal ini berlaku sama untuk `vitest.config` yang memakai environment `nuxt` (di situ Nuxt sendiri yang menyetelnya).

### E.4 Ringkasan API mock yang sah

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      API
    </th>
    
    <th>
      Catatan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Ganti fungsi satu modul
    </td>
    
    <td>
      <code>
        vi.mock('~/path', factory)
      </code>
    </td>
    
    <td>
      hoisted; factory bebas <code>
        vi.hoisted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Ganti sebagian modul
    </td>
    
    <td>
      <code>
        vi.mock(p, async () => ({ ...(await vi.importActual(p)), x: vi.fn() }))
      </code>
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Mengawasi tanpa merusak
    </td>
    
    <td>
      <code>
        vi.mock(p, { spy: true })
      </code>
    </td>
    
    <td>
      implementasi tetap jalan
    </td>
  </tr>
  
  <tr>
    <td>
      Ganti hanya import dinamik
    </td>
    
    <td>
      <code>
        vi.doMock(p, factory)
      </code>
      
       + <code>
        await import(p)
      </code>
    </td>
    
    <td>
      tidak hoisted
    </td>
  </tr>
  
  <tr>
    <td>
      Variabel untuk factory
    </td>
    
    <td>
      <code>
        const m = vi.hoisted(() => ({ f: vi.fn() }))
      </code>
    </td>
    
    <td>
      harus sebelum <code>
        vi.mock
      </code>
      
       secara semantik
    </td>
  </tr>
  
  <tr>
    <td>
      Global runtime (<code>
        navigateTo
      </code>
      
      , <code>
        IntersectionObserver
      </code>
      
      )
    </td>
    
    <td>
      <code>
        vi.stubGlobal('x', v)
      </code>
      
       / <code>
        vi.unstubAllGlobals()
      </code>
    </td>
    
    <td>
      pulihkan nilai asli
    </td>
  </tr>
  
  <tr>
    <td>
      Env (<code>
        NODE_ENV
      </code>
      
      , token CI)
    </td>
    
    <td>
      <code>
        vi.stubEnv('K', v)
      </code>
      
       / <code>
        vi.unstubAllEnvs()
      </code>
    </td>
    
    <td>
      memengaruhi <code>
        process.env
      </code>
      
       + <code>
        import.meta.env
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Jam/timer
    </td>
    
    <td>
      <code>
        vi.useFakeTimers()
      </code>
      
       / <code>
        vi.setSystemTime()
      </code>
    </td>
    
    <td>
      lihat B.7
    </td>
  </tr>
  
  <tr>
    <td>
      Mock auto-import Nuxt (jalur resmi)
    </td>
    
    <td>
      <code>
        mockNuxtImport('useState', factory)
      </code>
      
       dari <code>
        @nuxt/test-utils/runtime
      </code>
    </td>
    
    <td>
      macro → <code>
        vi.mock
      </code>
      
      , hoisted, sekali per import per file
    </td>
  </tr>
  
  <tr>
    <td>
      Mock komponen anak (jalur Nuxt)
    </td>
    
    <td>
      <code>
        mockComponent('MyCard', factory)
      </code>
    </td>
    
    <td>
      jarang perlu — hindari di blackbox test
    </td>
  </tr>
  
  <tr>
    <td>
      Fake API Nuxt
    </td>
    
    <td>
      <code>
        registerEndpoint('/test/', () => ({ ok: true }))
      </code>
    </td>
    
    <td>
      endpoint Nitro lokal untuk test Nuxt-env
    </td>
  </tr>
</tbody>
</table>

## F. Playwright E2E

### F.1 Anatomi test: `test`, `expect`, fixtures

Playwright Test adalah framework E2E all-in-one (runner + assertion + isolasi + paralelisme + tooling), mendukung Chromium/WebKit/Firefox di Windows/Linux/macOS, headless atau headed, plus emulasi mobile. Anjurannya di docs Vue: **Playwright** adalah rekomendasi E2E utama — open source, didukung Microsoft, punya UI informatif, assertion built-in, paralelisme, trace, dan dirancang untuk menghilangkan flake.

```ts
// tests/e2e/login.spec.ts — anatomi
import { test, expect } from '@playwright/test'

test.describe('alur login', () => {
  test('kredensial valid → redirect ke /chat', async ({ page }) => {
    await page.goto('/login')

    await page.getByLabel('Email').fill('eve.holt@reqres.in')
    await page.getByLabel('Password').fill('cityslicka')
    await page.getByRole('button', { name: 'Masuk' }).click()

    await expect(page).toHaveURL(/\/chat/)
    await expect(page.getByRole('heading', { name: 'Chat' })).toBeVisible()
  })
})
```

<table>
<thead>
  <tr>
    <th>
      Konsep
    </th>
    
    <th>
      Fungsi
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
        test(title, fn)
      </code>
    </td>
    
    <td>
      satu skenario
    </td>
    
    <td>
      <code>
        test('judul', async ({ page }) => {...})
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        test.describe(title, fn)
      </code>
    </td>
    
    <td>
      pengelompokan + <code>
        beforeEach
      </code>
      
       bersama
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      fixtures (<code>
        page
      </code>
      
      , <code>
        context
      </code>
      
      , <code>
        browser
      </code>
      
      , <code>
        request
      </code>
      
      , <code>
        browserName
      </code>
      
      )
    </td>
    
    <td>
      objek yang disuntikkan dan dibersihkan otomatis
    </td>
    
    <td>
      <code>
        async ({ page, context }) => {}
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        test.use({ ... })
      </code>
    </td>
    
    <td>
      override opsi per deskripsi (viewport, locale, auth state, <code>
        baseURL
      </code>
      
      )
    </td>
    
    <td>
      <code>
        test.use({ storageState: 'auth.json' })
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        test.beforeEach/afterEach
      </code>
    </td>
    
    <td>
      hook per test
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        expect(...)
      </code>
    </td>
    
    <td>
      assertion <strong>
        web-first
      </strong>
      
       (auto-retry)
    </td>
    
    <td>
      <code>
        await expect(loc).toBeVisible()
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        test.skip/fixme/only
      </code>
      
      , <code>
        test.info()
      </code>
    </td>
    
    <td>
      kontrol & metadata
    </td>
    
    <td>
      <code>
        test.info().attach('screenshot', ...)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        test.setTimeout(ms)
      </code>
    </td>
    
    <td>
      timeout per test (default 30 s)
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

Fixtures adalah daya tarik utama: `page` sudah berupa browser context tersisolasi per test (storage bersih antar test), dan bila test gagal Anda bisa memanfaatkan trace (F.5).

### F.2 Filsafat locator & web-first assertions

Halaman Locators Playwright: locator adalah inti *auto-waiting* dan *retryability*. Setiap kali locator dipakai untuk sebuah aksi, **elemen DOM terkini dicari lagi** — kalau DOM berubah karena re-render, elemen barulah yang dipakai. Karena itu **jangan pernah** menyimpan `ElementHandle` atau mencari elemen sekali lalu mendiahkannya.

Prioritas locator (semakin ke bawah semakin rapuh):

```ts
// 1. role + accessible name — paling direkomendasikan
await page.getByRole('button', { name: 'Masuk' }).click()
await expect(page.getByRole('heading', { name: 'Chat' })).toBeVisible()
await page.getByRole('checkbox', { name: 'Ingat saya' }).check()

// 2. label — untuk kontrol form
await page.getByLabel('Email').fill('eve.holt@reqres.in')

// 3. placeholder / text / alt / title
await page.getByPlaceholder('nama@contoh.com').fill('x')
await expect(page.getByText('Welcome, John!')).toBeVisible()
await page.getByAltText('playwright logo').click()
await expect(page.getByTitle('Issues count')).toHaveText('25 issues')

// 4. test id — kontrak eksplisit, paling stabil tapi tidak user-facing
await page.getByTestId('chat-bubble').click()

// 5. CSS/XPath — hanya bila tidak ada jalan lain
await page.locator('css=button').click()
```

**Web-first assertions** — inilah anti-pattern `waitFor` manual yang dimaksud docs: assertion Playwright **sudah auto-retry** sampai timeout, jadi Anda tidak menulis `waitForSelector`/`sleep` sama sekali:

```ts
// BAIK: assertion menunggu sendiri
await expect(page.getByRole('status')).toHaveText('Mengirim…')
await expect(page.getByRole('button', { name: 'Kirim' })).toBeDisabled()
await expect(page).toHaveURL(/\/chat/)
await expect(page.getByTestId('markdown-body')).toContainText('**Halo**')
await expect(page.getByRole('listitem')).toHaveCount(3)

// BURUK: manual poll + sleep → lambat, flaky, tidak perlu
await page.waitForSelector('.status')
expect(await page.locator('.status').textContent()).toBe('Mengirim…')
await page.waitForTimeout(1000)
```

Matcher assertion utama: `toBeVisible/Hidden`, `toHaveText/Value/InnerHTML`, `toContainText`, `toHaveAttribute`, `toHaveClass`, `toBeEnabled/Disabled/Checked`, `toHaveCount`, `toBeInViewport`, `toHaveScreenshot`, `toHaveURL/Title`, `toHaveBeenCalled` (untuk `page.on('request')`/spy), plus `expect(locator).not.*`.

Cara mempersempit (filtering & chaining):

```ts
// filter berdasar teks / ketiadaan teks
await page
  .getByRole('listitem')
  .filter({ hasText: 'Product 2' })
  .getByRole('button', { name: 'Add to cart' })
  .click()
await expect(page.getByRole('listitem').filter({ hasNotText: 'Out of stock' })).toHaveCount(5)

// filter berdasar keturunan yang cocok
const product = page.getByRole('listitem').filter({
  has: page.getByRole('heading', { name: 'Product 2' }),
})

// gabung dua locator / salah satu / batasi scope
await page.getByRole('button').and(page.getByTitle('Subscribe')).click()
await page.getByRole('button', { name: 'New' }).or(page.getByText('Confirm')).first().click()
await saveButton.within(dialog).click()

// rantai sempit (frame → isi frame)
await page.frameLocator('#my-frame').getByRole('button', { name: 'Sign in' }).click()
```

**Strictness**: locator yang menunjuk lebih dari satu elemen akan *melempar error* untuk aksi tunggal (`click`), sementara operasi multi-elemen (`count()`, `toHaveCount`) tetap sah. `first()/last()/nth()` **tidak disarankan** — gunakan ketika urutan adalah satu-satunya pembeda, karena perubahan halaman bisa mengalihkan klik ke elemen yang salah. Rantai CSS/XPath panjang (`#tsf > div:nth-child(2) > ...`) dinyatakan docs sebagai **bad practice** yang membuat test tidak stabil.

### F.3 Mock jaringan: `page.route` / `context.route`

Dari halaman Network Playwright: route duduk di antara halaman dan network stack; handler berjalan **sebelum** request dikirim — `route.continue()` meneruskannya, `route.continue()` menjawab tanpa menyentuh jaringan, `route.abort()` menggagalkannya.

```ts
import { test, expect } from '@playwright/test'

test('API eksternal di-mock → test deterministik', async ({ page }) => {
  // AI generator (Pollinations) — jangan bergantung pada layanan luar saat CI
  await page.route('**/text.pollinations.ai/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        choices: [{ message: { role: 'assistant', content: 'Jawaban mock.' } }],
      }),
    }),
  )

  // API demo ReqRes: sukses vs gagal dikendalikan test
  await page.route('**/api/login', (route) =>
    route.fulfill({ status: 200, body: JSON.stringify({ token: 'jwt-e2e' }) }),
  )

  await page.goto('/login')
  await page.getByLabel('Email').fill('eve.holt@reqres.in')
  await page.getByLabel('Password').fill('cityslicka')
  await page.getByRole('button', { name: 'Masuk' }).click()

  await expect(page).toHaveURL(/\/chat/)
})
```

Kemampuan lain (semua dari halaman Network / Mock APIs):

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Kegunaan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        context.route(pattern, handler)
      </code>
    </td>
    
    <td>
      sekali untuk seluruh context (termasuk popup) — pasang di <code>
        beforeEach
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.route(pattern, handler)
      </code>
    </td>
    
    <td>
      hanya satu halaman
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.fulfill({ status, body, headers, contentType })
      </code>
    </td>
    
    <td>
      jawab tanpa jaringan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.continue({ url, method, headers })
      </code>
    </td>
    
    <td>
      modifikasi request (mis. hapus header) lalu teruskan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.abort()
      </code>
    </td>
    
    <td>
      gagalkan (mis. blokir <code>
        *.css
      </code>
      
      , gambar)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        route.fetch()
      </code>
      
       + <code>
        route.fulfill({ response, body })
      </code>
    </td>
    
    <td>
      ambil respons asli, ubah, kembalikan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.waitForResponse('**/api/fetch_data')
      </code>
    </td>
    
    <td>
      tunggu respons sebelum assert (pakai glob/RegExp/predicate)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.on('response', cb)
      </code>
    </td>
    
    <td>
      pantau seluruh trafik
    </td>
  </tr>
  
  <tr>
    <td>
      HAR mocking (<code>
        route.fromHAR('file.har')
      </code>
      
      )
    </td>
    
    <td>
      replay rekaman trafik nyata
    </td>
  </tr>
  
  <tr>
    <td>
      glob <code>
        **
      </code>
      
       vs <code>
        *
      </code>
    </td>
    
    <td>
      <code>
        **
      </code>
      
       = termasuk <code>
        /
      </code>
      
      ; <code>
        *
      </code>
      
       = kecuali <code>
        /
      </code>
      
      ; pola harus cocok <strong>
        seluruh
      </strong>
      
       URL
    </td>
  </tr>
</tbody>
</table>

Bila memakai Mock Service Worker (MSW) di aplikasi, Service Worker-nya menangkap request sehingga `route()` tidak melihatnya — docs menyarankan menyetel `serviceWorkers: 'block'` atau memilih salah satu strategi.

### F.4 Tracing, video, dan debugging kegagalan

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',   // trace penuh hanya saat gagal
    video: 'retain-on-failure',   // video hanya saat gagal
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
```

<table>
<thead>
  <tr>
    <th>
      Artefak
    </th>
    
    <th>
      Perintah
    </th>
    
    <th>
      Isi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Trace
    </td>
    
    <td>
      <code>
        npx playwright show-trace trace.zip
      </code>
    </td>
    
    <td>
      rekaman langkah + DOM snapshot + network + console, bisa "time travel"
    </td>
  </tr>
  
  <tr>
    <td>
      HTML report
    </td>
    
    <td>
      <code>
        npx playwright show-report
      </code>
    </td>
    
    <td>
      dashboard per browser/status, lampiran error
    </td>
  </tr>
  
  <tr>
    <td>
      UI mode
    </td>
    
    <td>
      <code>
        npx playwright test --ui
      </code>
    </td>
    
    <td>
      watch + step view + time travel debugging
    </td>
  </tr>
  
  <tr>
    <td>
      Video
    </td>
    
    <td>
      <code>
        use.video: 'retain-on-failure'
      </code>
    </td>
    
    <td>
      hanya kegagalan → hemat disk
    </td>
  </tr>
  
  <tr>
    <td>
      Screenshot otomatis
    </td>
    
    <td>
      <code>
        use.screenshot: 'only-on-failure'
      </code>
    </td>
    
    <td>
      titik kegagalan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --headed
      </code>
      
       / <code>
        --project=chromium
      </code>
      
       / satu file
    </td>
    
    <td>
      flag CLI
    </td>
    
    <td>
      melihat browser & mempersempit run
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        PWDEBUG=1
      </code>
    </td>
    
    <td>
      env
    </td>
    
    <td>
      debug dengan devtools
    </td>
  </tr>
</tbody>
</table>

### F.5 Menjalankan server: dev vs build (Nuxt)

Dua mode resmi (docs Nuxt — `@nuxt/test-utils`):

**Mode A — @nuxt/test-utils/e2e (runner Vitest/Jest/Cucumber):**

```ts
// tests/e2e/ssr.e2e.spec.ts
import { describe, test, expect } from 'vitest'
import { $fetch, setup, url, createPage } from '@nuxt/test-utils/e2e'

describe('alur SSR', async () => {
  await setup({
    // build: true  (default) → build produksi dulu, paling mirip produksi
    // server: true  → jalankan server untuk suite ini
    // host: 'http://localhost:3000' → arahkan ke server yang SEDANG berjalan
    //              (mis. `npm run dev`) → jauh lebih cepat, tanpa rebuild
    browser: true, // aktifkan Playwright di bawahnya
    setupTimeout: 120_000,
  })

  test('/admin tanpa sesi → redirect login', async () => {
    const page = await createPage('/admin')
    // createPage menunggu hydration sebelum resolve
    await expect(page.getByRole('heading', { name: 'Masuk' })).toBeVisible()
  })
})
```

<table>
<thead>
  <tr>
    <th>
      Opsi <code>
        setup()
      </code>
    </th>
    
    <th>
      Default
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
        build
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
      
       (<code>
        false
      </code>
      
       bila <code>
        host
      </code>
      
       diberikan)
    </td>
    
    <td>
      bangun dulu vs lewati
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        server
      </code>
    </td>
    
    <td>
      <code>
        true
      </code>
    </td>
    
    <td>
      jalankan server test
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        host
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      target = URL lain (dev server / staging) — menghemat waktu build
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        browser
      </code>
      
       / <code>
        browserOptions.type
      </code>
    </td>
    
    <td>
      <code>
        false
      </code>
    </td>
    
    <td>
      buka Chromium/Firefox/WebKit via Playwright
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        runner
      </code>
    </td>
    
    <td>
      <code>
        'vitest'
      </code>
    </td>
    
    <td>
      juga <code>
        'jest' | 'cucumber'
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        setupTimeout
      </code>
      
       / <code>
        teardownTimeout
      </code>
    </td>
    
    <td>
      120000 / 30000
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        $fetch(url)
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      HTML halaman ter-render (SSR) tanpa browser
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        url(path)
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      URL penuh dengan port server test
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        createPage(path)
      </code>
    </td>
    
    <td>
      —
    </td>
    
    <td>
      tab Playwright terkonfigurasi, menunggu hydration
    </td>
  </tr>
</tbody>
</table>

**Mode B — Playwright Test Runner (rekomendasi untuk suite E2E yang serius):**

```ts
// playwright.config.ts — integrasi Nuxt Test Utils
import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'
import type { ConfigOptions } from '@nuxt/test-utils/playwright'

export default defineConfig<ConfigOptions>({
  use: {
    nuxt: { rootDir: fileURLToPath(new URL('.', import.meta.url)) },
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev',       // atau 'npm run build && npm run preview'
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
```

```ts
// tests/e2e/chat.spec.ts — import test/expect dari @nuxt/test-utils/playwright
import { expect, test } from '@nuxt/test-utils/playwright'

test('kirim pesan → bubble muncul', async ({ page, goto }) => {
  await goto('/chat', { waitUntil: 'hydration' }) // tunggu hydration selesai
  await expect(page.getByRole('heading', { name: 'Chat' })).toBeVisible()
})
```

Poin penting dari docs Nuxt:

- `@nuxt/test-utils/runtime` (unit environment `nuxt`) dan `@nuxt/test-utils/e2e` **tidak bisa dipakai dalam satu file test** — pisahkan folder/suffix (`*.nuxt.spec.ts` vs `*.e2e.spec.ts`) dan cocokkan lewat `test.projects[].include`.
- `goto(url, { waitUntil: 'hydration' })` tersedia dari fixture Nuxt; berinteraksi **sebelum** hydration selesai (klik sebelum event handler terpasang) adalah sumber flake klasik — dokumen Nuxt menegaskannya.
- Env `nuxt` menjalankan **app Nuxt global** (plugin `app.vue`, dll.) → jangan memutasi state global tanpa meresetnya.
- Untuk dev loop: `webServer: { command: 'npm run dev' }` (satu server dipakai ulang) atau `setup({ host })` menunjuk dev server yang sudah jalan; untuk CI: build sekali lalu `preview`.

### F.6 Catatan CI & npm script

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:all": "npm run test:coverage && npm run test:e2e"
  }
}
```

<table>
<thead>
  <tr>
    <th>
      Topik
    </th>
    
    <th>
      Praktik
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Retry
    </td>
    
    <td>
      <code>
        retries: 1
      </code>
      
       di CI (docs Playwright: satu retry menutupi jitter lingkungan, bukan bug logika); <code>
        0
      </code>
      
       lokal
    </td>
  </tr>
  
  <tr>
    <td>
      Workers
    </td>
    
    <td>
      CI: <code>
        workers: 2
      </code>
      
       (atau 1 untuk server dev yang berat); lokal: default (paralel)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        forbidOnly: !!isCI
      </code>
    </td>
    
    <td>
      mencegah <code>
        test.only
      </code>
      
       nyangkut di CI
    </td>
  </tr>
  
  <tr>
    <td>
      Browser install
    </td>
    
    <td>
      <code>
        npx playwright install --with-deps
      </code>
      
       sebagai langkah CI
    </td>
  </tr>
  
  <tr>
    <td>
      Artifacts
    </td>
    
    <td>
      unggah <code>
        playwright-report/
      </code>
      
       + <code>
        test-results/
      </code>
      
       saat gagal
    </td>
  </tr>
  
  <tr>
    <td>
      Filter
    </td>
    
    <td>
      <code>
        npx playwright test --project=chromium tests/e2e/login.spec.ts
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Determinisme
    </td>
    
    <td>
      mock API eksternal (F.3), jangan andalkan data live, <code>
        npm run build
      </code>
      
       sekali
    </td>
  </tr>
  
  <tr>
    <td>
      Split unit vs E2E
    </td>
    
    <td>
      unit/E2E di script terpisah → unit tetap cepat di pre-commit
    </td>
  </tr>
</tbody>
</table>

## G. Coverage & Quality: apa yang layak dicover

### G.1 Prioritas coverage

<table>
<thead>
  <tr>
    <th>
      Prioritas
    </th>
    
    <th>
      Target
    </th>
    
    <th>
      Alasan
    </th>
    
    <th>
      Threshold wajar
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      1
    </td>
    
    <td>
      util, skema zod, parser, adapter API
    </td>
    
    <td>
      murni, murah, riskan regresi
    </td>
    
    <td>
      90–100%
    </td>
  </tr>
  
  <tr>
    <td>
      2
    </td>
    
    <td>
      store Pinia, middleware, composable
    </td>
    
    <td>
      state & alur kritikal, inti <a href="/concepts/learning/pinia-state-management">
        pinia-state-management
      </a>
    </td>
    
    <td>
      ≥80% (syarat Verifikasi Tahap 4)
    </td>
  </tr>
  
  <tr>
    <td>
      3
    </td>
    
    <td>
      komponen dengan logika (validasi, streaming, sanitasi)
    </td>
    
    <td>
      perilaku terlihat pengguna
    </td>
    
    <td>
      ≥80%
    </td>
  </tr>
  
  <tr>
    <td>
      4
    </td>
    
    <td>
      halaman/container presentasional
    </td>
    
    <td>
      perubahan sering, nilai assertion rendah
    </td>
    
    <td>
      jangan dikejar
    </td>
  </tr>
  
  <tr>
    <td>
      5
    </td>
    
    <td>
      konfigurasi, plugin sekali-jalan, slot kosong
    </td>
    
    <td>
      mustahil diuji murah
    </td>
    
    <td>
      <code>
        coverage.exclude
      </code>
    </td>
  </tr>
</tbody>
</table>

Verifikasi Tahap 4 di [askvue-progress](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-progress.md): **coverage composable/store ≥80%**. Itu sebabnya `coverage.include: ['app/**/*.{ts,vue}']` harus hati-hati — memasukkan seluruh `app/pages/*.vue` sekaligus menurunkan rata-rata tanpa menambah kepercayaan. Solusinya dua arah: naikkan coverage halaman penting (login, chat) dengan test komponen, atau kecualikan halaman trivia secara sadar dan **dokumentasikan** alasannya.

### G.2 Test sebagai dokumentasi

Test yang menulis perilaku dengan bahasa manusia menjadi spesifikasi hidup:

<table>
<thead>
  <tr>
    <th>
      Test (bahasa Indonesia)
    </th>
    
    <th>
      Mendokumentasikan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        "login gagal 400 → loginError terisi, token tetap null"
      </code>
    </td>
    
    <td>
      kontrak error store user
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        "dua 401 bersamaan berbagi SATU refresh (single-flight)"
      </code>
    </td>
    
    <td>
      arsitektur interceptor <a href="/concepts/learning/axios-interceptors">
        axios-interceptors
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        "tanpa token → redirect /login dengan query redirect tujuan asli"
      </code>
    </td>
    
    <td>
      kontrak bring-back URL <a href="/concepts/learning/nuxt-routing-middleware">
        nuxt-routing-middleware
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        "riwayat dipersist ke localStorage"
      </code>
    </td>
    
    <td>
      keputusan persist chat <a href="/concepts/learning/pinia-state-management">
        pinia-state-management
      </a>
    </td>
  </tr>
</tbody>
</table>

Sebaliknya, test seperti `"test store"` atau `"snapshot 1"` tidak mendokumentasikan apa pun. Bila sebuah test gagal diubah namanya pun agar tetap menggambarkan kontrak yang dilanggar.

### G.3 Kapan menulis test (perintah docs Vue)

Docs Vue: *"Start testing early!"* — semakin lama ditunda, semakin banyak dependensi dan semakin sulit dimulai. Pola Tahap 2–4 AskVue mengikuti: **implement → tulis test sebagai verifikasi → baru lanjut**; dan menurut [askvue-progress](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-progress.md) (Cara Kerja — langkah Verifikasi): tulis test untuk fitur yang baru diimplementasikan, coverage dan Lighthouse CI sebagai gerbang kualitas akhir.

## H. Praktik AskVue: inventaris & rencana

### H.1 Kondisi saat ini (2026-10-15)

<table>
<thead>
  <tr>
    <th>
      Item
    </th>
    
    <th>
      Nilai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Stack
    </td>
    
    <td>
      Nuxt 4.6, Vue 3.5, Vitest 5, <code>
        @testing-library/vue
      </code>
      
       8, <code>
        @vue/test-utils
      </code>
      
       2.5, jsdom 30
    </td>
  </tr>
  
  <tr>
    <td>
      File spec
    </td>
    
    <td>
      6 — <code>
        ChatBubble
      </code>
      
      , <code>
        MarkdownAnswer
      </code>
      
      , <code>
        api-client
      </code>
      
      , <code>
        auth-middleware
      </code>
      
      , <code>
        login-form
      </code>
      
      , <code>
        stores
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Test
    </td>
    
    <td>
      <strong>
        48 test
      </strong>
      
      , semua lulus (<code>
        npm test
      </code>
      
       → <code>
        vitest run
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Lokasi
    </td>
    
    <td>
      <code>
        tests/unit/*.spec.ts
      </code>
      
       (diatur <code>
        include: ['tests/**/*.spec.ts']
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Belum ada
    </td>
    
    <td>
      <code>
        @nuxt/test-utils
      </code>
      
      , <code>
        @testing-library/user-event
      </code>
      
      , <code>
        @playwright/test
      </code>
      
      , blok coverage
    </td>
  </tr>
</tbody>
</table>

<table>
<thead>
  <tr>
    <th>
      File spec
    </th>
    
    <th>
      Baris
    </th>
    
    <th>
      Fokus
    </th>
    
    <th>
      Lapis
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        api-client.spec.ts
      </code>
    </td>
    
    <td>
      221
    </td>
    
    <td>
      interceptor refresh-token, single-flight, anti-loop
    </td>
    
    <td>
      integration (adapter mock)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        stores.spec.ts
      </code>
    </td>
    
    <td>
      207
    </td>
    
    <td>
      store user/chat/settings + persist + hydrate
    </td>
    
    <td>
      integration (module mock)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        login-form.spec.ts
      </code>
    </td>
    
    <td>
      144
    </td>
    
    <td>
      validasi Zod + vee-validate + store + redirect
    </td>
    
    <td>
      component integration
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ChatBubble.spec.ts
      </code>
    </td>
    
    <td>
      99
    </td>
    
    <td>
      render user/assistant, sanitasi, emit copy
    </td>
    
    <td>
      component (blackbox)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        MarkdownAnswer.spec.ts
      </code>
    </td>
    
    <td>
      73
    </td>
    
    <td>
      render markdown async, sanitasi XSS
    </td>
    
    <td>
      component (blackbox)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        auth-middleware.spec.ts
      </code>
    </td>
    
    <td>
      60
    </td>
    
    <td>
      proteksi <code>
        /admin
      </code>
      
      , bring-back <code>
        ?redirect=
      </code>
    </td>
    
    <td>
      unit middleware
    </td>
  </tr>
</tbody>
</table>

### H.2 Rencana Tahap 4 (belum dikerjakan)

1. **Unit useChatStream** — pola lengkap sudah tertulis di D.4 (mock `fetch` + `ReadableStream` + abort). Menutup coverage composable ≥80%.
2. **Blok coverage v8 + threshold 80** — konfigurasi di B.8; jalur `npm run test:coverage`.
3. **@testing-library/user-event** — untuk interaksi mengetik panjang di `ChatInput` (C.4).
4. **E2E Playwright: login → chat → riwayat** — digeser dari Tahap 3 karena aturan dual-loop (teori #74–76 harus ada dulu); lihat H.3.
5. **Opsi**: `@nuxt/test-utils` environment `nuxt` bila butuh auto-import di test (bagian M) — saat ini belum perlu.

### H.3 Skenario E2E konkret (Playwright, target Tahap 4)

```ts
// tests/e2e/journey.spec.ts — skenario inti yang disepakati
import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // API eksternal di-mock agar CI deterministik (F.3)
  await page.route('**/text.pollinations.ai/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        choices: [{ message: { role: 'assistant', content: 'Jawaban **mock**.' } }],
      }),
    }),
  )
  await page.route('**/api/login', (route) =>
    route.fulfill({ status: 200, body: JSON.stringify({ token: 'jwt-e2e' }) }),
  )
})

test('1. login sukses → redirect ke /chat', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('eve.holt@reqres.in')
  await page.getByLabel('Password').fill('cityslicka')
  await page.getByRole('button', { name: 'Masuk' }).click()

  await expect(page).toHaveURL(/\/chat/)
})

test('2. login gagal → alert error, tetap di /login', async ({ page }) => {
  await page.route('**/api/login', (route) =>
    route.fulfill({ status: 400, body: JSON.stringify({ message: 'bad credentials' }) }),
  )
  await page.goto('/login')
  await page.getByLabel('Email').fill('salah@reqres.in')
  await page.getByLabel('Password').fill('passwordsalah')
  await page.getByRole('button', { name: 'Masuk' }).click()

  await expect(page.getByRole('alert')).toContainText('Email atau password salah.')
  await expect(page).toHaveURL(/\/login/)
})

test('3. kirim pesan → bubble user + bubble assistant muncul', async ({ page }) => {
  await page.goto('/chat')
  const input = page.getByLabel('Tulis pesan')
  await input.fill('Apa itu Vue?')
  await page.getByRole('button', { name: 'Kirim' }).click()

  await expect(page.getByText('Apa itu Vue?').first()).toBeVisible()
  await expect(page.getByTestId('markdown-body').first()).toContainText('mock')
})

test('4. reload → riwayat chat persist di localStorage', async ({ page }) => {
  await page.goto('/chat')
  await page.getByLabel('Tulis pesan').fill('pesan uji persist')
  await page.getByRole('button', { name: 'Kirim' }).click()
  await expect(page.getByText('pesan uji persist').first()).toBeVisible()

  await page.reload()

  await expect(page.getByText('pesan uji persist').first()).toBeVisible()
})

test('5. /admin tanpa sesi → redirect /login?redirect=/admin (middleware #57)', async ({ page }) => {
  await page.goto('/admin')

  await expect(page).toHaveURL(/\/login\?redirect=%2Fadmin/)
})
```

Skenario 5 adalah jembatan langsung dari unit test middleware (D.3) ke dunia nyata: membuktikan bahwa `navigateTo` yang di-stub di unit test benar-benar bekerja di router produksi. Skenario sejenis untuk proteksi alur: [error-handling](/concepts/learning/error-handling) (toast error global saat API gagal) dan [vue-debugging](/concepts/learning/vue-debugging) (trace saat skenario E2E gagal).

## I. Pitfall / Kesalahan Umum

### I.1 `getBy*` dipakai pada komponen yang mengisi data setelah mount

**Gejala**: test gagal dengan "Unable to find an element…" padahal di browser kontennya jelas muncul; kadang lolos di mesin cepat, gagal di CI. **Sebab**: konten itu dirender setelah `onMounted` async (fetch, parse Markdown, hydrate) — pada sinkron pertama DOM-nya memang belum ada, dan `getBy*` tidak menunggu. **Solusi**: `await findBy*` / `findAllBy*` (polling bawaan, default 1000 ms); `queryBy*` hanya untuk assert ketiadaan.

```ts
// SALAH — konten belum ada saat assertion dieksekusi
render(MarkdownAnswer, { props: { markdown: '## Judul' } })
expect(screen.getByRole('heading', { level: 1 })).toBeTruthy()

// BENAR — tunggu hasil onMounted async (pola asli MarkdownAnswer.spec.ts)
render(MarkdownAnswer, { props: { markdown: '## Judul' } })
expect(await screen.findByRole('heading', { level: 1 })).toBeTruthy()

// BENAR — cabang sinkron (placeholder) tetap pakai getBy tanpa await
render(MarkdownAnswer, { props: { markdown: '   ' } })
expect(screen.getByTestId('markdown-placeholder')).toBeTruthy()
```

Kebalikannya juga penting: memakai `findBy*` di mana-mana menyembunyikan race asli dan memperlambat suite — gunakan hanya bila memang ada proses async (lihat C.5).

### I.2 `fireEvent` tidak meniru interaksi kompleks

**Gejala**: test mengetik lewat `fireEvent.input(...)` lolos, tapi pengguna nyata mengalami bug (teks terpotong, `v-model` tidak sinkron, event `keydown` tidak memicu shortcut, elemen `disabled` tetap "bisa" diklik). **Sebab**: `fireEvent` mengirim **satu DOM event** tunggal; browser sungguhan menjalankan urutan focus → keyboard → input → selection → change, sekaligus menolak interaksi yang tidak sah. **Solusi**: untuk interaksi nyata pakai `@testing-library/user-event` v14 dengan `userEvent.setup()` **di dalam test, sebelum render**.

```ts
import userEvent from '@testing-library/user-event'
import { render, screen } from '@testing-library/vue'

it('userEvent meniru typing + tombol khusus', async () => {
  const user = userEvent.setup()
  render(ChatInput)

  await user.click(screen.getByLabelText('Tulis pesan'))
  await user.keyboard('Halo Vue{Enter}')

  expect(screen.getByLabelText('Tulis pesan')).toHaveValue('Halo Vue')
})
```

`fireEvent.update(elem, value)` tetap benar untuk kasus `v-model` sederhana (VTL menanganinya khusus — C.4); `fireEvent.click` di-await untuk tombol biasa. Yang harus dihindari: mengandalkan `fireEvent` untuk membuktikan *guard* (`disabled`, hidden) — ia akan tetap "berhasil" dan menutupi bug.

### I.3 Locator E2E anti-pattern: CSS/XPath panjang + `waitFor` manual

**Gejala**: E2E flaky atau gagal setiap kali developer menyentuh class Tailwind; test lambat karena `waitForTimeout(1000)` di mana-mana. **Sebab**: selector terikat struktur/implementation (CSS/XPath), dan penulis meniru otomatisasi lama yang menunggu secara manual. **Solusi**: locator berbasis role/label/teks (`getByRole >>> getByLabel >>> getByText >>> getByTestId >>> terakhir CSS`), dan andalkan **web-first assertion** yang auto-retry; hapus semua `sleep`.

```ts
// BURUK — rapuh + lambat
await page.waitForSelector('div.flex > button.bg-blue-600:nth-child(2)')
expect(await page.locator('div.flex > button').nth(1).textContent()).toBe('Masuk')
await page.waitForTimeout(1000)

// BAIK — locator user-facing + assertion menunggu sendiri (docs Playwright)
await expect(page.getByRole('button', { name: 'Masuk' })).toBeVisible()
await page.getByRole('button', { name: 'Masuk' }).click()
await expect(page).toHaveURL(/\/chat/)
```

Aturan pengingat dari halaman Locators: rantai CSS/XPath panjang = *bad practice* yang membuat test tidak stabil; strictness menolak locator ambigu (melempar error, bukan memilih sembarang); `first()/last()/nth()` hanya untuk daftar yang identik. Bila butuh elemen dalam scope, saring dengan `filter({ hasText })`/`has:` — jangan turun ke level DOM (lihat F.2). Kaitkan dengan debugging trace di [vue-debugging](/concepts/learning/vue-debugging).

### I.4 `vi.mock` kena hoisting: factory tidak melihat variabel luar

**Gejala**: `ReferenceError: Cannot access 'apiMock' before initialization` atau `vi.mock` seolah tidak aktif saat import terjadi. **Sebab**: `vi.mock` **di-hoisting ke puncak file** sebelum semua `import` statis; variabel yang Anda definisikan di antaranya belum ada saat factory dipanggil, dan modul yang sudah ter-cache saat import tetap asli. **Solusi**: buat handle mock dengan `vi.hoisted()` (B.6); atau `vi.doMock` bila benar-benar butuh variabel file scope (hanya memengaruhi dynamic import berikutnya); atau `vi.resetModules()` di dalam `vi.hoisted` untuk mengulang evaluasi modul.

```ts
// SALAH — apiMock belum terdefinisi ketika factory dipanggil (hoisted ke atas)
const apiMock = { post: vi.fn() }
vi.mock('~/utils/api-client', () => ({ createApiClient: () => apiMock }))

// BENAR — pola AskVue (stores.spec.ts / login-form.spec.ts)
const apiMock = vi.hoisted(() => ({ post: vi.fn() }))
vi.mock('~/utils/api-client', () => ({
  createApiClient: () => apiMock,
  isAxiosError: (error: unknown) =>
    Boolean((error as { isAxiosError?: boolean })?.isAxiosError),
}))
```

### I.5 Fake timers membentrok dengan `waitFor` / polling

**Gejala**: test menggantung sampai timeout 5 detik lalu gagal, meski timer sudah dimajukan. **Sebab**: `vi.useFakeTimers()` mengambil alih `setTimeout`; polling `waitFor` Testing Library bergantung pada timer nyata, sedangkan fungsi yang sedang diuji menunggu timer yang **tidak pernah maju** — lingkaran setan. **Solusi**: pilih satu strategi per test — majukan timer secara eksplisit dengan `vi.advanceTimersByTimeAsync()`, atau pakai `vi.waitFor` yang otomatis memajukan fake timers, atau pakai timer asli + `waitFor` untuk asinkron berbasis jaringan. Selalu `vi.useRealTimers()` di `afterEach`.

```ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('retry backoff', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers() // cegah keracunan file berikutnya
  })

  it('maju async agar Promise di dalamnya ikut selesai', async () => {
    const spy = vi.fn()
    startWithRetry(spy, { delay: 300 })

    await vi.advanceTimersByTimeAsync(900) // tiga backoff
    expect(spy).toHaveBeenCalledTimes(3)
  })

  it('alternatif: vi.waitFor memajukan fake timers sendiri', async () => {
    startWithRetry(vi.fn(), { delay: 300 })
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(0))
  })
})
```

### I.6 Mock terlalu dalam menutupi bug

**Gejala**: suite 100% hijau, produksi rusak; test gagal hanya setelah mock diubah. **Sebab**: meng-mock store/composable/util sendiri berarti menguji mock, bukan kode; meng-mock seluruh module API client membuat logika penanganan error ikut hilang dari pengamatan. **Solusi**: mock **hanya batas modular** (E.1) — transport jaringan, storage eksternal, API pihak ketiga, jam. Untuk axios, ganti `client.defaults.adapter` alih-alih mem-mock modul (pola asli `api-client.spec.ts`, D.5) sehingga interceptor sungguhan tetap teruji; untuk store, mock hanya `createApiClient` lalu jalankan action store yang asli.

```ts
// TERLALU DALAM — logika error store ikut termock
vi.mock('~/stores/user', () => ({ useUserStore: () => ({ login: vi.fn() }) }))

// PAS — API client di-mock, action login store yang asli yang diuji
const apiMock = vi.hoisted(() => ({ post: vi.fn() }))
vi.mock('~/utils/api-client', () => ({ createApiClient: () => apiMock, isAxiosError: ... }))
```

### I.7 `globals: true` mati → auto-cleanup VTL dan matcher global hilang

**Gejala**: elemen test sebelumnya masih ada di `document.body`, `getByRole('button')` melempar "found multiple elements"; atau `describe/it/expect` tidak dikenali. **Sebab**: VTL hanya memanggil `cleanup()` otomatis bila framework menyuntikkan **global afterEach** (docs API VTL); tanpa `globals: true` (Vitest) Anda harus memanggil `cleanup()` manual — lupa = memory leak + test tidak idempoten. **Solusi**: pertahankan `globals: true` di `vitest.config.ts` (dan `types: ["vitest/globals"]` di tsconfig), atau tambahkan sendiri:

```ts
// alternatif bila globals: false
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/vue'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
```

Catatan serupa untuk stub global: `vi.stubGlobal`/`vi.stubEnv` menumpuk antar test bila tidak dibersihkan — pulihkan dengan `vi.unstubAllGlobals()`/`vi.unstubAllEnvs()` di `afterEach` (atau set `test.unstubAllGlobals: true` di config).

### I.8 Test implementation detail: mencari ref internal / `vm`

**Gejala**: test gagal setiap refactor `<script setup>` tanpa perubahan perilaku; developer berhenti mempercayai suite. **Sebab**: mengakses `wrapper.vm.xxx`, template ref (`refs.inputEl`), atau struktur DOM dalam-dalam berarti mengunci implementasi — persis larangan docs Vue ("don't assert the private state of a component instance"). **Solusi**: assert **output DOM dan kontrak publik** (props, emit, teks, role, atribut). Bila logic method terlalu berat untuk diuji lewat UI, ekstrak ke util murni dan uji terpisah.

```ts
// SALAH — mengunci struktur internal
const wrapper = mount(ChatForm, { global: { mocks: { $store: stub } } })
expect((wrapper.vm as any).draft).toBe('halo')
expect(wrapper.find('div.chat > form > div.row1 > textarea').exists()).toBe(true)

// BENAR — kontrak publik (pola AskVue)
await fireEvent.update(screen.getByLabelText('Tulis pesan'), 'halo')
await fireEvent.click(screen.getByRole('button', { name: 'Kirim' }))
expect(result.emitted('send')?.[0]).toEqual(['halo'])
```

### I.9 Pitfall tambahan yang sering muncul di suite AskVue

<table>
<thead>
  <tr>
    <th>
      #
    </th>
    
    <th>
      Pitfall
    </th>
    
    <th>
      Solusi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      a
    </td>
    
    <td>
      <code>
        localStorage
      </code>
      
       / Pinia bocor antar test (test berikutnya "sudah login")
    </td>
    
    <td>
      <code>
        localStorage.clear()
      </code>
      
       + <code>
        setActivePinia(createPinia())
      </code>
      
       (+ <code>
        freshPinia()
      </code>
      
       bila pakai plugin persist) di <code>
        beforeEach
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      b
    </td>
    
    <td>
      Persist tidak terbaca: assertion dilakukan sebelum <code>
        $subscribe
      </code>
      
       menulis
    </td>
    
    <td>
      <code>
        await flushPersistence()
      </code>
      
       — microtask <code>
        setTimeout(0)
      </code>
      
       / <code>
        await Promise.resolve()
      </code>
      
       (D.2)
    </td>
  </tr>
  
  <tr>
    <td>
      c
    </td>
    
    <td>
      <code>
        vi.mock
      </code>
      
       tidak berlaku untuk modul yang di-import di setup file / sudah ter-cache
    </td>
    
    <td>
      <code>
        vi.resetModules()
      </code>
      
       di dalam <code>
        vi.hoisted
      </code>
      
      , atau pindahkan mock ke file test itu sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      d
    </td>
    
    <td>
      Import auto-import Nuxt (<code>
        navigateTo
      </code>
      
      , <code>
        useRouter
      </code>
      
      ) gagal di Vitest
    </td>
    
    <td>
      import eksplisit di kode yang diuji, atau stub <code>
        globalThis
      </code>
      
       via <code>
        vi.hoisted
      </code>
      
       (E.2, M)
    </td>
  </tr>
  
  <tr>
    <td>
      e
    </td>
    
    <td>
      Cabang <code>
        if (import.meta.client)
      </code>
      
       tidak pernah terbaca benar di test
    </td>
    
    <td>
      <code>
        define: { 'import.meta.client': 'true' }
      </code>
      
       di <code>
        vitest.config.ts
      </code>
      
       (E.3)
    </td>
  </tr>
  
  <tr>
    <td>
      f
    </td>
    
    <td>
      <code>
        rerender()
      </code>
      
       VTL tidak di-<code>
        await
      </code>
      
       → assert kecepatan
    </td>
    
    <td>
      <code>
        await result.rerender({...})
      </code>
      
       — mengembalikan Promise (C.2)
    </td>
  </tr>
  
  <tr>
    <td>
      g
    </td>
    
    <td>
      <code>
        fireEvent
      </code>
      
       tidak di-<code>
        await
      </code>
      
       → DOM belum ter-update
    </td>
    
    <td>
      selalu <code>
        await fireEvent.*
      </code>
      
       — semua method VTL async (C.4)
    </td>
  </tr>
  
  <tr>
    <td>
      h
    </td>
    
    <td>
      Snapshot dipakai sebagai satu-satunya assertion
    </td>
    
    <td>
      snapshot hanya pelengkap; assertion perilaku tetap eksplisit (A.3)
    </td>
  </tr>
  
  <tr>
    <td>
      i
    </td>
    
    <td>
      E2E berinteraksi sebelum hydration selesai → event handler belum terpasang
    </td>
    
    <td>
      tunggu locator terlihat dulu, atau <code>
        goto(url, { waitUntil: 'hydration' })
      </code>
      
       (F.5)
    </td>
  </tr>
  
  <tr>
    <td>
      j
    </td>
    
    <td>
      Test unit menyentuh jaringan nyata (API Pollinations/ReqRes)
    </td>
    
    <td>
      mock <code>
        fetch
      </code>
      
      /adapter/<code>
        page.route
      </code>
      
       — determinisme di segala lapis (E.1, F.3)
    </td>
  </tr>
</tbody>
</table>

## J. Perbandingan

### J.1 Vitest vs Jest

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Vitest
    </th>
    
    <th>
      Jest
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Dasar
    </td>
    
    <td>
      Vite (transform instan, HMR)
    </td>
    
    <td>
      babel-jest / ts-jest (transform terpisah)
    </td>
  </tr>
  
  <tr>
    <td>
      Kecepatan cold/warm
    </td>
    
    <td>
      sangat cepat; reuse config Vite yang sama
    </td>
    
    <td>
      lebih lambat; konfigurasi transform sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      ESM & TypeScript
    </td>
    
    <td>
      native ESM + esbuild
    </td>
    
    <td>
      dukungan ESM masih rapuh; butuh preset TS
    </td>
  </tr>
  
  <tr>
    <td>
      API test
    </td>
    
    <td>
      kompatibel gaya Jest (<code>
        describe/it/expect
      </code>
      
      , <code>
        vi.*
      </code>
      
      )
    </td>
    
    <td>
      aslinya
    </td>
  </tr>
  
  <tr>
    <td>
      Mock modul
    </td>
    
    <td>
      <code>
        vi.mock
      </code>
      
       hoisted + <code>
        vi.hoisted
      </code>
      
      , <code>
        { spy: true }
      </code>
    </td>
    
    <td>
      <code>
        jest.mock
      </code>
      
       + variabel di luar (aturan berbeda)
    </td>
  </tr>
  
  <tr>
    <td>
      Timers
    </td>
    
    <td>
      <code>
        vi.useFakeTimers
      </code>
      
       (sinon) + <code>
        vi.waitFor
      </code>
    </td>
    
    <td>
      <code>
        jest.useFakeTimers
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Coverage
    </td>
    
    <td>
      provider <code>
        v8
      </code>
      
       (native) atau istanbul
    </td>
    
    <td>
      istanbul
    </td>
  </tr>
  
  <tr>
    <td>
      Multi-environment / projects
    </td>
    
    <td>
      <code>
        test.projects
      </code>
      
      , environment per file (<code>
        node
      </code>
      
      /<code>
        jsdom
      </code>
      
      /<code>
        happy-dom
      </code>
      
      /<code>
        nuxt
      </code>
      
      )
    </td>
    
    <td>
      proyek terpisah / <code>
        testEnvironment
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Integrasi Vue/Nuxt
    </td>
    
    <td>
      direkomendasikan docs Vue; <code>
        @nuxt/test-utils
      </code>
      
       khusus Vitest
    </td>
    
    <td>
      butuh konfigurasi manual; bukan target ekosistem Vite
    </td>
  </tr>
  
  <tr>
    <td>
      Browser Mode
    </td>
    
    <td>
      built-in (<code>
        @vitest/browser
      </code>
      
      ) — render di browser sungguhan
    </td>
    
    <td>
      perlu plugin pihak ketiga
    </td>
  </tr>
  
  <tr>
    <td>
      Rekomendasi docs Vue
    </td>
    
    <td>
      <strong>
        ya
      </strong>
      
       — "designed specifically for this purpose… blazing fast"
    </td>
    
    <td>
      hanya bila sudah punya suite Jest untuk dimigrasi
    </td>
  </tr>
</tbody>
</table>

### J.2 Vue Testing Library vs mount `@vue/test-utils` (assert via DOM)

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Vue Testing Library (VTL)
    </th>
    
    <th>
      <code>
        mount
      </code>
      
       VTU
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Prinsip
    </td>
    
    <td>
      Guiding Principle Testing Library: uji sebagaimana pengguna
    </td>
    
    <td>
      API resmi akses penuh Vue
    </td>
  </tr>
  
  <tr>
    <td>
      Objek yang di-assert
    </td>
    
    <td>
      node DOM via <code>
        getByRole
      </code>
      
      /<code>
        getByText
      </code>
      
      /<code>
        getByTestId
      </code>
    </td>
    
    <td>
      <code>
        wrapper.find(...)
      </code>
      
      , <code>
        wrapper.text()
      </code>
      
      , <code>
        wrapper.vm.*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Detail implementation
    </td>
    
    <td>
      disembunyikan (tidak ada akses <code>
        vm
      </code>
      
      )
    </td>
    
    <td>
      terbuka (<code>
        vm
      </code>
      
      , <code>
        setupState
      </code>
      
      , refs)
    </td>
  </tr>
  
  <tr>
    <td>
      Cleanup
    </td>
    
    <td>
      otomatis via global <code>
        afterEach
      </code>
    </td>
    
    <td>
      manual (<code>
        wrapper.unmount()
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        emitted()
      </code>
      
       / <code>
        html()
      </code>
    </td>
    
    <td>
      tersedia sebagai alias dari VTU
    </td>
    
    <td>
      tersedia asli
    </td>
  </tr>
  
  <tr>
    <td>
      Anak komponen
    </td>
    
    <td>
      dirender sungguhan (blackbox)
    </td>
    
    <td>
      bisa di-stub/mocking dalam-dalam (whitebox)
    </td>
  </tr>
  
  <tr>
    <td>
      Suspense/komponen async
    </td>
    
    <td>
      <strong>
        bermasalah
      </strong>
      
       (peringatan docs Vue)
    </td>
    
    <td>
      didukung
    </td>
  </tr>
  
  <tr>
    <td>
      Efek samping
    </td>
    
    <td>
      mendorong test perilaku & a11y (role)
    </td>
    
    <td>
      rawan jatuh ke assert internal
    </td>
  </tr>
  
  <tr>
    <td>
      Posisi di ekosistem
    </td>
    
    <td>
      lapisan di atas VTU
    </td>
    
    <td>
      low-level resmi
    </td>
  </tr>
</tbody>
</table>

Pilihan AskVue: VTL untuk komponen hitam-kotak (`ChatBubble`, `MarkdownAnswer`, halaman login); VTU/`mount` tidak dipakai langsung saat ini, tapi tetap jalan di bawah VTL — dan tetap menjadi rekomendasi docs Vue untuk kasus ber-Suspense. Perbandingan konsep serupa lainnya di wiki: [options-api-vs-composition](/concepts/learning/options-api-vs-composition) (gaya), [vue-query](/concepts/learning/vue-query) vs composable manual (server state).

### J.3 Playwright vs Cypress

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Playwright
    </th>
    
    <th>
      Cypress
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Model eksekusi
    </td>
    
    <td>
      multi-tab multi-origin, antar-process
    </td>
    
    <td>
      satu tab, same-origin-first (saling mengunci)
    </td>
  </tr>
  
  <tr>
    <td>
      Browser
    </td>
    
    <td>
      Chromium, Firefox, <strong>
        WebKit
      </strong>
    </td>
    
    <td>
      Chromium, Firefox, Electron (WebKit eksperimental)
    </td>
  </tr>
  
  <tr>
    <td>
      Bahasa test
    </td>
    
    <td>
      TS/JS native, paralelisme built-in
    </td>
    
    <td>
      JS di dalam app under test; paralel = layanan berbayar
    </td>
  </tr>
  
  <tr>
    <td>
      Auto-wait & assertion
    </td>
    
    <td>
      locator + web-first assertion auto-retry
    </td>
    
    <td>
      command chain <code>
        .should()
      </code>
      
       dengan retry
    </td>
  </tr>
  
  <tr>
    <td>
      Network
    </td>
    
    <td>
      <code>
        page.route
      </code>
      
      /<code>
        context.route
      </code>
      
      , HAR, WebSocket
    </td>
    
    <td>
      <code>
        cy.intercept
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Component testing
    </td>
    
    <td>
      eksperimental
    </td>
    
    <td>
      matang
    </td>
  </tr>
  
  <tr>
    <td>
      Biaya lisensi
    </td>
    
    <td>
      MIT, open source
    </td>
    
    <td>
      MIT untuk fitur inti; layanan paralel = Cypress Cloud
    </td>
  </tr>
  
  <tr>
    <td>
      Status di roadmap AskVue
    </td>
    
    <td>
      <strong>
        #76 — dipakai Tahap 4
      </strong>
    </td>
    
    <td>
      <strong>
        #77 — gap, ditutup Tahap 5
      </strong>
      
       (1 spec Cypress alur auth, <a href="https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md" rel="nofollow">
        askvue-vue-roadmap
      </a>
      
      )
    </td>
  </tr>
</tbody>
</table>

Docs Vue menyebut keduanya layak; kriteria pemilihan: cross-browser (Playwright), component testing terintegrasi + UI familiar (Cypress). AskVue memilih Playwright lebih dulu karena kebutuhan E2E-nya lintas-alur dengan mock jaringan eksternal (Pollinations/ReqRes) dan emulasi mobile yang gratis.

## K. Quick Reference

### K.1 `vi.*` (Vitest)

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Ringkas
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        vi.fn(impl?)
      </code>
    </td>
    
    <td>
      spy/mock fungsi; catat argumen & hasil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.spyOn(obj, key)
      </code>
    </td>
    
    <td>
      spy metode/getter sambil mempertahankan implementasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.mocked(obj, opts?)
      </code>
    </td>
    
    <td>
      helper tipe TS untuk objek yang di-mock (<code>
        { partial, deep }
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.mock(path, factory | { spy: true })
      </code>
    </td>
    
    <td>
      ganti modul (di-hoisting; alias Vite sah)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.doMock(path, factory)
      </code>
    </td>
    
    <td>
      versi tidak hoisted; pengaruh dynamic import berikutnya
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.importActual(path)
      </code>
    </td>
    
    <td>
      ambil modul asli di dalam factory
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.hoisted(factory)
      </code>
    </td>
    
    <td>
      jalankan kode sebelum semua import; kembalikan handle mock
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.unmock
      </code>
      
       / <code>
        vi.doUnmock
      </code>
      
       / <code>
        vi.resetModules()
      </code>
    </td>
    
    <td>
      lepas mock / ulang cache modul
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.stubGlobal(name, value)
      </code>
      
       / <code>
        vi.unstubAllGlobals()
      </code>
    </td>
    
    <td>
      ganti & pulihkan global (<code>
        navigateTo
      </code>
      
      , <code>
        IntersectionObserver
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.stubEnv(name, value)
      </code>
      
       / <code>
        vi.unstubAllEnvs()
      </code>
    </td>
    
    <td>
      ganti & pulihkan <code>
        process.env
      </code>
      
       + <code>
        import.meta.env
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.clearAllMocks()
      </code>
      
       / <code>
        resetAllMocks()
      </code>
      
       / <code>
        restoreAllMocks()
      </code>
    </td>
    
    <td>
      bersih riwayat / reset impl / kembalikan asli
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.useFakeTimers(cfg?)
      </code>
      
       / <code>
        vi.useRealTimers()
      </code>
    </td>
    
    <td>
      ambil & lepas timer
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.advanceTimersByTime(ms)
      </code>
      
       / <code>
        ...TimeAsync(ms)
      </code>
    </td>
    
    <td>
      majukan jam (sinkron / async)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.advanceTimersToNextTimer(...Async)()
      </code>
    </td>
    
    <td>
      maju satu langkah
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.runAllTimers(...Async)()
      </code>
      
       / <code>
        vi.runOnlyPendingTimers(...Async)()
      </code>
    </td>
    
    <td>
      kosongkan / jalankan yang terjadwal
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.setSystemTime(date)
      </code>
      
       / <code>
        vi.getTimerCount()
      </code>
      
       / <code>
        vi.clearAllTimers()
      </code>
    </td>
    
    <td>
      set tanggal / jumlah timer / buang timer
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.waitFor(cb, opts?)
      </code>
      
       / <code>
        vi.waitUntil(cb, opts?)
      </code>
    </td>
    
    <td>
      polling; <code>
        waitFor
      </code>
      
       auto-maju fake timers
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.setConfig({ testTimeout, ... })
      </code>
      
       / <code>
        vi.resetConfig()
      </code>
    </td>
    
    <td>
      opsi runtime per file
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        vi.when(spy).calledWith(a).thenReturn(v)
      </code>
    </td>
    
    <td>
      behavior per-argumen (Vitest 5)
    </td>
  </tr>
  
  <tr>
    <td>
      Matcher kunci
    </td>
    
    <td>
      <code>
        toBe
      </code>
      
      , <code>
        toEqual
      </code>
      
      , <code>
        toMatchObject
      </code>
      
      , <code>
        toHaveLength
      </code>
      
      , <code>
        toContain(Equal)
      </code>
      
      , <code>
        toHaveBeenCalled*(Times/With)
      </code>
      
      , <code>
        toHaveResolvedWith
      </code>
      
      , <code>
        rejects/resolves
      </code>
      
      , <code>
        toThrow
      </code>
      
      , <code>
        expect.any
      </code>
      
      , <code>
        expect.closeTo
      </code>
      
      , <code>
        toMatchSnapshot
      </code>
    </td>
  </tr>
</tbody>
</table>

### K.2 Vue Testing Library (re-exports DOM Testing Library)

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Ringkas
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        render(Comp, { props, slots, global, container, baseElement })
      </code>
    </td>
    
    <td>
      merender; hasil = queries + helpers
    </td>
  </tr>
  
  <tr>
    <td>
      hasil <code>
        render
      </code>
    </td>
    
    <td>
      <code>
        container
      </code>
      
      , <code>
        baseElement
      </code>
      
      , <code>
        debug()
      </code>
      
      , <code>
        unmount()
      </code>
      
      , <code>
        html()
      </code>
      
      , <code>
        emitted()
      </code>
      
      , <code>
        await rerender(props)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        screen.getBy/queryBy/findByRole(name, opts?)
      </code>
    </td>
    
    <td>
      role + accessible name; prioritas utama
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        screen.*ByLabelText
      </code>
      
       / <code>
        *ByPlaceholderText
      </code>
      
       / <code>
        *ByText
      </code>
      
       / <code>
        *ByDisplayValue
      </code>
    </td>
    
    <td>
      label / placeholder / teks / nilai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        screen.*ByAltText
      </code>
      
       / <code>
        *ByTitle
      </code>
      
       / <code>
        *ByTestId
      </code>
    </td>
    
    <td>
      alt / title / <code>
        data-testid
      </code>
      
       (escape hatch)
    </td>
  </tr>
  
  <tr>
    <td>
      varian
    </td>
    
    <td>
      <code>
        getBy*
      </code>
      
       error bila tidak ada; <code>
        queryBy*
      </code>
      
       → <code>
        null
      </code>
      
      ; <code>
        findBy*
      </code>
      
       = async (default 1000 ms)
    </td>
  </tr>
  
  <tr>
    <td>
      plural
    </td>
    
    <td>
      <code>
        getAllBy*
      </code>
      
      , <code>
        queryAllBy*
      </code>
      
      , <code>
        await findAllBy*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        within(el).getBy*
      </code>
    </td>
    
    <td>
      scope query ke subtree
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        fireEvent.click/update/touch/submit(elem, val?)
      </code>
    </td>
    
    <td>
      selalu <code>
        await
      </code>
      
      ; <code>
        update
      </code>
      
       menangani <code>
        v-model
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        await result.rerender(props)
      </code>
    </td>
    
    <td>
      set props + tunggu re-render
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        cleanup()
      </code>
    </td>
    
    <td>
      otomatis bila ada global <code>
        afterEach
      </code>
      
       (<code>
        globals: true
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        userEvent.setup()
      </code>
      
       → <code>
        user.click/keyboard/hover/upload/pointer
      </code>
    </td>
    
    <td>
      replika interaksi penuh (v14)
    </td>
  </tr>
  
  <tr>
    <td>
      debug
    </td>
    
    <td>
      <code>
        debug()
      </code>
      
       / <code>
        prettyDOM(el)
      </code>
    </td>
  </tr>
</tbody>
</table>

### K.3 Playwright: locator & web-first assertions

<table>
<thead>
  <tr>
    <th>
      API
    </th>
    
    <th>
      Ringkas
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        page.getByRole(role, { name })
      </code>
    </td>
    
    <td>
      <strong>
        prioritas #1
      </strong>
      
      ; auto-wait + retry
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.getByLabel(text)
      </code>
      
       / <code>
        getByPlaceholder(text)
      </code>
    </td>
    
    <td>
      kontrol form
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.getByText(text | regex, { exact? })
      </code>
    </td>
    
    <td>
      non-interaktif; normalisasi whitespace
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.getByAltText
      </code>
      
       / <code>
        getByTitle
      </code>
      
       / <code>
        getByTestId
      </code>
    </td>
    
    <td>
      alt / title / <code>
        data-testid
      </code>
      
       (konfigurabel <code>
        testIdAttribute
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.locator(css | xpath)
      </code>
    </td>
    
    <td>
      selector mentah — terakhir, hindari rantai panjang
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        locator.filter({ hasText, hasNotText, has, hasNot, visible })
      </code>
    </td>
    
    <td>
      saring; <code>
        locator.and/or/within/first/last/nth
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        frameLocator(sel).getBy*
      </code>
    </td>
    
    <td>
      menembus iframe
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        await expect(loc).toBeVisible/Hidden
      </code>
    </td>
    
    <td>
      visibilitas (auto-retry)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toHaveText/Value/InnerHTML/ContainText/Attribute/Class/Count
      </code>
    </td>
    
    <td>
      konten & atribut
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toBeEnabled/Disabled/Checked
      </code>
      
      , <code>
        toBeInViewport
      </code>
      
      , <code>
        toHaveScreenshot
      </code>
    </td>
    
    <td>
      state & visual
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        await expect(page).toHaveURL/Title(...)
      </code>
    </td>
    
    <td>
      navigasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.route/pattern, handler
      </code>
      
       + <code>
        route.fulfill/continue/abort
      </code>
    </td>
    
    <td>
      mock, ubah, atau blokir request
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        page.waitForResponse(patt)
      </code>
      
       / <code>
        page.on('response')
      </code>
    </td>
    
    <td>
      tunggu / pantau trafik
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        goto(url, { waitUntil: 'hydration' })
      </code>
    </td>
    
    <td>
      fixture Nuxt: tunggu hydration
    </td>
  </tr>
  
  <tr>
    <td>
      Config kunci
    </td>
    
    <td>
      <code>
        use: { baseURL, trace, video, screenshot }
      </code>
      
      , <code>
        retries
      </code>
      
      , <code>
        workers
      </code>
      
      , <code>
        projects
      </code>
      
      , <code>
        webServer
      </code>
    </td>
  </tr>
</tbody>
</table>

## L. Best Practices

1. **Tulis test di lapis termurah yang bisa menangkap bug-nya** — util murni dulu, komponen, baru E2E (A.4).
2. **Uji perilaku, bukan implementasi** — assert DOM, teks, role, emit; jangan `wrapper.vm` (I.8, A.3).
3. **Query seperti pengguna**: role/label/teks lebih dulu, `data-testid` sebagai escape hatch (C.3).
4. **Selalu await API async**: `fireEvent.*`, `rerender`, `findBy*`, `advanceTimersByTimeAsync` (C.4, C.5).
5. **Mock hanya batas modular** — jaringan, storage, jam, API pihak ketiga; jangan internals Vue/Nuxt/Aplikasi (E.1, I.6).
6. **vi.hoisted untuk semua handle mock** yang dipakai `vi.mock`/`vi.stubGlobal` (I.4).
7. **Reset state antar test**: `beforeEach` yang membersihkan localStorage, Pinia (`setActivePinia`), mock (`mockReset`), stub global (I.7, I.9a).
8. **Selalu vi.useRealTimers() di afterEach**; jangan campur fake timers dengan polling `waitFor` (I.5).
9. **Determinisme di E2E**: mock API eksternal dengan `page.route`, tunggu hydration, jangan `sleep` (F.3, I.3).
10. **Trace/video retain-on-failure** — biaya nol saat hijau, bukti lengkap saat merah (F.4).
11. **Nama test = kalimat kontrak** yang menjelaskan situasi + hasil (G.2); test gagal harus menunjuk perilaku yang dilanggar.
12. **Coverage sebagai gerbang, bukan tujuan** — threshold ≥80% untuk composable/store; kecualikan file trivia secara sadar dan dokumentasikan (G.1, B.8).
13. **Satu file spec per unit yang jelas** (`tests/unit/<nama>.spec.ts`); pisahkan unit vs Nuxt-env vs E2E (M).
14. **Mock yang bisa dilepas harus dilepas** — `mockRestore`/`unstubAllGlobals`; jangan menumpuk antar test (I.7).
15. **Test yang baru lulus setelah fix = tambahkan test regresi** — kegagalan produksi yang pernah terjadi layak diabadikan sebagai spec (polanya di [vue-debugging](/concepts/learning/vue-debugging)).
16. **Jangan menghukum test flaky dengan retry tanpa investigasi** — flake hampir selalu locator/hydration/jaringan (I.3, F.5).
17. **Test sebagai dokumentasi** — suite yang tertata adalah spesifikasi hidup aplikasi; jaga tetap terbaca (G.2).
18. **Mulai dari awal** — docs Vue: makin lama ditunda test, makin mahal (G.3).

## M. Catatan Nuxt/SSR

Ringkasan keputusan Nuxt yang berpengaruh langsung pada cara menulis test (poin rinci: E.2, E.3, F.5):

<table>
<thead>
  <tr>
    <th>
      Isu
    </th>
    
    <th>
      Fakta di runtime Nuxt
    </th>
    
    <th>
      Implikasi test
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Auto-import
    </td>
    
    <td>
      <code>
        ref
      </code>
      
      , <code>
        useRoute
      </code>
      
      , <code>
        navigateTo
      </code>
      
      , komponen, dsb. di-inject oleh build Nuxt
    </td>
    
    <td>
      Vitest polos tidak memilikinya → import eksplisit di kode yang diuji, atau stub global, atau environment <code>
        nuxt
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        import.meta.client
      </code>
      
       / <code>
        .server
      </code>
    </td>
    
    <td>
      disetel build per mode
    </td>
    
    <td>
      <code>
        define: { 'import.meta.client': 'true' }
      </code>
      
       di <code>
        vitest.config.ts
      </code>
      
      ; tanpanya cabang client tidak pernah jalan (I.9e)
    </td>
  </tr>
  
  <tr>
    <td>
      Route middleware
    </td>
    
    <td>
      dibungkus <code>
        defineNuxtRouteMiddleware
      </code>
      
      ; <code>
        navigateTo
      </code>
      
       mengembalikan nilai pembatal
    </td>
    
    <td>
      stub di <code>
        vi.hoisted
      </code>
      
       sebelum import modul middleware (B.6, D.3)
    </td>
  </tr>
  
  <tr>
    <td>
      Router composable
    </td>
    
    <td>
      <code>
        useRoute
      </code>
      
      /<code>
        useRouter
      </code>
      
       dari <code>
        vue-router
      </code>
      
       + konteks Nuxt
    </td>
    
    <td>
      <code>
        vi.stubGlobal
      </code>
      
       untuk unit; untuk E2E gunakan router asli
    </td>
  </tr>
  
  <tr>
    <td>
      Plugin runtime
    </td>
    
    <td>
      berjalan sekali di server & client
    </td>
    
    <td>
      jarang diuji unit; uji lewat E2E atau <code>
        @nuxt/test-utils
      </code>
      
       environment <code>
        nuxt
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Hydration
    </td>
    
    <td>
      interaksi sebelum hydrate = handler belum terpasang
    </td>
    
    <td>
      E2E: tunggu locator / <code>
        waitUntil: 'hydration'
      </code>
      
      ; komponen: <code>
        findBy*
      </code>
      
       untuk hasil <code>
        onMounted
      </code>
      
       (I.1, I.9i)
    </td>
  </tr>
  
  <tr>
    <td>
      SSR & storage
    </td>
    
    <td>
      <code>
        localStorage
      </code>
      
       tidak ada di server
    </td>
    
    <td>
      jangan panggil akses storage saat setup sinkron; test unit jsdom menyediakan storage tiruan
    </td>
  </tr>
  
  <tr>
    <td>
      Prerender/routeRules
    </td>
    
    <td>
      halaman statis di-build
    </td>
    
    <td>
      E2E terhadap build <code>
        preview
      </code>
      
      , bukan dev, bila ingin menangkap masalah prerender
    </td>
  </tr>
  
  <tr>
    <td>
      Jalur resmi lengkap
    </td>
    
    <td>
      <code>
        @nuxt/test-utils
      </code>
      
      : <code>
        defineVitestProject({ environment: 'nuxt' })
      </code>
      
      , <code>
        mountSuspended
      </code>
      
      , <code>
        renderSuspended
      </code>
      
      , <code>
        mockNuxtImport
      </code>
      
      , <code>
        mockComponent
      </code>
      
      , <code>
        registerEndpoint
      </code>
      
      , e2e <code>
        setup()
      </code>
      
       + <code>
        $fetch
      </code>
      
      /<code>
        createPage
      </code>
      
      , integrasi <code>
        @nuxt/test-utils/playwright
      </code>
    </td>
    
    <td>
      env <code>
        nuxt
      </code>
      
       menjalankan app global (hati-hati mutasi state); <code>
        runtime
      </code>
      
       dan <code>
        e2e
      </code>
      
       tidak boleh satu file
    </td>
  </tr>
  
  <tr>
    <td>
      Pilihan AskVue saat ini
    </td>
    
    <td>
      Vitest + <code>
        plugins: [vue()]
      </code>
      
       + alias <code>
        ~
      </code>
      
      /<code>
        @
      </code>
      
       → <code>
        app/
      </code>
      
      , tanpa <code>
        @nuxt/test-utils
      </code>
    </td>
    
    <td>
      unit super cepat; biaya = stub manual auto-import (E.2). Bila test mulai butuh plugin/injection Nuxt, naik ke environment <code>
        nuxt
      </code>
      
       — lihat F.5 & N
    </td>
  </tr>
</tbody>
</table>

Untuk state global yang hidup di Nuxt (Pinia, `useState`), lihat [pinia-state-management](/concepts/learning/pinia-state-management); untuk pola data fetching SSR (`useAsyncData`/`useFetch`/payload) yang mengubah cara mock di unit test, lihat [data-fetching-patterns](/concepts/learning/data-fetching-patterns); plugin & pratinjau SSR: [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins).

## N. Sumber

URL berikut **sudah di-fetch** saat menulis halaman ini (tercantum juga di frontmatter `sources:`):

- [https://vuejs.org/guide/scaling-up/testing.html](https://vuejs.org/guide/scaling-up/testing.html) — Why/When to test; tiga tipe test (unit/component/E2E); whitebox vs blackbox; DO/DON'T "test what a component does, not how it does it"; rekomendasi Vitest & Playwright; peringatan VTL vs Suspense; resep instalasi Vitest + `globals` + `environment`; resep **Testing Composables** (`withSetup`).
- [https://vitest.dev/guide/](https://vitest.dev/guide/) — instalasi, `*.spec.*`/`*.test.*`, `vitest run`, config di `vite.config.*`/`vitest.config.*`, IDE integration, contoh project.
- [https://vitest.dev/api/vi](https://vitest.dev/api/vi) — `vi.mock` (hoisting, factory sekali, default export, `{ spy: true }`, `import('./path')`), `vi.doMock`, `vi.mocked`, `vi.importActual`, `vi.unmock`/`doUnmock`, `vi.resetModules`, `vi.fn`, `vi.mockObject`, `vi.spyOn`, `vi.clearAllMocks`/`resetAllMocks`/`restoreAllMocks`, `vi.stubEnv`/`unstubAllEnvs`, `vi.stubGlobal`/`unstubAllGlobals`, `vi.when`, seluruh fake timers (`useFakeTimers`, `advanceTimersByTime[Async]`, `runAllTimers[Async]`, `setSystemTime`, `setTimerTickMode`), `vi.waitFor` (auto-advance fake timers) / `vi.waitUntil`, `vi.hoisted` (batas "Cannot access '**vi_import_0**'"), `vi.setConfig`.
- [https://vitest.dev/guide/coverage](https://vitest.dev/guide/coverage) — provider `v8` (default; AST remapping sejak v3.2) vs `istanbul`, `@vitest/coverage-v8`, `coverage.enabled`, `include`/`exclude`, reporter (`text`, `html`, `lcov`, `skipFull`), ignore hint `-- @preserve`, integrasi Vitest UI.
- [https://testing-library.com/vue/](https://testing-library.com/vue/) — posisi VTL di atas DOM Testing Library + `@vue/test-utils`; tiga hal yang dilakukannya; Guiding Principle; quickstart Vue 3; `data-testid` sebagai escape hatch.
- [https://testing-library.com/docs/vue-testing-library/api](https://testing-library.com/docs/vue-testing-library/api) — `render(Component, options)` (props/slots/container/baseElement/store/routes), hasil render (queries, `container`, `baseElement`, `debug`, `unmount`, `html`, `emitted`, `rerender`), peringatan jangan pakai `container` untuk query, `fireEvent` async + `touch`/`update`, `cleanup` otomatis via global `afterEach`.
- [https://testing-library.com/docs/user-event/intro](https://testing-library.com/docs/user-event/intro) — perbedaan `fireEvent` (DOM event tunggal) vs `user-event` (interaksi penuh + cek visibility/interactability); anjuran `userEvent.setup()` di dalam test, sebelum render; hindari nesting di hook.
- [https://playwright.dev/docs/intro](https://playwright.dev/docs/intro) — instalasi `npm init playwright`, struktur `playwright.config.ts` + `tests/`, menjalankan (`--headed`, `--project`, `--ui`), HTML report, system requirements.
- [https://playwright.dev/docs/locators](https://playwright.dev/docs/locators) — quick guide locator (`getByRole`/`Text`/`Label`/`Placeholder`/`AltText`/`Title`/`TestId`), auto-wait & re-resolve per aksi, filtering (`filter`, `has`/`hasNot`), chaining (`and`/`or`/`within`), strictness, peringatan CSS/XPath panjang = bad practice, Shadow DOM.
- [https://playwright.dev/docs/network](https://playwright.dev/docs/network) — `context.route`/`page.route`, `route.fulfill`/`continue`/`abort`, modify response via `route.fetch()`, `waitForResponse`, glob pattern `**`/`*`, header yang dimiliki network stack, catatan Service Worker.
- [https://nuxt.com/docs/4.x/getting-started/testing](https://nuxt.com/docs/4.x/getting-started/testing) — `@nuxt/test-utils`: environment `nuxt` (Vitest) vs Node; `defineVitestProject` + `test.projects`; `mountSuspended`/`renderSuspended`/`mockNuxtImport`/`mockComponent`/`registerEndpoint`; konflik `runtime` vs `e2e` per file; e2e `setup()` (`build`, `server`, `host`, `browser`, `runner`, timeout), `$fetch`/`url`/`createPage`, integrasi `@nuxt/test-utils/playwright` (`test`/`expect`, fixture `goto` dengan `waitUntil: 'hydration'`).

Catatan URL: `https://nuxt.com/docs/getting-started/testing` (tanpa segmen versi) mengembalikan **404** — jalur baku untuk Nuxt 4 adalah `https://nuxt.com/docs/4.x/getting-started/testing` (sudah di-fetch, tercantum di atas).

Referensi tidak di-fetch tapi dirujuk sebagai konsep: kutipan Kent C. Dodds dikutip ulang oleh docs Vue dari akun X-nya; angka versi (Vitest 5, VTL 8, jsdom 30, Nuxt 4.6) dibaca dari `package.json` AskVue per 2026-10-15.

## O. Related

- [vue-debugging](/concepts/learning/vue-debugging) — #72–73: menyelidiki test yang gagal; trace Playwright & debug Vitest adalah perpanjangan alat debugging.
- [error-handling](/concepts/learning/error-handling) — #73: pemetaan error global → toast; kontrak error yang di-assert di spec store/form; `onErrorCaptured` untuk error tak tertangkap di test.
- [vue-performance](/concepts/learning/vue-performance) — #70–71: coverage & Lighthouse CI berjalan seiring di Verifikasi Tahap 4; test komponen berat memicu refleksi soal render cost.
- [composition-api](/concepts/learning/composition-api) — #41: composable adalah unit test khusus; `withSetup` diperlukan bila memakai lifecycle/provide-inject.
- [pinia-state-management](/concepts/learning/pinia-state-management) — #54–55: objek test `stores.spec.ts`; persist, `$subscribe`, hydrate — semua terverifikasi di D.2.
- [data-fetching-patterns](/concepts/learning/data-fetching-patterns) — #43–45: pola streaming SSE & state machine yang di-mock di `useChatStream.spec.ts` (D.4).
- [axios-interceptors](/concepts/learning/axios-interceptors) — #46: alur refresh-token single-flight yang diuji lewat adapter mock (`api-client.spec.ts`, D.5).
- [nuxt-ssr-plugins](/concepts/learning/nuxt-ssr-plugins) — #58–62: plugin runtime & SSR; alasan unit test memakai jsdom + `define: import.meta.client`, bukan server Nuxt.
- [vueuse](/concepts/learning/vueuse) — #78: komposable util yang datang berikutnya di Tahap 4 — banyak di antaranya (debounce, watch debounced) langsung teruji pola fake timers B.7.
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — peta posisi #74–76 dari 82 topik, seksi 13b. Testing (Tahap 4), termasuk keputusan menggeser E2E ke tahap ini.
- [forms-validation](/concepts/learning/forms-validation) — #49–51: validasi Zod/vee-validate yang memunculkan test `login-form.spec.ts`; debounce search sebagai kasus fake timers.
- [nuxt-routing-middleware](/concepts/learning/nuxt-routing-middleware) — #56–57: middleware auth & bring-back redirect; objek unit test D.3 dan skenario E2E #5 (H.3).
