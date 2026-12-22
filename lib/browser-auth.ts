import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const BROWSER_SESSION_COOKIE = 'markus_browser_session';
export const BROWSER_SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

export type BrowserControlMode = 'local' | 'hosted' | 'disabled';

function isLocalHostname(hostname: string) {
  return ['localhost', '127.0.0.1', '[::1]', '::1'].includes(hostname.toLowerCase());
}

export function getBrowserControlMode(hostname: string): BrowserControlMode {
  if (process.env.LOCAL_BROWSER_CONTROL_ENABLED === 'true' && isLocalHostname(hostname)) {
    return 'local';
  }

  const password = process.env.BROWSER_CONTROL_PASSWORD ?? '';
  const sessionSecret = process.env.BROWSER_CONTROL_SESSION_SECRET ?? '';
  const automationKey = process.env.AUTOMATION_ACCESS_KEY ?? '';
  const backendUrl = process.env.BROWSER_BACKEND_URL ?? '';
  let validBackendUrl = false;

  try {
    const parsedUrl = new URL(backendUrl);
    validBackendUrl =
      parsedUrl.protocol === 'https:' &&
      Boolean(parsedUrl.hostname) &&
      !parsedUrl.username &&
      !parsedUrl.password &&
      !parsedUrl.search &&
      !parsedUrl.hash;
  } catch {
    validBackendUrl = false;
  }

  if (
    process.env.BROWSER_CONTROL_ENABLED === 'true' &&
    password.length >= 20 &&
    sessionSecret.length >= 32 &&
    automationKey.length >= 32 &&
    validBackendUrl
  ) {
    return 'hosted';
  }

  return 'disabled';
}

function sessionSignature(expiresAt: string, secret: string) {
  return createHmac('sha256', secret).update(expiresAt).digest('hex');
}

export function createBrowserSession(secret: string, now = Date.now()) {
  const expiresAt = String(Math.floor(now / 1000) + BROWSER_SESSION_MAX_AGE_SECONDS);
  return `${expiresAt}.${sessionSignature(expiresAt, secret)}`;
}

export function getBrowserSessionSecret() {
  const sessionSecret = process.env.BROWSER_CONTROL_SESSION_SECRET ?? '';
  const password = process.env.BROWSER_CONTROL_PASSWORD ?? '';
  return createHmac('sha256', sessionSecret).update(password).digest('hex');
}

export function isValidBrowserSession(token: string | undefined, secret: string, now = Date.now()) {
  if (!token) return false;
  const [expiresAt, signature, extra] = token.split('.');
  if (!expiresAt || !signature || extra || !/^\d+$/.test(expiresAt)) return false;

  const expiresAtSeconds = Number(expiresAt);
  const nowSeconds = Math.floor(now / 1000);
  if (
    !Number.isSafeInteger(expiresAtSeconds) ||
    expiresAtSeconds <= nowSeconds ||
    expiresAtSeconds > nowSeconds + BROWSER_SESSION_MAX_AGE_SECONDS
  ) {
    return false;
  }

  const expected = Buffer.from(sessionSignature(expiresAt, secret), 'hex');
  const provided = Buffer.from(signature, 'hex');
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export function matchesBrowserPassword(password: string, expectedPassword: string) {
  const providedHash = createHash('sha256').update(password).digest();
  const expectedHash = createHash('sha256').update(expectedPassword).digest();
  return timingSafeEqual(providedHash, expectedHash);
}
