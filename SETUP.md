# Campus Connect - Setup Instructions

## 🚀 Quick Start

Follow these steps to set up and run the Campus Connect Training and Placement Portal on your local machine.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)
- **MongoDB Atlas** account (for cloud database)
- **Git** (for cloning the repository)
- **VS Code** (recommended IDE)

## 🗂️ Project Structure

```
Campus_Connect/
├── backend/                 # Node.js/Express API
│   ├── controllers/        # Route controllers
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── utils/             # Utility functions
│   ├── uploads/           # File upload directory
│   ├── server.js          # Main server file
│   ├── seed.js            # Database seeder
│   └── package.json
├── frontend/               # React frontend
│   ├── public/            # Static files
│   ├── src/               # React source code
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── layouts/       # Page layouts
│   │   ├── pages/         # Page components
│   │   └── utils/         # Utility functions
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🔧 Setup Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Campus_Connect
```

### 2. Backend Setup

#### Navigate to backend directory
```bash
cd backend
```

#### Install dependencies
```bash
npm install
```

#### Environment Configuration
Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/campus_connect

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRE=7d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads/

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

#### MongoDB Atlas Setup
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (free tier)
4. Create a database user with password
5. Get your connection string
6. Replace `<username>` and `<password>` in the `.env` file

#### Email Configuration (Gmail)
1. Enable 2-factor authentication on your Gmail account
2. Go to Google Account settings → Security → App passwords
3. Generate a new app password
4. Use this password in the `EMAIL_PASS` field

#### Seed the Database
```bash
node seed.js
```

This will create:
- Admin user: `admin@jitnagpur.edu.in` / `admin123`
- TnP user: `tnp@jitnagpur.edu.in` / `tnp123`
- Sample students (password: `student123`)
- Sample announcements and placement drives

### 3. Frontend Setup

#### Navigate to frontend directory
```bash
cd ../frontend
```

#### Install dependencies
```bash
npm install
```

#### No additional configuration required
The frontend is configured to proxy API requests to the backend server.

## 🏃‍♂️ Running the Application

### Start the Backend Server
```bash
cd backend
npm run dev
```
The backend will start on `http://localhost:5000`

### Start the Frontend Development Server
Open a new terminal:
```bash
cd frontend
npm start
```
The frontend will start on `http://localhost:3000`

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 📱 Default Login Credentials

### Administrator
- **Email**: admin@jitnagpur.edu.in
- **Password**: admin123
- **Dashboard**: /dashboard/admin

### TnP Coordinators (Official jitnagpur.edu.in IDs)
- **Akhil Anjikar (CSE)**: akhil.anjikar@jitnagpur.edu.in / 123456
- **Bhushan Rajani (AIML)**: bhushan.rajani@jitnagpur.edu.in / 123456
- **Bhushan Deshmukh (ME)**: bhushan.deshmukh@jitnagpur.edu.in / 123456
- **Rahul Joge (EE)**: rahul.joge@jitnagpur.edu.in / 123456
- **Jay Gedam (ETC)**: jay.gedam@jitnagpur.edu.in / 123456
- **Vikram Dhongre (MBA)**: vikram.dhongre@jitnagpur.edu.in / 123456
- **Dashboard**: /dashboard/tnp

### Sample Students
- **Email**: rahul.sharma@jitnagpur.edu.in
- **Password**: student123
- **Dashboard**: /dashboard/student

(Additional sample students are created by the seed script)

## 🔍 Testing the Application

### 1. Public Pages
- Visit http://localhost:3000
- Browse through Home, About, Process, Announcements, Contact pages
- Test the Registration and Login functionality

### 2. Student Registration
- Go to /register
- Fill out the registration form (B.Tech or MBA)
- After registration, try to login (should work since sample students are pre-approved)

### 3. Dashboard Functionality
- Login as different roles to test role-based access
- Admin: Manage users, view statistics
- TnP: Approve students, create placement drives
- Student: Update profile, apply for drives

## 🛠️ Common Issues & Solutions

### 1. MongoDB Connection Error
**Problem**: `MongoNetworkError: failed to connect to server`
**Solution**: 
- Check your MongoDB Atlas connection string
- Ensure your IP address is whitelisted in MongoDB Atlas
- Verify database user credentials

### 2. Email Service Not Working
**Problem**: Email notifications not sending
**Solution**:
- Enable 2-factor authentication on Gmail
- Generate and use an App Password (not your regular password)
- Check EMAIL_HOST and EMAIL_PORT settings

### 3. CORS Errors
**Problem**: Frontend can't connect to backend
**Solution**:
- Ensure backend is running on port 5000
- Check FRONTEND_URL in backend .env file
- Verify no other application is using port 5000

### 4. Port Already in Use
**Problem**: `Error: listen EADDRINUSE :::5000`
**Solution**:
- Find the process using the port: `netstat -ano | findstr :5000` (Windows)
- Kill the process: `taskkill /PID <PID> /F` (Windows)
- Or use a different port in the .env file

### 5. Module Not Found Errors
**Problem**: `Cannot find module '...'`
**Solution**:
- Run `npm install` in both backend and frontend directories
- Delete `node_modules` and `package-lock.json` then reinstall

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Student registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/change-password` - Change password

### Public
- `GET /api/announcements` - Get announcements
- `GET /api/placements/statistics` - Get placement statistics
- `GET /api/placements/drives` - Get placement drives

### Admin (Protected)
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/users` - Manage users
- `GET /api/admin/students` - Manage students
- `GET /api/admin/statistics/placement` - Placement statistics

### TnP (Protected)
- `GET /api/tnp/dashboard` - TnP dashboard
- `GET /api/tnp/students/pending` - Pending approvals
- `POST /api/tnp/placement-drives` - Create placement drive
- `PUT /api/tnp/students/:id/approve` - Approve student

### Student (Protected)
- `GET /api/students/profile` - Get student profile
- `PUT /api/students/profile` - Update profile
- `GET /api/students/placement-drives` - Get available drives
- `POST /api/students/apply/:driveId` - Apply for drive

## 🔒 Security Notes

- Change default passwords before deploying to production
- Use environment variables for sensitive data
- Enable HTTPS in production
- Regularly update dependencies
- Implement rate limiting for API endpoints
- Validate and sanitize all user inputs

## 📚 Development Notes

### Code Style
- Follow ESLint configuration
- Use meaningful variable names
- Add comments for complex logic
- Follow React best practices

### Git Workflow
- Create feature branches for new functionality
- Write descriptive commit messages
- Test before committing
- Create pull requests for review

### Database
- Use Mongoose for MongoDB operations
- Implement proper indexing for performance
- Add data validation at model level
- Handle database errors gracefully

## 🚀 Deployment

### Backend Deployment
1. Set up a cloud server (AWS, DigitalOcean, etc.)
2. Install Node.js and MongoDB
3. Configure environment variables
4. Use PM2 for process management
5. Set up reverse proxy with Nginx

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to Netlify, Vercel, or similar
3. Configure environment variables
4. Set up custom domain if needed

## 🆘 Support

For any issues or questions:
- **Email**: tnp@jitnagpur.edu.in
- **Documentation**: Check inline code comments
- **Issues**: Report on project repository

## 📄 License

This project is proprietary to JIT College Nagpur.

---

**Happy Coding! 🎉**
