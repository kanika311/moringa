import React from 'react';
import { Award, Coins, TrendingUp, Users, Wallet } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface EarningsCardsProps {
  walletBalance: number;
  totalEarned: number;
  byType: Record<string, number>;
  personalVolume: number;
  teamVolume: number;
  totalTeam: number;
  activeTeam: number;
}

export function EarningsCards(props: EarningsCardsProps) {
  const cards = [
    {
      label: 'Wallet Balance',
      value: formatCurrency(props.walletBalance),
      sub: 'Usable at checkout or withdrawal',
      icon: Wallet,
    },
    {
      label: 'Total Commissions',
      value: formatCurrency(props.totalEarned),
      sub: `Direct: ${formatCurrency(props.byType.direct || 0)} • Level: ${formatCurrency(
        props.byType.level || 0
      )}`,
      icon: Coins,
    },
    {
      label: 'Personal / Team BV',
      value: `${props.personalVolume} / ${props.teamVolume}`,
      sub: `Rank Bonus: ${formatCurrency(props.byType.rank_bonus || 0)}`,
      icon: TrendingUp,
    },
    {
      label: 'Network Team',
      value: `${props.totalTeam} Partners`,
      sub: `${props.activeTeam} active this month`,
      icon: Users,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <Card key={c.label} className="border-moringa-100">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{c.label}</span>
              <c.icon className="h-4 w-4 text-moringa-700" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-moringa-900">{c.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function RankBadge({ rank }: { rank: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-moringa-100 px-3 py-1 text-xs font-bold text-moringa-800">
      <Award className="h-3.5 w-3.5" />
      {rank}
    </span>
  );
}
