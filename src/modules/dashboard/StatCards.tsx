import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, KeyRound, LockKeyhole, MessageSquareShare, MessagesSquare, ShieldCheck, TriangleAlert, UsersRound, Wifi, WifiOff, type LucideIcon } from "lucide-react";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Chart from "@components/ui/Chart";
import Skeleton from "@components/ui/Skeleton";
import { cn } from "@helpers/cn";
import type { Dashboard } from "@services/dashboard/interfaces/dashboard.type";

const Card = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="group block rounded-box outline-none focus-visible:ring-3 focus-visible:ring-ring">
    <Box className={cn("h-full p-2 transition-transform duration-200 group-hover:-translate-y-0.5", BOX_PANEL)}>{children}</Box>
  </Link>
);

function Connection({ connected }: { connected: boolean | null }) {
  const up = connected === true;
  const Icon = up ? Wifi : WifiOff;

  return (
    <Card to="/whatsapp/status">
      <div className={cn("flex h-full items-center gap-5 p-5", PANEL)}>
        <span className={cn("relative flex size-16 shrink-0 items-center justify-center rounded-full", up ? "bg-success/10 text-success" : connected === false ? "bg-danger/10 text-danger" : "bg-muted text-muted-foreground")}>
          {up && <span className="absolute inset-0 animate-ping rounded-full bg-success/15" />}
          <Icon className="relative size-7" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-muted-foreground">WhatsApp</p>
          <p className="mt-0.5 text-2xl font-semibold text-foreground">{up ? "Connected" : connected === false ? "Disconnected" : "Unreachable"}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{up ? "Ready to send messages and broadcasts." : "Check the connection before sending."}</p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 max-md:hidden" />
      </div>
    </Card>
  );
}

const QUICK = [
  { to: "/whatsapp/messages", icon: MessageSquareShare, title: "Send a message", text: "To a number or a group" },
] satisfies { to: string; icon: LucideIcon; title: string; text: string }[];

const ACCESS = (d: Dashboard): { label: string; value: number; icon: LucideIcon; to: string; tone: string }[] => [
  { label: "Users", value: d.totals.users, icon: UsersRound, to: "/users", tone: "bg-primary/10 text-primary" },
  { label: "Roles", value: d.totals.roles, icon: ShieldCheck, to: "/roles", tone: "bg-pending/10 text-pending" },
  { label: "Permissions", value: d.totals.permissions, icon: LockKeyhole, to: "/permissions", tone: "bg-warning/10 text-warning" },
  { label: "Active API keys", value: d.totals.api_keys_active, icon: KeyRound, to: "/api-keys", tone: "bg-success/10 text-success" },
];

const MESSAGES = (w: Dashboard["whatsapp"]): { label: string; value: number; icon: LucideIcon; tone: string }[] => [
  { label: "Messages today", value: w.messages_today, icon: MessagesSquare, tone: "bg-primary/10 text-primary" },
  { label: "Incoming today", value: w.incoming_today, icon: ArrowDownLeft, tone: "bg-success/10 text-success" },
  { label: "Outgoing today", value: w.outgoing_today, icon: ArrowUpRight, tone: "bg-pending/10 text-pending" },
  { label: "Failed (total)", value: w.failed_total, icon: TriangleAlert, tone: "bg-danger/10 text-danger" },
];

function Activity({ days, total }: { days: Dashboard["whatsapp"]["messages_per_day"]; total: number }) {
  return (
    <Box className={cn("p-2", BOX_PANEL)}>
      <div className={cn("p-5", PANEL)}>
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-base font-medium text-foreground">Messages, last 14 days</h2>
          <span className="text-xs text-muted-foreground">{total.toLocaleString()} total</span>
        </div>
        <Chart
          type="bar"
          stacked
          height={240}
          labels={days.map((d) => d.date.slice(5))}
          series={[
            { label: "Incoming", data: days.map((d) => d.incoming), color: "success" },
            { label: "Outgoing", data: days.map((d) => d.outgoing), color: "primary" },
            { label: "Failed", data: days.map((d) => d.failed), color: "danger" },
          ]}
        />
      </div>
    </Box>
  );
}

export default function StatCards({ data }: { data?: Dashboard }) {
  if (!data) {
    return (
      <div className="flex flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-2">
          <Skeleton className="h-32 rounded-box" />
          <Skeleton className="h-32 rounded-box" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24 rounded-box" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-box" />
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
      <div className="grid gap-3 md:grid-cols-2">
        <Connection connected={data.whatsapp.connected} />
        {QUICK.map(({ to, icon: Icon, title, text }) => (
          <Card key={to} to={to}>
            <div className={cn("flex h-full items-center gap-5 p-5", PANEL)}>
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-7" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-2xl font-semibold text-foreground">{title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{text}</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 max-md:hidden" />
            </div>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {MESSAGES(data.whatsapp).map(({ label, value, icon: Icon, tone }) => (
          <Box key={label} className={cn("p-2", BOX_PANEL)}>
            <div className={cn("flex items-center gap-3 p-4", PANEL)}>
              <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-control", tone)}>
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-2xl font-semibold text-foreground">{value.toLocaleString()}</p>
                <p className="truncate text-sm text-muted-foreground">{label}</p>
              </div>
            </div>
          </Box>
        ))}
      </div>
      <Activity days={data.whatsapp.messages_per_day} total={data.whatsapp.messages_total} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ACCESS(data).map(({ label, value, icon: Icon, to, tone }) => (
          <Card key={label} to={to}>
            <div className={cn("flex items-center gap-3 p-4", PANEL)}>
              <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-control", tone)}>
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-2xl font-semibold text-foreground">{value.toLocaleString()}</p>
                <p className="truncate text-sm text-muted-foreground">{label}</p>
              </div>
              <ArrowRight className="ms-auto size-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 max-md:hidden" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
