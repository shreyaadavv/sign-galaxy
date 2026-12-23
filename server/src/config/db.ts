import mongoose from 'mongoose';

export async function connectDB(uriOverride?: string): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  const uri = uriOverride || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in .env');
  }
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}
