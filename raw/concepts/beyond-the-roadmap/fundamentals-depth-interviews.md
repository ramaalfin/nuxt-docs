# Fundamentals Depth untuk Interview Senior

> 

## Fundamentals Depth untuk Interview Senior

**Kenapa halaman ini ada?** Semua orang sekarang mengklaim senior dan punya
pengalaman bertahun-tahun. Karena itu, kata video [experienced-but-not-senior-enough](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/experienced-but-not-senior-enough.md),
*"what companies are looking for is depth"* — dan interview berhenti di permukaan
lalu **menggali**. Halaman ini memetakan cara kerja penggalian itu, pola karir
yang membuatmu rapuh di sana, dan metode memperbaikinya.

### 1. Kenapa interview sekarang menggali kedalaman

<table>
<thead>
  <tr>
    <th>
      Dulu
    </th>
    
    <th>
      Sekarang
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Cukup hafal API library + punya pengalaman tahunan
    </td>
    
    <td>
      Semua orang hafal API + pengalaman tahunan → tidak membedakan
    </td>
  </tr>
  
  <tr>
    <td>
      Interview berhenti di "apa itu LCP?"
    </td>
    
    <td>
      "Definisikan CLS, <strong>
        kenapa terjadi
      </strong>
      
      , dan <strong>
        apa yang kamu lakukan untuk mencegahnya
      </strong>
      
      ?"
    </td>
  </tr>
  
  <tr>
    <td>
      Sinyal: bisa deliver tiket
    </td>
    
    <td>
      Sinyal: <strong>
        tahu kenapa
      </strong>
      
       di balik keputusan
    </td>
  </tr>
</tbody>
</table>

Contoh paling gamblang dari video — web performance di interview front-end:
banyak yang hafal Core Web Vitals (LCP, INP, CLS) dan menyebutnya, tapi
interviewer tidak berhenti di situ. Tiga tingkat pertanyaan:

1. **Sebut** — "metrics apa saja?" (hafalan, banyak yang lulus)
2. **Jelaskan** — "apa itu CLS, kenapa terjadi?" (mental model)
3. **Terapkan** — "apa yang kamu lakukan untuk mencegahnya?" (pengalaman nyata)

Kalau kamu hanya "cukup untuk lewat", kamu **blank atau memberi jawaban
setengah-setengah** di tingkat 2–3.

### 2. Pola "just enough" — bagaimana gap menumpuk diam-diam

Deskripsi pola karir dari video:

```text
Pekerjaan 1: belajar just enough untuk dapat pekerjaan itu
Pekerjaan 2: belajar just enough untuk pekerjaan kedua
   ... 10 tahun berlalu ...
Karir dibangun di atas "cukup untuk lewat"
Gap fundamental menumpuk — tidak pernah diperbaiki
```

Amplifier-nya: **ticket farming**. Dengan AI, kamu bisa ship makin banyak
tiket dengan makin sedikit usaha — *feels really good* — tapi *"at the end of
the day, your knowledge doesn't really grow"*. Kecepatan delivery dan
kedalaman pengetahuan **tidak otomatis berbanding lurus**; di bawah tekanan
kecepatan, justru sering berbanding terbalik.

Gejala yang bisa kamu kenali sekarang:

- Tahu **cara** melakukan banyak hal di framework-mu, tapi blank saat ditanya
tentang **JavaScript atau event loop** di bawahnya.
- Bisa memakai library high-level harian, tapi **tidak bisa turun satu lapis**.
- Menjawab interview dengan contoh "di kantor saya dulu…" untuk **semua**
pertanyaan (ini juga gejala [company-knowledge-trap](/concepts/beyond-the-roadmap/company-knowledge-trap)).

### 3. Kenapa fundamentals, bukan lagi library baru

Alasan strukturalnya:

1. **Library berubah tiap 2–5 tahun; mental model bertahan puluhan tahun.**
Event loop, rendering pipeline, HTTP semantics, transaksi database — tidak
pernah deprecated.
2. **Kedalaman adalah satu-satunya sinyal yang tersisa** setelah tahunan dan
daftar skill jadi komoditas (argumen paralel di
[domain-knowledge-over-tech-stack](/concepts/beyond-the-roadmap/domain-knowledge-over-tech-stack)).
3. **AI menaikkan baseline pengetahuan permukaan** — semua orang bisa dapat
jawaban hafalan instan. Yang tidak tergantikan: memverifikasi jawaban itu,
yang kembali ke judgment ([engineering-judgment-ai-era](/concepts/beyond-the-roadmap/engineering-judgment-ai-era)).

### 4. Metode: petakan gap, jangan belajar "semuanya"

Saran video — jangan menyerap "belajar fundamentals!" secara acak karena
informasinya terlalu banyak dan tidak personal. Sebaliknya:

```text
1. Petakan pengetahuanmu       → temukan gap spesifik (setiap orang berbeda)
2. Pilih yang strategis        → yang paling muncul di interview/domain-mu
3. Di tiap gap, cari konsepnya → "what are the concepts behind those questions?"
4. Perbaiki per konsep         → bukan per pertanyaan (hafalan = rapuh)
```

Video mempromosikan free tech assessment 10 menit sebagai alat pemetaan —
itu bagian dari funnel program berbayar (lihat catatan kritis di
[experienced-but-not-senior-enough](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/experienced-but-not-senior-enough.md)). **Pemetaan serupa bisa dilakukan
gratis** dengan cara:

- **Mock interview mandiri**: rekam diri menjawab pertanyaan tingkat 2–3 di
tiap topik; tempatkan mana yang blank.
- **Review PR lawan AI**: baca output AI di area inti-mu — kalau kamu tidak
bisa menemukan cacatnya, itu gap.
- **Jurnal "kenapa"**: tiap kali menjawab "karena memang begitu" — catat;
itu titik permukaan.

### 5. Katalog kedalaman untuk jalur Vue/Nuxt (bahan dari wiki ini)

Materi kedalaman sudah tersedia di halaman concepts wiki ini — inilah
"concept behind the questions" untuk profil di wiki ini:

<table>
<thead>
  <tr>
    <th>
      Lapis
    </th>
    
    <th>
      Pertanyaan tingkat 2–3 yang sering muncul
    </th>
    
    <th>
      Halaman wiki
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        JS core
      </strong>
    </td>
    
    <td>
      Event loop, closure, coercion, promise sequencing
    </td>
    
    <td>
      (drilling eksternal — <a href="/concepts/beyond-the-roadmap/engineering-judgment-ai-era">
        engineering-judgment-ai-era
      </a>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Reaktivitas
      </strong>
    </td>
    
    <td>
      Kenapa <code>
        ref
      </code>
      
       vs <code>
        reactive
      </code>
      
      ? Kapan reaktivitas hilang (shallow, destructure)?
    </td>
    
    <td>
      <a href="/concepts/learning/reactivity-fundamentals">
        reactivity-fundamentals
      </a>
      
      , <a href="/concepts/learning/options-api-vs-composition">
        options-api-vs-composition
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Template & render
      </strong>
    </td>
    
    <td>
      Kenapa <code>
        v-if
      </code>
      
       vs <code>
        v-show
      </code>
      
      ? Apa yang dilakukan compiler (hoisting, patch flags)?
    </td>
    
    <td>
      <a href="/concepts/learning/template-syntax">
        template-syntax
      </a>
      
      , <a href="/concepts/learning/template-compilation">
        template-compilation
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Komponen
      </strong>
    </td>
    
    <td>
      Kenapa one-way data flow? Apa yang terjadi ke <code>
        fallthrough attrs
      </code>
      
       di multi-root?
    </td>
    
    <td>
      <a href="/concepts/learning/props">
        props
      </a>
      
      , <a href="/concepts/learning/fallthrough-attributes">
        fallthrough-attributes
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Lifecycle & state
      </strong>
    </td>
    
    <td>
      Kapan <code>
        watch
      </code>
      
       vs <code>
        computed
      </code>
      
      ? Bagaimana state hidup di SSR?
    </td>
    
    <td>
      <a href="/concepts/learning/lifecycle-hooks">
        lifecycle-hooks
      </a>
      
      , <a href="/concepts/learning/pinia-state-management">
        pinia-state-management
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Performa
      </strong>
    </td>
    
    <td>
      Apa itu Core Web Vitals di aplikasi Vue (LCP/CLS/INP) dan cara mencegahnya?
    </td>
    
    <td>
      <a href="/concepts/learning/vue-performance">
        vue-performance
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Testing
      </strong>
    </td>
    
    <td>
      Piramida test, apa yang diuji component test vs E2E?
    </td>
    
    <td>
      <a href="/concepts/learning/vue-testing">
        vue-testing
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        System design
      </strong>
    </td>
    
    <td>
      Kenapa cache invalidation sulit? Trade-off partisi data?
    </td>
    
    <td>
      <a href="/concepts/beyond-the-roadmap/system-design-fundamentals">
        system-design-fundamentals
      </a>
      
      , <a href="/concepts/beyond-the-roadmap/caching-and-partitioning">
        caching-and-partitioning
      </a>
    </td>
  </tr>
</tbody>
</table>

Untuk sinyal interview front-end secara umum: [vue-em-interview-kisi-kisi](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/vue-em-interview-kisi-kisi.md)
(23 pertanyaan + red flag) dan [system-design-interview-prep](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/system-design-interview-prep.md).

### 6. Contoh format "jawaban dalam"

Pola tiga lapis yang disarankan untuk setiap topik:

```text
Sebut    : "CLS = Cumulative Layout Shift, salah satu Core Web Vitals."
Jelaskan : "Pergerakan layout tak terencana saat aset async (font/gambar/iklan)
            selesai dimuat — diukur skor 0–1; elemen bergeser karena
            dimensinya tidak diketahui sebelumnya."
Terapkan : "Di proyek saya: slot dimensi dijadikan statis (aspect-ratio),
            font dipakai font-display: swap + preload, dan saya tambah
            assertion CLS di Lighthouse CI."
```

Lapis ketiga **wajib punya cerita nyata** — kalau tidak ada di produksi,
pakai proyek (AskVue, dst.).

### 7. Pitfall

<table>
<thead>
  <tr>
    <th>
      Pitfall
    </th>
    
    <th>
      Gejala
    </th>
    
    <th>
      Perbaikan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Belajar "semuanya"
      </strong>
    </td>
    
    <td>
      40 tab tutorial, tidak selesai satu
    </td>
    
    <td>
      Petakan gap dulu; 3 konsep teratas saja
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Hafal istilah
      </strong>
    </td>
    
    <td>
      Bisa menyebut LCP/INP/CLS, tidak bisa definisi
    </td>
    
    <td>
      Pakai pola sebut → jelaskan → terapkan
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Drilling terpisah dari kerjaan
      </strong>
    </td>
    
    <td>
      Soal diselesaikan, tidak pernah dipakai ulang di PR
    </td>
    
    <td>
      Refleksikan tiap konsep ke keputusan PR minggu ini
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Tanya AI, jawabannya kamu
      </strong>
    </td>
    
    <td>
      Kamu yang mengetik, AI yang berpikir
    </td>
    
    <td>
      Jawab dulu sebelum membuka AI; bandingkan
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Menunggu assessment berbayar
      </strong>
    </td>
    
    <td>
      Tidak mulai karena "perlu tool"
    </td>
    
    <td>
      Mock interview mandiri sudah cukup untuk peta awal
    </td>
  </tr>
</tbody>
</table>

### 8. Checklist

- [ ] Daftar 10 pertanyaan tingkat 2–3 di topik inti; jawab lisan tanpa catatan
- [ ] Tandai mana yang blank → itu gap #1
- [ ] Untuk tiap gap: tulis 1 paragraf "kenapa" + 1 cerita penerapan
- [ ] Ulangi 30 hari kemudian; bandingkan, jangan tambah topik dulu
- [ ] Pastikan minimal 3 topik punya cerita produksi/proyek nyata

### Sumber

- theSeniorDev — [experienced, but not Senior enough? (here's how to fix it)](https://www.youtube.com/watch?v=kKix21IAUmM)
(2026-11), alasan 2 (4:48–7:04). Ringkasan: [experienced-but-not-senior-enough](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/experienced-but-not-senior-enough.md).
- Contoh kedalaman Core Web Vitals berasal dari video yang sama; definisi
teknis metrik mengikuti dokumentasi web-vitals Google (pengetahuan umum, bukan
kutipan video).
- Klaim "semua perusahaan menggali kedalaman" adalah pengamatan mentorship
tanpa data pasar independen.
