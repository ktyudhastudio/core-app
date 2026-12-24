---
name: writing-feature
description: Alur menambah halaman/fitur di core-app: module, page, route, menu. Gunakan saat diminta membuat atau mengubah halaman, tabel, atau form.
---

# Menulis fitur

1. Cari fitur serupa dulu dan tiru polanya (acuan awal: `modules/dashboard` + `pages/dashboard`).
2. Hook data di `src/services/<fitur>/{hooks,interfaces}` (skill `service-layer`).
3. Komponen fitur di `src/modules/<fitur>/`; isi hanya `Table/`, `Action/` (+ `shared/` bila lintas fitur). Baris tabel selalu di `TableItem.tsx` terpisah.
4. Halaman tipis di `src/pages/<fitur>/index.tsx` (default export).
5. Route `lazy(() => import("@pages/<fitur>"))` di `src/routes/_app.routes.tsx`.
6. Menu di `src/constants/menu.ts` (`children` untuk submenu).
7. Verifikasi dengan skill `verification`.
