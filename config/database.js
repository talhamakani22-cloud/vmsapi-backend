const mongoose = require('mongoose');

// Prefer env URI, fallback to local MongoDB.
const DEFAULT_LOCAL_URI = 'mongodb://127.0.0.1:27017/visitor_management';
const MONGODB_URI = (process.env.MONGODB_URI || DEFAULT_LOCAL_URI).trim();

let connectPromise = null;
let listenersAttached = false;

const attachConnectionListeners = () => {
  if (listenersAttached) {
    return;
  }

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
  });

  mongoose.connection.on('reconnected', () => {
    if (mongoose.connection && mongoose.connection.host && mongoose.connection.name) {
      console.log(`MongoDB reconnected: ${mongoose.connection.host}`);
      console.log(`Database: ${mongoose.connection.name}`);
    } else {
      console.log('MongoDB reconnected');
    }
  });

  listenersAttached = true;
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = mongoose
    .connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4
    })
    .then((conn) => {
      attachConnectionListeners();

      if (conn && conn.connection && conn.connection.host && conn.connection.name) {
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        console.log(`Database: ${conn.connection.name}`);
      } else {
        console.log('MongoDB Connected');
      }

      return conn;
    })
    .catch((error) => {
      if (error && (error.name === 'MongooseServerSelectionError' || String(error.message).includes('ECONNREFUSED'))) {
        console.error('MongoDB connection failed: server is not reachable.');
        console.error('Start local MongoDB on 127.0.0.1:27017 or set MONGODB_URI to a reachable MongoDB instance.');
      } else {
        console.error('MongoDB connection failed:', error.message);
      }

      throw error;
    })
    .finally(() => {
      connectPromise = null;
    });

  return connectPromise;
};

// Graceful shutdown
const disconnectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('MongoDB connection closed');
    }
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
  }
};

module.exports = { connectDB, disconnectDB, mongoose };
