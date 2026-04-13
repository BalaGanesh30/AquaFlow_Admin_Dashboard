export function createCode(prefix) {
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 12);
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${stamp}-${random}`;
}

