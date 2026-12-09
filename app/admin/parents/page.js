'use client';
import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { mockInquiries, statusColors } from '@/lib/mock-data';

const STAGES = ['submitted', 'reviewing', 'matching', 'recommendations_sent', 'tours_scheduled', 'tours_completed', 'deciding', 'enrolled', 'paused', 'closed'];

export default function ParentCRM() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = mockInquiries.filter(inq => {
    if (statusFilter && inq.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const match = (inq.guest_name || '').toLowerCase().includes(q)
        || (inq.guest_email || '').toLowerCase().includes(q)
        || (inq.zip_code || '').includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <AdminLayout title="Parent CRM">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="form-input" placeholder="Search by name, email, or ZIP..." style={{ width: 280 }} value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ width: 180 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {STAGES.map(s => <option key={s} value={s}>{statusColors[s]?.label}</option>)}
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Parent</th><th>Contact</th><th>Children</th><th>Location</th><th>Status</th><th>Source</th><th>Assigned</th><th>Date</th></tr>
          </thead>
          <tbody>
            {filtered.map(inq => {
              const sc = statusColors[inq.status] || statusColors.submitted;
              return (
                <tr key={inq.id} style={{ cursor: 'pointer' }}>
                  <td><strong>{inq.guest_name}</strong></td>
                  <td style={{ fontSize: 13 }}><div>{inq.guest_email}</div><div style={{ color: 'var(--text-muted)' }}>{inq.guest_phone}</div></td>
                  <td>{inq.children?.map((c, i) => <div key={i} style={{ fontSize: 13 }}>{c.name || `Child ${i+1}`} ({c.age_months}mo)</div>)}</td>
                  <td>{inq.zip_code}</td>
                  <td><span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span></td>
                  <td style={{ fontSize: 13 }}>{inq.lead_source}</td>
                  <td style={{ fontSize: 13 }}>{inq.assigned_agent || '—'}</td>
                  <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{new Date(inq.created_at).toLocaleDateString()}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No inquiries match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <h3 style={{ fontSize: 16, marginTop: 32, marginBottom: 16 }}>Pipeline View</h3>
      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 16 }}>
        {['submitted', 'matching', 'tours_scheduled', 'enrolled'].map(stage => {
          const sc = statusColors[stage];
          const items = filtered.filter(i => i.status === stage);
          return (
            <div key={stage} style={{ minWidth: 240, flex: '0 0 240px', background: '#fff', borderRadius: 16, border: '1px solid var(--border)', padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{items.length}</span>
              </div>
              {items.map(inq => (
                <div key={inq.id} style={{ background: 'var(--bg)', borderRadius: 12, padding: 12, marginBottom: 8, fontSize: 13 }}>
                  <div style={{ fontWeight: 600 }}>{inq.guest_name}</div>
                  <div style={{ color: 'var(--text-muted)' }}>{inq.zip_code} · {inq.children?.[0]?.age_months}mo</div>
                </div>
              ))}
              {items.length === 0 && <div style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No inquiries</div>}
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}
