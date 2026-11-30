# Dialog

Jendela kecil di atas halaman yang meminta keputusan atau input singkat sebelum melanjutkan: konfirmasi hapus, detail cepat, form 1–2 isian.

## Purpose

1. **Konfirmasi keputusan** — aksi destruktif/permanen ("Hapus produk?").
2. **Formulir singkat** — 1–3 isian tanpa meninggalkan halaman.
3. **Konteks pendamping** — detail singkat yang tidak layak halaman sendiri.

## Anatomy

1. **Overlay** — lapisan gelap penutup halaman (klik untuk batal).
2. **Panel** — container dialog (max-width 28rem).
3. **Title** — pertanyaan/pernyataan yang perlu dijawab.
4. **Text** — konteks singkat (kenapa / apa akibatnya).
5. **Actions** — tombol keputusan, aksi aman di kiri, aksi kuat di kanan.

## Configuration

<ds-dialog-demo>

### Struktur

```html
<div class="ds-dialog-overlay">
  <div class="ds-dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
    <h3 class="ds-dialog__title" id="dlg-title">Hapus produk?</h3>
    <p class="ds-dialog__text">Tindakan ini tidak bisa dibatalkan.</p>
    <div class="ds-dialog__actions">
      <button class="ds-btn ds-btn--ghost">Batal</button>
      <button class="ds-btn ds-btn--danger">Hapus</button>
    </div>
  </div>
</div>
```

Pola implementasi (Vue): `Teleport to="body"`, tutup via `@click.self` pada overlay, dan tombol `Escape` (lihat demo sumber halaman ini).

### Aturan tombol aksi

<table>
<thead>
  <tr>
    <th>
      Skenario
    </th>
    
    <th>
      Tombol kiri
    </th>
    
    <th>
      Tombol kanan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Konfirmasi hapus
    </td>
    
    <td>
      Batal (ghost)
    </td>
    
    <td>
      Hapus (danger)
    </td>
  </tr>
  
  <tr>
    <td>
      Simpan perubahan
    </td>
    
    <td>
      Batal (ghost)
    </td>
    
    <td>
      Simpan (primary)
    </td>
  </tr>
  
  <tr>
    <td>
      Informasi
    </td>
    
    <td>
      —
    </td>
    
    <td>
      Mengerti (primary)
    </td>
  </tr>
</tbody>
</table>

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
      Overlay
    </td>
    
    <td>
      <code>
        rgba(14,14,14,.5)
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Panel
    </td>
    
    <td>
      <code>
        --ds-surface-default
      </code>
      
      , <code>
        --ds-shadow-xl
      </code>
      
      , <code>
        --ds-radius-standard
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Teks
    </td>
    
    <td>
      <code>
        --ds-color-default
      </code>
      
       (title), <code>
        --ds-color-subtle
      </code>
      
       (text)
    </td>
  </tr>
  
  <tr>
    <td>
      Spacing
    </td>
    
    <td>
      <code>
        --ds-space-24
      </code>
      
       (padding), <code>
        --ds-space-8
      </code>
      
       (gap aksi)
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: keputusan singkat yang memblokir sementara (≤ 2 aksi, ≤ 3 isian).

**When not to use**:

- Form panjang (> 3 isian) → halaman penuh / drawer.
- Proses yang butuh konteks halaman → navigasi biasa.
- Notifikasi tanpa keputusan → [Toast](/design-system/components/toast).

## Best practices

1. Judul dialog = pertanyaan ("Hapus produk?") — mempercepat keputusan.
2. Tombol destruktif berlabel spesifik ("Hapus", bukan "Ya").
3. Satu dialog dalam satu waktu — jangan menumpuk.
4. Default fokus ke aksi aman (Batal), bukan aksi destruktif.

## Accessibility considerations

- **Built-in**: `role="dialog"` + `aria-modal="true"` + `aria-labelledby` ke judul.
- **Labels & content**: semua isi dialog terbaca oleh screen reader saat terbuka.
- **Focus & interaction**: fokus berpindah ke dalam dialog saat dibuka, **kembali ke pemicu** saat ditutup; `Escape` selalu menutup; fokus tidak boleh "bocor" ke belakang overlay (focus trap).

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
        Esc
      </code>
    </td>
    
    <td>
      menutup dialog (batal)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Tab
      </code>
      
       / <code>
        Shift+Tab
      </code>
    </td>
    
    <td>
      berputar di dalam dialog (focus trap)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Enter
      </code>
    </td>
    
    <td>
      mengaktifkan tombol yang fokus
    </td>
  </tr>
</tbody>
</table>
</ds-dialog-demo>
