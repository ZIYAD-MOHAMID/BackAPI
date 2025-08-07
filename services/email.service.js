const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  async loadTemplate(templateName, variables = {}) {
    try {
      const templatePath = path.join(__dirname, '..', 'views', 'emails', `${templateName}.html`);
      let template = await fs.readFile(templatePath, 'utf-8');

      // Replace variables in template
      Object.keys(variables).forEach(key => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        template = template.replace(regex, variables[key]);
      });

      return template;
    } catch (error) {
      console.error('Error loading email template:', error);
      return null;
    }
  }
  async sendEmail(to, subject, html, text = null) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject,
        html,
        ...(text && { text }),
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', result.messageId);
      return result;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  async sendVerificationEmail(email, token) {
    const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email/${token}`;
    
    const html = await this.loadTemplate('verification', {
      verificationUrl,
    }) || `
      <h2>Email Verification</h2>
      <p>Please click the link below to verify your email address:</p>
      <a href="${verificationUrl}">Verify Email</a>
      <p>If you didn't request this, please ignore this email.</p>
    `;

    return this.sendEmail(
      email,
      'Verify Your Email Address',
      html,
      `Please verify your email by visiting: ${verificationUrl}`
    );
  }

  async sendPasswordResetEmail(email, token) {
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password/${token}`;
    
    const html = await this.loadTemplate('passwordReset', {
      resetUrl,
    }) || `
      <h2>Password Reset</h2>
      <p>You requested to reset your password. Click the link below to reset it:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>This link will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `;

    return this.sendEmail(
      email,
      'Reset Your Password',
      html,
      `Reset your password by visiting: ${resetUrl}`
    );
  }

  async sendWelcomeEmail(email, name) {
    const html = await this.loadTemplate('welcome', {
      name,
    }) || `
      <h2>Welcome to Blog App!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for joining our blog community. We're excited to have you on board!</p>
      <p>You can now start creating and sharing your amazing content.</p>
      <p>Happy blogging!</p>
    `;

    return this.sendEmail(
      email,
      'Welcome to Blog App!',
      html,
      `Hi ${name}, Welcome to Blog App! Thank you for joining our community.`
    );
  }

  async sendBookingConfirmation(email, bookingDetails) {
    const html = await this.loadTemplate('bookingConfirmation', bookingDetails) || `
      <h2>Booking Confirmed</h2>
      <p>Your booking has been confirmed!</p>
      <p><strong>Service:</strong> ${bookingDetails.service}</p>
      <p><strong>Date:</strong> ${bookingDetails.date}</p>
      <p><strong>Duration:</strong> ${bookingDetails.duration} minutes</p>
      <p>We look forward to seeing you!</p>
    `;

    return this.sendEmail(
      email,
      'Booking Confirmation',
      html
    );
  }

  async sendPaymentConfirmation(email, paymentDetails) {
    const html = await this.loadTemplate('paymentConfirmation', paymentDetails) || `
      <h2>Payment Confirmed</h2>
      <p>Thank you for your payment!</p>
      <p><strong>Amount:</strong> $${paymentDetails.amount}</p>
      <p><strong>Order ID:</strong> ${paymentDetails.orderId}</p>
      <p>Your transaction has been processed successfully.</p>
    `;

    return this.sendEmail(
      email,
      'Payment Confirmation',
      html
    );
  }
}

module.exports = new EmailService();
