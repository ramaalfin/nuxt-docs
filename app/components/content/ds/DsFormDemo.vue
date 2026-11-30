<template>
  <div class="not-prose border rounded-lg p-6 bg-white dark:bg-neutral-900 shadow-sm mt-4">
    <h4 class="font-bold mb-4">Live Preview</h4>

    <div class="ds-form-section__grid">
      <div>
        <p class="ds-block__eyebrow">Kontak</p>
        <h3 class="ds-feature__title">Ceritakan kebutuhan Anda</h3>
        <p class="ds-feature__text">Isi form di samping, tim kami akan menghubungi dalam 1×24 jam.</p>
      </div>

      <form class="ds-form-card" @submit.prevent="sent = true">
        <div class="ds-field">
          <label class="ds-field__label" for="bf-name">Nama</label>
          <input id="bf-name" class="ds-input" placeholder="Nama lengkap" />
        </div>
        <div class="ds-field">
          <label class="ds-field__label" for="bf-email">Email</label>
          <input id="bf-email" type="email" class="ds-input" placeholder="nama@email.com" />
        </div>
        <div class="ds-field">
          <label class="ds-field__label" for="bf-msg">Kebutuhan</label>
          <input id="bf-msg" class="ds-input" placeholder="Mis. 10 set meja kafe, ukuran 80×80" />
        </div>
        <button class="ds-btn ds-btn--primary" type="submit">Kirim permintaan</button>
        <p v-if="sent" class="ds-field__hint" style="color: var(--ds-success-color-default);">Terima kasih! (demo — tidak ada data yang dikirim)</p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const sent = ref(false)
</script>
