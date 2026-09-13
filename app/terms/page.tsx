import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of service for Denolion daily premium sports odds.',
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="container mx-auto max-w-3xl px-4 py-16">
          <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="prose prose-invert mt-8 max-w-none space-y-6 text-sm leading-relaxed text-muted-foreground">
            <div>
              <h2 className="text-lg font-semibold text-foreground">1. Acceptance of Terms</h2>
              <p className="mt-2">
                By accessing and using Denolion, you accept and agree to be bound by these Terms
                of Service. If you do not agree, please do not use our service.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">2. Service Description</h2>
              <p className="mt-2">
                Denolion provides daily premium sports odds and predictions. Premium content is
                available after successful payment verification.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">3. Payments</h2>
              <p className="mt-2">
                Payments are processed securely by Paystack. Denolion does not store your card
                information. Premium content is provided only after successful payment
                verification by our server.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">4. No Guarantees</h2>
              <p className="mt-2">
                Denolion does not guarantee betting outcomes. All predictions and odds are
                informational and for entertainment purposes only. We do not claim guaranteed
                wins, 100% sure odds, or guaranteed profit. Past performance does not indicate
                future results.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">5. Responsible Gambling</h2>
              <p className="mt-2">
                You must be of legal age in your jurisdiction to participate in any betting
                activity. Users should gamble responsibly and comply with all applicable laws.
                If you feel you may have a gambling problem, seek help from a professional
                organization.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">6. No Registration</h2>
              <p className="mt-2">
                Denolion does not require customer registration. Access to premium content is
                granted through verified payment and is tied to a secure access token stored in
                your browser.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">7. Refunds</h2>
              <p className="mt-2">
                Due to the digital nature of the content, all payments are final. If you
                experience a technical issue accessing your content after successful payment,
                please contact support.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">8. Changes to Terms</h2>
              <p className="mt-2">
                We reserve the right to modify these terms at any time. Continued use of the
                service constitutes acceptance of the updated terms.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
