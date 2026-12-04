import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// MongoDB Connection URI
const MONGODB_URI = process.env.MONGODB_URI 

// 'mongodb://localhost:27017/english-club'

// MongoDB Connection Options (useNewUrlParser/useUnifiedTopology are deprecated no-ops in Mongoose 8)
const options = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4 // Use IPv4, skip trying IPv6
};

let connectingPromise = null;

// Connect to MongoDB (safe to call many times, e.g. on Vercel serverless)
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectingPromise) return connectingPromise;

  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not set. Add it to your .env / Vercel environment variables.');
    return null;
  }

  connectingPromise = mongoose
    .connect(MONGODB_URI, options)
    .then((conn) => {
      console.log('✅ MongoDB Connected Successfully');
      console.log(`📊 Database: ${conn.connection.name}`);
      return conn.connection;
    })
    .catch((error) => {
      // Do NOT rethrow: an unhandled rejection would crash the whole server
      console.error('❌ MongoDB Connection Error:', error.message);
      connectingPromise = null;
      setTimeout(() => {
        console.log('🔄 Retrying MongoDB connection...');
        connectDB();
      }, 5000);
      return null;
    });

  return connectingPromise;
};

// Handle MongoDB connection events
mongoose.connection.on('connected', () => {
  console.log('🎉 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️ Mongoose disconnected from MongoDB');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('🛑 MongoDB connection closed through app termination');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

// Check connection status
const isConnected = () => {
  return mongoose.connection.readyState === 1;
};

export { connectDB, isConnected, MONGODB_URI }; 