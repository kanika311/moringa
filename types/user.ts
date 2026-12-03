export type UserStatus = 'active' | 'blocked';

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  emailVerified: boolean;
  status: UserStatus;
  referralCode: string;
  sponsorId?: string | null;
  path: string;
  level: number;
  rank: string;
  walletBalance: number;
  mlmBlocked: boolean;
  isActiveThisMonth: boolean;
  personalVolume: number;
  teamVolume: number;
  createdAt: string;
}

export interface AdminActor {
  id: string;
  name: string;
  email: string;
  roleId: string;
  roleName: string;
  permissions: string[];
  actorType: 'admin';
}

export interface CustomerActor {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  actorType: 'user';
}
