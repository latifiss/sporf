const mongoose = require('mongoose');
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required to connect to MongoDB');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DATABASE || 'sport',
    serverSelectionTimeoutMS: Number(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS) || 10000,
    socketTimeoutMS: Number(process.env.MONGODB_SOCKET_TIMEOUT_MS) || 45000,
    maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE) || 20,
    minPoolSize: Number(process.env.MONGODB_MIN_POOL_SIZE) || 2,
    retryWrites: true,
    retryReads: true,
  });
  console.info(JSON.stringify({ level: 'info', event: 'mongodb_connected', database: mongoose.connection.name }));
  return mongoose.connection;
}
mongoose.connection.on('disconnected', () => console.warn(JSON.stringify({ level: 'warn', event: 'mongodb_disconnected' })));
mongoose.connection.on('error', (error) => console.error('MongoDB connection error:', error.message));
module.exports = { connectDB, mongoose };
