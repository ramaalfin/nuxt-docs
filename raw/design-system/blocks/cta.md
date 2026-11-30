# CTA band

Strip ajakan bertindak yang menonjol di tengah atau bawah halaman: "Siap mewujudkan ruang Anda?".

## Purpose

1. **Mendorong keputusan** di titik akhir pembacaan (bawah halaman, setelah feature).
2. **Menyediakan jalur kontak** tanpa mengganggu konten utama.
3. **Memecah ritme** halaman panjang dengan blok warna brand.

## Variants

<ds-cta-demo>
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
        full bleed
      </code>
    </td>
    
    <td>
      memenuhi lebar halaman — penutup landing
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        contained
      </code>
    </td>
    
    <td>
      terbingkai radius — di antara konten
    </td>
  </tr>
</tbody>
</table>

```html
<section class="ds-cta-band">
  <h3 class="ds-cta-band__title">Siap mewujudkan ruang Anda?</h3>
  <p class="ds-cta-band__text">Konsultasi gratis — kami bantu dari desain hingga produksi.</p>
  <div class="ds-cta-band__actions">
    <button class="ds-btn">Hubungi kami</button>
  </div>
</section>
```

## Structure — Design tokens used

`--ds-primary-surface-default` (background), `--ds-color-inverse` (judul), `--ds-brand-100` (teks), `--ds-space-64` (padding), `--ds-radius-expressive` (contained).

## Best practices

1. **Maksimal 1 CTA band per halaman** — dua band ajakan memecah fokus.
2. Judul = ajakan langsung ("Siap…?", "Butuh ukuran khusus?"), bukan deskripsi.
3. Tombol di band memakai kontras terang (putih di atas brand) — pastikan kontrasnya diuji saat tema klien aktif.
4. Penempatan terbaik: setelah konten meyakinkan (feature/stats), sebelum footer.

## Accessibility

- Judul band heading level konsisten dengan hierarki halaman.
- Teks `--ds-brand-100` di atas `--ds-primary-surface-default` hanya aman untuk brand default — **uji ulang kontras saat tema klien gelap/terang berbeda**.
- Aksi memakai button asli dengan focus ring terlihat di atas latar brand.

</ds-cta-demo>
