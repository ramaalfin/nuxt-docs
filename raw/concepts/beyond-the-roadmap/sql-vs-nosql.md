# SQL vs NoSQL (Termasuk ACID & Indexing)

> 

## SQL vs NoSQL

Perbandingan database relasional vs non-relasional beserta ACID dan indexing —
materi wajib system design interview dari
[i-aced-technical-interviews-system-design-basics](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/i-aced-technical-interviews-system-design-basics.md).

### 1. SQL (relational)

- Data dalam **tabel dengan schema terdefinisi**; tiap row = satu record.
- Menambah kolom baru → perubahan diterapkan ke semua record di tabel.
- Contoh: **MySQL, PostgreSQL, Oracle**.

### 2. NoSQL (non-relational)

Struktur data lebih fleksibel. **Empat tipe utama:**

<table>
<thead>
  <tr>
    <th>
      Tipe
    </th>
    
    <th>
      Contoh
    </th>
    
    <th>
      Bentuk data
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
        Key-value
      </strong>
    </td>
    
    <td>
      Redis
    </td>
    
    <td>
      <code>
        key → value
      </code>
      
       sederhana
    </td>
    
    <td>
      Cache, session, leaderboard
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Document
      </strong>
    </td>
    
    <td>
      MongoDB
    </td>
    
    <td>
      Dokumen JSON/BSON
    </td>
    
    <td>
      Content, profil fleksibel
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Wide-column
      </strong>
    </td>
    
    <td>
      Cassandra
    </td>
    
    <td>
      Kolom dinamis per row
    </td>
    
    <td>
      Time-series, logging, skala besar
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Graph
      </strong>
    </td>
    
    <td>
      Neo4j**
    </td>
    
    <td>
      Node + edge
    </td>
    
    <td>
      Relasi kompleks (sosial, rekomendasi)
    </td>
  </tr>
</tbody>
</table>

### 3. Perbandingan SQL vs NoSQL

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      SQL
    </th>
    
    <th>
      NoSQL
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Structure
      </strong>
    </td>
    
    <td>
      Schema kaku (rigid)
    </td>
    
    <td>
      Schema fleksibel
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Query
      </strong>
    </td>
    
    <td>
      Standard SQL terstruktur
    </td>
    
    <td>
      Query per koleksi/dokumen (API driver masing-masing)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Scalability
      </strong>
    </td>
    
    <td>
      Umumnya vertikal; horizontal via <strong>
        sharding
      </strong>
    </td>
    
    <td>
      Umumnya horizontal
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Reliability
      </strong>
    </td>
    
    <td>
      <strong>
        ACID
      </strong>
      
      -compliant
    </td>
    
    <td>
      Sering korbankan sebagian demi performa & skala (BASE)
    </td>
  </tr>
</tbody>
</table>

### 4. ACID (jaminan transaksi SQL)

<table>
<thead>
  <tr>
    <th>
      Prinsip
    </th>
    
    <th>
      Arti
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Atomicity
      </strong>
    </td>
    
    <td>
      Transaksi selesai seluruhnya atau tidak sama sekali
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Consistency
      </strong>
    </td>
    
    <td>
      Transaksi membawa DB dari satu state valid ke state valid lainnya (menegakkan semua aturan)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Isolation
      </strong>
    </td>
    
    <td>
      Transaksi terpisah — operasi tidak saling mengganggu
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Durability
      </strong>
    </td>
    
    <td>
      Transaksi yang sudah committed tetap permanen walau terjadi failure
    </td>
  </tr>
</tbody>
</table>

### 5. Kapan pakai mana

<table>
<thead>
  <tr>
    <th>
      Pilih <strong>
        SQL
      </strong>
      
       kalau…
    </th>
    
    <th>
      Pilih <strong>
        NoSQL
      </strong>
      
       kalau…
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Butuh <strong>
        compliance/ACID
      </strong>
      
       (aplikasi finansial)
    </td>
    
    <td>
      Volume besar data <strong>
        unstructured
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      Struktur data <strong>
        tidak sering berubah
      </strong>
    </td>
    
    <td>
      Butuh <strong>
        rapid development
      </strong>
      
       + fleksibilitas skema
    </td>
  </tr>
  
  <tr>
    <td>
      Perlu relasi & join antar tabel
    </td>
    
    <td>
      Skala horizontal agresif
    </td>
  </tr>
</tbody>
</table>

### 6. Indexing (mempercepat query lambat)

Masalah: query tanpa index → **full table scan** (telusuri seluruh tabel tiap
kali). Index = struktur data terpisah yang menunjuk ke lokasi data asli.

<table>
<thead>
  <tr>
    <th>
      Jenis index
    </th>
    
    <th>
      Definisi
    </th>
    
    <th>
      Contoh penggunaan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Primary key
      </strong>
    </td>
    
    <td>
      Unique identifier tiap record
    </td>
    
    <td>
      <code>
        id
      </code>
      
       — satu per tabel
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Secondary
      </strong>
    </td>
    
    <td>
      Index pada kolom non-primary
    </td>
    
    <td>
      Cari user berdasarkan <code>
        first_name
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Composite
      </strong>
    </td>
    
    <td>
      Index pada beberapa kolom
    </td>
    
    <td>
      Query <code>
        first_name + last_name
      </code>
      
       bersamaan
    </td>
  </tr>
  
  <tr>
    <td>
      <em>
        (bukan index)
      </em>
      
       <strong>
        Foreign key
      </strong>
    </td>
    
    <td>
      Constraint relasi antar tabel
    </td>
    
    <td>
      Integritas referensial
    </td>
  </tr>
</tbody>
</table>

**Trade-off (wajib disebut di interview):**

```text
Index  → read DRAMATIS lebih cepat
       → write (insert/update/delete) LEBIH LAMBAT
         karena index ikut diperbarui setiap kali
```

→ Buat index **sadar & tertarget**, jangan menumpuk tanpa melihat pola query.

### Alur keputusan di interview

```text
Butuh relasi + ACID + skema stabil?  ──ya──→  SQL
        │tidak
        ▼
Data unstructured / perlu fleksibel / skala horizontal? ──ya──→ NoSQL
        │                                            (pilih tipe:
        ▼                                             KV/doc/wide/graph)
Query lambat? ──ya──→ analisis pola query → buat index
        │
        ▼
DB mentok scale vertikal? ──ya──→ partitioning (lihat
                                  [[caching-and-partitioning]])
```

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
      "NoSQL selalu lebih scalable"
    </td>
    
    <td>
      SQL bisa horizontal via sharding — sebutkan trade-off konsistensi
    </td>
  </tr>
  
  <tr>
    <td>
      Membuat banyak index "biar cepat" tanpa data
    </td>
    
    <td>
      Tiap index memperlambat write; audit query dulu
    </td>
  </tr>
  
  <tr>
    <td>
      Composite index dibuat urutan kolomnya salah
    </td>
    
    <td>
      Pilihanan urutan kolom mengikuti pola query prefix
    </td>
  </tr>
  
  <tr>
    <td>
      Memilih NoSQL demi "kekinian" padahal data relasional
    </td>
    
    <td>
      Kembalikan ke requirement: relasi + transaksi → SQL
    </td>
  </tr>
  
  <tr>
    <td>
      ACID diartikan cuma "atomicity"
    </td>
    
    <td>
      Sebut 4 prinsip lengkap + bedakan dengan BASE
    </td>
  </tr>
</tbody>
</table>

### Quick reference

- SQL: tabel, schema kaku, ACID, vertikal (+sharding), MySQL/PostgreSQL/Oracle.
- NoSQL 4 tipe: key-value (Redis) · document (MongoDB) · wide-column (Cassandra)
· graph (Neo4j).
- ACID: Atomicity · Consistency · Isolation · Durability.
- Index: primary · secondary · composite — mempercepat read, memperlambat write.
- SQL untuk: ACID/finansial + skema stabil. NoSQL untuk: data unstructured +
fleksibilitas + skalabilitas horizontal.

### Best practices

1. Di interview, jawab pilihan database dengan **2–3 requirement**, bukan opini.
2. Selalu dampingi "pakai index" dengan konsekuensi write-nya.
3. Sebutkan tipe NoSQL yang spesifik (bukan cuma "NoSQL") saat merekomendasikan.
4. Untuk skema yang akan berubah sering → document/KV lebih toleran.
5. Untuk data relasional dengan laporan join → SQL, lalu optimasi dengan index.

### Tautan silang

- [system-design-fundamentals](/concepts/beyond-the-roadmap/system-design-fundamentals) — CAP (konsistensi vs ketersediaan).
- [caching-and-partitioning](/concepts/beyond-the-roadmap/caching-and-partitioning) — lanjutan setelah DB dipilih (cache + sharding).
- [system-design-interview-prep](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/system-design-interview-prep.md) — jalur belajar.
- [i-aced-technical-interviews-system-design-basics](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/i-aced-technical-interviews-system-design-basics.md) — sumber.
