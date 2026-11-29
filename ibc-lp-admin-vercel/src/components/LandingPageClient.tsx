'use client';

import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import {
  CustomBlock,
  CustomFormField,
  LPContent,
  PixelTriggerConfig,
  SliderImageItem,
  TrackingConfig,
} from '@/lib/types';
import { DEFAULT_SECTION_ORDER } from '@/lib/defaultConfig';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: { track: (event: string, data?: Record<string, unknown>) => void };
    gtag?: (...args: unknown[]) => void;
  }
}

interface Props {
  content: LPContent;
  tracking: TrackingConfig;
  previewMode?: boolean;
  activeSectionId?: string | null;
  onSelectSection?: (sectionId: string) => void;
}

function getYoutubeEmbedUrl(url: string): string {
  if (!url) return '';
  try {
    const u = url.trim();
    if (u.includes('/embed/')) return u;
    const shortMatch = u.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
    if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
    const watchMatch = u.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
    if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
    const shortsMatch = u.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
    if (shortsMatch) return `https://www.youtube.com/embed/${shortsMatch[1]}`;
    return u;
  } catch {
    return url;
  }
}

function firePixelTrigger(
  px: PixelTriggerConfig | undefined,
  defaultMetaEvent: string = 'Lead',
  defaultContentName: string = 'IBC Funnel'
) {
  if (!px) return;
  const resolvedEvent =
    px.eventName === 'CustomEvent' && px.customEventName
      ? px.customEventName
      : px.eventName || defaultMetaEvent;
  const contentName = px.contentName || defaultContentName;
  const payload: Record<string, unknown> = { content_name: contentName };
  if (typeof px.value === 'number' && !Number.isNaN(px.value) && px.value > 0) {
    payload.value = px.value;
    payload.currency = px.currency || 'IDR';
  }

  if (typeof window.fbq === 'function') {
    const isStandard = [
      'PageView',
      'ViewContent',
      'Lead',
      'CompleteRegistration',
      'Contact',
    ].includes(resolvedEvent);
    if (px.metaPixelId) {
      window.fbq(isStandard ? 'track' : 'trackCustom', resolvedEvent, {
        ...payload,
        _targetPixelId: px.metaPixelId,
      });
    } else {
      window.fbq(isStandard ? 'track' : 'trackCustom', resolvedEvent, payload);
    }
  }

  if (window.ttq && typeof window.ttq.track === 'function') {
    const ttEvent =
      resolvedEvent === 'PageView'
        ? 'Pageview'
        : resolvedEvent === 'ViewContent'
        ? 'ViewContent'
        : resolvedEvent === 'Lead'
        ? 'SubmitForm'
        : resolvedEvent;
    window.ttq.track(ttEvent, payload);
  }

  if (typeof window.gtag === 'function') {
    const gaName =
      px.ga4EventName ||
      (resolvedEvent === 'Lead' ? 'generate_lead' : resolvedEvent.toLowerCase());
    window.gtag('event', gaName, payload);
  }
}

function ImageSliderBlockView({
  images,
  effect = 'slide',
  autoplay = true,
  intervalSec = 3.5,
  showDots = true,
}: {
  images: SliderImageItem[];
  effect?: 'slide' | 'fade' | 'kenburns';
  autoplay?: boolean;
  intervalSec?: number;
  showDots?: boolean;
}) {
  const safeImages =
    images && images.length > 0
      ? images
      : [{ imageUrl: '/images/proof-1.jpg', caption: 'Geser / tambahkan gambar di panel kiri' }];
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [safeImages.length]);

  useEffect(() => {
    if (!autoplay || safeImages.length <= 1) return;
    const ms = Math.max(1200, (intervalSec || 3.5) * 1000);
    const t = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % safeImages.length);
    }, ms);
    return () => clearInterval(t);
  }, [autoplay, intervalSec, safeImages.length]);

  const current = safeImages[activeIdx % safeImages.length];

  return (
    <div className="cb-slider-wrap">
      <div className={`cb-slider-stage effect-${effect}`}>
        {safeImages.map((img, i) => {
          const isCurrent = i === activeIdx % safeImages.length;
          return (
            <div
              key={i}
              className={`cb-slider-slide ${isCurrent ? 'is-active' : ''}`}
              style={
                effect === 'slide'
                  ? { transform: `translateX(${(i - (activeIdx % safeImages.length)) * 100}%)` }
                  : undefined
              }
            >
              <img src={img.imageUrl || '/images/proof-1.jpg'} alt={img.caption || `Slide ${i + 1}`} />
            </div>
          );
        })}

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              className="cb-slider-nav prev"
              aria-label="Gambar Sebelumnya"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx((prev) => (prev - 1 + safeImages.length) % safeImages.length);
              }}
            >
              ‹
            </button>
            <button
              type="button"
              className="cb-slider-nav next"
              aria-label="Gambar Berikutnya"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx((prev) => (prev + 1) % safeImages.length);
              }}
            >
              ›
            </button>
          </>
        )}
      </div>

      {(current?.caption || (showDots && safeImages.length > 1)) && (
        <div className="cb-slider-footer">
          {current?.caption && <div className="cb-caption" style={{ padding: 0 }}>{current.caption}</div>}
          {showDots && safeImages.length > 1 && (
            <div className="cb-slider-dots">
              {safeImages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Slide ${i + 1}`}
                  className={`cb-slider-dot ${i === activeIdx % safeImages.length ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIdx(i);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CustomFormBlockView({
  block,
  defaultCtaText,
  defaultWaGroupUrl,
  utm,
  previewMode,
  onWaJoinClick,
}: {
  block: CustomBlock;
  defaultCtaText: string;
  defaultWaGroupUrl: string;
  utm: Record<string, string>;
  previewMode?: boolean;
  onWaJoinClick: () => void;
}) {
  const fields: CustomFormField[] =
    block.formFields && block.formFields.length > 0
      ? block.formFields
      : [
          { id: 'f-name', label: 'Nama Lengkap *', name: 'full_name', type: 'text', placeholder: 'Contoh: Budi Santoso', required: true },
          { id: 'f-wa', label: 'Nomor WhatsApp Aktif *', name: 'wa_number', type: 'tel', placeholder: 'Contoh: 08123456789', required: true },
          { id: 'f-prof', label: 'Profesi Saat Ini', name: 'profession', type: 'select', options: ['Karyawan', 'PNS / Guru / Nakes', 'Wiraswasta', 'Ibu Rumah Tangga'] },
        ];

  const [values, setValues] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const groupLink = block.waGroupUrlOverride || defaultWaGroupUrl;

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (previewMode) return;
    setSubmitting(true);

    const nameVal = (values.full_name || values.nama || '').trim() || 'Prospek';
    const waVal = (values.wa_number || values.whatsapp || values.wa || '').trim() || '-';
    const profVal = (values.profession || values.profesi || '').trim();
    const extraObj: Record<string, string> = {};
    fields.forEach((f) => {
      if (!['full_name', 'wa_number', 'profession'].includes(f.name) && values[f.name]) {
        extraObj[f.label.replace(/\*/g, '').trim()] = values[f.name];
      }
    });

    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: nameVal,
          waNumber: waVal,
          profession: profVal,
          obstacle: block.formTitle || 'Custom Form LP',
          lpId: block.id ? `block:${block.id}` : 'default',
          lpName: block.formTitle || 'Custom Form',
          customAnswers: Object.keys(extraObj).length > 0 ? extraObj : null,
          utm,
        }),
      });
    } catch {
      // ignore
    }

    firePixelTrigger(block.formButtonPixel, 'Lead', block.formTitle || 'Custom Form LP');

    setSubmitting(false);
    setSubmitted(true);

    if (block.afterSubmitAction === 'redirect_url' && block.afterSubmitUrl) {
      window.location.href = block.afterSubmitUrl;
    } else if (
      (block.afterSubmitAction === 'thankyou_wa' || !block.afterSubmitAction) &&
      groupLink &&
      !groupLink.includes('GANTI_DENGAN_LINK')
    ) {
      setTimeout(() => {
        window.open(groupLink, '_blank');
      }, 900);
    }
  };

  const btnCls =
    block.buttonStyle === 'wa_green'
      ? 'btn-wa-direct form-submit-btn'
      : block.buttonStyle === 'outline'
      ? 'btn-secondary-outline form-submit-btn'
      : 'btn-gold form-submit-btn';

  return (
    <div className="form-card" style={{ maxWidth: 620, margin: '0 auto' }}>
      {!submitted ? (
        <div>
          <span className="form-header-badge">{block.formBadge || 'FORM PENDAFTARAN'}</span>
          <h3 className="form-title">{block.formTitle || 'Isi Data Anda'}</h3>
          <form onSubmit={handleCustomSubmit}>
            {fields.map((f) => (
              <div key={f.id} className="form-group">
                <label className="form-label">{f.label}</label>
                {f.type === 'select' ? (
                  <select
                    className="form-select"
                    required={f.required}
                    value={values[f.name] || ''}
                    onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                  >
                    <option value="">-- Pilih --</option>
                    {(f.options || []).map((opt, idx) => (
                      <option key={idx} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea
                    className="form-input"
                    rows={3}
                    required={f.required}
                    placeholder={f.placeholder || ''}
                    value={values[f.name] || ''}
                    onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                  />
                ) : (
                  <input
                    type={f.type || 'text'}
                    className="form-input"
                    required={f.required}
                    placeholder={f.placeholder || ''}
                    value={values[f.name] || ''}
                    onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                  />
                )}
              </div>
            ))}

            <button type="submit" className={btnCls} disabled={submitting}>
              <span>{submitting ? 'Mengirim...' : `${block.submitButtonText || defaultCtaText} ↗`}</span>
            </button>

            {block.riskReversalText && (
              <div className="risk-reversal">
                <span>{block.riskReversalText}</span>
              </div>
            )}
          </form>
        </div>
      ) : (
        <div className="thankyou-box" style={{ display: 'block' }} role="status">
          <div className="ty-icon">✓</div>
          <h3 className="ty-heading">Data Berhasil Dikirim!</h3>
          <p className="ty-sub">
            {block.afterSubmitMessage ||
              'Terima kasih sudah mendaftar. Silakan klik tombol di bawah untuk melanjutkan.'}
          </p>
          {groupLink && (
            <a
              href={groupLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa-direct"
              onClick={onWaJoinClick}
            >
              <span>Lanjutkan ke Grup WA Sekarang ↗</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function CountdownBlockView({
  minutes,
  label,
  buttonText,
  buttonHref,
  buttonPixel,
  previewMode,
}: {
  minutes: number;
  label: string;
  buttonText: string;
  buttonHref: string;
  buttonPixel?: PixelTriggerConfig;
  previewMode?: boolean;
}) {
  const [secondsLeft, setSecondsLeft] = useState(Math.max(1, minutes) * 60);

  useEffect(() => {
    setSecondsLeft(Math.max(1, minutes) * 60);
  }, [minutes]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="cb-countdown-box">
      <div className="section-eyebrow" style={{ marginBottom: 6 }}>
        ⏳ {label || 'PENAWARAN KLOTER TERBATAS'}
      </div>
      <div className="cb-timer-digits">
        <div className="cb-digit">
          <strong>{pad(hrs)}</strong>
          <span>Jam</span>
        </div>
        <div className="cb-digit">
          <strong>{pad(mins)}</strong>
          <span>Menit</span>
        </div>
        <div className="cb-digit">
          <strong>{pad(secs)}</strong>
          <span>Detik</span>
        </div>
      </div>
      {buttonText && (
        <a
          href={previewMode ? undefined : buttonHref || '#register'}
          onClick={(e) => {
            if (previewMode) {
              e.preventDefault();
              return;
            }
            firePixelTrigger(buttonPixel, 'Lead', buttonText);
          }}
          className="btn-gold"
        >
          <span>{buttonText} ↗</span>
        </a>
      )}
    </div>
  );
}

export default function LandingPageClient({
  content,
  tracking,
  previewMode = false,
  activeSectionId = null,
  onSelectSection,
}: Props) {
  const [scrollPct, setScrollPct] = useState(0);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [hideSticky, setHideSticky] = useState(false);

  // Main form state
  const [fullName, setFullName] = useState('');
  const [waNumber, setWaNumber] = useState('');
  const [profession, setProfession] = useState('Karyawan Swasta / BUMN');
  const [obstacle, setObstacle] = useState('Ingin punya bisnis yang terarah & tersistem');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [utm, setUtm] = useState<Record<string, string>>({});

  const registerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (previewMode) return;

    const params = new URLSearchParams(window.location.search);
    const captured = {
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      utm_content: params.get('utm_content') || '',
      utm_term: params.get('utm_term') || '',
    };
    setUtm(captured);

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'page_view',
        utm_source: captured.utm_source,
        utm_campaign: captured.utm_campaign,
      }),
    }).catch(() => {});

    // Fire any Pixel Trigger blocks placed on the LP
    (content.customBlocks || []).forEach((blk) => {
      if (blk.type === 'pixel_trigger' && blk.pixelConfig) {
        firePixelTrigger(blk.pixelConfig, 'ViewContent', blk.title || content.lpName || 'LP');
      }
    });

    const onScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollPct(height > 0 ? (top / height) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const reveals = document.querySelectorAll('.reveal');
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('active');
            revObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => revObs.observe(el));

    let regObs: IntersectionObserver | null = null;
    if (registerRef.current) {
      regObs = new IntersectionObserver(
        (entries) => {
          setHideSticky(entries[0].isIntersecting);
        },
        { threshold: 0.1 }
      );
      regObs.observe(registerRef.current);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      revObs.disconnect();
      if (regObs) regObs.disconnect();
    };
  }, [previewMode, content.customBlocks, content.lpName]);

  const summaryText = `Halo Admin IBC, saya sudah daftar di web untuk masuk Grup WA Eksklusif & klaim Free Sesi Mentoring.\n\nNama: ${fullName}\nWA: ${waNumber}\nProfesi: ${profession}\nAlasan: ${obstacle}`;
  const cleanAdmin = (tracking.adminWhatsapp || '').replace(/\D/g, '');
  const adminWaUrl = `https://wa.me/${cleanAdmin}?text=${encodeURIComponent(summaryText)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (previewMode) return;
    if (!fullName.trim() || !waNumber.trim()) return;
    setSubmitting(true);

    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          waNumber: waNumber.trim(),
          profession,
          obstacle,
          lpId: content.slug ? `lp:${content.slug}` : 'default',
          lpName: content.lpName || 'LP Utama',
          utm,
        }),
      });
    } catch {
      // ignore
    }

    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: content.lpName || 'IBC Free Mentoring & Grup WA' });
    }
    if (window.ttq && typeof window.ttq.track === 'function') {
      window.ttq.track('SubmitForm', { content_name: content.lpName || 'IBC Free Mentoring & Grup WA' });
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', { event_category: content.lpName || 'LP IBC' });
    }

    setSubmitting(false);
    setSubmitted(true);

    if (
      tracking.autoRedirectGroup &&
      tracking.waGroupUrl &&
      !tracking.waGroupUrl.includes('GANTI_DENGAN_LINK')
    ) {
      setTimeout(() => {
        window.open(tracking.waGroupUrl, '_blank');
      }, 900);
    }
  };

  const handleWaJoinClick = () => {
    if (previewMode) return;
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'wa_join_click',
        utm_source: utm.utm_source || '',
        utm_campaign: utm.utm_campaign || '',
      }),
    }).catch(() => {});
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(summaryText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const wrapSection = (id: string, label: string, node: React.ReactNode) => {
    if (!previewMode) return <React.Fragment key={id}>{node}</React.Fragment>;
    const isSelected = activeSectionId === id;
    return (
      <div
        key={id}
        id={`preview-sec-${id}`}
        className={`vb-selectable ${isSelected ? 'vb-selected' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSection?.(id);
        }}
      >
        {isSelected && <span className="vb-sec-pill">✏️ Sedang Diedit: {label}</span>}
        {node}
      </div>
    );
  };

  const renderCustomBlock = (block: CustomBlock) => {
    const themeClass = block.theme === 'light' ? 'cb-light' : 'cb-dark';
    const alignClass = block.align === 'center' ? 'cb-align-center' : '';

    if (block.type === 'pixel_trigger') {
      if (!previewMode) return null;
      const px = block.pixelConfig || {};
      const evLabel =
        px.eventName === 'CustomEvent' ? px.customEventName || 'CustomEvent' : px.eventName || 'ViewContent';
      return (
        <div className="cb-pixel-badge-preview">
          <span>🎯 Pixel Trigger Aktif: <strong>{evLabel}</strong></span>
          <small>
            {px.metaPixelId ? `Meta ID: ${px.metaPixelId}` : 'Semua Pixel Terpasang'}
            {px.contentName ? ` • ${px.contentName}` : ''}
          </small>
        </div>
      );
    }

    if (block.type === 'raw_html') {
      return (
        <section className={`cb-section ${themeClass}`}>
          <div className="container">
            {block.title && <h2 className="section-title" style={{ marginBottom: 18 }}>{block.title}</h2>}
            <div dangerouslySetInnerHTML={{ __html: block.rawHtml || '' }} />
          </div>
        </section>
      );
    }

    if (block.type === 'button_only') {
      const cls =
        block.buttonStyle === 'wa_green'
          ? 'btn-wa-direct'
          : block.buttonStyle === 'outline'
          ? 'btn-secondary-outline'
          : 'btn-gold';
      return (
        <section className={`cb-section ${themeClass} cb-align-center`} style={{ padding: '28px 0' }}>
          <div className="container">
            <a
              href={previewMode ? undefined : block.buttonHref || '#register'}
              target={!previewMode && block.openNewTab ? '_blank' : undefined}
              rel={!previewMode && block.openNewTab ? 'noopener noreferrer' : undefined}
              onClick={(e) => {
                if (previewMode) {
                  e.preventDefault();
                  return;
                }
                firePixelTrigger(block.buttonPixel, 'Lead', block.buttonText || 'Tombol LP');
              }}
              className={cls}
              style={{
                width: block.buttonFullWidth ? '100%' : 'auto',
                maxWidth: block.buttonFullWidth ? 520 : undefined,
              }}
            >
              <span>{block.buttonText || content.ctaButtonText} ↗</span>
            </a>
          </div>
        </section>
      );
    }

    if (block.type === 'custom_form') {
      return (
        <section className={`cb-section ${themeClass}`}>
          <div className="container">
            <CustomFormBlockView
              block={block}
              defaultCtaText={content.ctaButtonText}
              defaultWaGroupUrl={tracking.waGroupUrl}
              utm={utm}
              previewMode={previewMode}
              onWaJoinClick={handleWaJoinClick}
            />
          </div>
        </section>
      );
    }

    if (block.type === 'image_slider') {
      return (
        <section className={`cb-section ${themeClass} cb-align-center`}>
          <div className="container">
            {block.eyebrow && <div className="section-eyebrow">{block.eyebrow}</div>}
            {block.title && (
              <h2 className="section-title" style={{ margin: '0 auto 22px' }}>
                {block.title}
              </h2>
            )}
            <ImageSliderBlockView
              images={block.sliderImages || []}
              effect={block.sliderEffect || 'slide'}
              autoplay={block.sliderAutoplay !== false}
              intervalSec={block.sliderIntervalSec || 3.5}
              showDots={block.sliderShowDots !== false}
            />
          </div>
        </section>
      );
    }

    if (block.type === 'spacer') {
      return (
        <div
          className={`cb-section ${themeClass}`}
          style={{ padding: `${block.height || 24}px 0` }}
        >
          <div className="container">
            <div style={{ height: 1, background: 'rgba(201, 158, 83, 0.28)' }} />
          </div>
        </div>
      );
    }

    return (
      <section className={`cb-section ${themeClass} ${alignClass}`}>
        <div className="container">
          {block.type === 'text' && (
            <div className="reveal">
              {block.eyebrow && <div className="section-eyebrow">{block.eyebrow}</div>}
              {block.title && <h2 className="section-title">{block.title}</h2>}
              {block.body && <p className="cb-body">{block.body}</p>}
            </div>
          )}

          {block.type === 'image' && (
            <div className="reveal">
              {block.title && (
                <h2 className="section-title" style={{ margin: '0 auto 20px', textAlign: 'center' }}>
                  {block.title}
                </h2>
              )}
              <div className="cb-image-box">
                <img src={block.imageUrl || '/images/proof-1.jpg'} alt={block.title || 'Gambar LP'} />
                {block.caption && <div className="cb-caption">{block.caption}</div>}
              </div>
            </div>
          )}

          {block.type === 'video' && (
            <div className="reveal">
              {block.eyebrow && (
                <div className="section-eyebrow" style={{ justifyContent: 'center', width: '100%' }}>
                  {block.eyebrow}
                </div>
              )}
              {block.title && (
                <h2 className="section-title" style={{ margin: '0 auto 20px', textAlign: 'center' }}>
                  {block.title}
                </h2>
              )}
              <div className="cb-video-wrap">
                {block.videoUrl ? (
                  <iframe
                    src={getYoutubeEmbedUrl(block.videoUrl)}
                    title={block.title || 'Video Preview'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#8fa1a8',
                      fontSize: '0.9rem',
                    }}
                  >
                    Tempel link YouTube di panel kiri untuk menampilkan video
                  </div>
                )}
              </div>
            </div>
          )}

          {block.type === 'cta_banner' && (
            <div className="cb-cta-card reveal">
              {block.eyebrow && <div className="section-eyebrow">{block.eyebrow}</div>}
              {block.title && (
                <h2 className="section-title" style={{ margin: '0 auto 12px', color: '#fff' }}>
                  {block.title}
                </h2>
              )}
              {block.body && (
                <p className="cb-body" style={{ margin: '0 auto 24px', color: '#b7c8d1' }}>
                  {block.body}
                </p>
              )}
              <a
                href={previewMode ? undefined : block.buttonHref || '#register'}
                onClick={(e) => {
                  if (previewMode) {
                    e.preventDefault();
                    return;
                  }
                  firePixelTrigger(block.buttonPixel, 'Lead', block.buttonText || content.ctaButtonText);
                }}
                className="btn-gold"
              >
                <span>{block.buttonText || content.ctaButtonText} ↗</span>
              </a>
            </div>
          )}

          {block.type === 'testimonial' && (
            <div className="cb-quote-card reveal">
              <p className="cb-quote-text">“{block.body}”</p>
              <div className="cb-quote-author">
                {block.imageUrl && (
                  <img src={block.imageUrl} alt={block.authorName || 'Mitra'} className="cb-quote-avatar" />
                )}
                <div>
                  <strong style={{ display: 'block', fontSize: '0.96rem' }}>
                    {block.authorName || 'Nama Mitra'}
                  </strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted-light)' }}>
                    {block.authorRole || 'Mitra IBC'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {block.type === 'checklist' && (
            <div className="reveal">
              {block.eyebrow && <div className="section-eyebrow">{block.eyebrow}</div>}
              {block.title && <h2 className="section-title">{block.title}</h2>}
              <div className="cb-checklist-list">
                {(block.items || []).map((item, idx) => (
                  <div key={idx} className="cb-checklist-item">
                    <span style={{ color: 'var(--gold-light)', fontWeight: 800 }}>✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {block.type === 'countdown' && (
            <CountdownBlockView
              minutes={block.countdownMinutes || 30}
              label={block.countdownLabel || 'SLOT KLOTER HARI INI SEGERA DITUTUP'}
              buttonText={block.buttonText || content.ctaButtonText}
              buttonHref={block.buttonHref || '#register'}
              buttonPixel={block.buttonPixel}
              previewMode={previewMode}
            />
          )}
        </div>
      </section>
    );
  };

  const order =
    content.sectionOrder && content.sectionOrder.length > 0
      ? content.sectionOrder
      : DEFAULT_SECTION_ORDER;
  const hiddenSet = new Set(content.hiddenSections || []);
  const customMap = new Map((content.customBlocks || []).map((b) => [b.id, b]));

  const renderSectionById = (secId: string) => {
    if (hiddenSet.has(secId)) return null;

    if (secId === 'hero') {
      return wrapSection(
        'hero',
        'Hero',
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-content">
              <div className="section-eyebrow">{content.heroEyebrow}</div>
              <h1 className="hero-title">
                {content.heroTitle}
                <span className="hero-subhook">{content.heroSubhook}</span>
              </h1>
              <p className="hero-lead">{content.heroLead}</p>
              <div className="hero-cta-group">
                <a
                  href={previewMode ? undefined : '#register'}
                  onClick={previewMode ? (e) => e.preventDefault() : undefined}
                  className="btn-gold"
                >
                  <span>{content.ctaButtonText} ↗</span>
                </a>
                <div className="micro-trust">
                  {content.heroTrustItems.map((item, i) => (
                    <span key={i}>✓ {item}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-glass-badge badge-top">
                <div className="badge-icon">⛩</div>
                <div>
                  <div className="badge-title">{content.heroBadgeTopTitle}</div>
                  <div className="badge-value">{content.heroBadgeTopValue}</div>
                </div>
              </div>

              <div className="orb-wrapper">
                <svg className="orb-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <radialGradient id="orbGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#c99e53" stopOpacity="0.32" />
                      <stop offset="60%" stopColor="#c99e53" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#081923" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="goldStrokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f3dbab" />
                      <stop offset="50%" stopColor="#c99e53" />
                      <stop offset="100%" stopColor="#7e5c20" />
                    </linearGradient>
                  </defs>
                  <circle cx="200" cy="200" r="160" fill="url(#orbGlow)" />
                  <circle cx="200" cy="200" r="145" stroke="url(#goldStrokeGrad)" strokeWidth="1.2" strokeDasharray="4 8" opacity="0.45" />
                  <g className="orb-ring-spin">
                    <circle cx="200" cy="200" r="120" stroke="url(#goldStrokeGrad)" strokeWidth="1.5" strokeDasharray="8 14" opacity="0.75" />
                    <circle cx="200" cy="80" r="4" fill="#f3dbab" />
                    <circle cx="200" cy="320" r="4" fill="#f3dbab" />
                  </g>
                  <g className="orb-ring-reverse">
                    <ellipse cx="200" cy="200" rx="140" ry="65" stroke="url(#goldStrokeGrad)" strokeWidth="1.2" strokeOpacity="0.6" transform="rotate(-30 200 200)" />
                    <ellipse cx="200" cy="200" rx="140" ry="65" stroke="url(#goldStrokeGrad)" strokeWidth="1.2" strokeOpacity="0.6" transform="rotate(30 200 200)" />
                  </g>
                  <circle cx="200" cy="200" r="75" fill="#0d2430" stroke="url(#goldStrokeGrad)" strokeWidth="2" />
                  <path d="M175 200 L200 175 L225 200 L200 225 Z" stroke="url(#goldStrokeGrad)" strokeWidth="2" fill="none" />
                  <circle cx="200" cy="200" r="12" fill="#c99e53" />
                </svg>
              </div>

              <div className="hero-glass-badge badge-bottom">
                <div className="badge-icon">🔥</div>
                <div>
                  <div className="badge-title">{content.heroBadgeBottomTitle}</div>
                  <div className="badge-value">{content.heroBadgeBottomValue}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (secId === 'pain') {
      return wrapSection(
        'pain',
        'Masalah (Pain)',
        <section className="pain-section">
          <div className="container">
            <div className="reveal">
              <div className="section-eyebrow">{content.painEyebrow}</div>
              <h2 className="section-title">
                {content.painTitle} <span className="serif">{content.painTitleHighlight}</span>
              </h2>
            </div>

            <div className="bento-grid">
              {content.painCards.map((card, i) => (
                <article key={i} className="bento-card reveal">
                  <div>
                    <div className="bento-num">{card.num}</div>
                    <h3 className="bento-title">{card.title}</h3>
                    <p className="bento-desc">{card.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (secId === 'solution') {
      return wrapSection(
        'solution',
        'Solusi & Metrik',
        <section className="solution-section">
          <div className="container">
            <div className="reveal">
              <div className="section-eyebrow">{content.solutionEyebrow}</div>
              <h2 className="section-title">
                {content.solutionTitle} <span className="serif">{content.solutionTitleHighlight}</span>
              </h2>
              <p className="section-subhead">{content.solutionSubhead}</p>
            </div>

            <div className="benefits-grid">
              {content.benefits.map((b, i) => (
                <article key={i} className="benefit-box reveal">
                  <span className="benefit-tag">{b.tag}</span>
                  <h3 className="benefit-title">{b.title}</h3>
                  <p className="benefit-desc">{b.desc}</p>
                </article>
              ))}
            </div>

            <div className="metrics-bar reveal">
              {content.metrics.map((m, i) => (
                <div key={i} className="metric-item">
                  <div className="metric-number">
                    {m.target}
                    {m.suffix}
                  </div>
                  <div className="metric-label">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (secId === 'proof') {
      return wrapSection(
        'proof',
        'Bukti Sosial',
        <section className="proof-section">
          <div className="container">
            <div className="reveal">
              <div className="section-eyebrow">{content.proofEyebrow}</div>
              <h2 className="section-title">
                {content.proofTitle} <span className="serif">{content.proofTitleHighlight}</span>
              </h2>
              <p className="section-subhead">{content.proofSubhead}</p>
            </div>

            <div className="proof-cards-grid">
              {content.proofCards.map((card, i) => (
                <article key={i} className="proof-card reveal">
                  <div className="proof-image-stage">
                    <img src={card.imageUrl} alt={card.name} />
                  </div>
                  <div className="proof-content">
                    <div className="proof-bignumber">{card.bigNumber}</div>
                    <div className="proof-name">{card.name}</div>
                    <div className="proof-meta">
                      <span>{card.role}</span>
                      <span className="proof-meta-src">{card.source}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p className="proof-disclaimer reveal">
              <em>{content.proofDisclaimer}</em>
            </p>
          </div>
        </section>
      );
    }

    if (secId === 'faq') {
      return wrapSection(
        'faq',
        'FAQ',
        <section className="faq-section">
          <div className="container">
            <div className="reveal" style={{ textAlign: 'center', marginBottom: 40 }}>
              <div className="section-eyebrow">{content.faqEyebrow}</div>
              <h2 className="section-title" style={{ margin: '0 auto' }}>
                {content.faqTitle} <span className="serif gold">{content.faqTitleHighlight}</span>
              </h2>
            </div>

            <div className="faq-list">
              {content.faqs.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={i} className={`faq-item reveal ${isOpen ? 'active' : ''}`}>
                    <button
                      className="faq-header"
                      type="button"
                      aria-expanded={isOpen}
                      onClick={(e) => {
                        if (previewMode) e.stopPropagation();
                        setOpenFaq(isOpen ? -1 : i);
                      }}
                    >
                      <span>{faq.question}</span>
                      <span className="faq-icon" aria-hidden="true">+</span>
                    </button>
                    <div className="faq-body" style={{ maxHeight: isOpen ? 320 : 0 }}>
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    if (secId === 'closing') {
      return wrapSection(
        'closing',
        'Closing & Form',
        <section className="closing-section" id={previewMode ? undefined : 'register'} ref={registerRef}>
          <div className="container">
            <div className="closing-grid">
              <div className="closing-left reveal">
                <div className="section-eyebrow">{content.closingEyebrow}</div>
                <h2 className="section-title">
                  {content.closingTitle}{' '}
                  <span className="serif gold">{content.closingTitleHighlight}</span>
                </h2>
                <p style={{ color: 'var(--text-muted-light)', fontSize: '1rem' }}>
                  {content.closingSubhead}
                </p>

                <div className="value-stack" style={{ gap: 12, marginTop: 18 }}>
                  {content.valueStack.map((v, i) => (
                    <div key={i} className="value-item" style={{ padding: '13px 16px' }}>
                      <span className="value-icon">✦</span>
                      <div className="value-text">
                        <strong>{v.title}</strong> — {v.desc}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="price-anchor-box" style={{ marginTop: 20, padding: '14px 18px' }}>
                  <div className="price-final">
                    {content.priceBadgeText} <span>{content.priceBadgeSub}</span>
                  </div>
                </div>
              </div>

              <div className="closing-right reveal">
                <div className="form-card">
                  {!submitted ? (
                    <div>
                      <span className="form-header-badge">{content.formBadge}</span>
                      <h3 className="form-title">{content.formTitle}</h3>

                      <form onSubmit={handleSubmit}>
                        <div className="form-group">
                          <label htmlFor="fullName" className="form-label">Nama Lengkap *</label>
                          <input
                            type="text"
                            id="fullName"
                            className="form-input"
                            placeholder="Contoh: Budi Santoso"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="waNumber" className="form-label">Nomor WhatsApp Aktif *</label>
                          <input
                            type="tel"
                            id="waNumber"
                            className="form-input"
                            placeholder="Contoh: 08123456789"
                            required
                            value={waNumber}
                            onChange={(e) => setWaNumber(e.target.value)}
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="profession" className="form-label">Profesi Saat Ini</label>
                          <select
                            id="profession"
                            className="form-select"
                            value={profession}
                            onChange={(e) => setProfession(e.target.value)}
                          >
                            <option value="Karyawan Swasta / BUMN">Karyawan Swasta / BUMN</option>
                            <option value="PNS / Guru / Nakes">PNS / Guru / Nakes</option>
                            <option value="Pebisnis / Wiraswasta">Pebisnis / Wiraswasta</option>
                            <option value="Ibu Rumah Tangga / Lainnya">Ibu Rumah Tangga / Lainnya</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label htmlFor="obstacle" className="form-label">Alasan Utama Ingin Bergabung</label>
                          <select
                            id="obstacle"
                            className="form-select"
                            value={obstacle}
                            onChange={(e) => setObstacle(e.target.value)}
                          >
                            <option value="Ingin punya bisnis yang terarah & tersistem">
                              Ingin punya bisnis yang terarah & tersistem
                            </option>
                            <option value="Butuh penghasilan tambahan di luar gaji">
                              Butuh penghasilan tambahan di luar gaji
                            </option>
                            <option value="Ingin mulai usaha yang sangat minim risiko">
                              Ingin mulai usaha yang sangat minim risiko
                            </option>
                            <option value="Butuh mentor & komunitas yang membimbing dari nol">
                              Butuh mentor & komunitas yang membimbing dari nol
                            </option>
                          </select>
                        </div>

                        <button type="submit" className="btn-gold form-submit-btn" disabled={submitting}>
                          <span>{submitting ? 'Memproses...' : `${content.ctaButtonText} ↗`}</span>
                        </button>

                        <div className="risk-reversal">
                          <span>{content.riskReversalText}</span>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <div className="thankyou-box" style={{ display: 'block' }} role="status">
                      <div className="ty-icon">✓</div>
                      <h3 className="ty-heading">Slot Free Mentoring Berhasil Diamankan!</h3>
                      <p className="ty-sub">
                        Selamat, <strong>{fullName}</strong>! Klik tombol hijau di bawah ini untuk langsung masuk ke{' '}
                        <strong>Grup WA Eksklusif IBC</strong> sekarang juga.
                      </p>
                      <div className="ty-data">
                        <div><strong>Nama:</strong> {fullName}</div>
                        <div><strong>WhatsApp:</strong> {waNumber}</div>
                        <div><strong>Profesi:</strong> {profession}</div>
                        <div><strong>Alasan:</strong> {obstacle}</div>
                      </div>
                      <a
                        href={tracking.waGroupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-wa-direct"
                        onClick={handleWaJoinClick}
                      >
                        <span>Masuk Grup WA Eksklusif Sekarang ↗</span>
                      </a>
                      <div className="ty-alt-actions">
                        <a
                          href={adminWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary-outline"
                        >
                          💬 Kirim Konfirmasi ke Admin WA
                        </a>
                        <button type="button" onClick={handleCopy} className="btn-secondary-outline">
                          {copied ? '✓ Data Berhasil Disalin!' : '📋 Salin Data Pendaftaran'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="ps-box reveal">
              <p className="ps-text">
                <strong>P.S.</strong> {content.psText}
              </p>
            </div>
          </div>
        </section>
      );
    }

    const custom = customMap.get(secId);
    if (custom) {
      return wrapSection(secId, custom.title || `Blok ${custom.type}`, renderCustomBlock(custom));
    }

    return null;
  };

  return (
    <>
      {!previewMode && tracking.metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${tracking.metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {!previewMode && tracking.tiktokPixelId && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
              ttq.load('${tracking.tiktokPixelId}');
              ttq.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}

      {!previewMode && tracking.ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${tracking.ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${tracking.ga4Id}');
            `}
          </Script>
        </>
      )}

      {!previewMode && <div id="scroll-progress" style={{ width: `${scrollPct}%` }} />}

      {wrapSection(
        'header',
        'Header & Marquee',
        <>
          <aside className="top-marquee" aria-label="Pengumuman Resmi">
            <div className="marquee-track">
              <span>{content.marqueeText}</span>
              <span>{content.marqueeText}</span>
              <span>{content.marqueeText}</span>
            </div>
          </aside>

          <header className="site-header">
            <div className="container nav-inner">
              <a
                href={previewMode ? undefined : '#'}
                onClick={previewMode ? (e) => e.preventDefault() : undefined}
                className="brand-logo"
                aria-label="Beranda IBC"
              >
                <div className="logo-badge">IBC</div>
                <div className="brand-text">
                  <span className="brand-title">{content.brandTitle}</span>
                  <span className="brand-subtitle">{content.brandSubtitle}</span>
                </div>
              </a>
              <a
                href={previewMode ? undefined : '#register'}
                onClick={previewMode ? (e) => e.preventDefault() : undefined}
                className="btn-ghost-sm"
              >
                <span className="nav-btn-text-full">{content.ctaButtonText} ↗</span>
                <span className="nav-btn-text-mobile">Ambil Peluang ↗</span>
              </a>
            </div>
          </header>
        </>
      )}

      <main>{order.map((secId) => renderSectionById(secId))}</main>

      {wrapSection(
        'footer',
        'Footer',
        <footer className="site-footer">
          <div className="container">
            <div className="footer-links">
              <a href={previewMode ? undefined : '#register'} onClick={previewMode ? (e) => e.preventDefault() : undefined}>
                Klaim Free Mentoring
              </a>
              <a href={previewMode ? undefined : '#register'} onClick={previewMode ? (e) => e.preventDefault() : undefined}>
                Gabung Grup WA
              </a>
              <a href={previewMode ? undefined : '/admin'} onClick={previewMode ? (e) => e.preventDefault() : undefined}>
                Admin Login
              </a>
            </div>
            <p>{content.footerCopyright}</p>
            <p style={{ maxWidth: 760, margin: '10px auto 0', fontSize: '0.75rem', color: '#4b5d66' }}>
              {content.footerDisclaimer}
            </p>
          </div>
        </footer>
      )}

      {!previewMode && (
        <div
          className="mobile-sticky-bar"
          style={{
            transform: hideSticky ? 'translateY(100%)' : 'translateY(0)',
            transition: 'transform 0.3s ease',
          }}
        >
          <div className="mobile-sticky-text">
            {content.mobileStickyTitle}
            <span>{content.mobileStickySub}</span>
          </div>
          <a href="#register" className="btn-gold btn-mobile-wa">
            {content.ctaButtonText}
          </a>
        </div>
      )}
    </>
  );
}
