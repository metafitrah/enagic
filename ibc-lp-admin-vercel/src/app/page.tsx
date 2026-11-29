import LandingPageClient from '@/components/LandingPageClient';
import { DEFAULT_CONTENT, DEFAULT_TRACKING } from '@/lib/defaultConfig';
import { supabase } from '@/lib/supabase';
import { LPContent, TrackingConfig } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let content: LPContent = DEFAULT_CONTENT;
  let tracking: TrackingConfig = DEFAULT_TRACKING;

  if (supabase) {
    try {
      const { data } = await supabase
        .from('site_settings')
        .select('content, tracking')
        .eq('id', 'default')
        .maybeSingle();

      if (data?.content && Object.keys(data.content).length > 0) {
        content = { ...DEFAULT_CONTENT, ...data.content };
      }
      if (data?.tracking && Object.keys(data.tracking).length > 0) {
        tracking = { ...DEFAULT_TRACKING, ...data.tracking };
      }
    } catch {
      // Fall back to default content if table isn't initialized yet
    }
  }

  return <LandingPageClient content={content} tracking={tracking} />;
}
