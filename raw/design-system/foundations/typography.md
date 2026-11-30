# Typography

Tipografi sistem memakai **Inter** sebagai font utama — netral, profesional, terbaca baik di ukuran kecil maupun besar. Tema klien boleh mengganti `--ds-font-family` (contoh: web-katalog memakai Poppins), tapi skala & bobot tetap dipakai.

## Keluarga huruf

```css
--ds-font-family: "Inter", system-ui, sans-serif;
```

Aturan:

1. Maksimal **2 keluarga huruf** per tema (opsional: display untuk heading, body untuk teks).
2. Selalu sediakan fallback `system-ui, sans-serif`.
3. Font klien dimuat self-hosted bila memungkinkan (performa + privasi).

## Skala ukuran & line-height

<table>
<thead>
  <tr>
    <th>
      Token
    </th>
    
    <th>
      Ukuran
    </th>
    
    <th>
      Line-height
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
        --ds-text-xs
      </code>
    </td>
    
    <td>
      12px
    </td>
    
    <td>
      16px
    </td>
    
    <td>
      caption, label tabel, badge
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-text-sm
      </code>
    </td>
    
    <td>
      14px
    </td>
    
    <td>
      20px
    </td>
    
    <td>
      teks sekunder, input, tombol
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-text-base
      </code>
    </td>
    
    <td>
      16px
    </td>
    
    <td>
      24px
    </td>
    
    <td>
      body default
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-text-lg
      </code>
    </td>
    
    <td>
      18px
    </td>
    
    <td>
      28px
    </td>
    
    <td>
      body besar, lead paragraph
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-text-xl
      </code>
    </td>
    
    <td>
      20px
    </td>
    
    <td>
      28px
    </td>
    
    <td>
      heading kecil, card title
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-text-2xl
      </code>
    </td>
    
    <td>
      24px
    </td>
    
    <td>
      32px
    </td>
    
    <td>
      heading seksi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-text-3xl
      </code>
    </td>
    
    <td>
      30px
    </td>
    
    <td>
      38px
    </td>
    
    <td>
      heading halaman
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-text-4xl
      </code>
    </td>
    
    <td>
      36px
    </td>
    
    <td>
      44px
    </td>
    
    <td>
      judul hero
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-text-5xl
      </code>
    </td>
    
    <td>
      48px
    </td>
    
    <td>
      56px
    </td>
    
    <td>
      hero angka/statistik
    </td>
  </tr>
</tbody>
</table>

Line-height mengikuti token terkait (`--ds-leading-*`) — jangan di-set manual per elemen.

## Bobot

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
        --ds-font-weight-light
      </code>
    </td>
    
    <td>
      300
    </td>
    
    <td>
      jarang — teks display besar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-font-weight-regular
      </code>
    </td>
    
    <td>
      400
    </td>
    
    <td>
      body
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-font-weight-medium
      </code>
    </td>
    
    <td>
      500
    </td>
    
    <td>
      label, tombol, navigasi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-font-weight-semibold
      </code>
    </td>
    
    <td>
      600
    </td>
    
    <td>
      heading, penekanan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-font-weight-bold
      </code>
    </td>
    
    <td>
      700
    </td>
    
    <td>
      judul kuat (hemat pakai)
    </td>
  </tr>
</tbody>
</table>

Aturan: hierarki dibentuk oleh **ukuran + bobot + warna** (`color-default` vs `color-subtle`), bukan dengan menambah font baru.

## Mapping ke Tailwind v4

```css
@theme {
  --font-sans: var(--ds-font-family);
  --text-base: var(--ds-text-base);      /* 16px */
  --text-base--line-height: var(--ds-leading-base); /* 24px */
}
```

Kelas bawaan Tailwind (`text-base`, `font-semibold`, `leading-relaxed`) sejajar dengan skala ini — `text-sm`=14, `text-base`=16, `text-lg`=18, `text-xl`=20, `text-2xl`=24, `text-3xl`=30, `text-4xl`=36, `text-5xl`=48.

## Aksesibilitas

1. Ukuran body minimum **16px** untuk paragraf panjang; 14px hanya untuk teks sekunder.
2. Panjang baris ideal **45–75 karakter** (atur lebar kontainer, bukan ukuran font).
3. Jangan pakai bobot 300 untuk teks ≤ 16px (terlalu tipis di layar murah).
4. Hierarki heading harus runtut (h1 → h2 → h3) untuk screen reader.
