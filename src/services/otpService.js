import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// In-memory storage for OTPs
const otpStorage = new Map();

// Configure Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const generateAndSendOtp = async (email) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStorage.set(email, otp);

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Sai Hospital - Verification Code",
    text: `Your OTP is: ${otp}\n\nIf you did not request this, please ignore.`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${email}`);
  } catch (error) {
    console.error(`Failed to send email to ${email}:`, error.message);
  }

  console.log("========== MOCK EMAIL ==========");
  console.log("To: " + email);
  console.log("OTP: " + otp);
  console.log("================================");
};

export const sendPasswordResetOtp = async (email) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStorage.set(email, otp);

  const messageBody = `Dear User,

We received a request to reset your password for your account.

Please use the following One-Time Password (OTP) to continue the password reset process:

OTP: ${otp}

This code will expire in 10 minutes. For your security, please do not share this OTP with anyone.

If you did not request a password reset, please ignore this email.

Best regards,
Sai Hospital Team`;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Password Reset Request - Sai Hospital",
    text: messageBody,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error(`Failed to send password reset email to ${email}:`, error.message);
  }

  console.log("========== MOCK PASSWORD RESET EMAIL ==========");
  console.log("To: " + email);
  console.log("Body: \n" + messageBody);
  console.log("===============================================");
};

export const sendPasswordResetSuccessEmail = async (email) => {
  const messageBody = `Dear User,

Your account password has been successfully reset after OTP verification.

You can now log in to your account using your new password. If you made this request, no further action is required.

If you did not request this password reset, please contact our support team immediately to secure your account.

Thank you for using our services.

Best regards,
Sai Hospital Support Team
Email: support@saihospital.com`;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Password Reset Successful - Sai Hospital",
    text: messageBody,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error(`Failed to send password reset success email to ${email}:`, error.message);
  }

  console.log("========== MOCK PASSWORD RESET SUCCESS EMAIL ==========");
  console.log("To: " + email);
  console.log("Body: \n" + messageBody);
  console.log("=======================================================");
};

export const verifyOtp = (identifier, otp) => {
  if (otp && otp === otpStorage.get(identifier)) {
    otpStorage.delete(identifier); // OTP is single-use
    return true;
  }
  return false;
};

export const sendNotification = async (contactEmail, subject, messageBody) => {
  if (contactEmail) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: contactEmail,
      subject: subject,
      text: messageBody,
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log(`Email notification sent successfully to ${contactEmail}`);
    } catch (error) {
      console.error(`Failed to send email notification to ${contactEmail}:`, error.message);
    }
  }

  console.log("========== NOTIFICATION (EMAIL ONLY) ==========");
  console.log("To: " + contactEmail);
  console.log("Subject: " + subject);
  console.log("Body: \n" + messageBody);
  console.log("===============================================");
};
