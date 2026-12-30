function base64UrlDecode(segment) {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    return JSON.parse(base64UrlDecode(parts[1]));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const payload = decodeJwtPayload(token);
  if (!Number.isFinite(payload?.exp)) return true;
  return Date.now() >= payload.exp * 1000;
}

export function hasAdminRole(token, user) {
  const payload = decodeJwtPayload(token);
  const rawRole = payload?.role || user?.role || '';
  const normalized = String(rawRole).toUpperCase();
  return normalized === 'ADMIN' || normalized === 'ROLE_ADMIN';
}
