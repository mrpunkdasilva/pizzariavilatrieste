import { MongoClient, type Db } from 'mongodb';

const globalForMongo = globalThis as typeof globalThis & {
  __mongoClientPromise?: Promise<MongoClient>;
};

export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return null;
  }

  try {
    if (!globalForMongo.__mongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 2500,
        connectTimeoutMS: 2500,
      });
      globalForMongo.__mongoClientPromise = client.connect();
    }

    const client = await globalForMongo.__mongoClientPromise;
    return client.db();
  } catch {
    globalForMongo.__mongoClientPromise = undefined;
    return null;
  }
}
