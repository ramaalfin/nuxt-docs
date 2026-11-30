# Instalasi design system

Design system ini berupa **CSS token + komponen berbasis kelas** — tanpa dependensi, bisa dipasang di proyek Nuxt (atau plain HTML) dalam beberapa menit.

## 1. Salin aset

Salin folder `app/assets/css/ds/` dari repo ini ke proyek Anda (mis. `assets/css/ds/`):

```text
ds/
├── tokens.css       ← design tokens (primitive + semantic)
├── components.css   ← komponen (.ds-btn, .ds-input, …)
└── blocks.css       ← blocks (.ds-hero, .ds-cta-band, …)
```

## 2. Impor ke CSS utama

```css
/* assets/css/main.css */
@import './ds/tokens.css';
@import './ds/components.css';
@import './ds/blocks.css';
```

Di proyek Tailwind v4 (seperti web-katalog), impor setelah `@import "tailwindcss"`.

## 3. Mapping ke Tailwind (opsional)

Agar token bisa dipakai sebagai utility class Tailwind:

```css
@theme {
  --font-sans: var(--ds-font-family);
  --color-background: var(--ds-bg-default);
  --color-foreground: var(--ds-color-default);
  --color-primary-600: var(--ds-primary-surface-default);
  --color-border: var(--ds-border-color-muted);
  --radius-lg: var(--ds-radius-standard);
}
```

Untuk shadcn-vue: isi variabel shadcn (`--background`, `--primary`, `--radius`, dst.) dari token semantic — detail di [Theming](/design-system/getting-started/theming).

## 4. Font

Token default memakai **Inter** dengan fallback `system-ui`. Muat font-nya (self-hosted lebih baik), atau ganti `--ds-font-family` lewat tema klien.

## 5. Aktifkan tema klien (opsional)

```html
<html data-theme="wood">
```

Lalu definisikan override semantic-nya — contoh lengkap di [Theming](/design-system/getting-started/theming).

## Cepat: cek instalasi

```html
<button class="ds-btn ds-btn--primary">Tombol</button>
```

Jika tombolnya merah (brand default) dengan radius 8px — instalasi sudah benar.

Langkah berikutnya: [Panduan dokumentasi](/getting-started/usage) atau langsung pakai [Templates](/design-system/templates).
