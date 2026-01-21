# YouthVibe 2026 Registration System

A comprehensive team registration system built with React, Express, Prisma, and AWS S3.

## 🚀 Features

### Team Leader Registration

- Personal information with WhatsApp field
- Gender selection (Male/Female/Others)
- Competition category selection
- Document uploads (ID Card, Bonafide Certificate, Team Logo)
- Image compression (max 2000px, 1MB)

### Team Members Management

- Excel file upload with validation
- Manual entry for individual members
- Editable data table with inline editing
- Support for 2-40 team members
- Gender ratio statistics

### Save & Resume Draft

- Automatic local storage persistence
- 7-day draft expiry
- Resume modal on return
- Start fresh option

### Payment Integration

- Razorpay payment gateway
- Dynamic pricing based on team size
- Transaction tracking

### Admin Dashboard

- Registration statistics
- Filter by category and status
- Export functionality
- Team management

## 📁 Project Structure

```
├── src/
│   ├── components/
│   │   ├── registration/
│   │   │   ├── ProgressBar.jsx      # 3-step progress indicator
│   │   │   ├── DraftModal.jsx       # Resume/Start fresh modal
│   │   │   ├── LeaderInfoStep.jsx   # Step 1: Leader details
│   │   │   ├── FileUploadZone.jsx   # Drag-drop file upload
│   │   │   ├── TeamMembersStep.jsx  # Step 2: Team members
│   │   │   ├── TeamMemberTable.jsx  # Editable members table
│   │   │   └── ReviewStep.jsx       # Step 3: Review & submit
│   │   ├── RegistrationForm.jsx     # Main form wrapper
│   │   ├── Dashboard.jsx            # Team leader dashboard
│   │   └── AdminDashboard.jsx       # Admin management
│   ├── store/
│   │   └── registrationStore.js     # Zustand state management
│   ├── services/
│   │   ├── api.js                   # API client
│   │   └── s3Upload.js              # S3 upload utilities
│   ├── utils/
│   │   ├── fileUtils.js             # File validation & compression
│   │   ├── excelParser.js           # Excel parsing & validation
│   │   └── receiptTemplate.js       # Receipt HTML generation
│   └── App.jsx                      # Routing setup
├── server/
│   ├── index.js                     # Express server
│   ├── package.json
│   └── prisma/
│       └── seed.js                  # Database seeding
├── prisma/
│   └── schema.prisma                # Database schema
└── .env.example                     # Environment template
```

## 🛠️ Installation

### Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Backend Setup

```bash
# Navigate to server folder
cd server

# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed the database
npm run seed

# Start the server
npm run dev
```

## 🔧 Environment Configuration

1. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

2. Configure the following:

### Database (Neon PostgreSQL)

```env
DATABASE_URL="postgresql://user:pass@ep-xyz.neon.tech/youthvibe?sslmode=require"
```

### AWS S3

```env
AWS_ACCESS_KEY_ID="your-key"
AWS_SECRET_ACCESS_KEY="your-secret"
AWS_REGION="ap-south-1"
AWS_S3_BUCKET="youthvibe-registrations"
```

### Razorpay

```env
RAZORPAY_KEY_ID="rzp_test_xxx"
RAZORPAY_KEY_SECRET="xxx"
```

## 📊 Database Schema

### Team Model

```prisma
model Team {
  id              String           @id @default(uuid())
  teamName        String
  leaderName      String
  leaderEmail     String
  leaderPhone     String
  leaderWhatsapp  String
  gender          String
  collegeName     String
  competition     String
  status          RegistrationStatus @default(DRAFT)
  paymentStatus   PaymentStatus    @default(PENDING)
  registrationCode String?
  idCardUrl       String?
  bonafideUrl     String?
  teamLogoUrl     String?
  members         TeamMember[]
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}
```

### Team Member Model

```prisma
model TeamMember {
  id        String   @id @default(uuid())
  teamId    String
  name      String
  email     String
  phone     String
  whatsapp  String
  gender    String
  role      String?
  team      Team     @relation(fields: [teamId], references: [id])
}
```

## 📱 Routes

| Path         | Component        | Description                         |
| ------------ | ---------------- | ----------------------------------- |
| `/`          | HomePage         | Landing page with hero and sections |
| `/register`  | RegistrationPage | 3-step registration form            |
| `/dashboard` | DashboardPage    | Team leader dashboard               |
| `/admin`     | AdminPage        | Admin management dashboard          |

## 📋 Excel Template Format

For bulk team member upload, use the following columns:

| Column          | Required | Validation         |
| --------------- | -------- | ------------------ |
| Full Name       | ✅       | Non-empty string   |
| Email           | ✅       | Valid email format |
| Phone Number    | ✅       | Valid phone number |
| WhatsApp Number | ✅       | Valid phone number |
| Gender          | ✅       | Male/Female/Others |
| Role/Position   | ❌       | Optional string    |

Download the template from the Team Members step in the registration form.

## 🔒 Security Features

- JWT authentication for admin access
- Rate limiting on API endpoints
- Helmet security headers
- CORS configuration
- AWS S3 server-side encryption
- Input validation with Zod
- OTP verification for email

## 📧 Email Notifications

The system sends emails for:

- OTP verification
- Registration confirmation
- Payment confirmation
- Receipt with QR code

## 💳 Payment Flow

1. User submits registration
2. System calculates fee based on team size
3. Razorpay order created
4. User completes payment
5. Webhook verifies payment
6. Registration status updated to PAID

## 🎨 UI/UX Features

- Brown/milk color palette (brand consistency)
- Smooth animations (fade-in, slide-up)
- Responsive design
- Progress indicator
- Toast notifications
- Drag-and-drop file upload
- Image preview with compression info
- Editable data tables

## 🧪 Testing

```bash
# Run frontend tests
npm test

# Run backend tests
cd server && npm test
```

## 📦 Deployment

### Frontend (Vercel/Netlify)

```bash
npm run build
```

### Backend (Railway/Render)

```bash
cd server
npm run prisma:migrate deploy
npm start
```

## 👥 Default Admin Credentials

| Email                  | Password       | Role        |
| ---------------------- | -------------- | ----------- |
| admin@youthvibe.in     | YouthVibe2026! | SUPER_ADMIN |
| organizer@youthvibe.in | YouthVibe2026! | ORGANIZER   |
| judge@youthvibe.in     | YouthVibe2026! | JUDGE       |

⚠️ **Change these passwords in production!**

## 📄 License

MIT License - YouthVibe 2026

---

Built with ❤️ for YouthVibe 2026 National Competition
