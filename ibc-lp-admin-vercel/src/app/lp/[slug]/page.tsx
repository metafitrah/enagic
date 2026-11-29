import { notFound } from 'next/navigation';
import LandingPageClient from '@/components/LandingPageClient';
import { DEFAULT_CONTENT, DEFAULT_TRACKING } from '@/lib/defaultConfig';
import { supabase } from '@/lib/supabase';
import { LPContent, TrackingConfig } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function CustomSlugLandingPage({
  params,
}: {
  params: { slug: string };
}) {
  const cleanSlug = decodeURIComponent(params.slug || '').trim().toLowerCase();
  if (!cleanSlug || cleanSlug === 'default') {
    notFound();
  }

  let content: LPContent | null = null;
  let tracking: TrackingConfig = DEFAULT_TRACKING;

  if (supabase) {
    try {
      const { data } = await supabase
        .from('site_settings')
        .select('id, content, tracking')
        .eq('id', `lp:${cleanSlug}`)
        .maybeSingle();

      if (data?.content) {
        content = { ...DEFAULT_CONTENT, ...data.content, slug: cleanSlug };
      }
      if (data?.tracking && Object.keys(data.tracking).length > 0) {
        tracking = { ...DEFAULT_TRACKING, ...data.tracking };
      }
    } catch {
      // ignore
    }
  }

  if (!content) {
    notFound();
  }

  return <LandingPageClient content={content} tracking={tracking} />;
}
