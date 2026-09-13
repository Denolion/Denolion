import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { createServiceClient, PREMIUM_BUCKET } from '@/lib/supabase';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function GET(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const supabase = createServiceClient();

  if (id) {
    const { data } = await supabase.from('daily_odds').select('*').eq('id', id).maybeSingle();
    return NextResponse.json(data);
  }

  const { data } = await supabase
    .from('daily_odds')
    .select('*')
    .order('created_at', { ascending: false });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await request.formData();
    const title = formData.get('title') as string;
    const description = (formData.get('description') as string) || null;
    const priceStr = formData.get('price') as string;
    const currency = (formData.get('currency') as string) || 'KES';
    const publishDate = formData.get('publish_date') as string;
    const isActive = formData.get('is_active') === 'true';
    const image = formData.get('image') as File | null;

    if (!title || !priceStr || !publishDate) {
      return NextResponse.json({ error: 'Title, price, and publish date are required' }, { status: 400 });
    }

    const price = Math.round(parseFloat(priceStr) * 100);
    if (isNaN(price) || price <= 0) {
      return NextResponse.json({ error: 'Invalid price' }, { status: 400 });
    }

    if (!image) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(image.type)) {
      return NextResponse.json({ error: 'Image must be JPG, PNG, or WEBP' }, { status: 400 });
    }

    if (image.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ error: 'Image must be under 5MB' }, { status: 400 });
    }

    const supabase = createServiceClient();

    // Upload image to private bucket.
    const ext = image.name.split('.').pop() || 'jpg';
    const fileName = `odds/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const arrayBuffer = await image.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from(PREMIUM_BUCKET)
      .upload(fileName, arrayBuffer, { contentType: image.type });

    if (uploadError) {
      return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('daily_odds')
      .insert({
        title,
        description,
        image_path: fileName,
        price,
        currency,
        publish_date: publishDate,
        is_active: isActive,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: 'Failed to create odds' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Create odds error:', err);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await request.formData();
    const id = formData.get('id') as string;
    const title = formData.get('title') as string;
    const description = (formData.get('description') as string) || null;
    const priceStr = formData.get('price') as string;
    const currency = (formData.get('currency') as string) || 'KES';
    const publishDate = formData.get('publish_date') as string;
    const isActive = formData.get('is_active') === 'true';
    const image = formData.get('image') as File | null;

    if (!id || !title || !priceStr || !publishDate) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const price = Math.round(parseFloat(priceStr) * 100);
    if (isNaN(price) || price <= 0) {
      return NextResponse.json({ error: 'Invalid price' }, { status: 400 });
    }

    const supabase = createServiceClient();
    const update: Record<string, unknown> = {
      title,
      description,
      price,
      currency,
      publish_date: publishDate,
      is_active: isActive,
    };

    if (image && image.size > 0) {
      if (!ALLOWED_TYPES.includes(image.type)) {
        return NextResponse.json({ error: 'Image must be JPG, PNG, or WEBP' }, { status: 400 });
      }
      if (image.size > MAX_IMAGE_SIZE) {
        return NextResponse.json({ error: 'Image must be under 5MB' }, { status: 400 });
      }

      // Get old image path and delete it.
      const { data: oldOdds } = await supabase
        .from('daily_odds')
        .select('image_path')
        .eq('id', id)
        .maybeSingle();

      const ext = image.name.split('.').pop() || 'jpg';
      const fileName = `odds/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const arrayBuffer = await image.arrayBuffer();
      const { error: uploadError } = await supabase.storage
        .from(PREMIUM_BUCKET)
        .upload(fileName, arrayBuffer, { contentType: image.type });

      if (uploadError) {
        return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
      }

      update.image_path = fileName;

      if (oldOdds?.image_path) {
        await supabase.storage.from(PREMIUM_BUCKET).remove([oldOdds.image_path]);
      }
    }

    const { error } = await supabase.from('daily_odds').update(update).eq('id', id);
    if (error) {
      return NextResponse.json({ error: 'Failed to update odds' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Update odds error:', err);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { id, is_active } = body as { id?: string; is_active?: boolean };

    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
    }

    const supabase = createServiceClient();
    const { error } = await supabase
      .from('daily_odds')
      .update({ is_active: !!is_active })
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
    }

    const supabase = createServiceClient();

    // Get the image path before deleting.
    const { data: odds } = await supabase
      .from('daily_odds')
      .select('image_path')
      .eq('id', id)
      .maybeSingle();

    if (odds?.image_path) {
      await supabase.storage.from(PREMIUM_BUCKET).remove([odds.image_path]);
    }

    const { error } = await supabase.from('daily_odds').delete().eq('id', id);

    if (error) {
      return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
