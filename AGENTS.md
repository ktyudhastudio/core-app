# AGENTS.md

Panduan untuk AI coding agent di repo `core-app` (frontend admin untuk `core-hub`). Tampilan meniru template Midone "Enigma"; struktur folder dan konvensi mengikuti `peternak-web`. `CLAUDE.md` hanya meng-import file ini — edit di sini.

## Skills

Baca `SKILL.md` yang sesuai di [.agents/skills/](.agents/skills/) sebelum mengerjakan:

| Skill | Kapan dipakai |
| --- | --- |
| `writing-feature` | alur fitur baru: page → module → route → menu |
| `ui-design` | layout Enigma, token warna, card, tabel, badge |
| `code-style` | konvensi TypeScript/React/Tailwind |
| `service-layer` | hook SWR/axios, interface, hook mutasi `{ response, error }` |
| `auth-and-permissions` | login OTP WhatsApp, token cookie, guard route |
| `state-management` | Zustand slice |
| `verification` | build, lint, cek tampilan |

## Stack

React 19 + TypeScript (strict) + Vite, ESM. Tailwind CSS v4 (`@tailwindcss/vite`, dark mode lewat class `.dark`), `tailwind-merge`. Routing `react-router-dom` v7 (`createBrowserRouter`, dibungkus Sentry). Data: `swr` + `axios`; state: `zustand` (slice pattern). Toast `react-toastify`, chart ApexCharts, ikon `lucide-react`, meta `react-helmet-async`. Monitoring: Sentry (`VITE_SENTRY_DSN`) dan Google Analytics (`VITE_GA_ID`).

## Perintah

```bash
npm run dev     # dev server Vite
npm run build   # tsc -b && vite build
npm run lint    # oxlint
```

Tidak ada test runner; verifikasi dengan `npm run build` dan `npm run lint`.

## Environment

Salin `.env.example` → `.env`. Semua variabel `VITE_*` dibaca lewat `src/constants/config.ts`; jangan pakai `import.meta.env` di tempat lain. Variabel: `VITE_APP_ENV`, `VITE_APP_URL`, `VITE_APP_NAME`, `VITE_BASE_API_URL`, `VITE_BASE_API_VERSION`, `VITE_SENTRY_DSN`, `VITE_GA_ID`. Jangan commit `.env`. Sentry dan GA diinisialisasi di `constants/analytics.ts` (GA hanya aktif di luar localhost).

## Struktur `src/`

| Folder | Isi |
| --- | --- |
| `pages/<fitur>/` | Halaman tipis (target route); logika di `modules`. Di-lazy-load langsung dari route |
| `modules/<fitur>/` | Komponen fitur (`Table/`, `Action/`, widget) |
| `components/{ui,charts}` | Komponen reusable — cek dulu sebelum membuat baru |
| `layouts/DefaultLayout` | Shell Enigma: `SideMenu`, `TopBar`, menu mobile |
| `routes/` | `index.routes.tsx` (gabung `_app.routes.tsx` + `_auth.routes.tsx`, `errorElement` = `RouteError`), `middleware/` (`AuthMiddleware`, `GuestMiddleware`) |
| `services/<fitur>/{hooks,interfaces}` | Hook axios/SWR + tipe response/payload |
| `store/` | Zustand: `useStore.ts`, slice di `store/slices/` |
| `context/` | `ThemeContext` (light/dark) |
| `lib/` | `axios-instance` (base URL + Bearer token), `swr/useRevalidateMutation` |
| `constants/` | Menu (`menu.ts`), konfigurasi |
| `helpers/` | Util umum (`cn`) |

## Path alias

`@/`, `@components`, `@context`, `@constants`, `@helpers`, `@hooks`, `@layouts`, `@lib`, `@modules`, `@pages`, `@routes`, `@services`, `@store`, `@styles`, `@assets`. Didefinisikan di **dua tempat**: `vite.config.ts` dan `tsconfig.app.json`.

## Konvensi

- Import pakai alias, bukan path relatif panjang; relatif hanya untuk file bertetangga.
- `verbatimModuleSyntax`: tipe wajib `import type`. `erasableSyntaxOnly`: jangan pakai `enum`/`namespace`; pakai `as const`.
- Folder fitur mengikuti menu (`constants/menu.ts`), bukan nama tabel/endpoint BE.
- JSX datar: ekstrak komponen besar jadi komponen bernama, jangan inline di prop.
- Nama: komponen `PascalCase.tsx`, hook `useXxx.ts`, file lain `kebab-case`.
- Double quotes dan semicolon. Teks UI dalam Bahasa Indonesia.
- Class kondisional lewat `cn()` (`@helpers/cn`); jangan membuat CSS terpisah kecuali perlu.
- Jangan edit `dist/` dan `node_modules/`.

## Pola data & auth

- Backend `core-hub`: envelope `{ status, data, pagination? }`, base URL `VITE_BASE_API_URL/VITE_BASE_API_VERSION`. Login OTP WhatsApp (`/auth/otp/request` → `/auth/otp/verify`) mengembalikan `token` + `refresh_token`, disimpan di cookie (`constants/auth.ts`). Interceptor 401 menghapus cookie token — jangan menangani 401 lagi di komponen.
- Hook GET: `useSWR(url, fetcher)`. Hook mutasi: fungsi async mengembalikan `{ response, error }` tanpa throw; pesan error lewat `getRequestError`; setelah sukses revalidate cache dengan `useRevalidateMutation()`.
- Halaman terproteksi dibungkus `AuthMiddleware`; halaman login/verify dibungkus `GuestMiddleware`.
- Permission bernama `"<object> <action>"` (mis. `users read`) sama persis dengan seeder core-hub.
- Halaman di-lazy-load di file route dan dibungkus `Suspense` di `main.tsx`.

## Menambah fitur baru (urutan)

1. `services/<fitur>/{hooks,interfaces}` — tipe + hook.
2. `modules/<fitur>/` — komponen.
3. `pages/<fitur>/index.tsx` — halaman tipis (default export).
4. Route (`lazy`) di `routes/_app.routes.tsx`.
5. Menu di `constants/menu.ts`.
6. `npm run build` dan `npm run lint`.

## Git

Pesan commit gaya `feat: …` / `fix: …`. Jangan push/merge ke `main` tanpa diminta.
