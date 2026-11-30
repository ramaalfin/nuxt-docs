# Table

Menampilkan data terstruktur dalam baris dan kolom: daftar produk di admin, perbandingan varian, ringkasan pesanan.

## Purpose

1. **Membandingkan** — nilai yang sama untuk banyak entitas (harga, stok, status).
2. **Mengelola** — daftar admin yang membutuhkan aksi per baris.
3. **Merangkum** — data ringkas sebagai dasar keputusan.

## Anatomy

1. **Header** — nama kolom, background alternate, semibold.
2. **Baris** — satu entitas per baris, border bawah halus.
3. **Sel** — data per kolom, padding konsisten.
4. **Wrapper** — scroll horizontal otomatis di layar kecil.

## Configuration

<ds-table-demo>

### Struktur

```html
<div class="ds-table-wrap">
  <table class="ds-table">
    <thead>
      <tr>
        <th>Produk</th><th>Kategori</th><th>Harga mulai</th><th>Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Meja Bar Jati</td><td>Bar</td><td>Rp 2.450.000</td>
        <td><span class="ds-badge ds-badge--success">Tersedia</span></td>
      </tr>
    </tbody>
  </table>
</div>
```

## Structure — Design tokens used

<table>
<thead>
  <tr>
    <th>
      Area
    </th>
    
    <th>
      Token
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Header
    </td>
    
    <td>
      <code>
        --ds-bg-alternate
      </code>
      
      , <code>
        --ds-color-subtle
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Sel & border
    </td>
    
    <td>
      <code>
        --ds-color-default
      </code>
      
      , <code>
        --ds-border-color-muted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Hover baris
    </td>
    
    <td>
      <code>
        --ds-bg-alternate
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Shape & space
    </td>
    
    <td>
      <code>
        --ds-radius-standard
      </code>
      
      , <code>
        --ds-space-12
      </code>
      
      , <code>
        --ds-space-16
      </code>
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: 3+ entitas dengan atribut yang sama untuk dibandingkan.

**When not to use**:

- 1–2 entitas → definisi/list biasa.
- Data dengan hierarki kompleks → card list.
- Layar mobile dengan 5+ kolom → pertimbangkan card per entitas (table tetap jalan via scroll, tapi bukan pengalaman terbaik).

## Best practices

1. Kolom diurutkan dari identitas (nama) → atribut → status/aksi.
2. Angka rata kanan, teks rata kiri.
3. Sel kosong ditampilkan "—" (bukan kosong) agar terlihat disengaja.
4. Aksi per baris memakai menu ([Button](/design-system/components/button) ghost), jangan 5 tombol per baris.

## Accessibility considerations

- **Built-in**: `<table>` asli dengan `<thead>`/`<tbody>` — screen reader membaca relasi kolom.
- **Labels & content**: kolom punya header teks yang deskriptif; tabel yang kompleks diberi `<caption>`.
- **Focus & interaction**: baris bukan target fokus (kecuali punya aksi) — aksi di dalam sel memakai button/link asli.

## Keyboard interaction

<table>
<thead>
  <tr>
    <th>
      Tombol
    </th>
    
    <th>
      Aksi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        Tab
      </code>
    </td>
    
    <td>
      berpindah antar aksi di dalam tabel
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Enter
      </code>
      
       / <code>
        Space
      </code>
    </td>
    
    <td>
      mengaktifkan aksi baris
    </td>
  </tr>
</tbody>
</table>
</ds-table-demo>
