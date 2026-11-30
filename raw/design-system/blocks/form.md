# Form section

Form kontak atau permintaan penawaran yang dipasangkan dengan konteks singkat di sampingnya — pola andalan halaman kontak dan landing klien.

## Purpose

1. **Menangkap lead** — calon klien mengirim kebutuhan tanpa meninggalkan halaman.
2. **Menurunkan friksi** — konteks di kiri menjelaskan "kenapa harus isi" dan "apa yang terjadi setelahnya".
3. **Menggantikan interupsi** — alternatif dari chat langsung untuk yang tidak ingin bertanya langsung.

## Configuration

<ds-form-demo>

### Struktur

```html
<section class="ds-block">
  <div class="ds-block__inner ds-form-section__grid">
    <div>
      <p class="ds-block__eyebrow">Kontak</p>
      <h3 class="ds-feature__title">Ceritakan kebutuhan Anda</h3>
      <p class="ds-feature__text">Isi form di samping, tim kami akan menghubungi dalam 1×24 jam.</p>
    </div>
    <form class="ds-form-card">
      <div class="ds-field">
        <label class="ds-field__label" for="nama">Nama</label>
        <input id="nama" class="ds-input" />
      </div>
      <!-- field lain… -->
      <button class="ds-btn ds-btn--primary" type="submit">Kirim permintaan</button>
    </form>
  </div>
</section>
```

## Structure — Design tokens used

`--ds-form-card` (`--ds-surface-default`, `--ds-border-color-muted`, `--ds-radius-standard`, `--ds-space-32`), [Input](/design-system/components/input) & [Button](/design-system/components/button) tokens, grid 4:8 responsif.

## Best practices

1. **Maksimal 4 isian** — setiap field tambahan menurunkan konversi. Detail cukup di kolom "Kebutuhan".
2. Selalu tunjukkan ekspektasi respons ("kami hubungi dalam 1×24 jam").
3. Konfirmasi sukses jelas (toast/inline) — jangan biarkan pengguna menebak.
4. Sediakan alternatif (WhatsApp CTA) untuk yang tidak suka form.

## Accessibility

- Setiap field punya label `for`/`id` (pola [Input](/design-system/components/input)).
- Error per-field terhubung via `aria-describedby`; submit memberi umpan balik `aria-live`.
- Urutan DOM = urutan visual (konteks → form) di desktop; di mobile form mengikuti konteks secara natural.

</ds-form-demo>
