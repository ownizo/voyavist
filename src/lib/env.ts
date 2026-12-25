/** Netlify environment variable at runtime. */
export function env(name: string): string | undefined {
  const v = process.env[name]?.trim();
  return v || undefined;
}
