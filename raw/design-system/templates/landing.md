# Template: Landing page

Halaman beranda untuk katalog/company profile klien — satu halaman yang menjawab "ini apa → kenapa percaya → ambil aksi".

## Anatomy (urutan section)

1. **Navbar** — navigasi + CTA ([Navbar](/design-system/components/navbar))
2. **Hero** — judul + aksi + media ([Hero](/design-system/blocks/hero), varian split)
3. **Stats** — angka kepercayaan ([Stats](/design-system/blocks/stats), 4 kolom)
4. **Feature** — keunggulan utama ([Feature](/design-system/blocks/feature))
5. **CTA band** — ajakan penutup ([CTA band](/design-system/blocks/cta))
6. **Footer** — tautan & kontak ([Footer](/design-system/components/footer))

## Preview

<ds-template-landing-demo>

## Struktur ringkas

```html
<nav class="ds-navbar">…</nav>
<section class="ds-hero">…</section>
<section class="ds-block" style="background: var(--ds-bg-alternate);">
  <div class="ds-block__inner"><div class="ds-stats__grid">…</div></div>
</section>
<section class="ds-block">
  <div class="ds-block__inner"><div class="ds-feature__grid">…</div></div>
</section>
<section class="ds-cta-band">…</section>
<footer class="ds-footer">…</footer>
```

(Struktur lengkap per block ada di halaman block-nya masing-masing.)

## Kustomisasi per klien

<table>
<thead>
  <tr>
    <th>
      Elemen
    </th>
    
    <th>
      Diganti
    </th>
    
    <th>
      Ikut tema
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Judul, teks, eyebrow
    </td>
    
    <td>
      ✅ wajib
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Foto hero/feature
    </td>
    
    <td>
      ✅ wajib (foto nyata klien)
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Stats
    </td>
    
    <td>
      ✅ angka nyata
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Warna, font, radius
    </td>
    
    <td>
      —
    </td>
    
    <td>
      ✅ otomatis via theme
    </td>
  </tr>
</tbody>
</table>

## Best practices

1. **Urutan section = urutan meyakinkan**: janji (hero) → bukti (stats) → alasan (feature) → aksi (CTA). Jangan menukar sembarangan.
2. Stats harus angka nyata — jika belum ada, kosongkan section-nya, jangan mengarang.
3. CTA band cukup sekali di landing (sebelum footer).
4. Panjang ideal: cukup dalam 3–4 gulir layar; lebih panjang → tambah feature, bukan paragraf.

## Accessibility

- Satu `h1` di hero; section lain `h2`/`h3` runtut.
- Media placeholder diganti foto dengan `alt` deskriptif di produksi.
- Navigasi memakai `<nav>`, footer `<footer>` — landmark standar sudah terpenuhi otomatis.

</ds-template-landing-demo>
