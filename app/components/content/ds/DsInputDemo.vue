<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="grid gap-5 max-w-sm">
      <div class="ds-field">
        <label class="ds-field__label" for="demo-input-default">Nama produk</label>
        <input id="demo-input-default" class="ds-input" placeholder="Meja makan kayu jati" />
        <p class="ds-field__hint">Nama tampil di katalog publik.</p>
      </div>

      <div class="ds-field">
        <label class="ds-field__label" for="demo-input-error">Email</label>
        <input id="demo-input-error" class="ds-input ds-input--error" value="bukan-email" />
        <p class="ds-field__error">Format email tidak valid.</p>
      </div>

      <div class="ds-field">
        <label class="ds-field__label" for="demo-input-disabled">Slug (otomatis)</label>
        <input id="demo-input-disabled" class="ds-input" value="meja-makan-jati" disabled />
      </div>
    </div>
  </div>
</template>
