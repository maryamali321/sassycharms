import { createHash } from 'node:crypto';
import { MongoServerError } from 'mongodb';
import { getDb } from './mongodb';

const local = globalThis as typeof globalThis & { _scRateLimits?: Map<string, { count: number; reset: number }> };

/** Shared counters on Vercel; process-local counters for localhost development. */
export async function rateLimit(request: Request, scope: string, limit: number, windowMs = 600_000): Promise<boolean> {
  const ip = process.env.VERCEL ? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown' : 'localhost';
  const bucket = Math.floor(Date.now() / windowMs);
  const key = createHash('sha256').update(`${scope}:${ip}:${bucket}`).digest('hex');
  if (process.env.VERCEL && process.env.MONGODB_URI) {
    const db = await getDb();
    const counters = db.collection<{ _id: string; count: number; expiresAt: Date }>('rate_limits');
    const result = await counters.findOneAndUpdate(
      { _id: key }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 1) * windowMs) } }, { upsert: true, returnDocument: 'after' }
    ).catch(error => {
      // Another request may create this bucket between lookup and insertion.
      if (!(error instanceof MongoServerError) || error.code !== 11000) throw error;
      return counters.findOneAndUpdate({ _id: key }, { $inc: { count: 1 } }, { returnDocument: 'after' });
    });
    return (result?.count ?? limit + 1) <= limit;
  }
  if (process.env.VERCEL) throw new Error('Shared rate limiting is not configured.');
  const map = local._scRateLimits ??= new Map();
  for (const [id, value] of map) if (value.reset < Date.now()) map.delete(id);
  const entry = map.get(key) ?? { count: 0, reset: (bucket + 1) * windowMs };
  entry.count++; map.set(key, entry);
  return entry.count <= limit;
}
