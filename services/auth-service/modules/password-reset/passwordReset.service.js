const crypto = require("crypto");
const bcrypt = require("bcrypt");

const {
  getUserByEmail,
  updateUserPassword
} = require("../auth.repository");
const {
  createResetToken,
  findValidResetToken,
  markTokenAsUsed,
  invalidateUserResetTokens
} = require("./passwordReset.repository");
const { sendEmail } = require("../../config/email");

const RESET_TOKEN_EXPIRY =
  Number(process.env.RESET_TOKEN_EXPIRY_MS) || 15 * 60 * 1000;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const forgotPassword = async (email) => {
  const user = await getUserByEmail(email);

  if (!user) {
    return {
      message: "If an account exists with this email, a password reset link will be sent."
    };
  }

  await invalidateUserResetTokens(user._id);

  const resetToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(resetToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY);

  await createResetToken(user._id, tokenHash, expiresAt);

  const clientUrl =
    process.env.CLIENT_URL || "http://localhost:3000";
  const resetLink =
    `${clientUrl.replace(/\/$/, "")}/reset-password?token=${resetToken}`;

  await sendEmail({
    to: user.email,
    subject: "SmartCart AI - Password Reset",
    html: `<p><a href="${resetLink}">Reset Your Password</a></p>`
  });

  return {
    message: "If an account exists with this email, a password reset link will be sent."
  };
};

const resetPassword = async (token, newPassword) => {
  const tokenHash = hashToken(token);
  const resetToken = await findValidResetToken(tokenHash);

  if (!resetToken) {
    const error = new Error("Invalid or expired password reset token");
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  const marked = await markTokenAsUsed(tokenHash);
  if (marked.modifiedCount !== 1) {
    const error = new Error("Password reset token has already been used");
    error.statusCode = 400;
    throw error;
  }

  await updateUserPassword(resetToken.userId, hashedPassword);
  await invalidateUserResetTokens(resetToken.userId);

  return {
    message: "Password has been reset successfully"
  };
};

module.exports = {
  forgotPassword,
  resetPassword
};