# Navbar

Bar navigasi di atas setiap halaman publik: identitas merek di kiri, tautan di tengah, aksi konversi di kanan.

## Purpose

1. **Orientasi** — user selalu tahu di mana ia berada dan kemana bisa pergi.
2. **Aksi konversi** — CTA ("Pesan") tetap terlihat dari halaman mana pun.
3. **Identitas** — brand sebagai "beranda" (tautan ke `/`).

## Anatomy

1. **Brand** — nama/logo, tautan ke beranda.
2. **Links** — tautan navigasi utama (maks. 5).
3. **CTA** *(opsional)* — [Button](/design-system/components/button) primary di ujung kanan.

## Configuration

<ds-navbar-footer-demo>

### Struktur

```html
<nav class="ds-navbar">
  <span class="ds-navbar__brand">Katalog Kayu</span>
  <ul class="ds-navbar__links">
    <li><a class="ds-navbar__link" href="/">Beranda</a></li>
    <li><a class="ds-navbar__link" href="/katalog">Katalog</a></li>
  </ul>
  <button class="ds-btn ds-btn--primary ds-btn--sm">Pesan</button>
</nav>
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
      Surface
    </td>
    
    <td>
      <code>
        --ds-surface-default
      </code>
      
      , <code>
        --ds-border-color-muted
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
      
       (brand), <code>
        --ds-color-subtle
      </code>
      
       (links)
    </td>
  </tr>
  
  <tr>
    <td>
      Aksen
    </td>
    
    <td>
      <code>
        --ds-primary-color-default
      </code>
      
       (hover link)
    </td>
  </tr>
  
  <tr>
    <td>
      Spacing
    </td>
    
    <td>
      <code>
        --ds-space-16
      </code>
      
      , <code>
        --ds-space-24
      </code>
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: setiap halaman publik (landing, katalog, kontak).

**When not to use**:

- Halaman admin → memakai [sidebar](#) (komponen menyusul).
- Halaman single-purpose (checkout, landing kampanye) → navbar minimal tanpa link.

## Best practices

1. Maksimal 5 tautan — lebih dari itu perlu pengelompokkan (dropdown, menyusul).
2. Halaman aktif ditandai (warna/underline) — bukan hanya hover.
3. CTA di navbar = aksi konversi utama proyek (WhatsApp untuk katalog).
4. Konsisten di semua halaman — navbar tidak berubah bentuk antarhalaman.

## Accessibility considerations

- **Built-in**: `<nav>` sebagai landmark; daftar link memakai `<ul>/<li>`.
- **Labels & content**: brand punya teks yang jelas; link tidak memakai "Klik di sini".
- **Focus & interaction**: focus ring terlihat pada setiap link & CTA; urutan DOM = urutan visual (brand → links → CTA).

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
      berpindah brand → links → CTA
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Enter
      </code>
    </td>
    
    <td>
      membuka tautan
    </td>
  </tr>
</tbody>
</table>
</ds-navbar-footer-demo>
