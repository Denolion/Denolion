import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { TrendingUp, ShieldCheck, Zap, Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'How It Works',
  description: 'Learn how Denolion works - view premium odds, pay securely, and get instant access.',
};

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="container mx-auto max-w-4xl px-4 py-16">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">How It Works</h1>
            <p className="mt-2 text-muted-foreground">No registration required</p>
          </div>

          <div className="mt-12 space-y-6">
            {[
              { icon: TrendingUp, step: '1', title: "View Today's Premium Odds", desc: "Visit the Today's Odds page to see the daily premium prediction. The odds image is locked until you unlock it." },
              { icon: ShieldCheck, step: '2', title: 'Pay Securely Through Paystack', desc: "Click \"Unlock Odds\" and you'll be redirected to Paystack's secure checkout. Complete your payment using your preferred method. Your card details are processed securely by Paystack and never stored by Denolion." },
              { icon: Zap, step: '3', title: 'Get Instant Access After Verification', desc: 'Once your payment is verified by our server, your premium odds are unlocked immediately. You can view the full prediction right away. No account needed.' },
            ].map((item) => (
              <div key={item.step} className="flex gap-5 rounded-xl border border-border/60 bg-card p-6">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <item.icon className="h-7 w-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {item.step}
                    </span>
                    <h2 className="text-lg font-semibold">{item.title}</h2>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-xl border border-primary/30 bg-primary/5 p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mt-3 text-lg font-semibold">No Registration Required</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              You don't need to create an account. Just pay and get instant access to today's
              premium odds.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
