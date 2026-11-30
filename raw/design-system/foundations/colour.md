# Colour

Warna di sistem ini tersusun dua tingkat: **palet mentah** (primitive) dan **token semantic** yang merujuknya. UI tidak pernah memakai palet mentah langsung.

## Palet neutral (gray)

12 langkah dari putih ke hitam — dipakai untuk teks, surface, dan border:

<table>
<thead>
  <tr>
    <th>
      Token
    </th>
    
    <th>
      Hex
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
        --ds-gray-000
      </code>
    </td>
    
    <td>
      <code>
        #FFFFFF
      </code>
    </td>
    
    <td>
      background default, surface
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-50
      </code>
    </td>
    
    <td>
      <code>
        #F7F7F7
      </code>
    </td>
    
    <td>
      background alternate
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-100
      </code>
    </td>
    
    <td>
      <code>
        #F3F3F3
      </code>
    </td>
    
    <td>
      surface raised
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-200
      </code>
    </td>
    
    <td>
      <code>
        #DFDFDF
      </code>
    </td>
    
    <td>
      border muted
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-300
      </code>
    </td>
    
    <td>
      <code>
        #C6C6C6
      </code>
    </td>
    
    <td>
      teks muted (di atas gelap), disabled
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-400
      </code>
    </td>
    
    <td>
      <code>
        #A5A5A5
      </code>
    </td>
    
    <td>
      ikon sekunder
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-500
      </code>
    </td>
    
    <td>
      <code>
        #868686
      </code>
    </td>
    
    <td>
      border default
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-600
      </code>
    </td>
    
    <td>
      <code>
        #6B6B6B
      </code>
    </td>
    
    <td>
      placeholder
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-700
      </code>
    </td>
    
    <td>
      <code>
        #525252
      </code>
    </td>
    
    <td>
      teks subtle
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-800
      </code>
    </td>
    
    <td>
      <code>
        #3B3B3B
      </code>
    </td>
    
    <td>
      border emphasis
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-900
      </code>
    </td>
    
    <td>
      <code>
        #2A2A2A
      </code>
    </td>
    
    <td>
      teks heading
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-1000
      </code>
    </td>
    
    <td>
      <code>
        #1A1A1A
      </code>
    </td>
    
    <td>
      teks default
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-gray-1100
      </code>
    </td>
    
    <td>
      <code>
        #0E0E0E
      </code>
    </td>
    
    <td>
      background gelap ekstrem
    </td>
  </tr>
</tbody>
</table>

## Palet brand (default)

Default theme memakai merah SGDS sebagai penghormatan pada sumber inspirasi — **bukan keharusan**: tiap klien menggantinya lewat override semantic ([Theming](/design-system/getting-started/theming)).

<table>
<thead>
  <tr>
    <th>
      Token
    </th>
    
    <th>
      Hex
    </th>
    
    <th>
      
    </th>
    
    <th>
      Token
    </th>
    
    <th>
      Hex
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        --ds-brand-100
      </code>
    </td>
    
    <td>
      <code>
        #FEF0F1
      </code>
    </td>
    
    <td>
      
    </td>
    
    <td>
      <code>
        --ds-brand-600
      </code>
    </td>
    
    <td>
      <code>
        #CB2B33
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-brand-200
      </code>
    </td>
    
    <td>
      <code>
        #FDD6D8
      </code>
    </td>
    
    <td>
      
    </td>
    
    <td>
      <code>
        --ds-brand-700
      </code>
    </td>
    
    <td>
      <code>
        #9E2127
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-brand-300
      </code>
    </td>
    
    <td>
      <code>
        #FBADB1
      </code>
    </td>
    
    <td>
      
    </td>
    
    <td>
      <code>
        --ds-brand-800
      </code>
    </td>
    
    <td>
      <code>
        #76191E
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-brand-400
      </code>
    </td>
    
    <td>
      <code>
        #F88289
      </code>
    </td>
    
    <td>
      
    </td>
    
    <td>
      <code>
        --ds-brand-900
      </code>
    </td>
    
    <td>
      <code>
        #531115
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-brand-500
      </code>
    </td>
    
    <td>
      <code>
        #F5424B
      </code>
    </td>
    
    <td>
      
    </td>
    
    <td>
      
    </td>
    
    <td>
      
    </td>
  </tr>
</tbody>
</table>

## Palet status

<table>
<thead>
  <tr>
    <th>
      Peran
    </th>
    
    <th>
      Token (bg muted / text)
    </th>
    
    <th>
      Hex
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Success
    </td>
    
    <td>
      <code>
        --ds-green-100
      </code>
      
       / <code>
        --ds-green-600
      </code>
      
       / <code>
        --ds-green-700
      </code>
    </td>
    
    <td>
      <code>
        #E3F9ED
      </code>
      
       / <code>
        #0E7C3D
      </code>
      
       / <code>
        #0B5E2F
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Warning
    </td>
    
    <td>
      <code>
        --ds-yellow-100
      </code>
      
       / <code>
        --ds-yellow-200
      </code>
      
       / <code>
        --ds-yellow-600
      </code>
    </td>
    
    <td>
      <code>
        #FEF2C2
      </code>
      
       / <code>
        #FCD32B
      </code>
      
       / <code>
        #7A6210
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Danger
    </td>
    
    <td>
      <code>
        --ds-red-100
      </code>
      
       / <code>
        --ds-red-600
      </code>
      
       / <code>
        --ds-red-700
      </code>
    </td>
    
    <td>
      <code>
        #FCF1F1
      </code>
      
       / <code>
        #CF2323
      </code>
      
       / <code>
        #A11B1B
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Info / link
    </td>
    
    <td>
      <code>
        --ds-blue-600
      </code>
      
       / <code>
        --ds-blue-700
      </code>
    </td>
    
    <td>
      <code>
        #0269D0
      </code>
      
       / <code>
        #0151A0
      </code>
    </td>
  </tr>
</tbody>
</table>

Catatan: palet warning diturunkan dari base `#FCD32B` (kuning terang) — `yellow-200` = base-nya, `yellow-100` = tint untuk surface badge, `yellow-600` = versi gelap agar teks di atas `yellow-100` lolos kontras WCAG AA (± 5.2:1).

## Token semantic

Inilah yang dipakai komponen. Setiap token merujuk palet mentah sehingga tema bisa mengalihkannya:

<table>
<thead>
  <tr>
    <th>
      Token
    </th>
    
    <th>
      Default merujuk
    </th>
    
    <th>
      Peran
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
      gray-000
    </td>
    
    <td>
      background halaman
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-bg-alternate
      </code>
    </td>
    
    <td>
      gray-50
    </td>
    
    <td>
      background seksi selang-seling
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-surface-default
      </code>
    </td>
    
    <td>
      gray-000
    </td>
    
    <td>
      card, panel
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-surface-raised
      </code>
    </td>
    
    <td>
      gray-100
    </td>
    
    <td>
      panel terangkat
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-color-default
      </code>
    </td>
    
    <td>
      gray-1000
    </td>
    
    <td>
      teks utama
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-color-subtle
      </code>
    </td>
    
    <td>
      gray-700
    </td>
    
    <td>
      teks sekunder
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-color-muted
      </code>
    </td>
    
    <td>
      gray-300
    </td>
    
    <td>
      teks/nonaktif redup
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-color-inverse
      </code>
    </td>
    
    <td>
      gray-100
    </td>
    
    <td>
      teks di atas gelap
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-border-color-default
      </code>
    </td>
    
    <td>
      gray-500
    </td>
    
    <td>
      border standar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-border-color-emphasis
      </code>
    </td>
    
    <td>
      gray-800
    </td>
    
    <td>
      border kuat
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-border-color-muted
      </code>
    </td>
    
    <td>
      gray-200
    </td>
    
    <td>
      border halus
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-primary-surface-default
      </code>
    </td>
    
    <td>
      brand-600
    </td>
    
    <td>
      tombol utama
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-primary-surface-emphasis
      </code>
    </td>
    
    <td>
      brand-700
    </td>
    
    <td>
      hover/active utama
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-primary-bg-muted
      </code>
    </td>
    
    <td>
      brand-100
    </td>
    
    <td>
      background brand redup
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-primary-color-default
      </code>
    </td>
    
    <td>
      brand-600
    </td>
    
    <td>
      teks/ikon brand
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-link-color-default
      </code>
    </td>
    
    <td>
      blue-600
    </td>
    
    <td>
      tautan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-link-color-emphasis
      </code>
    </td>
    
    <td>
      blue-700
    </td>
    
    <td>
      tautan hover
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-success-*
      </code>
      
       / <code>
        --ds-warning-*
      </code>
      
       / <code>
        --ds-danger-*
      </code>
    </td>
    
    <td>
      palet status
    </td>
    
    <td>
      feedback
    </td>
  </tr>
</tbody>
</table>

## Aturan & aksesibilitas

1. **Kontras minimum WCAG AA**: teks normal ≥ 4.5:1, teks besar ≥ 3:1 terhadap background-nya. Pasangan aman default: `color-default` di `bg-default` (≈ 15:1), `color-subtle` di `bg-default` (≈ 7:1).
2. `--ds-color-muted` hanya untuk elemen dekoratif/non-esensial — jangan untuk informasi penting.
3. Jangan mengandalkan warna semata untuk menyampaikan status — padukan dengan ikon/teks (success/warning/danger selalu punya label).
4. Saat membuat tema klien, uji ulang pasangan teks×background-nya — palet klien bisa jadi tidak kontras dengan skala abu standar.
5. Warna fokus keyboard mengikuti `--ds-link-color-emphasis` (biru), kecuali tema menentukan lain.

## CSS

```css
:root {
  /* primitive */
  --ds-gray-000: #FFFFFF;  --ds-gray-50: #F7F7F7;  /* … dst */
  --ds-brand-600: #CB2B33;                          /* … dst */

  /* semantic */
  --ds-bg-default: var(--ds-gray-000);
  --ds-color-default: var(--ds-gray-1000);
  --ds-primary-surface-default: var(--ds-brand-600);
  /* … dst */
}
```
