import Link from 'next/link';
import { TrendingUp } from 'lucide-react';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { WHATSAPP_DISPLAY, whatsappLink } from '@/lib/types';

const footerLinks = [
  { href: '/', label: 'Home' },
  { href: '/odds', label: "Today's Odds" },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/support', label: 'Support' },
  { href: '/terms', label: 'Terms' },
  { href: '/privacy', label: 'Privacy' },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-card/30">
      <div className="container mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
                <TrendingUp className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold tracking-tight">DENOLION</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Daily Premium Sports Odds
            </p>
            <p className="text-xs text-muted-foreground/70">
              Predictions are informational and do not guarantee winnings. Please gamble
              responsibly and comply with applicable laws.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-foreground">Links</h3>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-foreground">Support</h3>
            <p className="mb-3 text-sm text-muted-foreground">
              WhatsApp: {WHATSAPP_DISPLAY}
            </p>
            <WhatsAppButton label="Contact Support" variant="outline" />
          </div>
        </div>

        <div className="mt-10 border-t border-border/60 pt-6">
          <p className="text-center text-xs text-muted-foreground/70">
            &copy; {new Date().getFullYear()} Denolion. All rights reserved. Payments are
            processed securely by Paystack. Denolion does not guarantee betting outcomes.
          </p>
        </div>
      </div>
    </footer>
  );
}
