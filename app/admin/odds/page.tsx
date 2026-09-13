import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase';
import { AdminNav } from '@/components/admin-nav';
import { AdminOddsList } from '@/components/admin-odds-list';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { formatPrice } from '@/lib/odds';

export default async function AdminOddsPage() {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) redirect('/admin/login');

  const supabase = createServiceClient();
  const { data: oddsList } = await supabase
    .from('daily_odds')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div>
      <AdminNav />
      <main className="container mx-auto max-w-5xl px-4 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Odds Management</h1>
            <p className="text-sm text-muted-foreground">Create and manage daily odds posts</p>
          </div>
          <Button asChild>
            <Link href="/admin/odds/create">
              <Plus className="mr-2 h-4 w-4" />
              Create Odds
            </Link>
          </Button>
        </div>

        <div className="mt-8">
          {oddsList && oddsList.length > 0 ? (
            <AdminOddsList odds={oddsList} />
          ) : (
            <div className="rounded-xl border border-border/60 bg-card p-12 text-center">
              <p className="text-muted-foreground">No odds posts yet.</p>
              <Button asChild className="mt-4">
                <Link href="/admin/odds/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Create your first odds post
                </Link>
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
