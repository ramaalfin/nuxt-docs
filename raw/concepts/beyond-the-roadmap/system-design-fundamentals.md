# System Design Fundamentals (Distributed Systems, CAP, Load Balancing)

> 

## System Design Fundamentals

Fondasi system design interview: karakteristik distributed system, trade-off
CAP theorem, dan load balancing — semua dipelajari lewat studi kasus social
media platform dari [i-aced-technical-interviews-system-design-basics](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/i-aced-technical-interviews-system-design-basics.md).

### 1. Distributed system

Jaringan komputer independen yang bekerja sebagai satu sistem koheren.
Start point: satu web server + satu database → tak scale → tambah server →
muncul kebutuhan baru (koordinasi, load, gagal).

### 2. Karakteristik sistem

<table>
<thead>
  <tr>
    <th>
      Karakteristik
    </th>
    
    <th>
      Definisi
    </th>
    
    <th>
      Cara dicapai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Scalability
      </strong>
    </td>
    
    <td>
      Kemampuan menghadapi tuntutan yang tumbuh
    </td>
    
    <td>
      Horizontal (tambah server) vs vertical (upgrade hardware)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Reliability
      </strong>
    </td>
    
    <td>
      Tetap berfungsi benar saat komponen gagal
    </td>
    
    <td>
      Redundansi, failover
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Availability
      </strong>
    </td>
    
    <td>
      % waktu sistem operasional
    </td>
    
    <td>
      Express dalam "nines"
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Efficiency
      </strong>
    </td>
    
    <td>
      Dua ukuran
    </td>
    
    <td>
      <strong>
        Latency
      </strong>
      
       (delay sampai response pertama) vs <strong>
        throughput
      </strong>
      
       (operasi per waktu)
    </td>
  </tr>
</tbody>
</table>

**Availability nines:**

<table>
<thead>
  <tr>
    <th>
      SLA
    </th>
    
    <th>
      Downtime/tahun
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      99%
    </td>
    
    <td>
      3,65 hari
    </td>
  </tr>
  
  <tr>
    <td>
      99.9%
    </td>
    
    <td>
      8,76 jam
    </td>
  </tr>
  
  <tr>
    <td>
      99.99%
    </td>
    
    <td>
      52,6 menit
    </td>
  </tr>
  
  <tr>
    <td>
      99.999%
    </td>
    
    <td>
      5,26 menit
    </td>
  </tr>
</tbody>
</table>

Trade-off antar karakteristik adalah inti dari interview: tujuannya
**menyeimbangkan faktor sesuai requirement**, bukan mengoptimalkan satu saja.

### 3. CAP theorem

Sistem terdistribusi hanya bisa menjamin **2 dari 3**:

```text
Consistency (C)
           /\
          /  \
         /    \
        /__  __\
  Availability   Partition
      (A)       Tolerance (P)
```

<table>
<thead>
  <tr>
    <th>
      Properti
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
        Consistency
      </strong>
    </td>
    
    <td>
      Semua node menampilkan data identik; read selalu mencerminkan write terbaru
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Availability
      </strong>
    </td>
    
    <td>
      Setiap request dapat response — tanpa jaminan data terbaru
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Partition tolerance
      </strong>
    </td>
    
    <td>
      Sistem tetap berfungsi walau ada network failure antar node
    </td>
  </tr>
</tbody>
</table>

**Dalam praktik:** jaringan tidak bisa dijamin 100% → P hampir selalu dipilih,
sehingga pilihannya realistisnya **CP** (konsistensi saat partisi, mis. sistem
finansial) vs **AP** (tersedia walau data mungkin stale, mis. DNS/caching-heavy).

### 4. Load balancing

Masalah: server menerima beban tidak merata; satu server down.

**Fungsi:** distribusi request ke banyak server + hanya kirim traffic ke server
sehat (health check).

**Level penempatan:**

```text
User → [LB] → Web servers
                 ↓
            [LB] → App servers
                      ↓
                 [LB] → Databases
```

**Algoritma:**

<table>
<thead>
  <tr>
    <th>
      Algoritma
    </th>
    
    <th>
      Cara kerja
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
        Least connection
      </strong>
    </td>
    
    <td>
      Kirim ke server dengan koneksi aktif paling sedikit
    </td>
    
    <td>
      Beban per-request bervariasi
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Round robin
      </strong>
    </td>
    
    <td>
      Putar daftar server secara sekuensial
    </td>
    
    <td>
      Beban merata, sederhana
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        IP hash
      </strong>
    </td>
    
    <td>
      Hash IP client → pilih server
    </td>
    
    <td>
      Perlu sticky session
    </td>
  </tr>
</tbody>
</table>

**SPOF:** load balancer sendiri bisa jadi single point of failure →
solusi: **standby LB**; jika primary gagal, sekunder mengambil alih.

### Contoh interview framing

Pertanyaan interviewer: *"Design a social media platform yang handle jutaan
request."* Jawaban berurutan:

1. Single server → identifikasi bottleneck (tak scale).
2. Tambah web server horizontal → perlu **load balancer**.
3. Pilih algoritma sesuai requirement (mis. IP hash kalau ada session state).
4. Redundanikan LB-nya (SPOF).
5. Lanjut ke data layer: caching → pilihan database → index → partitioning
(lihat [caching-and-partitioning](/concepts/beyond-the-roadmap/caching-and-partitioning) dan [sql-vs-nosql](/concepts/beyond-the-roadmap/sql-vs-nosql)).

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
      Menyebut "CAP = pilih 2" tanpa konteks praktis
    </td>
    
    <td>
      Jelaskan: P hampir selalu ada → diskusi CP vs AP
    </td>
  </tr>
  
  <tr>
    <td>
      Lupa LB juga bisa gagal
    </td>
    
    <td>
      Selalu sebut redundancy/failover untuk LB
    </td>
  </tr>
  
  <tr>
    <td>
      Optimalkan latency tapi abaikan throughput (atau sebaliknya)
    </td>
    
    <td>
      Sebut keduanya dan trade-off-nya
    </td>
  </tr>
  
  <tr>
    <td>
      Langsung lompat ke microservice tanpa justifikasi requirement
    </td>
    
    <td>
      Ikuti bottleneck-driven: sebutkan masalah dulu, baru komponen
    </td>
  </tr>
  
  <tr>
    <td>
      Menyamakan scalability = availability
    </td>
    
    <td>
      Bedakan: scale saat tumbuh vs tetap hidup saat gagal
    </td>
  </tr>
</tbody>
</table>

### Quick reference

- Horizontal scaling = tambah mesin; vertical = upgrade mesin.
- 99,9% = 8,76 jam/tahun; 99,99% = 52,6 menit/tahun.
- CAP: Consistency · Availability · Partition tolerance — praktik: CP vs AP.
- LB algorithms: least connection · round robin · IP hash.
- LB = potensi SPOF → standby.
- Latency = waktu ke response pertama; throughput = operasi per waktu.

### Best practices

1. Selalu mulai dari requirement (scale, consistency, budget) sebelum desain.
2. Sebutkan trade-off setiap kali memilih komponen ("saya pilih X, konsekuensinya Y").
3. Latiskan interview: 1 server → +LB → +cache → DB choice → index →
partitioning → (lanjut) replication, queues.
4. Catat angka SLA (nines) karena sering ditanya konversinya.

### Tautan silang

- [caching-and-partitioning](/concepts/beyond-the-roadmap/caching-and-partitioning) — langkah berikutnya dalam studi kasus.
- [sql-vs-nosql](/concepts/beyond-the-roadmap/sql-vs-nosql) — pilihan data layer.
- [system-design-interview-prep](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/system-design-interview-prep.md) — jalur belajar interview.
- [i-aced-technical-interviews-system-design-basics](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/i-aced-technical-interviews-system-design-basics.md) — sumber.
