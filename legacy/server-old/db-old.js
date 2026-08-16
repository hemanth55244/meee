import mongoose from 'mongoose';

export async function connectDB(uri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('[db] connected to', uri);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  console.log('[db] disconnected');
}
