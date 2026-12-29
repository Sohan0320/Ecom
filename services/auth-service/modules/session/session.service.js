const crypto = require("crypto");

const {
  createSession,
  getSessionByTokenHash,
  revokeSession,
  revokeAllUserSessions: revokeAllSessionsInDB,
  rotateRefreshTokenInDB
} = require("./session.repository");

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const generateToken = () =>
  crypto.randomBytes(64).toString("hex");

const getExpiry = (expiresIn) =>
  new Date(Date.now() + expiresIn * 1000);

const createRefreshToken = async (userId, expiresIn) => {
  const token = generateToken();
  await createSession(userId, hashToken(token), getExpiry(expiresIn));
  return token;
};

const verifyRefreshToken = async (token) => {
  const session = await getSessionByTokenHash(hashToken(token));

  if (!session) {
    throw new Error("Invalid or expired refresh token");
  }

  return session;
};

const revokeRefreshToken = async (token) => {
  const result = await revokeSession(hashToken(token));
  return result.modifiedCount === 1;
};

const revokeAllUserSessions = async (userId) => {
  return revokeAllSessionsInDB(userId);
};

const rotateRefreshToken = async (oldToken, expiresIn) => {
  const oldTokenHash = hashToken(oldToken);

  const oldSession = await getSessionByTokenHash(oldTokenHash);

  if (!oldSession) {
    throw new Error("Invalid or expired refresh token");
  }

  const newToken = generateToken();

  await rotateRefreshTokenInDB(
    oldTokenHash,
    hashToken(newToken),
    oldSession.userId,
    getExpiry(expiresIn)
  );

  return {
    token: newToken,
    userId: oldSession.userId
  };
};

module.exports = {
  createRefreshToken,
  verifyRefreshToken,
  revokeRefreshToken,
  revokeAllUserSessions,
  rotateRefreshToken
};