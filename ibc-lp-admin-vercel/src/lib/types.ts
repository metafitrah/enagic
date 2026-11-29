export interface PainCard {
  num: string;
  title: string;
  desc: string;
}

export interface BenefitCard {
  tag: string;
  title: string;
  desc: string;
}

export interface MetricItem {
  target: string;
  suffix: string;
  label: string;
}

export interface ProofCard {
  imageUrl: string;
  bigNumber: string;
  name: string;
  role: string;
  source: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ValueItem {
  title: string;
  desc: string;
}

export type CustomBlockType =
  | 'text'
  | 'image'
  | 'video'
  | 'cta_banner'
  | 'testimonial'
  | 'checklist'
  | 'countdown'
  | 'spacer';

export interface CustomBlock {
  id: string;
  type: CustomBlockType;
  theme?: 'dark' | 'light';
  align?: 'left' | 'center';
  eyebrow?: string;
  title?: string;
  body?: string;
  imageUrl?: string;
  caption?: string;
  videoUrl?: string;
  buttonText?: string;
  buttonHref?: string;
  authorName?: string;
  authorRole?: string;
  items?: string[];
  countdownMinutes?: number;
  countdownLabel?: string;
  height?: number;
}

export interface LPContent {
  sectionOrder?: string[];
  hiddenSections?: string[];
  customBlocks?: CustomBlock[];

  marqueeText: string;
  brandTitle: string;
  brandSubtitle: string;
  ctaButtonText: string;

  heroEyebrow: string;
  heroTitle: string;
  heroSubhook: string;
  heroLead: string;
  heroTrustItems: string[];
  heroBadgeTopTitle: string;
  heroBadgeTopValue: string;
  heroBadgeBottomTitle: string;
  heroBadgeBottomValue: string;

  painEyebrow: string;
  painTitle: string;
  painTitleHighlight: string;
  painCards: PainCard[];

  solutionEyebrow: string;
  solutionTitle: string;
  solutionTitleHighlight: string;
  solutionSubhead: string;
  benefits: BenefitCard[];
  metrics: MetricItem[];

  proofEyebrow: string;
  proofTitle: string;
  proofTitleHighlight: string;
  proofSubhead: string;
  proofCards: ProofCard[];
  proofDisclaimer: string;

  faqEyebrow: string;
  faqTitle: string;
  faqTitleHighlight: string;
  faqs: FaqItem[];

  closingEyebrow: string;
  closingTitle: string;
  closingTitleHighlight: string;
  closingSubhead: string;
  valueStack: ValueItem[];
  priceBadgeText: string;
  priceBadgeSub: string;

  formBadge: string;
  formTitle: string;
  riskReversalText: string;
  psText: string;
  footerCopyright: string;
  footerDisclaimer: string;
  mobileStickyTitle: string;
  mobileStickySub: string;
}

export interface FollowUpTemplate {
  label: string;
  message: string;
}

export interface TrackingConfig {
  waGroupUrl: string;
  adminWhatsapp: string;
  autoRedirectGroup: boolean;
  metaPixelId: string;
  metaCapiToken: string;
  tiktokPixelId: string;
  ga4Id: string;
  followUpTemplates: FollowUpTemplate[];
}

export interface LeadRecord {
  id: string;
  created_at: string;
  full_name: string;
  wa_number: string;
  profession: string;
  obstacle: string;
  status: string;
  notes: string;
  wa_clicked: boolean;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
}
