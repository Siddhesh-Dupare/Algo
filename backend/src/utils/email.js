import nodemailer from "nodemailer";
import "dotenv/config";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendVerificationEmail = async (email, token) => {
  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  await transporter.sendMain({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Verify your email",
    html: `
    <p>Click to verify: <a href="${verifyUrl}">${verifyUrl}</a></p>
    <p>Expires in 1 hour.</p>
    `,
  });
};

export const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  await transporter.sendMain({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Reset your password",
    html: `
    <p>Reset your password</p>
    <p>Click to verify: <a href="${verifyUrl}">${verifyUrl}</a></p>
    `,
  });
};
