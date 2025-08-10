import { Db, MongoClient } from "mongodb";

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

/**
 * Returns a connected MongoDB Db instance.
 * Uses a cached connection across hot reloads to avoid creating many clients.
 */
export async function getDb(): Promise<Db> {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error(
            "Missing MONGODB_URI. Add it to your environment (e.g., .env.local)."
        );
    }

    if (cachedDb && cachedClient) return cachedDb;

    const client = cachedClient ?? new MongoClient(uri);
    if (!cachedClient) {
        await client.connect();
        cachedClient = client;
    }

    const dbNameFromUri = (() => {
        try {
            const pathname = new URL(uri).pathname.replace(/^\//, "");
            return pathname || undefined;
        } catch {
            return undefined;
        }
    })();

    const dbName = process.env.MONGODB_DB || dbNameFromUri || "app";
    cachedDb = client.db(dbName);
    return cachedDb;
}


