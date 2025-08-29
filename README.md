// README.md
/*
# Court Case Management System - Backend

A comprehensive backend API for managing court cases, built with Node.js, Express, and MongoDB.

## Features

- **Authentication**: JWT-based authentication for lawyers
- **Case Management**: Full CRUD operations for court cases
- **Document Upload**: File upload and management for case documents
- **Notifications**: In-app notifications for case reminders
- **Email Reminders**: Automated email reminders for upcoming hearings
- **Calendar Integration**: API endpoints for calendar view of cases

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with the following variables:
   ```
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/court-case-management
   JWT_SECRET=your-super-secret-jwt-key
   EMAIL_USER=your-gmail-address@gmail.com
   EMAIL_APP_PASSWORD=your-gmail-app-password
   ```

4. Set up Gmail App Password:
   - Go to Google Account settings
   - Security > 2-Step Verification
   - App passwords > Generate password for "Mail"
   - Use the generated password in EMAIL_APP_PASSWORD

5. Start the server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new lawyer
- `POST /api/auth/login` - Login lawyer
- `GET /api/auth/me` - Get current user info
- `PUT /api/auth/profile` - Update profile

### Cases
- `GET /api/cases` - Get all cases (with filters)
- `GET /api/cases/:id` - Get single case
- `POST /api/cases` - Create new case
- `PUT /api/cases/:id` - Update case
- `DELETE /api/cases/:id` - Delete case
- `GET /api/cases/calendar/events` - Get calendar events

### Documents
- `POST /api/cases/:id/documents` - Upload document
- `DELETE /api/cases/:caseId/documents/:docId` - Delete document

### Notifications
- `GET /api/notifications` - Get all notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/mark-all-read` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

## Scheduled Tasks

The system automatically checks for upcoming hearings every hour and sends:
- In-app notifications
- Email reminders (if enabled)

## File Structure

```
court-case-backend/
├── models/
│   ├── User.js
│   ├── Case.js
│   └── Notification.js
├── routes/
│   ├── auth.js
│   ├── cases.js
│   └── notifications.js
├── middleware/
│   ├── auth.js
│   └── upload.js
├── services/
│   ├── emailService.js
│   └── reminderService.js
├── scripts/
│   └── seedData.js
├── uploads/
│   └── documents/
├── server.js
├── package.json
└── .env
```

## Free Services Used

- **MongoDB Atlas**: Free tier for database hosting
- **Gmail SMTP**: Free email service for notifications
- **Heroku/Railway/Vercel**: Free hosting options

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Input validation and sanitization
- File upload restrictions
- CORS protection

## Usage

1. Register as a lawyer with your license number
2. Login to receive JWT token
3. Use token in Authorization header: `Bearer <token>`
4. Manage cases, upload documents, and receive reminders

## Testing with Sample Data

Run the seed script to populate with sample data:
```bash
node scripts/seedData.js
```
*/
