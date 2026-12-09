'use client';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import { mockInquiries, mockLeads, mockTours, mockEnrollments, mockInvoices, mockProviders, statusColors } from '@/lib/mock-data';

export default function AdminOverview() {
  const stats = [
    { label: 'Active Inquiries', value: mockInquiries.length, color: 'var(--coral)', href: '/admin/parents' },
    { label: 'Partner Programs', value: mockProviders.length, color: 'var(--green)', href: '/admin/providers' },
    { label: 'Open Leads', value: mockLeads.filter(l => !['enrolled', 'lost', 'closed'].includes(l.status)).length, color: 'var(--gold)', href: '/admin/leads' },
    { label: 'Upcoming Tours', value: mockTours.filter(t => t.status === 'confirmed').length, color: 'var(--coral-light)', href: '/admin/tours' },
    { label: 'Enrollments (All Time)', value: mockEnrollments.length, color: 'var(--green-dark)', href: '/admin/enrollments' },
    { label: 'Outstanding Invoices', value: mockInvoices.filter(i => i.status === 'sent').length, color: 'var(--coral-dark)', href: '/admin/finances' },
  ];

  return (
    <AdminLayout title="Command Center">
      <div className="demo-badge" style={{ marginBottom: 20 }}>All data shown is sample demonstration data</div>

      <div className="grid-3" style={{ marginBottom: 32 }}>
        {stats.map(s => (
          <Link key={s.label} href={s.href} className="stat-card" style={{ cursor: 'pointer' }}>
            <div className="stat-card-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </Link>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Recent Inquiries */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16 }}>Recent Parent Inquiries</h3>
            <Link href="/admin/parents" className="btn btn-ghost btn-sm">View All →</Link>
          </div>
          {mockInquiries.slice(0, 5).map(inq => {
            const sc = statusColors[inq.status] || statusColors.submitted;
            return (
              <div key={inq.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ width: 36, height: 36, borderRadius: 18, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>👤</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{inq.guest_name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{inq.zip_code} · {inq.children?.length || 1} child</div>
                </div>
                <span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span>
              </div>
            );
          })}
        </div>

        {/* Recent Leads */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16 }}>Active Leads</h3>
            <Link href="/admin/leads" className="btn btn-ghost btn-sm">View All →</Link>
          </div>
          {mockLeads.slice(0, 5).map(lead => {
            const sc = statusColors[lead.status] || statusColors.new;
            return (
              <div key={lead.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ width: 36, height: 36, borderRadius: 18, background: 'rgba(224,122,95,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>📋</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{lead.parent_name} → {lead.provider_name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Child {lead.child_age_months}mo · Start {lead.desired_start_date}</div>
                </div>
                <span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ fontSize: 16, marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/admin/parents" className="btn btn-coral btn-sm">+ New Parent Record</Link>
          <Link href="/admin/providers" className="btn btn-green btn-sm">+ Register Provider</Link>
          <Link href="/admin/leads" className="btn btn-outline btn-sm">Create Manual Match</Link>
          <Link href="/admin/tours" className="btn btn-outline btn-sm">Schedule Tour</Link>
          <Link href="/admin/finances" className="btn btn-outline btn-sm">Generate Invoice</Link>
        </div>
      </div>
    </AdminLayout>
  );
}
