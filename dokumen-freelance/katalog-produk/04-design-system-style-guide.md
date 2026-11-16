# Design System / Style Guide

## Web Katalog Produk + CMS — "NusaCraft"
*(Berdasarkan arah desain terpilih: Opsi B — Warm & Natural)*

| | |
|---|---|
| **Versi** | 1.0 |
| **Sumber File** | Figma — Design System NusaCraft [link] |
| **Fungsi** | Panduan tunggal (single source of truth) untuk konsistensi desain & implementasi kode |

---

## 1. Warna (Colors)

### 1.1 Palet Utama

| Token | Nama | Hex | Penggunaan |
|-------|------|-----|------------|
| `color-primary` | Earth Brown | `#5C4033` | Heading utama, tombol primary, navbar |
| `color-primary-dark` | Deep Brown | `#3E2C23` | Hover tombol primary, footer |
| `color-secondary` | Tan | `#A98467` | Elemen sekunder, border, ikon |
| `color-accent` | Warm Sand | `#D4A373` | Highlight, badge, CTA, link |
| `color-background` | Cream | `#FAF3E7` | Background section utama |
| `color-surface` | White | `#FFFFFF` | Card, konten utama, form |

### 1.2 Warna Netral & Status

| Token | Nama | Hex | Penggunaan |
|-------|------|-----|------------|
| `color-text` | Dark Brown-Gray | `#2B2118` | Teks body utama |
| `color-text-muted` | Warm Gray | `#7A6A5F` | Teks sekunder, caption, placeholder |
| `color-border` | Light Tan | `#E5D5C5` | Border input, garis pemisah |
| `color-success` | Forest Green | `#40916C` | Pesan sukses, status tersedia |
| `color-error` | Terracotta Red | `#C1443B` | Pesan error, validasi form, status habis |
| `color-warning` | Amber | `#E9B44C` | Peringatan, stok terbatas |

**Rasio penggunaan warna (aturan 60-30-10):** 60% cream/putih (background) · 30% brown/tan (teks & struktur) · 10% accent sand (highlight & CTA).

---

## 2. Tipografi (Typography)

### 2.1 Font Family

| Peran | Font | Fallback |
|-------|------|----------|
| Heading | **Playfair Display** | Georgia, serif |
| Body & UI | **Nunito Sans** | system-ui, sans-serif |

### 2.2 Skala Tipe

| Style | Font | Size (Desktop / Mobile) | Weight | Line Height | Contoh Penggunaan |
|-------|------|-------------------------|--------|-------------|-------------------|
| H1 | Playfair Display | 48px / 32px | Bold (700) | 1.2 | Judul halaman, hero |
| H2 | Playfair Display | 36px / 28px | Semi-Bold (600) | 1.25 | Judul section |
| H3 | Playfair Display | 28px / 22px | Semi-Bold (600) | 1.3 | Sub-section, judul card besar |
| H4 | Playfair Display | 22px / 18px | Medium (500) | 1.35 | Judul card produk, modal |
| Body Large | Nunito Sans | 18px / 16px | Regular (400) | 1.6 | Paragraf pembuka |
| Body | Nunito Sans | 16px / 14px | Regular (400) | 1.6 | Teks umum, deskripsi |
| Body Small | Nunito Sans | 14px / 12px | Regular (400) | 1.5 | Caption, metadata |
| Label | Nunito Sans | 14px | Semi-Bold (600) | 1.4 | Label form, tombol |
| Overline | Nunito Sans | 12px | Bold (700), uppercase, letter-spacing 1px | 1.4 | Kategori, eyebrow text |

---

## 3. Spacing, Radius & Shadow

### 3.1 Spacing Scale (kelipatan 4px)

| Token | Nilai | Penggunaan |
|-------|-------|------------|
| `space-1` | 4px | Jarak antar ikon & teks kecil |
| `space-2` | 8px | Padding elemen kecil, gap label-input |
| `space-3` | 12px | Gap antar elemen dalam card |
| `space-4` | 16px | Padding card, gap komponen standar |
| `space-6` | 24px | Gap antar komponen, padding section kecil |
| `space-8` | 32px | Padding section, jarak antar blok |
| `space-12` | 48px | Jarak antar section |
| `space-16` | 64px | Padding section besar (desktop) |
| `space-24` | 96px | Jarak antar section utama (desktop) |

### 3.2 Border Radius

| Token | Nilai | Penggunaan |
|-------|-------|------------|
| `radius-sm` | 8px | Input, badge, tombol kecil |
| `radius-md` | 12px | Tombol, card produk |
| `radius-lg` | 16px | Card besar, modal, gambar hero |
| `radius-full` | 9999px | Avatar, tombol pill, tag |

### 3.3 Shadow (Bayangan)

| Token | Nilai | Penggunaan |
|-------|-------|------------|
| `shadow-sm` | `0 1px 3px rgba(92, 64, 51, 0.08)` | Card statis, dropdown |
| `shadow-md` | `0 4px 12px rgba(92, 64, 51, 0.12)` | Card hover, navbar (saat scroll) |
| `shadow-lg` | `0 12px 32px rgba(92, 64, 51, 0.16)` | Modal, popup |

---

## 4. Grid & Breakpoints

| Breakpoint | Lebar | Layout |
|------------|-------|--------|
| Mobile | ≤ 640px | 1 kolom, padding 16px, produk grid 2 kolom |
| Tablet | 641px – 1024px | 8 kolom, produk grid 3 kolom |
| Desktop | 1025px – 1440px | 12 kolom, max-width 1200px, produk grid 4 kolom |
| Wide | > 1440px | 12 kolom, max-width 1280px, margin auto |

---

## 5. Komponen Utama

### 5.1 Tombol (Button)

| Varian | Background | Teks | Border | Hover |
|--------|-----------|------|--------|-------|
| Primary | `#5C4033` | White | — | `#3E2C23`, shadow-md |
| Secondary | `#D4A373` | `#2B2118` | — | `#C4935F` |
| Outline | Transparent | `#5C4033` | 2px `#5C4033` | Background `#5C4033`, teks putih |
| Ghost | Transparent | `#5C4033` | — | Background `#FAF3E7` |

Ukuran: **Large** (48px tinggi) · **Medium** (40px) · **Small** (32px). Radius: 12px. Transisi: 200ms ease.
State wajib: default, hover, active, disabled (opacity 50%), loading (spinner).

### 5.2 Form (Input & Select)

- Tinggi input: 44px · Radius: 8px · Border: 1.5px `#E5D5C5` · Padding: 12px 16px.
- Focus: border `#5C4033`, outline 2px `rgba(92, 64, 51, 0.2)`.
- Error: border `#C1443B` + teks error 12px di bawah input.
- Label: di atas input, style `Label`, jarak 8px.

### 5.3 Card Produk (Product Card)

- Background putih · Radius 12px · Shadow-sm (hover: shadow-md, translateY -4px).
- Struktur: **gambar (rasio 1:1)** → **nama produk (H4)** → **harga (Body, bold)** → **badge stok** → **tombol "Lihat Detail" (Outline, full width)**.
- Badge: "Tersedia" (hijau) · "Stok Terbatas" (amber) · "Habis" (abu-abu, gambar grayscale).

### 5.4 Navbar

- Tinggi: 72px (desktop) / 64px (mobile). Background putih, shadow-sm saat scroll.
- Logo di kiri · menu tengah (Home, Katalog, Tentang, Kontak) · CTA "Hubungi Kami" (tombol Primary, kanan).
- Mobile: hamburger menu, drawer dari kanan.

### 5.5 Footer

- Background `#3E2C23`, teks cream. 4 kolom (desktop): profil brand, menu, kategori, kontak + sosial media.

### 5.6 Komponen Lain

Breadcrumb · Pagination · Filter kategori (chip/tag) · Search bar · Modal · Toast notifikasi · Empty state · Loading skeleton.

---

## 6. Ikonografi

- Set ikon: **Lucide Icons** (line style, stroke 2px) atau Phosphor Icons (regular).
- Ukuran: 16px (inline) · 20px (navigasi) · 24px (section) · 32px (feature/keunggulan).
- Warna ikon mengikuti teks di sekitarnya (`color-text` / `color-secondary`).

---

## 7. Gambar & Ilustrasi

| Jenis | Spesifikasi |
|-------|-------------|
| Foto produk | Rasio 1:1, min. 1000×1000px, background natural/tekstur, format WebP/JPG |
| Hero banner | Rasio 16:6 (desktop), 4:3 (mobile), min. 1920×720px |
| Thumbnail | Rasio 1:1, 400×400px |
| Logo | SVG (utama) + PNG transparan (fallback) |

---

## 8. Accessibility (Aksesibilitas) Dasar

1. Rasio kontras teks terhadap background minimal **4.5:1** (WCAG AA).
2. Ukuran teks minimum **12px**, body utama **16px**.
3. Target sentuh (tombol/link) minimal **44×44px**.
4. Setiap gambar produk memiliki **alt text** deskriptif.
5. Navigasi & form dapat diakses penuh via **keyboard**.

---

## 9. Do's & Don'ts

| ✅ Do | ❌ Don't |
|-------|---------|
| Gunakan warna dari palet resmi saja | Menambah warna baru di luar palet |
| Konsisten memakai skala spacing (4px) | Menggunakan jarak acak (mis. 13px) |
| Gunakan Playfair Display untuk heading | Memakai font dekoratif lain yang tidak terdaftar |
| Jaga white space yang lega | Menjejalkan terlalu banyak elemen dalam satu layar |
| Sertakan state hover & error pada komponen | Membuat tombol tanpa feedback visual |

---

## Catatan untuk Developer

Design token di atas dapat langsung diimplementasikan sebagai **CSS variables** / **Tailwind config**. Contoh:

```css
:root {
  --color-primary: #5C4033;
  --color-accent: #D4A373;
  --color-background: #FAF3E7;
  --radius-md: 12px;
}
```

Seluruh nilai pada dokumen ini bersumber dari file Figma **Design System NusaCraft** — jika ada perubahan, file Figma menjadi acuan utama.
