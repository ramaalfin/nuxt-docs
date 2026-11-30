# Peran Engineer Era AI: Design, Product, FDE, Systems

> 

## Peran Engineer Era AI: Design, Product, FDE, Systems

Peta percabangan karier setelah front-end engineer melebar ke full stack. Empat
peran yang dibahas [ai-is-replacing-frontend-jobs](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/ai-is-replacing-frontend-jobs.md): **design engineer**,
**product engineer**, **forward deployed engineer (FDE)**, dan **systems
engineer** — plus posisi "AI-native senior engineer" sebagai label payung.

### 1. Satu sumbu, empat titik

Bayangkan dua sumbu: **kedekatan dengan user/produk** (horizontal) vs
**kedalaman teknis infrastruktur** (vertikal).

```text
teknis dalam / infrastruktur
                    ▲
                    │   SYSTEMS ENGINEER
                    │   (platform, cloud, CI/CD, arsitektur)
                    │
   DESIGN ENGINEER  │            PRODUCT ENGINEER
   (taste + sistem  │            (fitur + user + analytics)
    desain + a11y)  │                  │
◀───────────────────┼──────────────────┼──────────────▶
   rasa / visual    │                  │     user / domain
                    │            FORWARD DEPLOYED ENGINEER
                    │            (product engineer di sisi klien)
                    ▼
              dekat dengan user
```

- **Design engineer** bergerak ke kiri (rasa, sistem desain).
- **Product engineer** bergerak ke kanan-atas (fitur + sedikit technical depth).
- **FDE** = product engineer yang bekerja di luar organisasi (konsultan).
- **Systems engineer** bergerak ke atas (platform, reliabilitas).

Catatan: sumbu ini penyederhanaan untuk orientasi, bukan taksonomi resmi
industri. Satu orang bisa merangkap (ciri startup), tetapi video menegaskan itu
"dua pekerjaan berbeda".

### 2. Design engineer

**Definisi:** front-end engineer yang bertanggung jawab atas **kualitas rasa dan
konsistensi visual** sebuah produk, lewat sistem desain yang dapat dipelihara.

#### Fokus kerja

- **Design system**: token (warna, spacing, tipografi), komponen, dokumentasi,
versioning, governance.
- **Taste & cohesion**: memilih apa yang *layak* dibuat indah, bukan sekadar
menulis CSS.
- **Aksesibilitas**: kontras, fokus, keyboard, ARIA, target ukuran sentuh —
bagian dari sistem, bukan tambahan.
- **Performa persepsi**: transisi, skeleton, motion yang tidak mengganggu.
- **Detail platform**: CSS modern (`:has()`, container queries, `@layer`,
view transitions), pola mobile, gesture.

#### Sinyal bahwa ini jalurmu

- Kamu peduli pada tipografi, fotografi, ritme spasi — dan bisa menjelaskan
*kenapa* satu layout lebih enak dilihat.
- Kamu suka menulis komponen yang dipakai ulang 40 kali, bukan fitur sekali pakai.
- Kamu menikmati memperbaiki 4px yang salah tempat.

#### Argumen video (dan batasnya)

> "It's extremely hard for AI to create beautiful things … those things hardly
> ever sell."

Benarnya: AI menghasilkan **default yang generik**; produk yang menjual butuh
koherensi brand, aksesibilitas, dan keputusan desain yang sadar konteks. Yang
perlu diwaspadai: anggapan bahwa "rasa" tidak bisa dilatih. Ia bisa — lewat
referensi, kritik desain, dan iterasi.

#### Bukti kompetensi yang meyakinkan

- Design system dengan token + dokumentasi + visual regression test.
- Sebelum/sesudah dengan metrik (LCP, CLS, jumlah komponen duplikat).
- Audit aksesibilitas dengan temuan & perbaikan (axe, uji screen reader).

### 3. Product engineer

**Definisi:** engineer yang **merakit** building block (platform, design system,
API) menjadi fitur bernilai, dengan kedekatan tinggi ke user dan PM.

#### Fokus kerja

- Menerjemahkan masalah user → spek → implementasi → ukur dampak.
- Membaca **product analytics** (funnel, retention, event), bukan cuma log server.
- Menegosiasikan scope dengan PM/stakeholder; memilih trade-off.
- Menjaga kualitas UX end-to-end, termasuk empty state dan error state.
- Sering jadi orang yang "menutup loop" antara feedback user dan kode.

#### Beda dengan full-stack tradisional

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Full-stack tradisional
    </th>
    
    <th>
      Product engineer
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Sumber keputusan
    </td>
    
    <td>
      Tiket dari PM
    </td>
    
    <td>
      Ikut membentuk masalah & solusi
    </td>
  </tr>
  
  <tr>
    <td>
      Ukuran sukses
    </td>
    
    <td>
      Fitur selesai
    </td>
    
    <td>
      Metrik produk bergerak
    </td>
  </tr>
  
  <tr>
    <td>
      Kedalaman teknis
    </td>
    
    <td>
      Lebih dalam di backend
    </td>
    
    <td>
      Cukup untuk ship & debug
    </td>
  </tr>
  
  <tr>
    <td>
      Interface utama
    </td>
    
    <td>
      Arsitek / tech lead
    </td>
    
    <td>
      User + analytics + PM
    </td>
  </tr>
</tbody>
</table>

Video menyebut product engineer sebagai peran **paling dekat** dengan full-stack
tradisional — bedanya ada pada **kepemilikan outcome produk**.

#### Sinyal bahwa ini jalurmu

- Kamu sering bertanya "ini untuk siapa, dan bagaimana kita tahu berhasil?"
- Kamu betah berdiskusi dengan desainer dan PM.
- Kamu suka melihat dashboard analytics dan menarik kesimpulan.

### 4. Forward deployed engineer (FDE)

**Definisi dalam video:** product engineer yang bekerja sebagai **konsultan
eksternal** — ditempatkan di organisasi klien untuk waktu panjang.

#### Kenapa menarik (menurut video)

- Bekerja jangka panjang pada satu produk → tidak sering ganti proyek.
- Gaji konsultan umumnya lebih baik.
- Variasi masalah tinggi, akses langsung ke stakeholder.

#### Realita yang perlu diketahui

- Istilah ini punya makna lain di industri: di perusahaan seperti Palantir atau
AI startups, FDE adalah engineer yang **ditanam di lokasi klien** untuk
mengintegrasikan produk perusahaan ke sistem klien — sering dengan tekanan
delivery tinggi dan travel.
- Keterampilan non-teknis menjadi penentu: fasilitasi, negosiasi, komunikasi
eksekutif, manajemen ekspektasi.
- Risiko: isolasi dari tim engineering internal, kesulitan menjaga standar teknis.

#### Sinyal bahwa ini jalurmu

- Kamu energik berhadapan langsung dengan user eksternal.
- Kamu nyaman dengan ambiguitas dan scope yang berubah.
- Kamu bisa menjelaskan keputusan teknis ke audiens non-teknis.

### 5. Systems engineer

**Definisi:** "orang yang menjaga pabriknya tetap jalan" — bertanggung jawab pada
lapisan bawah platform yang dipakai product engineer.

#### Fokus kerja

- **Cloud & deployment**: containerization, environment, secret, autoscaling.
- **CI/CD**: pipeline, artefak, rollback, feature flag, canary.
- **Reliabilitas**: SLO/SLA, error budget, alerting, on-call, postmortem.
- **Arsitektur**: refactor (mis. microservices → event-driven), batas domain,
strategi migrasi data.
- **Kedalaman teknis**: distributed systems, konsistensi, queueing, observability.

#### Beda dengan product engineer

<table>
<thead>
  <tr>
    <th>
      Pertanyaan
    </th>
    
    <th>
      Product engineer
    </th>
    
    <th>
      Systems engineer
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      "Apa yang dibangun?"
    </td>
    
    <td>
      Ya
    </td>
    
    <td>
      Tidak (kecuali dampak SLA)
    </td>
  </tr>
  
  <tr>
    <td>
      "Apakah sistemnya tetap hidup?"
    </td>
    
    <td>
      Konsumen
    </td>
    
    <td>
      Pemilik
    </td>
  </tr>
  
  <tr>
    <td>
      Metrik utama
    </td>
    
    <td>
      Dampak produk
    </td>
    
    <td>
      Availability, latency, error rate
    </td>
  </tr>
  
  <tr>
    <td>
      Sumber data
    </td>
    
    <td>
      Product analytics
    </td>
    
    <td>
      Log, trace, metric, alert
    </td>
  </tr>
  
  <tr>
    <td>
      Kegagalan khas
    </td>
    
    <td>
      Fitur tidak dipakai
    </td>
    
    <td>
      Sistem down / lambat
    </td>
  </tr>
</tbody>
</table>

Video menegaskan jarak kognitifnya: product engineer tidak akan "deep in the logs
of AWS" — bukan karena tidak mampu, tapi karena fokusnya di tempat lain.

#### Sinyal bahwa ini jalurmu

- Kamu menikmati investigasi insiden dan menulis postmortem.
- Kamu suka membuat sesuatu **tidak perlu dipikirkan lagi** oleh orang lain.
- Kamu betah membaca dokumen sistem terdistribusi.

### 6. Perbandingan ringkas

<table>
<thead>
  <tr>
    <th>
      Dimensi
    </th>
    
    <th>
      Design engineer
    </th>
    
    <th>
      Product engineer
    </th>
    
    <th>
      FDE
    </th>
    
    <th>
      Systems engineer
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Output utama
      </strong>
    </td>
    
    <td>
      Sistem desain & rasa produk
    </td>
    
    <td>
      Fitur + dampak metrik
    </td>
    
    <td>
      Integrasi di klien
    </td>
    
    <td>
      Platform yang andal
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Skill inti
      </strong>
    </td>
    
    <td>
      CSS/motion, a11y, taste
    </td>
    
    <td>
      Full stack ringan, product sense
    </td>
    
    <td>
      Product + komunikasi
    </td>
    
    <td>
      Distributed systems, cloud
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Metrik
      </strong>
    </td>
    
    <td>
      Konsistensi, Core Web Vitals, WCAG
    </td>
    
    <td>
      Funnel, retention, conversion
    </td>
    
    <td>
      Kepuasan klien, time-to-value
    </td>
    
    <td>
      SLO, MTTR, biaya
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Risiko
      </strong>
    </td>
    
    <td>
      Dianggap "cuma styling"
    </td>
    
    <td>
      Jadi "PM kedua" tanpa kedalaman
    </td>
    
    <td>
      Burnout, isolasi teknis
    </td>
    
    <td>
      Jadi bottleneck, on-call lelah
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Dari front-end
      </strong>
    </td>
    
    <td>
      Paling natural
    </td>
    
    <td>
      Natural (perluas ke data layer)
    </td>
    
    <td>
      Natural + soft skill
    </td>
    
    <td>
      Butuh lompatan teknis terbesar
    </td>
  </tr>
</tbody>
</table>

### 7. Bagaimana memilih (bukan menebak)

1. **Lihat 20 tiket terakhir yang paling kamu nikmati.** Polanya biasanya jelas:
memperbaiki tampilan, mengukur dampak fitur, atau memburu bug sistem.
2. **Coba satu sprint "shadowing"**: ikut sesi desain, sesi analytics, atau
on-call rotation — pilih yang paling tidak terasa seperti beban.
3. **Uji dengan proyek kecil**: bikin design token + audit a11y (design), ukur
satu funnel (product), atau pasang observability + alert (systems).
4. **Cek pasar lokal**: cari 20 lowongan yang benar-benar ada di kotamu, lihat
judul dan requirement-nya. Jangan memilih peran yang tidak direkrut di pasar
yang kamu incar.
5. **Ingat arah tidak permanen.** Design → product → systems adalah perpindahan
yang lazim; yang penting setiap langkah menghasilkan **artefak** (sistem,
metrik, pipeline) yang bisa diceritakan.

### 8. Pitfall umum

- **Menganggap "AI-native senior engineer" adalah peran tersendiri.** Ia lebih
tepat dibaca sebagai *baseline* (pakai AI + verifikasi) yang berlaku di
keempat peran.
- **Memilih peran dari judul, bukan dari tugas harian.** "Product engineer" di
satu perusahaan bisa berarti full-stack dengan on-call.
- **Mengabaikan soft skill di jalur teknis.** Systems engineer tetap butuh
menulis postmortem dan bernegosiasi soal scope.
- **Menumpuk label.** Resume dengan empat identitas sekaligus melemahkan sinyal;
pilih satu sumbu utama + satu pendukung.

### Sumber

- theSeniorDev — [AI Is Replacing Frontend Jobs, Here's How to Survive](https://www.youtube.com/watch?v=gdMwhuX5rho)
(2026-10), menit 7:15–11:02. Ringkasan: [ai-is-replacing-frontend-jobs](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/ai-is-replacing-frontend-jobs.md).
- [Palantir — Forward Deployed Software Engineer](https://www.palantir.com/careers/forward-deployed-software-engineer/)
— definisi FDE yang lebih ketat daripada penyederhanaan di video.
- [frontend-to-fullstack-transition](/concepts/beyond-the-roadmap/frontend-to-fullstack-transition) — prasyarat skill sebelum memilih cabang.
- [system-design-fundamentals](/concepts/beyond-the-roadmap/system-design-fundamentals) — dasar untuk jalur systems engineer.
