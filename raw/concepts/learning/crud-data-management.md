# CRUD Data Management — Ringkasan

Implementasi detail CRUD lengkap (tabel index, tambah, edit, detail, hapus via modal) telah dipindah ke folder kasus:

[index](/concepts/cases/crud)

Berikut adalah gambaran singkat setiap file kasus di `wiki/concepts/cases/crud/`:

<table>
<thead>
  <tr>
    <th>
      File
    </th>
    
    <th>
      Isi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <a href="/concepts/cases/crud">
        index
      </a>
    </td>
    
    <td>
      Overview, data model & API service (fetch native), routing, cross-reference ke 13 konsep terkait, pitfall
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-index">
        item-index
      </a>
    </td>
    
    <td>
      Halaman utama — tabel data + kontrol modal visibility (Options API & Composition API)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-add">
        item-add
      </a>
    </td>
    
    <td>
      Modal Tambah data (form baru)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-edit">
        item-edit
      </a>
    </td>
    
    <td>
      Modal Edit data (form ubah, fetch detail saat dibuka)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-detail">
        item-detail
      </a>
    </td>
    
    <td>
      Modal Detail data (lihat read-only)
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/item-delete">
        item-delete
      </a>
    </td>
    
    <td>
      Modal Konfirmasi Hapus
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/cases/crud/pinia-store">
        pinia-store
      </a>
    </td>
    
    <td>
      Pinia store — state global untuk data yang dibuka banyak komponen
    </td>
  </tr>
</tbody>
</table>

Setiap file kasus menyediakan kode lengkap dalam **dua gaya API berdampingan**: Options API dan Composition API (`<script setup>`).

Semua operasi CRUD menggunakan **modal/popup** (via `<teleport to="body">`) supaya pengguna tidak keluar dari halaman index saat menambah, mengubah, melihat detail, atau konfirmasi hapus.

Jika ingin halaman terpisah (bukan modal), tambahkan route untuk `/items/create`, `/items/:id/edit`, dan `/items/:id/detail`, lalu gunakan pola yang sama di tiap halaman.
