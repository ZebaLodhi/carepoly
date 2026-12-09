'use client';
import AdminLayout from '@/components/AdminLayout';
import { mockLeads, statusColors } from '@/lib/mock-data';

export default function LeadsPage() {
  return (
    <AdminLayout title="Lead Management">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="form-input" placeholder="Search leads..." style={{ width: 280 }} />
          <select className="form-select" style={{ width: 180 }}><option value="">All statuses</option></select>
        </div>
        <button className="btn btn-coral btn-sm">+ Create Lead</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Parent</th><th>Daycare</th><th>Child Age</th><th>Start Date</th><th>Schedule</th><th>Status</th><th>Delivered</th><th>First Contact</th></tr></thead>
          <tbody>
            {mockLeads.map(lead => {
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
          </tbody>
        </table>
      </div>

      <div className="grid-3" style={{ marginTop: 24 }}>
        <div className="stat-card"><div className="stat-card-value">{mockLeads.length}</div><div className="stat-card-label">Total Leads</div></div>
        <div className="stat-card"><div className="stat-card-value" style={{ color: 'var(--green-dark)' }}>{mockLeads.filter(l => l.first_contact_at).length}</div><div className="stat-card-label">Contacted</div></div>
        <div className="stat-card"><div className="stat-card-value" style={{ color: 'var(--coral)' }}>{mockLeads.filter(l => !l.first_contact_at).length}</div><div className="stat-card-label">Awaiting Contact</div></div>
      </div>
    </AdminLayout>
  );
}
