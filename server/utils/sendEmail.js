const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  service: 'gmail', // Or your SMTP service
  auth: {
    user: process.env.EMAIL_SENDER,
    pass: process.env.EMAIL_APPPASS,
  },
});

const sendVerificationEmail = async (email, verificationCode) => {
  const verificationUrl = `http://localhost:3000/verify?email=${encodeURIComponent(email)}&code=${verificationCode}`;
  const mailOptions = {
    from: process.env.EMAIL_SENDER,
    to: email,
    subject: 'Verify Your Email',
    html: `
      <p>To complete your registration, please verify your email address.</p>
      <p>Your verification code is: <b>${verificationCode}</b></p>    `,
  };
  await transporter.sendMail(mailOptions);
};
async function sendResetEmail(to, token) {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  const mailOptions = {
    from: process.env.EMAIL_SENDER,
    to,
    subject: 'Password Reset Request',
    html: `<p>You requested a password reset. Click <a href="${resetUrl}">here</a> to reset your password.</p>
           <p>If you did not request this, please ignore this email.</p>`,
  };
  await transporter.sendMail(mailOptions);
}

module.exports = { sendVerificationEmail, sendResetEmail};
