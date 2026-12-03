export type CommissionType = 'direct' | 'level' | 'rank_bonus' | 'reversal';
export type CommissionStatus = 'pending' | 'credited' | 'reversed' | 'blocked';

export interface LevelConfigDTO {
  level: number;
  percentage: number;
  minRankRequired?: string;
}

export interface RankDTO {
  _id?: string;
  name: string;
  order: number;
  minPersonalVolume: number;
  minTeamVolume: number;
  minActiveDirects: number;
  bonusPercentage: number;
  flatBonus: number;
  badgeColor: string;
}

export interface MlmNodeDTO {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  level: number;
  relativeLevel: number;
  rank: string;
  personalVolume: number;
  teamVolume: number;
  isActiveThisMonth: boolean;
  directCount: number;
  joinedAt: string;
}
