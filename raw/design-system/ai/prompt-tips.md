# Prompt tips

Prompt yang baik untuk bekerja dengan design system ini pada dasarnya sederhana: **sebut sistemnya**. AI yang tahu harus merujuk ke mana akan merujuk; AI yang dibiarkan menebak akan mengarang.

## Prinsip dasar

1. **Rujuk level yang tepat** — "pakai template katalog" lebih kuat daripada "buatkan halaman produk", dan jauh lebih kuat daripada "buatkan website".
2. **Sebut batasan, bukan solusi** — "jangan memakai warna di luar token" lebih baik daripada merinci warnanya sendiri.
3. **Minta alasan** — "sebutkan token yang dipakai" membuat output bisa diverifikasi.
4. **Iterasi kecil** — satu komponen/seksi per prompt, lalu review, lalu lanjut. Prompt raksasa = review raksasa.

## Pola prompt per tugas

### Halaman baru

> Buatkan halaman **Kontak** mengikuti template yang ada di design system.
> Struktur: Navbar → Page header → Form section (`ds-form-section`) → Footer.
> Jangan membuat komponen baru; semua memakai kelas `ds-*` yang sudah ada.

### Komponen baru

> Saya butuh komponen **Accordion** yang belum ada di design system.
> Ikuti kerangka dokumentasi yang ada (Purpose → Anatomy → Configuration → Tokens →
> Usage → Best practices → Accessibility → Keyboard). Implementasinya hanya membaca
> token semantic `--ds-*`. Tambahkan demo live mengikuti pola demo komponen lain.

### Tema klien

> Buatkan override tema `[data-theme='kopitiam']` dengan brand utama #6F4E37 dan font
> Poppins. Hanya override **semantic layer** (dan primitive brand jika perlu) —
> jangan menyentuh file komponen. Tunjukkan blok CSS-nya.

### Perbaikan / refactor

> Audit file X: temukan pemakaian nilai mentah (hex/px) yang seharusnya diganti token
> semantic. Tampilkan tabel perubahan: nilai lama → token yang dipakai.

### Aksesibilitas

> Review halaman Y terhadap checklist aksesibilitas design system (label for/id, alt,
> focus ring, kontras 4.5:1, prefers-reduced-motion). Laporkan temuannya dulu sebelum
> mengubah apa pun.

## Contoh: baik vs buruk

<table>
<thead>
  <tr>
    <th>
      ❌ Buruk
    </th>
    
    <th>
      ✅ Baik
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      "buatkan website toko"
    </td>
    
    <td>
      "pakai template Katalog dari design system untuk toko mebel, ganti isi produknya"
    </td>
  </tr>
  
  <tr>
    <td>
      "tombolnya dibuat bagus"
    </td>
    
    <td>
      "ganti tombol itu jadi <code>
        ds-btn ds-btn--primary ds-btn--lg
      </code>
      
      , maksimal satu primary per area"
    </td>
  </tr>
  
  <tr>
    <td>
      "warnanya lebih menarik"
    </td>
    
    <td>
      "identitas klien memakai <code>
        [data-theme='wood']
      </code>
      
       — pastikan semua seksi memakai token semantic"
    </td>
  </tr>
  
  <tr>
    <td>
      "perbaiki aksesibilitasnya"
    </td>
    
    <td>
      "audit lalu laporkan: label form, alt gambar, kontras teks — jangan ubah dulu"
    </td>
  </tr>
</tbody>
</table>

## Checklist validasi output

Setelah AI menghasilkan UI, verifikasi:

- [ ] Tidak ada hex/px/font mentah di markup — semua lewat `--ds-*` / kelas `ds-*`
- [ ] Tidak ada komponen baru yang menduplikasi yang sudah ada
- [ ] Hanya satu `ds-btn--primary` per area keputusan
- [ ] Aksi destruktif di balik `ds-dialog` konfirmasi
- [ ] Label form `for`/`id` cocok, gambar punya `alt`
- [ ] Kontras teks ≥ 4.5:1 (terutama di tema klien yang sedang aktif)
- [ ] Perilaku keyboard: Tab/Enter/Escape sesuai dokumentasi komponen

## Prompt untuk dokumentasi itu sendiri

Sistem ini hidup — saat pola baru muncul di proyek:

> Dokumentasikan pola <span>
> 
> X
> 
> </span>
> 
>  sebagai block baru mengikuti kerangka blocks yang ada,
> dengan demo live dan halaman docs-nya. Pastikan token yang dipakai sudah ada;
> jika belum, tambahkan token dulu di layer yang tepat.

Dengan begitu dokumentasi ikut berkembang bersama penggunaannya — persis cara design system ini dibangun.
