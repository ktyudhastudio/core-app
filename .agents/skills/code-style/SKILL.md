---
name: code-style
description: Konvensi kode TypeScript/React/Tailwind di core-app.
---

# Gaya kode

- Alias import (`@components`, `@modules`, …); tipe dengan `import type`; tanpa `enum`.
- Komponen `PascalCase.tsx`, hook `useXxx.ts`, lainnya `kebab-case`.
- Double quotes + semicolon; `cn()` untuk class kondisional.
- Komentar hanya untuk *kenapa* yang tidak jelas. Teks UI Bahasa Indonesia.
- Hapus import/variabel tak terpakai (`noUnusedLocals`).
