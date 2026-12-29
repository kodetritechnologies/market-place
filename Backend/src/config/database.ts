import dns from 'node:dns/promises';
import { ClientSession, Db, MongoClient } from 'mongodb';
import { env } from './env.js';

let client: MongoClient | null = null;
let database: Db | null = null;
let connectPromise: Promise<Db> | null = null;

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

async function resolveAtlasReplicaHosts(host: string, defaultPort: number): Promise<{ hosts: string; replicaSet?: string }> {
  // Shard hostnames look like ac-dwrpxci-shard-00-00.o4cvr9a.mongodb.net -> clusterDomain is o4cvr9a.mongodb.net
  const parts = host.split('.');
  if (parts.length >= 4 && parts[parts.length - 2] === 'mongodb' && parts[parts.length - 1] === 'net') {
    const clusterDomain = parts.slice(-3).join('.');
    try {
      const [srvRecords, txtRecords] = await Promise.all([
        dns.resolveSrv(`_mongodb._tcp.cluster0.${clusterDomain}`).catch(() => []),
        dns.resolveTxt(`cluster0.${clusterDomain}`).catch(() => [] as string[][]),
      ]);
      if (srvRecords.length > 0) {
        const hosts = srvRecords.map((r) => `${r.name}:${r.port || defaultPort}`).join(',');
        const txtJoined = txtRecords.flat().join('&');
        const txtParams = new URLSearchParams(txtJoined);
        return { hosts, replicaSet: txtParams.get('replicaSet') ?? undefined };
      }
    } catch {
      // Fallback to single configured host
    }
  }
  return { hosts: `${host}:${defaultPort}` };
}

export async function buildMongoUri(): Promise<string> {
  if (env.MONGODB_URI) return env.MONGODB_URI;

  const {
    DB_HOST: host,
    DB_PORT: port,
    DB_NAME: dbName,
    DB_USERNAME: username,
    DB_AUTH_SOURCE: authSource,
  } = env;
  const password = env.DB_PASSWORD || env.DB_PASS;
  const isAtlasOrRemoteTls = host.endsWith('.mongodb.net') || host.includes('mongodb.net');
  const credentials = username && password ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@` : '';

  const resolved = isAtlasOrRemoteTls
    ? await resolveAtlasReplicaHosts(host, port)
    : { hosts: `${host}:${port}` };

  const params = new URLSearchParams();
  if (credentials && authSource) params.set('authSource', authSource);
  if (isAtlasOrRemoteTls) {
    params.set('tls', 'true');
    if (resolved.replicaSet) params.set('replicaSet', resolved.replicaSet);
    params.set('retryWrites', 'true');
    params.set('w', 'majority');
  }

  const query = params.toString();
  return `mongodb://${credentials}${resolved.hosts}/${encodeURIComponent(dbName)}${query ? `?${query}` : ''}`;
}

export async function connectToDatabase(): Promise<Db> {
  if (database && client) return database;
  if (connectPromise) return connectPromise;

  connectPromise = (async () => {
    const uri = await buildMongoUri();
    const nextClient = new MongoClient(uri, {
      maxPoolSize: isServerless ? 10 : 20,
      minPoolSize: isServerless ? 0 : 2,
      serverSelectionTimeoutMS: 12000,
      connectTimeoutMS: 12000,
    });

    try {
      await nextClient.connect();
      const nextDb = nextClient.db(env.DB_NAME);
      await nextDb.command({ ping: 1 });
      client = nextClient;
      database = nextDb;
      return nextDb;
    } catch (err) {
      connectPromise = null;
      await nextClient.close().catch(() => {});
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('tlsv1 alert internal error') || msg.includes('SSL alert number 80')) {
        console.error(
          `\n[MongoDB Atlas Network/Cluster Block]\n` +
            `Atlas rejected the TLS handshake (SSL alert 80) before authentication.\n` +
            `Fix in MongoDB Atlas Console:\n` +
            `  1. Security -> Network Access -> Add your current public IP (or 0.0.0.0/0 for serverless/dev).\n` +
            `  2. Database -> Ensure your Atlas cluster is NOT Paused (click Resume if paused).\n`
        );
      }
      throw err;
    }
  })();

  return connectPromise;
}

export function getDb(): Db {
  if (!database) throw new Error('Database not connected. Call connectToDatabase() first.');
  return database;
}

export function getMongoClient(): MongoClient {
  if (!client) throw new Error('MongoClient not initialized. Call connectToDatabase() first.');
  return client;
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}

export async function withTransaction<T>(fn: (session: ClientSession) => Promise<T>): Promise<T> {
  const session = getMongoClient().startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
