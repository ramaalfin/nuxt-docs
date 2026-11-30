<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="space-y-5">
      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">NAVBAR</p>
        <nav class="ds-navbar rounded-lg overflow-hidden">
          <span class="ds-navbar__brand">Katalog Kayu</span>
          <ul class="ds-navbar__links">
            <li><a class="ds-navbar__link" href="#" @click.prevent>Beranda</a></li>
            <li><a class="ds-navbar__link" href="#" @click.prevent>Katalog</a></li>
            <li><a class="ds-navbar__link" href="#" @click.prevent>Portofolio</a></li>
            <li><a class="ds-navbar__link" href="#" @click.prevent>Kontak</a></li>
          </ul>
          <button class="ds-btn ds-btn--primary ds-btn--sm">Pesan</button>
        </nav>
      </div>

      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">FOOTER</p>
        <footer class="ds-footer rounded-lg">
          <div class="ds-footer__cols">
            <div>
              <h5 class="ds-footer__title">Katalog Kayu</h5>
              <ul class="ds-footer__links">
                <li><a href="#" @click.prevent>Tentang kami</a></li>
                <li><a href="#" @click.prevent>Portofolio</a></li>
              </ul>
            </div>
            <div>
              <h5 class="ds-footer__title">Produk</h5>
              <ul class="ds-footer__links">
                <li><a href="#" @click.prevent>Meja bar</a></li>
                <li><a href="#" @click.prevent>Kursi kafe</a></li>
              </ul>
            </div>
            <div>
              <h5 class="ds-footer__title">Kontak</h5>
              <ul class="ds-footer__links">
                <li><a href="#" @click.prevent>WhatsApp</a></li>
                <li><a href="#" @click.prevent>Instagram</a></li>
              </ul>
            </div>
          </div>
          <div class="ds-footer__bottom">© 2026 Katalog Kayu. Semua hak dilindungi.</div>
        </footer>
      </div>
    </div>
  </div>
</template>
