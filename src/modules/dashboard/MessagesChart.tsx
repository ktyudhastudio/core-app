import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Chart from "@components/ui/Chart";
import Skeleton from "@components/ui/Skeleton";
import { cn } from "@helpers/cn";
import type { Dashboard } from "@services/dashboard/interfaces/dashboard.type";

const day = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function MessagesChart({ data }: { data?: Dashboard }) {
  const days = data?.messages_per_day ?? [];
  const total = days.reduce((sum, d) => sum + d.sent + d.failed, 0);

  return (
    <Box className={cn("flex flex-col gap-2 p-2 pt-2 lg:col-span-2", BOX_PANEL)}>
      <div className="flex min-h-8 items-center justify-between gap-3 px-3">
        <h2 className="font-medium text-foreground">Messages, last 14 days</h2>
        {data && <span className="text-xs text-muted-foreground">{total.toLocaleString()} messages</span>}
      </div>
      <div className={cn("p-4", PANEL)}>
        {data ? (
          <Chart
            type="area"
            labels={days.map((d) => day(d.date))}
            series={[
              { label: "Sent", data: days.map((d) => d.sent) },
              { label: "Failed", data: days.map((d) => d.failed), color: "danger" },
            ]}
            height={260}
          />
        ) : (
          <Skeleton className="h-64 w-full" />
        )}
      </div>
    </Box>
  );
}
