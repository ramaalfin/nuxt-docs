# Domain Knowledge over Tech Stack

> 

## Domain Knowledge over Tech Stack

Prinsip positioning karier: **pilih sektor industri, bukan framework**. Nilai
seorang engineer di pasar ditentukan sebagian besar oleh seberapa cepat ia bisa
memberi dampak di **konteks bisnis** tertentu — dan konteks itu tidak ikut
terpasang bersama `npm install`.

Dari [ai-is-replacing-frontend-jobs](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/ai-is-replacing-frontend-jobs.md) (step 3): perusahaan lebih memilih orang
yang sudah menyelesaikan masalah yang sama, untuk user yang sama, di bawah
regulasi yang sama, karena **onboarding time mendekati nol**.

### 1. Kenapa stack kehilangan daya pembeda

<table>
<thead>
  <tr>
    <th>
      Dulu (stack sebagai sinyal)
    </th>
    
    <th>
      Sekarang (stack sebagai komoditas)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      "Saya React developer" cukup untuk disaring masuk
    </td>
    
    <td>
      Hampir semua orang bisa menulis React, dan AI bisa menghasilkan komponen standar
    </td>
  </tr>
  
  <tr>
    <td>
      Nilai = penguasaan API framework
    </td>
    
    <td>
      Nilai = keputusan: apa yang dibangun, untuk siapa, dengan risiko apa
    </td>
  </tr>
  
  <tr>
    <td>
      Framework berganti tiap 3–5 tahun
    </td>
    
    <td>
      Domain bisnis bertahan puluhan tahun
    </td>
  </tr>
  
  <tr>
    <td>
      Belajar stack = investasi
    </td>
    
    <td>
      Belajar stack = biaya perawatan (deprecation, migrasi)
    </td>
  </tr>
</tbody>
</table>

Konsekuensi praktisnya: identitas "React developer" atau "Vue developer" adalah
**kategori**, bukan **diferensiasi**. Yang membedakan adalah kombinasi
*stack × domain × bukti*.

```text
Nilai pasar ≈ stack (komoditas) × domain (langka) × bukti (terverifikasi)
```

Kalau salah satu faktor nol, hasilnya nol: engineer hebat di domain yang tidak
direkrut tetap sulit dapat offer; engineer yang paham domain tapi tidak punya
artefak tetap tidak dipercaya.

### 2. Apa yang dimaksud "domain knowledge"

Bukan sekadar tahu istilah. Empat lapis yang biasanya diuji di interview:

<table>
<thead>
  <tr>
    <th>
      Lapis
    </th>
    
    <th>
      Isi
    </th>
    
    <th>
      Contoh pertanyaan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        1. Kosakata
      </strong>
    </td>
    
    <td>
      Istilah, aktor, alur kerja industri
    </td>
    
    <td>
      "Apa bedanya klaim, polis, dan premi?" (asuransi)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        2. Alur & entitas
      </strong>
    </td>
    
    <td>
      Proses bisnis, objek data, siklus status
    </td>
    
    <td>
      "Bagaimana status invoice berubah dari draft ke lunas?"
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        3. Regulasi & risiko
      </strong>
    </td>
    
    <td>
      Kepatuhan, audit trail, privasi, akses
    </td>
    
    <td>
      "Data apa yang tidak boleh keluar dari yurisdiksi ini?"
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        4. Trade-off khas
      </strong>
    </td>
    
    <td>
      Pola kegagalan & keputusan yang berulang
    </td>
    
    <td>
      "Kenapa rekonsiliasi di sini tidak boleh realtime?"
    </td>
  </tr>
</tbody>
</table>

Lapis 1–2 bisa dipelajari dalam hitungan minggu. Lapis 3–4 biasanya hanya
didapat dari **pengalaman produksi** — inilah yang membuat kandidat "dari sektor
yang sama" sangat dihargai.

### 3. Sektor yang relevan untuk profil di wiki ini

Berdasarkan proyek yang tercatat ([nms-akses-internet](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/nms-akses-internet.md), [pmt-bht-pms-ai](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/pmt-bht-pms-ai.md),
[getjob-hiring-platform](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/getjob-hiring-platform.md), [fiberzone](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/fiberzone.md), [heyhao-web](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/heyhao-web.md),
[varnion-bali-company-profile](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/varnion-bali-company-profile.md), [askvue](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/projects/askvue.md)):

<table>
<thead>
  <tr>
    <th>
      Sektor
    </th>
    
    <th>
      Bukti yang sudah ada
    </th>
    
    <th>
      Cara memperkuat
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Telekomunikasi / network operations
      </strong>
    </td>
    
    <td>
      NMS: 10 siklus bisnis, 30 modul; PMT/BHT: manajemen pembangunan site
    </td>
    
    <td>
      Pelajari istilah KPI jaringan, SLA, tiket gangguan; dokumentasikan alur OSS/BSS
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        ISP / subscription commerce
      </strong>
    </td>
    
    <td>
      Fiberzone: checkout, OCR KTP, alur langganan end-to-end
    </td>
    
    <td>
      Pelajari onboarding, billing, churn, regulatory KYC
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Rekrutmen / HR tech
      </strong>
    </td>
    
    <td>
      GetJob: multi-peran, RBAC, Kanban ATS, gesture capture
    </td>
    
    <td>
      Pelajari funnel rekrutmen, EEOC/GDPR untuk data kandidat, ATS standar
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Komunitas berbayar / creator economy
      </strong>
    </td>
    
    <td>
      HeyHao: chat realtime, revenue dashboard
    </td>
    
    <td>
      Pelajari subscription, moderasi, payout, metrik engagement
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        EdTech / AI learning
      </strong>
    </td>
    
    <td>
      AskVue: Nuxt 4, SSR, streaming AI chat
    </td>
    
    <td>
      Pelajari pedagogi, retrieval, evaluasi kualitas jawaban
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Properti / konstruksi / interior
      </strong>
    </td>
    
    <td>
      AR-Interior-AI, Varnion Bali profile
    </td>
    
    <td>
      Pelajari alur project-based, quotation, BOQ
    </td>
  </tr>
</tbody>
</table>

Pola yang muncul: **profil ini sudah punya dua domain kuat (telco/network ops dan
ISP/subscription)** — itu aset positioning yang jauh lebih langka daripada
"menguasai Nuxt 4".

### 4. Cara membangun domain knowledge dengan sengaja

#### 4.1 Di pekerjaan saat ini

1. **Baca dokumen bisnis, bukan cuma tiket.** PRD, SOP, kontrak SLA, dokumen
regulasi. Catat istilah yang tidak kamu pahami → jadikan glosarium pribadi.
2. **Ikut rapat yang bukan rapatmu** (dengan izin): sales, ops, customer support.
Di situ kamu mendengar bahasa asli domain.
3. **Telusuri satu alur bisnis end-to-end** dari sisi non-teknis: siapa
menginput, siapa menyetujui, apa yang terjadi kalau gagal.
4. **Simpan "war stories"**: insiden, keputusan, kompromi. Ini bahan interview
yang tidak bisa dipalsukan.

#### 4.2 Di luar pekerjaan

- Baca **laporan tahunan / earnings call** perusahaan di sektor itu — paling
cepat memahami apa yang dianggap penting oleh pembeli.
- Ikuti **regulasi & standar** (mis. UU PDP di Indonesia, GDPR, SOC 2, PCI-DSS).
- Pelajari **metrik khas sektor**: ARPU & churn (telco), time-to-hire (HR),
fill rate (logistik), loss ratio (asuransi).
- Buat **satu proyek kecil di domain itu**, bukan proyek generik. Todo app tidak
memberi sinyal domain; "dashboard gangguan jaringan dengan SLA countdown" iya.

#### 4.3 Cara mengubahnya menjadi sinyal di resume

<table>
<thead>
  <tr>
    <th>
      Lemah (stack-first)
    </th>
    
    <th>
      Kuat (domain-first)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      "Frontend Engineer dengan React & TypeScript"
    </td>
    
    <td>
      "Frontend engineer untuk platform monitoring jaringan nasional: 30 modul, alur gangguan end-to-end"
    </td>
  </tr>
  
  <tr>
    <td>
      "Membangun dashboard dengan Chart.js"
    </td>
    
    <td>
      "Dashboard KPI jaringan: 10 siklus bisnis, dipakai tim NOC untuk triase harian"
    </td>
  </tr>
  
  <tr>
    <td>
      "Integrasi payment gateway"
    </td>
    
    <td>
      "Checkout ISP: verifikasi KYC (OCR), proration, dan aktivasi otomatis"
    </td>
  </tr>
</tbody>
</table>

Formula: **peran + domain + skala + dampak**, dengan stack disebut belakangan
(sebagai alat, bukan identitas).

### 5. Memilih sektor: kriteria praktis

<table>
<thead>
  <tr>
    <th>
      Kriteria
    </th>
    
    <th>
      Pertanyaan uji
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Permintaan
      </strong>
    </td>
    
    <td>
      Ada cukup perusahaan di sektor ini yang merekrut engineer di pasar saya?
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Kedalaman
      </strong>
    </td>
    
    <td>
      Apakah domain ini punya kompleksitas nyata (regulasi, data, alur), atau dangkal?
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Akses
      </strong>
    </td>
    
    <td>
      Apakah saya bisa masuk tanpa pengalaman formal (via proyek/klien kecil)?
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Tahan waktu
      </strong>
    </td>
    
    <td>
      Apakah sektor ini bertahan 5–10 tahun, atau sedang naik-turun tajam?
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Minat
      </strong>
    </td>
    
    <td>
      Apakah saya tahan membaca dokumen sektor ini selama 30 menit tanpa bosan?
    </td>
  </tr>
</tbody>
</table>

Aturan video: pilih **satu** sektor utama, bukan tiga. Kedalaman mengalahkan
sebaran.

### 6. Interaksi dengan peran (lihat [ai-era-engineering-roles](/concepts/beyond-the-roadmap/ai-era-engineering-roles))

<table>
<thead>
  <tr>
    <th>
      Peran
    </th>
    
    <th>
      Peran domain knowledge
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Product engineer
      </strong>
    </td>
    
    <td>
      Inti pekerjaan — domain menentukan fitur mana yang layak dibangun
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Forward deployed engineer
      </strong>
    </td>
    
    <td>
      Wajib — kredibilitas di depan klien datang dari pemahaman domain
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Systems engineer
      </strong>
    </td>
    
    <td>
      Penting di level kepatuhan & reliabilitas (data residency, audit, SLA)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Design engineer
      </strong>
    </td>
    
    <td>
      Penting untuk rasa yang tepat: pola UX berbeda antara fintech, kesehatan, dan konstruksi
    </td>
  </tr>
</tbody>
</table>

### 7. Pitfall

- **Domain tourism.** Pindah sektor setiap 1–2 tahun demi kenaikan gaji →
kehilangan efek compounding, selalu jadi pemula di lapis 3–4.
- **Menganggap domain = industri perusahaan tempat bekerja.** Domain adalah
*masalah yang kamu selesaikan*, bukan nama PT di kontrak.
- **Terlalu sempit.** "Saya hanya bisa billing telco" → sulit bermanuver saat
sektor turun. Ambil satu domain inti + satu domain bersebelahan (mis.
subscription commerce).
- **Mengabaikan bukti.** Domain yang tidak dinyatakan lewat artefak dan cerita
tidak terlihat oleh recruiter.
- **Mengunci ke satu vendor.** "Ahli satu produk SaaS" berbeda dari "ahli
masalah"; yang pertama rapuh terhadap perubahan vendor.

### 8. Latihan 30 menit

1. Tulis 3 domain yang paling banyak kamu sentuh (dari proyek nyata).
2. Untuk domain terkuat, tulis 10 istilah yang hanya dipahami orang dalam.
3. Untuk tiap istilah, tulis satu keputusan teknis yang dipengaruhinya.
4. Ubah headline CV/LinkedIn menjadi pola *peran + domain + skala*.
5. Cari 10 lowongan di sektor itu; catat requirement yang berulang → itulah
kurikulum 90 hari berikutnya.

### Sumber

- theSeniorDev — [AI Is Replacing Frontend Jobs, Here's How to Survive](https://www.youtube.com/watch?v=gdMwhuX5rho)
(2026-10), menit 11:02–12:13. Ringkasan: [ai-is-replacing-frontend-jobs](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/ai-is-replacing-frontend-jobs.md).
- [front-end-development-is-dead](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/front-end-development-is-dead.md) — argumen pendukung: UI generik makin murah,
konteks bisnis makin mahal.
- [frontend-to-fullstack-transition](/concepts/beyond-the-roadmap/frontend-to-fullstack-transition) — prasyarat teknis sebelum positioning
domain.
- [rama-alfin](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/entities/rama-alfin.md) — profil yang domain-nya (telco/ISP) bisa langsung dipetakan.
