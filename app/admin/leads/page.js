'use client';
import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { mockLeads, statusColors } from '@/lib/mock-data';

const LEAD_STATUSES = ['new', 'contacted', 'interested', 'tour_requested', 'tour_confirmed', 'tour_completed', 'enrollment_pending', 'enrolled', 'not_interested', 'lost', 'closed'];

export default function LeadsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = mockLeads.filter(lead => {
    if (statusFilter && lead.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (lead.parent_name || '').toLowerCase().includes(q)
        || (lead.provider_name || '').toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <AdminLayout title="Lead Management">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="form-input" placeholder="Search by parent or provider name..." style={{ width: 280 }} value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ width: 180 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {LEAD_STATUSES.map(s => <option key={s} value={s}>{statusColors[s]?.label || s}</option>)}
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Parent</th><th>Daycare</th><th>Child Age</th><th>Start Date</th><th>Schedule</th><th>Status</th><th>Delivered</th><th>First Contact</th></tr></thead>
          <tbody>
            {filtered.map(lead => {
              const sc = statusColors[lead.status] || statusColors.new;
              return (
                <tr key={lead.id}>
                  <td><strong>{lead.parent_name}</strong></td>
                  <td>{lead.provider_name}</td>
                  <td>{lead.child_age_months} months</td>
                  <td style={{ fontSize: 13 }}>{lead.desired_start_date}</td>
                  <td style={{ fontSize: 13, textTransform: 'capitalize' }}>{lead.schedule_type?.replace('_', ' ')}</td>
                  <td><span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span></td>
                  <td style={{ fontSize: 13 }}>{new Date(lead.delivered_at).toLocaleDateString()}</td>
                  <td style={{ fontSize: 13 }}>{lead.first_contact_at ? new Date(lead.first_contact_at).toLocaleDateString() : '—'}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No leads match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="grid-3" style={{ marginTop: 24 }}>
        <div className="stat-card"><div className="stat-card-value">{filtered.length}</div><div className="stat-card-label">Total Leads</div></div>
        <div className="stat-card"><div className="stat-card-value" style={{ color: 'var(--green-dark)' }}>{filtered.filter(l => l.first_contact_at).length}</div><div className="stat-card-label">Contacted</div></div>
        <div className="stat-card"><div className="stat-card-value" style={{ color: 'var(--coral)' }}>{filtered.filter(l => !l.first_contact_at).length}</div><div className="stat-card-label">Awaiting Contact</div></div>
      </div>
    </AdminLayout>
  );
}
