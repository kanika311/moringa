'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import toast from 'react-hot-toast';
import { Copy, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function ReferralShare({ referralCode }: { referralCode: string }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [origin, setOrigin] = useState('http://localhost:3000');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const referralLink = `${origin}/register?ref=${referralCode}`;

  useEffect(() => {
    if (!referralCode) return;
    QRCode.toDataURL(referralLink, {
      width: 180,
      margin: 1,
      color: { dark: '#1B5E20', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [referralCode, referralLink]);

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Join me on Moringa Pure for 100% organic moringa superfoods & partner rewards! Sign up with my referral link: ${referralLink}`
  )}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-moringa-900">Your Referral Link & QR Code</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex-1 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Referral Code</label>
            <div className="mt-1 flex gap-2">
              <Input readOnly value={referralCode} className="font-mono font-bold" />
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyText(referralCode, 'Referral code')}
                className="gap-1.5"
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Invite Link</label>
            <div className="mt-1 flex gap-2">
              <Input readOnly value={referralLink} className="text-xs" />
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyText(referralLink, 'Referral link')}
                className="gap-1.5"
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block"
          >
            <Button size="sm" className="gap-2 bg-[#25D366] hover:bg-[#1EB954] text-white">
              <Share2 className="h-4 w-4" />
              Share via WhatsApp
            </Button>
          </a>
        </div>

        {qrDataUrl && (
          <div className="flex flex-col items-center rounded-2xl border bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="Referral QR Code" className="h-32 w-32" />
            <span className="mt-1 text-[11px] font-medium text-moringa-800">
              Scan to Join
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
