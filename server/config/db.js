const mongoose = require('mongoose');

let cachedPromise = null;

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Reuses an existing/pending connection across serverless invocations.
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_result_portal';
    cachedPromise = mongoose.connect(uri).then((conn) => {
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    }).catch((err) => {
      cachedPromise = null;
      throw err;
    });
  }

  return cachedPromise;
}

async function disconnectDB() {
  cachedPromise = null;
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
