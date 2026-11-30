# Technical Initiative (Tanpa Menunggu Izin)

> 

## Technical Initiative (Tanpa Menunggu Izin)

**Kenapa halaman ini ada?** Alasan nomor lima dari
[experienced-but-not-senior-enough](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/experienced-but-not-senior-enough.md) adalah yang paling *mindset*: engineer
takut mengambil lead. Inti videonya — kalimat yang paling penting dari seluruh
video:

> **"Technical knowledge alone will not make you a senior."**
> Bisa jadi kamu bertahan di level mid selamanya hanya dengan pengetahuan
> teknis. Senior punya **initiative** — technical, product, dan organizational.

### 1. Akar masalah: "no" yang diinternalisasi

Cerita asalnya dimulai sejak junior:

```text
Junior: flood proposal — "ayo kita lakukan ini!", "kenapa nggak pakai X?"
Organisasi: "tidak", "tidak", "tidak" (wajar — junior belum tahu banyak)
Engineer muda: menginternalisasi semua "no" itu
→ Menuju senior: proaktifitas mati sendiri, tanpa yang menyuruh
→ Hasil akhir: ticket farming & coasting
```

**Ticket farming** = mengeksekusi backlog apa adanya, tidak lebih; **coasting**
= mengapung tanpa arah. Dua-duanya *terasa aman* dan *terasa produktif* (tiket
selesai!), tapi jangka panjang: saat ada layoff atau kembali ke market, kamu
*"pretty much forgot how to do your job"* — karena yang kamu latih hanya
menjalankan perintah, bukan mengarahkan pekerjaan.

Pola ini memperkuat dua jebakan lain: makin dalam ke
[company-knowledge-trap](/concepts/beyond-the-roadmap/company-knowledge-trap) (kantor yang sama selamanya) dan makin jauh dari
[end-to-end-ownership](/concepts/beyond-the-roadmap/end-to-end-ownership) (tidak pernah menyentuh di luar tiket).

### 2. Tiga bentuk initiative

Dari video, senior membentuk kebiasaan initiative di tiga ranah:

<table>
<thead>
  <tr>
    <th>
      Bentuk
    </th>
    
    <th>
      Pertanyaan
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
        Technical
      </strong>
    </td>
    
    <td>
      "Apa yang bisa diperbaiki secara teknis?"
    </td>
    
    <td>
      Setup unit testing, perbaiki pipeline, tambah observability
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Product
      </strong>
    </td>
    
    <td>
      "Apa yang seharusnya kita bangun untuk user?"
    </td>
    
    <td>
      Usulkan perbaikan alur dari temuan data/bug berulang
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Organizational
      </strong>
    </td>
    
    <td>
      "Bagaimana cara kerja kita bisa lebih baik?"
    </td>
    
    <td>
      Perbaikan proses review, dokumentasi, onboarding
    </td>
  </tr>
</tbody>
</table>

Ketiganya dilatih sebagai **kebiasaan**, bukan sifat bawaan — *"you have to
get into the habit of building that kind of initiative."*

### 3. Pola paling murah: "Jumat sore, perbaiki yang rusak"

Resep spesifik dari video — kenapa resep ini bekerja:

1. **Tidak butuh izin.** *"Most of the times, you don't need to ask for
permission."* Tidak perlu proposal ke manager, tidak perlu budget — Jumat
sore, saat ada waktu.
2. **Skalanya kecil tapi nyata.** "Pilih sesuatu yang rusak dan perbaiki."
Bukan proyek besar yang butuh persetujuan.
3. **Kompounding mingguan.** Konsisten tiap minggu → efek 12 minggu:
*"you won't even believe where you are in 12 weeks."*

#### Contoh penerapan: testing (dari video)

Keluhan klasik yang didengar mentor: *"saya tidak bisa testing — di kantor
tidak ada yang menulis unit test."* Jawabannya:

```text
Minggu 1  → mulai unit testing fitur yang sedang kamu kerjakan (besok bisa)
Minggu 2  → setup infrastruktur E2E untuk fitur kritis
Minggu 3+ → pakai AI untuk mempercepat, SELAMA kamu mengerti
            setiap bagian yang bergerak
            → setelah mental model testing ada, tidak ada yang
              menghalangi kamu memperbaiki production system
```

Prinsip yang sama berlaku untuk hal lain — CI gate, lighthouse budget,
dokumentasi ADR, error tracking: **mulai dari yang paling menonjol di
lingkunganmu sendiri**.

### 4. Inisiatif ≠ kesombongan: batasan yang benar

Video menekankan "tidak perlu izin", tapi ada etika yang perlu dibaca benar:

<table>
<thead>
  <tr>
    <th>
      Ambil sendiri
    </th>
    
    <th>
      Tetap perlu koordinasi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Perbaiki yang rusak di scope-mu
    </td>
    
    <td>
      Mengubah perilaku produksi yang memengaruhi user lain
    </td>
  </tr>
  
  <tr>
    <td>
      Tambah test untuk fitur yang kamu pegang
    </td>
    
    <td>
      Mengganti library/arsitektur inti
    </td>
  </tr>
  
  <tr>
    <td>
      Setup tooling di proyek pribadi/branch
    </td>
    
    <td>
      Deploy langsung ke production tanpa pipeline
    </td>
  </tr>
  
  <tr>
    <td>
      Usulkan perbaikan proses
    </td>
    
    <td>
      Mengambil alih tanggung jawab tim lain tanpa bicara
    </td>
  </tr>
</tbody>
</table>

Prinsipnya: **otoritas untuk memperbaiki mengikuti kepemilikan** — dan
kepemilikan itu biasanya dimulai dari hal kecil yang kamu selesaikan tuntas.
Initiative yang berulang berhasil → kepercayaan → scope resmi melebar
(persis jalur menuju [end-to-end-ownership](/concepts/beyond-the-roadmap/end-to-end-ownership)).

### 5. Kenapa "career itu milikmu"

Penutup video membingkai ulang seluruh lima alasan:

> *"Your success is yours. Your career is yours. You cannot expect the world to
> give you what you have to go out there and take yourself."*

Artinya: tidak ada satu pihak pun (perusahaan, manager, market, AI) yang
otomatis memberi kamu level senior. Kelima solusi dari
[experienced-but-not-senior-enough](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/experienced-but-not-senior-enough.md) pada akhirnya adalah **lima tindakan yang
kamu ambil sendiri**:

1. Coding tangan tiap hari → [engineering-judgment-ai-era](/concepts/beyond-the-roadmap/engineering-judgment-ai-era)
2. Perbaiki gap fundamental → [fundamentals-depth-interviews](/concepts/beyond-the-roadmap/fundamentals-depth-interviews)
3. Minta scope end-to-end → [end-to-end-ownership](/concepts/beyond-the-roadmap/end-to-end-ownership)
4. Keluar dari trap satu perusahaan → [company-knowledge-trap](/concepts/beyond-the-roadmap/company-knowledge-trap)
5. Latih initiative mingguan → halaman ini

### 6. Rutinitas: 12 minggu initiative

```text
Setiap Jumat sore (30–60 menit):
├── Pilih SATU hal yang rusak/mengganggu di scope-mu
├── Perbaiki sampai tuntas (bukan separuh jalan)
├── Catat: apa yang rusak, kenapa, apa yang kamu ubah
└── Ceritakan singkat di team update / commit message berisi "why"

Tiap 4 minggu:
└── Review: 3–4 perbaikan kecil sudah jadi? Ada pola? → itu kandidat
    proposal produk/organisasi yang lebih besar
```

Ukurannya bukan jumlah usulan, tapi **jumlah yang selesai dan bertahan**.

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
        Usul tanpa eksekusi
      </strong>
    </td>
    
    <td>
      Banyak ide di meeting, nol yang jalan
    </td>
    
    <td>
      Kerjakan dulu yang kecil, usulkan yang besar
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Fix tanpa koordinasi
      </strong>
    </td>
    
    <td>
      Merge perubahan yang mengejutkan tim
    </td>
    
    <td>
      Prinsip tabel §4: otoritas mengikuti kepemilikan
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Menunggu "waktu yang tepat"
      </strong>
    </td>
    
    <td>
      "Nanti kalau sudah senggang" — tidak pernah
    </td>
    
    <td>
      Jumat sore tetap ada; mulai dari 30 menit
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Initiative besar sekali
      </strong>
    </td>
    
    <td>
      Proposal 12 halaman, ditolak, kapok
    </td>
    
    <td>
      Satu perbaikan tuntas > satu proposal raksasa
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Lupa AI boleh bantu
      </strong>
    </td>
    
    <td>
      Semua dikerjakan tangan, lambat, kesal
    </td>
    
    <td>
      Pakai AI untuk percepat <strong>
        selama kamu paham tiap bagiannya
      </strong>
    </td>
  </tr>
</tbody>
</table>

### Sumber

- theSeniorDev — [experienced, but not Senior enough? (here's how to fix it)](https://www.youtube.com/watch?v=kKix21IAUmM)
(2026-11), alasan 5 (11:54–13:59) + penutup. Ringkasan:
[experienced-but-not-senior-enough](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/experienced-but-not-senior-enough.md).
- "12 minggu" dan "mulai testing besok" adalah anekdot mentorship channel ini
— tanpa data independen; sebagai rencana pribadi tetap masuk akal.
