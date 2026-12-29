const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);

let db;

const connectDB = async () => {
  await client.connect();
  db = client.db(process.env.DB_NAME);

  await db.collection("users").createIndex(
    { email: 1 },
    { unique: true }
  );

  await db.collection("refresh_tokens").createIndex(
    { tokenHash: 1 },
    { unique: true }
  );

  await db.collection("refresh_tokens").createIndex(
    { userId: 1, revokedAt: 1 }
  );
  await db.collection("refresh_tokens").createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
  );
await db.collection("password_reset_tokens").createIndex(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

  console.log("Auth DB connected");
};

const getDB = () => {
  if (!db) throw new Error("Database not connected");
  return db;
};

const getClient = () => client;

module.exports = { connectDB, getDB, getClient };