import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { OddsCard } from '@/components/odds-card';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { getActiveOdds } from '@/lib/odds';
import { verifyAccess } from '@/lib/access';
import { Lock, CalendarDays } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Today's Premium Odds",
  description: "View and unlock today's premium sports odds and predictions from Denolion.",
};

export default async function OddsPage() {
  const odds = await getActiveOdds();
  const unlocked = odds ? await verifyAccess(odds.id) : false;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="container mx-auto max-w-3xl px-4 py-12">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Today's Premium Odds</h1>
            <p className="mt-2 text-muted-foreground">
              Pay securely and unlock your premium prediction instantly.
            </p>
          </div>

          {odds ? (
            <OddsCard odds={odds} unlocked={unlocked} />
          ) : (
            <div className="rounded-2xl border border-border/60 bg-card p-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
                <CalendarDays className="h-8 w-8 text-muted-foreground" />
              </div>
              <h2 className="mt-4 text-xl font-semibold">No Active Odds Today</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Premium odds have not been published yet. Please check back later.
              </p>
            </div>
          )}

          <div className="mt-8 rounded-xl border border-border/60 bg-card p-6 text-center">
            <h3 className="font-semibold">Having trouble accessing your odds?</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Contact our support team and we'll help you right away.
            </p>
            <div className="mt-4 flex justify-center">
              <WhatsAppButton />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
