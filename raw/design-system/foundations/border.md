# Border

Border dan radius menentukan *karakter bentuk* sebuah tema: tegas (radius kecil) atau lembut (radius besar). Keduanya di-token agar bisa diatur per klien tanpa menyentuh komponen.

## Lebar garis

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
      Pemakaian
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        --ds-border-width-default
      </code>
    </td>
    
    <td>
      1px
    </td>
    
    <td>
      border standar (input, card, divider)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-border-width-medium
      </code>
    </td>
    
    <td>
      2px
    </td>
    
    <td>
      penekanan (focus state, tab aktif)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-border-width-strong
      </code>
    </td>
    
    <td>
      4px
    </td>
    
    <td>
      aksen kuat (accent bar, alert sisi kiri)
    </td>
  </tr>
</tbody>
</table>

Warna border mengikuti token semantic: `--ds-border-color-default/emphasis/muted` (lihat [Colour](/design-system/foundations/colour)).

## Radius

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
      Pemakaian
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        --ds-radius-compact
      </code>
    </td>
    
    <td>
      4px
    </td>
    
    <td>
      badge, chip, elemen kecil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-radius-standard
      </code>
    </td>
    
    <td>
      8px
    </td>
    
    <td>
      tombol, input, card (default tema)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-radius-expressive
      </code>
    </td>
    
    <td>
      16px
    </td>
    
    <td>
      card hero, panel lembut
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-radius-full
      </code>
    </td>
    
    <td>
      9999px
    </td>
    
    <td>
      pill, avatar, toggle
    </td>
  </tr>
</tbody>
</table>

## Aturan

1. Satu tema memakai **satu radius utama** (`--ds-radius-standard`) — varian lain hanya untuk hierarki (compact untuk elemen kecil, expressive untuk sorotan).
2. Radius sudut dalam mengikuti radius luar dikurangi padding — konsistensi "konsentris" membuat card terasa rapi.
3. Karakter tema klien diekspresikan di sini: brand tegas → `radius-compact` sebagai standar; brand ramah → `radius-expressive` (seperti web-katalog yang memakai radius besar + glass).

## Mapping ke Tailwind v4 & shadcn

```css
@theme {
  --radius-sm: var(--ds-radius-compact);    /* rounded-sm */
  --radius-lg: var(--ds-radius-standard);   /* rounded-lg */
  --radius-xl: var(--ds-radius-expressive); /* rounded-xl */
  --radius-full: var(--ds-radius-full);     /* rounded-full */
}
```

shadcn: `--radius` = `var(--ds-radius-standard)` (di web-katalog di-override jadi `0.75rem` sebagai karakter tema).

## Aksesibilitas

- Fokus keyboard memakai outline (`--ds-border-width-medium` + warna link emphasis) yang **tidak boleh terpotong** oleh `overflow: hidden` — sisakan ruang atau pakai `outline-offset`.
- Radius besar tidak boleh memotong konten: pastikan teks di dalam pill/card tetap punya padding cukup.
