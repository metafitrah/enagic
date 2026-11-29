import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventType = String(body.eventType || '');
    const utmSource = String(body.utm_source || '');
    const utmCampaign = String(body.utm_campaign || '');

    if (!['page_view', 'wa_join_click'].includes(eventType)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    if (supabase) {
      await supabase.from('funnel_events').insert({
        event_type: eventType,
        utm_source: utmSource,
        utm_campaign: utmCampaign,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
