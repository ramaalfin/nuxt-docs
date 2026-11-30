# Getting started

## Filosofi

Design system ini dibangun untuk kerja freelance: **satu set fondasi, banyak identitas klien**. Prinsipnya mengikuti SGDS dengan penyesuaian skala:

1. **Token dulu, komponen kemudian** — semua keputusan visual (warna, jarak, huruf) hidup sebagai design token. Komponen hanya membaca token. Ini yang membuat tema per klien mungkin tanpa menyentuh komponen.
2. **Dokumentasi adalah kontrak** — halaman ini adalah sumber kebenaran untuk desain *dan* kode. Yang ada di sini, itu yang diimplementasikan.
3. **Aksesibilitas bawaan** — kontras warna, fokus keyboard, dan label semantik diatur di fondasi, bukan tambahan di akhir.
4. **Skala freelance** — tidak mengejar 55 komponen seperti SGDS. Mulai dari ~20 komponen yang benar-benar dipakai proyek klien, bertambah saat pola baru muncul.

## Cara pakai di kode (Nuxt 4 + Tailwind v4)

Semua token disediakan sebagai CSS custom properties dengan prefix `--ds-*`, lalu dipetakan ke Tailwind v4 `@theme` agar bisa dipakai sebagai utility class.

```css
/* assets/css/main.css — impor token, lalu petakan ke Tailwind */
@import './design-system/tokens.css';

@theme {
  --font-sans: var(--ds-font-family);
  --color-primary-600: var(--ds-primary-surface-default);
  --radius-lg: var(--ds-radius-standard);
}
```

```vue
<!-- Token langsung -->
<div class="bg-[var(--ds-bg-default)] text-[var(--ds-color-default)]" />

<!-- Atau lewat utility Tailwind yang sudah dipetakan -->
<div class="bg-background text-foreground rounded-lg" />
```

Untuk proyek berbasis shadcn-vue (seperti web-katalog), variabel shadcn (`--background`, `--primary`, …) diisi dari token semantic — lihat [Theming](/design-system/getting-started/theming).

## Cara pakai di desain (Figma)

1. Buat/aktifkan library token (warna, teks, spacing) sesuai nilai di [Foundations](/design-system/foundations).
2. Selalu bind warna & jarak ke variable/layer style — jangan nilai mentah. Dengan begitu ganti tema = ganti variable.
3. Mockup baru memakai komponen dari library; komponen baru didokumentasikan di sini sebelum dipakai dua kali.

## Struktur dokumentasi

```text
design-system/
├── getting-started/   filosofi, cara pakai, theming per klien
├── foundations/       design tokens, colour, typography, spacing,
│                      border, layer, motion, layout
├── components/        1 halaman per komponen (10 komponen inti)
├── blocks/            hero, cta, feature, form, stats
└── templates/         landing, katalog, detail produk
```

Halaman komponen nanti mengikuti kerangka seragam ala SGDS: **Purpose → Anatomy → Configuration → Tokens used → Usage → Best practices → Accessibility**.
