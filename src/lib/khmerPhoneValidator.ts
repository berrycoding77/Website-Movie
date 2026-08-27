/**
 * Cambodian Phone Number Validator & Formatter
 * Complies with official Cambodia Telco prefixes (Metfone, Smart, Cellcard, Seatel, CooTel)
 */

export const CAMBODIA_VALID_PREFIXES = [
  // Metfone (Viettel Cambodia)
  '097', '088', '071', '066', '067', '068', '090', '031',
  // Smart Axiata
  '010', '015', '016', '069', '070', '081', '086', '087', '093', '096', '098',
  // Cellcard (CamGSM)
  '011', '012', '014', '017', '061', '076', '077', '078', '079', '085', '089', '092', '095', '099',
  // Seatel / Others
  '018', '038'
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
  if (['011', '012', '014', '017', '061', '076', '077', '078', '079', '085', '089', '092', '095', '099'].includes(prefix)) {
    return 'Cellcard (CamGSM)';
  }
  if (['097', '088', '071', '066', '067', '068', '090', '031'].includes(prefix)) {
    return 'Metfone (Viettel)';
  }
  if (prefix === '018') {
    return 'Seatel (Yes Seatel)';
  }
  if (prefix === '038') {
    return 'CooTel';
  }
  return 'Cambodia Telecom';
}

/**
 * Normalizes input string to raw digits with leading zero
 */
export function normalizeKhmerPhone(rawPhone: string): string {
  if (!rawPhone) return '';
  let cleaned = rawPhone.replace(/\D/g, '');
  if (cleaned.startsWith('855')) {
    cleaned = '0' + cleaned.substring(3);
  }
  if (cleaned && !cleaned.startsWith('0') && cleaned.length >= 8) {
    cleaned = '0' + cleaned;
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

  // Check if input contains invalid characters
  const rawLetters = input.replace(/[0-9\s+()-]/g, '');
  if (rawLetters.length > 0) {
    return {
      isValid: false,
      formatted: normalized,
      international: '',
      errorMessage: 'លេខទូរស័ព្ទត្រូវតែជាលេខសុទ្ធ (Numbers only, no characters)'
    };
  }

  // Khmer phone numbers with leading 0 must be 9 digits (012 xxx xxx) or 10 digits (097 xxx xxxx / 015 xxx xxxx / 096 xxx xxxx)
  if (normalized.length < 9) {
    return {
      isValid: false,
      formatted: normalized,
      international: '',
      errorMessage: 'លេខទូរស័ព្ទខ្លីពេក! លេខកម្ពុជាត្រូវមាន ៩ ឬ ១០ ខ្ទង់ (ឧ. 097 720 9304 ឬ 012 345 678)'
    };
  }

  if (normalized.length > 10) {
    return {
      isValid: false,
      formatted: normalized,
      international: '',
      errorMessage: 'លេខទូរស័ព្ទវែងហួសកំណត់! លេខកម្ពុជាមិនលើសពី ១០ ខ្ទង់ទេ (Invalid length)'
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
      errorMessage: `ក្បាលលេខ "${prefix}" មិនមែនជាប្រព័ន្ធទូរស័ព្ទនៅកម្ពុជាទេ (Metfone: 097/088/071, Smart: 010/015/096/098, Cellcard: 012/077/089...)`
    };
  }

  const carrier = detectCarrier(prefix);
  const international = `+855${normalized.substring(1)}`;

  // Pretty format: e.g. 097 720 9304 or 012 345 678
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
