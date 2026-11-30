# Feature

Menjelaskan satu keunggulan produk/layanan dengan pasangan media + teks: "Dikerjakan oleh pengrajin berpengalaman".

## Purpose

1. **Meyakinkan** — satu klaim keunggulan + bukti visual.
2. **Menyusun narasi** — beberapa feature berurutan = cerita produk (kualitas → proses → garansi).
3. **Menonjolkan detail** — checklist poin yang cepat dipindai.

## Variants

<ds-feature-demo>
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
        image left
      </code>
      
       (default)
    </td>
    
    <td>
      urutan baca alami kiri-kanan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        reverse
      </code>
      
       (image right)
    </td>
    
    <td>
      variasi ritme antarfeature berurutan
    </td>
  </tr>
</tbody>
</table>

```html
<section class="ds-block">
  <div class="ds-block__inner">
    <div class="ds-feature__grid">
      <div class="ds-feature__media" role="img" aria-label="Foto proses produksi"></div>
      <div>
        <h3 class="ds-feature__title">Dikerjakan oleh pengrajin berpengalaman</h3>
        <p class="ds-feature__text">Setiap potong dikerjakan tangan…</p>
        <ul class="ds-feature__list">
          <li>Kayu solid pilihan, bukan olahan</li>
        </ul>
      </div>
    </div>
  </div>
</section>
```

Varian reverse: tambahkan `ds-feature--reverse` pada `ds-feature__grid`.

## Structure — Design tokens used

`--ds-text-2xl` (judul), `--ds-surface-raised`/`--ds-border-color-muted` (media placeholder), `--ds-success-color-default` (centang checklist), `--ds-space-48` (gap grid), `--ds-radius-expressive` (media).

## Best practices

1. Satu klaim per feature — jika ada dua, jadikan dua feature.
2. Checklist 2–4 poin; lebih dari itu → tabel perbandingan.
3. Di halaman dengan 2+ feature, selang-seling default/reverse agar ritme enak dibaca.
4. Media nyata (foto proses/showroom) jauh lebih meyakinkan daripada stok foto.

## Accessibility

- Media placeholder `role="img"` + `aria-label`; foto asli `alt` deskriptif.
- Checklist memakai `<ul>` — centang `::before` murni dekoratif (konten list tetap terbaca).
- Urutan DOM mengikuti urutan baca (media dulu) — varian reverse hanya membalik visual via `order`, jaga agar tidak membingungkan screen reader (atau balik DOM-nya juga di implementasi nyata).

</ds-feature-demo>
