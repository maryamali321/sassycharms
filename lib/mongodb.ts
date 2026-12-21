import { MongoClient, type Db } from 'mongodb';
import { setServers } from 'node:dns';

export const isMongoConfigured = Boolean(process.env.MONGODB_URI);
const cache = globalThis as typeof globalThis & { _scMongo?: { uri: string; dnsServers:string; promise: Promise<MongoClient> }; _scIndexes?: Promise<void> };

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured.');
  const dnsServers=process.env.MONGODB_DNS_SERVERS?.trim() || '';
  if (!cache._scMongo || cache._scMongo.uri !== uri || cache._scMongo.dnsServers!==dnsServers) {
    // Optional workaround for networks whose DNS rejects Atlas SRV lookups.
    // Changes this Node process only; TLS verification remains enabled.
    if(uri.startsWith('mongodb+srv://') && dnsServers)setServers(dnsServers.split(',').map(server=>server.trim()).filter(Boolean));
    const promise = new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 7000 }).connect();
    cache._scMongo = { uri, dnsServers, promise };
    promise.catch(() => { if (cache._scMongo?.promise === promise) { cache._scMongo = undefined; cache._scIndexes = undefined; } });
  }
  return cache._scMongo.promise;
}

export async function getDb(): Promise<Db> {
  return (await getMongoClient()).db(process.env.MONGODB_DB || undefined);
}

export async function ensureCommerceIndexes(): Promise<void> {
  if (!cache._scIndexes) {
    cache._scIndexes = (async () => {
      const db = await getDb();
      await db.collection('orders').createIndex({ orderNumber: 1 }, { unique: true });
      await db.collection('orders').createIndex({ idempotencyKey: 1 }, { unique: true, sparse: true });
      await db.collection('orders').createIndex({ createdAt: -1 });
      await db.collection('rate_limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    })().catch(error => { cache._scIndexes = undefined; throw error; });
  }
  return cache._scIndexes;
}
