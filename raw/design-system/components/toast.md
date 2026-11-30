# Toast

Pesan singkat yang muncul di sudut layar setelah sebuah aksi selesai: "Produk berhasil disimpan." — memberi umpan balik tanpa mengganggu alur kerja.

## Purpose

1. **Umpan balik sukses** — konfirmasi aksi yang tidak perlu ditindaklanjuti.
2. **Umpan balik error** — kegagalan yang tidak memblokir (bisa dicoba lagi).
3. **Peringatan** — kondisi yang perlu diketahui tanpa menghentikan kerja.

## Anatomy

1. **Container stack** — pojok kanan-bawah, menumpuk ke atas.
2. **Accent bar** — border kiri tebal warna semantic.
3. **Message** — teks singkat 1 kalimat.
4. **Close button** — tutup manual sebelum auto-dismiss.

## Configuration

<ds-toast-demo>

### Variant

<table>
<thead>
  <tr>
    <th>
      Variant
    </th>
    
    <th>
      Makna
    </th>
    
    <th>
      Auto-dismiss
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        success
      </code>
    </td>
    
    <td>
      aksi berhasil
    </td>
    
    <td>
      4 detik
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        error
      </code>
    </td>
    
    <td>
      aksi gagal
    </td>
    
    <td>
      4 detik (atau manual jika kritis)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        warning
      </code>
    </td>
    
    <td>
      perhatian
    </td>
    
    <td>
      4 detik
    </td>
  </tr>
</tbody>
</table>

```html
<div class="ds-toast-stack" aria-live="polite">
  <div class="ds-toast ds-toast--success">
    <span>Produk berhasil disimpan.</span>
    <button class="ds-toast__close" aria-label="Tutup notifikasi">×</button>
  </div>
</div>
```

Pola implementasi (Vue): `Teleport to="body"`, state array, `setTimeout` untuk auto-dismiss (lihat demo sumber halaman ini).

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
      Surface
    </td>
    
    <td>
      <code>
        --ds-surface-default
      </code>
      
      , <code>
        --ds-shadow-lg
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Accent
    </td>
    
    <td>
      <code>
        --ds-success-color-default
      </code>
      
      , <code>
        --ds-danger-color-default
      </code>
      
      , <code>
        --ds-warning-color-default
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
      
      , <code>
        --ds-color-subtle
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
        --ds-border-width-strong
      </code>
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: konfirmasi aksi latar (simpan, hapus, kirim) yang tidak butuh keputusan.

**When not to use**:

- Butuh keputusan user → [Dialog](/design-system/components/dialog).
- Error form per-isian → pesan error di [Input](/design-system/components/input).
- Informasi permanen → banner/teks biasa.

## Best practices

1. Satu kalimat, spesifik: "Produk berhasil disimpan", bukan "Sukses!".
2. Maksimal 3 toast bertumpuk — jika lebih, kejadianya terlalu sering (perbaiki alurnya).
3. Error yang perlu tindakan lanjut tidak auto-dismiss.
4. Toast tidak boleh satu-satunya pemberitahuan untuk aksi kritis.

## Accessibility considerations

- **Built-in**: `aria-live="polite"` pada stack — screen reader membaca tanpa memotong.
- **Labels & content**: tombol tutup punya `aria-label` ("Tutup notifikasi"); pesan tidak hanya warna.
- **Focus & interaction**: toast **tidak mengambil fokus** — user yang sedang mengetik tidak terganggu; auto-dismiss cukup lama untuk dibaca (± 4 detik).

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
      bisa mencapai tombol tutup (jika user memilih)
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
      menutup toast
    </td>
  </tr>
  
  <tr>
    <td>
      —
    </td>
    
    <td>
      toast tidak memerangkap fokus
    </td>
  </tr>
</tbody>
</table>
</ds-toast-demo>
