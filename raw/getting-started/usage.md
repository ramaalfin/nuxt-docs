# Panduan dokumentasi

Cara memakai situs ini secara efektif — untuk manusia maupun AI agent.

## Navigasi & pencarian

- **Sidebar** mengikuti struktur konten: Getting started → Concepts → Design System.
- **Pencarian** (`⌘K` / `Ctrl+K`) mencari ke seluruh isi halaman — cara tercepat menemukan token/komponen.
- **Table of contents** di kanan halaman melompat antarbagian panjang.

## Untuk pembelajar Vue/Nuxt

Concepts disusun mengikuti urutan [roadmap.sh/vue](https://roadmap.sh/vue) dengan nomor topik `#1–82`:

1. Buka [Concepts](/concepts) — urutan roadmap ada di index-nya.
2. Tiap halaman punya blok **"Urutan baca"** di atas: tautan sebelumnya & berikutnya.
3. Ikuti nomornya untuk belajar berurutan; lompat sesuai kebutuhan untuk referensi.

## Untuk pengguna design system

1. [Design System](/design-system) → [Getting started](/design-system/getting-started) (filosofi + theming).
2. Nilai token: [Foundations](/design-system/foundations). Komponen: [Components](/design-system/components).
3. Halaman lengkap tinggal salin: [Templates](/design-system/templates).

## Untuk AI agent

Situs ini mengekspos dirinya untuk konsumsi AI:

- **/llms.txt** — ringkasan seluruh dokumentasi dalam format siap konteks (standard llms.txt).
- **/llms-full.txt** — versi lengkap untuk konteks besar.
- **MCP server** — tersedia via `@nuxtjs/mcp-toolkit`; agent bisa mencari halaman dokumentasi langsung.
- **Agent skills** — aturan siap salin untuk rules file proyek.

Prinsipnya: dokumentasi yang sama untuk manusia dan AI — lihat [AI](/design-system/ai).

## Kontribusi

Dokumentasi ini hidup — pola baru dari proyek nyata didokumentasikan mengikuti kerangka yang ada:

1. Komponen baru: ikuti kerangka halaman komponen (Purpose → Anatomy → … → Keyboard), lihat [index Components](/design-system/components).
2. Block/template baru: ikuti struktur halaman block/template yang ada.
3. Perubahan konten: edit di repo `ramaalfin/nuxt-docs` — tombol edit ada di bagian bawah table of contents tiap halaman.
