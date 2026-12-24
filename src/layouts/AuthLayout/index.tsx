import { Outlet } from "react-router-dom";
import { Link } from "react-router-dom";
import AuthArt from "@modules/auth/AuthArt";
import config from "@constants/config";
import FrameBackdrop from "@layouts/DefaultLayout/FrameBackdrop";
import { BrandLabel, LogoMark } from "@layouts/DefaultLayout/Logo";

/** Kerangka halaman auth: panel ilustrasi di kiri, formulir (Outlet) di kanan */
export default function AuthLayout() {
  return (
    <>
      <FrameBackdrop />
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-6 max-lg:justify-end max-lg:gap-0 max-lg:p-0 sm:px-6">
        <header className="flex w-full max-w-[68rem] items-center px-2 text-frame-foreground max-lg:hidden">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark className="h-6 w-auto" />
            <BrandLabel className="text-lg" />
          </Link>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 pt-8 pb-6 text-center text-frame-foreground lg:hidden">
          <div className="flex items-center gap-2">
            <LogoMark className="h-6 w-auto" />
            <BrandLabel className="text-lg" />
          </div>
          <AuthArt className="w-full max-w-[19rem]" />
        </div>
        <main className="grid w-full max-w-[68rem] overflow-hidden rounded-[1.75rem] bg-background p-2 text-foreground shadow-popup max-lg:rounded-b-none max-lg:rounded-t-[1.75rem] max-lg:p-0 max-lg:animate-in max-lg:slide-in-from-bottom-16 max-lg:fade-in-0 max-lg:duration-500 lg:grid-cols-2">
          <section className="auth-art-panel relative hidden flex-col items-center justify-center gap-6 overflow-hidden rounded-[1.25rem] px-10 pt-10 pb-12 text-center lg:flex">
            <AuthArt className="relative" />
            <div className="relative max-w-sm">
              <h1 className="text-2xl font-medium text-balance text-foreground">One place for your access and integrations.</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Users, roles, WhatsApp and file storage, managed from a single back office.</p>
            </div>
          </section>
          <div className="flex flex-col justify-center px-6 pt-3 pb-8 sm:px-12 lg:py-12">
            <div aria-hidden className="mx-auto mb-6 h-1.5 w-11 rounded-full bg-border lg:hidden" />
            <Outlet />
          </div>
        </main>
        <p className="w-full max-w-[68rem] px-2 text-center text-xs text-frame-foreground/70 max-lg:hidden">
          © {new Date().getFullYear()} {config.APP_NAME}. All rights reserved.
        </p>
      </div>
    </>
  );
}
