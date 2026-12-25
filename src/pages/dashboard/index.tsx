import PageMeta from "@components/common/PageMeta";
import StateView from "@components/common/StateView";
import StatCards from "@modules/dashboard/StatCards";
import useGetDashboard from "@services/dashboard/hooks/useGetDashboard";

export default function DashboardPage() {
  const { data, error } = useGetDashboard();

  return (
    <div className="flex flex-col gap-5">
      <PageMeta title="Dashboard" />
      <h1 className="text-lg font-medium text-foreground">Dashboard</h1>
      {error ? <StateView kind="error" title="Couldn't load the dashboard" text={error} /> : <StatCards data={data} />}
    </div>
  );
}
