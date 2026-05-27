# 🚀 Quick Start Guide - Campus Connect

## 🎯 **Easiest Way to Run**

### **Option 1: Automatic Runner (Recommended)**
1. **Double-click `RUN_PROJECT.bat`** file
2. Follow the on-screen instructions
3. The application will open automatically in your browser

### **Option 2: Manual Setup**

#### **1. Install Node.js**
- Download from: https://nodejs.org
- Install and restart your computer

#### **2. Setup MongoDB Atlas**
- Go to: https://www.mongodb.com/cloud/atlas
- Create free account → Create cluster → Get connection string
- Update `backend/.env` file with your MongoDB connection string

#### **3. Run Backend**
```bash
cd backend
npm install
npm run dev
```

#### **4. Run Frontend** (Open new terminal)
```bash
cd frontend
npm install
npm start
```

## 🔑 **Login Credentials**

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@jitnagpur.edu.in | admin123 |
| TnP Coordinator | tnp@jitnagpur.edu.in | tnp123 |
| Sample Student | rahul.sharma@jitnagpur.edu.in | student123 |

## 🌐 **Access URLs**

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health**: http://localhost:5000/api/health

## 📱 **What You'll See**

### **Public Pages**
- 🏠 **Home**: Landing page with statistics
- 📝 **Register**: Student registration (B.Tech/MBA)
- 🔐 **Login**: Unified login for all roles
- 📢 **Announcements**: Latest updates
- ℹ️ **About T&P**: Training & Placement info

### **Dashboards**
- 👑 **Admin**: User management, statistics
- 🎓 **TnP**: Student approvals, placement drives
- 👨‍🎓 **Student**: Profile, applications, resume builder

## 🛠️ **Troubleshooting**

### **"Node is not recognized"**
- Install Node.js from https://nodejs.org
- Restart your computer

### **"MongoDB connection failed"**
- Check your MongoDB Atlas connection string in `backend/.env`
- Ensure your IP is whitelisted in MongoDB Atlas

### **"Port already in use"**
- Close other applications using ports 3000 or 5000
- Or change ports in `.env` file

### **"npm install failed"**
- Run as administrator
- Check internet connection
- Delete `node_modules` and try again

## 🎯 **First Steps After Login**

1. **Admin**: View dashboard, manage users
2. **TnP**: Approve pending students, create placement drives
3. **Student**: Complete profile, browse placement drives

## 📞 **Need Help?**

- Check `SETUP.md` for detailed instructions
- Email: tnp@jitnagpur.edu.in
- Phone: +91-712-2250123

---

**🎉 Happy Coding!**
