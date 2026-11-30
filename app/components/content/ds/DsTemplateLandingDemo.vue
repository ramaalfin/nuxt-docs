<template>
  <div class="not-prose border rounded-lg bg-white dark:bg-neutral-900 shadow-sm mt-4 overflow-hidden">
    <h4 class="font-bold p-6 pb-0">Live Preview — Template: Landing page</h4>
    <div class="mt-4 border-t">
      <!-- Navbar -->
      <nav class="ds-navbar">
        <span class="ds-navbar__brand">Katalog Kayu</span>
        <ul class="ds-navbar__links">
          <li><a class="ds-navbar__link" href="#" @click.prevent>Beranda</a></li>
          <li><a class="ds-navbar__link" href="#" @click.prevent>Katalog</a></li>
          <li><a class="ds-navbar__link" href="#" @click.prevent>Portofolio</a></li>
          <li><a class="ds-navbar__link" href="#" @click.prevent>Kontak</a></li>
        </ul>
        <button class="ds-btn ds-btn--primary ds-btn--sm">Pesan</button>
      </nav>

      <!-- Hero -->
      <section class="ds-hero">
        <div class="ds-hero__grid">
          <div>
            <p class="ds-block__eyebrow">Custom order</p>
            <h2 class="ds-hero__title">Meja &amp; kursi kayu solid untuk ruang Anda</h2>
            <p class="ds-hero__text">Dibuat sesuai ukuran dan kebutuhan — untuk kafe, restoran, bar, hingga area rekreasi.</p>
            <div class="ds-hero__actions">
              <button class="ds-btn ds-btn--primary ds-btn--lg">Lihat katalog</button>
              <button class="ds-btn ds-btn--outline ds-btn--lg">Konsultasi</button>
            </div>
          </div>
          <div class="ds-hero__media" role="img" aria-label="Placeholder foto hero"></div>
        </div>
      </section>

      <!-- Stats -->
      <section class="ds-block" style="background: var(--ds-bg-alternate);">
        <div class="ds-block__inner">
          <div class="ds-stats__grid">
            <div class="ds-stat"><div class="ds-stat__value">500+</div><div class="ds-stat__label">Produk terkirim</div></div>
            <div class="ds-stat"><div class="ds-stat__value">120</div><div class="ds-stat__label">Klien puas</div></div>
            <div class="ds-stat"><div class="ds-stat__value">15 thn</div><div class="ds-stat__label">Pengalaman</div></div>
            <div class="ds-stat"><div class="ds-stat__value">4.9/5</div><div class="ds-stat__label">Rating klien</div></div>
          </div>
        </div>
      </section>

      <!-- Feature -->
      <section class="ds-block">
        <div class="ds-block__inner">
          <div class="ds-feature__grid">
            <div class="ds-feature__media" role="img" aria-label="Placeholder foto proses"></div>
            <div>
              <h3 class="ds-feature__title">Dikerjakan oleh pengrajin berpengalaman</h3>
              <p class="ds-feature__text">Setiap potong dikerjakan tangan dengan kontrol kualitas di tiap tahap.</p>
              <ul class="ds-feature__list">
                <li>Kayu solid pilihan, bukan olahan</li>
                <li>Garansi konstruksi 2 tahun</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="ds-cta-band">
        <h3 class="ds-cta-band__title">Siap mewujudkan ruang Anda?</h3>
        <p class="ds-cta-band__text">Konsultasi gratis — kami bantu dari desain hingga produksi.</p>
        <div class="ds-cta-band__actions">
          <button class="ds-btn" style="background: white; color: var(--ds-primary-surface-default);">Hubungi kami</button>
        </div>
      </section>

      <!-- Footer -->
      <footer class="ds-footer">
        <div class="ds-footer__cols">
          <div>
            <h5 class="ds-footer__title">Katalog Kayu</h5>
            <ul class="ds-footer__links"><li><a href="#" @click.prevent>Tentang kami</a></li></ul>
          </div>
          <div>
            <h5 class="ds-footer__title">Kontak</h5>
            <ul class="ds-footer__links"><li><a href="#" @click.prevent>WhatsApp</a></li></ul>
          </div>
        </div>
        <div class="ds-footer__bottom">© 2026 Katalog Kayu.</div>
      </footer>
    </div>
  </div>
</template>
