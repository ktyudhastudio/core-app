---
name: service-layer
description: Hook axios/SWR, interface, dan hook mutasi di core-app. Gunakan saat memanggil endpoint core-hub.
---

# Service layer

- Lokasi: `src/services/<fitur>/{hooks,interfaces}`. Tipe request/response di `interfaces/` (`*.type.ts`), bersebelahan dengan hook.
- Klien HTTP: `axiosInstance({ withToken })` dari `@lib/axios-instance` (base URL dari `config`, Bearer dari cookie `token`).
- Envelope core-hub: `{ status, data, pagination? }` — gunakan `ApiResponse<T>` (`services/auth/interfaces/auth.type.ts`).
- GET: `useSWR(url?querystring, fetcher)`, query string dengan `query-string` (`skipNull`, `skipEmptyString`); kembalikan `{ data, loading, error, pagination }`.
- Mutasi (`useCreate…`/`useUpdate…`/`useDelete…`): async, kembalikan `{ response, error }` tanpa throw; `error` dari `getRequestError`; sukses → `useRevalidateMutation()(/^\/path/)`.
- `page_limit` default 25, maksimal 100; filter/hitung di BE lewat query param.
- Acuan: `services/auth/hooks/useVerifyOtp.ts`.
