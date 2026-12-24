import { Link } from "react-router-dom";
import { AlertCircle, Check, Clock, Paperclip } from "lucide-react";
import StateView from "@components/common/StateView";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Skeleton from "@components/ui/Skeleton";
import { cn } from "@helpers/cn";
import { formatRelative } from "@helpers/format";
import { displayRecipient } from "@helpers/whatsapp";
import type { Dashboard } from "@services/dashboard/interfaces/dashboard.type";

export default function RecentMessages({ data }: { data?: Dashboard }) {
  return (
    <Box className={cn("flex flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
      <div className="flex min-h-8 items-center justify-between gap-3 px-3">
        <h2 className="font-medium text-foreground">Recent messages</h2>
        <Link to="/whatsapp/chats" className="text-xs text-primary hover:underline">
          View all
        </Link>
      </div>
      <div className={cn("flex-1", PANEL)}>
        {!data ? (
          <div className="flex flex-col gap-3 p-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : data.recent_messages.length === 0 ? (
          <StateView title="No messages yet" text="Send one from WhatsApp → Send message." />
        ) : (
          <ul className="divide-y divide-border">
            {data.recent_messages.map((m) => (
              <li key={m.id}>
                <Link to={`/whatsapp/chats?to=${encodeURIComponent(m.to)}`} className="flex items-center gap-3 px-4 py-3 outline-none hover:bg-accent focus-visible:bg-accent">
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", m.status === "sent" ? "bg-success/10 text-success" : m.status === "pending" ? "bg-muted text-muted-foreground" : "bg-danger/10 text-danger")}>
                    {m.status === "sent" ? <Check className="size-4" /> : m.status === "pending" ? <Clock className="size-4" /> : <AlertCircle className="size-4" />}
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-sm font-medium text-foreground">{displayRecipient(m.to)}</span>
                    <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                      {m.kind === "media" && <Paperclip className="size-3 shrink-0" />}
                      {m.body || m.file_name || "Message"}
                    </span>
                  </span>
                  <span className="shrink-0 text-[0.6875rem] text-muted-foreground">{formatRelative(m.created_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Box>
  );
}
