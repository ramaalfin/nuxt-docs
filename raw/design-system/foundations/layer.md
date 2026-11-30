# Layer

"Layer" menjawab pertanyaan: *elemen mana yang berada di atas elemen lain?* Di sistem ini kedalaman dibangun dengan **shadow/elevation** yang ter-token, plus varian glass untuk tema yang menginginkannya.

## Elevation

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
        --ds-shadow-sm
      </code>
    </td>
    
    <td>
      <code>
        0 1px 2px rgba(0,0,0,.06)
      </code>
    </td>
    
    <td>
      kartu datar, chip terangkat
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
        0 4px 8px rgba(0,0,0,.08)
      </code>
    </td>
    
    <td>
      dropdown, card hover
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-shadow-lg
      </code>
    </td>
    
    <td>
      <code>
        0 8px 24px rgba(0,0,0,.12)
      </code>
    </td>
    
    <td>
      modal, drawer, popover
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-shadow-xl
      </code>
    </td>
    
    <td>
      <code>
        0 16px 48px rgba(0,0,0,.16)
      </code>
    </td>
    
    <td>
      dialog fokus, elemen hero
    </td>
  </tr>
</tbody>
</table>

Aturan pemakaian:

1. **Level = peran interaktif**: datar (tanpa shadow) → sm (bisa diklik) → md (hover) → lg (overlay di atas halaman).
2. Jangan menumpuk shadow berbeda dalam satu komposisi — pilih satu level per elemen.
3. Overlay (modal/drawer) selalu `lg`/`xl` + backdrop redup agar hierarki jelas.

## Varian glass (glassmorphism)

Untuk tema yang memakai efek kaca (studi kasus: web-katalog), tersedia varian khusus:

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
        --ds-shadow-glass
      </code>
    </td>
    
    <td>
      <code>
        0 8px 32px rgba(31,38,135,.15)
      </code>
    </td>
    
    <td>
      card glass standar
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-shadow-glass-lg
      </code>
    </td>
    
    <td>
      <code>
        0 8px 32px rgba(31,38,135,.25)
      </code>
    </td>
    
    <td>
      card glass sorotan
    </td>
  </tr>
</tbody>
</table>

Resep glass lengkap (dipakai bersama):

```css
.glass {
  background: rgba(255, 255, 255, 0.12);   /* surface transparan */
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: var(--ds-shadow-glass);
  border-radius: var(--ds-radius-expressive);
}
```

Glass adalah **karakter tema**, bukan default global — efek blur membebani performa rendering dan bisa mengurangi keterbacaan teks bila kontrasnya kurang.

## Mapping ke Tailwind v4 & shadcn

```css
@theme {
  --shadow-sm: var(--ds-shadow-sm);
  --shadow-md: var(--ds-shadow-md);
  --shadow-lg: var(--ds-shadow-lg);
  --shadow-xl: var(--ds-shadow-xl);
}
```

shadcn tidak memiliki slot shadow bawaan — pakai `shadow-md` dll. setelah pemetaan di atas.

## Aksesibilitas

1. Shadow tidak boleh menjadi **satu-satunya** penanda interaktivitas — padukan dengan perubahan warna/hover state.
2. Elemen dengan glass **wajib** memenuhi kontras teks minimum (4.5:1) terhadap konten di belakangnya — uji di background terburuk, bukan terbaik.
3. Hormati `prefers-reduced-motion`: transisi shadow cukup di-nonaktifkan, nilainya tetap.
