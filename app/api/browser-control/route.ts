import { NextRequest, NextResponse } from 'next/server';
import {
  BROWSER_SESSION_COOKIE,
  getBrowserControlMode,
  getBrowserSessionSecret,
  isValidBrowserSession,
} from '@/lib/browser-auth';

const ENDPOINTS = {
  open: '/automation/safe/open',
  read: '/automation/safe/read',
  search: '/automation/safe/search',
  openResult: '/automation/safe/open-result',
  addToCart: '/automation/safe/add-to-cart',
  clickText: '/automation/safe/click-text',
} as const;

type BrowserAction = keyof typeof ENDPOINTS;

export async function POST(req: NextRequest) {
  if (req.headers.get('origin') !== req.nextUrl.origin) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const mode = getBrowserControlMode(req.nextUrl.hostname);
  if (mode === 'disabled') {
    return NextResponse.json({ error: 'Browser control is not configured.' }, { status: 404 });
  }
  if (
    mode === 'hosted' &&
    !isValidBrowserSession(
      req.cookies.get(BROWSER_SESSION_COOKIE)?.value,
      getBrowserSessionSecret()
    )
  ) {
    return NextResponse.json({ error: 'Sign in to use the hosted browser.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action = body?.action as BrowserAction;
    if (!Object.hasOwn(ENDPOINTS, action)) {
      return NextResponse.json({ error: 'Unsupported browser action.' }, { status: 400 });
    }

    const payload =
      action === 'open'
        ? { url: String(body?.url ?? '').trim() }
        : action === 'search'
          ? { query: String(body?.query ?? '').trim() }
          : action === 'openResult'
            ? {
                index: Number(body?.index),
                target: String(body?.target ?? 'result').trim(),
              }
            : action === 'clickText'
              ? { text: String(body?.text ?? '').trim() }
              : {};
    const backendUrl = mode === 'local' ? 'http://127.0.0.1:5000' : process.env.BROWSER_BACKEND_URL;
    if (!backendUrl) {
      return NextResponse.json({ error: 'Browser backend is not configured.' }, { status: 503 });
    }
    const backendKey = mode === 'hosted' ? process.env.AUTOMATION_ACCESS_KEY : undefined;
    const response = await fetch(`${backendUrl}${ENDPOINTS[action]}`, {
      redirect: 'error',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(backendKey ? { 'X-Automation-Key': backendKey } : {}),
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(25_000),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Unable to reach the browser backend.',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 502 }
    );
  }
}
