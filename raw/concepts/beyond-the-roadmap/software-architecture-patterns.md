# Software Architecture Patterns (Micro-frontends, BFF, API Gateway, Event-Driven)

Empat pola arsitektur yang umum dipakai dalam sistem perangkat lunak modern, terutama di era microservices dan front-end yang kompleks: **micro-frontends**, **BFF (Backend for Frontend)**, **API Gateway**, dan **event-driven**. Halaman ini membahas masing-masing pola secara detail, kapan pakai, trade-off, serta hubungan antar pola — disusun sebagai referensi untuk desain sistem dan wawancara system design.

> **Posisi dalam roadmap:** topik umum arsitektur sistem (di luar urutan 1–82 roadmap.sh/vue). Tautan silang ke [system-design-fundamentals](/concepts/beyond-the-roadmap/system-design-fundamentals), [caching-and-partitioning](/concepts/beyond-the-roadmap/caching-and-partitioning), dan [system-design-interview-prep](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/system-design-interview-prep.md).

---

## 1. Kenapa butuh pola arsitektur ini?

Sistem perangkat lunak yang tumbuh cenderung mengalami dua masalah:

- **Front-end monolitik menjadi sulit dirawat:** semakin banyak fitur dan tim, semakin sering kode saling bertabrakan, build lama, dan satu tim menunggu tim lain sebelum deploy.
- **Back-end microservices banyak dan berserakan:** klien (web, mobile, SPA) harus memanggil banyak endpoint yang berbeda, menangani autentikasi ulang, dan menggabungkan data sendiri — berat untuk klien dan rawan over-fetching/under-fetching.

Keempat pola di atas adalah jawaban untuk masalah-masalah itu, masing-masing dengan fokus yang berbeda:

<table>
<thead>
  <tr>
    <th>
      Pola
    </th>
    
    <th>
      Fokus utama
    </th>
    
    <th>
      Masalah yang diatasi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Micro-frontends
      </strong>
    </td>
    
    <td>
      Front-end
    </td>
    
    <td>
      Monolitik front-end sulit di-scale per tim
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        BFF
      </strong>
    </td>
    
    <td>
      Lapisan backend per klien
    </td>
    
    <td>
      Klien memanggil terlalu banyak endpoint, data belum pas untuk UI
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        API Gateway
      </strong>
    </td>
    
    <td>
      Pintu masuk back-end
    </td>
    
    <td>
      Klien tahu struktur back-end dalam, banyak titik kontrol yang harus dielola
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Event-Driven
      </strong>
    </td>
    
    <td>
      Komunikasi antar layanan
    </td>
    
    <td>
      Panggilan sinkron membuat sistem saling terblokir dan rapuh
    </td>
  </tr>
</tbody>
</table>

---

## 2. Micro-frontends

### Apa itu

**Micro-frontends** adalah pendekatan membagi front-end monolitik menjadi beberapa aplikasi kecil yang dapat dikembangkan, di-uji, dan di-deploy secara independen oleh tim yang berbeda. Setiap micro-frontend biasanya bertanggung jawab atas satu domain atau capability bisnis dan digabungkan menjadi satu pengalaman pengguna yang utuh.

### Cara kerja

Ada dua cara utama mengintegrasikan micro-frontends:

1. **Integrasi runtime** — setiap micro-frontend di-load secara independen di browser (via iframe, web component, atau JavaScript runtime seperti Module Federation), lalu disatukan oleh container/shell aplikasi.
2. **Integrasi build time** — semua micro-frontend digabungkan pada waktu build menjadi satu bundle, tapi masih dikelola oleh tim yang berbeda di repository yang terpisah (monorepo atau multi-repo).

### Kelebihan

- **Tim bekerja independen:** satu tim dapat merilis fitur tanpa menunggu tim lain.
- **Deploy kecil & cepat:** hanya micro-frontend yang berubah yang di-deploy, risiko regresi lebih rendah.
- **Teknologi bervariasi:** tiap micro-frontend boleh menggunakan framework atau versi yang berbeda sesuai kebutuhan domain.
- **Scale organisasi:** cocok untuk organisasi besar dengan banyak tim front-end.

### Kekurangan & risiko

- **Duplikasi kode & dependency:** library yang sama mungkin ter-load beberapa kali jika tidak di-share dengan hati-hati.
- **Ukuran bundle lebih besar:** jika setiap micro-frontend membawa dependency sendiri, total payload browser meningkat.
- **Konsistensi UX sulit dijaga:** desain dan interaksi bisa berbeda antar micro-frontend jika tidak ada design system bersama.
- **Integrasi kompleks:** routing, state sharing, dan autentikasi lintas micro-frontend butuh pola standar.
- **Pengujian lintas micro-frontend:** E2E test menjadi lebih sulit karena melibatkan banyak aplikasi.

### Kapan cocok

- Organisasi dengan banyak tim front-end yang bekerja pada domain berbeda.
- Kebutuhan deploy independen per fitur/domain.
- Tim ingin bebas memilih teknologi per domain (dalam batas yang wajar).

### Kapan TIDAK cocok

- Aplikasi kecil dengan satu tim — overhead integrasi tidak sebanding dengan manfaat.
- Butuh konsistensi visual yang sangat ketat dan tidak ada design system bersama.
- Kinerja awal (initial load) sangat kritis dan bandwidth terbatas.

---

## 3. BFF (Backend for Frontend)

### Apa itu

**BFF (Backend for Frontend)** adalah lapisan backend yang dirancang khusus untuk satu jenis klien (misalnya aplikasi web, aplikasi mobile, atau SPA tertentu). Alih-alih klien memanggil banyak microservices langsung dan menggabungkan data sendiri, klien hanya memanggil satu endpoint BFF-nya, dan BFF bertanggung jawab mengambil data dari banyak layanan lalu menyajikannya dalam format yang siap pakai untuk UI.

### Cara kerja

```text
Klien (web) ──► BFF Web ──► Microservice A
                     │          ├─► Microservice B
                     │          └─► Microservice C
                     └──► gabungkan data → format UI → kembali ke klien
```

Setiap platform klien punya BFF-nya sendiri (BFF Web, BFF Mobile, BFF SPA), meskipun mereka bisa berbagi logika inti melalui library internal.

### Kelebihan

- **Klien sederhana:** satu panggilan API untuk semua data yang dibutuhkan layar.
- **Data siap pakai untuk UI:** BFF menyiapkan format data sesuai kebutuhan antarmuka, tidak perlu transformasi di klien.
- **Mengurangi over-fetching / under-fetching:** klien hanya menerima data yang dipakai layar tersebut.
- **Logika gabungan data dipindahkan dari klien ke server:** klien lebih ringan dan cepat merespons.
- **Optimasi per platform:** BFF Mobile bisa mengirim data lebih ringan untuk jaringan seluler.

### Kekurangan & risiko

- **Banyak BFF harus di-maintain:** satu BFF per platform berarti lebih banyak kode backend yang dielola.
- **Potensi duplikasi logika:** logika bisnis yang sama bisa terduplikasi antar BFF jika tidak di-share.
- **Titik tunggal gagal per platform:** jika BFF Web down, seluruh front-end web terpadu ganggu.
- **Versi API BFF perlu dikelola:** perubahan di BFF dapat memaksa update pada klien yang terkait.

### Kapan cocok

- Banyak platform klien (web, mobile, SPA) dengan kebutuhan data yang berbeda.
- Front-end kompleks yang butuh data dari banyak microservices sekaligus.
- Ingin mengurangi beban pemrosesan data di klien (mis. perangkat mobile dengan baterai terbatas).

### Kapan TIDAK cocok

- Hanya satu platform klien — langsung panggil API Gateway atau microservices sudah cukup.
- Tim backend sangat terbatas — memelihara banyak BFF akan memberatkan mereka.

---

## 4. API Gateway

### Apa itu

**API Gateway** adalah pintu masuk tunggal untuk semua request klien menuju back-end (biasanya sekelompok microservices). Alih-alih klien tahu alamat setiap microservice dan memanggilnya langsung, semua request melalui gateway yang lalu melakukan routing ke layanan tujuan.

### Cara kerja

```text
Klien ──► API Gateway ──► Microservice A
                     ├─► Microservice B
                     └─► Microservice C
```

Gateway menangani cross-cutting concern: routing, autentikasi/otorisasi, rate limiting, SSL termination, transformasi request/response, dan logging/monitoring terpusat.

### Kelebihan

- **Klien tidak tahu struktur back-end dalam:** klien hanya perlu satu endpoint gateway.
- **Satu titik kontrol keamanan & monitoring:** autentikasi, rate limiting, dan audit dielola di satu tempat.
- **Mudah menambah/mengubah layanan:** klien tidak perlu berubah saat struktur microservices diubah.
- **Gabungan response:** gateway dapat menggabungkan response dari banyak layanan menjadi satu (aggregation).

### Kekurangan & risiko

- **Bottleneck & titik tunggal gagal:** semua traffic melewati gateway, jika gateway down seluruh sistem terpadu ganggu.
- **Latency tambahan:** setiap request melewati satu lompatan lebih sebelum sampai ke layanan tujuan.
- **Konfigurasi kompleks:** semakin banyak layanan dan aturan routing, konfigurasi gateway semakin rumit.
- **Perlu scaling gateway sendiri:** gateway harus dapat menangani traffic puncak semua klien.

### Kapan cocok

- Sistem microservices dengan banyak klien yang berbeda.
- Kebutuhan keamanan, autentikasi, dan monitoring terpusat.
- Banyak versi API yang harus dikelola atau di-deprecate secara bertahap.

### Kapan TIDAK cocok

- Sistem kecil dengan satu atau dua layanan — overhead gateway tidak sebanding.
- Klien sudah bisa memanggil layanan langsung dan butuh latency minimum mungkin.

---

## 5. Event-Driven Architecture

### Apa itu

**Event-driven** adalah pola di mana komponen berkomunikasi lewat event (pesan yang menyatakan sesuatu yang telah terjadi) melalui message broker atau event bus, bukan dengan panggilan sinkron langsung (HTTP/RPC). Produsen mem-publish event tanpa tahu siapa konsumen; konsumen berlangganat event yang relevan dan merespons secara asinkron.

### Cara kerja

```text
Produsen ──► Message Broker / Event Bus ──► Konsumen A
                                     ├─► Konsumen B
                                     └─► Konsumen C
```

Contoh event: `OrderPlaced`, `PaymentCompleted`, `InventoryUpdated`, `UserRegistered`.

### Kelebihan

- **Loose coupling:** produsen tidak tahu siapa konsumen, tidak ada dependensi langsung antar komponen.
- **Skalabilitas tinggi:** produsen dan konsumen dapat diskalakan secara independen.
- **Sistem tetap responsif:** produsen tidak menunggu konsumen selesai memproses (tidak blokir).
- **Mudah menambahkan konsumen baru:** cukup berlanggan ke event yang sudah ada, tidak perlu mengubah produsen.
- **Reaktifitas:** sistem dapat merespons peristiwa segera setelah terjadi.

### Kekurangan & risiko

- **Eventual consistency:** data tidak segera konsisten di semua komponen; ada jeda waktu antara event dipublish dan diproses.
- **Debugging & pelacakan alur sulit:** susah melacak satu transaksi lintas banyak konsumen secara asinkron.
- **Pesan duplikat & urutan event:** broker mungkin mengirim pesan lebih dari sekali, atau event tiba urutan yang tidak diinginkan.
- **Operasi broker tambahan:** perlu mengelola, memantau, dan memelihara message broker (Kafka, RabbitMQ, AWS SQS/SNS, dll.).
- **Handling gagal kompleks:** perlu strategi retry, dead-letter queue, dan idempotensi pada konsumen.

### Kapan cocok

- Sistem yang butuh reaktifitas tinggi dan respons cepat ke pengguna.
- Alur bisnis yang dapat dipecah menjadi serangkaian event (mis. pemesanan → pembayaran → pengiriman).
- Banyak komponen yang perlu merespons satu peristiwa yang sama (mis. saat pesanan dibuat, perbarui stok, kirim email, update analitik).

### Kapan TIDAK cocok

- Butuh konsistensi segera (strong consistency) dalam satu transaksi — gunakan panggilan sinkron atau saga pattern dengan hati-hati.
- Alur sederhana dengan hanya dua komponen — overhead event tidak sebanding.
- Tim belum berpengalaman dengan sistem terdistribusi — debugging event-driven butuh keterampilan khusus.

---

## 6. Perbandingan keempat pola

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      Micro-frontends
    </th>
    
    <th>
      BFF
    </th>
    
    <th>
      API Gateway
    </th>
    
    <th>
      Event-Driven
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Lapisan
      </strong>
    </td>
    
    <td>
      Front-end
    </td>
    
    <td>
      Backend (per klien)
    </td>
    
    <td>
      Backend (pintu masuk)
    </td>
    
    <td>
      Antar layanan
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Tujuan utama
      </strong>
    </td>
    
    <td>
      Tim independen, deploy cepat
    </td>
    
    <td>
      Data siap UI per platform
    </td>
    
    <td>
      Satu entry point, kontrol terpusat
    </td>
    
    <td>
      Komunikasi asinkron, loose coupling
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Klien tahu back-end dalam?
      </strong>
    </td>
    
    <td>
      Tidak relevan (front-end)
    </td>
    
    <td>
      Tidak (BFF menyembunyikan)
    </td>
    
    <td>
      Tidak (gateway menyembunyikan)
    </td>
    
    <td>
      Tidak relevan
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Sinkron atau asinkron
      </strong>
    </td>
    
    <td>
      Sinkron (render UI)
    </td>
    
    <td>
      Sinkron (request-response)
    </td>
    
    <td>
      Sinkron (request-response)
    </td>
    
    <td>
      Asinkron (event)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Titik tunggal gagal
      </strong>
    </td>
    
    <td>
      Container/shell (jika ada)
    </td>
    
    <td>
      Setiap BFF per platform
    </td>
    
    <td>
      Gateway
    </td>
    
    <td>
      Message broker
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Keterlambatan data
      </strong>
    </td>
    
    <td>
      Real-time
    </td>
    
    <td>
      Real-time
    </td>
    
    <td>
      Real-time
    </td>
    
    <td>
      Eventual consistency
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Kompleksitas operasi
      </strong>
    </td>
    
    <td>
      Tinggi (banyak aplikasi front-end)
    </td>
    
    <td>
      Sedang (banyak BFF)
    </td>
    
    <td>
      Sedang (satu gateway)
    </td>
    
    <td>
      Tinggi (broker + konsumen)
    </td>
  </tr>
</tbody>
</table>

---

## 7. Hubungan antar pola (praktek nyata)

Keempat pola tidak saling eksklusif — sering digunakan bersama dalam satu sistem:

1. **API Gateway + BFF:** Klien mengakses API Gateway, yang route request ke BFF yang sesuai dengan platform klien (web vs mobile). Gateway menangani autentikasi dan rate limiting; BFF menangani pengumpulan dan format data untuk UI.
2. **BFF + Micro-frontends:** Setiap micro-frontend memiliki BFF-nya sendiri yang menyediakan data untuk domain tersebut, sehingga micro-frontend tetap ringan dan fokus pada tampilan.
3. **Micro-frontends + Event-Driven:** Back-end yang mendukung masing-masing micro-frontend berkomunikasi lewat event, sehingga perubahan di satu domain (mis. pembayaran) dapat memicu pembaruan di domain lain (mis. inventaris, notifikasi) secara asinkron.
4. **API Gateway + Event-Driven:** Gateway dapat mem-publish event saat request masuk (mis. `ApiRequestReceived`) untuk keperluan audit dan monitoring, tanpa menahan response ke klien.

### Contoh alur gabungan

Pengguna melakukan pembelian di toko online:

1. Front-end (micro-frontend "checkout") mengirim request ke **API Gateway**.
2. Gateway route ke **BFF Web** yang khusus untuk platform web.
3. BFF Web memanggil beberapa layanan back-end dan menggabungkan data pembelian.
4. Saat pembayaran berhasil, layanan pembayaran publish event `PaymentCompleted` via message broker.
5. Konsumen event: layanan inventaris mengurangi stok, layanan notifikasi mengirim email konfirmasi, dan layanan analistik mencatat konversi — semuanya secara asinkron.

---

## 8. Pitfall & solusi

<table>
<thead>
  <tr>
    <th>
      Pitfall
    </th>
    
    <th>
      Penyebab
    </th>
    
    <th>
      Solusi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Duplikasi library di micro-frontends
    </td>
    
    <td>
      Setiap micro-frontend bawa dependency sendiri
    </td>
    
    <td>
      Share library umum via package terpisah / federated module; batasi versi
    </td>
  </tr>
  
  <tr>
    <td>
      Inkonsepansi UX
    </td>
    
    <td>
      Tanpa design system bersama
    </td>
    
    <td>
      Buat design system & component library yang di-pakai semua micro-frontend
    </td>
  </tr>
  
  <tr>
    <td>
      BFF menjadi monolitik baru
    </td>
    
    <td>
      Logika bisnis terduplikasi di semua BFF
    </td>
    
    <td>
      Ekstrak logika inti ke shared library / internal service yang dipakai semua BFF
    </td>
  </tr>
  
  <tr>
    <td>
      Gateway menjadi bottleneck
    </td>
    
    <td>
      Semua traffic lewat satu gateway
    </td>
    
    <td>
      Scale gateway secara horizontal; gunakan caching & rate limiting agar tidak overload
    </td>
  </tr>
  
  <tr>
    <td>
      Data tidak konsisten (event-driven)
    </td>
    
    <td>
      Konsumen memproses event dengan jeda
    </td>
    
    <td>
      Terima eventual consistency; desain UI untuk tampilkan status "sedang diproses"
    </td>
  </tr>
  
  <tr>
    <td>
      Pesan duplikat di event
    </td>
    
    <td>
      Broker mengirim ulang pesan
    </td>
    
    <td>
      Buat konsumen idempotent (proses yang sama dua kali hasilnya sama)
    </td>
  </tr>
  
  <tr>
    <td>
      Sulit debug alur event
    </td>
    
    <td>
      Tidak ada lintasan permintaan tunggal
    </td>
    
    <td>
      Gunakan correlation ID / trace ID yang dilewatkan di setiap event; distributed tracing
    </td>
  </tr>
  
  <tr>
    <td>
      Circuit breaker tidak ada
    </td>
    
    <td>
      Satu layanan lambat menurunkan semua konsumen
    </td>
    
    <td>
      Terapkan circuit breaker & timeout pada produsen dan konsumen
    </td>
  </tr>
</tbody>
</table>

---

## 9. Quick reference

- **Micro-frontends:** pecah front-end per domain/tim, deploy independen, waspadai duplikasi bundle & inkonsepansi UX.
- **BFF:** satu backend per platform klien, data siap UI, kurangi beban klien, waspadai banyak BFF yang harus dirawat.
- **API Gateway:** satu pintu masuk ke back-end, routing + keamanan terpusat, waspadai bottleneck & latency tambahan.
- **Event-Driven:** komponen bicara lewat event asinkron, loose coupling & skalabilitas tinggi, waspadai eventual consistency & pesan duplikat.
- **Kombinasikan:** API Gateway → BFF → micro-frontends di depan; event-driven di antara layanan back-end.

---

## 10. Best practices

- Tentukan **batas domain (bounded context)** yang jelas sebelum pecah menjadi micro-frontend atau microservice.
- Pakai **design system bersama** agar micro-frontends terlihat seragam.
- Bagi **BFF per platform**, bukan per fitur; ekstrak logika bersama ke library internal.
- Terapkan **rate limiting, autentikasi, dan circuit breaker** di API Gateway.
- Buat **konsumen event idempotent** dan gunakan **dead-letter queue** untuk pesan yang gagal diproses.
- Pantau **latency gateway** dan **ukuran bundle micro-frontend** secara teratur.
- Dokumentasikan **skema event** (nama, payload, versi) agar produsen dan konsumen selaras.

---

## 11. Sumber & referensi

- Martin Fowler — Micro-frontends: [https://martinfowler.com/articles/micro-frontends.html](https://martinfowler.com/articles/micro-frontends.html)
- Sam Newman — BFF pattern: [https://samnewman.io/patterns/architectural/bff/](https://samnewman.io/patterns/architectural/bff/)
- AWS — API Gateway: [https://aws.amazon.com/api-gateway/](https://aws.amazon.com/api-gateway/)
- Enterprise Integration Patterns: [https://www.enterpriseintegrationpatterns.com/](https://www.enterpriseintegrationpatterns.com/)
- Video sumber: [every-software-architecture-pattern-explained](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/every-software-architecture-pattern-explained.md) (theSeniorDev, [https://youtu.be/2malNzTrMN0](https://youtu.be/2malNzTrMN0)) — transkrip tidak tersedia saat ingest; rangkuman di atas berdasarkan pengetahuan umum pola arsitektur.

---

## 12. Tautan silak & urutan terkait

- Sebelumnya: [system-design-fundamentals](/concepts/beyond-the-roadmap/system-design-fundamentals) (fondasi distributed system, CAP, load balancing)
- Sesudahnya: [caching-and-partitioning](/concepts/beyond-the-roadmap/caching-and-partitioning) (strategi cache & partisi data, relevan saat memecah sistem)
- Terkait: [sql-vs-nosql](/concepts/beyond-the-roadmap/sql-vs-nosql) (pilihan database untuk event-driven & partisi domain)
- Terkait: [system-design-interview-prep](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/system-design-interview-prep.md) (topik wawancara sistem skala besar)
- Sumber video: [every-software-architecture-pattern-explained](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/sources/every-software-architecture-pattern-explained.md) — kanal [theseniordev](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/entities/theseniordev.md)
