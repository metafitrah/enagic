'use client';

import React, { useState } from 'react';
import { CustomBlock, CustomBlockType, LPContent, TrackingConfig } from '@/lib/types';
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
  { type: 'text', icon: '📝', label: 'Tulisan / Cerita' },
  { type: 'image', icon: '🖼️', label: 'Gambar / Poster' },
  { type: 'video', icon: '🎬', label: 'Video YouTube' },
  { type: 'cta_banner', icon: '🚀', label: 'Banner Tombol CTA' },
  { type: 'testimonial', icon: '💬', label: 'Kutipan Testimoni' },
  { type: 'checklist', icon: '✅', label: 'Daftar Checklist' },
  { type: 'countdown', icon: '⏳', label: 'Timer Urgensi' },
  { type: 'spacer', icon: '➖', label: 'Garis / Spasi' },
];

function createDefaultBlock(type: CustomBlockType): CustomBlock {
  const id = `custom-${Date.now()}`;
  switch (type) {
    case 'text':
      return {
        id,
        type,
        theme: 'dark',
        align: 'left',
        eyebrow: '✦ INFO PENTING',
        title: 'Judul Bagian Baru Anda',
        body: 'Tulis cerita, penjelasan tambahan, atau penawaran khusus Anda di sini. Perubahan langsung tampil di layar kanan.',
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

  const addCustomBlock = (type: CustomBlockType) => {
    const newBlock = createDefaultBlock(type);
    const nextOrder = [...order];
    // Insert right before 'closing' if closing exists, else at end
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
    showToast('✓ Blok baru ditambahkan! Geser posisinya sesuka Anda.');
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
    showToast('✓ Gambar terupload! Klik "Simpan Semua" untuk publish.');
  };

  const getSectionLabel = (secId: string) => {
    if (BUILTIN_SECTION_LABELS[secId]) {
      return `${BUILTIN_SECTION_LABELS[secId].icon} ${BUILTIN_SECTION_LABELS[secId].name}`;
    }
    const cb = customBlocks.find((b) => b.id === secId);
    if (cb) {
      const meta = BLOCK_TEMPLATES.find((t) => t.type === cb.type);
      return `${meta?.icon || '🧩'} ${cb.title || meta?.label || 'Blok Custom'}`;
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
          {/* OUTLINE MODE */}
          {!selectedId && (
            <>
              {showAddPalette && (
                <div className="admin-subcard" style={{ borderColor: 'rgba(201,158,83,0.45)', marginBottom: 14 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gold-light)' }}>
                    Pilih Blok yang Ingin Ditambahkan:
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

              <div style={{ fontSize: '0.72rem', color: '#8fa1a8', margin: '10px 2px 8px', fontWeight: 700 }}>
                DRAG (⋮⋮) ATAU KLIK PANAH ↑ ↓ UNTUK GESER URUTAN:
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

          {/* ==================== SECTION EDITORS ==================== */}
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
              <div className="admin-subcard">
                <div className="admin-field">
                  <label>Badge Atas — Nilai</label>
                  <input
                    className="admin-input"
                    value={content.heroBadgeTopValue}
                    onChange={(e) => setContent({ ...content, heroBadgeTopValue: e.target.value })}
                  />
                </div>
                <div className="admin-field" style={{ marginBottom: 0 }}>
                  <label>Badge Bawah — Nilai</label>
                  <input
                    className="admin-input"
                    value={content.heroBadgeBottomValue}
                    onChange={(e) => setContent({ ...content, heroBadgeBottomValue: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {selectedId === 'pain' && (
            <div>
              <div className="admin-field">
                <label>Eyebrow</label>
                <input
                  className="admin-input"
                  value={content.painEyebrow}
                  onChange={(e) => setContent({ ...content, painEyebrow: e.target.value })}
                />
              </div>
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
                    <label>Label #{i + 1}</label>
                    <input
                      className="admin-input"
                      value={card.num}
                      onChange={(e) => {
                        const arr = [...content.painCards];
                        arr[i] = { ...arr[i], num: e.target.value };
                        setContent({ ...content, painCards: arr });
                      }}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Judul</label>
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
              <div className="admin-field">
                <label>Sub-Judul</label>
                <textarea
                  className="admin-textarea"
                  value={content.solutionSubhead}
                  onChange={(e) => setContent({ ...content, solutionSubhead: e.target.value })}
                />
              </div>
              {content.benefits.map((b, i) => (
                <div key={i} className="admin-subcard">
                  <div className="admin-field">
                    <label>Tag #{i + 1}</label>
                    <input
                      className="admin-input"
                      value={b.tag}
                      onChange={(e) => {
                        const arr = [...content.benefits];
                        arr[i] = { ...arr[i], tag: e.target.value };
                        setContent({ ...content, benefits: arr });
                      }}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Judul</label>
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
              <div className="admin-field">
                <label>Highlight</label>
                <input
                  className="admin-input"
                  value={content.proofTitleHighlight}
                  onChange={(e) => setContent({ ...content, proofTitleHighlight: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Sub-Judul</label>
                <textarea
                  className="admin-textarea"
                  value={content.proofSubhead}
                  onChange={(e) => setContent({ ...content, proofSubhead: e.target.value })}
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
                    <strong style={{ color: 'var(--gold-light)', fontSize: '0.82rem' }}>
                      Kartu #{i + 1}
                    </strong>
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
                  <div className="admin-field">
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
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Profesi</label>
                    <input
                      className="admin-input"
                      value={card.role}
                      onChange={(e) => {
                        const arr = [...content.proofCards];
                        arr[i] = { ...arr[i], role: e.target.value };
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <strong style={{ color: 'var(--gold-light)', fontSize: '0.8rem' }}>FAQ #{i + 1}</strong>
                    <button
                      className="admin-btn-danger"
                      onClick={() =>
                        setContent({ ...content, faqs: content.faqs.filter((_, idx) => idx !== i) })
                      }
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="admin-field">
                    <label>Pertanyaan</label>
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
                <label>Highlight Emas</label>
                <input
                  className="admin-input"
                  value={content.closingTitleHighlight}
                  onChange={(e) => setContent({ ...content, closingTitleHighlight: e.target.value })}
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
                <label>Teks Jaminan (Risk Reversal)</label>
                <input
                  className="admin-input"
                  value={content.riskReversalText}
                  onChange={(e) => setContent({ ...content, riskReversalText: e.target.value })}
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

          {/* ==================== CUSTOM BLOCK EDITOR ==================== */}
          {selectedCustom && (
            <div>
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

              {selectedCustom.type !== 'spacer' && selectedCustom.type !== 'testimonial' && selectedCustom.type !== 'countdown' && (
                <>
                  {selectedCustom.type !== 'image' && (
                    <div className="admin-field">
                      <label>Eyebrow / Label Kecil</label>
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
                  <label>{selectedCustom.type === 'testimonial' ? 'Isi Kutipan Testimoni' : 'Isi Paragraf'}</label>
                  <textarea
                    className="admin-textarea"
                    style={{ minHeight: 110 }}
                    value={selectedCustom.body || ''}
                    onChange={(e) => updateCustomBlock(selectedCustom.id, { body: e.target.value })}
                  />
                </div>
              )}

              {(selectedCustom.type === 'image' || selectedCustom.type === 'testimonial') && (
                <div className="admin-field">
                  <label>
                    {selectedCustom.type === 'image' ? 'Upload Gambar / Poster' : 'Upload Foto Profil (Opsional)'}
                  </label>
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
                  {uploadingKey === selectedCustom.id && <small>Mengupload gambar...</small>}
                </div>
              )}

              {selectedCustom.type === 'image' && (
                <div className="admin-field">
                  <label>Caption Bawah Gambar</label>
                  <input
                    className="admin-input"
                    value={selectedCustom.caption || ''}
                    onChange={(e) => updateCustomBlock(selectedCustom.id, { caption: e.target.value })}
                  />
                </div>
              )}

              {selectedCustom.type === 'video' && (
                <div className="admin-field">
                  <label>Link Video YouTube (Watch / Shorts / youtu.be)</label>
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
                    <label>Nama Pemberi Testimoni</label>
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
                  <label>Daftar Poin (1 baris = 1 poin centang)</label>
                  <textarea
                    className="admin-textarea"
                    style={{ minHeight: 130 }}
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
                    <label>Teks Urgensi Timer</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.countdownLabel || ''}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { countdownLabel: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Durasi Hitung Mundur (Menit)</label>
                    <input
                      type="number"
                      min={1}
                      max={1440}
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
                    <label>Link Tujuan Tombol (Default: #register)</label>
                    <input
                      className="admin-input"
                      value={selectedCustom.buttonHref || '#register'}
                      onChange={(e) => updateCustomBlock(selectedCustom.id, { buttonHref: e.target.value })}
                    />
                  </div>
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

              <button
                className="admin-btn-danger"
                style={{ width: '100%', padding: '10px', marginTop: 12 }}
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
              Klik bagian mana pun di preview untuk langsung mengedit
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
