# Badge

Label kecil yang menyampaikan status atau kategori tanpa perlu dibaca panjang: "Tersedia", "Stok terbatas", "Custom order". Warna badge selalu punya padanan makna semantic.

## Purpose

1. **Status** — kondisi sebuah entitas (tersedia, habis, draft, dipublikasikan).
2. **Kategori** — anotasi ringkas (jenis kayu, area ruang).
3. **Hitungan** — angka pendamping (jumlah item, notifikasi) pada varian lanjutan.

## Anatomy

1. **Container** — background muted warna semantic, radius compact.
2. **Label** — teks pendek (1–2 kata), ukuran xs.

## Configuration

<ds-badge-demo>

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
      Token
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        neutral
      </code>
    </td>
    
    <td>
      netral / non-aktif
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
        brand
      </code>
    </td>
    
    <td>
      penekanan merek
    </td>
    
    <td>
      <code>
        --ds-primary-bg-muted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        success
      </code>
    </td>
    
    <td>
      positif / tersedia
    </td>
    
    <td>
      <code>
        --ds-success-*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        warning
      </code>
    </td>
    
    <td>
      perhatian / terbatas
    </td>
    
    <td>
      <code>
        --ds-warning-*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        danger
      </code>
    </td>
    
    <td>
      negatif / habis
    </td>
    
    <td>
      <code>
        --ds-danger-*
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        info
      </code>
    </td>
    
    <td>
      informatif
    </td>
    
    <td>
      <code>
        --ds-link-color-default
      </code>
    </td>
  </tr>
</tbody>
</table>

```html
<span class="ds-badge ds-badge--success">Tersedia</span>
<span class="ds-badge ds-badge--warning">Stok terbatas</span>
<span class="ds-badge ds-badge--danger">Habis</span>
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
      Surface per variant
    </td>
    
    <td>
      <code>
        --ds-*-surface-muted
      </code>
      
       / <code>
        --ds-surface-raised
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Teks per variant
    </td>
    
    <td>
      <code>
        --ds-*-color-default
      </code>
      
      , <code>
        --ds-color-subtle
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Shape
    </td>
    
    <td>
      <code>
        --ds-radius-compact
      </code>
      
      , <code>
        --ds-space-4
      </code>
      
      , <code>
        --ds-space-8
      </code>
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: status/kategori 1–2 kata yang perlu terlihat sekilas.

**When not to use**:

- Aksi (bisa diklik) → [Button](/design-system/components/button) atau link.
- Informasi panjang → teks biasa.
- Menyampaikan status **hanya** dengan warna → tambahkan ikon/teks (lihat A11y).

## Best practices

1. Teks badge pendek dan konsisten (kamus per proyek: "Tersedia", bukan kadang "Ready" kadang "Tersedia").
2. Maksimal 2–3 badge per baris konten — lebih dari itu berarti perlu filter, bukan badge.
3. Warna mengikuti makna, bukan estetika — `warning` kuning untuk "stok terbatas", bukan karena "cocok".

## Accessibility considerations

- **Built-in**: badge adalah `<span>` statis — tidak bisa difokus (benar, karena bukan aksi).
- **Labels & content**: jangan menyampaikan makna lewat warna saja — teks badge harus eksplisit ("Habis", bukan merah tanpa teks).
- **Focus & interaction**: tidak ada interaksi keyboard.

## Keyboard interaction

Tidak ada — badge bukan elemen interaktif.

</ds-badge-demo>
