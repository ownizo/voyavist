// Netlify Blobs. Quotes: trip parameters only, 6 hours. Purchase links: no trip data, up to 30 days. Sales: HelloSafe webhook events.
import { getStore } from '@netlify/blobs';
import { randomBytes } from 'node:crypto';

export const QUOTES = 'voyavist-quotes';
export const QUOTE_TTL = 6 * 3600_000;
export const LINK_TTL = 30 * 24 * 3600_000;

export interface SavedQuote {
  createdAt: number;
  channel: 'web' | 'mcp';
  sessionId: string;
  trip: Record<string, any>;
  language: string;
  offers: Record<string, any>[];
}
export interface SavedLink { createdAt: number; expiresAt: number; url: string }

const quotes = () => getStore({ name: QUOTES, consistency: 'strong' });
const sales = () => getStore({ name: 'voyavist-sales', consistency: 'strong' });

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789'; // 32 characters: no modulo bias
export const newKey = () => Array.from(randomBytes(16), (b) => ALPHABET[b % 32]).join('');
export const isKey = (k: unknown): k is string => typeof k === 'string' && /^[a-z0-9]{16}$/.test(k);

export const saveQuote = (key: string, q: SavedQuote) => quotes().setJSON(`q_${key}`, q);
export async function loadQuote(key: string): Promise<SavedQuote | null> {
  const q = (await quotes().get(`q_${key}`, { type: 'json' })) as SavedQuote | null;
  return q && Date.now() - q.createdAt <= QUOTE_TTL ? q : null;
}
export const saveLink = (key: string, offerId: number, l: SavedLink) => quotes().setJSON(`l_${key}_${offerId}`, l);
export async function loadLink(key: string, offerId: number): Promise<SavedLink | null> {
  const l = (await quotes().get(`l_${key}_${offerId}`, { type: 'json' })) as SavedLink | null;
  return l && Date.now() < l.expiresAt ? l : null;
}

export interface SaleRecord { receivedAt: string; notified: boolean; event: any }
export const loadSale = (id: string) => sales().get(id, { type: 'json' }) as Promise<SaleRecord | null>;
export const saveSale = (id: string, r: SaleRecord) => sales().setJSON(id, r);
