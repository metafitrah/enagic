'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEFAULT_CONTENT, DEFAULT_TRACKING } from '@/lib/defaultConfig';
import { LPContent, TrackingConfig, LeadRecord } from '@/lib/types';
import VisualBuilder from '@/components/VisualBuilder';

const STATUS_OPTIONS = ['Baru', 'Di Grup WA', 'Mentoring', 'Follow-Up', 'Closing', 'Dingin'];

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<'editor' | 'overview' | 'leads' | 'tracking'>('editor');
  const [content, setContent] = useState<LPContent>(DEFAULT_CONTENT);
  const [tracking, setTracking] = useState<TrackingConfig>(DEFAULT_TRACKING);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [events, setEvents] = useState<{ event_type: string; utm_source: string; utm_campaign: string }[]>([]);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [adSpend, setAdSpend] = useState<string>('500000');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAllData = async () => {
    if (!supabase) return;
    const [settingsRes, leadsRes, eventsRes] = await Promise.all([
      supabase.from('site_settings').select('content, tracking').eq('id', 'default').maybeSingle(),
      supabase.from('leads').select('*').order('created_at', { ascending: false }),
      supabase.from('funnel_events').select('event_type, utm_source, utm_campaign'),
    ]);

    if (settingsRes.data?.content && Object.keys(settingsRes.data.content).length > 0) {
      setContent({ ...DEFAULT_CONTENT, ...settingsRes.data.content });
    }
    if (settingsRes.data?.tracking && Object.keys(settingsRes.data.tracking).length > 0) {
      setTracking({ ...DEFAULT_TRACKING, ...settingsRes.data.tracking });
    }
    if (leadsRes.data) setLeads(leadsRes.data as LeadRecord[]);
    if (eventsRes.data) setEvents(eventsRes.data);
  };

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email) {
        setUserEmail(data.session.user.email);
        loadAllData();
      }
      setAuthChecked(true);
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoggingIn(true);
    setLoginError('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoggingIn(false);
    if (error) {
      setLoginError(error.message);
      return;
    }
    setUserEmail(data.user?.email || email);
    loadAllData();
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
  };

  const handleSaveSettings = async () => {
    if (!supabase) return;
    setSaving(true);
    const { error } = await supabase.from('site_settings').upsert({
      id: 'default',
      content,
      tracking,
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) {
      showToast('Gagal menyimpan: ' + error.message);
    } else {
      showToast('✓ Semua perubahan Landing Page & Pixel berhasil dipublish!');
    }
  };

  const handleUpdateLead = async (id: string, patch: Partial<LeadRecord>) => {
    if (!supabase) return;
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    const { error } = await supabase.from('leads').update(patch).eq('id', id);
    if (error) showToast('Gagal update lead: ' + error.message);
    else showToast('✓ Status lead diperbarui');
  };

  const handleDeleteLead = async (id: string) => {
    if (!supabase) return;
    if (!confirm('Hapus data lead ini?')) return;
    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (!error) {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      showToast('✓ Lead dihapus');
    }
  };

  const buildWaLink = (lead: LeadRecord, templateMsg: string) => {
    const cleanPhone = lead.wa_number.replace(/\D/g, '').replace(/^0/, '62');
    const msg = templateMsg
      .replace(/\{nama\}/gi, lead.full_name)
      .replace(/\{alasan\}/gi, lead.obstacle || '-')
      .replace(/\{profesi\}/gi, lead.profession || '-')
      .replace(/\{grup\}/gi, tracking.waGroupUrl || '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  const handleExportCsv = () => {
    const headers = [
      'Tanggal',
      'Nama',
      'WhatsApp',
      'Profesi',
      'Alasan',
      'Status',
      'Catatan',
      'UTM Source',
      'UTM Campaign',
      'UTM Content',
    ];
    const rows = leads.map((l) => [
      new Date(l.created_at).toLocaleString('id-ID'),
      l.full_name,
      l.wa_number,
      l.profession,
      l.obstacle,
      l.status,
      l.notes || '',
      l.utm_source || '',
      l.utm_campaign || '',
      l.utm_content || '',
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-ibc-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const pageViews = events.filter((e) => e.event_type === 'page_view').length;
    const waClicks = events.filter((e) => e.event_type === 'wa_join_click').length;
    const totalLeads = leads.length;
    const closingCount = leads.filter((l) => l.status === 'Closing').length;
    const lpConv = pageViews > 0 ? ((totalLeads / pageViews) * 100).toFixed(1) : '0.0';
    const waJoinRate = totalLeads > 0 ? ((waClicks / totalLeads) * 100).toFixed(1) : '0.0';
    const spendNum = parseFloat(adSpend.replace(/\D/g, '')) || 0;
    const cpl = totalLeads > 0 ? Math.round(spendNum / totalLeads) : 0;
    return { pageViews, waClicks, totalLeads, closingCount, lpConv, waJoinRate, cpl };
  }, [events, leads, adSpend]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchStatus = statusFilter === 'Semua' || l.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchQ =
        !q ||
        l.full_name.toLowerCase().includes(q) ||
        l.wa_number.toLowerCase().includes(q) ||
        (l.utm_campaign || '').toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [leads, statusFilter, searchQuery]);

  if (!isSupabaseConfigured) {
    return (
      <div className="admin-login-wrap">
        <div className="admin-login-box">
          <h2 style={{ color: '#fff', marginBottom: 10 }}>Supabase Belum Terhubung</h2>
          <p style={{ color: '#9fb3bd', fontSize: '0.9rem', lineHeight: 1.6 }}>
            Tambahkan <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di
            Environment Variables Vercel lalu klik Redeploy.
          </p>
        </div>
      </div>
    );
  }

  if (!authChecked) {
    return <div className="admin-login-wrap">Memuat Dashboard...</div>;
  }

  if (!userEmail) {
    return (
      <div className="admin-login-wrap">
        <div className="admin-login-box">
          <div style={{ marginBottom: 20 }}>
            <span className="section-eyebrow" style={{ marginBottom: 6 }}>IBC ADMIN PANEL</span>
            <h2 style={{ color: '#fff', fontSize: '1.5rem' }}>Login Dashboard Admin</h2>
            <p style={{ color: '#8fa1a8', fontSize: '0.86rem', marginTop: 4 }}>
              Masuk dengan akun Admin Supabase untuk edit visual LP, Pixel, dan kelola Leads.
            </p>
          </div>
          <form onSubmit={handleLogin}>
            <div className="admin-field">
              <label>Email Admin</label>
              <input
                type="email"
                className="admin-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@domainanda.com"
              />
            </div>
            <div className="admin-field">
              <label>Password</label>
              <input
                type="password"
                className="admin-input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {loginError && (
              <p style={{ color: '#fca5a5', fontSize: '0.82rem', marginBottom: 12 }}>{loginError}</p>
            )}
            <button type="submit" className="admin-btn" style={{ width: '100%' }} disabled={loggingIn}>
              {loggingIn ? 'Masuk...' : 'Masuk ke Dashboard ↗'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-brand">
          <div className="logo-badge">IBC</div>
          <div>
            <h1>IBC Visual Builder & CRM</h1>
            <span>{userEmail}</span>
          </div>
        </div>

        <div className="admin-tabs">
          <button
            className={`admin-tab ${activeTab === 'editor' ? 'active' : ''}`}
            onClick={() => setActiveTab('editor')}
          >
            ✏️ Visual Builder LP
          </button>
          <button
            className={`admin-tab ${activeTab === 'leads' ? 'active' : ''}`}
            onClick={() => setActiveTab('leads')}
          >
            👥 Leads & Follow-Up ({leads.length})
          </button>
          <button
            className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview Funnel
          </button>
          <button
            className={`admin-tab ${activeTab === 'tracking' ? 'active' : ''}`}
            onClick={() => setActiveTab('tracking')}
          >
            🎯 Pixel, WA & Template
          </button>
        </div>

        <div className="admin-actions">
          <a href="/" target="_blank" rel="noopener noreferrer" className="admin-btn-ghost">
            Lihat LP Live ↗
          </a>
          {(activeTab === 'editor' || activeTab === 'tracking') && (
            <button className="admin-btn" onClick={handleSaveSettings} disabled={saving}>
              {saving ? 'Menyimpan...' : '💾 Simpan Semua'}
            </button>
          )}
          <button className="admin-btn-ghost" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </header>

      {/* ==================== TAB: SPLIT-SCREEN VISUAL BUILDER ==================== */}
      {activeTab === 'editor' && (
        <VisualBuilder
          content={content}
          tracking={tracking}
          setContent={setContent}
          onSave={handleSaveSettings}
          saving={saving}
          showToast={showToast}
        />
      )}

      {/* ==================== OTHER TABS (CONTAINED) ==================== */}
      {activeTab !== 'editor' && (
        <main className="admin-container">
          {activeTab === 'overview' && (
            <div>
              <div className="admin-grid-4">
                <div className="admin-card">
                  <div className="stat-label">Total Page Views</div>
                  <div className="stat-val">{stats.pageViews}</div>
                  <div className="stat-sub">Pengunjung halaman LP</div>
                </div>
                <div className="admin-card">
                  <div className="stat-label">Total Leads Masuk</div>
                  <div className="stat-val">{stats.totalLeads}</div>
                  <div className="stat-sub">LP Conversion Rate: {stats.lpConv}%</div>
                </div>
                <div className="admin-card">
                  <div className="stat-label">Klik Masuk Grup WA</div>
                  <div className="stat-val">{stats.waClicks}</div>
                  <div className="stat-sub">WA Join Rate: {stats.waJoinRate}%</div>
                </div>
                <div className="admin-card">
                  <div className="stat-label">Status Closing</div>
                  <div className="stat-val">{stats.closingCount}</div>
                  <div className="stat-sub">Prospek berstatus Closing</div>
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="admin-card">
                  <h2>Kalkulator Cost Per Lead (CPL)</h2>
                  <div className="admin-field">
                    <label>Masukkan Total Biaya Iklan (Rp)</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={adSpend}
                      onChange={(e) => setAdSpend(e.target.value)}
                      placeholder="Contoh: 500000"
                    />
                  </div>
                  <div className="admin-subcard">
                    <div className="stat-label">Estimasi Biaya Per Lead (CPL)</div>
                    <div className="stat-val">Rp {stats.cpl.toLocaleString('id-ID')}</div>
                    <div className="stat-sub">Dihitung otomatis dari {stats.totalLeads} total leads masuk.</div>
                  </div>
                </div>

                <div className="admin-card">
                  <h2>Ringkasan Pipeline Prospek</h2>
                  {STATUS_OPTIONS.map((st) => {
                    const cnt = leads.filter((l) => l.status === st).length;
                    return (
                      <div
                        key={st}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '8px 0',
                          borderBottom: '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        <span>{st}</span>
                        <strong style={{ color: 'var(--gold-light)' }}>{cnt}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'leads' && (
            <div className="admin-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <h2 style={{ margin: 0 }}>Database Leads & 1-Klik Follow-Up WA</h2>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    className="admin-input"
                    style={{ width: 220 }}
                    placeholder="Cari nama / WA / UTM..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <select
                    className="admin-select"
                    style={{ width: 150 }}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="Semua">Semua Status</option>
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button className="admin-btn-ghost" onClick={loadAllData}>
                    🔄 Refresh
                  </button>
                  <button className="admin-btn" onClick={handleExportCsv}>
                    📥 Export CSV
                  </button>
                </div>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Waktu</th>
                      <th>Prospek</th>
                      <th>Profesi & Alasan</th>
                      <th>UTM Iklan</th>
                      <th>Status & Catatan</th>
                      <th>1-Klik Follow-Up WA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: '#8fa1a8', padding: 30 }}>
                          Belum ada data leads yang cocok.
                        </td>
                      </tr>
                    ) : (
                      filteredLeads.map((lead) => (
                        <tr key={lead.id}>
                          <td style={{ whiteSpace: 'nowrap', color: '#8fa1a8', fontSize: '0.78rem' }}>
                            {new Date(lead.created_at).toLocaleString('id-ID')}
                          </td>
                          <td>
                            <strong>{lead.full_name}</strong>
                            <div style={{ color: 'var(--gold-light)', fontSize: '0.8rem' }}>{lead.wa_number}</div>
                          </td>
                          <td>
                            <div>{lead.profession}</div>
                            <div style={{ color: '#8fa1a8', fontSize: '0.78rem' }}>{lead.obstacle}</div>
                          </td>
                          <td style={{ fontSize: '0.76rem', color: '#9bb0b9' }}>
                            {lead.utm_source || lead.utm_campaign ? (
                              <>
                                <div>Src: {lead.utm_source || '-'}</div>
                                <div>Cmp: {lead.utm_campaign || '-'}</div>
                                <div>Cnt: {lead.utm_content || '-'}</div>
                              </>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td style={{ minWidth: 180 }}>
                            <select
                              className="admin-select"
                              style={{ padding: '6px 8px', marginBottom: 6, fontSize: '0.8rem' }}
                              value={lead.status}
                              onChange={(e) => handleUpdateLead(lead.id, { status: e.target.value })}
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <input
                              type="text"
                              className="admin-input"
                              style={{ padding: '6px 8px', fontSize: '0.78rem' }}
                              placeholder="Catatan CS..."
                              defaultValue={lead.notes || ''}
                              onBlur={(e) => {
                                if (e.target.value !== (lead.notes || '')) {
                                  handleUpdateLead(lead.id, { notes: e.target.value });
                                }
                              }}
                            />
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              {tracking.followUpTemplates.map((tpl, idx) => (
                                <a
                                  key={idx}
                                  href={buildWaLink(lead, tpl.message)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-btn-wa"
                                >
                                  💬 {tpl.label}
                                </a>
                              ))}
                              <button
                                className="admin-btn-danger"
                                onClick={() => handleDeleteLead(lead.id)}
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'tracking' && (
            <div>
              <div className="admin-card">
                <h2>Pengaturan Grup WhatsApp & Admin</h2>
                <div className="admin-grid-2">
                  <div className="admin-field">
                    <label>Link Undangan Grup WA Eksklusif</label>
                    <input
                      className="admin-input"
                      value={tracking.waGroupUrl}
                      onChange={(e) => setTracking({ ...tracking, waGroupUrl: e.target.value })}
                      placeholder="https://chat.whatsapp.com/..."
                    />
                  </div>
                  <div className="admin-field">
                    <label>Nomor WhatsApp Admin (Format 628...)</label>
                    <input
                      className="admin-input"
                      value={tracking.adminWhatsapp}
                      onChange={(e) => setTracking({ ...tracking, adminWhatsapp: e.target.value })}
                      placeholder="6281234567890"
                    />
                  </div>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={tracking.autoRedirectGroup}
                    onChange={(e) => setTracking({ ...tracking, autoRedirectGroup: e.target.checked })}
                  />
                  Otomatis buka link Grup WA 0,9 detik setelah prospek isi formulir
                </label>
              </div>

              <div className="admin-card">
                <h2>Pengaturan Pixel & Conversions API (Iklan)</h2>
                <div className="admin-grid-2">
                  <div className="admin-field">
                    <label>Meta (Facebook/IG) Pixel ID</label>
                    <input
                      className="admin-input"
                      value={tracking.metaPixelId}
                      onChange={(e) => setTracking({ ...tracking, metaPixelId: e.target.value })}
                      placeholder="Contoh: 123456789012345"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Meta Conversions API (CAPI) Access Token (Opsional)</label>
                    <input
                      className="admin-input"
                      value={tracking.metaCapiToken}
                      onChange={(e) => setTracking({ ...tracking, metaCapiToken: e.target.value })}
                      placeholder="EAAG..."
                    />
                  </div>
                  <div className="admin-field">
                    <label>TikTok Pixel ID (Opsional)</label>
                    <input
                      className="admin-input"
                      value={tracking.tiktokPixelId}
                      onChange={(e) => setTracking({ ...tracking, tiktokPixelId: e.target.value })}
                      placeholder="Contoh: CXXXXXXXXX"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Google Analytics 4 (GA4) Measurement ID (Opsional)</label>
                    <input
                      className="admin-input"
                      value={tracking.ga4Id}
                      onChange={(e) => setTracking({ ...tracking, ga4Id: e.target.value })}
                      placeholder="Contoh: G-XXXXXXXXXX"
                    />
                  </div>
                </div>
              </div>

              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h2 style={{ margin: 0 }}>Template 1-Klik Follow-Up WhatsApp</h2>
                  <button
                    className="admin-btn-ghost"
                    onClick={() =>
                      setTracking({
                        ...tracking,
                        followUpTemplates: [
                          ...tracking.followUpTemplates,
                          { label: 'Template Baru', message: 'Halo Kak {nama}, ...' },
                        ],
                      })
                    }
                  >
                    + Tambah Template
                  </button>
                </div>
                <p style={{ color: '#8fa1a8', fontSize: '0.82rem', marginBottom: 14 }}>
                  Gunakan variabel otomatis: <code>{'{nama}'}</code>, <code>{'{profesi}'}</code>,{' '}
                  <code>{'{alasan}'}</code>, dan <code>{'{grup}'}</code>.
                </p>
                {tracking.followUpTemplates.map((tpl, i) => (
                  <div key={i} className="admin-subcard">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <h3>Template #{i + 1}</h3>
                      <button
                        className="admin-btn-danger"
                        onClick={() =>
                          setTracking({
                            ...tracking,
                            followUpTemplates: tracking.followUpTemplates.filter((_, idx) => idx !== i),
                          })
                        }
                      >
                        Hapus
                      </button>
                    </div>
                    <div className="admin-field">
                      <label>Nama Tombol</label>
                      <input
                        className="admin-input"
                        value={tpl.label}
                        onChange={(e) => {
                          const arr = [...tracking.followUpTemplates];
                          arr[i] = { ...arr[i], label: e.target.value };
                          setTracking({ ...tracking, followUpTemplates: arr });
                        }}
                      />
                    </div>
                    <div className="admin-field" style={{ marginBottom: 0 }}>
                      <label>Isi Pesan WhatsApp</label>
                      <textarea
                        className="admin-textarea"
                        value={tpl.message}
                        onChange={(e) => {
                          const arr = [...tracking.followUpTemplates];
                          arr[i] = { ...arr[i], message: e.target.value };
                          setTracking({ ...tracking, followUpTemplates: arr });
                        }}
                      />
                    </div>
                  </div>
                ))}
                <button className="admin-btn" onClick={handleSaveSettings} disabled={saving}>
                  {saving ? 'Menyimpan...' : '💾 Simpan Semua Pengaturan'}
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {toast && <div className="admin-toast">{toast}</div>}
    </div>
  );
}
