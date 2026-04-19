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

    const { event, date, amount, context } = await request.json();

    if (!event || !date || !amount) {
      return NextResponse.json({ error: 'Event, date, and amount are required' }, { status: 400 });
    }

    const safeEvent = escapeHtml(String(event));
    const safeDate = escapeHtml(String(date));
    const safeAmount = Number(amount).toLocaleString();
    const safeContext = context ? escapeHtml(String(context)) : '';

    const resend = getResend();
    await resend.emails.send({
      from: 'Booking Offers <onboarding@resend.dev>',
      to: 'vampiresexworldwide@gmail.com',
      subject: `Booking Offer: ${safeEvent} — $${safeAmount}`,
      html: `
        <h2>New Booking Offer</h2>
        <table style="border-collapse:collapse;width:100%;max-width:500px;">
          <tr><td style="padding:8px;font-weight:bold;">Event / Promoter</td><td style="padding:8px;">${safeEvent}</td></tr>
          <tr><td style="padding:8px;font-weight:bold;">Date &amp; Location</td><td style="padding:8px;">${safeDate}</td></tr>
          <tr><td style="padding:8px;font-weight:bold;">Offer Amount</td><td style="padding:8px;">$${safeAmount} USD</td></tr>
          ${safeContext ? `<tr><td style="padding:8px;font-weight:bold;">Additional Context</td><td style="padding:8px;">${safeContext}</td></tr>` : ''}
        </table>
        <p style="color:#888;font-size:12px;margin-top:24px;">Submitted: ${new Date().toISOString()}</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to send';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
