# Developer sebagai AI Orchestrator (Peran Baru Frontend)

> 

## Developer sebagai AI Orchestrator

Peran front-end 2026: bergerak dari "penulis kode manual" menjadi **orkestrator AI**
yang mengarahkan agent, me-review hasilnya, dan menjual **outcome terukur** —
dengan soft skills konsultan sebagai pembeda utama.

### Latar belakang

Dari [front-end-development-is-dead](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/front-end-development-is-dead.md): "pure coder" tak lagi dibutuhkan karena
kode bisa auto-generate (Claude Code dsb); pekerjaan kini lebih mirip
**babysitting agent**. Gaji stagnan sejak ~2022, junior role hilang, dan estimasi
jam digantikan revenue markers → billing per outcome.

### Tiga pilar peran baru

<table>
<thead>
  <tr>
    <th>
      Pilar
    </th>
    
    <th>
      Isi
    </th>
    
    <th>
      Aktivitas nyata
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        1. AI orchestration
      </strong>
    </td>
    
    <td>
      Prompt engineering, mengarahkan agent, AI code review
    </td>
    
    <td>
      Menulis spek jelas → generate → review diff → iterasi
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        2. Agent UX / agent-first design
      </strong>
    </td>
    
    <td>
      Mendesain untuk manusia + agent
    </td>
    
    <td>
      Lihat agent-first-ui
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        3. Outcome billing
      </strong>
    </td>
    
    <td>
      Jual hasil terukur, bukan jam kerja
    </td>
    
    <td>
      Kontrak: "onboarding naik X%", bukan "Y jam"
    </td>
  </tr>
</tbody>
</table>

### 1. AI orchestration — cara kerja harian

```text
Spek eksplisit → delegasi ke agent → review ketat → test → iterasi
```

- **Spek dulu, kode kemudian** — agent menghasilkan output sebaik inputnya:
dokumentasikan edge case, acceptance criteria, dan batasan.
- **Review sebagai 60%+ pekerjaan** — kode yang dihasilkan AI tetap tanggung
jawab manusia; fokus ke security, accessibility, performance, correctness.
- **Test sebagai jaring pengaman** — agent menulis test + manusia verifikasi
test-nya benar (test palsu = ilusi aman).
- **Domain knowledge tak tergantikan** — agent tidak tahu konteks bisnis,
regulation, dan riwayat keputusan produk kamu.

Contoh spek yang efektif untuk agent:

```markdown
## Task: Tambah validasi email di form register
### Context
- Vue 3 `<script setup>`, Vuelidate v2 sudah terpasang
- Endpoint POST /api/register (lihat server/api/register.post.ts)
### Requirements
- [ ] Valid format email + domain tidak disposable
- [ ] Error muncul setelah blur, hilang saat mengetik
- [ ] aria-invalid + aria-describedby untuk screen reader
### Out of scope
- Reset password, social login
```

### 2. Perbandingan: konsultan vs pure coder

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Pure coder (lama)
    </th>
    
    <th>
      Orchestrator (baru)
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Output utama
    </td>
    
    <td>
      Baris kode
    </td>
    
    <td>
      Outcome bisnis terukur
    </td>
  </tr>
  
  <tr>
    <td>
      Alat kerja
    </td>
    
    <td>
      Editor + framework
    </td>
    
    <td>
      Editor + agent CLI + tooling AI
    </td>
  </tr>
  
  <tr>
    <td>
      Review
    </td>
    
    <td>
      Dilakukan orang lain
    </td>
    
    <td>
      Dilakukan sendiri pada kode agent
    </td>
  </tr>
  
  <tr>
    <td>
      Estimasi
    </td>
    
    <td>
      Jam/point
    </td>
    
    <td>
      Revenue marker / harga tetap per outcome
    </td>
  </tr>
  
  <tr>
    <td>
      Keahlian pembeda
    </td>
    
    <td>
      Sintaks & framework
    </td>
    
    <td>
      Soft skills, spek, arsitektur, review
    </td>
  </tr>
  
  <tr>
    <td>
      Risiko
    </td>
    
    <td>
      Tergantikan agent
    </td>
    
    <td>
      Bertahan: yang mengarahkan agent
    </td>
  </tr>
</tbody>
</table>

### 3. Outcome billing

- **Jam kerja** → nilainya turun karena AI mempercepat produksi.
- **Outcome** → nilainya naik: "perbaiki onboarding conversion +15%", "lolos
WCAG AA audit", "kurangi LCP di bawah 2,5s".
- Tengah (software house, lapisan manajemen) terpotong: klien memilih satu
orang yang **bertanggung jawab utuh** atas hasil.

### Pitfall

<table>
<thead>
  <tr>
    <th>
      Pitfall
    </th>
    
    <th>
      Solusi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Over-trust output agent (ship tanpa review)
    </td>
    
    <td>
      Review ketat + test wajib sebelum merge
    </td>
  </tr>
  
  <tr>
    <td>
      Billing per outcome tanpa definisi "selesai"
    </td>
    
    <td>
      Tulis acceptance criteria terukur di kontrak
    </td>
  </tr>
  
  <tr>
    <td>
      Belajar semua AI tool sekaligus
    </td>
    
    <td>
      Fokus 1 workflow dulu (mis. agent CLI + test)
    </td>
  </tr>
  
  <tr>
    <td>
      Mengabaikan soft skills
    </td>
    
    <td>
      Latih komunikasi spek & negosiasi outcome
    </td>
  </tr>
  
  <tr>
    <td>
      Mengira coding tak perlu dipelajari sama sekali
    </td>
    
    <td>
      Fundamentals tetap wajib — tanpa itu kamu tak bisa review
    </td>
  </tr>
</tbody>
</table>

### Peta skill (relevan dengan [frontend-developer](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/career/frontend-developer.md))

```text
Fundamental (tetap)          Orchestrator (tambah)
─────────────────────        ──────────────────────
HTML/CSS/JS a11y        ←    Prompt engineering & spek
Vue/Nuxt/React          ←    AI code review
Testing (Vitest/RTL)    ←    Agent CLI workflow (Claude Code)
Security basics         ←    Agent-first design (MCP, API-first)
                          →  Outcome billing & konsultasi
                          →  Soft skills: komunikasi, negosiasi
```

### Quick reference

- 60%+ waktu di depan: spek, review, test — bukan mengetik.
- Jual outcome terukur, bukan jam.
- Fundamentals = kemampuan menilai output agent; tanpa itu kamu penjaga gerbang
kosong.
- Mulai dari 1 workflow AI, kuasai, baru tambah.

### Best practices

1. Selalu mulai task dengan acceptance criteria tertulis.
2. Minta agent menulis test lebih dulu, baru implementasi (kontrak living).
3. Review diff dengan checklist: security · a11y · performance · correctness.
4. Dalam negosiasi, tawarkan paket outcome + harga tetap, bukan rate card jam.
5. Audit berkala: berapa % pekerjaan yang masih manual? Turunkan perlahan tanpa
mengorbankan kualitas.

### Tautan silang

- agent-first-ui — sisi desain dari peran yang sama.
- [front-end-development-is-dead](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/front-end-development-is-dead.md) — sumber argumen.
- [frontend-developer](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/career/frontend-developer.md) — rencana karir & gap table.
