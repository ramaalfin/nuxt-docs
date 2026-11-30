# Template: Detail produk

Halaman keputusan — semua yang dibutuhkan calon pembeli untuk yakin, lalu satu jalur konversi: WhatsApp CTA.

## Anatomy (urutan section)

1. **Navbar** — dengan halaman aktif ditandai
2. **Breadcrumb** — posisi di katalog (Katalog / Kategori / Produk)
3. **Detail** — grid 2 kolom:

  - kiri: media/galeri produk
  - kanan: badge → judul → deskripsi → harga → spesifikasi → aksi
4. **Footer** — minimal

## Preview

<ds-template-detail-demo>

## Struktur ringkas

```html
<nav class="ds-navbar">…</nav>
<section class="ds-block">
  <div class="ds-block__inner">
    <p><!-- breadcrumb --></p>
  </div>
</section>
<section class="ds-block">
  <div class="ds-block__inner">
    <div class="ds-feature__grid">
      <div class="ds-feature__media" role="img" aria-label="Foto produk"></div>
      <div>
        <div><!-- badge kategori + stok --></div>
        <h2 class="ds-feature__title">Meja Bar Jati</h2>
        <p class="ds-feature__text">Deskripsi…</p>
        <div><!-- panel harga --></div>
        <ul class="ds-feature__list"><!-- spesifikasi --></ul>
        <div class="ds-hero__actions">
          <a class="ds-wa-cta" href="https://wa.me/…">Tanyakan Meja Bar Jati</a>
        </div>
      </div>
    </div>
  </div>
</section>
```

## Elemen kunci

<table>
<thead>
  <tr>
    <th>
      Elemen
    </th>
    
    <th>
      Pola
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Harga
    </td>
    
    <td>
      panel <code>
        --ds-bg-alternate
      </code>
      
      , nilai <code>
        --ds-text-2xl
      </code>
      
       brand
    </td>
  </tr>
  
  <tr>
    <td>
      Spesifikasi
    </td>
    
    <td>
      <code>
        ds-feature__list
      </code>
      
       (material, ukuran, finishing)
    </td>
  </tr>
  
  <tr>
    <td>
      Aksi utama
    </td>
    
    <td>
      <a href="/design-system/components/whatsapp-cta">
        WhatsApp CTA
      </a>
      
       dengan pesan pre-fill produk
    </td>
  </tr>
  
  <tr>
    <td>
      Aksi sekunder
    </td>
    
    <td>
      <a href="/design-system/components/button">
        Button
      </a>
      
       outline ("Minta custom ukuran")
    </td>
  </tr>
</tbody>
</table>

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
      Galeri foto
    </td>
    
    <td>
      ✅ foto nyata per produk
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Spesifikasi
    </td>
    
    <td>
      ✅ sesuai jenis produk klien
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Pesan pre-fill WA
    </td>
    
    <td>
      ✅ template per klien
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

## Best practices

1. **Aksi utama = WhatsApp CTA dengan nama produk di label** ("Tanyakan Meja Bar Jati") — percakapan jadi terarah.
2. Harga "Mulai" untuk custom order + sebutkan faktor yang mempengaruhi (ukuran, finishing).
3. Spesifikasi dalam list pendek — detail panjang jadikan accordion (komponen menyusul).
4. Selalu tampilkan status stok — mengurangi pertanyaan yang tidak perlu.

## Accessibility

- Breadcrumb memakai `<nav aria-label="Breadcrumb">` dengan `aria-current="page"` pada halaman aktif.
- Galeri: `alt` per foto; zoom/galeri lanjutan harus bisa di-keyboard.
- Aksi urut DOM: aksi utama (WA) sebelum aksi sekunder.

</ds-template-detail-demo>
