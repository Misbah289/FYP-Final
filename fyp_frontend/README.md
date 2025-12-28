# IT Catalyst - AI-Powered Recruitment Platform

A modern, full-featured recruitment platform built with React, featuring AI-powered job matching, intelligent candidate screening, and comprehensive dashboards for employers and candidates.

## 🚀 Features

### For Candidates
- **Professional Profile Creation** - Build comprehensive profiles with skills, experience, and certifications
- **Smart Job Search** - AI-powered job recommendations based on your profile
- **Resume Management** - Upload and manage your resume with one-click applications
- **Application Tracking** - Track all your job applications in one place
- **Skill Assessment** - Take tests to showcase your abilities

### For Employers
- **Company Profile Setup** - Create detailed company profiles
- **Job Posting** - Post jobs with detailed requirements and benefits
- **Application Management** - View and manage candidate applications
- **Analytics Dashboard** - Track job performance and applicant metrics

### For Admins
- **System Overview** - Monitor all platform activity
- **User Management** - View all registered users
- **Job Management** - Oversee all posted jobs
- **Analytics** - Track platform statistics and metrics

## 🎯 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm start
```

The application will open at [http://localhost:3000](http://localhost:3000)

## 🧪 Testing the Application

### 1. Admin Access
**Email:** admin@itcatalyst.com  
**Password:** admin123

- Access the admin dashboard
- View all users and jobs
- Monitor platform statistics

### 2. Testing as a Candidate

**Step 1: Sign Up**
1. Go to `/signup`
2. Fill in your details
3. Select "Candidate" as your role
4. Click "Create Account"

**Step 2: Complete Your Profile**
1. You'll be redirected to the profile page
2. Upload a profile picture
3. Fill in contact information
4. Add your education and experience
5. **Important:** Add at least one skill (required)
6. Add certificates (optional)
7. Add portfolio link (optional)
8. Upload your resume
9. Click "Save Profile & Go to Dashboard"

**Step 3: Explore Candidate Features**
- View your personalized dashboard with stats
- Browse job listings in Job Market
- Apply for jobs
- Track your applications
- View job recommendations
- Edit your profile anytime

### 3. Testing as an Employer

**Step 1: Sign Up**
1. Go to `/signup`
2. Fill in your details
3. Select "Employer" as your role
4. Click "Create Account"

**Step 2: Complete Company Profile**
1. You'll be redirected to the company profile page
2. Upload company logo
3. Fill in company name (required)
4. Add contact email and phone
5. Add company address (required)
6. Add website URL
7. Select industry and company size
8. Write company description
9. Click "Save Profile & Go to Dashboard"

**Step 3: Post a Job**
1. Click "Post New Job" button
2. Fill in job details:
   - Job title
   - Location
   - Salary range
   - Job type
   - Job description
   - Requirements
   - Benefits
3. Click "Post Job"

**Step 4: Manage Jobs**
- View all your posted jobs
- See application statistics
- Delete jobs
- View applicants (coming soon)

## 📱 Page Routes

### Public Pages
- `/` - Home page with features overview
- `/features` - Detailed features page
- `/job-market` - Browse all available jobs
- `/login` - User login
- `/signup` - User registration

### Candidate Pages
- `/candidate-profile` - Create/complete profile
- `/candidate/edit-profile` - Edit existing profile
- `/candidate-dashboard` - Candidate dashboard
- `/job/:jobId` - Job details page
- `/job/:jobId/apply` - Job application form

### Employer Pages
- `/employer-profile` - Create/complete company profile
- `/employer-dashboard` - Employer dashboard
- `/post-job` - Post a new job

### Admin Pages
- `/admin` - Admin dashboard

## 🎨 Design Features

- **Modern UI/UX** - Clean, professional design with smooth animations
- **Responsive Design** - Works perfectly on all devices
- **Consistent Color Scheme** - Cyan and blue gradient theme throughout
- **Framer Motion Animations** - Smooth, engaging transitions
- **Tailwind CSS** - Utility-first CSS framework
- **React Icons** - Beautiful, consistent icons

## 🛠️ Technologies Used

- **React 18** - Modern React with Hooks
- **React Router v7** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animation library
- **React Icons** - Icon library
- **LocalStorage** - Client-side data persistence (demo purposes)

## 📝 Important Notes

### Data Persistence
This is a **frontend-only demo application** that uses browser LocalStorage for data persistence. This means:
- Data is stored locally in your browser
- Data persists across sessions
- Clearing browser data will reset the application
- No backend API is required

### Authentication
- Authentication is handled client-side
- Passwords are stored in plain text (for demo purposes only)
- In production, you would need proper backend authentication

### Default Jobs
The application includes 4 default job listings for demonstration. These cannot be deleted but you can add your own jobs as an employer.

## 🔧 Development

### Available Scripts

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Eject from Create React App (irreversible)
npm run eject
```

### Project Structure

```
src/
├── components/          # Reusable components
│   ├── auth/           # Authentication components
│   ├── candidate/      # Candidate-specific components
│   └── navbar/         # Navigation components
├── pages/              # Page components
│   ├── admin/          # Admin pages
│   ├── candidate/      # Candidate pages
│   ├── employer/       # Employer pages
│   └── homepage/       # Home page
├── routes/             # Route configuration
├── utils/              # Utility functions
└── App.js              # Main application component
```

## 🎯 Testing Checklist

### As Candidate
- [ ] Sign up with candidate role
- [ ] Complete profile with all required fields
- [ ] Add at least one skill
- [ ] Upload resume
- [ ] View dashboard
- [ ] Browse job market
- [ ] View job details
- [ ] Apply for a job
- [ ] Edit profile

### As Employer
- [ ] Sign up with employer role
- [ ] Complete company profile
- [ ] Post a new job
- [ ] View posted jobs on dashboard
- [ ] Delete a job
- [ ] View job statistics

### As Admin
- [ ] Login with admin credentials
- [ ] View all users
- [ ] View all posted jobs
- [ ] Check platform statistics

## 🚀 Future Enhancements

- Real-time notifications
- Advanced search filters
- Video interviews
- Chat functionality
- Email notifications
- Backend API integration
- Database persistence
- Real authentication system
- Payment integration
- Advanced analytics

## 📄 License

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## 🤝 Support

For issues or questions, please check the existing code or create an issue in your repository.

---

**Note:** This is a demonstration project for educational purposes. For production use, implement proper backend services, authentication, and data security measures.
