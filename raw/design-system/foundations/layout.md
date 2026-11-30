# Layout

Kerangka layout sistem ini mengikuti konvensi Tailwind agar implementasinya nol-friction: **breakpoint standar, container terpusat, grid 12 kolom**.

## Breakpoint

<table>
<thead>
  <tr>
    <th>
      Token
    </th>
    
    <th>
      Nilai
    </th>
    
    <th>
      Perilaku umum
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        --ds-breakpoint-sm
      </code>
    </td>
    
    <td>
      640px
    </td>
    
    <td>
      2 kolom kecil, nav mobile
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-breakpoint-md
      </code>
    </td>
    
    <td>
      768px
    </td>
    
    <td>
      tablet, sidebar mulai muat
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-breakpoint-lg
      </code>
    </td>
    
    <td>
      1024px
    </td>
    
    <td>
      desktop, layout penuh
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-breakpoint-xl
      </code>
    </td>
    
    <td>
      1280px
    </td>
    
    <td>
      container maksimum tercapai
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-breakpoint-2xl
      </code>
    </td>
    
    <td>
      1536px
    </td>
    
    <td>
      layar lebar (jarang perlu perlakuan)
    </td>
  </tr>
</tbody>
</table>

Strategi mobile-first: tulis gaya dasar untuk layar kecil, tambahkan kecukupan dengan `md:`/`lg:`. Perubahan layout yang benar-benar perlu breakpoint jarang — biasanya cukup 2–3 titik per halaman.

## Container

<table>
<thead>
  <tr>
    <th>
      Token
    </th>
    
    <th>
      Nilai
    </th>
    
    <th>
      Pemakaian
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        --ds-container-max
      </code>
    </td>
    
    <td>
      1280px
    </td>
    
    <td>
      lebar maksimum konten
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-grid-gutter
      </code>
    </td>
    
    <td>
      24px
    </td>
    
    <td>
      jarak antarkolom (16px di mobile)
    </td>
  </tr>
</tbody>
</table>

Aturan: konten selalu berada dalam container terpusat (`mx-auto`, padding samping `space-16 … space-24`); hanya hero "full bleed" yang boleh melebar penuh.

## Grid 12 kolom

Konvensi komposisi (dipakai oleh Blocks nanti — mengikuti pola SGDS):

<table>
<thead>
  <tr>
    <th>
      Komposisi
    </th>
    
    <th>
      Pembagian
    </th>
    
    <th>
      Pemakaian
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      4 : 8
    </td>
    
    <td>
      gambar : teks
    </td>
    
    <td>
      feature section
    </td>
  </tr>
  
  <tr>
    <td>
      6 : 6
    </td>
    
    <td>
      dua kolom setara
    </td>
    
    <td>
      perbandingan, dua fitur
    </td>
  </tr>
  
  <tr>
    <td>
      8 : 4
    </td>
    
    <td>
      teks : sidebar
    </td>
    
    <td>
      halaman dokumen, detail + CTA
    </td>
  </tr>
  
  <tr>
    <td>
      3 / 4 per baris
    </td>
    
    <td>
      kartu seragam
    </td>
    
    <td>
      katalog, grid fitur
    </td>
  </tr>
</tbody>
</table>

## Aturan

1. **Mobile-first** — desain untuk 360px dulu, lebarkan setelahnya.
2. Jumlah kolom kartu responsif: 1 (mobile) → 2 (sm) → 3 (lg) → 4 (xl, hanya kartu ringkas).
3. Jangan memakai lebar piksel tetap untuk elemen utama — pakai persentase/flex/grid.
4. Tinggi viewport tidak pernah dijadikan patokan konten (browser mobile berubah-ubah).

## Mapping ke Tailwind v4

Breakpoint & container Tailwind sudah identik: `sm:`/`md:`/`lg:`/`xl:`/`2xl:`, `container`, `grid grid-cols-12 gap-6`. Token `--ds-*` di atas dipakai saat butuh nilai eksplisit di CSS kustom atau dokumentasi Figma.

## Aksesibilitas

- Layout harus **reflow** hingga 320px tanpa scroll horizontal (WCAG 1.4.10).
- Urutan DOM = urutan baca screen reader — jangan menyusun ulang posisi secara visual dengan `order`/`grid-area` yang membuat urutan baca kacau.
- Zoom teks 200% tidak boleh merusak layout (uji dengan browser zoom).
