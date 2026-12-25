// HelloSafe Atlas API, server side only. https://atlas.hellosafe.com/platform/api/documentation/
import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from './env.ts';

const BASE_URL = 'https://atlas.hellosafe.com';

export class AtlasError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, detail?: unknown) {
    super(`Atlas ${status} ${code}${detail ? `: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}` : ''}`);
    this.status = status;
    this.code = code;
  }
}

/** Signature v2: HMAC-SHA256 of `${ts}.${METHOD}.${pathname}.${rawBody}`. */
export const signRequest = (secret: string, ts: string, method: string, pathname: string, body: string) =>
  'v2=' + createHmac('sha256', secret).update(`${ts}.${method}.${pathname}.${body}`).digest('hex');

export async function atlasPost<T = any>(pathname: string, payload: unknown, timeoutMs = 25_000): Promise<T> {
  const keyId = env('ATLAS_KEY_ID') ?? env('ATLAS_API_KEY'); // both names are accepted
  const secret = env('ATLAS_SIGNING_SECRET');
  if (!keyId || !secret) throw new AtlasError(503, 'NOT_CONFIGURED');
  const body = JSON.stringify(payload); // the bytes sent are the bytes signed
  const ts = Math.floor(Date.now() / 1000).toString();
  const res = await fetch(BASE_URL + pathname, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      'x-atlas-key-id': keyId,
      'x-atlas-timestamp': ts,
      'x-atlas-signature': signRequest(secret, ts, 'POST', pathname, body)
    },
    body,
    signal: AbortSignal.timeout(timeoutMs)
  });
  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new AtlasError(res.status, 'NON_JSON_RESPONSE');
  }
  if (!res.ok || data?.ok === false) throw new AtlasError(res.status, String(data?.error?.code ?? data?.code ?? (typeof data?.error === 'string' ? data.error : `HTTP_${res.status}`)), data?.error?.message ?? data?.message);
  return data as T;
}

/** Sales webhook signature v1: HMAC-SHA256 of `${timestamp}.${rawBody}`. Two values can arrive during a secret rotation. */
export function verifyWebhook(rawBody: string, timestamp: string | null, header: string | null, secret: string, now = Date.now()): boolean {
  if (!timestamp || !header || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(now / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest();
  return header.split(',').some((part) => {
    const hex = part.trim().match(/^v1=([0-9a-f]{64})$/i)?.[1];
    return !!hex && timingSafeEqual(Buffer.from(hex, 'hex'), expected);
  });
}
