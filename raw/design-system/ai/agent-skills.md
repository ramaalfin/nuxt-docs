# Agent skills

Aturan yang bisa **disalin langsung** ke file rules proyek Anda (`AGENTS.md`, `CLAUDE.md`, `.cursorrules`, dll.) — agar setiap AI agent yang bekerja di proyek mengikuti design system ini, bukan mengarang UI sendiri.

## Aturan inti (siap salin)

```markdown
## Design System Rules (Freelance Design System)

Sumber kebenaran: dokumentasi design system (prefix token `--ds-*`, kelas `.ds-*`).

1. JANGAN memakai nilai mentah (hex, px, nama font) — selalu pakai token semantic
   (`--ds-bg-default`, `--ds-primary-surface-default`, `--ds-space-*`, dst.).
2. JANGAN memakai token primitive (`--ds-gray-*`, `--ds-brand-*`) langsung di komponen —
   hanya layer semantic. Primitive hanya untuk definisi tema.
3. Tema klien = override semantic layer di `[data-theme='…']`. JANGAN membuat varian
   komponen per klien.
4. Komponen UI baru harus memakai kelas `ds-*` yang sudah ada (ds-btn, ds-input, ds-card,
   ds-badge, ds-dialog, ds-table, ds-navbar, ds-footer, ds-toast, ds-wa-cta).
   Belum ada yang cocok? Tambahkan komponen baru di `components.css` dengan token semantic,
   lalu dokumentasikan (Purpose → Anatomy → Configuration → Tokens → Usage → A11y).
5. Untuk seksi halaman, pakai blocks (ds-hero, ds-cta-band, ds-feature, ds-form-section,
   ds-stats) — jangan menyusun ulang dari nol.
6. Halaman lengkap mengikuti templates: landing, katalog, detail produk.
7. Aksesibilitas tidak opsional: label `for`/`id`, `alt` pada gambar, focus ring tidak
   pernah dihapus, kontras teks ≥ 4.5:1, hormati `prefers-reduced-motion`.
8. Tombol aksi = kata kerja spesifik. Aksi destruktif butuh dialog konfirmasi.
9. Konversi utama proyek klien = WhatsApp CTA (`ds-wa-cta`) dengan label spesifik produk.
```

## Peta cepat: kapan pakai apa

<table>
<thead>
  <tr>
    <th>
      Kebutuhan
    </th>
    
    <th>
      Gunakan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Aksi (simpan, hapus, kirim)
    </td>
    
    <td>
      <code>
        ds-btn
      </code>
      
       (primary 1×/area; danger + dialog untuk destruktif)
    </td>
  </tr>
  
  <tr>
    <td>
      Isian form
    </td>
    
    <td>
      <code>
        ds-field
      </code>
      
       + <code>
        ds-input
      </code>
      
       (label wajib, error via <code>
        aria-describedby
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      Status/kategori pendek
    </td>
    
    <td>
      <code>
        ds-badge
      </code>
      
       (semantic variant, jangan warna karangan)
    </td>
  </tr>
  
  <tr>
    <td>
      Kelompok konten
    </td>
    
    <td>
      <code>
        ds-card
      </code>
      
       (default/raised/glass)
    </td>
  </tr>
  
  <tr>
    <td>
      Keputusan singkat
    </td>
    
    <td>
      <code>
        ds-dialog
      </code>
      
       (focus trap, Escape, aksi aman difokus default)
    </td>
  </tr>
  
  <tr>
    <td>
      Data baris-kolom
    </td>
    
    <td>
      <code>
        ds-table
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Notifikasi non-blocking
    </td>
    
    <td>
      <code>
        ds-toast
      </code>
      
       (aria-live, auto-dismiss 4 detik)
    </td>
  </tr>
  
  <tr>
    <td>
      Konversi klien
    </td>
    
    <td>
      <code>
        ds-wa-cta
      </code>
      
       (deep-link wa.me + pesan pre-fill)
    </td>
  </tr>
  
  <tr>
    <td>
      Pembuka halaman
    </td>
    
    <td>
      <code>
        ds-hero
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Ajakan bertindak
    </td>
    
    <td>
      <code>
        ds-cta-band
      </code>
      
       (maks 1/halaman)
    </td>
  </tr>
  
  <tr>
    <td>
      Keunggulan + media
    </td>
    
    <td>
      <code>
        ds-feature
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Lead capture
    </td>
    
    <td>
      <code>
        ds-form-section
      </code>
      
       (maks 4 isian)
    </td>
  </tr>
  
  <tr>
    <td>
      Angka kepercayaan
    </td>
    
    <td>
      <code>
        ds-stats
      </code>
      
       (3–4 angka nyata)
    </td>
  </tr>
</tbody>
</table>

## Cara agent mengonsumsi dokumentasi ini

1. **llms.txt** — versi ringkas seluruh dokumentasi untuk konteks agent (lihat `/llms.txt` di situs ini).
2. **MCP server** — situs ini mengekspos MCP toolkit sehingga agent bisa mencari halaman dokumentasi langsung.
3. **Rules file** — blok di atas disalin ke proyek; tambahkan URL dokumentasi sebagai referensi.

## Prinsip untuk agent (dan manusia)

- **Token dulu** — jika sebuah nilai tidak ada token-nya, tambahkan token-nya dulu.
- **Komposisi, bukan karangan** — blocks & templates sudah teruji; menyusun ulang = membuka pintu inkonsistensi.
- **Tema = data** — identitas klien adalah nilai override, bukan kode cabang.
