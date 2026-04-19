import { NextResponse } from 'next/server';
import { Resend } from 'resend';

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY is not set');
  return new Resend(key);
}

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { event, date, amount, context } = await request.json();

    if (!event || !date || !amount) {
      return NextResponse.json({ error: 'Event, date, and amount are required' }, { status: 400 });
    }

    const resend = getResend();
    await resend.emails.send({
      from: 'Booking Offers <onboarding@resend.dev>',
      to: 'vampiresexworldwide@gmail.com',
      subject: `Booking Offer: ${event} — $${Number(amount).toLocaleString()}`,
      html: `
        <h2>New Booking Offer</h2>
        <table style="border-collapse:collapse;width:100%;max-width:500px;">
          <tr><td style="padding:8px;font-weight:bold;">Event / Promoter</td><td style="padding:8px;">${event}</td></tr>
          <tr><td style="padding:8px;font-weight:bold;">Date &amp; Location</td><td style="padding:8px;">${date}</td></tr>
          <tr><td style="padding:8px;font-weight:bold;">Offer Amount</td><td style="padding:8px;">$${Number(amount).toLocaleString()} USD</td></tr>
          ${context ? `<tr><td style="padding:8px;font-weight:bold;">Additional Context</td><td style="padding:8px;">${context}</td></tr>` : ''}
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
