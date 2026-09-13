import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { AdminDashboard } from '@/components/admin-dashboard';

export default async function AdminPage() {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) redirect('/admin/login');

  return <AdminDashboard />;
}
