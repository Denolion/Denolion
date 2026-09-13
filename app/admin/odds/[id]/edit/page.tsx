import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase';
import { AdminEditOdds } from '@/components/admin-edit-odds';

export default async function EditOddsPage({ params }: { params: { id: string } }) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) redirect('/admin/login');

  const supabase = createServiceClient();
  const { data: odds } = await supabase
    .from('daily_odds')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (!odds) {
    redirect('/admin/odds');
  }

  return <AdminEditOdds odds={odds} />;
}
