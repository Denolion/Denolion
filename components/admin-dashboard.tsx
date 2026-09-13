'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { TrendingUp, CreditCard, DollarSign, Eye, Plus, ArrowRight } from 'lucide-react';
import { AdminNav } from '@/components/admin-nav';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/odds';

type DashboardData = {
  todayOdds: {
    id: string;
    title: string;
    price: number;
    currency: string;
    publish_date: string;
    is_active: boolean;
  } | null;
  stats: {
    successfulPayments: number;
    totalRevenue: number;
    revenueCurrency: string;
    totalUnlocks: number;
    totalViews: number;
  };
  recentPayments: Array<{
    id: string;
    reference: string;
    amount: number;
    currency: string;
    status: string;
    customer_email: string | null;
    created_at: string;
  }>;
};

export function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <AdminNav />
        <div className="container mx-auto max-w-7xl px-4 py-8">
          <div className="h-8 w-48 animate-pulse rounded bg-secondary" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-secondary" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <AdminNav />
        <div className="container mx-auto max-w-7xl px-4 py-8">
          <p className="text-muted-foreground">Failed to load dashboard data.</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: "Today's Odds",
      value: data.todayOdds?.title || 'None published',
      icon: TrendingUp,
      color: 'text-primary',
    },
    {
      label: 'Current Price',
      value: data.todayOdds
        ? formatPrice(data.todayOdds.price, data.todayOdds.currency)
        : 'Not set',
      icon: DollarSign,
      color: 'text-accent',
    },
    {
      label: 'Successful Payments',
      value: String(data.stats.successfulPayments),
      icon: CreditCard,
      color: 'text-primary',
    },
    {
      label: 'Total Revenue',
      value: formatPrice(data.stats.totalRevenue, data.stats.revenueCurrency),
      icon: DollarSign,
      color: 'text-accent',
    },
  ];

  return (
    <div>
      <AdminNav />
      <main className="container mx-auto max-w-7xl px-4 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Overview of your odds platform</p>
          </div>
          <Button asChild>
            <Link href="/admin/odds/create">
              <Plus className="mr-2 h-4 w-4" />
              Create Odds
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-xl border border-border/60 bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <p className="mt-2 text-xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border/60 bg-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Recent Payments</h2>
              <Link
                href="/admin/payments"
                className="flex items-center gap-1 text-sm text-primary hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {data.recentPayments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No payments yet.</p>
              ) : (
                data.recentPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between rounded-lg bg-secondary/30 px-3 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium">{payment.reference}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {formatPrice(payment.amount, payment.currency)}
                      </p>
                      <span
                        className={
                          payment.status === 'successful'
                            ? 'text-xs text-primary'
                            : 'text-xs text-muted-foreground'
                        }
                      >
                        {payment.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border/60 bg-card p-6">
            <h2 className="font-semibold">Quick Actions</h2>
            <div className="mt-4 flex flex-col gap-3">
              <Button asChild variant="outline" className="justify-start">
                <Link href="/admin/odds">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Manage Odds
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start">
                <Link href="/admin/payments">
                  <CreditCard className="mr-2 h-4 w-4" />
                  View Payments
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start">
                <Link href="/admin/settings">
                  <DollarSign className="mr-2 h-4 w-4" />
                  Site Settings
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
