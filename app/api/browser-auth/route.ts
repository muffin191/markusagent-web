import { NextRequest, NextResponse } from 'next/server';
import {
  BROWSER_SESSION_COOKIE,
  BROWSER_SESSION_MAX_AGE_SECONDS,
  createBrowserSession,
  getBrowserControlMode,
  getBrowserSessionSecret,
  isValidBrowserSession,
  matchesBrowserPassword,
} from '@/lib/browser-auth';

const failedLoginAttempts = new Map<string, { count: number; resetAt: number }>();
const LOGIN_ATTEMPT_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

function authStatus(req: NextRequest) {
  const mode = getBrowserControlMode(req.nextUrl.hostname);
  const authenticated =
    mode === 'local' ||
    (mode === 'hosted' &&
      isValidBrowserSession(
        req.cookies.get(BROWSER_SESSION_COOKIE)?.value,
        getBrowserSessionSecret()
      ));

  return { mode, authenticated };
}

function hasSameOrigin(req: NextRequest) {
  return req.headers.get('origin') === req.nextUrl.origin;
}

function clientAddress(req: NextRequest) {
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

function isRateLimited(address: string) {
  const now = Date.now();
  const attempts = failedLoginAttempts.get(address);
  if (!attempts || attempts.resetAt <= now) return false;
  return attempts.count >= LOGIN_ATTEMPT_LIMIT;
}

function recordFailedAttempt(address: string) {
  const now = Date.now();
  const attempts = failedLoginAttempts.get(address);
  if (!attempts || attempts.resetAt <= now) {
    failedLoginAttempts.set(address, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    attempts.count += 1;
  }

  if (failedLoginAttempts.size > 10_000) {
    for (const [key, value] of failedLoginAttempts) {
      if (value.resetAt <= now) failedLoginAttempts.delete(key);
    }
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json(authStatus(req), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(req: NextRequest) {
  if (!hasSameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const mode = getBrowserControlMode(req.nextUrl.hostname);
  if (mode === 'local') return NextResponse.json({ mode, authenticated: true });
  if (mode !== 'hosted') {
    return NextResponse.json(
      { error: 'Owner-only browser access is not configured.' },
      { status: 503 }
    );
  }

  const address = clientAddress(req);
  if (isRateLimited(address)) {
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Try again in 15 minutes.' },
      { status: 429 }
    );
  }

  let password: unknown;
  try {
    const body = await req.json();
    password = body?.password;
  } catch {
    return NextResponse.json({ error: 'Enter the owner password.' }, { status: 400 });
  }

  const expectedPassword = process.env.BROWSER_CONTROL_PASSWORD ?? '';
  if (
    typeof password !== 'string' ||
    password.length > 256 ||
    !matchesBrowserPassword(password, expectedPassword)
  ) {
    recordFailedAttempt(address);
    return NextResponse.json({ error: 'Incorrect owner password.' }, { status: 401 });
  }

  const response = NextResponse.json({ mode, authenticated: true });
  response.cookies.set(BROWSER_SESSION_COOKIE, createBrowserSession(getBrowserSessionSecret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api',
    maxAge: BROWSER_SESSION_MAX_AGE_SECONDS,
  });
  failedLoginAttempts.delete(address);
  return response;
}

export async function DELETE(req: NextRequest) {
  if (!hasSameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const response = NextResponse.json({ mode: 'hosted', authenticated: false });
  response.cookies.set(BROWSER_SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api',
    maxAge: 0,
  });
  return response;
}
