import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase';

export async function GET() {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data } = await supabase.from('settings').select('*').limit(1).maybeSingle();
  return NextResponse.json(data);
}

export async function PUT(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { default_price, currency, site_name, whatsapp_number } = body as {
      default_price?: number;
      currency?: string;
      site_name?: string;
      whatsapp_number?: string;
    };

    const supabase = createServiceClient();

    // Update the singleton settings row.
    const { data: existing } = await supabase.from('settings').select('id').limit(1).maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('settings')
        .update({
          default_price: default_price,
          currency: currency,
          site_name: site_name,
          whatsapp_number: whatsapp_number,
        })
        .eq('id', existing.id);

      if (error) {
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
