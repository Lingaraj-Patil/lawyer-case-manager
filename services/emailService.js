// services/emailService.js
const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail', // Use Gmail's free service
      auth: {
        user: process.env.EMAIL_USER, // Your Gmail address
        pass: process.env.EMAIL_APP_PASSWORD // Gmail App Password (not regular password)
      }
    });
  }

  async sendReminderEmail(to, subject, htmlContent) {
    try {
      const mailOptions = {
        from: `"Court Case Manager" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html: htmlContent
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('Email sending error:', error);
      return { success: false, error: error.message };
    }
  }

  generateReminderTemplate(lawyerName, caseTitle, hearingDate, hearingTime, courtName) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 8px; }
          .header { background: #1f2937; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
          .content { background: white; padding: 20px; border-radius: 0 0 8px 8px; }
          .highlight { background: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Court Hearing Reminder</h2>
          </div>
          <div class="content">
            <p>Dear ${lawyerName},</p>
            
            <p>This is a reminder about your upcoming court hearing:</p>
            
            <div class="highlight">
              <h3>${caseTitle}</h3>
              <p><strong>Date:</strong> ${hearingDate}</p>
              <p><strong>Time:</strong> ${hearingTime}</p>
              <p><strong>Court:</strong> ${courtName}</p>
            </div>
            
            <p>Please ensure you have all necessary documents and are prepared for the hearing.</p>
            
            <p>Best regards,<br>Court Case Management System</p>
          </div>
          <div class="footer">
            <p>This is an automated reminder. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

module.exports = new EmailService();
