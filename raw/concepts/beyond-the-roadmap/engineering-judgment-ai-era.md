# Engineering Judgment di Era AI (Anti Paper Tiger)

> 

## Engineering Judgment di Era AI (Anti Paper Tiger)

**Kenapa halaman ini ada?** Kalau AI menulis sebagian besar kode yang kamu
ship, apa yang sebenarnya masih *kamu* miliki sebagai engineer? Pertanyaan itu
adalah inti alasan nomor satu dari [experienced-but-not-senior-enough](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/experienced-but-not-senior-enough.md):
*"experienced tapi tidak merasa senior"*. Jawabannya bukan "berhenti pakai AI"
— tapi **menjaga judgment**, yaitu kemampuan memilih, menjamin outcome, dan
melihat di mana hasilnya retak.

### 1. Paper tiger: gejala yang bisa kamu cek hari ini

Istilah dari video: skill-nya **paper tiger** — besar di kertas, lemah saat
diuji. Ciri-cirinya:

<table>
<thead>
  <tr>
    <th>
      Gejala
    </th>
    
    <th>
      Contoh situasi nyata
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Ship fitur full-stack tapi <strong>
        puzzled oleh kode sendiri
      </strong>
    </td>
    
    <td>
      Diajak walkthrough PR sendiri, berhenti di file ketiga: "ini siapa yang nulis?"
    </td>
  </tr>
  
  <tr>
    <td>
      Tidak bisa menjelaskan <strong>
        kenapa memilih opsi tertentu
      </strong>
    </td>
    
    <td>
      "Kenapa pakai debounce 300ms?" → "AI-nya yang suggest"
    </td>
  </tr>
  
  <tr>
    <td>
      Blank saat ditanya pertanyaan di luar zona nyaman
    </td>
    
    <td>
      Live coding interview: tidak bisa menulis for loop tangan
    </td>
  </tr>
  
  <tr>
    <td>
      Merasa "I delivered" padahal 99% dikerjakan sistem
    </td>
    
    <td>
      Deadline lewat, fitur jalan, tapi kamu tidak bisa mengulangnya tanpa AI
    </td>
  </tr>
</tbody>
</table>

Posisi terparah yang disebut video: **"mid proxy to the AI"** — kamu hanya
lapisan penerus antara prompt dan production. Yang diinginkan sebagai senior:
**kamu engineer yang membuat pilihan, menjamin outcome, dan menjaga kualitas;
AI adalah alat yang kamu drive, bukan sebaliknya.**

### 2. Kenapa ini makin mudah terjadi

Tiga tekanan yang membuat jebakan ini nyaris tak terhindarkan (dari video):

1. **Perusahaan mendorong pakai AI sebanyak mungkin.** Ada tim yang justru
menegur kandidat: *"you cannot code"* di interview — padahal di kantor
semuanya otomatis.
2. **Generasi post-2022 tidak pernah coding manual.** Belajar langsung ChatGPT
/ cloud code; tidak ada referensi "dulu saya kerjakan sendiri" —
ketergantungan terbentuk sejak hari pertama.
3. **AI membuatmu merasa pintar.** Ia menutup gap dengan mulus; setiap
delivery terasa seperti kerja tim. Kenyataannya AI menulis 99% kode dan kamu
tidak akan bisa menghasilkannya tanpa sistem itu.

### 3. Kenapa hasil AI terasa "expert-level"

Ini bagian paling tidak intuitif dan paling penting:

> Hasil AI terasa hebat biasanya karena kamu memakainya di area di mana kamu
> **bukan ahli**. Begitu kamu mahir di suatu hal, kamu mulai melihat
> kesalahan AI.

Konsekuensinya: **rasa kagum pada output AI adalah indikator kurangnya
judgment kamu di area tersebut** — bukan bukti AI-nya hebat. Orang menilai
"AI does such a great work" karena mereka tidak punya kemampuan melihat
*di mana crack-nya*. Judgment dibangun dengan melihat crack berkali-kali.

### 4. Solusi: 30 menit tangan tiap hari

Resep spesifik dari video:

- **Set aside 30 menit setiap hari** menyelesaikan masalah coding *tanpa AI*.
Bukan fitur produksi — cukup LeetCode-style, atau masalah JS sederhana:
bangun beberapa promise, implementasi debounce, tulis ulang fungsi kecil.
- Tujuannya **bukan produktivitas**, tapi **keep your reasoning sharp**.
Kamu tidak perlu coding setiap hari untuk deliver — tapi *harus* coding
setiap hari untuk *membangun judgment*.
- **The resistance is a good thing.** Rasa lambat, gesekan, "kok jadi susah" —
justru itu yang memberi waktu untuk berpikir dan belajar. Kalau semua mulus,
kamu tidak sedang belajar.

Analogi **"remove the wheels"**: seperti melepas roda bantu sepeda. Ada titik
di mana roda justru memperlambat — sebagai senior, banyak hal akan selesai
**lebih cepat dikerjakan tangan** daripada bolak-balik dengan AI. Kamu akan
mulai memilih mengerjakan sendiri bukan karena pantangan, tapi karena *lebih
cepat dan lebih benar*.

#### Rutinitas praktis

```text
Hari kerja (30 menit, tanpa AI):
├── Senin  → 1 soal algorithm/LeetCode mudah-sedang
├── Selasa → implementasi ulang util (debounce/throttle/deepClone)
├── Rabu   → baca kode produksi sendiri tanpa AI, catat 3 hal yang tidak dipahami
├── Kamis  → 1 soal JS internals (event loop, closure, promise sequencing)
└── Jumat  → refactor kecil hasil AI minggu ini, tangan sendiri
```

Mulai dari yang **mudah** kalau terasa menakutkan — yang penting **tanganmu di
keyboard setiap hari**, tidak lepas dari menulis kode.

### 5. Hubungan dengan sisi ofensif: developer sebagai orchestrator

Wiki ini punya dua sisi dari koin yang sama:

<table>
<thead>
  <tr>
    <th>
      
    </th>
    
    <th>
      <a href="/concepts/beyond-the-roadmap/developer-as-ai-orchestrator">
        developer-as-ai-orchestrator
      </a>
    </th>
    
    <th>
      Halaman ini
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sisi
    </td>
    
    <td>
      <strong>
        Ofensif
      </strong>
      
       — pakai AI untuk memperbesar cakupan
    </td>
    
    <td>
      <strong>
        Defensif
      </strong>
      
       — jangan biarkan skill tergerus
    </td>
  </tr>
  
  <tr>
    <td>
      Fokus
    </td>
    
    <td>
      spek → agent → review → outcome
    </td>
    
    <td>
      judgment, drilling tangan, melihat crack
    </td>
  </tr>
  
  <tr>
    <td>
      Risiko kalau diabaikan
    </td>
    
    <td>
      ketinggalan produktivitas
    </td>
    
    <td>
      jadi mid proxy to AI
    </td>
  </tr>
</tbody>
</table>

Orkestrasi yang berjalan di atas **penilaian yang tajam** — bukan asal terima
output. Tanpa hal ini, "review ketat" dalam alur orchestrator jadi formalitas:
kamu menyetujui kode yang tidak kamu pahami.

### 6. Pitfall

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
        Drilling tanpa konteks
      </strong>
    </td>
    
    <td>
      300 soal LeetCode, tidak bisa review PR
    </td>
    
    <td>
      Sepertiga drilling, dua pertiga baca kode produksi sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        AI untuk semua termasuk drilling
      </strong>
    </td>
    
    <td>
      "biar AI yang bikin soal + jawaban"
    </td>
    
    <td>
      Bagian tanpa AI wajib tangan; AI boleh untuk <em>
        menjelaskan
      </em>
      
      , bukan mengerjakan
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Perfectionist, akhirnya tidak mulai
      </strong>
    </td>
    
    <td>
      Menunggu "program30 menit yang sempurna"
    </td>
    
    <td>
      10 menit × nyata > 30 menit × rencana
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Mengukur dengan jumlah soal
      </strong>
    </td>
    
    <td>
      50 soal/minggu, tidak ada yang hafal ulang
    </td>
    
    <td>
      Ulangi 5 soal yang gagal, bukan tambah 5 baru
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Merasa sudah cukup
      </strong>
    </td>
    
    <td>
      "Saya sudah senior, tidak perlu drilling"
    </td>
    
    <td>
      Judgment memudar diam-diam; diuji justru saat market
    </td>
  </tr>
</tbody>
</table>

### 7. Self-check bulanan

- [ ] Bulan ini saya menulis kode tanpa AI minimal 20 hari?
- [ ] Saya bisa menjelaskan **kenapa** setiap keputusan di PR terakhir saya?
- [ ] Saya pernah menolak/mengubah saran AI karena punya alasan sendiri?
- [ ] Saya bisa menulis ulang util inti aplikasi tanpa membuka referensi?
- [ ] Ada satu hal yang minggu ini saya kerjakan tangan *karena lebih cepat*?

Kalau ≥3 jawaban "tidak" — kamu mulai bergerak ke posisi proxy.

### Sumber

- theSeniorDev — [experienced, but not Senior enough? (here's how to fix it)](https://www.youtube.com/watch?v=kKix21IAUmM)
(2026-11), alasan 1 (0:25–4:48). Ringkasan: [experienced-but-not-senior-enough](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/experienced-but-not-senior-enough.md).
- theSeniorDev — [AI Is Replacing Frontend Jobs, Here's How to Survive](https://www.youtube.com/watch?v=gdMwhuX5rho)
(2026-10) — sisi ofensif (otomasi + verifikasi).
- Angka "99% kode ditulis AI" dan "30 menit/hari" adalah heuristik mentorship
tanpa data pasar independen; perlakukan sebagai panduan praktis.
