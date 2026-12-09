export function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePhone(phone) {
  if (!phone) return true;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateZipCode(zip) {
  if (!zip || typeof zip !== 'string') return false;
  return /^\d{5}(-\d{4})?$/.test(zip.trim());
}

export function sanitizeString(str, maxLength = 500) {
  if (!str || typeof str !== 'string') return '';
  return str.trim().slice(0, maxLength);
}

export function validateInquiry(data) {
  const errors = [];

  if (!validateZipCode(data.zip_code)) {
    errors.push('A valid 5-digit ZIP code is required.');
  }

  if (!data.children || !Array.isArray(data.children) || data.children.length === 0) {
    errors.push('At least one child is required.');
  } else {
    const hasAge = data.children.some(c => c.dob || c.age_description);
    if (!hasAge) errors.push('At least one child must have a date of birth or age description.');
  }

  if (!data.full_name || sanitizeString(data.full_name).length < 2) {
    errors.push('Full name is required.');
  }

  if (!validateEmail(data.email)) {
    errors.push('A valid email address is required.');
  }

  if (data.phone && !validatePhone(data.phone)) {
    errors.push('Phone number format is invalid.');
  }

  if (!data.consent_share_contact) {
    errors.push('Contact sharing consent is required.');
  }

  return errors;
}

export function validateProviderRegistration(data) {
  const errors = [];

  if (!sanitizeString(data.business_name)) {
    errors.push('Business name is required.');
  }

  if (!validateEmail(data.email)) {
    errors.push('A valid email address is required.');
  }

  if (!validateZipCode(data.zip_code)) {
    errors.push('A valid ZIP code is required.');
  }

  if (!data.agree_referral) {
    errors.push('Referral agreement consent is required.');
  }

  if (!data.agree_terms) {
    errors.push('Terms of service consent is required.');
  }

  return errors;
}
