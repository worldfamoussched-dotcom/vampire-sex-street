import { NextResponse } from 'next/server';
import { Resend } from 'resend';

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY is not set');
  return new Resend(key);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LEN = 254;

// Simple in-memory rate limiter: max 5 requests per IP per 15 minutes
const rateMap = new Map<string, number[]>();
const RATE_WINDOW = 15 * 60 * 1000;
const RATE_LIMIT = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (rateMap.get(ip) ?? []).filter(t => now - t < RATE_WINDOW);
  if (hits.length >= RATE_LIMIT) return true;
  hits.push(now);
  rateMap.set(ip, hits);
  return false;
}

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const { email } = await request.json();

    if (!email || typeof email !== 'string' || !EMAIL_RE.test(email) || email.length > MAX_EMAIL_LEN) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    const resend = getResend();
    await resend.emails.send({
      from: 'Bloodline Registry <onboarding@resend.dev>',
      to: 'vampiresexworldwide@gmail.com',
      subject: 'New Bloodline Registry Signup',
      html: `
        <h2>New Bloodline Registry Member</h2>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Signed up:</strong> ${new Date().toISOString()}</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to send';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
