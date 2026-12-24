import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Suspense } from "react";
import Spinner from "@components/ui/spinner";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import Breadcrumb from "@components/ui/Breadcrumb";
import ScrollArea from "@components/ui/ScrollArea";
import { useTheme } from "@context/ThemeContext";
import { cn } from "@helpers/cn";
import useScrollEdges from "@hooks/useScrollEdges";
import Actions, { iconOnFrame } from "./Actions";
import { useCrumbs } from "./crumbs";
import { BrandLabel, LogoMark } from "./Logo";
import MobileMenu from "./MobileMenu";
import TopMenu from "./TopMenu";

export default function TopLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const crumbs = useCrumbs();
  const { skin } = useTheme();
  const edges = useScrollEdges();
  const icewall = skin === "icewall";
  const enigma = skin === "enigma";
  const notRubick = skin !== "rubick";
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [bump, setBump] = useState<{ x: number; y: number } | null>(null);

  /** Icewall: tonjolan panel tepat di bawah menu aktif */
  const placeBump = useCallback(() => {
    const active = root.current?.querySelector('nav[aria-label="Main"] [aria-current="page"]');
    if (!icewall || !active || !root.current || !panel.current) return setBump(null);
    const box = root.current.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    setBump({ x: tab.left + tab.width / 2 - box.left, y: panel.current.offsetTop });
  }, [icewall]);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(placeBump);
    if (root.current) observer.observe(root.current);
    placeBump();

    return () => observer.disconnect();
  }, [placeBump, pathname]);

  return (
    <div ref={root} className="relative isolate flex h-dvh flex-col overflow-hidden px-3 pb-3 md:h-screen xl:px-4 xl:pb-4">
      {enigma ? (
        <div className="enigma-bar relative z-10 mt-4 shrink-0">
          <div aria-hidden="true" className="absolute inset-x-5 -top-2.5 h-10 rounded-t-[1.25rem] bg-frame opacity-35 dark:border dark:border-b-0 dark:border-border dark:bg-foreground/5 dark:opacity-100" />
          <div className="relative flex h-[62px] items-center gap-2 rounded-[1.25rem] bg-frame px-3 text-frame-foreground shadow-box dark:ring-1 dark:ring-border dark:ring-inset dark:shadow-none md:px-5">
            <MobileMenu triggerClass={`${iconOnFrame} lg:hidden`} />
            <Link to="/" className="flex shrink-0 items-center gap-3.5 ps-1">
              <LogoMark className="h-5 w-auto shrink-0" />
              <BrandLabel className="text-base whitespace-nowrap max-sm:hidden" />
            </Link>
            <span aria-hidden="true" className="mx-5 hidden h-8 w-px shrink-0 bg-frame-foreground/15 lg:block" />
            <TopMenu />
            <Actions frame />
          </div>
        </div>
      ) : (
        <header className={cn("flex shrink-0 items-center gap-2 px-2 md:px-3", notRubick ? "h-16" : "h-[60px] lg:items-end")}>
          <MobileMenu triggerClass={`${iconOnFrame} lg:hidden`} />
          <Link to="/" className="flex h-12 shrink-0 items-center gap-3.5 ps-2 text-frame-foreground lg:me-6">
            <LogoMark className="h-5 w-auto shrink-0" />
            <BrandLabel className="text-base whitespace-nowrap max-sm:hidden" />
          </Link>
          <TopMenu />
          <div className="ms-auto flex h-12 items-center">
            <Actions frame />
          </div>
        </header>
      )}
      {icewall && bump && (
        <svg aria-hidden="true" viewBox="0 0 96 13" className="pointer-events-none absolute z-10 h-[13px] w-24 max-lg:hidden" style={{ left: `${bump.x - 48}px`, top: `${bump.y - 12}px` }}>
          <path d="M0 13C26 13 28 .5 48 .5S70 13 96 13Z" className="fill-background" />
          <path d="M0 12.5C26 12.5 28 .5 48 .5S70 12.5 96 12.5" className="ice-bump__line" />
        </svg>
      )}
      {skin === "tinker" && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-14 top-[68px] h-12 rounded-t-[1.75rem] bg-frame-foreground/12 max-lg:hidden dark:border dark:border-b-0 dark:border-border dark:bg-foreground/5" />
      )}
      <div
        ref={panel}
        className={cn(
          "relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.5rem] bg-background shadow-popup max-lg:mt-2 md:rounded-[1.75rem] dark:ring-1 dark:ring-border dark:ring-inset",
          notRubick && "lg:mt-4",
        )}
      >
        <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 z-20 h-8 bg-linear-to-b from-background to-transparent opacity-0 transition-opacity duration-200", edges.more.above && "opacity-100")} />
        <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 bottom-0 z-20 h-8 bg-linear-to-t from-background to-transparent opacity-0 transition-opacity duration-200", edges.more.below && "opacity-100")} />
        <ScrollArea viewportRef={edges.ref} className="scroll-fill min-h-0 flex-1" onScroll={edges.measure}>
          <main className="flex-1 px-4 pt-5 pb-6 md:px-6">
            <Breadcrumb items={crumbs} max={3} navigate={(to) => navigate(to)} className="mb-5 hidden min-w-0 whitespace-nowrap sm:flex" />
            <Suspense fallback={<Spinner />}>
              <Outlet />
            </Suspense>
          </main>
        </ScrollArea>
      </div>
    </div>
  );
}
