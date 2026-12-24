---
name: state-management
description: Zustand slice pattern di core-app.
---

# State

- Store gabungan di `store/useStore.ts`; tiap domain satu slice di `store/slices/<nama>.slice.ts` (`StateCreator`), gabungkan dengan spread dan satukan tipenya.
- Pilih state dengan selector (`useGlobalStore((s) => s.me)`), jangan ambil seluruh store.
- Data server tetap di SWR, bukan di store; store hanya untuk state lintas komponen (user aktif, nomor WhatsApp saat login).
