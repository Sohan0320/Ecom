const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");

const users = () => getDB().collection("users");

const getUserByEmail = async (email) => {
  return users().findOne({ email });
};

const createUser = async (userData) => {
  const now = new Date();

  return users().insertOne({
    ...userData,
    createdAt: now,
    updatedAt: now
  });
};

const getUserById = async (userId) => {
  if (!ObjectId.isValid(userId)) return null;

  return users().findOne({ _id: new ObjectId(userId) });
};
const updateUserPassword = async (userId, hashedPassword) => {
  return users().updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        password: hashedPassword,
        updatedAt: new Date()
      }
    }
  );
};
module.exports = {
  getUserByEmail,
  createUser,
  getUserById,
  updateUserPassword
};