'use client';

import { whatsappLink } from '@/lib/types';
import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function WhatsAppButton({
  message = 'Hello Denolion Support, I need help with my premium odds payment.',
  label = 'Need Help? Contact Support on WhatsApp',
  className,
  variant = 'default',
}: {
  message?: string;
  label?: string;
  className?: string;
  variant?: 'default' | 'outline';
}) {
  const href = whatsappLink(message);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-all hover:scale-[1.02] active:scale-95',
        variant === 'default'
          ? 'bg-[#25D366] text-white shadow-lg shadow-[#25D366]/20 hover:bg-[#1ebe5d]'
          : 'border border-[#25D366]/40 bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20',
        className
      )}
    >
      <MessageCircle className="h-5 w-5" />
      {label}
    </a>
  );
}
