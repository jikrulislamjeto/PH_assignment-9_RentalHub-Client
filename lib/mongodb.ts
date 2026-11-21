import dns from "node:dns";
import { MongoClient, Db } from "mongodb";

// Fix DNS resolution for SRV records on Windows if needed
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // Fallback gracefully
}

const uri = process.env.BETTER_AUTH_DB_URI;

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function getDatabase(): Promise<Db> {
  if (cachedDb) {
    return cachedDb;
  }

  if (!uri) {
    throw new Error("Missing BETTER_AUTH_DB_URI in environment variables.");
  }

  if (!cachedClient) {
    cachedClient = new MongoClient(uri);
    await cachedClient.connect();
  }

  cachedDb = cachedClient.db("rentalhubdb");
  return cachedDb;
}
