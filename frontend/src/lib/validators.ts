const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value);
}

export function isValidPassword(value: string): boolean {
  return value.length >= 8;
}

export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}