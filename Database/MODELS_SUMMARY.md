# Sequelize Models and Migrations - Complete Summary

## ✅ What Has Been Created

### Models (7 total)
1. **Role.js** - User roles (admin, employer, candidate)
2. **User.js** - User accounts
3. **EmployerProfile.js** - Employer/company profiles
4. **CandidateProfile.js** - Candidate/job seeker profiles
5. **Job.js** - Job postings
6. **Application.js** - Job applications
7. **Payment.js** - Payment transactions

### Migrations (7 total)
1. **20240101000001-create-roles.js** - Creates roles table
2. **20240101000002-create-users.js** - Creates users table
3. **20240101000003-create-employer-profiles.js** - Creates employer_profiles table
4. **20240101000004-create-candidate-profiles.js** - Creates candidate_profiles table
5. **20240101000005-create-jobs.js** - Creates jobs table
6. **20240101000006-create-applications.js** - Creates applications table
7. **20240101000007-create-payments.js** - Creates payments table

### Seeders (2 total)
1. **20240101000001-seed-roles.js** - Seeds roles and admin user
2. **20240101000002-seed-sample-data.js** - Seeds sample employer, candidate, and job

### Configuration Files
- **src/models/index.js** - Model loader with all associations
- **src/config/database.js** - Sequelize connection (already existed)
- **src/config/config.json** - Sequelize CLI configuration
- **.sequelizerc** - Sequelize CLI paths configuration

## 📋 Model Definitions

### 1. Role Model
```javascript
{
  id: INTEGER (PK, Auto-increment)
  name: STRING(50) (Unique: admin/employer/candidate)
}
```

### 2. User Model
```javascript
{
  id: INTEGER (PK, Auto-increment)
  name: STRING(255)
  email: STRING(255) (Unique)
  passwordHash: STRING(255)
  role: STRING(50) (admin/employer/candidate)
  status: STRING(50) (active/inactive/suspended)
  createdAt: DATE
  updatedAt: DATE
}
```

### 3. EmployerProfile Model
```javascript
{
  id: INTEGER (PK, Auto-increment)
  userId: INTEGER (FK → users.id, Unique)
  companyName: STRING(255)
  about: TEXT
  logoUrl: STRING(500) (nullable)
  website: STRING(255) (nullable)
  createdAt: DATE
  updatedAt: DATE
}
```

### 4. CandidateProfile Model
```javascript
{
  id: INTEGER (PK, Auto-increment)
  userId: INTEGER (FK → users.id, Unique)
  skills: TEXT
  education: JSONB (Array of education objects)
  experience: JSONB (Array of experience objects)
  resumeUrl: STRING(500) (nullable)
  createdAt: DATE
  updatedAt: DATE
}
```

### 5. Job Model
```javascript
{
  id: INTEGER (PK, Auto-increment)
  employerId: INTEGER (FK → employer_profiles.id)
  title: STRING(255)
  description: TEXT
  location: STRING(255) (nullable)
  salaryRange: STRING(100) (nullable)
  type: STRING(50) (full-time/part-time/contract/internship/remote)
  status: STRING(50) (active/closed/draft)
  createdAt: DATE
  updatedAt: DATE
}
```

### 6. Application Model
```javascript
{
  id: INTEGER (PK, Auto-increment)
  jobId: INTEGER (FK → jobs.id)
  candidateId: INTEGER (FK → candidate_profiles.id)
  status: STRING(50) (pending/reviewed/shortlisted/rejected/accepted)
  coverLetter: TEXT (nullable)
  resumeSnapshot: TEXT (nullable)
  createdAt: DATE
  updatedAt: DATE
  Unique constraint: (jobId, candidateId)
}
```

### 7. Payment Model
```javascript
{
  id: INTEGER (PK, Auto-increment)
  userId: INTEGER (FK → users.id)
  provider: STRING(50) (stripe/paypal/razorpay/other)
  amount: DECIMAL(10,2)
  status: STRING(50) (pending/completed/failed/refunded)
  reference: STRING(255) (nullable, unique)
  createdAt: DATE
  updatedAt: DATE
}
```

## 🔗 Associations

### User Associations
- `User.hasOne(EmployerProfile)` → `user.employerProfile`
- `User.hasOne(CandidateProfile)` → `user.candidateProfile`
- `User.hasMany(Payment)` → `user.payments`

### EmployerProfile Associations
- `EmployerProfile.belongsTo(User)` → `employerProfile.user`
- `EmployerProfile.hasMany(Job)` → `employerProfile.jobs`

### CandidateProfile Associations
- `CandidateProfile.belongsTo(User)` → `candidateProfile.user`
- `CandidateProfile.hasMany(Application)` → `candidateProfile.applications`

### Job Associations
- `Job.belongsTo(EmployerProfile)` → `job.employer`
- `Job.hasMany(Application)` → `job.applications`

### Application Associations
- `Application.belongsTo(Job)` → `application.job`
- `Application.belongsTo(CandidateProfile)` → `application.candidate`

### Payment Associations
- `Payment.belongsTo(User)` → `payment.user`

## 🚀 Quick Start Commands

### Run Migrations (Create Tables)
**PowerShell:**
```powershell
cd C:\Users\family\Desktop\IT-Catalyst\backend
cmd /c npm run migrate
```

**Command Prompt:**
```cmd
cd C:\Users\family\Desktop\IT-Catalyst\backend
npm run migrate
```

### Run Seeders (Populate Data)
**PowerShell:**
```powershell
cmd /c npm run seed
```

**Command Prompt:**
```cmd
npm run seed
```

### Undo Migrations (if needed)
**PowerShell:**
```powershell
cmd /c npm run migrate:undo:all
```

### Undo Seeders (if needed)
**PowerShell:**
```powershell
cmd /c npm run seed:undo:all
```

## 📝 Seeded Data

After running seeders, you'll have:

### Roles (3)
- admin
- employer
- candidate

### Users (3)
1. **Admin User**
   - Email: `admin@example.com`
   - Password: `Admin@123`
   - Role: admin

2. **Employer User**
   - Email: `employer@example.com`
   - Password: `Employer@123`
   - Role: employer

3. **Candidate User**
   - Email: `candidate@example.com`
   - Password: `Candidate@123`
   - Role: candidate

### Sample Data
- 1 Employer Profile (Tech Solutions Inc.)
- 1 Candidate Profile (with skills, education, experience)
- 1 Job Posting (Senior Full Stack Developer)

## 🧪 Testing the Setup

### 1. Verify Database Tables
Open pgAdmin and check that all 7 tables exist:
- roles
- users
- employer_profiles
- candidate_profiles
- jobs
- applications
- payments

### 2. Verify Seeded Data
Check that:
- Roles table has 3 rows
- Users table has 3 rows
- Employer profiles has 1 row
- Candidate profiles has 1 row
- Jobs table has 1 row

### 3. Test Server Connection
Start the server:
```powershell
cmd /c npm run dev
```

You should see:
```
✅ Database connection established successfully
🚀 Server is running on port 5000
```

### 4. Test Models in Code
You can test models by creating a simple script:

```javascript
const { User, Job, EmployerProfile } = require('./src/models');

// Test query
User.findOne({ where: { email: 'admin@example.com' } })
  .then(user => console.log('User found:', user.name))
  .catch(err => console.error('Error:', err));
```

## 📚 Documentation Files

- **SEQUELIZE_SETUP.md** - Detailed setup guide
- **RUN_COMMANDS.md** - Step-by-step command instructions
- **MODELS_SUMMARY.md** - This file (complete overview)

## ⚠️ Important Notes

1. **Password in config.json**: Make sure `src/config/config.json` has the correct PostgreSQL password matching your `.env` file.

2. **Database must exist**: Ensure the database `it_catalyst_dev` exists before running migrations.

3. **Run migrations first**: Always run migrations before seeders.

4. **Foreign Key Constraints**: All foreign keys have `CASCADE` delete, so deleting a user will delete related profiles.

5. **Unique Constraints**: 
   - Email in users table is unique
   - User can have only one employer profile
   - User can have only one candidate profile
   - Application has unique constraint on (jobId, candidateId)

## 🎯 Next Steps

After running migrations and seeders:
1. Test the models in your application code
2. Create API routes using these models
3. Implement authentication middleware
4. Build out controllers and services
5. Add more seed data as needed

