'use client';
import { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { mockInvoices, statusColors } from '@/lib/mock-data';

export default function FinancesPage() {
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(new Date()); }, []);
  const totalBilled = mockInvoices.reduce((sum, i) => sum + i.total, 0);
  const totalPaid = mockInvoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0);
  const totalOutstanding = mockInvoices.filter(i => i.status === 'sent' || i.status === 'overdue').reduce((sum, i) => sum + i.total, 0);
  const totalOverdue = mockInvoices.filter(i => i.status === 'overdue').reduce((sum, i) => sum + i.total, 0);

  return (
    <AdminLayout title="Finances & Invoices">
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-card-value">${totalBilled.toLocaleString()}</div>
          <div className="stat-card-label">Total Billed</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--green-dark)' }}>${totalPaid.toLocaleString()}</div>
          <div className="stat-card-label">Total Paid</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#0369A1' }}>${totalOutstanding.toLocaleString()}</div>
          <div className="stat-card-label">Outstanding</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--coral)' }}>${totalOverdue.toLocaleString()}</div>
          <div className="stat-card-label">Overdue</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600 }}>Invoices</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <select className="form-select" style={{ width: 160 }}>
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="disputed">Disputed</option>
          </select>
          <button className="btn btn-coral btn-sm">+ Create Invoice</button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Daycare</th>
              <th>Fee Type</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Paid Date</th>
            </tr>
          </thead>
          <tbody>
            {mockInvoices.map(inv => {
              const sc = statusColors[inv.status] || statusColors.draft;
              const isOverdue = !inv.paid_date && new Date(inv.due_date) < now && inv.status !== 'paid';
              const displaySc = isOverdue ? statusColors.overdue : sc;
              return (
                <tr key={inv.id}>
                  <td><strong style={{ fontFamily: 'monospace', fontSize: 13 }}>{inv.invoice_number}</strong></td>
                  <td>{inv.provider_name}</td>
                  <td style={{ textTransform: 'capitalize', fontSize: 13 }}>{inv.fee_type}</td>
                  <td><strong>${inv.total.toLocaleString()}</strong></td>
                  <td><span className="badge" style={{ background: displaySc.bg, color: displaySc.text }}>{isOverdue ? 'Overdue' : displaySc.label}</span></td>
                  <td style={{ fontSize: 13 }}>{inv.issue_date}</td>
                  <td style={{ fontSize: 13 }}>{inv.due_date}</td>
                  <td style={{ fontSize: 13 }}>{inv.paid_date || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 32, padding: 20, background: 'var(--cream)', borderRadius: 12 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Referral Fee Types</h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>CarePoly supports flexible fee structures agreed upon with each daycare partner.</p>
        <div className="grid-4">
          {[
            { name: 'Fixed Fee', desc: 'One-time flat fee per successful enrollment' },
            { name: 'Percentage', desc: 'Percentage of first month\'s tuition' },
            { name: 'Weekly Tuition', desc: 'Equivalent of X weeks of tuition' },
            { name: 'Custom', desc: 'Custom fee structure by agreement' },
          ].map((type, i) => (
            <div key={i} style={{ padding: 16, background: 'white', borderRadius: 8, border: '1px solid var(--border)' }}>
              <strong style={{ fontSize: 14 }}>{type.name}</strong>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{type.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 16, padding: 12, background: '#FEF3C7', borderRadius: 8, fontSize: 13, color: '#92400E' }}>
        <strong>Transparency Note:</strong> CarePoly receives referral fees from participating daycare providers upon successful enrollment. Parents never pay CarePoly directly. All recommendations are based on suitability, not fee amounts.
      </div>
    </AdminLayout>
  );
}
