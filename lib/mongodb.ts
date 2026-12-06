import { MongoClient, Document } from "mongodb";

// Same Atlas cluster as portfolio_v22 (MONGODB_ATLAS_URI), but the landing keeps
// its data in its own "gallery" database.
const DB_NAME = "gallery";

let client: MongoClient | null = null;

async function getClient(): Promise<MongoClient> {
  if (client) return client;
  const uri = process.env.MONGODB_ATLAS_URI;
  if (!uri) {
    throw new Error("MONGODB_ATLAS_URI environment variable not set");
  }
  client = new MongoClient(uri);
  await client.connect();
  return client;
}

export async function getCollection<T extends Document>(name: string) {
  const client = await getClient();
  const db = client.db(DB_NAME);
  return db.collection<T>(name);
}
