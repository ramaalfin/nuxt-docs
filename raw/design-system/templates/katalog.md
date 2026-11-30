# Template: Katalog

Halaman daftar produk — tempat pengunjung membandingkan dan memilih. Jantung setiap web katalog klien.

## Anatomy (urutan section)

1. **Navbar** — dengan halaman aktif ditandai
2. **Page header** — judul halaman + deskripsi singkat (`ds-block__eyebrow` + `ds-block__title`)
3. **Filter** — badge kategori yang bisa diklik (varian lanjutan: [Filter sidebar](#) menyusul)
4. **Product grid** — kartu produk responsif (`.ds-product-grid` + `.ds-product-card`)
5. **Footer** — minimal

## Preview

<ds-template-katalog-demo>

## Struktur ringkas

```html
<nav class="ds-navbar">…</nav>
<section class="ds-block">
  <div class="ds-block__inner">
    <p class="ds-block__eyebrow">Katalog</p>
    <h2 class="ds-block__title">Meja &amp; kursi kayu solid</h2>
  </div>
</section>
<section class="ds-block">
  <div class="ds-block__inner">
    <div class="ds-product-grid">
      <article class="ds-product-card">
        <div class="ds-product-card__media" role="img" aria-label="Foto produk"></div>
        <div class="ds-product-card__body">
          <h3 class="ds-product-card__name">Meja Bar Jati</h3>
          <p class="ds-product-card__price">Mulai Rp 2.450.000</p>
        </div>
      </article>
    </div>
  </div>
</section>
```

## Kartu produk (`.ds-product-card`)

<table>
<thead>
  <tr>
    <th>
      Bagian
    </th>
    
    <th>
      Isi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Media
    </td>
    
    <td>
      foto produk (aspek 4:3)
    </td>
  </tr>
  
  <tr>
    <td>
      Badge row
    </td>
    
    <td>
      kategori (<a href="/design-system/components/badge">
        Badge
      </a>
      
      ) + status stok
    </td>
  </tr>
  
  <tr>
    <td>
      Nama
    </td>
    
    <td>
      judul produk (tautan ke detail)
    </td>
  </tr>
  
  <tr>
    <td>
      Harga
    </td>
    
    <td>
      "Mulai Rp …" untuk produk custom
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
      Kategori filter
    </td>
    
    <td>
      ✅ sesuai taksonomi klien
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Produk (nama, harga, foto, stok)
    </td>
    
    <td>
      ✅ dari data
    </td>
    
    <td>
      —
    </td>
  </tr>
  
  <tr>
    <td>
      Jumlah kolom grid
    </td>
    
    <td>
      sesuaikan (auto-fill 15rem)
    </td>
    
    <td>
      —
    </td>
  </tr>
</tbody>
</table>

## Best practices

1. **Urutkan default**: terbaru / terlaris dulu — jangan abjad kecuali diminta.
2. Badge stok konsisten (Tersedia/Stok terbatas/Habis) — mempercepat pemindaian.
3. Harga tampil di grid ("Mulai Rp …") untuk produk custom — menyaring calon klien yang tidak cocok budget.
4. 8–12 produk per halaman + pagination (komponen menyusul) lebih baik daripada scroll tak berujung.

## Accessibility

- Setiap kartu = `<article>` dengan judul; seluruh kartu bisa diklik lewat link nama produk yang nyata.
- Media produk `role="img"` + label (di produksi: `alt` nama produk).
- Filter badge versi interaktif harus memakai `<button>` dengan `aria-pressed` (varian menyusul).

</ds-template-katalog-demo>
