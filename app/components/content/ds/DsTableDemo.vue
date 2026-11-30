<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="ds-table-wrap">
      <table class="ds-table">
        <thead>
          <tr>
            <th>Produk</th>
            <th>Kategori</th>
            <th>Harga mulai</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.name">
            <td>{{ row.name }}</td>
            <td>{{ row.category }}</td>
            <td>{{ row.price }}</td>
            <td><span class="ds-badge" :class="row.badge">{{ row.status }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
const rows = [
  { name: 'Meja Bar Jati', category: 'Bar', price: 'Rp 2.450.000', status: 'Tersedia', badge: 'ds-badge--success' },
  { name: 'Kursi Kafe Sungkai', category: 'Kafe', price: 'Rp 890.000', status: 'Stok terbatas', badge: 'ds-badge--warning' },
  { name: 'Meja Hot Pot 80cm', category: 'Hot Pot', price: 'Rp 3.200.000', status: 'Custom order', badge: 'ds-badge--brand' },
]
</script>
