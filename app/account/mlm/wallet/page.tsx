'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface WalletTx {
  _id: string;
  type: 'credit' | 'debit';
  category: string;
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
}

export default function WalletPage() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTx[]>([]);

  useEffect(() => {
    fetch('/api/mlm/wallet', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data) {
          setBalance(json.data.balance ?? 0);
          setTransactions(json.data.transactions ?? []);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <Card className="bg-moringa-800 text-white">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-moringa-200">
              Available Wallet Balance
            </p>
            <p className="mt-1 text-3xl font-extrabold">{formatCurrency(balance)}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/checkout">
              <Button variant="secondary">Use at Checkout</Button>
            </Link>
            <Link href="/account/mlm/withdrawals">
              <Button className="bg-moringa-500 hover:bg-moringa-400">
                Request Withdrawal
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Wallet Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No wallet transactions yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2">Date</th>
                    <th className="py-2">Category</th>
                    <th className="py-2">Description</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Balance After</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx._id} className="border-b last:border-0">
                      <td className="py-2.5 text-xs">
                        {new Date(tx.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5">
                        <Badge variant={tx.type === 'credit' ? 'success' : 'secondary'}>
                          {tx.category.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-xs">{tx.description}</td>
                      <td
                        className={`py-2.5 font-bold ${
                          tx.type === 'credit' ? 'text-moringa-700' : 'text-red-600'
                        }`}
                      >
                        {tx.type === 'credit' ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </td>
                      <td className="py-2.5 font-medium">
                        {formatCurrency(tx.balanceAfter)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
