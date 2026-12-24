import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Suspense } from "react";
import Spinner from "@components/ui/spinner";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronsUpDown } from "lucide-react";
import Avatar from "@components/ui/Avatar";
import Breadcrumb from "@components/ui/Breadcrumb";
import ScrollArea from "@components/ui/ScrollArea";
import { useTheme } from "@context/ThemeContext";
import { cn } from "@helpers/cn";
import useScrollEdges, { useScrollMask } from "@hooks/useScrollEdges";
import Actions, { AccountMenu, iconOnFrame, iconOnPage, useCurrentUser } from "./Actions";
import { CRUMBS_ON_FRAME, useCrumbs } from "./crumbs";
import { BrandLabel, LogoMark } from "./Logo";
import MenuTree from "./MenuTree";
import MobileMenu from "./MobileMenu";

const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";

const readCompact = () => {
  try {
    return localStorage.getItem("side-compact") === "1";
  } catch {
    return false;
  }
};

export default function SideLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const crumbs = useCrumbs();
  const { skin } = useTheme();
  const { name, email } = useCurrentUser();
  const [compact, setCompact] = useState(readCompact);
  const [hovered, setHovered] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem("side-compact", compact ? "1" : "0");
    } catch {
      /* penyimpanan tidak tersedia */
    }
  }, [compact]);

  const enter = () => {
    clearTimeout(timer.current);
    if (!hovered) timer.current = setTimeout(() => setHovered(true), 150);
  };
  const leave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHovered(false), 80);
  };
  const toggle = () => {
    clearTimeout(timer.current);
    setHovered(!compact);
    setCompact(!compact);
  };

  const collapsed = compact && !hovered;
  const peeking = compact && hovered;
  /** Label baru disembunyikan setelah animasi lebar selesai */
  const [labelsHidden, setLabelsHidden] = useState(collapsed);
  const [seenCollapsed, setSeenCollapsed] = useState(collapsed);
  if (seenCollapsed !== collapsed) {
    setSeenCollapsed(collapsed);
    if (collapsed) setLabelsHidden(true);
  }
  useEffect(() => {
    if (collapsed) return;
    const t = setTimeout(() => setLabelsHidden(false), 170);

    return () => clearTimeout(t);
  }, [collapsed]);

  const menuScroll = useScrollMask();
  const pageEdges = useScrollEdges();
  const icewall = skin === "icewall";
  const enigma = skin === "enigma";
  const bordered = icewall || enigma;
  const tinker = skin === "tinker";
  const content = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [bumpTop, setBumpTop] = useState<number | null>(null);

  /** Icewall/Enigma: tonjolan panel sejajar menu aktif */
  const placeBump = useCallback(() => {
    const active = document.querySelector("aside [data-top][data-active]");
    const menu = menuScroll.node.current;
    if (!bordered || !active || !menu || !content.current || !panel.current) return setBumpTop(null);
    const a = active.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    const c = content.current.getBoundingClientRect();
    const p = panel.current.getBoundingClientRect();
    const mid = a.top + a.height / 2;
    setBumpTop(mid < m.top + 12 || mid > m.bottom - 12 || mid < p.top + 52 || mid > p.bottom - 52 ? null : mid - c.top);
  }, [bordered, menuScroll.node]);

  const onMenuScroll = () => {
    menuScroll.measure();
    placeBump();
  };

  useLayoutEffect(() => {
    const el = menuScroll.node.current;
    if (!el) return;
    const observer = new ResizeObserver(placeBump);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    placeBump();
    window.addEventListener("resize", placeBump);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", placeBump);
    };
  }, [placeBump, menuScroll.node, pathname]);

  const compactToggle = (className: string) => (
    <button type="button" aria-label={compact ? "Show the whole menu" : "Show icons only"} className={cn(className, compact && "rotate-180")} onClick={toggle}>
      <ChevronLeft className="size-4" />
    </button>
  );

  return (
    <div className="relative isolate flex h-dvh flex-col overflow-hidden md:h-screen">
      {enigma && (
        <div className="enigma-bar relative z-10 mx-3 mt-4 shrink-0 xl:mx-4">
          <div aria-hidden="true" className="absolute inset-x-5 -top-2.5 h-10 rounded-t-[1.25rem] bg-frame opacity-35 dark:border dark:border-b-0 dark:border-border dark:bg-foreground/5 dark:opacity-100" />
          <div className="relative flex h-[62px] items-center gap-2 rounded-[1.25rem] bg-frame pe-3 text-frame-foreground shadow-box dark:ring-1 dark:ring-border dark:ring-inset dark:shadow-none md:pe-5">
            <MobileMenu triggerClass={`${iconOnFrame} ms-2 md:hidden`} />
            <div className={cn("relative h-full shrink-0 max-md:hidden md:w-[98px]", compact ? "xl:w-[94px]" : "xl:w-[259px]")}>
              <div
                className={cn(
                  `absolute inset-y-px start-px z-10 flex items-center justify-between rounded-s-[calc(1.25rem-1px)] bg-frame transition-[width,padding] duration-300 ${EASE} after:absolute after:end-0 after:h-8 after:w-px after:bg-frame-foreground/15 motion-reduce:transition-none md:w-[98px] md:ps-[37px]`,
                  collapsed ? "xl:w-[94px] xl:ps-[33px]" : "xl:w-[259px] xl:ps-[19px] xl:pe-5",
                )}
                onMouseEnter={() => compact && enter()}
                onMouseLeave={() => compact && leave()}
              >
                <div
                  aria-hidden="true"
                  className={cn(`pointer-events-none absolute inset-y-0 start-full w-12 bg-linear-to-r from-frame to-transparent opacity-0 transition-opacity duration-300 ${EASE}`, peeking && "xl:opacity-100")}
                />
                <Link to="/" className="flex items-center gap-3.5">
                  <LogoMark className="h-5 w-auto shrink-0" />
                  <BrandLabel className={cn("text-base whitespace-nowrap max-xl:hidden xl:animate-in xl:fade-in-0", labelsHidden && "xl:hidden")} />
                </Link>
                {compactToggle(
                  cn(
                    "hidden cursor-pointer items-center justify-center rounded-md border border-frame-foreground/20 bg-frame-foreground/10 py-0.5 ps-0.5 pe-1 text-frame-foreground opacity-70 transition-[opacity,transform] outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-frame-foreground/30 xl:flex xl:animate-in xl:fade-in-0",
                    labelsHidden && "xl:hidden",
                  ),
                )}
              </div>
            </div>
            <Link to="/" className="flex items-center gap-3.5 md:hidden">
              <LogoMark className="h-5 w-auto shrink-0" />
              <BrandLabel className="text-base whitespace-nowrap max-sm:hidden" />
            </Link>
            <Breadcrumb items={crumbs} max={3} navigate={(to) => navigate(to)} className={`hidden ms-5 lg:flex ${CRUMBS_ON_FRAME}`} />
            <Breadcrumb items={crumbs} max={2} navigate={(to) => navigate(to)} className={`hidden ms-5 sm:flex lg:hidden ${CRUMBS_ON_FRAME}`} />
            <Actions frame />
          </div>
        </div>
      )}
      <div className={cn("relative flex min-h-0 flex-1 overflow-hidden p-3 md:ps-0 md:pe-3 xl:pe-4", icewall ? "md:py-0" : enigma ? "md:pt-0 xl:pb-4" : "md:py-3 xl:py-4")}>
        <aside
          data-collapsed={labelsHidden || undefined}
          className={cn(
            `group/aside relative z-40 hidden w-[110px] shrink-0 flex-col ps-4 transition-[width] duration-300 ${EASE} motion-reduce:transition-none md:flex`,
            collapsed ? "xl:w-[110px]" : "xl:w-[275px]",
            bordered && "border-e border-frame-foreground/10",
          )}
          onMouseEnter={enter}
          onMouseLeave={leave}
        >
          {!enigma && (
            <div className={cn("flex shrink-0 items-center pe-6", icewall ? "-ms-4 h-[70px] border-b border-frame-foreground/10 ps-8" : "mt-1 h-[65px] ps-4")}>
              <Link to="/" className={`flex items-center gap-3.5 text-frame-foreground transition-[margin] duration-300 ${EASE} max-xl:ms-4 xl:group-data-collapsed/aside:ms-4`}>
                <LogoMark className="h-5 w-auto shrink-0" />
                <BrandLabel className="text-base whitespace-nowrap max-xl:hidden xl:group-data-collapsed/aside:hidden xl:animate-in xl:fade-in-0" />
              </Link>
              {compactToggle(
                "ms-auto hidden cursor-pointer items-center justify-center rounded-md border border-frame-foreground/20 bg-frame-foreground/10 dark:border-border dark:bg-background py-0.5 ps-0.5 pe-1 text-frame-foreground opacity-70 transition-[opacity,transform] outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-frame-foreground/30 xl:flex xl:group-data-collapsed/aside:hidden",
              )}
            </div>
          )}
          {bordered && (
            <AccountMenu
              trigger={(props) => (
                <button
                  {...props}
                  aria-label="Account"
                  className={cn(
                    `-ms-4 flex shrink-0 cursor-pointer items-center gap-3 border-b border-frame-foreground/10 ps-7 pe-6 transition-[padding] duration-300 ${EASE} max-xl:ps-[42px] xl:group-data-collapsed/aside:ps-[42px] text-start text-frame-foreground outline-none hover:bg-frame-foreground/5 focus-visible:bg-frame-foreground/5`,
                    enigma ? "mt-1.5 h-[70px]" : "h-[70px]",
                  )}
                >
                  <Avatar name={name} bordered={false} className="size-9 shrink-0 rounded-full text-xs ring-2 ring-frame-foreground/20" />
                  <span className="min-w-0 flex-1 max-xl:hidden xl:group-data-collapsed/aside:hidden xl:animate-in xl:fade-in-0">
                    <span className="block truncate text-sm leading-tight font-medium">{name}</span>
                    <span className="mt-0.5 block truncate text-xs leading-tight text-frame-foreground/60">{email}</span>
                  </span>
                  <ChevronsUpDown className="size-4 shrink-0 opacity-60 max-xl:hidden xl:group-data-collapsed/aside:hidden xl:animate-in xl:fade-in-0" />
                </button>
              )}
            />
          )}
          <ScrollArea
            viewportRef={menuScroll.ref}
            className={cn("scroll-fill scroll-on-frame -me-px min-h-0 flex-1", bordered && "[&_[data-part=content]>div>ul>li:first-child]:mt-5")}
            style={menuScroll.style}
            onScroll={onMenuScroll}
          >
            <div className="pe-4 pb-3">
              <MenuTree compact />
            </div>
          </ScrollArea>
          {!bordered && (
            <div className="shrink-0 pt-3 pe-4 pb-3 ps-2">
              <AccountMenu
                trigger={(props) => (
                  <button
                    {...props}
                    aria-label="Account"
                    className="flex w-full cursor-pointer items-center gap-3 rounded-full border border-frame-foreground/20 bg-frame-foreground/10 dark:border-border dark:bg-background p-1 text-start text-frame-foreground opacity-80 backdrop-blur-2xl dark:opacity-100 dark:backdrop-blur-none transition-opacity outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-frame-foreground/30 max-xl:mx-auto max-xl:w-fit xl:p-1.5 xl:group-data-collapsed/aside:mx-auto xl:group-data-collapsed/aside:w-fit"
                  >
                    <Avatar name={name} bordered={false} className="size-8 rounded-full text-xs" />
                    <span className="min-w-0 flex-1 max-xl:hidden xl:group-data-collapsed/aside:hidden xl:animate-in xl:fade-in-0">
                      <span className="block truncate text-[0.8125rem] leading-tight font-medium">{name}</span>
                      <span className="block truncate text-xs leading-tight text-frame-foreground/60">{email}</span>
                    </span>
                    <ChevronsUpDown className="me-2 size-4 shrink-0 opacity-70 max-xl:hidden xl:group-data-collapsed/aside:hidden xl:animate-in xl:fade-in-0" />
                  </button>
                )}
              />
            </div>
          )}
        </aside>
        <div
          ref={content}
          className={cn("relative flex min-w-0 flex-1 flex-col", icewall ? "md:ms-6 md:pb-3 xl:ms-8 xl:pb-4" : enigma ? "md:ms-6 md:pt-[18px] xl:ms-8" : tinker && "md:ms-4")}
        >
          {bordered && (
            <>
              {icewall && (
                <header className="flex h-[70px] shrink-0 items-center gap-2">
                  <MobileMenu triggerClass={`${iconOnFrame} md:hidden`} />
                  <Breadcrumb items={crumbs} max={3} navigate={(to) => navigate(to)} className={`hidden lg:flex ${CRUMBS_ON_FRAME}`} />
                  <Breadcrumb items={crumbs} max={2} navigate={(to) => navigate(to)} className={`hidden sm:flex lg:hidden ${CRUMBS_ON_FRAME}`} />
                  <Actions frame />
                </header>
              )}
              {icewall && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-12 top-[62px] h-16 rounded-t-[1.75rem] bg-frame-foreground/12 max-md:hidden dark:border dark:border-b-0 dark:border-border dark:bg-foreground/5" />
              )}
              {bumpTop !== null && (
                <svg aria-hidden="true" viewBox="0 0 17 96" className="ice-bump pointer-events-none absolute -start-4 z-10 h-24 w-[17px] max-md:hidden" style={{ top: `${bumpTop - 48}px` }}>
                  <path d="M17 0C17 26 .5 28 .5 48S17 70 17 96Z" className="fill-background" />
                  <path d="M16.5 0C16.5 26 .5 28 .5 48S16.5 70 16.5 96" className="ice-bump__line" />
                </svg>
              )}
            </>
          )}
          {tinker && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-9 -start-3.5 w-24 rounded-[1.75rem] bg-frame-foreground/12 max-md:hidden dark:border dark:border-e-0 dark:border-border dark:bg-foreground/5" />
          )}
          <div ref={panel} className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[1.5rem] bg-background shadow-popup md:rounded-[1.75rem] dark:ring-1 dark:ring-border dark:ring-inset">
            <div
              aria-hidden="true"
              className={cn(`pointer-events-none absolute inset-y-0 start-0 z-40 hidden w-12 bg-linear-to-r from-background to-transparent opacity-0 transition-opacity duration-300 ${EASE} xl:block`, peeking && "opacity-100")}
            />
            <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 z-20 h-8 bg-linear-to-b from-background to-transparent opacity-0 transition-opacity duration-200", pageEdges.more.above && "opacity-100")} />
            <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 bottom-0 z-20 h-8 bg-linear-to-t from-background to-transparent opacity-0 transition-opacity duration-200", pageEdges.more.below && "opacity-100")} />
            <ScrollArea viewportRef={pageEdges.ref} className="scroll-fill min-h-0 flex-1" onScroll={pageEdges.measure}>
              <div className={cn(`flex flex-1 flex-col transition-[margin] duration-300 ${EASE} motion-reduce:transition-none`, peeking && "xl:-ms-[165px]")}>
                {!bordered && (
                  <header className={cn("sticky top-0 z-30 px-4 md:px-6", tinker ? "pt-4" : "pt-1.5")}>
                    <div
                      className={cn(
                        "flex h-14 items-center gap-2 transition-[padding,border-radius,box-shadow,background-color] duration-200",
                        tinker
                          ? "box-stack relative mb-2.5 rounded-box border border-border bg-card px-3 shadow-box md:px-5"
                          : cn(
                              "border-b border-border",
                              pageEdges.more.above &&
                                "rounded-2xl border border-border bg-background/90 px-3 shadow-[0_8px_20px_-14px_color-mix(in_oklab,var(--color-foreground)_30%,transparent)] dark:shadow-[0_12px_28px_-12px_rgb(0_0_0/0.55)] backdrop-blur-lg md:px-5",
                            ),
                      )}
                    >
                      <MobileMenu triggerClass={`${iconOnPage} md:hidden`} />
                      <Breadcrumb items={crumbs} max={3} navigate={(to) => navigate(to)} className="hidden min-w-0 whitespace-nowrap lg:flex" />
                      <Breadcrumb items={crumbs} max={2} navigate={(to) => navigate(to)} className="hidden min-w-0 whitespace-nowrap sm:flex lg:hidden" />
                      <Actions />
                    </div>
                  </header>
                )}
                <main className="flex-1 px-4 py-6 md:px-6">
                  <Suspense fallback={<Spinner />}>
                    <Outlet />
                  </Suspense>
                </main>
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
}
