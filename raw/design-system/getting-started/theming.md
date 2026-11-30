# Theming — satu komponen, banyak identitas klien

Masalah klasik freelance: setiap klien mau identitas berbeda, tapi membangun ulang UI untuk tiap proyek tidak scalable. Solusinya: **token berlapis**. Komponen tidak pernah menyimpan warna/nilai mentah — mereka membaca *token semantic*. Tema klien = override token semantic.

## Arsitektur 3 layer

```text
Layer 1 — PRIMITIVE (global)     skala mentah: --ds-gray-*, --ds-brand-*, --ds-space-*
        ↓ direferensikan oleh
Layer 2 — SEMANTIC (per tema)    peran: --ds-bg-default, --ds-primary-surface-default, …
        ↓ dipetakan ke
Layer 3 — COMPONENT (per proyek) variabel shadcn/Tailwind: --background, --primary, …
```

<table>
<thead>
  <tr>
    <th>
      Layer
    </th>
    
    <th>
      Contoh
    </th>
    
    <th>
      Diubah saat
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Primitive
      </strong>
    </td>
    
    <td>
      <code>
        --ds-gray-800: #3B3B3B
      </code>
    </td>
    
    <td>
      Hampir tidak pernah (sama untuk semua klien)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Semantic
      </strong>
    </td>
    
    <td>
      <code>
        --ds-bg-default: var(--ds-gray-000)
      </code>
    </td>
    
    <td>
      <strong>
        Tiap klien
      </strong>
      
       — inilah titik override tema
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Component
      </strong>
    </td>
    
    <td>
      <code>
        --primary: var(--ds-primary-surface-default)
      </code>
    </td>
    
    <td>
      Per proyek (menyesuaikan library UI yang dipakai)
    </td>
  </tr>
</tbody>
</table>

Aturan emas: **komponen hanya boleh membaca layer semantic** (atau component), tidak pernah primitive langsung. Dengan begitu mengganti tema tidak mengubah satu pun file komponen.

## Override tema per klien

Tema disimpan sebagai blok override pada selector tema (attribute `data-theme` atau scope class):

```css
/* themes/klien-a.css — override SEMANTIC layer saja */
[data-theme='wood'] {
  /* brand: ganti skala primitive klien */
  --ds-brand-500: #b08968;
  --ds-brand-700: #6b4226;

  /* semantic: titik utama kustomisasi */
  --ds-bg-default: #fdf8f3;
  --ds-bg-alternate: #f5e6d3;
  --ds-color-default: #3d2c1e;
  --ds-primary-surface-default: var(--ds-brand-700);
  --ds-primary-color-default: var(--ds-brand-700);

  /* preferensi tipografi & bentuk */
  --ds-font-family: 'Poppins', ui-sans-serif, system-ui, sans-serif;
  --ds-radius-standard: 12px;
}
```

Yang perlu disiapkan per klien (checklist singkat):

1. **Brand palette** — 1 warna utama + gelap/terang (cukup 3–5 nilai, sisanya turunan).
2. **Font** — 1 keluarga huruf (atau 2: display + body).
3. **Karakter bentuk** — radius (tajam vs lembut), kepadatan (compact vs spacious).
4. **Aksen khusus opsional** — mis. warna CTA WhatsApp, aksen sekunder.

## Studi kasus: tema wood-tone (web-katalog)

Implementasi nyata lapisan ini ada di proyek web-katalog (Nuxt 4 + Tailwind v4 + shadcn-vue):

- **Primitive**: palet `wood-50…900`, `accent-*` (kraft), `wa-*` (hijau WhatsApp) — didefinisikan di Tailwind `@theme`.
- **Semantic → component**: variabel shadcn diisi nilai hangat — `--background: 36 33% 97%` (krem), `--primary: 20 40% 33%` (cokelat kayu), `--radius: 0.75rem`, font Poppins.
- **Karakter khas**: glassmorphism (shadow `--shadow-glass`, radius `1.25rem`) — cukup sebagai *accent style* tema, bukan aturan global.

Hasilnya: katalog terasa "kayu & hangat" tanpa komponennya tahu-menahu soal kayu. Ganti seluruh blok di atas → katalog berubah identitas.

## Mapping ke shadcn-vue / Tailwind v4

<table>
<thead>
  <tr>
    <th>
      Token semantic
    </th>
    
    <th>
      Tailwind <code>
        @theme
      </code>
    </th>
    
    <th>
      shadcn
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        --ds-bg-default
      </code>
    </td>
    
    <td>
      <code>
        --color-background
      </code>
    </td>
    
    <td>
      <code>
        --background
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-color-default
      </code>
    </td>
    
    <td>
      <code>
        --color-foreground
      </code>
    </td>
    
    <td>
      <code>
        --foreground
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-primary-surface-default
      </code>
    </td>
    
    <td>
      <code>
        --color-primary-600
      </code>
    </td>
    
    <td>
      <code>
        --primary
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-border-color-muted
      </code>
    </td>
    
    <td>
      <code>
        --color-border
      </code>
    </td>
    
    <td>
      <code>
        --border
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-radius-standard
      </code>
    </td>
    
    <td>
      <code>
        --radius-lg
      </code>
    </td>
    
    <td>
      <code>
        --radius
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-font-family
      </code>
    </td>
    
    <td>
      <code>
        --font-sans
      </code>
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

Catatan shadcn: variabelnya memakai format HSL tanpa `hsl()` (mis. `20 40% 33%`) — konversikan nilai token ke format itu saat memetakan.

## Dark mode

Layer semantic didefinisikan ulang di `.dark` (atau `[data-theme='dark']`), sama seperti override klien — komponen tetap tidak berubah. Prioritas v1: light mode dulu; kontrak token sudah siap menampung dark theme kapan pun.

## Prinsip ringkas

1. Nilai mentah hanya hidup di layer primitive.
2. Komponen membaca semantic — selalu.
3. Tema klien = file override semantic (± 20 baris), bukan fork komponen.
4. Butuh gaya yang tidak ada token-nya? Tambahkan token dulu, baru pakai — jangan hardcode.
