import { Link } from "react-router-dom";
import { ArrowRight, KeyRound, LockKeyhole, MessageSquareShare, ShieldCheck, UsersRound, Wifi, WifiOff, type LucideIcon } from "lucide-react";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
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
    <Card to="/whatsapp/devices">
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
  { to: "/whatsapp/compose", icon: MessageSquareShare, title: "Send a message", text: "Text, file, poll, location and more" },
] satisfies { to: string; icon: LucideIcon; title: string; text: string }[];

const ACCESS = (d: Dashboard): { label: string; value: number; icon: LucideIcon; to: string; tone: string }[] => [
  { label: "Users", value: d.totals.users, icon: UsersRound, to: "/users", tone: "bg-primary/10 text-primary" },
  { label: "Roles", value: d.totals.roles, icon: ShieldCheck, to: "/roles", tone: "bg-pending/10 text-pending" },
  { label: "Permissions", value: d.totals.permissions, icon: LockKeyhole, to: "/permissions", tone: "bg-warning/10 text-warning" },
  { label: "Active API keys", value: d.totals.api_keys_active, icon: KeyRound, to: "/api-keys", tone: "bg-success/10 text-success" },
];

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
