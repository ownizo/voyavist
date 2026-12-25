import { env } from './env.ts';
import { SITE } from '../site';

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** 'sent', 'failed' (Resend refused or is down) or 'off' (RESEND_API_KEY not set). */
export async function notify(subject: string, rows: [string, string][], idempotencyKey: string): Promise<'sent' | 'failed' | 'off'> {
  const apiKey = env('RESEND_API_KEY');
  if (!apiKey) return 'off';
  const html = `<h2 style="font-family:Arial,sans-serif">${escape(subject)}</h2><table cellpadding="6" style="font-family:Arial,sans-serif">${rows.map(([k, v]) => `<tr><td><b>${escape(k)}</b></td><td>${escape(v)}</td></tr>`).join('')}</table>`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify({
        from: env('NOTIFY_FROM') ?? `${SITE.name} <notifications@voyavist.com>`,
        to: (env('NOTIFY_TO') ?? SITE.email).split(',').map((s) => s.trim()).filter(Boolean),
        subject,
        html,
        text: rows.map(([k, v]) => `${k}: ${v}`).join('\n')
      }),
      signal: AbortSignal.timeout(6000)
    });
    if (res.ok) return 'sent';
    console.error('[notify] Resend', res.status, await res.text());
  } catch (e) {
    console.error('[notify]', (e as Error).message);
  }
  return 'failed';
}
