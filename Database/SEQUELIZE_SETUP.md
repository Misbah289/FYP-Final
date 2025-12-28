# Sequelize Setup Guide

## Overview
This guide explains how to set up and use Sequelize models, migrations, and seeders for the IT Catalyst backend.

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js      # Sequelize connection
│   │   └── config.json      # Sequelize CLI config
│   ├── models/              # Sequelize models
│   │   ├── index.js         # Model associations
│   │   ├── User.js
│   │   ├── Role.js
│   │   ├── EmployerProfile.js
│   │   ├── CandidateProfile.js
│   │   ├── Job.js
│   │   ├── Application.js
│   │   └── Payment.js
│   ├── migrations/          # Database migrations
│   │   ├── 20240101000001-create-roles.js
│   │   ├── 20240101000002-create-users.js
│   │   ├── 20240101000003-create-employer-profiles.js
│   │   ├── 20240101000004-create-candidate-profiles.js
│   │   ├── 20240101000005-create-jobs.js
│   │   ├── 20240101000006-create-applications.js
│   │   └── 20240101000007-create-payments.js
│   └── seeders/             # Database seeders
│       ├── 20240101000001-seed-roles.js
│       └── 20240101000002-seed-sample-data.js
└── .sequelizerc             # Sequelize CLI config
```

## Models Created

### 1. Role
- `id` (INTEGER, Primary Key)
- `name` (STRING, Unique: admin/employer/candidate)

### 2. User
- `id` (INTEGER, Primary Key)
- `name` (STRING)
- `email` (STRING, Unique)
- `passwordHash` (STRING)
- `role` (STRING: admin/employer/candidate)
- `status` (STRING: active/inactive/suspended)
- `createdAt`, `updatedAt` (DATE)

### 3. EmployerProfile
- `id` (INTEGER, Primary Key)
- `userId` (INTEGER, Foreign Key → users.id)
- `companyName` (STRING)
- `about` (TEXT)
- `logoUrl` (STRING, nullable)
- `website` (STRING, nullable)
- `createdAt`, `updatedAt` (DATE)

### 4. CandidateProfile
- `id` (INTEGER, Primary Key)
- `userId` (INTEGER, Foreign Key → users.id)
- `skills` (TEXT)
- `education` (JSONB)
- `experience` (JSONB)
- `resumeUrl` (STRING, nullable)
- `createdAt`, `updatedAt` (DATE)

### 5. Job
- `id` (INTEGER, Primary Key)
- `employerId` (INTEGER, Foreign Key → employer_profiles.id)
- `title` (STRING)
- `description` (TEXT)
- `location` (STRING, nullable)
- `salaryRange` (STRING, nullable)
- `type` (STRING: full-time/part-time/contract/internship/remote)
- `status` (STRING: active/closed/draft)
- `createdAt`, `updatedAt` (DATE)

### 6. Application
- `id` (INTEGER, Primary Key)
- `jobId` (INTEGER, Foreign Key → jobs.id)
- `candidateId` (INTEGER, Foreign Key → candidate_profiles.id)
- `status` (STRING: pending/reviewed/shortlisted/rejected/accepted)
- `coverLetter` (TEXT, nullable)
- `resumeSnapshot` (TEXT, nullable)
- `createdAt`, `updatedAt` (DATE)
- Unique constraint on (jobId, candidateId)

### 7. Payment
- `id` (INTEGER, Primary Key)
- `userId` (INTEGER, Foreign Key → users.id)
- `provider` (STRING: stripe/paypal/razorpay/other)
- `amount` (DECIMAL)
- `status` (STRING: pending/completed/failed/refunded)
- `reference` (STRING, nullable, unique)
- `createdAt`, `updatedAt` (DATE)

## Associations

- **User** hasOne **EmployerProfile**
- **User** hasOne **CandidateProfile**
- **User** hasMany **Payment**
- **EmployerProfile** belongsTo **User**
- **EmployerProfile** hasMany **Job**
- **CandidateProfile** belongsTo **User**
- **CandidateProfile** hasMany **Application**
- **Job** belongsTo **EmployerProfile**
- **Job** hasMany **Application**
- **Application** belongsTo **Job**
- **Application** belongsTo **CandidateProfile**
- **Payment** belongsTo **User**

## Running Migrations and Seeders

### Step 1: Make sure your database is running
Ensure PostgreSQL is running and the database `it_catalyst_dev` exists.

### Step 2: Update config.json (if needed)
Edit `src/config/config.json` and update the password to match your PostgreSQL password.

### Step 3: Run migrations
This creates all the tables in your database:

**In PowerShell:**
```powershell
cmd /c npm run migrate
```

**In Command Prompt:**
```cmd
npm run migrate
```

### Step 4: Run seeders
This populates the database with initial data:

**In PowerShell:**
```powershell
cmd /c npm run seed
```

**In Command Prompt:**
```cmd
npm run seed
```

### Step 5: Verify
Check your database in pgAdmin to see:
- All tables created
- Roles table with 3 roles (admin, employer, candidate)
- Users table with 3 users:
  - Admin: admin@example.com / Admin@123
  - Employer: employer@example.com / Employer@123
  - Candidate: candidate@example.com / Candidate@123
- Sample employer profile, candidate profile, and job

## Using Models in Your Code

Import models from the models index:

```javascript
const { User, Job, Application } = require('./models');

// Create a user
const user = await User.create({
  name: 'John Doe',
  email: 'john@example.com',
  passwordHash: hashedPassword,
  role: 'candidate',
  status: 'active'
});

// Find with associations
const job = await Job.findOne({
  where: { id: 1 },
  include: [
    {
      model: EmployerProfile,
      as: 'employer',
      include: [{ model: User, as: 'user' }]
    }
  ]
});

// Find user with profile
const user = await User.findOne({
  where: { email: 'candidate@example.com' },
  include: [
    { model: CandidateProfile, as: 'candidateProfile' }
  ]
});
```

## Troubleshooting

### Migration errors
- Make sure the database exists
- Check that PostgreSQL is running
- Verify the password in `config.json` matches your `.env` file

### Seeder errors
- Run migrations first
- Check that the admin user doesn't already exist

### Connection errors
- Verify PostgreSQL is running
- Check database credentials in `.env` and `config.json`
- Ensure the database `it_catalyst_dev` exists

## Additional Commands

### Undo last migration
```cmd
cmd /c npx sequelize-cli db:migrate:undo
```

### Undo all migrations
```cmd
cmd /c npx sequelize-cli db:migrate:undo:all
```

### Undo last seeder
```cmd
cmd /c npx sequelize-cli db:seed:undo
```

### Undo all seeders
```cmd
cmd /c npx sequelize-cli db:seed:undo:all
```

