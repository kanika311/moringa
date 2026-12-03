'use client';

import React, { useEffect, useState } from 'react';
import { EarningsCards } from '@/components/mlm/EarningsCards';
import { RankProgress } from '@/components/mlm/RankProgress';
import { ReferralShare } from '@/components/mlm/ReferralShare';
import { DashboardSkeleton } from '@/components/shared/Skeletons';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface MlmStatsPayload {
  profile: {
    referralCode: string;
    rank: string;
    walletBalance: number;
    personalVolume: number;
    teamVolume: number;
    monthlyPersonalBv: number;
    isActiveThisMonth: boolean;
  };
  teamStats: {
    totalTeam: number;
    activeTeam: number;
    inactiveTeam: number;
    directCount: number;
    byLevel: Array<{ level: number; members: number; activeMembers: number; volume: number }>;
  };
  rankProgress: {
    currentRank: string;
    nextRank: {
      name: string;
      minPersonalVolume: number;
      minTeamVolume: number;
      minActiveDirects: number;
      bonusPercentage: number;
    } | null;
    personalVolume: number;
    teamVolume: number;
    activeDirects: number;
  };
  earnings: {
    totalEarned: number;
    byType: Record<string, number>;
  };
  plan: {
    name: string;
    monthlyMinPersonalBv: number;
    levels: Array<{ level: number; percentage: number }>;
  } | null;
}

export default function MlmOverviewPage() {
  const [data, setData] = useState<MlmStatsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/mlm/stats', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setData(json?.data ?? null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (!data) return <div className="p-6 text-sm">Could not load MLM stats.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-moringa-900">Partner Network Overview</h1>
          <p className="text-xs text-muted-foreground">
            {data.plan?.name || 'Unilevel Partner Plan'} • Monthly Active BV:{' '}
            {data.profile.monthlyPersonalBv} / {data.plan?.monthlyMinPersonalBv ?? 100}
          </p>
        </div>
        <Badge variant={data.profile.isActiveThisMonth ? 'success' : 'warning'}>
          {data.profile.isActiveThisMonth ? 'Active This Month' : 'Inactive This Month'}
        </Badge>
      </div>

      <EarningsCards
        walletBalance={data.profile.walletBalance}
        totalEarned={data.earnings.totalEarned}
        byType={data.earnings.byType}
        personalVolume={data.profile.personalVolume}
        teamVolume={data.profile.teamVolume}
        totalTeam={data.teamStats.totalTeam}
        activeTeam={data.teamStats.activeTeam}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <ReferralShare referralCode={data.profile.referralCode} />
        {data.rankProgress && (
          <RankProgress
            currentRank={data.rankProgress.currentRank}
            nextRank={data.rankProgress.nextRank}
            personalVolume={data.rankProgress.personalVolume}
            teamVolume={data.rankProgress.teamVolume}
            activeDirects={data.rankProgress.activeDirects}
          />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Level-Wise Team Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {data.teamStats.byLevel.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No team members yet. Share your referral link to start building your network.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2">Level</th>
                    <th className="py-2">Commission %</th>
                    <th className="py-2">Total Partners</th>
                    <th className="py-2">Active</th>
                    <th className="py-2">Team Personal BV</th>
                  </tr>
                </thead>
                <tbody>
                  {data.teamStats.byLevel.map((row) => {
                    const rule = data.plan?.levels.find((l) => l.level === row.level);
                    return (
                      <tr key={row.level} className="border-b last:border-0">
                        <td className="py-2.5 font-semibold">Level {row.level}</td>
                        <td className="py-2.5">{rule?.percentage ?? 0}%</td>
                        <td className="py-2.5">{row.members}</td>
                        <td className="py-2.5 text-moringa-700">{row.activeMembers}</td>
                        <td className="py-2.5">{row.volume} BV</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
