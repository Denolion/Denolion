import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { WhatsAppButton } from '@/components/whatsapp-button';

export const metadata: Metadata = {
  title: 'Payment Successful',
  description: 'Your payment has been verified and your premium odds are unlocked.',
};

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="container mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-12 w-12 text-primary" />
          </div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight">Payment Successful</h1>
          <p className="mt-3 text-muted-foreground">
            Your payment has been verified.
          </p>
          <p className="text-muted-foreground">
            Your premium odds are now unlocked.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="lg">
              <Link href="/odds">
                <TrendingUp className="mr-2 h-4 w-4" />
                View Today's Odds
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-12 w-full rounded-xl border border-border/60 bg-card p-6">
            <h3 className="font-semibold">Having trouble accessing your odds?</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              If you can't see your premium content, try refreshing the page. If the issue
              persists, contact our support team.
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
