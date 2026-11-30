<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="space-y-5">
      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">VARIANT</p>
        <div class="grid gap-4 md:grid-cols-3">
          <div class="ds-card">
            <h5 class="ds-card__title">Default</h5>
            <p class="ds-card__text">Card standar dengan border halus — untuk konten yang tenang.</p>
          </div>
          <div class="ds-card ds-card--raised">
            <h5 class="ds-card__title">Raised</h5>
            <p class="ds-card__text">Terdorong ke atas dengan shadow — untuk konten yang bisa diklik.</p>
          </div>
          <div class="ds-card ds-card--glass" style="background: linear-gradient(135deg, #e8cba7, #b08968);">
            <h5 class="ds-card__title" style="color: #fff;">Glass</h5>
            <p class="ds-card__text" style="color: rgba(255,255,255,.85);">Karakter tema glassmorphism — butuh background kaya di belakangnya.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
