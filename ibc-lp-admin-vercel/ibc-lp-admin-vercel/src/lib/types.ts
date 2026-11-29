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

export interface PixelTriggerConfig {
  eventName?: 'PageView' | 'ViewContent' | 'Lead' | 'CompleteRegistration' | 'Contact' | 'CustomEvent';
  customEventName?: string;
  metaPixelId?: string;
  tiktokPixelId?: string;
  ga4EventName?: string;
  contentName?: string;
  value?: number;
  currency?: string;
}

export interface CustomFormField {
  id: string;
  label: string;
  name: string;
  type: 'text' | 'tel' | 'email' | 'select' | 'textarea';
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

export interface SliderImageItem {
  imageUrl: string;
  caption?: string;
  title?: string;
}

export type CustomBlockType =
  | 'text'
  | 'image'
  | 'image_slider'
  | 'video'
  | 'button_only'
  | 'custom_form'
  | 'pixel_trigger'
  | 'raw_html'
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

  // Button-only & CTA fields
  buttonText?: string;
  buttonHref?: string;
  buttonStyle?: 'gold' | 'wa_green' | 'outline';
  buttonFullWidth?: boolean;
  openNewTab?: boolean;
  buttonPixel?: PixelTriggerConfig;

  // Custom Form fields
  formBadge?: string;
  formTitle?: string;
  formFields?: CustomFormField[];
  submitButtonText?: string;
  afterSubmitAction?: 'thankyou_wa' | 'redirect_url' | 'show_message';
  afterSubmitUrl?: string;
  afterSubmitMessage?: string;
  waGroupUrlOverride?: string;
  riskReversalText?: string;
  formButtonPixel?: PixelTriggerConfig;

  // Image Slider fields
  sliderImages?: SliderImageItem[];
  sliderEffect?: 'slide' | 'fade' | 'kenburns';
  sliderAutoplay?: boolean;
  sliderIntervalSec?: number;
  sliderShowDots?: boolean;

  // Pixel Trigger block fields
  pixelConfig?: PixelTriggerConfig;
  pixelNote?: string;

  // Raw HTML block fields
  rawHtml?: string;

  // Testimonial / Checklist / Countdown / Spacer
  authorName?: string;
  authorRole?: string;
  items?: string[];
  countdownMinutes?: number;
  countdownLabel?: string;
  height?: number;
}

export interface LPContent {
  slug?: string;
  lpName?: string;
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

export interface LandingPageProfile {
  id: string; // 'default' or custom slug/id
  slug: string;
  name: string;
  description?: string;
  content: LPContent;
  tracking: TrackingConfig;
  updated_at?: string;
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
  lp_id?: string;
  lp_name?: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
}
