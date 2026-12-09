'use client';
import AdminLayout from '@/components/AdminLayout';
import { mockProviders } from '@/lib/mock-data';

export default function ProviderCRM() {
  return (
    <AdminLayout title="Daycare CRM">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <input className="form-input" placeholder="Search providers..." style={{ width: 300 }} />
        <button className="btn btn-green btn-sm">+ Register Provider</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Program</th><th>Type</th><th>Location</th><th>Capacity</th><th>Openings</th><th>License</th><th>Verified</th><th>Fee Type</th></tr>
          </thead>
          <tbody>
            {mockProviders.map(p => {
              const totalOpenings = Object.values(p.openings || {}).reduce((sum, group) => sum + (group.full_time || 0) + (group.part_time || 0), 0);
              return (
                <tr key={p.id}>
                  <td><strong>{p.business_name}</strong><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.email}</div></td>
                  <td style={{ fontSize: 13, textTransform: 'capitalize' }}>{p.business_type.replace('_', ' ')}</td>
                  <td style={{ fontSize: 13 }}>{p.city}, {p.state} {p.zip_code}</td>
                  <td style={{ textAlign: 'center' }}>{p.current_enrollment}/{p.enrollment_capacity}</td>
                  <td style={{ textAlign: 'center' }}><span className="badge" style={{ background: totalOpenings > 0 ? '#D1FAE5' : '#FEE2E2', color: totalOpenings > 0 ? '#065F46' : '#991B1B' }}>{totalOpenings} spots</span></td>
                  <td style={{ fontSize: 13 }}>{p.license_number || '—'}<div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.license_status}</div></td>
                  <td style={{ textAlign: 'center' }}>{p.verified_by_carepoly ? <span style={{ color: 'var(--green-dark)' }}>✓</span> : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td style={{ fontSize: 13, textTransform: 'capitalize' }}>{p.referral_fee_type?.replace('_', ' ') || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid-4" style={{ marginTop: 24 }}>
        {mockProviders.map(p => (
          <div key={p.id} className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(129,178,154,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🏫</div>
              <div><div style={{ fontWeight: 600, fontSize: 15 }}>{p.business_name}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.city}, {p.state}</div></div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text-body)' }}>
              <div>Ages: {Math.floor(p.ages_min_months/12)}–{Math.floor(p.ages_max_months/12)} years</div>
              <div>Curriculum: {p.curriculum?.join(', ')}</div>
              <div>Capacity: {p.current_enrollment}/{p.enrollment_capacity}</div>
              {p.tuition_preschool_monthly && <div>Preschool: ${p.tuition_preschool_monthly}/mo</div>}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
