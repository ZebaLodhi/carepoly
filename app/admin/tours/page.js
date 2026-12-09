'use client';
import AdminLayout from '@/components/AdminLayout';
import { mockTours, statusColors } from '@/lib/mock-data';

export default function ToursPage() {
  const upcoming = mockTours.filter(t => t.status === 'confirmed' || t.status === 'requested');
  const past = mockTours.filter(t => t.status === 'completed' || t.status === 'no_show');

  return (
    <AdminLayout title="Tour Tracking">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="form-input" placeholder="Search tours..." style={{ width: 280 }} />
          <select className="form-select" style={{ width: 180 }}>
            <option value="">All statuses</option>
            <option value="requested">Requested</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no_show">No Show</option>
          </select>
        </div>
        <button className="btn btn-coral btn-sm">+ Schedule Tour</button>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-card-value">{mockTours.length}</div>
          <div className="stat-card-label">Total Tours</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--green-dark)' }}>{upcoming.length}</div>
          <div className="stat-card-label">Upcoming</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--coral)' }}>{mockTours.filter(t => t.status === 'requested').length}</div>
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockTours.map(tour => {
              const sc = statusColors[tour.status] || statusColors.requested;
              return (
                <tr key={tour.id}>
                  <td><strong>{tour.parent_name}</strong></td>
                  <td>{tour.provider_name}</td>
                  <td>{tour.scheduled_date}</td>
                  <td>{tour.scheduled_time}</td>
                  <td><span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span></td>
                  <td>{tour.confirmed_by_provider ? <span style={{ color: 'var(--green-dark)' }}>Yes</span> : <span style={{ color: 'var(--coral)' }}>Pending</span>}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-outline btn-sm">Reschedule</button>
                      <button className="btn btn-ghost btn-sm">Cancel</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {mockTours.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No tours yet</p>
          <p>Tours will appear here once parents and daycares start scheduling visits.</p>
        </div>
      )}
    </AdminLayout>
  );
}
