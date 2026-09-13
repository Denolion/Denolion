import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy policy for Denolion daily premium sports odds.',
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="container mx-auto max-w-3xl px-4 py-16">
          <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="mt-8 max-w-none space-y-6 text-sm leading-relaxed text-muted-foreground">
            <div>
              <h2 className="text-lg font-semibold text-foreground">1. Information We Collect</h2>
              <p className="mt-2">
                Denolion does not require customer registration. When you make a payment, we
                collect the payment reference, amount, currency, and optionally your email address
                as provided by Paystack. We do not collect or store your card information.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">2. Payment Processing</h2>
              <p className="mt-2">
                Payments are processed by Paystack, a third-party payment processor. Your card
                details are handled entirely by Paystack and are never transmitted to or stored
                by Denolion.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">3. Access Tokens</h2>
              <p className="mt-2">
                After successful payment, we generate a cryptographically secure access token
                and store only a hashed version in our database. The raw token is stored in an
                HTTP-only cookie in your browser to grant you access to your purchased content.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">4. Data Security</h2>
              <p className="mt-2">
                We use Supabase with Row Level Security enabled. Payment records are not
                publicly accessible. Premium images are stored in a private storage bucket and
                served only through verified server-side access.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">5. Cookies</h2>
              <p className="mt-2">
                We use HTTP-only cookies to store your access token after payment. These cookies
                cannot be accessed by client-side scripts and are used solely to grant you access
                to purchased content.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">6. Third-Party Services</h2>
              <p className="mt-2">
                We use Paystack for payment processing and Supabase for data storage. These
                services have their own privacy policies that govern how they handle your data.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">7. Contact</h2>
              <p className="mt-2">
                If you have questions about this privacy policy, please contact us through
                WhatsApp support.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
