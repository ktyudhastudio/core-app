import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CheckCheck, KeyRound, LockKeyhole, MessageCircle, Minus, ShieldCheck, UsersRound, type LucideIcon } from "lucide-react";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Skeleton from "@components/ui/Skeleton";
import { cn } from "@helpers/cn";
import type { Dashboard } from "@services/dashboard/interfaces/dashboard.type";

/** Garis kecil dari deret angka; area di bawahnya diberi warna lembut */
function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values, 1);
  const step = 100 / Math.max(values.length - 1, 1);
  const points = values.map((v, i) => `${(i * step).toFixed(1)},${(30 - (v / max) * 26).toFixed(1)}`);

  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden className={cn("h-12 w-full overflow-visible", className)}>
      <polygon points={`0,32 ${points.join(" ")} 100,32`} fill="currentColor" opacity="0.12" />
      <polyline points={points.join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Cincin progres untuk persentase */
function Ring({ value, className }: { value: number; className?: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;

  return (
    <svg viewBox="0 0 80 80" aria-hidden className={cn("size-24 -rotate-90", className)}>
      <circle cx="40" cy="40" r={r} fill="none" stroke="currentColor" strokeWidth="8" opacity="0.15" />
      <circle cx="40" cy="40" r={r} fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, Math.max(0, value)) / 100)} className="transition-[stroke-dashoffset] duration-700" />
    </svg>
  );
}

function Trend({ today, yesterday }: { today: number; yesterday: number }) {
  const diff = today - yesterday;
  const percent = yesterday ? Math.round((Math.abs(diff) / yesterday) * 100) : null;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;

  return (
    <span className={cn("inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium", diff > 0 ? "bg-success/10 text-success" : diff < 0 ? "bg-danger/10 text-danger" : "bg-muted text-muted-foreground")}>
      <Icon className="size-3.5" />
      {percent !== null ? `${percent}%` : diff > 0 ? "New" : "0%"}
    </span>
  );
}

const Card = ({ to, className, children }: { to: string; className?: string; children: React.ReactNode }) => (
  <Link to={to} className={cn("group block rounded-box outline-none focus-visible:ring-3 focus-visible:ring-ring", className)}>
    <Box className={cn("h-full p-2 transition-transform duration-200 group-hover:-translate-y-0.5", BOX_PANEL)}>{children}</Box>
  </Link>
);

function Hero({ data }: { data: Dashboard }) {
  const days = data.messages_per_day;
  const counts = days.map((d) => d.sent + d.failed);
  const today = counts.at(-1) ?? 0;
  const yesterday = counts.at(-2) ?? 0;
  const rate = data.whatsapp.success_rate;
  const healthy = rate >= 95;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Card to="/whatsapp/chats">
        <div className={cn("flex h-full flex-col gap-3 overflow-hidden p-5 text-success", PANEL)}>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <span className="flex size-8 items-center justify-center rounded-item bg-success/10 text-success">
                <MessageCircle className="size-4.5" />
              </span>
              Messages today
            </span>
            <Trend today={today} yesterday={yesterday} />
          </div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-4xl font-semibold tracking-tight text-foreground">{data.whatsapp.messages_today.toLocaleString()}</p>
              <p className="mt-1 text-xs text-muted-foreground">vs {yesterday.toLocaleString()} yesterday · {data.whatsapp.messages_total.toLocaleString()} all time</p>
            </div>
            <Sparkline values={counts} className="max-w-40" />
          </div>
        </div>
      </Card>
      <Card to="/whatsapp/chats">
        <div className={cn("flex h-full items-center gap-5 p-5", PANEL, healthy ? "text-success" : "text-warning")}>
          <div className="relative shrink-0">
            <Ring value={rate} />
            <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold text-foreground">{Math.round(rate)}%</span>
          </div>
          <div className="min-w-0">
            <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CheckCheck className="size-4" />
              Delivery rate
            </span>
            <p className="mt-1 text-lg font-medium text-foreground">{healthy ? "Healthy" : "Needs attention"}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {data.whatsapp.failed_total.toLocaleString()} failed of {data.whatsapp.messages_total.toLocaleString()} messages
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

const ACCESS = (d: Dashboard): { label: string; value: number; hint: string; icon: LucideIcon; to: string; tone: string }[] => [
  { label: "Users", value: d.totals.users, hint: "Manage users", icon: UsersRound, to: "/users", tone: "bg-primary/10 text-primary" },
  { label: "Roles", value: d.totals.roles, hint: "Manage roles", icon: ShieldCheck, to: "/roles", tone: "bg-pending/10 text-pending" },
  { label: "Permissions", value: d.totals.permissions, hint: "Manage permissions", icon: LockKeyhole, to: "/permissions", tone: "bg-warning/10 text-warning" },
  { label: "Active API keys", value: d.totals.api_keys_active, hint: "Manage keys", icon: KeyRound, to: "/api-keys", tone: "bg-success/10 text-success" },
];

export default function StatCards({ data }: { data?: Dashboard }) {
  if (!data) {
    return (
      <div className="flex flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-2">
          <Skeleton className="h-40 rounded-box" />
          <Skeleton className="h-40 rounded-box" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24 rounded-box" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Hero data={data} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ACCESS(data).map(({ label, value, hint, icon: Icon, to, tone }) => (
          <Card key={label} to={to}>
            <div className={cn("flex items-center gap-3 p-4", PANEL)}>
              <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-control", tone)}>
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-2xl font-semibold text-foreground">{value.toLocaleString()}</p>
                <p className="truncate text-sm text-muted-foreground">{label}</p>
              </div>
              <ArrowRight className="ms-auto size-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 max-md:hidden" aria-label={hint} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
