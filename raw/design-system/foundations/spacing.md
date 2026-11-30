# spacing

Seluruh jarak di sistem ini memakai **skala 4-point** — setiap langkah kelipatan 2/4 px sehingga layout selalu rapi di grid. Nilai ini identik dengan skala Tailwind bawaan sehingga mapping-nya natural.

## Skala

<table>
<thead>
  <tr>
    <th>
      Token
    </th>
    
    <th>
      Nilai
    </th>
    
    <th>
      Tailwind
    </th>
    
    <th>
      Pemakaian umum
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        --ds-space-2
      </code>
    </td>
    
    <td>
      2px
    </td>
    
    <td>
      <code>
        space-0.5
      </code>
    </td>
    
    <td>
      jarak ikon-teks, border ganda
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-4
      </code>
    </td>
    
    <td>
      4px
    </td>
    
    <td>
      <code>
        space-1
      </code>
    </td>
    
    <td>
      komponen padat (badge, chip)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-8
      </code>
    </td>
    
    <td>
      8px
    </td>
    
    <td>
      <code>
        space-2
      </code>
    </td>
    
    <td>
      gap antarelemen kecil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-12
      </code>
    </td>
    
    <td>
      12px
    </td>
    
    <td>
      <code>
        space-3
      </code>
    </td>
    
    <td>
      padding input & tombol
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-16
      </code>
    </td>
    
    <td>
      16px
    </td>
    
    <td>
      <code>
        space-4
      </code>
    </td>
    
    <td>
      padding card, gap standar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-20
      </code>
    </td>
    
    <td>
      20px
    </td>
    
    <td>
      <code>
        space-5
      </code>
    </td>
    
    <td>
      padding panel
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-24
      </code>
    </td>
    
    <td>
      24px
    </td>
    
    <td>
      <code>
        space-6
      </code>
    </td>
    
    <td>
      antarkartu, gutter
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-32
      </code>
    </td>
    
    <td>
      32px
    </td>
    
    <td>
      <code>
        space-8
      </code>
    </td>
    
    <td>
      antarseksi kecil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-48
      </code>
    </td>
    
    <td>
      48px
    </td>
    
    <td>
      <code>
        space-12
      </code>
    </td>
    
    <td>
      antarseksi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-64
      </code>
    </td>
    
    <td>
      64px
    </td>
    
    <td>
      <code>
        space-16
      </code>
    </td>
    
    <td>
      antarseksi besar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-96
      </code>
    </td>
    
    <td>
      96px
    </td>
    
    <td>
      <code>
        space-24
      </code>
    </td>
    
    <td>
      jarak hero/section landing
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-space-128
      </code>
    </td>
    
    <td>
      128px
    </td>
    
    <td>
      <code>
        space-32
      </code>
    </td>
    
    <td>
      jarak ekstrem (jarang)
    </td>
  </tr>
</tbody>
</table>

## Aturan

1. **Jarak antar elemen selalu lebih kecil dari jarak antar grup** — prinsip proximity: `gap-2` di dalam form group, `gap-6` antar group.
2. Pola yang dipakai berulang:

  - Padding komponen kecil (badge/chip): `space-4 … space-8`
  - Padding komponen standar (tombol, input): `space-12 … space-16`
  - Padding card/panel: `space-16 … space-24`
  - Antarseksi halaman: `space-32 … space-64` (mobile) hingga `space-96` (desktop)
3. Jangan memakai nilai di luar skala (mis. 13px, 18px). Jika tampak kurang pas, pilih langkah terdekat — konsistensi lebih berharga dari presisi 1 px.
4. Penyesuaian tema klien: preferensi *kepadatan* diekspresikan lewat spacing komponen (compact = langkah lebih kecil), bukan skala baru.

## Mapping ke Tailwind v4

Skala ini memang dibuat sejajar Tailwind: `--ds-space-16` = `p-4` / `gap-4` / `m-4`. Utility bawaan sudah cukup — token `--ds-space-*` dipakai saat menulis CSS kustom atau token komponen.

```css
.glass-card {
  padding: var(--ds-space-24);
  display: flex;
  gap: var(--ds-space-16);
}
```

## Aksesibilitas

- Target sentuh (tombol, link di mobile) minimal **44×44 px** — diwujudkan dengan padding, bukan memperkecil font.
- Jarak antar target interaktif minimal `--ds-space-8` untuk menghindari salah tekan.
