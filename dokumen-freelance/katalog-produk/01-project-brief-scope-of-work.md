# Project Brief & Scope of Work

## Web Katalog Produk + CMS — "NusaCraft"

| | |
|---|---|
| **Nama Project** | Web Katalog Produk + CMS NusaCraft |
| **Klien** | [Nama Klien / Perusahaan] |
| **Disiapkan Oleh** | [Nama Kamu] — Frontend Engineer & UI/UX Designer |
| **Tanggal** | [DD Bulan YYYY] |
| **Versi** | 1.0 |
| **Status** | Menunggu Approval |

---

## 1. Latar Belakang

NusaCraft adalah brand kerajinan tangan UMKM yang saat ini memasarkan produk hanya melalui marketplace dan media sosial. Klien membutuhkan **website katalog produk resmi** yang dikelola sendiri (tanpa developer) melalui **CMS (Content Management System)**, sehingga produk, kategori, dan foto dapat diperbarui kapan saja.

## 2. Tujuan Project

1. Membangun website katalog produk yang profesional, cepat, dan responsif (mobile-friendly).
2. Menyediakan CMS agar klien dapat menambah/mengubah/menghapus produk dan kategori secara mandiri.
3. Meningkatkan kepercayaan calon pembeli dan menjadi sumber trafik organik (SEO).
4. Menyediakan jalur kontak/pemesanan (WhatsApp) dari setiap halaman produk.

## 3. Target Pengguna

| Persona | Deskripsi Singkat |
|---|---|
| Calon pembeli retail | Wanita/pria 20–45 th, mencari kerajinan/homemade, browsing via mobile |
| Reseller / B2B | Mencari katalog & harga grosir, menghubungi via WhatsApp/Email |
| Admin (klien) | Mengelola konten produk melalui CMS, tidak memiliki latar belakang teknis |

## 4. Lingkup Pekerjaan (Scope)

### 4.1 In Scope — Halaman Website

| # | Halaman | Detail |
|---|---------|--------|
| 1 | Home | Hero banner, kategori unggulan, produk terbaru/best seller, testimoni, CTA WhatsApp |
| 2 | Katalog Produk | Grid produk, filter kategori, filter harga, pencarian (search), pagination |
| 3 | Detail Produk | Galeri foto, deskripsi, spesifikasi, tombol "Pesan via WhatsApp", produk terkait |
| 4 | Kategori | Daftar produk per kategori |
| 5 | Tentang Kami (About) | Profil brand, foto, cerita brand |
| 6 | Kontak | Form kontak / info kontak, embed peta (opsional), link sosial media |
| 7 | 404 (Not Found) | Halaman error yang user-friendly |

### 4.2 In Scope — Fitur CMS (Admin)

| # | Fitur | Detail |
|---|-------|--------|
| 1 | Manajemen Produk | Tambah / ubah / hapus produk (judul, slug, deskripsi, harga, stok, foto, kategori, status publish) |
| 2 | Manajemen Kategori | CRUD kategori produk (nama, slug, ikon/foto) |
| 3 | Manajemen Banner | Upload & atur urutan banner/promo di halaman Home |
| 4 | Media Library | Upload, hapus, dan kelola gambar produk |
| 5 | Halaman Statis | Edit konten About, Kontak, footer (teks, alamat, nomor WhatsApp, link sosmed) |
| 6 | SEO Dasar | Edit meta title & meta description per halaman/produk |
| 7 | Login Admin | Autentikasi admin (1 akun utama + 1 akun editor) |

### 4.3 In Scope — Teknis

- Responsive design untuk mobile, tablet, desktop.
- Optimasi kecepatan loading (target skor PageSpeed ≥ 85).
- SEO on-page dasar (heading structure, meta tags, alt gambar, sitemap.xml, robots.txt).
- Integrasi tombol WhatsApp (link wa.me dengan pesan otomatis).
- Deployment ke hosting/domain klien dan dokumentasi cara pakai CMS.

### 4.4 Out of Scope (Tidak Termasuk)

- Pembayaran online / payment gateway / keranjang belanja (checkout) → project terpisah.
- Fitur login pembeli / member area.
- Multi-bahasa (multilingual).
- Aplikasi mobile.
- Input data produk oleh tim kami (> 10 produk pertama oleh klien).
- Maintenance bulanan setelah masa garansi (dapat ditambahkan sebagai add-on).

## 5. Deliverables

| # | Deliverable | Format |
|---|-------------|--------|
| 1 | File desain UI (wireframe + mockup) | Figma |
| 2 | Design system / style guide | Figma + PDF |
| 3 | Source code website | Git repository |
| 4 | Website live di domain klien | URL production |
| 5 | CMS siap pakai + 1 sesi pelatihan (60 menit) | Online (video call) + rekaman |
| 6 | Panduan penggunaan CMS | PDF / halaman dokumentasi |
| 7 | Dokumen serah terima & checklist final | PDF (tanda tangan) |

## 6. Teknologi yang Digunakan

| Lapisan | Teknologi |
|---------|-----------|
| Frontend | [Nuxt 3 / Next.js / HTML + Tailwind CSS] |
| CMS | [Sanity / Strapi / Payload CMS — headless CMS] |
| Hosting | [Vercel / Netlify + domain milik klien] |
| Desain | Figma |

> *Teknologi dapat disesuaikan dengan kebutuhan & preferensi klien.*

## 7. Asumsi & Batasan

1. Klien menyediakan materi konten: logo, foto produk (min. 3 foto/produk), teks deskripsi, data harga, dan profil brand **paling lambat 5 hari kerja** setelah project dimulai.
2. Keterlambatan pengiriman materi dari klien akan menggeser timeline secara proporsional.
3. Kuota revisi mengikuti ketentuan pada bagian 9.
4. Aset hak cipta (foto, font berlisensi, ilustrasi) yang disediakan klien menjadi tanggung jawab klien.
5. Garansi perbaikan bug **30 hari** setelah website live (tidak termasuk penambahan fitur baru).

## 8. Timeline Ringkas

| Tahap | Durasi |
|-------|--------|
| Discovery & Wireframe | Minggu 1–2 |
| UI Design (Mockup Hi-Fi) | Minggu 3–4 |
| Development + CMS | Minggu 5–7 |
| QA, Revisi & Launch | Minggu 8 |
| **Total** | **± 8 minggu (2 bulan)** |

> *Detail lengkap pada dokumen **Design Process & Timeline**.*

## 9. Kebijakan Revisi

| Tahap | Kuota Revisi |
|-------|--------------|
| Wireframe | 2 kali revisi mayor |
| UI Design (Mockup) | 2 kali revisi mayor |
| Development (hasil akhir vs mockup) | 1 kali revisi minor |
| Revisi di luar kuota | Rp [500.000] / sesi revisi tambahan |

**Catatan:** Revisi mayor = perubahan struktur/layout/arah desain. Revisi minor = perbaikan warna, teks, spacing, posisi elemen kecil.

## 10. Biaya & Termin Pembayaran

| Termin | Persentase | Keterangan |
|--------|-----------|------------|
| DP (kesepakatan awal) | 50% | Dibayar saat kontrak/berita acara disepakati |
| Pembayaran Tahap 2 | 30% | Saat UI Design disetujui & development dimulai |
| Pelunasan | 20% | Saat website live / serah terima final |

| Rincian Biaya | Nominal |
|---------------|---------|
| Desain UI/UX (wireframe, mockup, design system) | Rp [8.500.000] |
| Development Frontend + CMS + Deployment | Rp [12.000.000] |
| **Total** | **Rp [20.500.000]** |

> *Biaya di atas belum termasuk biaya hosting/domain tahunan dan PPN (jika berlaku).*

## 11. Kontak

| | |
|---|---|
| **Nama** | [Nama Kamu] |
| **Email** | [email@domain.com] |
| **WhatsApp** | [+62 xxx-xxxx-xxxx] |
| **Portofolio** | [URL portofolio] |

---

## Approval

Dengan menandatangani dokumen ini, kedua pihak menyetujui lingkup pekerjaan, timeline, biaya, dan ketentuan revisi sebagaimana tercantum di atas.

| Pihak | Klien | Freelancer |
|-------|-------|------------|
| Nama | [Nama Klien] | [Nama Kamu] |
| Tanggal | | |
| Tanda Tangan | | |
