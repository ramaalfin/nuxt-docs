# WhatsApp CTA

Tombol hijau khas yang menghubungkan calon pembeli langsung ke WhatsApp penjual — **jantung konversi** proyek katalog/klien Indonesia. Komponen ini yang membedakan design system ini dari sistem generik.

## Purpose

1. **Konversi utama** — dari melihat produk ke menghubungi penjual dalam satu klik.
2. **Konteks otomatis** — pesan pre-fill menyebut produk yang sedang dilihat.
3. **Konsistensi** — bentuk & perilaku yang sama di semua proyek klien.

## Anatomy

1. **Icon** — logo WhatsApp (`aria-hidden`).
2. **Label** — aksi spesifik ("Tanyakan Meja Bar Jati").
3. **Deep link** — `https://wa.me/<nomor>?text=<pesan ter-encode>`.

## Configuration

<ds-whatsapp-cta-demo>

### Variasi

<table>
<thead>
  <tr>
    <th>
      Skenario
    </th>
    
    <th>
      Label
    </th>
    
    <th>
      Pesan pre-fill
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Umum (navbar/home)
    </td>
    
    <td>
      "Pesan via WhatsApp"
    </td>
    
    <td>
      sapaan umum
    </td>
  </tr>
  
  <tr>
    <td>
      Produk spesifik (detail)
    </td>
    
    <td>
      "Tanyakan <produk>
        "
      </produk>
    </td>
    
    <td>
      "Halo, saya tertarik dengan produk <em>
        <nama>
          
        </nama>
      </em>
      
      …"
    </td>
  </tr>
  
  <tr>
    <td>
      Konsultasi (hero)
    </td>
    
    <td>
      "Konsultasi kebutuhan"
    </td>
    
    <td>
      template konsultasi
    </td>
  </tr>
</tbody>
</table>

```html
<a class="ds-wa-cta"
   href="https://wa.me/6281234567890?text=Halo%2C%20saya%20tertarik%20dengan%20produk%20Meja%20Bar%20Jati">
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">…</svg>
  Tanyakan Meja Bar Jati
</a>
```

### Membangun deep link (pola)

```ts
const waNumber = '6281234567890'
const message = `Halo, saya tertarik dengan produk *${productName}*.`
const href = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`
```

Nomor format internasional tanpa `+` dan tanpa `0` di depan.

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
        --ds-green-600
      </code>
      
       (hover <code>
        --ds-green-700
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Teks
    </td>
    
    <td>
      <code>
        --ds-gray-000
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Shape
    </td>
    
    <td>
      <code>
        --ds-radius-full
      </code>
      
       (pill)
    </td>
  </tr>
  
  <tr>
    <td>
      Shadow & motion
    </td>
    
    <td>
      <code>
        --ds-shadow-md
      </code>
      
      , <code>
        --ds-duration-fast
      </code>
    </td>
  </tr>
</tbody>
</table>

Catatan: hijau WhatsApp adalah **warna brand eksternal** — sengaja tidak di-semantic-kan ke `--ds-primary-*` agar identitas WhatsApp tetap dikenali di semua tema klien.

## Usage

**When to use**: titik konversi utama halaman publik — detail produk, hero, kontak.

**When not to use**:

- Di dalam admin/produk internal.
- Sebagai tombol "OK"/navigasi biasa.
- Lebih dari 2× per layar (1 di hero, 1 di detail sudah cukup).

## Best practices

1. **Label spesifik per konteks** — "Tanyakan Meja Bar Jati" menghasilkan percakapan yang lebih terarah daripada "Chat".
2. Selalu pre-fill pesan dengan konteks produk — memudahkan penjual *dan* pembeli.
3. Target `target="_blank"` + `rel="noopener"` agar tidak meninggalkan katalog.
4. Di mobile, pastikan ukuran sentuh cukup (padding `--ds-space-12` ke atas).

## Accessibility considerations

- **Built-in**: `<a>` asli — bisa difokus, diberi nama, dibuka keyboard.
- **Labels & content**: teks link menjelaskan aksi ("Tanyakan Meja Bar Jati"), bukan "Klik di sini"; ikon `aria-hidden`.
- **Focus & interaction**: focus ring kontras di atas hijau; membuka tab baru diberi indikasi di teks/link (konvensi "di tab baru").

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
      fokus ke CTA
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Enter
      </code>
    </td>
    
    <td>
      membuka WhatsApp (tab baru)
    </td>
  </tr>
</tbody>
</table>
</ds-whatsapp-cta-demo>
