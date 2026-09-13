import { NextResponse } from 'next/server';
import { createServiceClient, PREMIUM_BUCKET } from '@/lib/supabase';
import { verifyAccess } from '@/lib/access';

// Secure image proxy. Verifies the user has a valid access token (cookie) for the
// requested odds, then fetches the premium image from the private storage bucket
// using the service role key and streams the bytes to the client.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const oddsId = searchParams.get('oddsId');

  if (!oddsId) {
    return new NextResponse('Missing odds ID', { status: 400 });
  }

  try {
    // Verify access server-side.
    const hasAccess = await verifyAccess(oddsId);
    if (!hasAccess) {
      return new NextResponse('Unauthorized', { status: 403 });
    }

    const supabase = createServiceClient();

    // Fetch the odds to get the image path.
    const { data: odds, error: oddsError } = await supabase
      .from('daily_odds')
      .select('image_path')
      .eq('id', oddsId)
      .maybeSingle();

    if (oddsError || !odds || !odds.image_path) {
      return new NextResponse('Image not found', { status: 404 });
    }

    // Download the image bytes from the private bucket using the service role key.
    const { data: fileData, error: fileError } = await supabase.storage
      .from(PREMIUM_BUCKET)
      .download(odds.image_path);

    if (fileError || !fileData) {
      return new NextResponse('Image could not be loaded', { status: 500 });
    }

    const contentType = fileData.type || 'image/jpeg';
    const arrayBuffer = await fileData.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=60',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('Image proxy error:', err);
    return new NextResponse('Something went wrong', { status: 500 });
  }
}
