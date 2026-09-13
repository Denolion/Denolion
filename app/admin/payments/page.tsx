import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { AdminNav } from '@/components/admin-nav';
import { AdminPayments } from '@/components/admin-payments';

export default async function AdminPaymentsPage() {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) redirect('/admin/login');

  return (
    <div>
      <AdminNav />
      <main className="container mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="text-sm text-muted-foreground">View and search payment records</p>
        <div className="mt-8">
          <AdminPayments />
        </div>
      </main>
    </div>
  );
}
