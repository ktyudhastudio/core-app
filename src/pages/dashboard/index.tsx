import { Wifi, WifiOff } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import StateView from "@components/common/StateView";
import Badge from "@components/ui/Badge";
import MessagesChart from "@modules/dashboard/MessagesChart";
import RecentMessages from "@modules/dashboard/RecentMessages";
import StatCards from "@modules/dashboard/StatCards";
import useGetDashboard from "@services/dashboard/hooks/useGetDashboard";

export default function DashboardPage() {
  const { data, error } = useGetDashboard();
  const connected = data?.whatsapp.connected;

  return (
    <div className="flex flex-col gap-5">
      <PageMeta title="Dashboard" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-medium text-foreground">Dashboard</h1>
        {data && (
          <Badge variant={connected ? "success" : connected === false ? "danger" : "ghost"} look="outline">
            {connected ? <Wifi /> : <WifiOff />}
            WhatsApp {connected ? "connected" : connected === false ? "disconnected" : "unknown"}
          </Badge>
        )}
      </div>
      {error ? (
        <StateView kind="error" title="Couldn't load the dashboard" text={error} />
      ) : (
        <>
          <StatCards data={data} />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <MessagesChart data={data} />
            <RecentMessages data={data} />
          </div>
        </>
      )}
    </div>
  );
}
