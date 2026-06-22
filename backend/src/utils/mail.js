const nodemailer = require("nodemailer");

function isMailConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendCredentialsEmail({ to, name, email, password }) {
  if (!isMailConfigured()) {
    console.warn("SMTP not configured — credentials email skipped");
    return { sent: false, reason: "SMTP not configured" };
  }

  const from =
    process.env.SMTP_FROM ||
    `"Admin Panel" <${process.env.SMTP_USER}>`;
  const appName = process.env.APP_NAME || "Admin Panel";

  const transport = createTransport();

  await transport.sendMail({
    from,
    to,
    subject: `Your ${appName} account credentials`,
    html: `
      <p>Hello ${name},</p>
      <p>Your account has been created on ${appName}.</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Password:</strong> ${password}</p>
      <p>Please log in and change your password after your first sign-in.</p>
    `
  });

  return { sent: true };
}

module.exports = {
  isMailConfigured,
  sendCredentialsEmail
};
