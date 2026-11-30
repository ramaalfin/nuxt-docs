# Motion

Animasi di sistem ini minimal, cepat, dan bermakna: **membantu orientasi** (dari mana ke mana sesuatu berubah), bukan menghias. Semua transisi memakai token durasi & easing yang sama.

## Durasi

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
        --ds-duration-fast
      </code>
    </td>
    
    <td>
      150ms
    </td>
    
    <td>
      hover, focus, toggle kecil
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-duration-base
      </code>
    </td>
    
    <td>
      250ms
    </td>
    
    <td>
      dropdown, tooltip, expand/collapse
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-duration-slow
      </code>
    </td>
    
    <td>
      400ms
    </td>
    
    <td>
      modal, drawer, transisi halaman
    </td>
  </tr>
</tbody>
</table>

## Easing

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
        --ds-ease-standard
      </code>
    </td>
    
    <td>
      <code>
        cubic-bezier(0.2, 0, 0, 1)
      </code>
    </td>
    
    <td>
      default semua transisi
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        --ds-ease-emphasized
      </code>
    </td>
    
    <td>
      <code>
        cubic-bezier(0.3, 0, 0, 1)
      </code>
    </td>
    
    <td>
      elemen yang masuk/muncul (lebih tegas di awal)
    </td>
  </tr>
</tbody>
</table>

## Aturan

1. **Fast untuk state, base untuk reveal, slow untuk overlay** — konsisten di semua komponen.
2. Animasi mengarah pada **arah pergerakan yang bermakna**: drawer masuk dari sisinya, dropdown turun dari pemicunya, konten expand mendorong ke bawah.
3. Durasi di atas 400ms membuat UI terasa lambat — jika rasanya perlu lebih lama, biasanya masalahnya ada di desain interaksinya.
4. Jangan menganimasikan layout mahal (`width/height/top/left`) — pakai `transform` dan `opacity`.

## Contoh

```css
.button {
  transition: background-color var(--ds-duration-fast) var(--ds-ease-standard),
              box-shadow var(--ds-duration-fast) var(--ds-ease-standard);
}

.dropdown {
  transition: opacity var(--ds-duration-base) var(--ds-ease-emphasized),
              transform var(--ds-duration-base) var(--ds-ease-emphasized);
}
```

## Mapping ke Tailwind v4

Tailwind `transition` bawaan memakai 150ms — cocok untuk `duration-fast`. Untuk yang lain: `duration-250`/`duration-400` (atau `duration-[var(--ds-duration-base)]`) dengan `ease-[var(--ds-ease-standard)]`.

## Aksesibilitas

- **Wajib** menghormati `prefers-reduced-motion: reduce` — nonaktifkan transform/animasi besar, cukup fade cepat atau langsung:

```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

- Jangan memakai animasi yang berkedip lebih dari 3 kali per detik (risiko kejang).
- Konten tidak boleh bergantung pada animasi untuk dipahami — animasi hanya memperjelas perubahan.
