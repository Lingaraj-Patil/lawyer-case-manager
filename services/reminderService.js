// services/reminderService.js
const Case = require('../models/Case');
const Notification = require('../models/Notification');
const User = require('../models/User');
const EmailService = require('./emailService');
const moment = require('moment');

class ReminderService {
  async checkUpcomingCases() {
    try {
      const tomorrow = moment().add(1, 'day');
      const startOfTomorrow = tomorrow.clone().startOf('day').toDate();
      const endOfTomorrow = tomorrow.clone().endOf('day').toDate();

      // Find cases with hearings tomorrow that haven't been reminded yet
      const upcomingCases = await Case.find({
        nextHearingDate: {
          $gte: startOfTomorrow,
          $lte: endOfTomorrow
        },
        reminderSent: false,
        status: { $ne: 'Closed' }
      }).populate('lawyer', 'name email emailNotifications');

      console.log(`Found ${upcomingCases.length} cases for reminder`);

      for (const case_ of upcomingCases) {
        await this.sendReminder(case_);
      }
    } catch (error) {
      console.error('Error checking upcoming cases:', error);
    }
  }

  async sendReminder(case_) {
    try {
      const lawyer = case_.lawyer;
      
      // Create in-app notification
      const notification = new Notification({
        lawyer: lawyer._id,
        case: case_._id,
        title: 'Court Hearing Tomorrow',
        message: `You have a hearing tomorrow for case "${case_.title}" at ${case_.nextHearingTime} in ${case_.courtName}`,
        type: 'reminder',
        scheduledFor: case_.nextHearingDate
      });

      await notification.save();

      // Send email if user has email notifications enabled
      if (lawyer.emailNotifications) {
        const emailHtml = EmailService.generateReminderTemplate(
          lawyer.name,
          case_.title,
          moment(case_.nextHearingDate).format('MMMM Do, YYYY'),
          case_.nextHearingTime,
          case_.courtName
        );

        await EmailService.sendReminderEmail(
          lawyer.email,
          `Court Hearing Reminder - ${case_.title}`,
          emailHtml
        );
      }

      // Mark reminder as sent
      case_.reminderSent = true;
      await case_.save();

      console.log(`Reminder sent for case: ${case_.title} to ${lawyer.email}`);
    } catch (error) {
      console.error('Error sending reminder for case:', case_._id, error);
    }
  }

  async createManualReminder(caseId, lawyerId, message) {
    try {
      const notification = new Notification({
        lawyer: lawyerId,
        case: caseId,
        title: 'Manual Reminder',
        message,
        type: 'reminder',
        scheduledFor: new Date()
      });

      await notification.save();
      return notification;
    } catch (error) {
      console.error('Error creating manual reminder:', error);
      throw error;
    }
  }
}

module.exports = new ReminderService();