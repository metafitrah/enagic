import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabase } from '@/lib/supabase';

function sha256(value: string) {
  return crypto.createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || '').trim();
    const waNumber = String(body.waNumber || '').trim();
    const profession = String(body.profession || '').trim();
    const obstacle = String(body.obstacle || '').trim();
    const lpId = String(body.lpId || 'default').trim();
    const lpName = String(body.lpName || 'LP Utama').trim();
    const customAnswers = body.customAnswers && typeof body.customAnswers === 'object' ? body.customAnswers : null;
    const utm = body.utm || {};

    if (!fullName || !waNumber) {
      return NextResponse.json(
        { error: 'Nama lengkap dan Nomor WhatsApp wajib diisi.' },
        { status: 400 }
      );
    }

    const combinedObstacle = customAnswers
      ? [obstacle, ...Object.entries(customAnswers).map(([k, v]) => `${k}: ${String(v)}`)].filter(Boolean).join(' | ')
      : obstacle;

    let leadId: string | null = null;
    let metaPixelId = '';
    let metaCapiToken = '';

    if (supabase) {
      const { data: inserted, error: insertErr } = await supabase
        .from('leads')
        .insert({
          full_name: fullName,
          wa_number: waNumber,
          profession,
          obstacle: combinedObstacle,
          status: 'Baru',
          lp_id: lpId,
          lp_name: lpName,
          utm_source: String(utm.utm_source || ''),
          utm_medium: String(utm.utm_medium || ''),
          utm_campaign: String(utm.utm_campaign || ''),
          utm_content: String(utm.utm_content || ''),
          utm_term: String(utm.utm_term || ''),
        })
        .select('id')
        .single();

      if (insertErr) {
        console.error('Supabase insert lead error:', insertErr);
      } else if (inserted) {
        leadId = inserted.id;
      }

      await supabase.from('funnel_events').insert({
        event_type: 'form_submit',
        utm_source: String(utm.utm_source || ''),
        utm_campaign: String(utm.utm_campaign || ''),
      });

      const { data: settingsRow } = await supabase
        .from('site_settings')
        .select('tracking')
        .eq('id', lpId)
        .maybeSingle();

      if (settingsRow?.tracking) {
        metaPixelId = settingsRow.tracking.metaPixelId || '';
        metaCapiToken = settingsRow.tracking.metaCapiToken || '';
      }
    }

    if (metaPixelId && metaCapiToken) {
      const cleanPhone = waNumber.replace(/\D/g, '').replace(/^0/, '62');
      const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
      const userAgent = req.headers.get('user-agent') || '';
      const eventSourceUrl = req.headers.get('referer') || '';

      try {
        await fetch(
          `https://graph.facebook.com/v19.0/${encodeURIComponent(metaPixelId)}/events?access_token=${encodeURIComponent(metaCapiToken)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              data: [
                {
                  event_name: 'Lead',
                  event_time: Math.floor(Date.now() / 1000),
                  action_source: 'website',
                  event_source_url: eventSourceUrl,
                  user_data: {
                    ph: [sha256(cleanPhone)],
                    fn: [sha256(fullName.split(' ')[0] || fullName)],
                    client_ip_address: clientIp || undefined,
                    client_user_agent: userAgent || undefined,
                  },
                  custom_data: {
                    content_name: `IBC Funnel (${lpName})`,
                    profession,
                  },
                },
              ],
            }),
          }
        );
      } catch (capiErr) {
        console.error('Meta CAPI error:', capiErr);
      }
    }

    return NextResponse.json({ ok: true, id: leadId });
  } catch (err) {
    console.error('API /api/leads error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server.' }, { status: 500 });
  }
}
