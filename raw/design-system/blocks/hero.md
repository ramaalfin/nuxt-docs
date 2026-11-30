# Hero

Bagian pertama yang dilihat pengunjung: judul kuat, penjelasan singkat, dan aksi utama.

## Purpose

1. **Menjawab "ini apa"** dalam 5 detik pertama.
2. **Mengarahkan aksi** — satu aksi utama + satu aksi sekunder.
3. **Menampilkan produk/suasana** lewat media di varian split.

## Variants

<ds-hero-demo>
<table>
<thead>
  <tr>
    <th>
      Variant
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
        split
      </code>
      
       (8:4)
    </td>
    
    <td>
      landing produk — teks + foto hero
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        center
      </code>
    </td>
    
    <td>
      pesan tunggal, halaman kampanye, section kosong
    </td>
  </tr>
</tbody>
</table>

```html
<section class="ds-hero">
  <div class="ds-hero__grid">
    <div>
      <p class="ds-block__eyebrow">Custom order</p>
      <h2 class="ds-hero__title">Meja &amp; kursi kayu solid untuk ruang Anda</h2>
      <p class="ds-hero__text">Dibuat sesuai ukuran dan kebutuhan…</p>
      <div class="ds-hero__actions">
        <button class="ds-btn ds-btn--primary ds-btn--lg">Lihat katalog</button>
        <button class="ds-btn ds-btn--outline ds-btn--lg">Konsultasi</button>
      </div>
    </div>
    <div class="ds-hero__media" role="img" aria-label="Foto produk"></div>
  </div>
</section>
```

Varian center: tambahkan kelas `ds-hero--center` pada `ds-hero` dan hilangkan `ds-hero__grid`/media.

## Structure — Design tokens used

`--ds-text-4xl` (judul), `--ds-text-lg` (teks), `--ds-space-96` (padding), `--ds-brand-200/400` (media placeholder), `--ds-radius-expressive` (media).

## Best practices

1. Judul maksimal 2 baris — jika lebih, pesannya belum tajam.
2. Satu aksi utama (primary) + maksimal satu aksi sekunder.
3. Media = foto produk/suasana nyata saat produksi (placeholder hanya untuk preview).
4. Eyebrow opsional untuk konteks ("Custom order", "Sejak 2011").

## Accessibility

- Media placeholder memakai `role="img"` + `aria-label` — foto asli memakai `alt` deskriptif.
- Judul hero = heading tertinggi halaman (h1 di landing, h2 jika di dalam section).
- Aksi memakai [Button](/design-system/components/button) — fokus keyboard mengikuti urutan DOM.

</ds-hero-demo>
