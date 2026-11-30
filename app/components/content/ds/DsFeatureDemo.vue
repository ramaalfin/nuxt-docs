<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="space-y-6">
      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">FEATURE — IMAGE LEFT</p>
        <div class="ds-block" style="padding: 24px 0;">
          <div class="ds-block__inner">
            <div class="ds-feature__grid">
              <div class="ds-feature__media" role="img" aria-label="Placeholder foto proses produksi"></div>
              <div>
                <h3 class="ds-feature__title">Dikerjakan oleh pengrajin berpengalaman</h3>
                <p class="ds-feature__text">Setiap potong dikerjakan tangan dengan kontrol kualitas di tiap tahap.</p>
                <ul class="ds-feature__list">
                  <li>Kayu solid pilihan, bukan olahan</li>
                  <li>Garansi konstruksi 2 tahun</li>
                  <li>Finishing ramah anak</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">FEATURE — IMAGE RIGHT (REVERSE)</p>
        <div class="ds-block" style="padding: 24px 0;">
          <div class="ds-block__inner">
            <div class="ds-feature__grid ds-feature--reverse">
              <div class="ds-feature__media" style="background: linear-gradient(135deg, var(--ds-brand-100), var(--ds-brand-300));" role="img" aria-label="Placeholder foto showroom"></div>
              <div>
                <h3 class="ds-feature__title">Kunjungi showroom kami</h3>
                <p class="ds-feature__text">Lihat dan rasakan langsung kualitas material sebelum memesan.</p>
                <div style="margin-top: 24px;">
                  <button class="ds-btn ds-btn--primary">Lihat lokasi</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
