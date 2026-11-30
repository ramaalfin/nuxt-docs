# AI dalam design system

AI (termasuk asisten coding yang Anda pakai sekarang) bisa menghasilkan UI dalam hitungan detik. Masalahnya bukan kecepatan — tapi **konsistensi**: tanpa konteks yang tepat, AI mengarang UI-nya sendiri (warna karangan, spacing karangan, komponen karangan). Design system ini adalah konteksnya.

## AI butuh source of truth

AI tidak menebak preferensi Anda — ia memprediksi dari konteks yang diberikan.

- **Tanpa dokumentasi**: "buatkan tombol" → hasilnya bisa warna apa saja, radius apa saja, padding apa saja — berbeda tiap kali.
- **Dengan dokumentasi ini**: "buatkan tombol primary" → `ds-btn ds-btn--primary`, dengan token yang benar, kontras yang teruji, perilaku keyboard yang benar.

Dokumentasi terstruktur yang Anda baca untuk *memahami* sistem adalah dokumentasi yang sama yang dibaca AI untuk *mengikuti* sistem.

## Konteks lebih jelas → output lebih baik

<table>
<thead>
  <tr>
    <th>
      Konteks yang diberikan ke AI
    </th>
    
    <th>
      Hasilnya
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      "buatkan form kontak"
    </td>
    
    <td>
      form karangan, styling acak
    </td>
  </tr>
  
  <tr>
    <td>
      "pakai block Form section dari design system"
    </td>
    
    <td>
      <code>
        ds-form-section__grid
      </code>
      
       + <code>
        ds-form-card
      </code>
      
       + <code>
        ds-field
      </code>
      
       yang benar
    </td>
  </tr>
  
  <tr>
    <td>
      "…dengan tema wood-tone klien"
    </td>
    
    <td>
      override semantic layer, komponen tetap utuh
    </td>
  </tr>
</tbody>
</table>

Semakin spesifik merujuk sistem (token, komponen, block, template), semakin sedikit ruang untuk AI berimprovisasi.

## Bagaimana sistem ini dibangun untuk AI

1. **Penamaan konsisten** — `--ds-<kategori>-<varian>-<state>`, kelas `.ds-*` — bisa ditebak tanpa menghafal.
2. **Lapisan token eksplisit** — aturan "komponen hanya membaca semantic" dapat diajarkan ke agent dalam satu kalimat.
3. **Kerangka halaman seragam** — setiap komponen terdokumentasi dengan struktur yang sama.
4. **Agent skills** — aturan siap salin untuk AGENTS.md / rules file project Anda.
5. **Prompt tips** — pola prompt yang menghasilkan output sesuai sistem.
6. **Ekspor untuk AI** — situs ini menyediakan `llms.txt` dan MCP server agar agent bisa membaca dokumentasinya langsung.

Mulai dari [Agent skills](/design-system/ai/agent-skills) — salin aturannya ke proyek Anda, lalu lihat [Prompt tips](/design-system/ai/prompt-tips) untuk pola pemakaiannya.
