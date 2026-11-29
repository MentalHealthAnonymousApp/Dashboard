import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from 'lucide-react';
import type { DashboardOverview, DashboardRange } from '../../types';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { DynamicIcon } from '../ui/DynamicIcon';
import { cn } from '../../utils/cn';
import { fullNumber } from '../../utils/format';
import { RANGE_LABELS } from './ranges';

interface KpiCard {
  id: string;
  label: string;
  value: string;
  delta?: { text: string; direction: 'up' | 'down' | 'flat' };
  caption: string;
  icon: string;
}

const formatMoney = (minor: number, currency: string) => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: minor % 100 ? 2 : 0,
    }).format(minor / 100);
  } catch {
    return `${(minor / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
};

const changeDelta = (current: number, previous: number): KpiCard['delta'] => {
  if (previous === 0) {
    return current === 0 ? { text: '0%', direction: 'flat' } : { text: 'New', direction: 'up' };
  }
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.round(pct * 10) / 10;
  if (rounded === 0) return { text: '0%', direction: 'flat' };
  return { text: `${rounded > 0 ? '+' : ''}${rounded}%`, direction: rounded > 0 ? 'up' : 'down' };
};

function buildCards(overview: DashboardOverview, range: DashboardRange): KpiCard[] {
  const { kpis } = overview;
  const period = RANGE_LABELS[range];
  const [mainRevenue, ...otherRevenue] = kpis.revenue;
  const rate = kpis.deliverySuccessRate;

  return [
    {
      id: 'sent',
      label: 'Messages delivered',
      value: fullNumber(kpis.sentInRange),
      delta: changeDelta(kpis.sentInRange, kpis.sentPreviousRange),
      caption: `Last ${period} vs. previous ${period}`,
      icon: 'Send',
    },
    {
      id: 'pending',
      label: 'Awaiting review',
      value: fullNumber(kpis.pending),
      delta: kpis.failed > 0 ? { text: `${kpis.failed} failed`, direction: 'down' } : undefined,
      caption: kpis.failed > 0 ? 'Failed deliveries need a retry or reject' : 'Messages waiting for admin approval',
      icon: 'Clock',
    },
    {
      id: 'delivery',
      label: 'Delivery success rate',
      value: rate === null ? '—' : `${Math.round(rate * 1000) / 10}%`,
      caption: `${fullNumber(kpis.totalDelivered)} delivered, ${fullNumber(kpis.failed)} failed (all time)`,
      icon: 'CheckCircle2',
    },
    {
      id: 'users',
      label: 'Registered users',
      value: fullNumber(kpis.totalUsers),
      delta: { text: `+${fullNumber(kpis.newUsersInRange)}`, direction: kpis.newUsersInRange > 0 ? 'up' : 'flat' },
      caption: `New sign-ups in the last ${period}`,
      icon: 'Users',
    },
    {
      id: 'revenue',
      label: 'Package revenue',
      value: mainRevenue ? formatMoney(mainRevenue.amountMinor, mainRevenue.currency) : formatMoney(0, 'usd'),
      caption: mainRevenue
        ? `${fullNumber(mainRevenue.purchases)} purchases in the last ${period}${
            otherRevenue.length ? ` (+${otherRevenue.length} other currenc${otherRevenue.length === 1 ? 'y' : 'ies'})` : ''
          }`
        : `No paid purchases in the last ${period}`,
      icon: 'Wallet',
    },
  ];
}

export function KpiRow({
  loading,
  overview,
  range,
}: {
  loading: boolean;
  overview?: DashboardOverview;
  range: DashboardRange;
}) {
  const cards = overview ? buildCards(overview, range) : [];
  const placeholders = ['sent', 'pending', 'delivery', 'users', 'revenue'];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {loading || !overview
        ? placeholders.map((id) => (
            <Card key={id} className="p-5">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="mt-4 h-8 w-24" />
              <Skeleton className="mt-3 h-3 w-32" />
            </Card>
          ))
        : cards.map((kpi) => (
            <Card key={kpi.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[12.5px] font-medium text-body">{kpi.label}</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <DynamicIcon name={kpi.icon} className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-baseline gap-2">
                <p className="font-display text-[30px] font-medium leading-none text-ink">{kpi.value}</p>
                {kpi.delta ? (
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11.5px] font-semibold',
                      kpi.delta.direction === 'up' && 'bg-success-bg text-success',
                      kpi.delta.direction === 'down' && 'bg-warning-bg text-warning',
                      kpi.delta.direction === 'flat' && 'bg-canvas text-body'
                    )}>
                    {kpi.delta.direction === 'up' ? (
                      <ArrowUpRightIcon className="h-3 w-3" />
                    ) : kpi.delta.direction === 'down' ? (
                      <ArrowDownRightIcon className="h-3 w-3" />
                    ) : (
                      <MinusIcon className="h-3 w-3" />
                    )}
                    {kpi.delta.text}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-[12px] text-subtle">{kpi.caption}</p>
            </Card>
          ))}
    </div>
  );
}
