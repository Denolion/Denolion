import Link from 'next/link';
import { ArrowRight, Lock, ShieldCheck, Zap, CalendarDays, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { getActiveOdds, getSettings, formatPrice } from '@/lib/odds';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [odds, settings] = await Promise.all([getActiveOdds(), getSettings()]);
  const price = odds ? formatPrice(odds.price, odds.currency) : settings ? formatPrice(settings.default_price, settings.currency) : 'KES 100';
  const dateLabel = odds
    ? new Date(odds.publish_date).toLocaleDateString('en-KE', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="bg-grid absolute inset-0 opacity-20" />
          <div className="absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
          <div className="container relative mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
                <Zap className="h-3.5 w-3.5" />
                Daily Premium Odds
              </span>
            </div>
            <h1 className="mx-auto mt-6 max-w-3xl animate-fade-up text-balance text-4xl font-extrabold tracking-tight sm:text-6xl">
              Daily Premium <span className="text-primary">Sports Odds</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-balance text-lg text-muted-foreground">
              Get access to today's carefully selected premium sports odds and predictions.
              Pay securely through Paystack and unlock your premium content instantly. No
              registration required.
            </p>
            <div className="mt-10 flex animate-fade-up flex-col items-center justify-center gap-4 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/odds">
                  Unlock Today's Odds
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/how-it-works">How It Works</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary" /> Secure Payment
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-primary" /> No Registration
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-primary" /> Instant Access
              </span>
            </div>
          </div>
        </section>

        {/* Today's Odds Preview */}
        <section className="container mx-auto max-w-4xl px-4 py-12">
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-border/60 bg-secondary/30 px-6 py-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold">Today's Premium Odds</h2>
              </div>
              {dateLabel && (
                <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {dateLabel}
                </span>
              )}
            </div>
            <div className="relative aspect-video w-full bg-secondary/20">
              <div className="absolute inset-0 bg-gradient-to-br from-secondary/60 to-background" />
              <div className="bg-grid absolute inset-0 opacity-30" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-background/60 ring-1 ring-border">
                  <Lock className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-foreground">Premium Odds Locked</p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Unlock today's premium odds to view the full prediction.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
              <div>
                <p className="text-2xl font-bold text-foreground">{price}</p>
                <p className="text-xs text-muted-foreground">One-time payment</p>
              </div>
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/odds">
                  <Lock className="mr-2 h-4 w-4" />
                  Unlock Odds
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="container mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-center text-3xl font-bold tracking-tight">How It Works</h2>
          <p className="mt-2 text-center text-muted-foreground">No registration required</p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: TrendingUp, step: '1', title: "View Today's Premium Odds", desc: 'Browse the daily odds selection and choose the prediction you want.' },
              { icon: ShieldCheck, step: '2', title: 'Pay Securely Through Paystack', desc: 'Complete your payment safely using Paystack. Your card details are never stored.' },
              { icon: Zap, step: '3', title: 'Get Instant Access', desc: 'After payment verification, your premium odds are unlocked immediately.' },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-border/60 bg-card p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <item.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Support CTA */}
        <section className="container mx-auto max-w-3xl px-4 py-12">
          <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
            <h3 className="text-xl font-bold">Need Help?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              If you experience any problems with payment, unlocking odds, or accessing your
              premium content, our support team is ready to help.
            </p>
            <div className="mt-6 flex justify-center">
              <WhatsAppButton />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
