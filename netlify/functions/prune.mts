import { getStore } from '@netlify/blobs';

// Deletes quotes after 6 hours and expired purchase links, as stated in the privacy policy.
export default async () => {
  const store = getStore({ name: 'voyavist-quotes', consistency: 'strong' });
  const { blobs } = await store.list();
  let deleted = 0;
  for (const { key } of blobs) {
    const v = (await store.get(key, { type: 'json' }).catch(() => null)) as { createdAt?: number; expiresAt?: number } | null;
    const expires = key.startsWith('l_') ? v?.expiresAt : (v?.createdAt ?? 0) + 6 * 3600_000;
    if (!expires || Date.now() > expires) {
      await store.delete(key);
      deleted++;
    }
  }
  console.log(`[prune] ${blobs.length} checked, ${deleted} deleted`);
};
export const config = { schedule: '@hourly' };
