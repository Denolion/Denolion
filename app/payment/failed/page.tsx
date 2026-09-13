import type { Metadata } from 'next';
import Link from 'next/link';
import { XCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { WhatsAppButton } from '@/components/whatsapp-button';

export const metadata: Metadata = {
  title: 'Payment Failed',
  description: 'Your payment was not completed. Please try again or contact support.',
};

export default function PaymentFailedPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="container mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
            <XCircle className="h-12 w-12 text-destructive" />
          </div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight">Payment Not Completed</h1>
          <p className="mt-3 text-muted-foreground">
            Your payment was not completed. This may happen if the transaction was cancelled,
            declined, or timed out.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="lg">
              <Link href="/odds">
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Link>
            </Button>
          </div>

          <div className="mt-12 w-full rounded-xl border border-border/60 bg-card p-6">
            <h3 className="font-semibold">Need Help?</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              If you were charged but didn't receive access, or if you're having trouble with
              payment, contact our support team with your payment reference.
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
