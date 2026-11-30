# Footer

Bagian bawah setiap halaman publik: kumpulan tautan pelengkap, informasi kontak, dan hak cipta.

## Purpose

1. **Navigasi sekunder** — tautan yang tidak masuk navbar (tentang kami, kebijakan, FAQ).
2. **Kontak** — kanal yang bisa dihubungi (WhatsApp, Instagram, email).
3. **Penutup visual** — memberi batas jelas akhir halaman.

## Anatomy

1. **Kolom** — judul + daftar tautan (grid responsif `auto-fit`).
2. **Bottom bar** — hak cipta / catatan legal, dipisah border.

## Configuration

<ds-navbar-footer-demo>

### Struktur

```html
<footer class="ds-footer">
  <div class="ds-footer__cols">
    <div>
      <h5 class="ds-footer__title">Katalog Kayu</h5>
      <ul class="ds-footer__links">
        <li><a href="/tentang">Tentang kami</a></li>
      </ul>
    </div>
  </div>
  <div class="ds-footer__bottom">© 2026 Katalog Kayu.</div>
</footer>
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
        --ds-gray-1100
      </code>
      
       (gelap konstan)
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
        --ds-gray-300
      </code>
      
      , <code>
        --ds-gray-400
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Border
    </td>
    
    <td>
      <code>
        --ds-gray-800
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Spacing
    </td>
    
    <td>
      <code>
        --ds-space-48
      </code>
      
      , <code>
        --ds-space-24
      </code>
      
      , <code>
        --ds-space-32
      </code>
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: halaman publik multi-halaman (landing, katalog, portofolio).

**When not to use**:

- Halaman aplikasi/admin (cukup status bar).
- Halaman single-purpose (landing kampanye, konfirmasi) — footer minimal.

## Best practices

1. 2–4 kolom; setiap kolom punya tema (perusahaan / produk / kontak).
2. Jangan menaruh informasi penting hanya di footer (user sering tidak scroll sampai bawah).
3. Bottom bar cukup 1 baris: hak cipta + tautan legal singkat.
4. Warna footer gelap konstan di semua tema — kontrasnya terjaga otomatis.

## Accessibility considerations

- **Built-in**: `<footer>` sebagai landmark `contentinfo`.
- **Labels & content**: judul kolom memakai heading kecil (h5) yang runtut.
- **Focus & interaction**: link footer punya focus ring yang terlihat di atas surface gelap (outline terang).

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
      berpindah antar tautan footer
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
