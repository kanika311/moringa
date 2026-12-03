import React from 'react';
import { Award } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface RankInfo {
  name: string;
  minPersonalVolume: number;
  minTeamVolume: number;
  minActiveDirects: number;
  bonusPercentage: number;
}

interface RankProgressProps {
  currentRank: string;
  nextRank: RankInfo | null;
  personalVolume: number;
  teamVolume: number;
  activeDirects: number;
}

function ProgressRow({
  label,
  current,
  target,
}: {
  label: string;
  current: number;
  target: number;
}) {
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 100;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">
          {current} / {target} ({pct}%)
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-moringa-100">
        <div
          className="h-full rounded-full bg-moringa-700 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function RankProgress(props: RankProgressProps) {
  return (
    <Card className="border-moringa-100">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2 text-moringa-900">
          <Award className="h-5 w-5 text-moringa-700" />
          Rank & Qualification
        </CardTitle>
        <Badge>{props.currentRank}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {props.nextRank ? (
          <>
            <p className="text-xs text-muted-foreground">
              Next Tier: <strong className="text-foreground">{props.nextRank.name}</strong>{' '}
              (+{props.nextRank.bonusPercentage}% rank override bonus)
            </p>
            <ProgressRow
              label="Personal Volume (BV)"
              current={props.personalVolume}
              target={props.nextRank.minPersonalVolume}
            />
            <ProgressRow
              label="Team Volume (BV)"
              current={props.teamVolume}
              target={props.nextRank.minTeamVolume}
            />
            <ProgressRow
              label="Active Direct Partners"
              current={props.activeDirects}
              target={props.nextRank.minActiveDirects}
            />
          </>
        ) : (
          <p className="text-sm font-medium text-moringa-700">
            Congratulations! You have achieved the highest rank tier.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
