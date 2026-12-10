export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates elector full name or father's name: must contain at least 3 alphabetic letters.
 */
export function validatePersonName(raw: string, fieldLabel = 'Name'): ValidationResult {
  const trimmed = raw.trim();
  const letterMatches = trimmed.match(/[A-Za-z]/g) ?? [];
  if (letterMatches.length < 3) {
    return {
      valid: false,
      error: `${fieldLabel} must contain at least 3 letters.`,
    };
  }
  if (!/^[A-Za-z\s.'-]+$/.test(trimmed)) {
    return {
      valid: false,
      error: `${fieldLabel} may only contain letters, spaces, periods, hyphens, or apostrophes.`,
    };
  }
  return { valid: true };
}

/**
 * Sanitizes mobile input to digits only, max 10 characters.
 */
export function sanitizeMobileInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 10);
}

/**
 * Validates 10-digit Indian mobile number starting with 6, 7, 8, or 9.
 */
export function validateIndianMobile(raw: string): ValidationResult {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 10) {
    return {
      valid: false,
      error: 'Enter a valid 10-digit Indian mobile number.',
    };
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      error: 'Indian mobile number must start with 6, 7, 8, or 9.',
    };
  }
  return { valid: true };
}

/**
 * Formats Aadhaar digits as XXXX XXXX XXXX.
 */
export function formatAadhaarInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 12);
  const parts: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    parts.push(digits.slice(i, i + 4));
  }
  return parts.join(' ');
}

/**
 * Extracts raw 12-digit Aadhaar string.
 */
export function unformatAadhaar(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 12);
}

/**
 * Validates 12-digit UIDAI Aadhaar number:
 * - Exactly 12 digits
 * - Cannot start with 0 or 1
 * - Cannot consist of 12 identical digits
 */
export function validateAadhaar(raw: string): ValidationResult {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 12) {
    return {
      valid: false,
      error: 'Aadhaar number must be exactly 12 digits.',
    };
  }
  if (digits.startsWith('0') || digits.startsWith('1')) {
    return {
      valid: false,
      error: 'Aadhaar number cannot start with 0 or 1.',
    };
  }
  if (/^(\d)\1{11}$/.test(digits)) {
    return {
      valid: false,
      error: 'Aadhaar number cannot consist of all identical digits.',
    };
  }
  return { valid: true };
}

/**
 * Computes exact age in completed years from YYYY-MM-DD against referenceDate (default today).
 */
export function calculateAge(dobString: string, referenceDate: Date = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobString)) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = dobString.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const birthDate = new Date(year, month - 1, day);
  if (
    Number.isNaN(birthDate.getTime()) ||
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) {
    return null;
  }

  let age = referenceDate.getFullYear() - year;
  const monthDiff = referenceDate.getMonth() - (month - 1);
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < day)) {
    age -= 1;
  }
  return age;
}

/**
 * Validates Date of Birth for 18+ electoral eligibility.
 */
export function validateDob18Plus(
  dobString: string,
  referenceDate: Date = new Date()
): { valid: boolean; age: number | null; error?: string } {
  if (!dobString) {
    return { valid: false, age: null, error: 'Please select your Date of Birth.' };
  }
  const age = calculateAge(dobString, referenceDate);
  if (age === null || age < 0 || age > 130) {
    return { valid: false, age: null, error: 'Please enter a valid Date of Birth.' };
  }
  if (age < 18) {
    return {
      valid: false,
      age,
      error: `Applicant age is ${age} years. Must be 18 years or older to register as a voter.`,
    };
  }
  return { valid: true, age };
}

/**
 * Formats YYYY-MM-DD into DD-MM-YYYY.
 */
export function formatDobDDMMYYYY(dobString: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobString)) return dobString;
  const [yyyy, mm, dd] = dobString.split('-');
  return `${dd}-${mm}-${yyyy}`;
}

/**
 * Generates a 10-character EPIC No.: first 3 letters of name (uppercase, padded with 'X' if needed)
 * + last 7 digits of Aadhaar.
 */
export function generateEpicNumber(fullName: string, aadhaarRaw: string): string {
  const lettersOnly = fullName.replace(/[^A-Za-z]/g, '').toUpperCase();
  const prefix = (lettersOnly + 'XXX').slice(0, 3);
  const digits = unformatAadhaar(aadhaarRaw);
  const suffix = digits.slice(-7).padStart(7, '0');
  return `${prefix}${suffix}`;
}

/**
 * Generates a dynamic random 4-digit OTP (1000-9999) guaranteed different from previousOtp.
 */
export function generateDynamicOtp(previousOtp?: string | null): string {
  let candidate = '';
  do {
    const code = Math.floor(1000 + Math.random() * 9000);
    candidate = String(code);
  } while (previousOtp && candidate === previousOtp);
  return candidate;
}

/**
 * Generates VVPAT ballot reference: VVPAT-<SHORT>-<last4mobile><last4aadhaar>.
 */
export function generateBallotRef(shortCode: string, mobileRaw: string, aadhaarRaw: string): string {
  const last4Mobile = mobileRaw.replace(/\D/g, '').slice(-4).padStart(4, '0');
  const last4Aadhaar = aadhaarRaw.replace(/\D/g, '').slice(-4).padStart(4, '0');
  return `VVPAT-${shortCode.toUpperCase()}-${last4Mobile}${last4Aadhaar}`;
}

/**
 * Checks whether serial input string is empty, an intermediate prefix ('0'),
 * or a valid candidate serial ('01'..'03' or '1'..'3') without flashing premature errors while typing '0'.
 */
export function evaluateSerialInput(raw: string): {
  sanitized: string;
  matchedSerial: string | null;
  error: string | null;
} {
  const digits = raw.replace(/\D/g, '').slice(0, 2);
  if (digits === '') {
    return { sanitized: '', matchedSerial: null, error: null };
  }
  if (digits === '0') {
    return {
      sanitized: digits,
      matchedSerial: null,
      error: null,
    };
  }
  const num = Number(digits);
  if (num >= 1 && num <= 3) {
    return {
      sanitized: digits,
      matchedSerial: String(num).padStart(2, '0'),
      error: null,
    };
  }
  return {
    sanitized: digits,
    matchedSerial: null,
    error: 'Enter a valid candidate serial number between 01 and 03.',
  };
}

/**
 * Masks Aadhaar for display: XXXX XXXX 1234.
 */
export function maskAadhaar(aadhaarRaw: string): string {
  const digits = unformatAadhaar(aadhaarRaw);
  if (digits.length < 4) return 'XXXX XXXX XXXX';
  return `XXXX XXXX ${digits.slice(-4)}`;
}
