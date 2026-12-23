'use client';
import { US_STATES } from '@/lib/states';
import { useActionState, useEffect, useRef } from 'react';
import { updateListing, updateOpenings, uploadPhoto } from '@/app/actions/provider';
import { Notice } from '@/components/ParentForms';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TYPES = [
  ['center', 'Childcare center'], ['home_based', 'Home-based'], ['preschool', 'Preschool'],
  ['montessori', 'Montessori'], ['religious', 'Faith-based'], ['cooperative', 'Cooperative'],
  ['employer_sponsored', 'Employer-sponsored'], ['other', 'Other'],
];
const GROUPS = [['infant', 'Infant'], ['toddler', 'Toddler'], ['preschool', 'Preschool'], ['school_age', 'School age']];

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 };
const field = { display: 'flex', flexDirection: 'column', gap: 4 };
const h3 = { fontSize: 15, fontWeight: 700, margin: '24px 0 10px' };

function Field({ label, name, defaultValue, type = 'text', ...rest }) {
  const id = `f-${name}`;
  return (
    <div style={field}>
      <label className="form-label" htmlFor={id}>{label}</label>
      <input id={id} className="form-input" name={name} type={type} defaultValue={defaultValue ?? ''} {...rest} />
    </div>
  );
}

function Check({ label, name, defaultChecked }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
      <input type="checkbox" name={name} defaultChecked={Boolean(defaultChecked)} /> {label}
    </label>
  );
}

export function ListingForm({ listing }) {
  const [state, action, pending] = useActionState(updateListing, null);
  const hours = listing.operating_hours || {};
  return (
    <form action={action}>
      <input type="hidden" name="provider_id" value={listing.id} />
      <Notice state={state} />

      <h3 style={{ ...h3, marginTop: 0 }}>Basics</h3>
      <div style={grid}>
        <Field label="Business name" name="business_name" defaultValue={listing.business_name} required maxLength={200} />
        <div style={field}>
          <label className="form-label" htmlFor="f-business_type">Program type</label>
          <select id="f-business_type" className="form-select" name="business_type" defaultValue={listing.business_type}>
            {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <Field label="Director name" name="director_name" defaultValue={listing.director_name} maxLength={200} />
        <Field label="Capacity (children)" name="enrollment_capacity" type="number" min={0} defaultValue={listing.enrollment_capacity} />
      </div>
      <div style={{ ...field, marginTop: 14 }}>
        <label className="form-label" htmlFor="f-description">About your program (for the CarePoly team)</label>
        <textarea id="f-description" className="form-input" name="description" rows={5} maxLength={3000} defaultValue={listing.description || ''} />
      </div>

      <h3 style={h3}>Contact &amp; location</h3>
      <div style={grid}>
        <Field label="Contact email" name="email" type="email" defaultValue={listing.email} required />
        <Field label="Phone" name="phone" type="tel" defaultValue={listing.phone} />
        <Field label="Website" name="website" type="url" placeholder="https://" defaultValue={listing.website} />
        <Field label="Street address" name="street_address" defaultValue={listing.street_address} />
        <Field label="City" name="city" defaultValue={listing.city} />
        <div style={field}>
          <label className="form-label" htmlFor="f-state">State</label>
          <select id="f-state" className="form-select" name="state" defaultValue={listing.state || ''}>
            <option value="">Select a state</option>
            {US_STATES.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}
          </select>
        </div>
        <Field label="ZIP code" name="zip_code" defaultValue={listing.zip_code} required inputMode="numeric" />
      </div>

      <h3 style={h3}>Program</h3>
      <div style={grid}>
        <Field label="Youngest age (months)" name="ages_min_months" type="number" min={0} max={216} defaultValue={listing.ages_min_months} />
        <Field label="Oldest age (months)" name="ages_max_months" type="number" min={0} max={216} defaultValue={listing.ages_max_months} />
        <Field label="Curriculum (comma-separated)" name="curriculum" placeholder="play-based, STEM" defaultValue={(listing.curriculum || []).join(', ')} />
        <Field label="Languages (comma-separated)" name="languages" defaultValue={(listing.languages || []).join(', ')} />
        <Field label="Special programs (comma-separated)" name="special_programs" defaultValue={(listing.special_programs || []).join(', ')} />
        <Field label="Meal details" name="meal_details" defaultValue={listing.meal_details} maxLength={500} />
      </div>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginTop: 12 }}>
        <Check label="Meals provided" name="meals_provided" defaultChecked={listing.meals_provided} />
        <Check label="Outdoor play" name="outdoor_play" defaultChecked={listing.outdoor_play} />
        <Check label="Transportation" name="transportation" defaultChecked={listing.transportation} />
      </div>

      <h3 style={h3}>Hours (leave blank on closed days)</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
        {DAYS.map(d => (
          <div key={d} style={{ ...field, background: 'var(--bg)', padding: 10, borderRadius: 10 }}>
            <strong style={{ fontSize: 13 }}>{d}</strong>
            <input aria-label={`${d} opening time`} className="form-input" type="time" name={`open_${d}`} defaultValue={hours[d]?.open || ''} />
            <input aria-label={`${d} closing time`} className="form-input" type="time" name={`close_${d}`} defaultValue={hours[d]?.close || ''} />
          </div>
        ))}
      </div>

      <h3 style={h3}>Monthly tuition (USD)</h3>
      <div style={grid}>
        <Field label="Infant" name="tuition_infant_monthly" inputMode="decimal" defaultValue={listing.tuition_infant_monthly} />
        <Field label="Toddler" name="tuition_toddler_monthly" inputMode="decimal" defaultValue={listing.tuition_toddler_monthly} />
        <Field label="Preschool" name="tuition_preschool_monthly" inputMode="decimal" defaultValue={listing.tuition_preschool_monthly} />
        <Field label="School age" name="tuition_school_age_monthly" inputMode="decimal" defaultValue={listing.tuition_school_age_monthly} />
        <Field label="Registration fee" name="registration_fee" inputMode="decimal" defaultValue={listing.registration_fee} />
        <Field label="Tuition notes" name="tuition_notes" defaultValue={listing.tuition_notes} maxLength={500} />
      </div>

      <h3 style={h3}>License</h3>
      <div style={grid}>
        <Field label="License number" name="license_number" defaultValue={listing.license_number} />
        <Field label="Licensing authority" name="licensing_authority" defaultValue={listing.licensing_authority} />
        <Field label="License expires" name="license_expiration_date" type="date" defaultValue={listing.license_expiration_date} />
      </div>

      <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <Check label="We are accepting new families" name="is_active" defaultChecked={listing.is_active} />
        <button type="submit" className="btn btn-coral" disabled={pending}>{pending ? 'Saving…' : 'Save center details'}</button>
      </div>
    </form>
  );
}

export function OpeningsForm({ listing }) {
  const [state, action, pending] = useActionState(updateOpenings, null);
  const openings = listing.openings || {};
  return (
    <form action={action}>
      <input type="hidden" name="provider_id" value={listing.id} />
      <Notice state={state} />
      <div className="table-wrap">
        <table>
          <thead><tr><th>Age group</th><th>Full-time spots</th><th>Part-time spots</th></tr></thead>
          <tbody>
            {GROUPS.map(([v, l]) => (
              <tr key={v}>
                <td><strong>{l}</strong></td>
                <td><input aria-label={`${l} full-time spots`} className="form-input" type="number" min={0} max={99} name={`${v}_full_time`} defaultValue={openings[v]?.full_time ?? 0} style={{ width: 90 }} /></td>
                <td><input aria-label={`${l} part-time spots`} className="form-input" type="number" min={0} max={99} name={`${v}_part_time`} defaultValue={openings[v]?.part_time ?? 0} style={{ width: 90 }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <Check label="We keep a waitlist" name="waitlist_available" defaultChecked={listing.waitlist_available} />
        <button type="submit" className="btn btn-coral" disabled={pending}>{pending ? 'Saving…' : 'Save openings'}</button>
      </div>
    </form>
  );
}

export function PhotoUploadForm({ listingId }) {
  const [state, action, pending] = useActionState(uploadPhoto, null);
  const formRef = useRef(null);
  useEffect(() => {
    if (state?.uploadedAt) formRef.current?.reset();
  }, [state?.uploadedAt]);
  return (
    <form action={action} ref={formRef} style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
      <input type="hidden" name="provider_id" value={listingId} />
      <Notice state={state} />
      <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required aria-label="Photo to upload" />
      <small style={{ color: 'var(--text-muted)' }}>JPG, PNG or WebP, up to 4 MB. Please only upload photos you have permission to share, and avoid clear photos of children&apos;s faces.</small>
      <button type="submit" className="btn btn-outline" disabled={pending}>{pending ? 'Uploading…' : 'Upload photo'}</button>
    </form>
  );
}
