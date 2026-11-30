<template>
  <div class="not-prose border rounded-lg bg-white dark:bg-neutral-900 shadow-sm mt-4 overflow-hidden">
    <h4 class="font-bold p-6 pb-0">Live Preview — Template: Katalog</h4>
    <div class="mt-4 border-t">
      <nav class="ds-navbar">
        <span class="ds-navbar__brand">Katalog Kayu</span>
        <ul class="ds-navbar__links">
          <li><a class="ds-navbar__link" href="#" @click.prevent>Beranda</a></li>
          <li><a class="ds-navbar__link" href="#" @click.prevent style="color: var(--ds-primary-color-default);">Katalog</a></li>
        </ul>
        <button class="ds-btn ds-btn--primary ds-btn--sm">Pesan</button>
      </nav>

      <!-- Page header -->
      <section class="ds-block" style="padding-bottom: 0;">
        <div class="ds-block__inner">
          <p class="ds-block__eyebrow">Katalog</p>
          <h2 class="ds-block__title">Meja &amp; kursi kayu solid</h2>
          <p class="ds-block__text" style="font-size: var(--ds-text-base);">Semua produk custom order — pilih model, sesuaikan ukuran dan finishing.</p>
        </div>
      </section>

      <!-- Filter -->
      <section class="ds-block" style="padding-top: 24px; padding-bottom: 24px;">
        <div class="ds-block__inner" style="display: flex; flex-wrap: wrap; gap: 8px;">
          <span class="ds-badge ds-badge--brand">Semua</span>
          <span class="ds-badge ds-badge--neutral">Bar</span>
          <span class="ds-badge ds-badge--neutral">Kafe</span>
          <span class="ds-badge ds-badge--neutral">Restoran</span>
          <span class="ds-badge ds-badge--neutral">Area Rekreasi</span>
        </div>
      </section>

      <!-- Product grid -->
      <section class="ds-block" style="padding-top: 0;">
        <div class="ds-block__inner">
          <div class="ds-product-grid">
            <article v-for="p in products" :key="p.name" class="ds-product-card">
              <div class="ds-product-card__media" role="img" :aria-label="`Foto ${p.name}`"></div>
              <div class="ds-product-card__body">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span class="ds-badge ds-badge--neutral">{{ p.category }}</span>
                  <span class="ds-badge" :class="p.stock === 'Tersedia' ? 'ds-badge--success' : 'ds-badge--warning'">{{ p.stock }}</span>
                </div>
                <h3 class="ds-product-card__name">{{ p.name }}</h3>
                <p class="ds-product-card__price">{{ p.price }}</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <footer class="ds-footer">
        <div class="ds-footer__bottom" style="margin-top: 0; border-top: none;">© 2026 Katalog Kayu.</div>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
const products = [
  { name: 'Meja Bar Jati', category: 'Bar', price: 'Mulai Rp 2.450.000', stock: 'Tersedia' },
  { name: 'Kursi Kafe Sungkai', category: 'Kafe', price: 'Mulai Rp 890.000', stock: 'Stok terbatas' },
  { name: 'Meja Hot Pot 80cm', category: 'Hot Pot', price: 'Mulai Rp 3.200.000', stock: 'Tersedia' },
  { name: 'Kursi Bar Mahoni', category: 'Bar', price: 'Mulai Rp 1.100.000', stock: 'Tersedia' },
]
</script>
