const nodemailer = require('nodemailer');
const { pool } = require('../config/db');

// Create email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'your-app-password',
  },
});

// Email Templates
const emailTemplates = {
  bookingConfirmation: (userName, bookTitle, author, issueDate, returnDate) => ({
    subject: `Book Booking Confirmation - ${bookTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #667eea;">📚 Book Booking Confirmation</h2>
        <p>Dear <strong>${userName}</strong>,</p>
        <p>Your book has been successfully issued!</p>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Book Title:</strong> ${bookTitle}</p>
          <p><strong>Author:</strong> ${author}</p>
          <p><strong>Issue Date:</strong> ${issueDate}</p>
          <p><strong>Return Date:</strong> ${returnDate}</p>
        </div>
        
        <p>Please return the book by the due date.</p>
        <p>Best regards,<br/>Library Management System</p>
      </div>
    `,
  }),

  dueReminder: (userName, bookTitle, author, returnDate, daysRemaining) => ({
    subject: `Book Due Reminder - ${bookTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f39c12;">⏰ Book Return Reminder</h2>
        <p>Dear <strong>${userName}</strong>,</p>
        <p>This is a friendly reminder that your book is due soon!</p>
        
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Book Title:</strong> ${bookTitle}</p>
          <p><strong>Author:</strong> ${author}</p>
          <p><strong>Due Date:</strong> ${returnDate}</p>
          <p><strong>Days Remaining:</strong> ${daysRemaining}</p>
        </div>
        
        <p>Please return the book on time to avoid late fees.</p>
        <p>Best regards,<br/>Library Management System</p>
      </div>
    `,
  }),

  returnConfirmation: (userName, bookTitle, author, returnDate) => ({
    subject: `Book Return Confirmation - ${bookTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #27ae60;">✅ Book Return Confirmation</h2>
        <p>Dear <strong>${userName}</strong>,</p>
        <p>Your book has been successfully returned!</p>
        
        <div style="background-color: #d4edda; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Book Title:</strong> ${bookTitle}</p>
          <p><strong>Author:</strong> ${author}</p>
          <p><strong>Return Date:</strong> ${returnDate}</p>
        </div>
        
        <p>Thank you for using our library!</p>
        <p>Best regards,<br/>Library Management System</p>
      </div>
    `,
  }),

  fineNotification: (userName, bookTitle, fine, daysOverdue) => ({
    subject: `Fine Notice - Overdue Book`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #e74c3c;">💰 Fine Notification</h2>
        <p>Dear <strong>${userName}</strong>,</p>
        <p>You have an outstanding fine for an overdue book.</p>
        
        <div style="background-color: #f8d7da; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Book Title:</strong> ${bookTitle}</p>
          <p><strong>Days Overdue:</strong> ${daysOverdue}</p>
          <p><strong>Fine Amount:</strong> ₹${fine}</p>
        </div>
        
        <p>Please pay the fine at the earliest to avoid further penalties.</p>
        <p>Best regards,<br/>Library Management System</p>
      </div>
    `,
  }),

  reservationReady: (userName, bookTitle, author, pickupDate) => ({
    subject: `Your Reservation is Ready - ${bookTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #9b59b6;">🎉 Reservation Ready!</h2>
        <p>Dear <strong>${userName}</strong>,</p>
        <p>Great news! Your reserved book is now available for pickup!</p>
        
        <div style="background-color: #e8d5f2; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Book Title:</strong> ${bookTitle}</p>
          <p><strong>Author:</strong> ${author}</p>
          <p><strong>Please pick up by:</strong> ${pickupDate}</p>
        </div>
        
        <p>Visit the library to pick up your book!</p>
        <p>Best regards,<br/>Library Management System</p>
      </div>
    `,
  }),

  bookAlert: (userName, bookTitle, author) => ({
    subject: `New Book Available - ${bookTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3498db;">📖 New Book Alert</h2>
        <p>Dear <strong>${userName}</strong>,</p>
        <p>A new book matching your interests is now available in our library!</p>
        
        <div style="background-color: #d1ecf1; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Book Title:</strong> ${bookTitle}</p>
          <p><strong>Author:</strong> ${author}</p>
        </div>
        
        <p>Check out our library to borrow this book!</p>
        <p>Best regards,<br/>Library Management System</p>
      </div>
    `,
  }),
};

// Send email function
const sendEmail = async (to, emailType, data) => {
  try {
    let emailContent;

    switch (emailType) {
      case 'booking_confirmation':
        emailContent = emailTemplates.bookingConfirmation(
          data.userName,
          data.bookTitle,
          data.author,
          data.issueDate,
          data.returnDate
        );
        break;
      case 'due_reminder':
        emailContent = emailTemplates.dueReminder(
          data.userName,
          data.bookTitle,
          data.author,
          data.returnDate,
          data.daysRemaining
        );
        break;
      case 'return_confirmation':
        emailContent = emailTemplates.returnConfirmation(
          data.userName,
          data.bookTitle,
          data.author,
          data.returnDate
        );
        break;
      case 'fine_notification':
        emailContent = emailTemplates.fineNotification(
          data.userName,
          data.bookTitle,
          data.fine,
          data.daysOverdue
        );
        break;
      case 'reservation_ready':
        emailContent = emailTemplates.reservationReady(
          data.userName,
          data.bookTitle,
          data.author,
          data.pickupDate
        );
        break;
      case 'book_alert':
        emailContent = emailTemplates.bookAlert(
          data.userName,
          data.bookTitle,
          data.author
        );
        break;
      default:
        throw new Error('Unknown email type');
    }

    // Send email
    const info = await transporter.sendMail({
      from: `"Library Management" <${process.env.EMAIL_USER}>`,
      to,
      subject: emailContent.subject,
      html: emailContent.html,
    });

    // Log successful email
    await pool.query(
      'INSERT INTO email_logs (user_id, email_to, subject, email_type, status, sent_at) VALUES (?, ?, ?, ?, "sent", NOW())',
      [data.userId || null, to, emailContent.subject, emailType]
    );

    return { success: true, messageId: info.messageId };
  } catch (error) {
    // Log failed email
    await pool.query(
      'INSERT INTO email_logs (user_id, email_to, email_type, status, error_message) VALUES (?, ?, ?, "failed", ?)',
      [data.userId || null, to, emailType, error.message]
    );

    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

// Send booking confirmation
exports.sendBookingConfirmation = async (userId, userName, userEmail, bookTitle, author, issueDate, returnDate) => {
  return sendEmail(userEmail, 'booking_confirmation', {
    userId,
    userName,
    bookTitle,
    author,
    issueDate,
    returnDate,
  });
};

// Send due reminder
exports.sendDueReminder = async (userId, userName, userEmail, bookTitle, author, returnDate, daysRemaining) => {
  return sendEmail(userEmail, 'due_reminder', {
    userId,
    userName,
    bookTitle,
    author,
    returnDate,
    daysRemaining,
  });
};

// Send return confirmation
exports.sendReturnConfirmation = async (userId, userName, userEmail, bookTitle, author, returnDate) => {
  return sendEmail(userEmail, 'return_confirmation', {
    userId,
    userName,
    bookTitle,
    author,
    returnDate,
  });
};

// Send fine notification
exports.sendFineNotification = async (userId, userName, userEmail, bookTitle, fine, daysOverdue) => {
  return sendEmail(userEmail, 'fine_notification', {
    userId,
    userName,
    bookTitle,
    fine,
    daysOverdue,
  });
};

// Send reservation ready notification
exports.sendReservationReady = async (userId, userName, userEmail, bookTitle, author, pickupDate) => {
  return sendEmail(userEmail, 'reservation_ready', {
    userId,
    userName,
    bookTitle,
    author,
    pickupDate,
  });
};

// Send book alert
exports.sendBookAlert = async (userId, userName, userEmail, bookTitle, author) => {
  return sendEmail(userEmail, 'book_alert', {
    userId,
    userName,
    bookTitle,
    author,
  });
};

// Verify email configuration
exports.verifyEmailConfiguration = async () => {
  try {
    await transporter.verify();
    return true;
  } catch (error) {
    console.error('Email configuration error:', error);
    return false;
  }
};

module.exports = exports;
