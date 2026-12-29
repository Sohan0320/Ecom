const { getDB, getClient } = require("../../config/database");
const { ObjectId } = require("mongodb");
const collection = () => getDB().collection("refresh_tokens");

const createSession = async (userId, tokenHash, expiresAt) => {
  return collection().insertOne({
    userId,
    tokenHash,
    expiresAt,
    createdAt: new Date(),
    revokedAt: null
  });
};

const getSessionByTokenHash = async (tokenHash) => {
  return collection().findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() }
  });
};

const revokeSession = async (tokenHash) => {
  return collection().updateOne(
    {
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() }
    },
    { $set: { revokedAt: new Date() } }
  );
};

const revokeAllUserSessions = async (userId) => {
  return collection().updateMany(
    {
      userId: new ObjectId(userId),
      revokedAt: null
    },
    {
      $set: { revokedAt: new Date() }
    }
  );
};

const rotateRefreshTokenInDB = async (
  oldTokenHash,
  newTokenHash,
  userId,
  expiresAt
) => {
  const client = getClient();
  const session = client.startSession();

  try {
    await session.withTransaction(async () => {
      const result = await collection().updateOne(
        {
          tokenHash: oldTokenHash,
          userId,
          revokedAt: null,
          expiresAt: { $gt: new Date() }
        },
        { $set: { revokedAt: new Date() } },
        { session }
      );

      if (result.modifiedCount !== 1) {
        throw new Error("Invalid or expired refresh token");
      }

      await collection().insertOne(
        {
          userId,
          tokenHash: newTokenHash,
          expiresAt,
          createdAt: new Date(),
          revokedAt: null
        },
        { session }
      );
    });

    return true;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createSession,
  getSessionByTokenHash,
  revokeSession,
  revokeAllUserSessions,
  rotateRefreshTokenInDB
};