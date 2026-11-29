import { useState } from 'react';
import type { DashboardRange } from '../types';
import { KpiRow } from '../components/dashboard/KpiRow';
import { DispatchTrendChart } from '../components/dashboard/DispatchTrendChart';
import { TopicDemandChart } from '../components/dashboard/TopicDemandChart';
import { PendingMessagesCard } from '../components/dashboard/PendingMessagesCard';
import { useGetDashboardOverviewQuery } from '../redux/api/messageApi';
import { getApiErrorMessage } from '../utils/apiError';
import { Button } from '../components/ui/Button';

export function DashboardPage() {
  const [range, setRange] = useState<DashboardRange>('7d');
  const { data, isLoading, isFetching, isError, error, refetch } = useGetDashboardOverviewQuery(range, {
    pollingInterval: 60000,
    refetchOnMountOrArgChange: true,
  });
  const loading = isLoading || (isFetching && data?.range !== range);

  return (
    <div className="space-y-6">
      {isError && !data ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-bg px-4 py-3 text-[13px] text-warning">
          <span>Couldn't load dashboard stats: {getApiErrorMessage(error)}</span>
          <Button variant="secondary" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      ) : null}

      <KpiRow loading={loading} overview={data} range={range} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DispatchTrendChart
            loading={loading}
            range={range}
            onRangeChange={setRange}
            data={data?.trend ?? []}
          />
        </div>
        <TopicDemandChart loading={loading} topics={data?.topics ?? []} />
      </div>

      <PendingMessagesCard />
    </div>
  );
}
