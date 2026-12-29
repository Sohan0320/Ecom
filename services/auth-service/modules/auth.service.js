const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const {
  getUserByEmail,
  createUser,
  getUserById
} = require("./auth.repository");

const {
  createRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeAllUserSessions
} = require("../modules/session/session.service");

const registerUser = async (userData) => {
  const { name, email, password } = userData;

  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const result = await createUser({
    name,
    email,
    password: hashedPassword,
    role: "customer"
  });

  return {
    id: result.insertedId,
    name,
    email,
    role: "customer"
  };
};

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "15m"
    }
  );
};

const loginUser = async (email, password) => {
  const user = await getUserByEmail(email);

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  const accessToken = generateAccessToken(user);

  const refreshToken = await createRefreshToken(
    user._id,
    Number(process.env.REFRESH_TOKEN_EXPIRES_IN || 604800)
  );

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    accessToken,
    refreshToken
  };
};

const refreshAccessToken = async (oldToken) => {
  const expiresIn = Number(
    process.env.REFRESH_TOKEN_EXPIRES_IN || 604800
  );

  const rotated = await rotateRefreshToken(oldToken, expiresIn);

  const user = await getUserById(rotated.userId.toString());

  if (!user) {
    throw new Error("User no longer exists");
  }

  return {
    accessToken: generateAccessToken(user),
    refreshToken: rotated.token
  };
};

const logoutUser = async (refreshToken) => {
  const revoked = await revokeRefreshToken(refreshToken);

  if (!revoked) {
    throw new Error("Invalid refresh token");
  }

  return { message: "Logged out successfully" };
};

const logoutAllDevices = async (userId) => {
  const result = await revokeAllUserSessions(userId);

  return {
    message: "All sessions revoked successfully",
    revokedCount: result.modifiedCount
  };
};
module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  logoutAllDevices
};