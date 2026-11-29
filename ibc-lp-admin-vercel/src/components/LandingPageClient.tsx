'use client';

import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { CustomBlock, LPContent, TrackingConfig } from '@/lib/types';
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

function CountdownBlockView({
  minutes,
  label,
  buttonText,
  buttonHref,
  previewMode,
}: {
  minutes: number;
  label: string;
  buttonText: string;
  buttonHref: string;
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
          onClick={previewMode ? (e) => e.preventDefault() : undefined}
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

  // Form state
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
  }, [previewMode]);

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
          utm,
        }),
      });
    } catch {
      // ignore network flicker
    }

    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: 'IBC Free Mentoring & Grup WA' });
    }
    if (window.ttq && typeof window.ttq.track === 'function') {
      window.ttq.track('SubmitForm', { content_name: 'IBC Free Mentoring & Grup WA' });
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', { event_category: 'LP IBC' });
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
                onClick={previewMode ? (e) => e.preventDefault() : undefined}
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
      {/* Pixels only run on live LP, never in Admin Preview */}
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
