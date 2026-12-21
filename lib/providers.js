// Shared daycare helpers for the daycare dashboard and the admin pages.
// Daycares are not listed publicly: only their owner and CarePoly admins read them.

export const AGE_GROUPS = [
  { value: 'infant', label: 'Infant (0–12 mo)', min: 0, max: 12, tuition: 'tuition_infant_monthly' },
  { value: 'toddler', label: 'Toddler (1–3 yr)', min: 12, max: 36, tuition: 'tuition_toddler_monthly' },
  { value: 'preschool', label: 'Preschool (3–5 yr)', min: 36, max: 60, tuition: 'tuition_preschool_monthly' },
  { value: 'school_age', label: 'School age (5+ yr)', min: 60, max: 156, tuition: 'tuition_school_age_monthly' },
];

export const PROGRAM_TYPES = [
  { value: 'center', label: 'Childcare center' },
  { value: 'home_based', label: 'Home-based' },
  { value: 'preschool', label: 'Preschool' },
  { value: 'montessori', label: 'Montessori' },
  { value: 'religious', label: 'Faith-based' },
  { value: 'cooperative', label: 'Cooperative' },
  { value: 'employer_sponsored', label: 'Employer-sponsored' },
  { value: 'other', label: 'Other' },
];

export function programTypeLabel(value) {
  return PROGRAM_TYPES.find(t => t.value === value)?.label || 'Childcare program';
}

export function totalOpenings(provider) {
  if (!provider?.openings) return 0;
  return Object.values(provider.openings).reduce(
    (sum, g) => sum + (Number(g?.full_time) || 0) + (Number(g?.part_time) || 0), 0);
}

export function lowestTuition(provider, ageGroup) {
  const columns = ageGroup
    ? [AGE_GROUPS.find(a => a.value === ageGroup)?.tuition].filter(Boolean)
    : AGE_GROUPS.map(a => a.tuition);
  const prices = columns.map(c => Number(provider[c])).filter(n => n > 0);
  return prices.length ? Math.min(...prices) : null;
}

export function ageRangeLabel(minMonths = 0, maxMonths = 0) {
  const fmt = m => (m < 24 ? `${m} mo` : `${Math.floor(m / 12)} yr`);
  return `${fmt(minMonths)} – ${fmt(maxMonths)}`;
}
