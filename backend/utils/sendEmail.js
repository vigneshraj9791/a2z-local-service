// ============================================================
// FILE: backend/utils/sendEmail.js
// ============================================================
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send OTP Email
 */
const sendOTPEmail = async ({ to, otp, type, bookingId }) => {
  let subject, html;

  if (type === 'completion') {
    subject = `✅ Work Completion OTP - Booking #${bookingId}`;
    html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0f0c29;color:#fff;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#667eea,#764ba2);padding:30px;text-align:center;">
          <h1 style="margin:0;font-size:28px;">🔧 LocalServe</h1>
          <p style="margin:8px 0 0;opacity:0.9;">Work Completion Verification</p>
        </div>
        <div style="padding:30px;">
          <h2 style="color:#a78bfa;">Your Work Completion OTP</h2>
          <p>The staff member has completed the work for Booking <strong>#${bookingId}</strong>.</p>
          <p>Share this OTP with the staff to confirm payment:</p>
          <div style="background:linear-gradient(135deg,#667eea,#764ba2);border-radius:12px;padding:20px;text-align:center;margin:20px 0;">
            <h1 style="margin:0;font-size:48px;letter-spacing:12px;color:#fff;">${otp}</h1>
          </div>
          <p style="color:#f87171;">⚠️ This OTP expires in <strong>10 minutes</strong>. Do not share with anyone other than the assigned staff.</p>
        </div>
        <div style="padding:20px;text-align:center;background:#1a1a3e;color:#888;">
          <p>© 2024 LocalServe - Local Service System</p>
        </div>
      </div>
    `;
  } else if (type === 'payment') {
    subject = `💳 Payment Confirmation OTP - LocalServe`;
    html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0f0c29;color:#fff;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#f093fb,#f5576c);padding:30px;text-align:center;">
          <h1 style="margin:0;font-size:28px;">💳 LocalServe</h1>
          <p style="margin:8px 0 0;opacity:0.9;">Payment Verification</p>
        </div>
        <div style="padding:30px;">
          <h2 style="color:#f9a8d4;">Payment OTP</h2>
          <p>Use this OTP to confirm your payment for Booking <strong>#${bookingId}</strong>:</p>
          <div style="background:linear-gradient(135deg,#f093fb,#f5576c);border-radius:12px;padding:20px;text-align:center;margin:20px 0;">
            <h1 style="margin:0;font-size:48px;letter-spacing:12px;color:#fff;">${otp}</h1>
          </div>
          <p style="color:#f87171;">⚠️ Valid for 10 minutes only.</p>
        </div>
      </div>
    `;
  } else {
    subject = `🔐 Login OTP - LocalServe`;
    html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2>Your Login OTP: <strong>${otp}</strong></h2>
        <p>Valid for 10 minutes.</p>
      </div>
    `;
  }

  const mailOptions = { from: `"LocalServe 🔧" <${process.env.EMAIL_USER}>`, to, subject, html };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`📧 OTP email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    return false;
  }
};

/**
 * Send Booking Confirmation Email
 */
const sendBookingConfirmation = async ({ to, booking, serviceName, userName }) => {
  const mailOptions = {
    from: `"LocalServe 🔧" <${process.env.EMAIL_USER}>`,
    to,
    subject: `✅ Booking Confirmed - #${booking.bookingId}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0f0c29;color:#fff;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#667eea,#764ba2);padding:30px;text-align:center;">
          <h1 style="margin:0;">✅ Booking Confirmed!</h1>
        </div>
        <div style="padding:30px;">
          <p>Hi <strong>${userName}</strong>,</p>
          <p>Your booking for <strong>${serviceName}</strong> has been confirmed.</p>
          <table style="width:100%;border-collapse:collapse;margin:20px 0;">
            <tr><td style="padding:10px;border-bottom:1px solid #333;color:#a78bfa;">Booking ID</td><td style="padding:10px;border-bottom:1px solid #333;">#${booking.bookingId}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #333;color:#a78bfa;">Date</td><td style="padding:10px;border-bottom:1px solid #333;">${new Date(booking.scheduledDate).toLocaleDateString()}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #333;color:#a78bfa;">Time</td><td style="padding:10px;border-bottom:1px solid #333;">${booking.scheduledTime}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #333;color:#a78bfa;">Payment</td><td style="padding:10px;border-bottom:1px solid #333;">${booking.paymentMethod.toUpperCase()}</td></tr>
          </table>
        </div>
      </div>
    `,
  };
  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

module.exports = { sendOTPEmail, sendBookingConfirmation };
