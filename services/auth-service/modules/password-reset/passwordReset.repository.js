const { ObjectId } = require("mongodb");
const { getDB } = require("../../config/database");

const collection = () =>
  getDB().collection("password_reset_tokens");

// Create password reset record
const createResetToken = async (userId, tokenHash, expiresAt) => {
  return collection().insertOne({
    userId: new ObjectId(userId),
    tokenHash,
    expiresAt,
    usedAt: null,
    createdAt: new Date()
  });
};

// Find a valid, unused reset token
const findValidResetToken = async (tokenHash) => {
  return collection().findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() }
  });
};

// Mark reset token as used
const markTokenAsUsed = async (tokenHash) => {
  return collection().updateOne(
    {
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() }
    },
    {
      $set: { usedAt: new Date() }
    }
  );
};

// Invalidate all outstanding reset tokens for a user
const invalidateUserResetTokens = async (userId) => {
  return collection().updateMany(
    {
      userId: new ObjectId(userId),
      usedAt: null
    },
    {
      $set: { usedAt: new Date() }
    }
  );
};

module.exports = {
  createResetToken,
  findValidResetToken,
  markTokenAsUsed,
  invalidateUserResetTokens
};