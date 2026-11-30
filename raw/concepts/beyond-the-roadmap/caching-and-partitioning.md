# Caching Strategies & Data Partitioning

> 

## Caching Strategies & Data Partitioning

Dua teknik scaling dalam studi kasus
[i-aced-technical-interviews-system-design-basics](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/i-aced-technical-interviews-system-design-basics.md): **caching** (hindari query
berulang ke sumber kebenaran) dan **partitioning** (pecah database besar saat
scaling vertikal mentok).

### 1. Caching

Prinsip: data yang baru saja diminta kemungkinan besar diminta lagi
(*temporal locality*). Baca dari cache jauh lebih cepat daripada dari database.

**Jenis cache:**

<table>
<thead>
  <tr>
    <th>
      Jenis
    </th>
    
    <th>
      Posisi
    </th>
    
    <th>
      Fungsi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Application cache
      </strong>
      
       (mis. Redis)
    </td>
    
    <td>
      Antara app ↔ database
    </td>
    
    <td>
      Hasil query/API yang sering diakses
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        CDN
      </strong>
    </td>
    
    <td>
      Dekat user (edge)
    </td>
    
    <td>
      Static media (gambar, JS/CSS, video) — kurangi latency
    </td>
  </tr>
</tbody>
</table>

**Tantangan utama:** konsistensi — cache harus sinkron dengan source of truth;
jangan sajikan data basi.

#### Strategi write

<table>
<thead>
  <tr>
    <th>
      Strategi
    </th>
    
    <th>
      Alur
    </th>
    
    <th>
      Kelebihan
    </th>
    
    <th>
      Kekurangan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Write-through
      </strong>
    </td>
    
    <td>
      Tulis ke cache <strong>
        dan
      </strong>
      
       storage bersamaan
    </td>
    
    <td>
      Konsisten selalu
    </td>
    
    <td>
      Write latency lebih tinggi
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Write-around
      </strong>
    </td>
    
    <td>
      Tulis langsung ke storage, lewati cache
    </td>
    
    <td>
      Cegah cache flooding (data tak laku tak masuk cache)
    </td>
    
    <td>
      Read latency tinggi untuk data baru
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Write-back
      </strong>
    </td>
    
    <td>
      Tulis ke cache dulu, storage menyusul
    </td>
    
    <td>
      Latency rendah
    </td>
    
    <td>
      <strong>
        Berisiko kehilangan data
      </strong>
      
       jika gagal sebelum flush
    </td>
  </tr>
</tbody>
</table>

#### Eviction policy (cache penuh)

<table>
<thead>
  <tr>
    <th>
      Policy
    </th>
    
    <th>
      Cara
    </th>
    
    <th>
      Cocok untuk
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        LRU
      </strong>
      
       — Least Recently Used
    </td>
    
    <td>
      Buang yang paling lama diakses
    </td>
    
    <td>
      Akses punya pola locality
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        FIFO
      </strong>
      
       — First In First Out
    </td>
    
    <td>
      Buang yang paling lama masuk
    </td>
    
    <td>
      Sederhana, cache tidak sensitif umur
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        LFU
      </strong>
      
       — Least Frequently Used
    </td>
    
    <td>
      Buang yang paling jarang diakses
    </td>
    
    <td>
      Akses frekuensinya timpang (hot items)
    </td>
  </tr>
</tbody>
</table>

### 2. Data partitioning

Ketika database tak lagi bisa di-scale vertikal: pecah database besar menjadi
bagian-bagian lebih kecil → perbaikan performance, availability, dan load
balancing.

**Metode:**

<table>
<thead>
  <tr>
    <th>
      Metode
    </th>
    
    <th>
      Cara
    </th>
    
    <th>
      Contoh
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Horizontal
      </strong>
    </td>
    
    <td>
      Pecah <strong>
        baris
      </strong>
      
       tabel ke banyak database
    </td>
    
    <td>
      <code>
        users
      </code>
      
       0–1jt di DB A, 1jt–2jt di DB B
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Vertical
      </strong>
    </td>
    
    <td>
      Pisahkan <strong>
        kolom/fitur
      </strong>
      
       ke database berbeda
    </td>
    
    <td>
      Profil vs transaksi terpisah
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Directory-based
      </strong>
    </td>
    
    <td>
      Lookup service menyimpan peta partition
    </td>
    
    <td>
      Fleksibel, tapi lookup = titik ketergantungan
    </td>
  </tr>
</tbody>
</table>

**Kriteria penempatan data:**

<table>
<thead>
  <tr>
    <th>
      Kriteria
    </th>
    
    <th>
      Cara kerja
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Key / hash-based
      </strong>
    </td>
    
    <td>
      Hash fungsi pada key → tentukan partition
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        List
      </strong>
    </td>
    
    <td>
      Tiap partition punya daftar value; data masuk sesuai daftar key-nya
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Round robin
      </strong>
    </td>
    
    <td>
      Distribusi merata melingkar
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Composite
      </strong>
    </td>
    
    <td>
      Gabungan ≥2 metode di atas
    </td>
  </tr>
</tbody>
</table>

#### Consistent hashing (sering ditanya di interview)

Teknik yang **meminimalkan redistribusi data** saat jumlah server berubah:

```text
Server A (0–120)
       /                \
Server D                  Server B (121–240)
       \                /
        Server C (241–359)      ← hash ring 0–359

Data di-hash → jatuh ke titik di ring → server yang "miliki" rentang tersebut.
Tambah/hapus server → hanya rentang kecil yang berpindah owner.
```

- Kontra (tanpa consistent hashing): tambah 1 server dari 4 → pindah ~1/4
seluruh data.
- Dengan consistent hashing: hanya data pada rentang server baru yang remap.

**Masalah yang dibuka partitioning:** join lintas partition sulit; rebalancing
data tricky saat skala berubah.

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
      Cache basi disajikan ke user
    </td>
    
    <td>
      TTL + invalidation saat write; pilih strategi write yang konsisten
    </td>
  </tr>
  
  <tr>
    <td>
      Write-back dipakai untuk data kritis (mis. transaksi)
    </td>
    
    <td>
      Write-through untuk data wajib awet; write-back untuk data derivatif
    </td>
  </tr>
  
  <tr>
    <td>
      Cache dipakai sebagai database (tanpa source of truth)
    </td>
    
    <td>
      Source of truth tetap storage; cache hanya lapisan baca
    </td>
  </tr>
  
  <tr>
    <td>
      Hash biasa saat server dinamis
    </td>
    
    <td>
      Gunakan consistent hashing
    </td>
  </tr>
  
  <tr>
    <td>
      Partition key dipilih tanpa memikirkan query
    </td>
    
    <td>
      Pilih key yang menjawab query dominan (co-location)
    </td>
  </tr>
  
  <tr>
    <td>
      Lupa dampak partitioning ke join
    </td>
    
    <td>
      Desain data agar query tidak butuh join lintas partition
    </td>
  </tr>
</tbody>
</table>

### Quick reference

- Cache: application cache (Redis) vs CDN (static media).
- Write: **through** = konsisten, lambat · **around** = hindari flooding, baca
baru lambat · **back** = cepat, berisiko data loss.
- Eviction: **LRU** (lokalitas), **FIFO** (umur), **LFU** (frekuensi).
- Partitioning: horizontal (baris) · vertical (kolom) · directory (lookup).
- Kriteria: hash-based · list · round robin · composite.
- Consistent hashing: hash ring → redistribusi minimal saat server berubah.

### Best practices

1. Sebutkan **kenapa** perlu cache ("ada query sama berulang"), baru strateginya.
2. Di interview, selalu dampingi pilihan strategi write dengan trade-off-nya.
3. Cache invalidation = bagian diskusi wajib; jangan berhenti di "pakai Redis".
4. Pilih partition key dari pola query, bukan asal field unik.
5. Untuk scale-out server pool → jawab dengan consistent hashing.

### Tautan silang

- [system-design-fundamentals](/concepts/beyond-the-roadmap/system-design-fundamentals) — langkah sebelumnya (LB, CAP).
- [sql-vs-nosql](/concepts/beyond-the-roadmap/sql-vs-nosql) — bagaimana pilihan DB mempengaruhi skema partition.
- [system-design-interview-prep](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/system-design-interview-prep.md) — jalur belajar.
- [i-aced-technical-interviews-system-design-basics](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/i-aced-technical-interviews-system-design-basics.md) — sumber.
