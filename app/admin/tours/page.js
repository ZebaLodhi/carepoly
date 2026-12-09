'use client';
import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { mockTours, statusColors } from '@/lib/mock-data';

export default function ToursPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = mockTours.filter(tour => {
    if (statusFilter && tour.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (tour.parent_name || '').toLowerCase().includes(q)
        || (tour.provider_name || '').toLowerCase().includes(q);
    }
    return true;
  });

  const upcoming = filtered.filter(t => t.status === 'confirmed' || t.status === 'requested');
  const past = filtered.filter(t => t.status === 'completed' || t.status === 'no_show');

  return (
    <AdminLayout title="Tour Tracking">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="form-input" placeholder="Search by parent or provider..." style={{ width: 280 }} value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ width: 180 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="requested">Requested</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled_by_parent">Cancelled (Parent)</option>
            <option value="cancelled_by_provider">Cancelled (Provider)</option>
            <option value="no_show">No Show</option>
          </select>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-card-value">{filtered.length}</div>
          <div className="stat-card-label">Total Tours</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--green-dark)' }}>{upcoming.length}</div>
          <div className="stat-card-label">Upcoming</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--coral)' }}>{filtered.filter(t => t.status === 'requested').length}</div>
          <div className="stat-card-label">Awaiting Confirmation</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{past.length}</div>
          <div className="stat-card-label">Completed</div>
        </div>
      </div>

      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>All Tours</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Parent</th>
              <th>Daycare</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Provider Confirmed</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(tour => {
              const sc = statusColors[tour.status] || statusColors.requested;
              return (
                <tr key={tour.id}>
                  <td><strong>{tour.parent_name}</strong></td>
                  <td>{tour.provider_name}</td>
                  <td>{tour.scheduled_date}</td>
                  <td>{tour.scheduled_time}</td>
                  <td><span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span></td>
                  <td>{tour.confirmed_by_provider ? <span style={{ color: 'var(--green-dark)' }}>Yes</span> : <span style={{ color: 'var(--coral)' }}>Pending</span>}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No tours match your filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
