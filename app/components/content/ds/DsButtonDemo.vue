<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="space-y-5">
      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">VARIANT</p>
        <div class="flex flex-wrap gap-2">
          <button class="ds-btn ds-btn--primary">Primary</button>
          <button class="ds-btn ds-btn--secondary">Secondary</button>
          <button class="ds-btn ds-btn--outline">Outline</button>
          <button class="ds-btn ds-btn--ghost">Ghost</button>
          <button class="ds-btn ds-btn--danger">Danger</button>
        </div>
      </div>

      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">SIZE</p>
        <div class="flex flex-wrap items-center gap-2">
          <button class="ds-btn ds-btn--primary ds-btn--sm">Small</button>
          <button class="ds-btn ds-btn--primary">Medium</button>
          <button class="ds-btn ds-btn--primary ds-btn--lg">Large</button>
        </div>
      </div>

      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">STATE</p>
        <div class="flex flex-wrap items-center gap-2">
          <button class="ds-btn ds-btn--primary">Default</button>
          <button class="ds-btn ds-btn--primary" disabled>Disabled</button>
          <button class="ds-btn ds-btn--outline" disabled>Disabled</button>
        </div>
      </div>

      <div>
        <p class="text-xs font-semibold text-neutral-500 mb-2">WITH ICON</p>
        <div class="flex flex-wrap gap-2">
          <button class="ds-btn ds-btn--primary"><span aria-hidden="true">＋</span> Tambah produk</button>
          <button class="ds-btn ds-btn--outline"><span aria-hidden="true">↓</span> Unduh</button>
        </div>
      </div>
    </div>
  </div>
</template>
