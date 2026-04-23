# 🎓 Institute Placement Portal

A full-stack, production-grade Placement Portal supporting three roles: **Admin**, **Student**, and **Company** — built with React.js, Node.js/Express, and MongoDB.

---

## 📁 Project Structure

```
placement-portal/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, login, getMe
│   │   ├── adminController.js     # Admin CRUD, approvals, reports
│   │   ├── companyController.js   # Company dashboard, jobs, applications
│   │   └── studentController.js  # Student dashboard, apply, history
│   ├── middleware/
│   │   └── auth.js                # JWT protect + role authorize
│   ├── models/
│   │   ├── User.js                # Auth user (email, password, role)
│   │   ├── StudentProfile.js      # Student details + status
│   │   ├── CompanyProfile.js      # Company details + approval
│   │   ├── Job.js                 # Placement drives
│   │   └── Application.js        # Student-Job applications
│   ├── routes/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   ├── company.js
│   │   └── student.js
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Express entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── index.js           # Axios client + all API calls
    │   ├── components/
    │   │   └── shared/
    │   │       ├── UI.js          # Reusable components (Button, Modal, Table, etc.)
    │   │       └── Layout.js      # Sidebar + header layout
    │   ├── contexts/
    │   │   └── AuthContext.js     # Auth state, login/logout
    │   ├── pages/
    │   │   ├── Auth.js            # Login + Register
    │   │   ├── admin/
    │   │   │   ├── Dashboard.js
    │   │   │   ├── ManageStudents.js
    │   │   │   ├── ManageCompanies.js
    │   │   │   └── AdminPages.js  # ApproveDrives, Applications, Reports
    │   │   ├── company/
    │   │   │   └── CompanyPages.js  # Dashboard, Profile, Drives, etc.
    │   │   └── student/
    │   │       └── StudentPages.js  # Dashboard, Drives, Applications, etc.
    │   ├── App.js                 # Routes + ProtectedRoute
    │   ├── index.js
    │   └── index.css
    ├── tailwind.config.js
    ├── .env.example
    └── package.json
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **npm** or **yarn**

---

### 1. Clone & Setup

```bash
git clone <repo-url>
cd placement-portal
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/placement_portal
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
ADMIN_EMAIL=admin@institute.edu
ADMIN_PASSWORD=Admin@123
FRONTEND_URL=http://localhost:3000
```

**Start the backend:**
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server starts on **http://localhost:5000**. The admin account is seeded automatically on first run.

---

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

**Start the frontend:**
```bash
npm start
```

The app opens on **http://localhost:3000**.

---

### 4. MongoDB Atlas (Cloud Database)

If using MongoDB Atlas instead of local:

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Click **Connect → Drivers → Node.js**
3. Copy your connection string
4. Update `.env`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/placement_portal?retryWrites=true&w=majority
```

---

## 🔑 Default Credentials

| Role    | Email                  | Password   |
|---------|------------------------|------------|
| Admin   | admin@institute.edu    | Admin@123  |
| Student | Register via /register | Your choice |
| Company | Register via /register | Your choice |

> Admin account is seeded automatically when the backend starts.

---

## 👥 Features by Role

### 🛠 Admin
- Dashboard with stats (students, companies, drives, applications)
- Approve / reject company registrations
- Approve / reject placement drives
- Manage students (view, edit, blacklist/unblacklist)
- Manage companies (view, approve, reject)
- View all applications with filters
- Reports & statistics with charts (year-wise, per-drive)

### 🏢 Company
- Register and set up company profile
- Submit placement drives for admin approval
- View own placement drives with applicant counts
- Review applications per drive (shortlist / select / reject)
- View all shortlisted candidates across drives
- Notifications and recent activity on dashboard

### 👨‍🎓 Student
- Register and set up profile
- Browse available (approved) placement drives
- Apply to open drives with one click
- Track application statuses (Applied / Shortlisted / Selected / Rejected)
- View placement history
- Upload resume (PDF/DOC/DOCX)
- Edit profile (name, branch, CGPA, skills, etc.)

---

## 🔗 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register student or company |
| POST | `/api/auth/login` | Login (all roles) |
| GET | `/api/auth/me` | Get current user + profile |

### Admin (requires admin JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Stats summary |
| GET | `/api/admin/students` | List students (filter: search, branch, status) |
| PUT | `/api/admin/students/:id` | Update student |
| PATCH | `/api/admin/students/:id/blacklist` | Toggle blacklist |
| GET | `/api/admin/companies` | List companies (filter: search, status) |
| PATCH | `/api/admin/companies/:id/approve` | Approve/reject company |
| GET | `/api/admin/jobs` | List all drives |
| PATCH | `/api/admin/jobs/:id/approve` | Approve/reject drive |
| GET | `/api/admin/applications` | All applications |
| GET | `/api/admin/reports` | Placement stats and reports |

### Company (requires company JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/company/dashboard` | Company dashboard stats |
| GET/PUT | `/api/company/profile` | Get/update company profile |
| POST | `/api/company/jobs` | Create placement drive |
| GET | `/api/company/jobs` | List own drives |
| PUT | `/api/company/jobs/:id` | Update drive (pre-approval only) |
| DELETE | `/api/company/jobs/:id` | Delete drive (pending only) |
| GET | `/api/company/jobs/:jobId/applications` | Applications for a drive |
| PATCH | `/api/company/applications/:id/status` | Shortlist/select/reject |
| GET | `/api/company/shortlisted` | All shortlisted candidates |

### Student (requires student JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/student/dashboard` | Student dashboard |
| GET/PUT | `/api/student/profile` | Get/update profile |
| POST | `/api/student/resume` | Upload resume (URL + name) |
| GET | `/api/student/jobs` | Available approved drives |
| POST | `/api/student/jobs/:jobId/apply` | Apply to a drive |
| GET | `/api/student/applications` | My applications |
| GET | `/api/student/history` | Placement history |

---

## 🗄 Database Schema

### Users
```js
{ email, password (bcrypt), role: 'student'|'company'|'admin' }
```

### StudentProfile
```js
{ user (ref), studentId, name, branch, cgpa, phone, skills[], resumeUrl, resumeName, status: 'active'|'blacklisted', graduationYear, about }
```

### CompanyProfile
```js
{ user (ref), companyId, name, hrContactEmail, website, industry, companySize, location, about, approvalStatus: 'pending'|'approved'|'rejected', registrationDate, approvedDate }
```

### Job
```js
{ company (ref), driveId, jobTitle, jobDescription, eligibilityCriteria, ctcPackage, jobLocation, requiredSkills[], applicationDeadline, status: 'pending'|'approved'|'closed'|'rejected' }
```

### Application
```js
{ student (ref), job (ref), applicationId, status: 'applied'|'shortlisted'|'selected'|'rejected', appliedAt }
// Unique index: student + job (no duplicate applications)
```

---

## 🔐 Security

- Passwords hashed with **bcrypt** (12 rounds)
- JWT tokens with configurable expiry
- **Helmet.js** for HTTP security headers
- **CORS** restricted to frontend origin
- **Rate limiting**: 200 req/15min globally, 20 req/15min for auth routes
- Role-based middleware on every protected route
- Input validation on all endpoints

---

## 🧪 Testing the App

1. **Login as Admin** → `admin@institute.edu` / `Admin@123`
2. **Register a Company** → Go to `/register`, select Company, fill details
3. **Approve Company** → Admin → Manage Companies → Approve
4. **Company creates a drive** → Company → Create Placement Drive
5. **Admin approves drive** → Admin → Approve Drives → Approve
6. **Register a Student** → Go to `/register`, select Student
7. **Student applies** → Student → Available Drives → Apply
8. **Company reviews** → Company → Applications → Shortlist/Select
9. **Check Reports** → Admin → Reports & Statistics

---

## 🚢 Production Deployment

### Environment Variables (Production)
```env
NODE_ENV=production
MONGODB_URI=<your-atlas-uri>
JWT_SECRET=<strong-random-secret-min-32-chars>
FRONTEND_URL=https://yourdomain.com
PORT=5000
```

### Build Frontend
```bash
cd frontend
npm run build
# Serve /build with nginx or Express static
```

### Serve Frontend from Express (optional)
Add to `server.js`:
```js
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend/build')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../frontend/build/index.html')));
```

---

## 📦 Dependencies

### Backend
| Package | Purpose |
|---------|---------|
| express | Web framework |
| mongoose | MongoDB ODM |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT auth |
| cors | Cross-origin requests |
| helmet | Security headers |
| express-rate-limit | Rate limiting |
| dotenv | Environment variables |

### Frontend
| Package | Purpose |
|---------|---------|
| react + react-dom | UI framework |
| react-router-dom | Client routing |
| axios | HTTP client |
| recharts | Charts and graphs |
| lucide-react | Icon library |
| tailwindcss | Utility CSS |

---

## 📝 Notes

- **Resume Upload**: The demo uses a simulated URL. For production, integrate with **AWS S3**, **Cloudinary**, or **Firebase Storage** using `multer` on the backend.
- **Email Notifications**: Add **Nodemailer** or **SendGrid** to notify students/companies on status changes.
- **File Storage**: Add `multer` middleware to handle actual file uploads before saving to cloud storage.

---

## 🏗 Architecture

```
Client (React)
    │
    │ JWT in Authorization header
    ▼
Express Server
    ├── /api/auth        → authController
    ├── /api/admin       → adminController (admin only)
    ├── /api/company     → companyController (company only)
    └── /api/student     → studentController (student only)
    │
    │ Mongoose ODM
    ▼
MongoDB
    ├── users
    ├── studentprofiles
    ├── companyprofiles
    ├── jobs
    └── applications
```
