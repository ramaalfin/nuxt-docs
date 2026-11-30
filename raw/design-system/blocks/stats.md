# Stats

Baris angka yang membangun kepercayaan dengan sekali pandang: "500+ produk terkirim", "120 klien puas".

## Purpose

1. **Membangun kredibilitas** — bukti kuantitatif sebelum calon klien membaca detail.
2. **Memecah halaman** — blok ringan di antara section berat.
3. **Menegaskan track record** — angka yang relevan dengan keputusan klien.

## Variants

<ds-stats-demo>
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
      4 kolom
    </td>
    
    <td>
      baris stats penuh di bawah hero
    </td>
  </tr>
  
  <tr>
    <td>
      3 kolom
    </td>
    
    <td>
      versi ringkas, cukup 3 bukti terkuat
    </td>
  </tr>
</tbody>
</table>

```html
<section class="ds-block">
  <div class="ds-block__inner">
    <div class="ds-stats__grid">
      <div class="ds-stat">
        <div class="ds-stat__value">500+</div>
        <div class="ds-stat__label">Produk terkirim</div>
      </div>
      <!-- stat lain… -->
    </div>
  </div>
</section>
```

## Structure — Design tokens used

`--ds-text-4xl` (nilai), `--ds-text-sm` (label), `--ds-primary-color-default` (warna nilai), `--ds-space-24` (gap & padding).

## Best practices

1. **3–4 stat maksimal** — lebih dari itu angkanya tidak terbaca.
2. Angka harus nyata & bisa diverifikasi — stat karangan menghancurkan kepercayaan.
3. Format konsisten: "500+", "15 thn", "4.9/5" — jangan campur gaya.
4. Label singkat dan spesifik ("Produk terkirim", bukan "Pencapaian").

## Accessibility

- Angka dibaca utuh oleh screen reader — hindari memecah "500+" jadi elemen terpisah.
- Warna `--ds-primary-color-default` pada nilai murni dekoratif — maknanya dibawa teksnya.
- Grid `auto-fit` menjaga stats tetap terbaca di layar sempit (turun ke 2 kolom otomatis).

</ds-stats-demo>
