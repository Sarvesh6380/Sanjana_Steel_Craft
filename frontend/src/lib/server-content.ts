export async function getSiteContent<T extends Record<string, unknown>>(key: string, fallback: T): Promise<T> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
    const response = await fetch(`${base}/content/${encodeURIComponent(key)}`, { cache: 'no-store' });
    if (response.ok) return { ...fallback, ...await response.json() };
  } catch { /* Use the built-in placeholder copy until the API is connected. */ }
  return fallback;
}
