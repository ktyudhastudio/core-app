---
name: ui-design
description: Pedoman tampilan gaya Midone Enigma (top menu): layout, token warna, card, tabel, badge. Gunakan saat membuat atau merestyle UI.
---

# UI (Midone Enigma, top menu)

- Shell di `layouts/DefaultLayout`: latar `bg-frame` (= primary), bar atas membulat `rounded-[1.25rem]` dengan bayangan bar di belakangnya (`-top-2.5`, opacity 35%), logo, pemisah, `TopMenu` horizontal (`lg+`), `Actions` (cari, tema, notifikasi, akun). Di bawahnya panel konten `rounded-[1.75rem] bg-background` yang scroll sendiri, berisi `Breadcrumb` + `Outlet`. Di bawah `lg` menu jadi sheet (`MobileMenu`).
- Item menu aktif: pil `rounded-full bg-frame-foreground/12`; label teks tampil mulai `2xl` (di bawahnya hanya ikon). Item ber-`children` membuka dropdown.
- Token ada di `@theme` `styles/index.css`, nilainya disalin dari demo Midone: `primary`, `frame`/`frame-foreground`, `background`, `foreground`, `card`, `popover`, `muted(-foreground)`, `accent`, `border`, `input`, `ring`, `success`/`danger`/`pending`/`warning`, radius `rounded-item|control|box`. Dark mode menimpa variabel di `.dark`, jadi **jangan** menulis `dark:` untuk warna token. Jangan pakai warna slate/hex mentah.
- Kartu: `components/ui/Card` (`rounded-box border border-border bg-card p-2`, header `min-h-8 px-3`, isi `p-4`). Status: `components/ui/Badge`.
- Grafik: `components/charts/*` (ApexCharts). Ikon `lucide-react` (`stroke-[1.5]`).
