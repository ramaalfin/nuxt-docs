# Button

Tombol memicu aksi: menyimpan form, membuka dialog, mengirim ke WhatsApp. Komponen paling sering dipakai — karena itu variant-nya mencakup kebutuhan 90% proyek klien.

## Purpose

1. **Aksi utama** — satu tombol primary per area keputusan (simpan, checkout, kirim).
2. **Aksi alternatif** — secondary/outline untuk aksi pendamping (batal, unduh, bandingkan).
3. **Aksi destruktif** — danger untuk hapus/perubahan berisiko, dipadukan dengan dialog konfirmasi.

## Anatomy

1. **Container** — background & border mengikuti variant.
2. **Icon** *(opsional)* — di kiri label, ukuran mengikuti teks, `aria-hidden`.
3. **Label** — teks aksi dalam bentuk kata kerja.
4. **Focus ring** — outline biru 2px dengan offset (lihat A11y).

## Configuration

<ds-button-demo>

### Variant

<table>
<thead>
  <tr>
    <th>
      Variant
    </th>
    
    <th>
      Pemakaian
    </th>
    
    <th>
      Token
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        primary
      </code>
    </td>
    
    <td>
      aksi utama (1 per area)
    </td>
    
    <td>
      <code>
        --ds-primary-surface-*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        secondary
      </code>
    </td>
    
    <td>
      aksi pendamping
    </td>
    
    <td>
      <code>
        --ds-surface-raised
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        outline
      </code>
    </td>
    
    <td>
      aksi alternatif di area padat
    </td>
    
    <td>
      border <code>
        --ds-border-color-default
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        ghost
      </code>
    </td>
    
    <td>
      aksi rendah (batal, tutup)
    </td>
    
    <td>
      transparan
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        danger
      </code>
    </td>
    
    <td>
      aksi destruktif
    </td>
    
    <td>
      <code>
        --ds-danger-color-default
      </code>
    </td>
  </tr>
</tbody>
</table>

```html
<button class="ds-btn ds-btn--primary">Simpan</button>
<button class="ds-btn ds-btn--secondary">Batal</button>
<button class="ds-btn ds-btn--outline">Unduh</button>
<button class="ds-btn ds-btn--ghost">Lewati</button>
<button class="ds-btn ds-btn--danger">Hapus</button>
```

### Size

`ds-btn--sm` (badge/toolbar), default (form & halaman), `ds-btn--lg` (hero, CTA utama).

```html
<button class="ds-btn ds-btn--primary ds-btn--sm">Kecil</button>
<button class="ds-btn ds-btn--primary">Sedang</button>
<button class="ds-btn ds-btn--primary ds-btn--lg">Besar</button>
```

### State

- **Default / hover** — hover menggelapkan surface (token emphasis).
- **Disabled** — atribut `disabled`, opacity 0.5, kursor not-allowed.
- **Loading** *(pola)* — nonaktifkan tombol, ganti label dengan "Memuat…", tambahkan `aria-busy="true"`.

```html
<button class="ds-btn ds-btn--primary" disabled>Disabled</button>
<button class="ds-btn ds-btn--primary" aria-busy="true">Memuat…</button>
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
      Surface primary
    </td>
    
    <td>
      <code>
        --ds-primary-surface-default
      </code>
      
       / <code>
        --ds-primary-surface-emphasis
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Surface secondary
    </td>
    
    <td>
      <code>
        --ds-surface-raised
      </code>
      
      , <code>
        --ds-border-color-muted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Danger
    </td>
    
    <td>
      <code>
        --ds-danger-color-default
      </code>
      
      , <code>
        --ds-red-700
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Teks
    </td>
    
    <td>
      <code>
        --ds-color-inverse
      </code>
      
      , <code>
        --ds-color-default
      </code>
      
      , <code>
        --ds-color-subtle
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Shape & motion
    </td>
    
    <td>
      <code>
        --ds-radius-standard
      </code>
      
      , <code>
        --ds-space-*
      </code>
      
      , <code>
        --ds-duration-fast
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Focus
    </td>
    
    <td>
      <code>
        --ds-link-color-emphasis
      </code>
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: memicu aksi (submit, buka, hapus, navigasi yang menghasilkan perubahan).

**When not to use**:

- Untuk pindah halaman biasa → pakai [link](#) (tautan, bukan tombol).
- Untuk memilih nilai → pakai [Input](/design-system/components/input) / radio / select.
- Lebih dari 2 tombol primary dalam satu area keputusan → turunkan yang lain ke outline/ghost.

## Best practices

1. Label = kata kerja spesifik ("Simpan produk", bukan "OK").
2. **Satu tombol primary per area keputusan** — mata pembaca langsung tahu aksi utama.
3. Aksi destruktif selalu berdampingan dengan aksi aman (Batal), dan butuh [Dialog](/design-system/components/dialog) konfirmasi.
4. Urutan: aksi utama di kanan (form), di kiri (dialog konfirmasi mengikuti pola OS); konsisten dalam satu proyek.
5. Jangan memakai tombol untuk elemen non-interaktif (label status → [Badge](/design-system/components/badge)).

## Accessibility considerations

- **Built-in**: elemen `<button>` asli (bukan `<div>`) — role, keyboard, dan form-submit sudah benar.
- **Labels & content**: teks tombol harus jelas tanpa konteks visual; ikon punya `aria-hidden="true"` jika label sudah menjelaskan.
- **Focus & interaction**: focus ring 2px `--ds-link-color-emphasis` dengan `outline-offset: 2px` — tidak pernah dihapus; `:disabled` menonaktifkan hover.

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
      berpindah ke tombol berikutnya (focus ring terlihat)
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
      mengaktifkan tombol
    </td>
  </tr>
  
  <tr>
    <td>
      —
    </td>
    
    <td>
      tombol tidak boleh "memerangkap" fokus
    </td>
  </tr>
</tbody>
</table>
</ds-button-demo>
