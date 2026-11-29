'use client';

import React, { useState } from 'react';
import {
  CustomBlock,
  CustomBlockType,
  CustomFormField,
  LPContent,
  PixelTriggerConfig,
  TrackingConfig,
} from '@/lib/types';
import { BUILTIN_SECTION_LABELS, DEFAULT_SECTION_ORDER } from '@/lib/defaultConfig';
import { supabase } from '@/lib/supabase';
import LandingPageClient from './LandingPageClient';

interface Props {
  content: LPContent;
  tracking: TrackingConfig;
  setContent: React.Dispatch<React.SetStateAction<LPContent>>;
  onSave: () => void;
  saving: boolean;
  showToast: (msg: string) => void;
}

const BLOCK_TEMPLATES: { type: CustomBlockType; icon: string; label: string }[] = [
  { type: 'custom_form', icon: '📋', label: 'Form Custom' },
  { type: 'button_only', icon: '🔘', label: 'Hanya Tombol' },
  { type: 'image_slider', icon: '🎞️', label: 'Gambar Bergeser' },
  { type: 'pixel_trigger', icon: '🎯', label: 'Pasang Pixel' },
  { type: 'raw_html', icon: '💻', label: 'Kode HTML' },
  { type: 'text', icon: '📝', label: 'Tulisan / Cerita' },
  { type: 'image', icon: '🖼️', label: 'Gambar Tunggal' },
  { type: 'video', icon: '🎬', label: 'Video YouTube' },
  { type: 'cta_banner', icon: '🚀', label: 'Banner CTA' },
  { type: 'testimonial', icon: '💬', label: 'Kutipan Testimoni' },
  { type: 'checklist', icon: '✅', label: 'Checklist' },
  { type: 'countdown', icon: '⏳', label: 'Timer Urgensi' },
  { type: 'spacer', icon: '➖', label: 'Garis / Spasi' },
];

function createDefaultBlock(type: CustomBlockType): CustomBlock {
  const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  switch (type) {
    case 'custom_form':
      return {
        id,
        type,
        theme: 'dark',
        formBadge: 'FORMULIR PENDAFTARAN',
        formTitle: 'Daftar & Amankan Slot Anda',
        formFields: [
          {
            id: `fld-${Date.now()}-1`,
            label: 'Nama Lengkap *',
            name: 'full_name',
            type: 'text',
            placeholder: 'Contoh: Budi Santoso',
            required: true,
          },
          {
            id: `fld-${Date.now()}-2`,
            label: 'Nomor WhatsApp Aktif *',
            name: 'wa_number',
            type: 'tel',
            placeholder: 'Contoh: 08123456789',
            required: true,
          },
          {
            id: `fld-${Date.now()}-3`,
            label: 'Profesi Saat Ini',
            name: 'profession',
            type: 'select',
            required: false,
            options: ['Karyawan Swasta / BUMN', 'PNS / Guru / Nakes', 'Wiraswasta', 'Ibu Rumah Tangga'],
          },
        ],
        submitButtonText: 'Ambil Peluang, Sekarang!',
        buttonStyle: 'gold',
        afterSubmitAction: 'thankyou_wa',
        afterSubmitMessage: 'Data Anda sudah tercatat. Silakan klik tombol di bawah untuk masuk Grup WA.',
        riskReversalText: '🔒 100% Gratis & Bebas Risiko.',
        formButtonPixel: {
          eventName: 'Lead',
          contentName: 'Custom Form Submit',
        },
      };
    case 'button_only':
      return {
        id,
        type,
        theme: 'dark',
        align: 'center',
        buttonText: 'Ambil Peluang, Sekarang!',
        buttonHref: '#register',
        buttonStyle: 'gold',
        buttonFullWidth: false,
        openNewTab: false,
        buttonPixel: {
          eventName: 'Lead',
          contentName: 'Standalone Button Click',
        },
      };
    case 'image_slider':
      return {
        id,
        type,
        theme: 'dark',
        align: 'center',
        eyebrow: '✦ GALERI BUKTI & KEGIATAN',
        title: 'Geser / Lihat Dokumentasi Terbaru',
        sliderEffect: 'slide',
        sliderAutoplay: true,
        sliderIntervalSec: 3.5,
        sliderShowDots: true,
        sliderImages: [
          { imageUrl: '/images/proof-1.jpg', caption: 'Dokumentasi Mitra #1' },
          { imageUrl: '/images/proof-2.jpg', caption: 'Dokumentasi Mitra #2' },
        ],
      };
    case 'pixel_trigger':
      return {
        id,
        type,
        title: 'Pixel ViewContent / PageView',
        pixelConfig: {
          eventName: 'ViewContent',
          customEventName: '',
          metaPixelId: '',
          tiktokPixelId: '',
          ga4EventName: 'view_content',
          contentName: 'Halaman Landing Page IBC',
        },
      };
    case 'raw_html':
      return {
        id,
        type,
        theme: 'dark',
        title: '',
        rawHtml:
          '<div style="padding:20px;border-radius:12px;background:rgba(201,158,83,0.1);border:1px solid rgba(201,158,83,0.35);text-align:center;">
  <p style="margin:0;font-weight:700;color:#e7c98c;">Blok HTML Kustom Siap Diedit</p>
</div>',
      };
    case 'text':
      return {
        id,
        type,
        theme: 'dark',
        align: 'left',
        eyebrow: '✦ INFO PENTING',
        title: 'Judul Bagian Baru Anda',
        body: 'Tulis cerita, penjelasan tambahan, atau penawaran khusus Anda di sini.',
      };
    case 'image':
      return {
        id,
        type,
        theme: 'dark',
        title: 'Judul Gambar / Poster',
        imageUrl: '/images/proof-1.jpg',
        caption: 'Keterangan singkat di bawah gambar (opsional).',
      };
    case 'video':
      return {
        id,
        type,
        theme: 'dark',
        eyebrow: '✦ TONTON VIDEO SINGKAT INI',
        title: 'Lihat Bagaimana Sistem Ini Bekerja',
        videoUrl: '',
      };
    case 'cta_banner':
      return {
        id,
        type,
        theme: 'dark',
        eyebrow: '✦ JANGAN TUNDA LAGI',
        title: 'Siap Memulai Bisnis yang Terarah & Minim Risiko?',
        body: 'Klik tombol di bawah untuk langsung mengamankan slot Free Sesi Mentoring pekan ini.',
        buttonText: 'Ambil Peluang, Sekarang!',
        buttonHref: '#register',
        buttonPixel: { eventName: 'Lead', contentName: 'CTA Banner Click' },
      };
    case 'testimonial':
      return {
        id,
        type,
        theme: 'light',
        body: 'Awalnya saya ragu karena tidak punya pengalaman bisnis sama sekali. Tapi karena sistemnya tinggal duplikasi dan mentornya sabar membimbing, alhamdulillah sekarang sudah merasakan hasilnya.',
        authorName: 'Budi Santoso',
        authorRole: 'Karyawan Swasta — Jakarta',
        imageUrl: '',
      };
    case 'checklist':
      return {
        id,
        type,
        theme: 'dark',
        align: 'left',
        eyebrow: '✦ COCOK UNTUK ANDA YANG...',
        title: 'Siapa yang Wajib Ikut Sesi Ini?',
        items: [
          'Karyawan yang ingin punya penghasilan tambahan tanpa ganggu jam kerja',
          'Pemula yang ingin usaha tapi tidak mau coba-coba sendiri',
          'Siap belajar dan menduplikasi sistem yang sudah terbukti',
        ],
      };
    case 'countdown':
      return {
        id,
        type,
        theme: 'dark',
        countdownLabel: 'KUOTA FREE MENTORING HARI INI SEGERA DITUTUP',
        countdownMinutes: 30,
        buttonText: 'Ambil Peluang, Sekarang!',
        buttonHref: '#register',
        buttonPixel: { eventName: 'Lead', contentName: 'Countdown CTA Click' },
      };
    case 'spacer':
    default:
      return {
        id,
        type: 'spacer',
        theme: 'dark',
        height: 24,
      };
  }
}

function PixelSettingsEditor({
  label,
  pixel,
  onChange,
}: {
  label: string;
  pixel: PixelTriggerConfig | undefined;
  onChange: (next: PixelTriggerConfig) => void;
}) {
  const px = pixel || { eventName: 'Lead' };
  return (
    <div className="admin-subcard" style={{ borderColor: 'rgba(201,158,83,0.32)' }}>
      <h3 style={{ marginBottom: 8 }}>🎯 {label}</h3>
      <div className="admin-field">
        <label>Tipe Event Pixel</label>
        <select
          className="admin-select"
          value={px.eventName || 'Lead'}
          onChange={(e) =>
            onChange({
              ...px,
              eventName: e.target.value as PixelTriggerConfig['eventName'],
            })
          }
        >
          <option value="PageView">PageView (Kunjungan Halaman)</option>
          <option value="ViewContent">ViewContent (Lihat Konten / Bagian)</option>
          <option value="Lead">Lead (Prospek / Isi Form / Klik CTA)</option>
          <option value="CompleteRegistration">CompleteRegistration (Daftar Selesai)</option>
          <option value="Contact">Contact (Kontak / Klik WA)</option>
          <option value="CustomEvent">Custom Event (Nama Event Bebas)</option>
        </select>
      </div>

      {px.eventName === 'CustomEvent' && (
        <div className="admin-field">
          <label>Nama Custom Event</label>
          <input
            className="admin-input"
            placeholder="Contoh: KlikTombolKonsultasi"
            value={px.customEventName || ''}
            onChange={(e) => onChange({ ...px, customEventName: e.target.value })}
          />
        </div>
      )}

      <div className="admin-field">
        <label>Label / Content Name Tracking</label>
        <input
          className="admin-input"
          placeholder="Contoh: CTA Form Kangen Water"
          value={px.contentName || ''}
          onChange={(e) => onChange({ ...px, contentName: e.target.value })}
        />
      </div>

      <div className="admin-grid-2" style={{ gap: 10 }}>
        <div className="admin-field" style={{ marginBottom: 0 }}>
          <label>Meta Pixel ID Khusus (Opsional)</label>
          <input
            className="admin-input"
            placeholder="Kosongkan = pakai Pixel utama LP"
            value={px.metaPixelId || ''}
            onChange={(e) => onChange({ ...px, metaPixelId: e.target.value })}
          />
        </div>
        <div className="admin-field" style={{ marginBottom: 0 }}>
          <label>TikTok Pixel ID Khusus (Opsional)</label>
          <input
            className="admin-input"
            placeholder="Kosongkan = pakai Pixel utama LP"
            value={px.tiktokPixelId || ''}
            onChange={(e) => onChange({ ...px, tiktokPixelId: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}

export default function VisualBuilder({
  content,
  tracking,
  setContent,
  onSave,
  saving,
  showToast,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [showAddPalette, setShowAddPalette] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const order =
    content.sectionOrder && content.sectionOrder.length > 0
      ? content.sectionOrder
      : DEFAULT_SECTION_ORDER;
  const hiddenSections = content.hiddenSections || [];
  const customBlocks = content.customBlocks || [];

  const selectAndScroll = (secId: string) => {
    setSelectedId(secId);
    setShowAddPalette(false);
    setTimeout(() => {
      const el = document.getElementById(`preview-sec-${secId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const moveSection = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= order.length || fromIdx === toIdx) return;
    const next = [...order];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setContent({ ...content, sectionOrder: next });
  };

  const toggleHide = (secId: string) => {
    const exists = hiddenSections.includes(secId);
    const next = exists
      ? hiddenSections.filter((id) => id !== secId)
      : [...hiddenSections, secId];
    setContent({ ...content, hiddenSections: next });
  };

  const duplicateSection = (secId: string, idx: number) => {
    const existingCustom = customBlocks.find((b) => b.id === secId);
    const newId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

    let clonedBlock: CustomBlock;
    if (existingCustom) {
      clonedBlock = JSON.parse(JSON.stringify(existingCustom)) as CustomBlock;
      clonedBlock.id = newId;
      if (clonedBlock.title) clonedBlock.title = `${clonedBlock.title} (Copy)`;
      if (clonedBlock.formTitle) clonedBlock.formTitle = `${clonedBlock.formTitle} (Copy)`;
    } else {
      const label = BUILTIN_SECTION_LABELS[secId]?.name || secId;
      if (secId === 'hero') {
        clonedBlock = {
          id: newId,
          type: 'cta_banner',
          theme: 'dark',
          eyebrow: content.heroEyebrow,
          title: content.heroTitle,
          body: content.heroLead,
          buttonText: content.ctaButtonText,
          buttonHref: '#register',
        };
      } else if (secId === 'pain') {
        clonedBlock = {
          id: newId,
          type: 'checklist',
          theme: 'dark',
          eyebrow: content.painEyebrow,
          title: `${content.painTitle} ${content.painTitleHighlight} (Copy)`,
          items: content.painCards.map((p) => `${p.title}: ${p.desc}`),
        };
      } else if (secId === 'solution') {
        clonedBlock = {
          id: newId,
          type: 'checklist',
          theme: 'dark',
          eyebrow: content.solutionEyebrow,
          title: `${content.solutionTitle} ${content.solutionTitleHighlight} (Copy)`,
          items: content.benefits.map((b) => `${b.title} — ${b.desc}`),
        };
      } else if (secId === 'proof' && content.proofCards[0]) {
        clonedBlock = {
          id: newId,
          type: 'image_slider',
          theme: 'light',
          eyebrow: content.proofEyebrow,
          title: `${content.proofTitle} (Copy)`,
          sliderEffect: 'slide',
          sliderAutoplay: true,
          sliderIntervalSec: 3.5,
          sliderShowDots: true,
          sliderImages: content.proofCards.map((pc) => ({
            imageUrl: pc.imageUrl,
            caption: `${pc.name} (${pc.bigNumber})`,
          })),
        };
      } else if (secId === 'faq') {
        clonedBlock = {
          id: newId,
          type: 'text',
          theme: 'dark',
          eyebrow: content.faqEyebrow,
          title: `${content.faqTitle} (Copy)`,
          body: content.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n'),
        };
      } else {
        clonedBlock = {
          id: newId,
          type: 'text',
          theme: 'dark',
          title: `${label} (Copy)`,
          body: content.psText,
        };
      }
    }

    const nextOrder = [...order];
    nextOrder.splice(idx + 1, 0, newId);
    setContent({
      ...content,
      sectionOrder: nextOrder,
      customBlocks: [...customBlocks, clonedBlock],
    });
    showToast('✓ Tab/Bagian berhasil dicopy!');
  };

  const addCustomBlock = (type: CustomBlockType) => {
    const newBlock = createDefaultBlock(type);
    const nextOrder = [...order];
    const closingIdx = nextOrder.indexOf('closing');
    if (closingIdx >= 0) {
      nextOrder.splice(closingIdx, 0, newBlock.id);
    } else {
      nextOrder.push(newBlock.id);
    }
    setContent({
      ...content,
      sectionOrder: nextOrder,
      customBlocks: [...customBlocks, newBlock],
    });
    setShowAddPalette(false);
    selectAndScroll(newBlock.id);
    showToast('✓ Blok baru ditambahkan!');
  };

  const deleteCustomBlock = (id: string) => {
    if (!confirm('Hapus blok tambahan ini?')) return;
    setContent({
      ...content,
      sectionOrder: order.filter((s) => s !== id),
      hiddenSections: hiddenSections.filter((s) => s !== id),
      customBlocks: customBlocks.filter((b) => b.id !== id),
    });
    if (selectedId === id) setSelectedId(null);
  };

  const updateCustomBlock = (id: string, patch: Partial<CustomBlock>) => {
    setContent({
      ...content,
      customBlocks: customBlocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  const uploadToSupabase = async (key: string, file: File, onSuccess: (url: string) => void) => {
    if (!supabase) return;
    setUploadingKey(key);
    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `lp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage
      .from('lp-images')
      .upload(fileName, file, { upsert: true });
    if (error) {
      showToast('Upload gagal: ' + error.message);
      setUploadingKey(null);
      return;
    }
    const { data: pub } = supabase.storage.from('lp-images').getPublicUrl(fileName);
    onSuccess(pub.publicUrl);
    setUploadingKey(null);
    showToast('✓ Gambar terupload! Klik "Publish Perubahan" untuk menayangkan.');
  };

  const getSectionLabel = (secId: string) => {
    if (BUILTIN_SECTION_LABELS[secId]) {
      return `${BUILTIN_SECTION_LABELS[secId].icon} ${BUILTIN_SECTION_LABELS[secId].name}`;
    }
    const cb = customBlocks.find((b) => b.id === secId);
    if (cb) {
      const meta = BLOCK_TEMPLATES.find((t) => t.type === cb.type);
      const displayTitle = cb.title || cb.formTitle || cb.buttonText || meta?.label || 'Blok Custom';
      return `${meta?.icon || '🧩'} ${displayTitle}`;
    }
    return secId;
  };

  const selectedCustom = customBlocks.find((b) => b.id === selectedId);

  return (
    <div className="vb-wrapper">
      {/* ==================== LEFT COMPACT SIDEBAR ==================== */}
      <aside className="vb-sidebar">
        <div className="vb-sidebar-head">
          {selectedId ? (
            <>
              <button
                className="admin-btn-ghost"
                style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                onClick={() => setSelectedId(null)}
              >
                ← Susunan
              </button>
              <h3 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selectedId === 'header'
                  ? '⚙️ Header & Tombol'
                  : selectedId === 'footer'
                  ? '⚙️ Footer & Sticky Bar'
                  : getSectionLabel(selectedId)}
              </h3>
            </>
          ) : (
            <>
              <h3>📐 Susunan & Blok LP</h3>
              <button
                className="admin-btn"
                style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                onClick={() => setShowAddPalette(!showAddPalette)}
              >
                {showAddPalette ? 'Tutup' : '+ Tambah Blok'}
              </button>
            </>
          )}
        </div>

        <div className="vb-sidebar-body">
          {!selectedId && (
            <>
              {showAddPalette && (
                <div className="admin-subcard" style={{ borderColor: 'rgba(201,158,83,0.45)', marginBottom: 14 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gold-light)' }}>
                    Pilih Blok / Elemen Tambahan:
                  </div>
                  <div className="vb-palette-grid">
                    {BLOCK_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.type}
                        className="vb-palette-btn"
                        onClick={() => addCustomBlock(tpl.type)}
                      >
                        <span>{tpl.icon}</span>
                        <span>{tpl.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Global Header */}
              <div className="vb-section-row" style={{ cursor: 'pointer', background: '#0b1e29' }}>
                <button className="vb-row-label" onClick={() => selectAndScroll('header')}>
                  ⚙️ Header, Marquee & Tombol CTA
                </button>
                <span style={{ fontSize: '0.72rem', color: '#8fa1a8' }}>Edit ›</span>
              </div>

              <div style={{ fontSize: '0.7rem', color: '#8fa1a8', margin: '10px 2px 8px', fontWeight: 700 }}>
                GESER ↑↓ / DRAG • COPY (⧉) • HIDE (👁️):
              </div>

              {order.map((secId, idx) => {
                const isHidden = hiddenSections.includes(secId);
                const isCustom = secId.startsWith('custom-');
                return (
                  <div
                    key={secId}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null && dragIndex !== idx) {
                        moveSection(dragIndex, idx);
                      }
                      setDragIndex(null);
                    }}
                    onDragEnd={() => setDragIndex(null)}
                    className={`vb-section-row ${dragIndex === idx ? 'dragging' : ''} ${
                      isHidden ? 'hidden-sec' : ''
                    }`}
                  >
                    <span className="vb-drag-handle" title="Seret untuk geser">⋮⋮</span>
                    <button
                      className="vb-row-label"
                      onClick={() => selectAndScroll(secId)}
                      title="Klik untuk edit isi"
                    >
                      {getSectionLabel(secId)}
                    </button>
                    <button
                      className="vb-icon-btn"
                      title="Geser ke Atas"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, idx - 1)}
                    >
                      ↑
                    </button>
                    <button
                      className="vb-icon-btn"
                      title="Geser ke Bawah"
                      disabled={idx === order.length - 1}
                      onClick={() => moveSection(idx, idx + 1)}
                    >
                      ↓
                    </button>
                    <button
                      className="vb-icon-btn"
                      title="Copy Tab / Bagian Ini"
                      onClick={() => duplicateSection(secId, idx)}
                    >
                      ⧉
                    </button>
                    <button
                      className="vb-icon-btn"
                      title={isHidden ? 'Tampilkan' : 'Sembunyikan'}
                      onClick={() => toggleHide(secId)}
                    >
                      {isHidden ? '🚫' : '👁️'}
                    </button>
                    {isCustom && (
                      <button
                        className="vb-icon-btn"
                        title="Hapus Blok"
                        style={{ color: '#fca5a5' }}
                        onClick={() => deleteCustomBlock(secId)}
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Global Footer */}
              <div className="vb-section-row" style={{ cursor: 'pointer', background: '#0b1e29', marginTop: 10 }}>
                <button className="vb-row-label" onClick={() => selectAndScroll('footer')}>
                  ⚙️ Footer & Mobile Sticky Bar
                </button>
                <span style={{ fontSize: '0.72rem', color: '#8fa1a8' }}>Edit ›</span>
              </div>
            </>
          )}

          {/* ==================== BUILT-IN SECTION EDITORS ==================== */}
          {selectedId === 'header' && (
            <div>
              <div className="admin-field">
                <label>Teks Berjalan Atas (Marquee)</label>
                <textarea
                  className="admin-textarea"
                  value={content.marqueeText}
                  onChange={(e) => setContent({ ...content, marqueeText: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Nama Brand</label>
                <input
                  className="admin-input"
                  value={content.brandTitle}
                  onChange={(e) => setContent({ ...content, brandTitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Sub-Judul Brand</label>
                <input
                  className="admin-input"
                  value={content.brandSubtitle}
                  onChange={(e) => setContent({ ...content, brandSubtitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Teks Semua Tombol CTA Utama</label>
                <input
                  className="admin-input"
                  value={content.ctaButtonText}
                  onChange={(e) => setContent({ ...content, ctaButtonText: e.target.value })}
                />
              </div>
            </div>
          )}

          {selectedId === 'footer' && (
            <div>
              <div className="admin-field">
                <label>Copyright Footer</label>
                <input
                  className="admin-input"
                  value={content.footerCopyright}
                  onChange={(e) => setContent({ ...content, footerCopyright: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Disclaimer Footer</label>
                <textarea
                  className="admin-textarea"
                  value={content.footerDisclaimer}
                  onChange={(e) => setContent({ ...content, footerDisclaimer: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Judul Bar Bawah HP (Mobile Sticky)</label>
                <input
                  className="admin-input"
                  value={content.mobileStickyTitle}
                  onChange={(e) => setContent({ ...content, mobileStickyTitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Sub-Judul Bar Bawah HP</label>
                <input
                  className="admin-input"
                  value={content.mobileStickySub}
                  onChange={(e) => setContent({ ...content, mobileStickySub: e.target.value })}
                />
              </div>
            </div>
          )}

          {selectedId === 'hero' && (
            <div>
              <div className="admin-field">
                <label>Eyebrow</label>
                <input
                  className="admin-input"
                  value={content.heroEyebrow}
                  onChange={(e) => setContent({ ...content, heroEyebrow: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Headline Utama</label>
                <textarea
                  className="admin-textarea"
                  value={content.heroTitle}
                  onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Sub-Headline (Emas)</label>
                <textarea
                  className="admin-textarea"
                  value={content.heroSubhook}
                  onChange={(e) => setContent({ ...content, heroSubhook: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Paragraf Pembuka</label>
                <textarea
                  className="admin-textarea"
                  value={content.heroLead}
                  onChange={(e) => setContent({ ...content, heroLead: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Micro-Trust (Pisahkan dengan koma)</label>
                <input
                  className="admin-input"
                  value={content.heroTrustItems.join(', ')}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      heroTrustItems: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
            </div>
          )}

          {selectedId === 'pain' && (
            <div>
              <div className="admin-field">
                <label>Judul Bagian</label>
                <input
                  className="admin-input"
                  value={content.painTitle}
                  onChange={(e) => setContent({ ...content, painTitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Highlight Miring</label>
                <input
                  className="admin-input"
                  value={content.painTitleHighlight}
                  onChange={(e) => setContent({ ...content, painTitleHighlight: e.target.value })}
                />
              </div>
              {content.painCards.map((card, i) => (
                <div key={i} className="admin-subcard">
                  <div className="admin-field">
                    <label>Judul #{i + 1}</label>
                    <input
                      className="admin-input"
                      value={card.title}
                      onChange={(e) => {
                        const arr = [...content.painCards];
                        arr[i] = { ...arr[i], title: e.target.value };
                        setContent({ ...content, painCards: arr });
                      }}
                    />
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Deskripsi</label>
                    <textarea
                      className="admin-textarea"
                      value={card.desc}
                      onChange={(e) => {
                        const arr = [...content.painCards];
                        arr[i] = { ...arr[i], desc: e.target.value };
                        setContent({ ...content, painCards: arr });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedId === 'solution' && (
            <div>
              <div className="admin-field">
                <label>Judul Solusi</label>
                <input
                  className="admin-input"
                  value={content.solutionTitle}
                  onChange={(e) => setContent({ ...content, solutionTitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Highlight Solusi</label>
                <input
                  className="admin-input"
                  value={content.solutionTitleHighlight}
                  onChange={(e) => setContent({ ...content, solutionTitleHighlight: e.target.value })}
                />
              </div>
              {content.benefits.map((b, i) => (
                <div key={i} className="admin-subcard">
                  <div className="admin-field">
                    <label>Judul Poin #{i + 1}</label>
                    <input
                      className="admin-input"
                      value={b.title}
                      onChange={(e) => {
                        const arr = [...content.benefits];
                        arr[i] = { ...arr[i], title: e.target.value };
                        setContent({ ...content, benefits: arr });
                      }}
                    />
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Deskripsi</label>
                    <textarea
                      className="admin-textarea"
                      value={b.desc}
                      onChange={(e) => {
                        const arr = [...content.benefits];
                        arr[i] = { ...arr[i], desc: e.target.value };
                        setContent({ ...content, benefits: arr });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedId === 'proof' && (
            <div>
              <div className="admin-field">
                <label>Judul Bukti Sosial</label>
                <input
                  className="admin-input"
                  value={content.proofTitle}
                  onChange={(e) => setContent({ ...content, proofTitle: e.target.value })}
                />
              </div>
              <button
                className="admin-btn-ghost"
                style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
                onClick={() =>
                  setContent({
                    ...content,
                    proofCards: [
                      ...content.proofCards,
                      {
                        imageUrl: '/images/proof-1.jpg',
                        bigNumber: 'Rp25 Juta',
                        name: 'Nama Mitra Baru',
                        role: 'Profesi Mitra',
                        source: '@enagicindonesia',
                      },
                    ],
                  })
                }
              >
                + Tambah Kartu Testimoni
              </button>
              {content.proofCards.map((card, i) => (
                <div key={i} className="admin-subcard">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <strong style={{ color: 'var(--gold-light)', fontSize: '0.8rem' }}>Kartu #{i + 1}</strong>
                    <button
                      className="admin-btn-danger"
                      onClick={() =>
                        setContent({
                          ...content,
                          proofCards: content.proofCards.filter((_, idx) => idx !== i),
                        })
                      }
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="admin-field">
                    <label>Upload Gambar Baru</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="admin-input"
                      disabled={uploadingKey === `proof-${i}`}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadToSupabase(`proof-${i}`, f, (url) => {
                            const arr = [...content.proofCards];
                            arr[i] = { ...arr[i], imageUrl: url };
                            setContent({ ...content, proofCards: arr });
                          });
                        }
                      }}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Nominal</label>
                    <input
                      className="admin-input"
                      value={card.bigNumber}
                      onChange={(e) => {
                        const arr = [...content.proofCards];
                        arr[i] = { ...arr[i], bigNumber: e.target.value };
                        setContent({ ...content, proofCards: arr });
                      }}
                    />
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Nama Mitra</label>
                    <input
                      className="admin-input"
                      value={card.name}
                      onChange={(e) => {
                        const arr = [...content.proofCards];
                        arr[i] = { ...arr[i], name: e.target.value };
                        setContent({ ...content, proofCards: arr });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedId === 'faq' && (
            <div>
              <button
                className="admin-btn-ghost"
                style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
                onClick={() =>
                  setContent({
                    ...content,
                    faqs: [...content.faqs, { question: 'Pertanyaan baru?', answer: 'Jawaban singkat.' }],
                  })
                }
              >
                + Tambah FAQ
              </button>
              {content.faqs.map((faq, i) => (
                <div key={i} className="admin-subcard">
                  <div className="admin-field">
                    <label>Pertanyaan #{i + 1}</label>
                    <input
                      className="admin-input"
                      value={faq.question}
                      onChange={(e) => {
                        const arr = [...content.faqs];
                        arr[i] = { ...arr[i], question: e.target.value };
                        setContent({ ...content, faqs: arr });
                      }}
                    />
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Jawaban</label>
                    <textarea
                      className="admin-textarea"
                      value={faq.answer}
                      onChange={(e) => {
                        const arr = [...content.faqs];
                        arr[i] = { ...arr[i], answer: e.target.value };
                        setContent({ ...content, faqs: arr });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedId === 'closing' && (
            <div>
              <div className="admin-field">
                <label>Judul Closing</label>
                <input
                  className="admin-input"
                  value={content.closingTitle}
                  onChange={(e) => setContent({ ...content, closingTitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Judul Form</label>
                <input
                  className="admin-input"
                  value={content.formTitle}
                  onChange={(e) => setContent({ ...content, formTitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Teks P.S.</label>
                <textarea
                  className="admin-textarea"
                  value={content.psText}
                  onChange={(e) => setContent({ ...content, psText: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* ==================== CUSTOM BLOCK EDITORS ==================== */}
          {selectedCustom && (
            <div>
              {selectedCustom.type !== 'pixel_trigger' && (
                <div className="admin-field">
                  <label>Tema Latar Belakang</label>
                  <select
                    className="admin-select"
                    value={selectedCustom.theme || 'dark'}
                    onChange={(e) =>
                      updateCustomBlock(selectedCustom.id, { theme: e.target.value as 'dark' | 'light' })
                    }
                  >
                    <option value="dark">Gelap (Navy Mewah)</option>
                    <option value="light">Terang (Krem Bersih)</option>
                  </select>
                </div>
              )}

              {/* 1. CUSTOM FORM EDITOR */}
              {selectedCustom.type === 'custom_form' && (
                <div>
                  <div className="admin-field">
                    <label>Badge Form</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.formBadge || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { formBadge: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Judul Form</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.formTitle || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { formTitle: e.target.value })}
                    />
                  </div>

                  <div className="admin-subcard">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <strong style={{ color: 'var(--gold-light)', fontSize: '0.8rem' }}>Field / Kolom Form</strong>
                      <button
                        type="button"
                        className="admin-btn-ghost"
                        style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                        onClick={() => {
                          const cur = selectedCustom.formFields || [];
                          const n = cur.length + 1;
                          const nextFld: CustomFormField = {
                            id: `fld-${Date.now()}-${n}`,
                            label: `Pertanyaan / Field ${n}`,
                            name: `field_${n}`,
                            type: 'text',
                            placeholder: 'Isi jawaban...',
                            required: false,
                          };
                          updateCustomBlock(selectedCustom.id, { formFields: [...cur, nextFld] });
                        }}
                      >
                        + Tambah Field
                      </button>
                    </div>

                    {(selectedCustom.formFields || []).map((fld, fIdx) => (
                      <div key={fld.id} className="admin-subcard" style={{ background: '#06131c', padding: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#c8d7df' }}>
                            Field #{fIdx + 1}
                          </span>
                          <button
                            type="button"
                            className="admin-btn-danger"
                            onClick={() => {
                              const next = (selectedCustom.formFields || []).filter((_, i) => i !== fIdx);
                              updateCustomBlock(selectedCustom.id, { formFields: next });
                            }}
                          >
                            Hapus
                          </button>
                        </div>
                        <div className="admin-field">
                          <label>Label Tampil</label>
                          <input
                            className="admin-input"
                            value={fld.label}
                            onChange={(e) => {
                              const next = [...(selectedCustom.formFields || [])];
                              next[fIdx] = { ...next[fIdx], label: e.target.value };
                              updateCustomBlock(selectedCustom.id, { formFields: next });
                            }}
                          />
                        </div>
                        <div className="admin-grid-2" style={{ gap: 8 }}>
                          <div className="admin-field" style={{ marginBottom: 0 }}>
                            <label>Tipe Input</label>
                            <select
                              className="admin-select"
                              value={fld.type}
                              onChange={(e) => {
                                const next = [...(selectedCustom.formFields || [])];
                                next[fIdx] = {
                                  ...next[fIdx],
                                  type: e.target.value as CustomFormField['type'],
                                  options: e.target.value === 'select' ? next[fIdx].options || ['Pilihan 1', 'Pilihan 2'] : next[fIdx].options,
                                };
                                updateCustomBlock(selectedCustom.id, { formFields: next });
                              }}
                            >
                              <option value="text">Teks Singkat</option>
                              <option value="tel">Nomor WA / Telp</option>
                              <option value="email">Email</option>
                              <option value="select">Pilihan Dropdown</option>
                              <option value="textarea">Paragraf / Catatan</option>
                            </select>
                          </div>
                          <div className="admin-field" style={{ marginBottom: 0 }}>
                            <label>Nama Variabel</label>
                            <input
                              className="admin-input"
                              value={fld.name}
                              onChange={(e) => {
                                const next = [...(selectedCustom.formFields || [])];
                                next[fIdx] = { ...next[fIdx], name: e.target.value };
                                updateCustomBlock(selectedCustom.id, { formFields: next });
                              }}
                            />
                          </div>
                        </div>

                        {fld.type === 'select' && (
                          <div className="admin-field" style={{ marginTop: 8, marginBottom: 0 }}>
                            <label>Opsi Dropdown (pisahkan koma)</label>
                            <input
                              className="admin-input"
                              value={(fld.options || []).join(', ')}
                              onChange={(e) => {
                                const next = [...(selectedCustom.formFields || [])];
                                next[fIdx] = {
                                  ...next[fIdx],
                                  options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                                };
                                updateCustomBlock(selectedCustom.id, { formFields: next });
                              }}
                            />
                          </div>
                        )}

                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', marginTop: 8 }}>
                          <input
                            type="checkbox"
                            checked={Boolean(fld.required)}
                            onChange={(e) => {
                              const next = [...(selectedCustom.formFields || [])];
                              next[fIdx] = { ...next[fIdx], required: e.target.checked };
                              updateCustomBlock(selectedCustom.id, { formFields: next });
                            }}
                          />
                          Wajib diisi
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="admin-field">
                    <label>Teks Tombol Submit Form</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.submitButtonText || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { submitButtonText: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Warna / Gaya Tombol Form</label>
                    <select
                      className="admin-select"
                      value={selectedCustom.buttonStyle || 'gold'}
                      onChange={(e) =>
                        updateCustomBlock(selectedCustom.id, {
                          buttonStyle: e.target.value as CustomBlock['buttonStyle'],
                        })
                      }
                    >
                      <option value="gold">Emas Premium (CTA Utama)</option>
                      <option value="wa_green">Hijau WhatsApp</option>
                      <option value="outline">Garis Emas (Outline)</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Aksi Setelah Form Dikirim</label>
                    <select
                      className="admin-select"
                      value={selectedCustom.afterSubmitAction || 'thankyou_wa'}
                      onChange={(e) =>
                        updateCustomBlock(selectedCustom.id, {
                          afterSubmitAction: e.target.value as CustomBlock['afterSubmitAction'],
                        })
                      }
                    >
                      <option value="thankyou_wa">Tampil Thank-You + Arahkan ke Grup WA</option>
                      <option value="redirect_url">Redirect ke Link Tertentu</option>
                      <option value="show_message">Tampilkan Pesan Saja</option>
                    </select>
                  </div>
                  {selectedCustom.afterSubmitAction === 'redirect_url' && (
                    <div className="admin-field">
                      <label>URL Tujuan Redirect</label>
                      <input
                        className="admin-input"
                        placeholder="https://..."
                        value={selectedCustom.afterSubmitUrl || ''}
                        onChange={(e) => updateCustomBlock(selectedCustom.id, { afterSubmitUrl: e.target.value })}
                      />
                    </div>
                  )}
                  <div className="admin-field">
                    <label>Link Grup WA Khusus Form Ini (Opsional)</label>
                    <input
                      className="admin-input"
                      placeholder="Kosongkan = pakai link Grup WA utama"
                      value={selectedCustom.waGroupUrlOverride || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { waGroupUrlOverride: e.target.value })}
                    />
                  </div>

                  <PixelSettingsEditor
                    label="Pixel pada Tombol Form Ini"
                    pixel={selectedCustom.formButtonPixel}
                    onChange={(px) => updateCustomBlock(selectedCustom.id, { formButtonPixel: px })}
                  />
                </div>
              )}

              {/* 2. BUTTON ONLY EDITOR */}
              {selectedCustom.type === 'button_only' && (
                <div>
                  <div className="admin-field">
                    <label>Teks Tombol</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.buttonText || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { buttonText: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Link Tujuan Tombol (contoh: #register atau https://...)</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.buttonHref || '#register'}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { buttonHref: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Gaya Tombol</label>
                    <select
                      className="admin-select"
                      value={selectedCustom.buttonStyle || 'gold'}
                      onChange={(e) =>
                        updateCustomBlock(selectedCustom.id, {
                          buttonStyle: e.target.value as CustomBlock['buttonStyle'],
                        })
                      }
                    >
                      <option value="gold">Emas Premium</option>
                      <option value="wa_green">Hijau WhatsApp</option>
                      <option value="outline">Garis Emas (Outline)</option>
                    </select>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', marginBottom: 8 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(selectedCustom.buttonFullWidth)}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { buttonFullWidth: e.target.checked })}
                    />
                    Lebar Penuh (Full Width)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', marginBottom: 14 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(selectedCustom.openNewTab)}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { openNewTab: e.target.checked })}
                    />
                    Buka di Tab Baru
                  </label>

                  <PixelSettingsEditor
                    label="Pixel Saat Tombol Ini Diklik"
                    pixel={selectedCustom.buttonPixel}
                    onChange={(px) => updateCustomBlock(selectedCustom.id, { buttonPixel: px })}
                  />
                </div>
              )}

              {/* 3. IMAGE SLIDER EDITOR */}
              {selectedCustom.type === 'image_slider' && (
                <div>
                  <div className="admin-field">
                    <label>Judul Bagian Slider</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.title || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { title: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Efek / Cara Bergeser Gambar</label>
                    <select
                      className="admin-select"
                      value={selectedCustom.sliderEffect || 'slide'}
                      onChange={(e) =>
                        updateCustomBlock(selectedCustom.id, {
                          sliderEffect: e.target.value as CustomBlock['sliderEffect'],
                        })
                      }
                    >
                      <option value="slide">Geser Horizontal (Slide)</option>
                      <option value="fade">Transisi Halus Memudar (Fade)</option>
                      <option value="kenburns">Zoom Dinamis Perlahan (Ken Burns)</option>
                    </select>
                  </div>
                  <div className="admin-grid-2" style={{ gap: 10 }}>
                    <div className="admin-field">
                      <label>Jeda Geser (Detik)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        max="20"
                        className="admin-input"
                        value={selectedCustom.sliderIntervalSec || 3.5}
                        onChange={(e) =>
                          updateCustomBlock(selectedCustom.id, {
                            sliderIntervalSec: parseFloat(e.target.value) || 3.5,
                          })
                        }
                      />
                    </div>
                    <div className="admin-field" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', margin: 0 }}>
                        <input
                          type="checkbox"
                          checked={selectedCustom.sliderAutoplay !== false}
                          onChange={(e) => updateCustomBlock(selectedCustom.id, { sliderAutoplay: e.target.checked })}
                        />
                        Autoplay
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', margin: 0 }}>
                        <input
                          type="checkbox"
                          checked={selectedCustom.sliderShowDots !== false}
                          onChange={(e) => updateCustomBlock(selectedCustom.id, { sliderShowDots: e.target.checked })}
                        />
                        Tampilkan Indikator Titik
                      </label>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="admin-btn-ghost"
                    style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
                    onClick={() => {
                      const cur = selectedCustom.sliderImages || [];
                      updateCustomBlock(selectedCustom.id, {
                        sliderImages: [...cur, { imageUrl: '/images/proof-1.jpg', caption: `Slide ${cur.length + 1}` }],
                      });
                    }}
                  >
                    + Tambah Gambar ke Slider
                  </button>

                  {(selectedCustom.sliderImages || []).map((sImg, sIdx) => (
                    <div key={sIdx} className="admin-subcard">
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <strong style={{ color: 'var(--gold-light)', fontSize: '0.8rem' }}>Gambar #{sIdx + 1}</strong>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          onClick={() => {
                            const next = (selectedCustom.sliderImages || []).filter((_, i) => i !== sIdx);
                            updateCustomBlock(selectedCustom.id, { sliderImages: next });
                          }}
                        >
                          Hapus
                        </button>
                      </div>
                      <div className="admin-field">
                        <label>Upload Gambar</label>
                        <input
                          type="file"
                          accept="image/*"
                          className="admin-input"
                          disabled={uploadingKey === `${selectedCustom.id}-${sIdx}`}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadToSupabase(`${selectedCustom.id}-${sIdx}`, f, (url) => {
                                const next = [...(selectedCustom.sliderImages || [])];
                                next[sIdx] = { ...next[sIdx], imageUrl: url };
                                updateCustomBlock(selectedCustom.id, { sliderImages: next });
                              });
                            }
                          }}
                        />
                      </div>
                      <div className="admin-field" style={{ marginBottom: 0 }}>
                        <label>Caption Gambar</label>
                        <input
                          className="admin-input"
                          value={sImg.caption || ''}
                          onChange={(e) => {
                            const next = [...(selectedCustom.sliderImages || [])];
                            next[sIdx] = { ...next[sIdx], caption: e.target.value };
                            updateCustomBlock(selectedCustom.id, { sliderImages: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. PIXEL TRIGGER BLOCK EDITOR */}
              {selectedCustom.type === 'pixel_trigger' && (
                <div>
                  <div className="admin-field">
                    <label>Nama Penanda Blok Pixel (Di Admin)</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.title || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { title: e.target.value })}
                    />
                  </div>
                  <PixelSettingsEditor
                    label="Konfigurasi Event Pixel (Visit / ViewContent)"
                    pixel={selectedCustom.pixelConfig}
                    onChange={(px) => updateCustomBlock(selectedCustom.id, { pixelConfig: px })}
                  />
                </div>
              )}

              {/* 5. RAW HTML EDITOR */}
              {selectedCustom.type === 'raw_html' && (
                <div>
                  <div className="admin-field">
                    <label>Judul Opsional di Atas HTML</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.title || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { title: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Tempel / Tulis Kode HTML Anda</label>
                    <textarea
                      className="admin-textarea"
                      style={{ minHeight: 220, fontFamily: 'monospace', fontSize: '0.8rem' }}
                      placeholder="<div>Kode HTML Anda di sini...</div>"
                      value={selectedCustom.rawHtml || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { rawHtml: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {/* 6. OTHER BLOCKS (TEXT, IMAGE, VIDEO, CTA BANNER, TESTIMONIAL, CHECKLIST, COUNTDOWN, SPACER) */}
              {!['custom_form', 'button_only', 'image_slider', 'pixel_trigger', 'raw_html'].includes(
                selectedCustom.type
              ) && (
                <div>
                  {(selectedCustom.type === 'text' || selectedCustom.type === 'checklist') && (
                    <div className="admin-field">
                      <label>Perataan Teks</label>
                      <select
                        className="admin-select"
                        value={selectedCustom.align || 'left'}
                        onChange={(e) =>
                          updateCustomBlock(selectedCustom.id, { align: e.target.value as 'left' | 'center' })
                        }
                      >
                        <option value="left">Rata Kiri</option>
                        <option value="center">Rata Tengah</option>
                      </select>
                    </div>
                  )}

                  {selectedCustom.type !== 'spacer' &&
                    selectedCustom.type !== 'testimonial' &&
                    selectedCustom.type !== 'countdown' && (
                      <>
                        {selectedCustom.type !== 'image' && (
                          <div className="admin-field">
                            <label>Eyebrow</label>
                            <input
                              className="admin-input"
                              value={selectedCustom.eyebrow || ''}
                              onChange={(e) => updateCustomBlock(selectedCustom.id, { eyebrow: e.target.value })}
                            />
                          </div>
                        )}
                        <div className="admin-field">
                          <label>Judul Blok</label>
                          <input
                            className="admin-input"
                            value={selectedCustom.title || ''}
                            onChange={(e) => updateCustomBlock(selectedCustom.id, { title: e.target.value })}
                          />
                        </div>
                      </>
                    )}

                  {(selectedCustom.type === 'text' ||
                    selectedCustom.type === 'cta_banner' ||
                    selectedCustom.type === 'testimonial') && (
                    <div className="admin-field">
                      <label>{selectedCustom.type === 'testimonial' ? 'Kutipan Testimoni' : 'Isi Paragraf'}</label>
                      <textarea
                        className="admin-textarea"
                        style={{ minHeight: 100 }}
                        value={selectedCustom.body || ''}
                        onChange={(e) => updateCustomBlock(selectedCustom.id, { body: e.target.value })}
                      />
                    </div>
                  )}

                  {(selectedCustom.type === 'image' || selectedCustom.type === 'testimonial') && (
                    <div className="admin-field">
                      <label>Upload Gambar</label>
                      <input
                        type="file"
                        accept="image/*"
                        className="admin-input"
                        disabled={uploadingKey === selectedCustom.id}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadToSupabase(selectedCustom.id, f, (url) =>
                              updateCustomBlock(selectedCustom.id, { imageUrl: url })
                            );
                          }
                        }}
                      />
                    </div>
                  )}

                  {selectedCustom.type === 'video' && (
                    <div className="admin-field">
                      <label>Link Video YouTube</label>
                      <input
                        className="admin-input"
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={selectedCustom.videoUrl || ''}
                        onChange={(e) => updateCustomBlock(selectedCustom.id, { videoUrl: e.target.value })}
                      />
                    </div>
                  )}

                  {selectedCustom.type === 'testimonial' && (
                    <>
                      <div className="admin-field">
                        <label>Nama Mitra</label>
                        <input
                          className="admin-input"
                          value={selectedCustom.authorName || ''}
                          onChange={(e) => updateCustomBlock(selectedCustom.id, { authorName: e.target.value })}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Profesi / Kota</label>
                        <input
                          className="admin-input"
                          value={selectedCustom.authorRole || ''}
                          onChange={(e) => updateCustomBlock(selectedCustom.id, { authorRole: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  {selectedCustom.type === 'checklist' && (
                    <div className="admin-field">
                      <label>Poin Checklist (1 baris = 1 poin)</label>
                      <textarea
                        className="admin-textarea"
                        style={{ minHeight: 120 }}
                        value={(selectedCustom.items || []).join('\n')}
                        onChange={(e) =>
                          updateCustomBlock(selectedCustom.id, {
                            items: e.target.value.split('\n'),
                          })
                        }
                      />
                    </div>
                  )}

                  {selectedCustom.type === 'countdown' && (
                    <>
                      <div className="admin-field">
                        <label>Teks Timer</label>
                        <input
                          className="admin-input"
                          value={selectedCustom.countdownLabel || ''}
                          onChange={(e) => updateCustomBlock(selectedCustom.id, { countdownLabel: e.target.value })}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Durasi (Menit)</label>
                        <input
                          type="number"
                          min={1}
                          className="admin-input"
                          value={selectedCustom.countdownMinutes || 30}
                          onChange={(e) =>
                            updateCustomBlock(selectedCustom.id, {
                              countdownMinutes: parseInt(e.target.value, 10) || 15,
                            })
                          }
                        />
                      </div>
                    </>
                  )}

                  {(selectedCustom.type === 'cta_banner' || selectedCustom.type === 'countdown') && (
                    <>
                      <div className="admin-field">
                        <label>Teks Tombol</label>
                        <input
                          className="admin-input"
                          value={selectedCustom.buttonText || ''}
                          onChange={(e) => updateCustomBlock(selectedCustom.id, { buttonText: e.target.value })}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Link Tujuan Tombol</label>
                        <input
                          className="admin-input"
                          value={selectedCustom.buttonHref || '#register'}
                          onChange={(e) => updateCustomBlock(selectedCustom.id, { buttonHref: e.target.value })}
                        />
                      </div>
                      <PixelSettingsEditor
                        label="Pixel Tombol"
                        pixel={selectedCustom.buttonPixel}
                        onChange={(px) => updateCustomBlock(selectedCustom.id, { buttonPixel: px })}
                      />
                    </>
                  )}

                  {selectedCustom.type === 'spacer' && (
                    <div className="admin-field">
                      <label>Tinggi Spasi (px): {selectedCustom.height || 24}px</label>
                      <input
                        type="range"
                        min={8}
                        max={96}
                        value={selectedCustom.height || 24}
                        onChange={(e) =>
                          updateCustomBlock(selectedCustom.id, { height: parseInt(e.target.value, 10) })
                        }
                        style={{ width: '100%' }}
                      />
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                className="admin-btn-danger"
                style={{ width: '100%', padding: '10px', marginTop: 14 }}
                onClick={() => deleteCustomBlock(selectedCustom.id)}
              >
                🗑️ Hapus Blok Ini
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ==================== RIGHT LIVE PREVIEW ==================== */}
      <section className="vb-preview-pane">
        <div className="vb-preview-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              className={`admin-tab ${device === 'desktop' ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '0.76rem' }}
              onClick={() => setDevice('desktop')}
            >
              🖥️ Desktop
            </button>
            <button
              className={`admin-tab ${device === 'mobile' ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '0.76rem' }}
              onClick={() => setDevice('mobile')}
            >
              📱 Mobile (HP)
            </button>
            <span style={{ fontSize: '0.75rem', color: '#8fa1a8', marginLeft: 6 }}>
              {content.lpName ? `Preview: ${content.lpName}` : 'Live Preview'}
            </span>
          </div>
          <button
            className="admin-btn"
            style={{ padding: '7px 14px', fontSize: '0.78rem' }}
            onClick={onSave}
            disabled={saving}
          >
            {saving ? 'Menyimpan...' : '💾 Publish Perubahan'}
          </button>
        </div>

        <div className="vb-preview-scroll">
          <div className={`vb-preview-canvas ${device === 'mobile' ? 'mobile-view' : ''}`}>
            <LandingPageClient
              content={content}
              tracking={tracking}
              previewMode={true}
              activeSectionId={selectedId}
              onSelectSection={(secId) => setSelectedId(secId)}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
