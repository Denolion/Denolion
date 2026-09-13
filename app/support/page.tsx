import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { WHATSAPP_DISPLAY, whatsappLink } from '@/lib/types';
import { MessageCircle, Clock, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Support',
  description: 'Get help with payments, unlocking odds, or technical issues from Denolion support.',
};

export default function SupportPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="container mx-auto max-w-3xl px-4 py-16">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Support</h1>
            <p className="mt-2 text-muted-foreground">
              We're here to help with any issues you may have.
            </p>
          </div>

          <div className="mt-12 space-y-6">
            <div className="rounded-2xl border border-[#25D366]/30 bg-[#25D366]/5 p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366]/10">
                <MessageCircle className="h-8 w-8 text-[#25D366]" />
              </div>
              <h2 className="mt-4 text-xl font-bold">Contact Support on WhatsApp</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                The fastest way to reach us is through WhatsApp. Our support team is ready to
                help with payment issues, unlocking odds, or any technical problems.
              </p>
              <p className="mt-3 text-sm font-medium text-foreground">{WHATSAPP_DISPLAY}</p>
              <div className="mt-6 flex justify-center">
                <WhatsAppButton />
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-card p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <HelpCircle className="h-5 w-5 text-primary" />
                Common Issues
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Payment issues:</strong> If your payment
                  failed or you were charged but didn't get access, contact us with your payment
                  reference.
                </li>
                <li>
                  <strong className="text-foreground">Unlocking odds:</strong> If you paid
                  successfully but can't see the odds image, try refreshing the page. If the issue
                  persists, contact support.
                </li>
                <li>
                  <strong className="text-foreground">Missing access:</strong> If you lost access
                  after paying, contact us with your payment reference and we'll restore your
                  access.
                </li>
                <li>
                  <strong className="text-foreground">Technical problems:</strong> If the website
                  isn't loading properly or images aren't displaying, let us know what device and
                  browser you're using.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-border/60 bg-card p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <Clock className="h-5 w-5 text-primary" />
                Support Hours
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Our support team is available daily. We aim to respond to all WhatsApp messages
                as quickly as possible.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
