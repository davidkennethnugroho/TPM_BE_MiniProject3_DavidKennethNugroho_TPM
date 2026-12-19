const nodemailer = require('nodemailer');

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: Number(process.env.MAILTRAP_PORT) || 2525,
    auth: {
      user: process.env.MAILTRAP_USER,
      pass: process.env.MAILTRAP_PASS
    },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 5000
  });
}

async function sendWelcomeEmail(to) {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.MAIL_FROM || 'noreply@cinevault.local',
    to,
    subject: 'Selamat Datang di CineVault!',
    text: `Halo! Akun CineVault Anda dengan email ${to} berhasil dibuat.`,
    html: `<h2>Selamat Datang di CineVault!</h2><p>Akun Anda dengan email <strong>${to}</strong> berhasil terdaftar.</p>`
  });
}

module.exports = { sendWelcomeEmail };
