# Card

Kontainer yang mengelompokkan konten terkait: satu produk di katalog, satu fitur di landing, satu statistik di dashboard. Bentuknya netral sehingga bisa dipakai di mana saja.

## Purpose

1. **Mengelompokkan** — gambar + judul + deskripsi + aksi jadi satu kesatuan.
2. **Membangun grid** — card seragam = katalog/portofolio yang rapi.
3. **Menonjolkan** — varian raised/glass untuk hierarki visual.

## Anatomy

1. **Container** — surface + border/shadow mengikuti variant.
2. **Title** *(opsional)* — judul kartu (xl, semibold).
3. **Text** *(opsional)* — deskripsi singkat (sm, subtle).
4. **Action slot** *(opsional)* — [Button](/design-system/components/button) / link di bagian bawah.

## Configuration

<ds-card-demo>

### Variant

<table>
<thead>
  <tr>
    <th>
      Variant
    </th>
    
    <th>
      Perilaku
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
        default
      </code>
    </td>
    
    <td>
      border halus
    </td>
    
    <td>
      grid produk, konten tenang
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        raised
      </code>
    </td>
    
    <td>
      shadow <code>
        --ds-shadow-md
      </code>
      
      , tanpa border
    </td>
    
    <td>
      card yang bisa diklik
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        glass
      </code>
    </td>
    
    <td>
      transparan + blur + shadow glass
    </td>
    
    <td>
      hero/di atas background kaya (karakter tema)
    </td>
  </tr>
</tbody>
</table>

```html
<div class="ds-card">
  <h5 class="ds-card__title">Meja Bar Jati</h5>
  <p class="ds-card__text">Meja bar tinggi dari kayu jati solid.</p>
</div>

<div class="ds-card ds-card--raised">…</div>
<div class="ds-card ds-card--glass">…</div>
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
      Raised
    </td>
    
    <td>
      <code>
        --ds-shadow-md
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Glass
    </td>
    
    <td>
      <code>
        --ds-shadow-glass
      </code>
      
      , <code>
        --ds-radius-expressive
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
      Shape & space
    </td>
    
    <td>
      <code>
        --ds-radius-standard
      </code>
      
      , <code>
        --ds-space-24
      </code>
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: mengelompokkan 3–5 elemen konten terkait; membangun grid katalog.

**When not to use**:

- Konten yang tidak punya hubungan internal → jangan dibungkus card (card = janji "ini satu kesatuan").
- Halaman form panjang → gunakan section polos; card untuk 1 kelompok isian kecil.
- Menumpuk card di dalam card → pisahkan dengan spacing.

## Best practices

1. Struktur card konsisten dalam satu grid (urutan: gambar → judul → teks → aksi).
2. Seluruh card bisa diklik? Jadikan seluruhnya target link — tapi jangan tumpuk link di dalam link.
3. Glass hanya di atas background kontras kaya; di atas putih, pakai default/raised.
4. Panjang teks deskripsi seragam (±2 baris) agar grid rapi.

## Accessibility considerations

- **Built-in**: card adalah `<div>`/`<article>` — bungkus dengan `<article>` jika punya judul sendiri.
- **Labels & content**: judul card memakai heading level yang benar (h3 di dalam section h2).
- **Focus & interaction**: jika card bisa diklik, pastikan ada fokus ring dan elemen link/button yang nyata di dalamnya.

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
      fokus ke aksi di dalam card
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Enter
      </code>
    </td>
    
    <td>
      mengaktifkan link/button
    </td>
  </tr>
</tbody>
</table>
</ds-card-demo>
