import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import path from 'path';

// Force load .env from the project root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase() {
  const mongoUri = MONGODB_URI;

  if (!mongoUri) {
    throw new Error('Missing MONGODB_URI. Add it in your environment variables.');
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      dbName: process.env.MONGODB_DB || 'course_compass',
      connectTimeoutMS: 10000,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = mongoose.connect(mongoUri, opts).catch(err => {
      cached.promise = null; // Reset promise so we can retry later
      throw err;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
