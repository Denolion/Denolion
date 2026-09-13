'use client';

import { useState } from 'react';
import { Lock, CheckCircle2, Calendar, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/odds';
import type { DailyOdds } from '@/lib/types';

export function OddsCard({
  odds,
  unlocked,
}: {
  odds: DailyOdds;
  unlocked: boolean;
}) {
  const [loading, setLoading] = useState(false);

  async function handleUnlock() {
    setLoading(true);
    try {
      const res = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oddsId: odds.id }),
      });
      const data = await res.json();
      if (data.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        window.location.href = `/payment/failed?error=init`;
      }
    } catch {
      window.location.href = `/payment/failed?error=init`;
    } finally {
      setLoading(false);
    }
  }

  const dateLabel = new Date(odds.publish_date).toLocaleDateString('en-KE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xl">
      <div className="border-b border-border/60 bg-secondary/30 px-6 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight">{odds.title}</h2>
            {odds.description && (
              <p className="mt-1 text-sm text-muted-foreground">{odds.description}</p>
            )}
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground sm:flex">
            <Calendar className="h-3.5 w-3.5" />
            {dateLabel}
          </span>
        </div>
      </div>

      <div className="relative aspect-video w-full bg-secondary/20">
        {unlocked ? (
          <img
            src={`/api/image?oddsId=${odds.id}`}
            alt={odds.title}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="relative h-full w-full">
            <div className="absolute inset-0 bg-gradient-to-br from-secondary/60 to-background" />
            <div className="bg-grid absolute inset-0 opacity-30" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-background/60 ring-1 ring-border">
                <Lock className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-lg font-semibold text-foreground">
                  Premium Odds Locked
                </p>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Unlock today's premium odds to view the full prediction.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {unlocked ? (
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-semibold">Premium Odds Unlocked</span>
            </div>
          ) : (
            <div>
              <p className="text-2xl font-bold text-foreground">
                {formatPrice(odds.price, odds.currency)}
              </p>
              <p className="text-xs text-muted-foreground">One-time payment</p>
            </div>
          )}
        </div>

        {unlocked ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Verified access
          </div>
        ) : (
          <Button size="lg" onClick={handleUnlock} disabled={loading} className="w-full sm:w-auto">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Redirecting...
              </>
            ) : (
              <>
                <Lock className="mr-2 h-4 w-4" />
                Unlock Odds
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
