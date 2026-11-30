# Design tokens

Token adalah nilai visual bernama — jembatan antara desain dan kode. Di sistem ini seluruh token memakai prefix `--ds-*` dan disusun dalam [3 layer](/design-system/getting-started/theming): **primitive → semantic → component**.

## Aturan pemakaian

1. Desain & kode **tidak pernah memakai nilai mentah** (hex, px, nama font) — selalu token.
2. Komponen hanya membaca **semantic** (atau component), bukan primitive.
3. Tema klien = override **semantic** layer.
4. Butuh nilai baru? Tambahkan sebagai token di layer yang tepat dulu, dokumentasikan di sini, baru dipakai.

## Daftar token per kategori

### Colour (primitive)

```css
--ds-gray-000 … --ds-gray-1100   /* neutral 12 langkah */
--ds-brand-100 … --ds-brand-900  /* brand utama (default: merah SGDS) */
--ds-green-100/600/700           /* success */
--ds-yellow-100/200/600          /* warning */
--ds-red-100/600/700             /* danger */
--ds-blue-600/700                /* info & link */
```

Nilai lengkap & kontras: [Colour](/design-system/foundations/colour).

### Colour (semantic)

```css
--ds-bg-default · --ds-bg-alternate
--ds-surface-default · --ds-surface-raised
--ds-color-default · --ds-color-subtle · --ds-color-muted · --ds-color-inverse
--ds-border-color-default · --ds-border-color-emphasis · --ds-border-color-muted
--ds-primary-surface-default · --ds-primary-surface-emphasis
--ds-primary-bg-muted · --ds-primary-color-default
--ds-link-color-default · --ds-link-color-emphasis
--ds-success-surface-muted · --ds-success-color-default
--ds-warning-bg-default · --ds-warning-surface-muted · --ds-warning-color-default
--ds-danger-surface-muted · --ds-danger-color-default
```

### Typography

```css
--ds-font-family        /* "Inter", system-ui, sans-serif */
--ds-font-weight-light/regular/medium/semibold/bold   /* 300/400/500/600/700 */
--ds-text-xs … --ds-text-5xl      /* ukuran: 12 → 48 */
--ds-leading-xs … --ds-leading-5xl /* line-height per ukuran */
```

### Spacing (4-point)

```css
--ds-space-2 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 · 64 · 96 · 128   /* px */
```

### Border & radius

```css
--ds-border-width-default: 1px · --ds-border-width-medium: 2px · --ds-border-width-strong: 4px
--ds-radius-compact: 4px · --ds-radius-standard: 8px
--ds-radius-expressive: 16px · --ds-radius-full: 9999px
```

### Layer (shadow)

```css
--ds-shadow-sm · --ds-shadow-md · --ds-shadow-lg · --ds-shadow-xl
--ds-shadow-glass · --ds-shadow-glass-lg        /* varian glassmorphism */
```

### Motion

```css
--ds-duration-fast: 150ms · --ds-duration-base: 250ms · --ds-duration-slow: 400ms
--ds-ease-standard: cubic-bezier(0.2, 0, 0, 1) · --ds-ease-emphasized: cubic-bezier(0.3, 0, 0, 1)
```

### Layout

```css
--ds-container-max: 1280px
--ds-breakpoint-sm/md/lg/xl/2xl   /* 640/768/1024/1280/1536 px */
--ds-grid-gutter: 24px
```

## Mapping ke Tailwind v4 & shadcn

<table>
<thead>
  <tr>
    <th>
      Token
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
        --ds-shadow-md
      </code>
    </td>
    
    <td>
      <code>
        --shadow-md
      </code>
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-*
      </code>
    </td>
    
    <td>
      bawaan Tailwind (<code>
        4
      </code>
      
       = 16px, dst.)
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

Skala spacing Tailwind berbasis 4px sehingga `--ds-space-16` = `space-4` — mapping-nya natural.

## Penamaan

`--ds-<kategori>-<varian>-<state>` — contoh: `--ds-primary-surface-emphasis` (warna surface brand untuk state emphasis). Konsistensi penamaan membuat token bisa ditebak tanpa menghafal.
