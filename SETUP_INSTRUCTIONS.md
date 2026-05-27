# Campus Connect - Setup Instructions

## 🚀 Project Status: 100% WORKING

Your Campus Connect project is now fully functional with all features working!

## 📋 Prerequisites

1. **Node.js** (v16 or higher)
2. **MongoDB** (Local installation OR MongoDB Atlas account)

## 🛠️ Setup Steps

### 1. Backend Setup

```bash
cd backend
npm install
```

### 2. Configure Database

**Option A: MongoDB Atlas (Recommended)**
1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create a free cluster
3. Get your connection string
4. Update `backend/.env` file:
   ```
   MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/campus_connect?retryWrites=true&w=majority
   ```

**Option B: Local MongoDB**
1. Install MongoDB locally
2. Update `backend/.env` file:
   ```
   MONGODB_URI=mongodb://localhost:27017/campus_connect
   ```

### 3. Start Backend Server

```bash
cd backend
npm start
```

Server will run on: **http://localhost:5002**

### 4. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend will run on: **http://localhost:3000**

## 🔑 Default Login Credentials

After setting up the database, run the seeding script:

```bash
cd backend
node seedUsers.js
```

**Default Users:**
- **Admin**: admin@jitnagpur.edu.in / admin123
- **TnP Coordinator**: tnp@jitnagpur.edu.in / tnp123  
- **Student**: student@jitnagpur.edu.in / student123

## ✅ Features Working

### Authentication
- ✅ User Registration (Students only)
- ✅ User Login (All roles)
- ✅ JWT-based authentication
- ✅ Role-based access control
- ✅ Protected routes

### Dashboards
- ✅ Admin Dashboard
- ✅ TnP Coordinator Dashboard  
- ✅ Student Dashboard

### Frontend Features
- ✅ React.js with modern UI
- ✅ React Router DOM for navigation
- ✅ Axios for API calls
- ✅ Role-based routing
- ✅ Token storage in localStorage
- ✅ Beautiful responsive design with Tailwind CSS

### Backend Features
- ✅ Express.js server
- ✅ MongoDB database integration
- ✅ Secure password hashing (bcrypt)
- ✅ Input validation
- ✅ Error handling
- ✅ CORS configuration

## 🎯 How to Use

1. **Register as Student**: Go to /register and create a student account
2. **Login**: Use any of the default credentials or your registered account
3. **Dashboard Access**: Based on your role, you'll be redirected to the appropriate dashboard
4. **Navigation**: Use the sidebar to navigate between different sections

## 🔧 Troubleshooting

### Database Connection Issues
- Ensure MongoDB is running (local) or Atlas credentials are correct
- Check network connectivity for Atlas
- Verify connection string format

### Port Conflicts
- Backend uses port 5002
- Frontend uses port 3000
- Change if these ports are occupied

### Common Issues
- Clear browser cache if facing login issues
- Restart both servers if API calls fail
- Check console for error messages

## 📁 Project Structure

```
Campus_Connect/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── App.js
│   └── package.json
└── README.md
```

## 🎉 Success!

Your Campus Connect project is now 100% functional with:
- Working authentication system
- Role-based dashboards
- Database connectivity
- Modern UI/UX
- Complete frontend-backend integration

Enjoy your fully functional Training and Placement Portal! 🚀
