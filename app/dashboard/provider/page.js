'use client';
import { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { mockProviders, mockLeads, mockTours, mockInvoices, statusColors, DEMO_BADGE } from '@/lib/mock-data';
import styles from './page.module.css';

export default function ProviderDashboard() {
  const provider = mockProviders[1]; // Bright Beginnings
  const myLeads = mockLeads.filter(l => l.provider_id === provider.id);
  const myTours = mockTours.filter(t => t.provider_id === provider.id);
  const myInvoices = mockInvoices.filter(i => i.provider_id === provider.id);
  const [activeTab, setActiveTab] = useState('leads');

  const totalOpenings = provider.openings
    ? Object.values(provider.openings).reduce((s, g) => s + (g.full_time || 0) + (g.part_time || 0), 0)
    : 0;

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className={styles.demoBanner}>{DEMO_BADGE}</div>

        <div className={styles.container}>
          <div className={styles.welcome}>
            <h1>{provider.business_name}</h1>
            <p>Provider Dashboard</p>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.stat}>
              <div className={styles.statValue}>{myLeads.length}</div>
              <div className={styles.statLabel}>Active Leads</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statValue}>{myTours.length}</div>
              <div className={styles.statLabel}>Scheduled Tours</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statValue}>{totalOpenings}</div>
              <div className={styles.statLabel}>Open Spots</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statValue}>${myInvoices.reduce((s, i) => s + i.total, 0).toLocaleString()}</div>
              <div className={styles.statLabel}>Invoiced</div>
            </div>
          </div>

          <div className={styles.tabs}>
            {['leads', 'tours', 'availability', 'profile', 'invoices'].map(tab => (
              <button key={tab} className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`} onClick={() => setActiveTab(tab)}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {activeTab === 'leads' && (
            <section className={styles.card}>
              <h2>Your Leads</h2>
              <p className={styles.subtitle}>Families CarePoly has referred to you.</p>
              {myLeads.length > 0 ? (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Parent</th><th>Child Age</th><th>Start Date</th><th>Schedule</th><th>Status</th><th>Received</th></tr></thead>
                    <tbody>
                      {myLeads.map(lead => {
                        const sc = statusColors[lead.status] || statusColors.new;
                        return (
                          <tr key={lead.id}>
                            <td><strong>{lead.parent_name}</strong></td>
                            <td>{lead.child_age_months} mo</td>
                            <td>{lead.desired_start_date}</td>
                            <td style={{ textTransform: 'capitalize' }}>{lead.schedule_type?.replace('_', ' ')}</td>
                            <td><span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span></td>
                            <td style={{ fontSize: 13 }}>{new Date(lead.delivered_at).toLocaleDateString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className={styles.empty}>No leads yet. CarePoly will send referrals when families match your program.</p>
              )}
            </section>
          )}

          {activeTab === 'tours' && (
            <section className={styles.card}>
              <h2>Tour Schedule</h2>
              {myTours.length > 0 ? myTours.map(tour => (
                <div key={tour.id} className={styles.tourItem}>
                  <div className={styles.tourDate}>
                    <span className={styles.tourDay}>{new Date(tour.scheduled_date).getDate()}</span>
                    <span className={styles.tourMonth}>{new Date(tour.scheduled_date).toLocaleDateString('en-US', { month: 'short' })}</span>
                  </div>
                  <div>
                    <strong>{tour.parent_name}</strong>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{tour.scheduled_time}</p>
                  </div>
                  <span className="badge" style={{ background: statusColors[tour.status]?.bg, color: statusColors[tour.status]?.text, marginLeft: 'auto' }}>
                    {statusColors[tour.status]?.label}
                  </span>
                </div>
              )) : <p className={styles.empty}>No tours scheduled.</p>}
            </section>
          )}

          {activeTab === 'availability' && (
            <section className={styles.card}>
              <h2>Current Openings</h2>
              <p className={styles.subtitle}>Update your availability so CarePoly can send you the right families.</p>
              {provider.openings && Object.entries(provider.openings).map(([group, slots]) => (
                <div key={group} className={styles.availRow}>
                  <span className={styles.availGroup}>{group.replace('_', ' ')}</span>
                  <div className={styles.availSlots}>
                    <div className={styles.slotInput}>
                      <label>Full-time</label>
                      <input type="number" className="form-input" defaultValue={slots.full_time || 0} min={0} style={{ width: 80 }} />
                    </div>
                    <div className={styles.slotInput}>
                      <label>Part-time</label>
                      <input type="number" className="form-input" defaultValue={slots.part_time || 0} min={0} style={{ width: 80 }} />
                    </div>
                  </div>
                </div>
              ))}
              <button className="btn btn-coral" style={{ marginTop: 16 }}>Save Availability</button>
            </section>
          )}

          {activeTab === 'profile' && (
            <section className={styles.card}>
              <h2>Your Profile</h2>
              <div className={styles.profileGrid}>
                <div><strong>Business Name</strong><span>{provider.business_name}</span></div>
                <div><strong>Type</strong><span style={{ textTransform: 'capitalize' }}>{provider.business_type.replace('_', ' ')}</span></div>
                <div><strong>Address</strong><span>{provider.street_address}, {provider.city}, {provider.state} {provider.zip_code}</span></div>
                <div><strong>Phone</strong><span>{provider.phone}</span></div>
                <div><strong>Email</strong><span>{provider.email}</span></div>
                <div><strong>Capacity</strong><span>{provider.enrollment_capacity}</span></div>
                <div><strong>License</strong><span>{provider.license_number} ({provider.license_status})</span></div>
                <div><strong>Curriculum</strong><span style={{ textTransform: 'capitalize' }}>{(provider.curriculum || []).join(', ').replace(/_/g, ' ')}</span></div>
              </div>
              <button className="btn btn-outline" style={{ marginTop: 16 }}>Edit Profile</button>
            </section>
          )}

          {activeTab === 'invoices' && (
            <section className={styles.card}>
              <h2>Invoices</h2>
              {myInvoices.length > 0 ? (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Invoice #</th><th>Amount</th><th>Status</th><th>Issue Date</th><th>Due Date</th></tr></thead>
                    <tbody>
                      {myInvoices.map(inv => {
                        const sc = statusColors[inv.status] || statusColors.draft;
                        return (
                          <tr key={inv.id}>
                            <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{inv.invoice_number}</td>
                            <td><strong>${inv.total.toLocaleString()}</strong></td>
                            <td><span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span></td>
                            <td>{inv.issue_date}</td>
                            <td>{inv.due_date}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : <p className={styles.empty}>No invoices yet.</p>}
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
