'use client';
import AdminLayout from '@/components/AdminLayout';
import { mockEnrollments, mockInvoices } from '@/lib/mock-data';

export default function EnrollmentsPage() {
  const totalRevenue = mockInvoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0);
  const pendingRevenue = mockInvoices.filter(i => i.status === 'sent' || i.status === 'draft').reduce((sum, i) => sum + i.total, 0);

  return (
    <AdminLayout title="Enrollments">
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-card-value">{mockEnrollments.length}</div>
          <div className="stat-card-label">Total Enrollments</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--green-dark)' }}>{mockEnrollments.filter(e => e.confirmed_by_provider && e.verified_by_admin).length}</div>
          <div className="stat-card-label">Verified</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--coral)' }}>{mockEnrollments.filter(e => !e.verified_by_admin).length}</div>
          <div className="stat-card-label">Pending Verification</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">${(totalRevenue + pendingRevenue).toLocaleString()}</div>
          <div className="stat-card-label">Total Referral Fees</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600 }}>Enrollment Records</h3>
        <input className="form-input" placeholder="Search enrollments..." style={{ width: 280 }} />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Parent</th>
              <th>Child</th>
              <th>Daycare</th>
              <th>Enrollment Date</th>
              <th>Start Date</th>
              <th>Monthly Tuition</th>
              <th>Provider Confirmed</th>
              <th>Admin Verified</th>
            </tr>
          </thead>
          <tbody>
            {mockEnrollments.map(enr => (
              <tr key={enr.id}>
                <td><strong>{enr.parent_name}</strong></td>
                <td>{enr.child_name}</td>
                <td>{enr.provider_name}</td>
                <td>{enr.enrollment_date}</td>
                <td>{enr.start_date}</td>
                <td>${enr.agreed_tuition_monthly?.toLocaleString()}</td>
                <td>{enr.confirmed_by_provider ? <span className="badge" style={{ background: '#D1FAE5', color: '#065F46' }}>Confirmed</span> : <span className="badge" style={{ background: '#FEF3C7', color: '#92400E' }}>Pending</span>}</td>
                <td>{enr.verified_by_admin ? <span className="badge" style={{ background: '#D1FAE5', color: '#065F46' }}>Verified</span> : <button className="btn btn-coral btn-sm">Verify</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 32, padding: 20, background: 'var(--cream)', borderRadius: 12 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Enrollment Process</h3>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {['Tour completed', 'Parent decides', 'Provider confirms enrollment', 'Admin verifies', 'Invoice generated'].map((step, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--coral)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
              <span>{step}</span>
              {i < 4 && <span style={{ color: 'var(--text-muted)' }}>→</span>}
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
