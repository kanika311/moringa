'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';

interface WithdrawalRow {
  _id: string;
  amount: number;
  tdsAmount: number;
  netPayable: number;
  method: string;
  status: string;
  transactionRef?: string;
  adminNote?: string;
  createdAt: string;
}

export default function WithdrawalsPage() {
  const [items, setItems] = useState<WithdrawalRow[]>([]);
  const [amount, setAmount] = useState('500');
  const [method, setMethod] = useState<'upi' | 'bank'>('upi');
  const [upiId, setUpiId] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const res = await fetch('/api/mlm/withdraw', { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setItems(json.data?.items ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/mlm/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          method,
          upiId: method === 'upi' ? upiId : undefined,
          bankName: method === 'bank' ? bankName : undefined,
          accountNumber: method === 'bank' ? accountNumber : undefined,
          ifscCode: method === 'bank' ? ifscCode : undefined,
          accountHolderName: method === 'bank' ? accountHolderName : undefined,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success('Withdrawal request submitted!');
        load();
      } else {
        toast.error(json.message || 'Withdrawal failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Request Payout Withdrawal</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 max-w-2xl">
            <Input
              type="number"
              min={100}
              required
              placeholder="Amount (INR)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Select
              value={method}
              onChange={(e) => setMethod(e.target.value as 'upi' | 'bank')}
            >
              <option value="upi">UPI Transfer</option>
              <option value="bank">Bank NEFT / IMPS</option>
            </Select>

            {method === 'upi' ? (
              <Input
                required
                placeholder="UPI ID (e.g. name@upi)"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="sm:col-span-2"
              />
            ) : (
              <>
                <Input
                  required
                  placeholder="Account Holder Name"
                  value={accountHolderName}
                  onChange={(e) => setAccountHolderName(e.target.value)}
                />
                <Input
                  required
                  placeholder="Bank Name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                />
                <Input
                  required
                  placeholder="Account Number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
                <Input
                  required
                  placeholder="IFSC Code"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                />
              </>
            )}

            <div className="sm:col-span-2">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Withdrawal Request'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Withdrawal History</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No withdrawals requested yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2">Date</th>
                    <th className="py-2">Method</th>
                    <th className="py-2">Gross</th>
                    <th className="py-2">TDS</th>
                    <th className="py-2">Net Payable</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((w) => (
                    <tr key={w._id} className="border-b last:border-0">
                      <td className="py-2.5 text-xs">
                        {new Date(w.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="py-2.5 uppercase">{w.method}</td>
                      <td className="py-2.5">{formatCurrency(w.amount)}</td>
                      <td className="py-2.5 text-muted-foreground">
                        {formatCurrency(w.tdsAmount)}
                      </td>
                      <td className="py-2.5 font-bold text-moringa-800">
                        {formatCurrency(w.netPayable)}
                      </td>
                      <td className="py-2.5">
                        <Badge
                          variant={
                            w.status === 'paid'
                              ? 'success'
                              : w.status === 'rejected'
                                ? 'destructive'
                                : 'warning'
                          }
                        >
                          {w.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-xs">{w.transactionRef || w.adminNote || '—'}</td>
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
