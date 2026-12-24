---
name: auth-and-permissions
description: Login OTP WhatsApp, token cookie, guard route, dan permission di core-app.
---

# Auth & permission

- Alur: `/login` (`POST /auth/otp/request`, body `whatsapp`) → `/verify` (`POST /auth/otp/verify`, body `whatsapp` + `one_time_password` 6 digit) → `token` + `refresh_token` disimpan di cookie (`constants/auth.ts`).
- `AuthMiddleware` membungkus layout terproteksi dan memuat `/auth/me` ke `useGlobalStore.me`; `GuestMiddleware` untuk halaman login/verify.
- Logout: `useLogout` (`POST /auth/logout`) lalu hapus cookie.
- Interceptor 401 di `lib/axios-instance` menghapus cookie token; jangan menambah penanganan 401 di komponen.
- Refresh token (`POST /auth/refresh`) belum dipasang di interceptor.
- Permission core-hub bernama `"<object> <action>"` (mis. `users read`); role `super-admin` lolos semua. Saat menambah cek permission, buat `constants/permissions.ts` yang sama persis dengan seeder BE, hook `useCan`, dan field `permission` pada `NavItem`.
