# Input

Isian teks tunggal — fondasi form login, form produk, dan form kontak. Dikemas sebagai `ds-field` (label + input + hint/error) agar aksesibilitasnya tidak perlu diingat tiap kali.

## Purpose

1. **Menangkap data** — nama, email, harga, deskripsi singkat.
2. **Umpan balik validasi** — pesan error yang menempel di bawah isian, terhubung ke input.
3. **Panduan format** — hint statis (mis. "Tanpa spasi") sebelum user mengetik.

## Anatomy

1. **Label** — selalu ada, terhubung ke input via `for`/`id`.
2. **Input field** — border, padding, area ketik.
3. **Hint** *(opsional)* — teks bantuan abu-abu di bawah.
4. **Error message** *(opsional)* — menggantikan hint saat invalid.

## Configuration

<ds-input-demo>

### State

<table>
<thead>
  <tr>
    <th>
      State
    </th>
    
    <th>
      Kelas
    </th>
    
    <th>
      Perilaku
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Default
    </td>
    
    <td>
      <code>
        .ds-input
      </code>
    </td>
    
    <td>
      border <code>
        --ds-border-color-default
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Focus
    </td>
    
    <td>
      otomatis
    </td>
    
    <td>
      border primary + glow <code>
        --ds-primary-bg-muted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Error
    </td>
    
    <td>
      <code>
        .ds-input--error
      </code>
    </td>
    
    <td>
      border danger + glow <code>
        --ds-danger-surface-muted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Disabled
    </td>
    
    <td>
      atribut <code>
        disabled
      </code>
    </td>
    
    <td>
      surface raised, teks muted
    </td>
  </tr>
</tbody>
</table>

```html
<div class="ds-field">
  <label class="ds-field__label" for="nama">Nama produk</label>
  <input id="nama" class="ds-input" placeholder="Meja makan kayu jati" />
  <p class="ds-field__hint">Nama tampil di katalog publik.</p>
</div>
```

### Dengan error

```html
<div class="ds-field">
  <label class="ds-field__label" for="email">Email</label>
  <input id="email" class="ds-input ds-input--error" aria-describedby="email-err" />
  <p class="ds-field__error" id="email-err">Format email tidak valid.</p>
</div>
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
      Surface & border
    </td>
    
    <td>
      <code>
        --ds-surface-default
      </code>
      
      , <code>
        --ds-border-color-default
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Focus
    </td>
    
    <td>
      <code>
        --ds-primary-surface-default
      </code>
      
      , <code>
        --ds-primary-bg-muted
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      Error
    </td>
    
    <td>
      <code>
        --ds-danger-color-default
      </code>
      
      , <code>
        --ds-danger-surface-muted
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
      
      , <code>
        --ds-gray-600
      </code>
      
       (placeholder)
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
        --ds-space-12
      </code>
      
      , <code>
        --ds-duration-fast
      </code>
    </td>
  </tr>
</tbody>
</table>

## Usage

**When to use**: data tunggal yang diketik bebas (nama, email, angka, deskripsi pendek).

**When not to use**:

- Pilihan dari daftar tetap → select/radio.
- Teks panjang (paragraf) → [textarea](#) (komponen menyusul).
- Nilai tanggal → datepicker (komponen menyusul).

## Best practices

1. **Label selalu tampil** — jangan mengandalkan placeholder sebagai label (hilang saat mengetik).
2. Satu kolom untuk form pendek; dua kolom hanya untuk data berpasangan (nama depan/belakang).
3. Error spesifik: "Format email tidak valid", bukan "Input salah".
4. Tandai isian wajib secara konsisten (mis. label "Email *" + teks "Wajib" di awal form).
5. `type` yang tepat (`email`, `number`, `tel`) memunculkan keyboard yang benar di mobile.

## Accessibility considerations

- **Built-in**: `ds-field__label` wajib punya `for` yang cocok dengan `id` input.
- **Labels & content**: hint/error dihubungkan lewat `aria-describedby`; error ditandai `aria-invalid="true"`.
- **Focus & interaction**: focus ring terlihat (glow + border); `disabled` asli (bukan CSS saja) agar screen reader membacanya.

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
      masuk/keluar field
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Enter
      </code>
    </td>
    
    <td>
      submit form (jika dalam form)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Esc
      </code>
    </td>
    
    <td>
      <em>
        (pola)
      </em>
      
       membatalkan autosuggest pada varian lanjutan
    </td>
  </tr>
</tbody>
</table>
</ds-input-demo>
