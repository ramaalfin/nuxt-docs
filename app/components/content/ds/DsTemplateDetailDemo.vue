<template>
  <div class="not-prose border rounded-lg bg-white dark:bg-neutral-900 shadow-sm mt-4 overflow-hidden">
    <h4 class="font-bold p-6 pb-0">Live Preview — Template: Detail produk</h4>
    <div class="mt-4 border-t">
      <nav class="ds-navbar">
        <span class="ds-navbar__brand">Katalog Kayu</span>
        <ul class="ds-navbar__links">
          <li><a class="ds-navbar__link" href="#" @click.prevent>Katalog</a></li>
        </ul>
        <button class="ds-btn ds-btn--primary ds-btn--sm">Pesan</button>
      </nav>

      <!-- Breadcrumb -->
      <section class="ds-block" style="padding-bottom: 0;">
        <div class="ds-block__inner">
          <p style="font-size: var(--ds-text-xs); color: var(--ds-color-subtle);">
            <a href="#" @click.prevent style="color: var(--ds-link-color-default);">Katalog</a>
            <span> / </span>
            <a href="#" @click.prevent style="color: var(--ds-link-color-default);">Bar</a>
            <span> / </span>
            <span style="color: var(--ds-color-default);">Meja Bar Jati</span>
          </p>
        </div>
      </section>

      <!-- Detail -->
      <section class="ds-block">
        <div class="ds-block__inner">
          <div class="ds-feature__grid">
            <div class="ds-feature__media" style="min-height: 22rem;" role="img" aria-label="Foto Meja Bar Jati"></div>
            <div>
              <div style="display: flex; gap: 8px; margin-bottom: 12px;">
                <span class="ds-badge ds-badge--neutral">Bar</span>
                <span class="ds-badge ds-badge--success">Tersedia</span>
              </div>
              <h2 class="ds-feature__title" style="font-size: var(--ds-text-3xl);">Meja Bar Jati</h2>
              <p class="ds-feature__text">Meja bar tinggi dari kayu jati solid, tinggi 110 cm. Cocok untuk bar, kafe, dan area standing.</p>

              <div style="margin: 24px 0; padding: 16px; background: var(--ds-bg-alternate); border-radius: var(--ds-radius-standard);">
                <p style="font-size: var(--ds-text-sm); color: var(--ds-color-subtle); margin: 0;">Harga mulai</p>
                <p style="font-size: var(--ds-text-2xl); font-weight: var(--ds-font-weight-bold); color: var(--ds-primary-color-default); margin: 4px 0 0;">Rp 2.450.000</p>
              </div>

              <ul class="ds-feature__list">
                <li>Material: Kayu jati solid</li>
                <li>Ukuran: 60 × 60 × 110 cm (custom)</li>
                <li>Finishing: Natural / Melamik</li>
              </ul>

              <div class="ds-hero__actions" style="margin-top: 24px;">
                <a class="ds-wa-cta" href="#" @click.prevent>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  Tanyakan Meja Bar Jati
                </a>
                <button class="ds-btn ds-btn--outline">Minta custom ukuran</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer class="ds-footer">
        <div class="ds-footer__bottom" style="margin-top: 0; border-top: none;">© 2026 Katalog Kayu.</div>
      </footer>
    </div>
  </div>
</template>
