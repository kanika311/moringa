'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';

type MlmSection =
  | 'overview'
  | 'plan-config'
  | 'ranks'
  | 'network-tree'
  | 'commissions'
  | 'withdrawals'
  | 'kyc'
  | 'wallet-adjust';

export function AdminMlmManager({ section = 'overview' }: { section?: MlmSection }) {
  const [overview, setOverview] = useState<{
    totalCommissionsPaid: number;
    pendingWithdrawals: number;
    pendingKyc: number;
    topEarners: Array<{
      _id: string;
      name: string;
      referralCode: string;
      rank: string;
      walletBalance: number;
      teamVolume: number;
    }>;
  } | null>(null);

  const [plan, setPlan] = useState({
    name: 'Moringa Unilevel 5-Level Plan',
    planType: 'unilevel' as const,
    maxDepth: 5,
    directCommissionPercent: 10,
    levels: [
      { level: 1, percentage: 10, minRankRequired: '' },
      { level: 2, percentage: 5, minRankRequired: '' },
      { level: 3, percentage: 3, minRankRequired: '' },
      { level: 4, percentage: 2, minRankRequired: '' },
      { level: 5, percentage: 1, minRankRequired: '' },
    ],
    triggerOn: 'payment' as 'payment' | 'delivery',
    monthlyMinPersonalBv: 100,
    minWithdrawalAmount: 500,
    tdsPercent: 5,
    requireKycForWithdrawal: true,
    isActive: true,
  });

  const [ranks, setRanks] = useState<
    Array<{
      _id: string;
      name: string;
      order: number;
      minPersonalVolume: number;
      minTeamVolume: number;
      minActiveDirects: number;
      bonusPercentage: number;
      flatBonus: number;
    }>
  >([]);
  const [rankForm, setRankForm] = useState({
    name: '',
    order: 5,
    minPersonalVolume: 500,
    minTeamVolume: 5000,
    minActiveDirects: 3,
    bonusPercentage: 2,
    flatBonus: 1000,
    badgeColor: '#2E7D32',
  });

  const [treeSearch, setTreeSearch] = useState('');
  const [treeNodes, setTreeNodes] = useState<
    Array<{
      _id: string;
      name: string;
      email: string;
      referralCode: string;
      level: number;
      rank: string;
      personalVolume: number;
      teamVolume: number;
    }>
  >([]);
  const [selectedTreeDetail, setSelectedTreeDetail] = useState<{
    node: { _id: string; name: string; referralCode: string; rank: string };
    uplines: Array<{ _id: string; name: string; referralCode: string; level: number }>;
    children: Array<{ id: string; name: string; referralCode: string; rank: string; teamVolume: number }>;
  } | null>(null);

  const [commissions, setCommissions] = useState<
    Array<{
      _id: string;
      orderNumber: string;
      userId?: { name: string; referralCode: string };
      buyerId?: { name: string };
      level: number;
      type: string;
      amount: number;
      status: string;
      createdAt: string;
    }>
  >([]);

  const [withdrawals, setWithdrawals] = useState<
    Array<{
      _id: string;
      userId?: { name: string; email: string; referralCode: string };
      amount: number;
      tdsAmount: number;
      netPayable: number;
      method: string;
      status: string;
      payoutDetails?: { upiId?: string; accountNumber?: string; ifscCode?: string };
      transactionRef?: string;
    }>
  >([]);

  const [kycList, setKycList] = useState<
    Array<{
      _id: string;
      userId?: { name: string; email: string; referralCode: string };
      panNumber: string;
      aadhaarLast4: string;
      bankAccountNumber: string;
      ifscCode: string;
      status: string;
    }>
  >([]);

  const [walletForm, setWalletForm] = useState({
    userId: '',
    type: 'credit' as 'credit' | 'debit',
    amount: 100,
    reason: '',
  });

  const loadSection = async () => {
    const map: Record<MlmSection, string> = {
      overview: 'overview',
      'plan-config': 'plan',
      ranks: 'ranks',
      'network-tree': 'tree',
      commissions: 'commissions',
      withdrawals: 'withdrawals',
      kyc: 'kyc',
      'wallet-adjust': 'tree',
    };
    const res = await fetch(`/api/admin/mlm?section=${map[section]}`, {
      credentials: 'include',
    });
    if (!res.ok) return;
    const json = await res.json();
    const d = json.data;
    if (section === 'overview') setOverview(d);
    if (section === 'plan-config' && d.plan) setPlan(d.plan);
    if (section === 'ranks') setRanks(d.ranks ?? []);
    if (section === 'network-tree' || section === 'wallet-adjust') {
      setTreeNodes(d.roots ?? d.users ?? []);
    }
    if (section === 'commissions') setCommissions(d.items ?? []);
    if (section === 'withdrawals') setWithdrawals(d.items ?? []);
    if (section === 'kyc') setKycList(d.items ?? []);
  };

  useEffect(() => {
    loadSection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  const postAction = async (payload: Record<string, unknown>, successMsg: string) => {
    const res = await fetch('/api/admin/mlm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success(successMsg);
      loadSection();
    } else {
      toast.error(json.message || 'Action failed');
    }
  };

  const inspectUserTree = async (userId: string) => {
    const res = await fetch(`/api/admin/mlm?section=tree&userId=${userId}`, {
      credentials: 'include',
    });
    if (res.ok) {
      const json = await res.json();
      setSelectedTreeDetail(json.data);
    }
  };

  const searchUsers = async () => {
    const res = await fetch(
      `/api/admin/mlm?section=tree&q=${encodeURIComponent(treeSearch)}`,
      { credentials: 'include' }
    );
    if (res.ok) {
      const json = await res.json();
      setTreeNodes(json.data?.users ?? []);
    }
  };

  return (
    <div className="space-y-6">
      {section === 'overview' && overview && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold">MLM Network Overview</h1>
            <Button
              onClick={() => postAction({ action: 'run-payout-cycle' }, 'Rank & payout cycle completed')}
              className="gap-1.5"
            >
              <Play className="h-4 w-4" />
              Run Rank Recalculation Cycle
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Total Commissions Paid</p>
                <p className="mt-1 text-2xl font-bold text-moringa-800">
                  {formatCurrency(overview.totalCommissionsPaid)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Pending Withdrawals</p>
                <p className="mt-1 text-2xl font-bold">{overview.pendingWithdrawals}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Pending KYC Reviews</p>
                <p className="mt-1 text-2xl font-bold">{overview.pendingKyc}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Top Network Earners</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {overview.topEarners.map((u) => (
                  <div key={u._id} className="flex items-center justify-between rounded-xl border p-3 text-sm">
                    <div>
                      <p className="font-semibold">{u.name} ({u.referralCode})</p>
                      <p className="text-xs text-muted-foreground">Rank: {u.rank} • Team BV: {u.teamVolume}</p>
                    </div>
                    <span className="font-bold">{formatCurrency(u.walletBalance)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {section === 'plan-config' && (
        <Card>
          <CardHeader><CardTitle>Unilevel Plan Configuration</CardTitle></CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                postAction({ action: 'update-plan', data: plan }, 'MLM plan saved');
              }}
              className="space-y-4 max-w-3xl"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium">Plan Name</label>
                  <Input value={plan.name} onChange={(e) => setPlan({ ...plan, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium">Commission Trigger</label>
                  <Select
                    value={plan.triggerOn}
                    onChange={(e) =>
                      setPlan({ ...plan, triggerOn: e.target.value as 'payment' | 'delivery' })
                    }
                  >
                    <option value="payment">On Payment Verified</option>
                    <option value="delivery">On Order Delivered</option>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium">Monthly Min Personal BV</label>
                  <Input type="number" value={plan.monthlyMinPersonalBv} onChange={(e) => setPlan({ ...plan, monthlyMinPersonalBv: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="text-xs font-medium">Min Withdrawal (₹)</label>
                  <Input type="number" value={plan.minWithdrawalAmount} onChange={(e) => setPlan({ ...plan, minWithdrawalAmount: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="text-xs font-medium">TDS Deduction (%)</label>
                  <Input type="number" value={plan.tdsPercent} onChange={(e) => setPlan({ ...plan, tdsPercent: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="text-xs font-medium">Direct L1 (%)</label>
                  <Input type="number" value={plan.directCommissionPercent} onChange={(e) => setPlan({ ...plan, directCommissionPercent: Number(e.target.value) })} />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold">Level Percentages (Depth {plan.maxDepth})</p>
                {plan.levels.map((lvl, idx) => (
                  <div key={lvl.level} className="grid grid-cols-3 gap-2 items-center">
                    <span className="text-xs font-semibold">Level {lvl.level}</span>
                    <Input
                      type="number"
                      step="0.5"
                      value={lvl.percentage}
                      onChange={(e) => {
                        const next = [...plan.levels];
                        next[idx] = { ...lvl, percentage: Number(e.target.value) };
                        setPlan({ ...plan, levels: next });
                      }}
                    />
                    <Input
                      placeholder="Min Rank (optional)"
                      value={lvl.minRankRequired || ''}
                      onChange={(e) => {
                        const next = [...plan.levels];
                        next[idx] = { ...lvl, minRankRequired: e.target.value };
                        setPlan({ ...plan, levels: next });
                      }}
                    />
                  </div>
                ))}
              </div>

              <Button type="submit">Save Plan Configuration</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {section === 'ranks' && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Add / Configure Rank</CardTitle></CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  postAction({ action: 'upsert-rank', data: rankForm }, 'Rank saved');
                }}
                className="grid gap-3 sm:grid-cols-4"
              >
                <Input required placeholder="Rank Name" value={rankForm.name} onChange={(e) => setRankForm({ ...rankForm, name: e.target.value })} />
                <Input type="number" placeholder="Order" value={rankForm.order} onChange={(e) => setRankForm({ ...rankForm, order: Number(e.target.value) })} />
                <Input type="number" placeholder="Min PV" value={rankForm.minPersonalVolume} onChange={(e) => setRankForm({ ...rankForm, minPersonalVolume: Number(e.target.value) })} />
                <Input type="number" placeholder="Min Team BV" value={rankForm.minTeamVolume} onChange={(e) => setRankForm({ ...rankForm, minTeamVolume: Number(e.target.value) })} />
                <Input type="number" placeholder="Min Active Directs" value={rankForm.minActiveDirects} onChange={(e) => setRankForm({ ...rankForm, minActiveDirects: Number(e.target.value) })} />
                <Input type="number" placeholder="Override %" value={rankForm.bonusPercentage} onChange={(e) => setRankForm({ ...rankForm, bonusPercentage: Number(e.target.value) })} />
                <Input type="number" placeholder="Flat Bonus (₹)" value={rankForm.flatBonus} onChange={(e) => setRankForm({ ...rankForm, flatBonus: Number(e.target.value) })} />
                <Button type="submit">Save Rank</Button>
              </form>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            {ranks.map((r) => (
              <Card key={r._id}>
                <CardContent className="p-4 flex justify-between items-start">
                  <div className="text-sm space-y-1">
                    <p className="font-bold">{r.order}. {r.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Min PV: {r.minPersonalVolume} • Min TV: {r.minTeamVolume} • Active Directs: {r.minActiveDirects}
                    </p>
                    <p className="text-xs text-moringa-700">
                      Override: {r.bonusPercentage}% • Promo Bonus: {formatCurrency(r.flatBonus)}
                    </p>
                  </div>
                  <Button size="sm" variant="destructive" onClick={() => postAction({ action: 'delete-rank', id: r._id }, 'Rank removed')}>
                    Delete
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {section === 'network-tree' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search partner by name, email or referral code..."
              value={treeSearch}
              onChange={(e) => setTreeSearch(e.target.value)}
              className="max-w-sm"
            />
            <Button onClick={searchUsers}>Search</Button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Partners</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {treeNodes.map((n) => (
                  <button
                    key={n._id}
                    onClick={() => inspectUserTree(n._id)}
                    className="w-full rounded-xl border p-3 text-left text-sm hover:border-moringa-700 flex justify-between"
                  >
                    <div>
                      <p className="font-semibold">{n.name} ({n.referralCode})</p>
                      <p className="text-xs text-muted-foreground">Level {n.level} • {n.rank}</p>
                    </div>
                    <span className="text-xs font-medium">TV: {n.teamVolume}</span>
                  </button>
                ))}
              </CardContent>
            </Card>

            {selectedTreeDetail && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {selectedTreeDetail.node.name} ({selectedTreeDetail.node.referralCode})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div>
                    <p className="font-semibold text-xs uppercase text-muted-foreground">Upline Chain</p>
                    {selectedTreeDetail.uplines.length === 0 ? (
                      <p className="text-xs text-muted-foreground">Root Partner (No sponsor)</p>
                    ) : (
                      selectedTreeDetail.uplines.map((u) => (
                        <p key={u._id} className="text-xs">• L{u.level} {u.name} ({u.referralCode})</p>
                      ))
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-xs uppercase text-muted-foreground">Direct Downline ({selectedTreeDetail.children.length})</p>
                    {selectedTreeDetail.children.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => inspectUserTree(c.id)}
                        className="mt-1 block w-full rounded border p-2 text-left text-xs hover:bg-muted"
                      >
                        {c.name} ({c.referralCode}) — {c.rank} • TV: {c.teamVolume}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {section === 'commissions' && (
        <Card>
          <CardHeader><CardTitle>Commission Ledger</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="py-2">Order</th>
                  <th className="py-2">Earner</th>
                  <th className="py-2">Buyer</th>
                  <th className="py-2">Type / Level</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {commissions.map((c) => (
                  <tr key={c._id} className="border-b last:border-0">
                    <td className="py-2 font-mono text-xs">{c.orderNumber}</td>
                    <td className="py-2">{c.userId?.name} ({c.userId?.referralCode})</td>
                    <td className="py-2">{c.buyerId?.name}</td>
                    <td className="py-2">{c.type} (L{c.level})</td>
                    <td className="py-2 font-bold">{formatCurrency(c.amount)}</td>
                    <td className="py-2"><Badge>{c.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {section === 'withdrawals' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Withdrawal Approvals & Payouts</CardTitle>
            <a href="/api/admin/reports?type=payouts&format=csv">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Download className="h-4 w-4" />
                Bulk Payout CSV
              </Button>
            </a>
          </CardHeader>
          <CardContent className="space-y-3">
            {withdrawals.map((w) => (
              <div key={w._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 text-sm">
                <div>
                  <p className="font-bold">{w.userId?.name} ({w.userId?.referralCode})</p>
                  <p className="text-xs text-muted-foreground">
                    Gross: {formatCurrency(w.amount)} • TDS: {formatCurrency(w.tdsAmount)} • Net: {formatCurrency(w.netPayable)} ({w.method.toUpperCase()})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {w.payoutDetails?.upiId || `${w.payoutDetails?.accountNumber} / ${w.payoutDetails?.ifscCode}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{w.status}</Badge>
                  {w.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => postAction({ action: 'process-withdrawal', withdrawalId: w._id, status: 'approved' }, 'Approved')}>
                        Approve
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => postAction({ action: 'process-withdrawal', withdrawalId: w._id, status: 'rejected', adminNote: 'Rejected by admin' }, 'Rejected & refunded')}>
                        Reject
                      </Button>
                    </>
                  )}
                  {(w.status === 'pending' || w.status === 'approved') && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        postAction(
                          {
                            action: 'process-withdrawal',
                            withdrawalId: w._id,
                            status: 'paid',
                            transactionRef: `UTR-${Date.now().toString().slice(-6)}`,
                          },
                          'Marked as Paid'
                        )
                      }
                    >
                      Mark Paid
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {section === 'kyc' && (
        <Card>
          <CardHeader><CardTitle>KYC Verification Queue</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {kycList.map((k) => (
              <div key={k._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 text-sm">
                <div>
                  <p className="font-bold">{k.userId?.name} ({k.userId?.referralCode})</p>
                  <p className="text-xs text-muted-foreground">
                    PAN: {k.panNumber} • Aadhaar: XXXX-{k.aadhaarLast4} • Bank: {k.bankAccountNumber} ({k.ifscCode})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={k.status === 'approved' ? 'success' : k.status === 'rejected' ? 'destructive' : 'warning'}>
                    {k.status}
                  </Badge>
                  {k.status !== 'approved' && (
                    <Button size="sm" onClick={() => postAction({ action: 'process-kyc', kycId: k._id, status: 'approved' }, 'KYC approved')}>
                      Approve
                    </Button>
                  )}
                  {k.status !== 'rejected' && (
                    <Button size="sm" variant="destructive" onClick={() => postAction({ action: 'process-kyc', kycId: k._id, status: 'rejected', rejectionReason: 'Mismatch in documents' }, 'KYC rejected')}>
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {section === 'wallet-adjust' && (
        <Card>
          <CardHeader><CardTitle>Manual Wallet Adjustment</CardTitle></CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                postAction({ action: 'wallet-adjust', data: walletForm }, 'Wallet adjusted');
              }}
              className="grid gap-3 sm:grid-cols-2 max-w-xl"
            >
              <Select
                required
                value={walletForm.userId}
                onChange={(e) => setWalletForm({ ...walletForm, userId: e.target.value })}
              >
                <option value="">Select Partner...</option>
                {treeNodes.map((n) => (
                  <option key={n._id} value={n._id}>
                    {n.name} ({n.referralCode})
                  </option>
                ))}
              </Select>
              <Select
                value={walletForm.type}
                onChange={(e) =>
                  setWalletForm({ ...walletForm, type: e.target.value as 'credit' | 'debit' })
                }
              >
                <option value="credit">Credit (+)</option>
                <option value="debit">Debit (-)</option>
              </Select>
              <Input
                type="number"
                required
                min={1}
                placeholder="Amount"
                value={walletForm.amount}
                onChange={(e) => setWalletForm({ ...walletForm, amount: Number(e.target.value) })}
              />
              <Input
                required
                placeholder="Audit Reason (min 5 chars)"
                value={walletForm.reason}
                onChange={(e) => setWalletForm({ ...walletForm, reason: e.target.value })}
              />
              <Button type="submit" className="w-fit">Apply Adjustment</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
