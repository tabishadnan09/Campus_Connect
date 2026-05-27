# Campus Connect - Training and Placement Portal
**Jhulelal Institute of Technology, Nagpur**

A comprehensive Training and Placement Portal for JIT College that connects students, faculty, and industry partners for seamless placement management.

## 🎯 Project Overview

Campus Connect is a modern web-based training and placement management system designed specifically for JIT College Nagpur. The portal facilitates the entire placement process from student registration to final job placements.

## 🏗️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Modern icon library
- **React Hook Form** - Form handling
- **React PDF** - PDF generation for resumes

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database (MongoDB Atlas)
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **nodemailer** - Email notifications
- **multer** - File uploads
- **cors** - Cross-origin resource sharing

## 🚀 Features

### Public Pages
- **Home** - Overview and statistics
- **About T&P** - Training and Placement information
- **Process** - Placement process details
- **Announcements** - Latest updates and notices
- **Contact** - Contact information
- **Register** - Student registration (B.Tech/MBA)
- **Login** - Unified login for all roles

### Role-Based Dashboards

#### Admin Dashboard
- User management (Students, TnP Officers)
- Department and batch management
- Placement statistics and analytics
- System settings and configuration
- User activity logs

#### TnP Coordinator Dashboard
- Placement drive management
- Student profile verification
- Company relationship management
- Eligibility criteria setting
- Report generation (Excel/PDF)
- Announcement management

#### Student Dashboard
- Profile management
- Resume builder with PDF download
- Placement drive applications
- Application status tracking
- Notifications and announcements
- Offer letter downloads

## 📋 Available Departments (B.Tech)

- Computer Science and Engineering (CSE)
- Computer Science and Engineering (AI & ML)
- Electrical Engineering (EE)
- Electronics & Telecommunication Engineering (ETC)
- Electronics & Communication (Advanced Communication Technology)
- Electronics & Computer Engineering
- Mechanical Engineering (ME)
- Applied Science & Humanities

## 📊 Available Programs

- **B.Tech** - 4 Year Engineering Program
- **MBA** - 2 Year Management Program

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- MongoDB Atlas account
- Git

### Clone the Repository
```bash
git clone <repository-url>
cd Campus_Connect
```

### Backend Setup
```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/campus_connect
JWT_SECRET=your_jwt_secret_key
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### Frontend Setup
```bash
cd frontend
npm install
```

### Run the Application

#### Backend
```bash
cd backend
npm run dev
```

#### Frontend
```bash
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 📁 Project Structure

```
Campus_Connect/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.js
└── README.md
```

## 🔐 Default Login Credentials

### Admin
- Email: admin@jitnagpur.edu.in
- Password: admin123

### TnP Coordinators (Official jitnagpur.edu.in IDs)
- Akhil Anjikar (CSE): akhil.anjikar@jitnagpur.edu.in / 123456
- Bhushan Rajani (AIML): bhushan.rajani@jitnagpur.edu.in / 123456
- Bhushan Deshmukh (ME): bhushan.deshmukh@jitnagpur.edu.in / 123456
- Rahul Joge (EE): rahul.joge@jitnagpur.edu.in / 123456
- Jay Gedam (ETC): jay.gedam@jitnagpur.edu.in / 123456
- Vikram Dhongre (MBA): vikram.dhongre@jitnagpur.edu.in / 123456

### Student (After Registration)
- Email: [student-email]
- Password: [set-during-registration]

## 📧 Email Configuration

Configure email settings in the backend `.env` file:
- Use Gmail with App Password for development
- Configure SMTP settings for production

## 📱 Responsive Design

The portal is fully responsive and works seamlessly on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## 🔒 Security Features

- JWT-based authentication
- Role-based access control
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- File upload security

## 📈 Analytics & Reporting

- Placement statistics dashboard
- Year-wise and branch-wise reports
- Excel/PDF report generation
- Real-time application tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For any queries or support:
- **Training and Placement Cell**
- **Jhulelal Institute of Technology, Nagpur**
- **Email**: tnp@jitnagpur.edu.in
- **Phone**: [College Contact Number]

## 📜 License

This project is proprietary to JIT College Nagpur.

---

**Developed with ❤️ for JIT College Nagpur Students**
