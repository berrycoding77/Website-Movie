/**
 * Cambodian Phone Number Validator & Formatter
 * Complies with Cambodia Telco prefixes (Smart, Cellcard, Metfone, Seatel, Cootel, etc.)
 */

export const CAMBODIA_VALID_PREFIXES = [
  '010', '011', '012', '015', '016', '017',
  '060', '061', '066', '067', '068', '069',
  '070', '071', '076', '077', '078',
  '081', '086', '087', '088', '089',
  '090', '092', '093', '095', '096', '097', '098', '099'
];

export interface ValidationResult {
  isValid: boolean;
  formatted: string;
  international: string;
  carrier?: string;
  errorMessage?: string;
}

export function detectCarrier(prefix: string): string {
  if (['010', '015', '016', '069', '070', '081', '086', '087', '093', '096', '098'].includes(prefix)) {
    return 'Smart Axiata';
  }
  if (['011', '012', '017', '061', '076', '077', '078', '089', '092', '095', '099'].includes(prefix)) {
    return 'Cellcard (CamGSM)';
  }
  if (['060', '066', '067', '068', '071', '088', '090', '097'].includes(prefix)) {
    return 'Metfone (Viettel)';
  }
  return 'Cambodia Telecom';
}

/**
 * Normalizes input string to raw digits with leading zero
 */
export function normalizeKhmerPhone(rawPhone: string): string {
  let cleaned = rawPhone.replace(/\D/g, '');
  if (cleaned.startsWith('855')) {
    cleaned = '0' + cleaned.substring(3);
  }
  return cleaned;
}

/**
 * Validates whether the given string is an authentic Cambodian phone number
 */
export function validateKhmerPhone(input: string): ValidationResult {
  if (!input || input.trim() === '') {
    return {
      isValid: false,
      formatted: '',
      international: '',
      errorMessage: 'សូមបញ្ចូលលេខទូរស័ព្ទ (Please enter phone number)'
    };
  }

  const normalized = normalizeKhmerPhone(input);

  // Khmer phone numbers with leading 0 are typically 9 digits (012 xxx xxx) or 10 digits (097 xxxx xxx / 015 xxx xxxx)
  if (normalized.length < 8 || normalized.length > 10) {
    return {
      isValid: false,
      formatted: normalized,
      international: '',
      errorMessage: 'លេខទូរស័ព្ទត្រូវតែមាន ៨ ទៅ ៩ ខ្ទង់បន្ទាប់ពីលេខ ០ (Invalid phone number length)'
    };
  }

  // Check prefix
  const prefix = normalized.substring(0, 3);
  const isValidPrefix = CAMBODIA_VALID_PREFIXES.includes(prefix);

  if (!isValidPrefix) {
    return {
      isValid: false,
      formatted: normalized,
      international: '',
      errorMessage: `លេខកូដក្បាល (${prefix}) មិនត្រឹមត្រូវតាមប្រព័ន្ធទូរស័ព្ទកម្ពុជាទេ`
    };
  }

  const carrier = detectCarrier(prefix);
  const international = `+855${normalized.substring(1)}`;

  // Pretty format: e.g. 012 345 678
  let formatted = normalized;
  if (normalized.length === 9) {
    formatted = `${normalized.substring(0, 3)} ${normalized.substring(3, 6)} ${normalized.substring(6)}`;
  } else if (normalized.length === 10) {
    formatted = `${normalized.substring(0, 3)} ${normalized.substring(3, 6)} ${normalized.substring(6)}`;
  }

  return {
    isValid: true,
    formatted,
    international,
    carrier
  };
}
