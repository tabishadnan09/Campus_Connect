import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Menu, 
  X, 
  Home, 
  Users, 
  Briefcase, 
  FileText, 
  LogOut,
  Bell,
  User,
  BarChart3,
  ClipboardList
} from 'lucide-react';
import Spinner from '../components/ui/Spinner';

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout, isAdmin, isTnP, isStudent } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Admin navigation items
  const adminNavItems = [
    {
      name: 'Dashboard',
      href: '/dashboard/admin',
      icon: Home,
    },
    {
      name: 'Users Management',
      href: '/dashboard/admin/users',
      icon: Users,
    },
    {
      name: 'Students',
      href: '/dashboard/admin/students',
      icon: Users,
    },
    {
      name: 'Placement Statistics',
      href: '/dashboard/admin/statistics',
      icon: BarChart3,
    },
    {
      name: 'Activity Logs',
      href: '/dashboard/admin/activity-logs',
      icon: ClipboardList,
    },
  ];

  // TnP navigation items
  const tnpNavItems = [
    {
      name: 'Dashboard',
      href: '/dashboard/tnp',
      icon: Home,
    },
    {
      name: 'Student Approvals',
      href: '/dashboard/tnp/approvals',
      icon: Users,
    },
    {
      name: 'Placement Drives',
      href: '/dashboard/tnp/drives',
      icon: Briefcase,
    },
    {
      name: 'Applications',
      href: '/dashboard/tnp/applications',
      icon: FileText,
    },
    {
      name: 'Reports',
      href: '/dashboard/tnp/reports',
      icon: BarChart3,
    },
  ];

  // Student navigation items
  const studentNavItems = [
    {
      name: 'Dashboard',
      href: '/dashboard/student',
      icon: Home,
    },
    {
      name: 'Profile',
      href: '/dashboard/student/profile',
      icon: User,
    },
    {
      name: 'Resume Builder',
      href: '/dashboard/student/resume-builder',
      icon: FileText,
    },
    {
      name: 'Placement Drives',
      href: '/dashboard/student/placement-drives',
      icon: Briefcase,
    },
    {
      name: 'My Applications',
      href: '/dashboard/student/applications',
      icon: ClipboardList,
    },
    {
      name: 'Announcements',
      href: '/dashboard/student/announcements',
      icon: Bell,
    },
  ];

  const getNavItems = () => {
    if (isAdmin()) return adminNavItems;
    if (isTnP()) return tnpNavItems;
    if (isStudent()) return studentNavItems;
    return [];
  };

  const getRoleLabel = () => {
    if (isAdmin()) return 'Administrator';
    if (isTnP()) return 'TnP Coordinator';
    if (isStudent()) return 'Student';
    return 'User';
  };

  const getRoleColor = () => {
    if (isAdmin()) return 'bg-purple-100 text-purple-800';
    if (isTnP()) return 'bg-blue-100 text-blue-800';
    if (isStudent()) return 'bg-green-100 text-green-800';
    return 'bg-gray-100 text-gray-800';
  };

  const isActiveLink = (href) => {
    if (href === '/dashboard/admin' && location.pathname === '/dashboard/admin') return true;
    if (href === '/dashboard/tnp' && location.pathname === '/dashboard/tnp') return true;
    if (href === '/dashboard/student' && location.pathname === '/dashboard/student') return true;
    return location.pathname.startsWith(href) && href !== '/dashboard/admin' && href !== '/dashboard/tnp' && href !== '/dashboard/student';
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center">
              <img 
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-F5V8e_pl2kAL-IAdtJYBr1a0W47i1KpJKA&s" 
                alt="JIT Logo" 
                className="h-10 w-auto object-contain"
              />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Campus Connect</h2>
              <p className="text-xs text-gray-500">JIT Nagpur</p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.email}
              </p>
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getRoleColor()}`}>
                {getRoleLabel()}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {getNavItems().map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200 ${
                isActiveLink(item.href)
                  ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
              onClick={() => setIsSidebarOpen(false)}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64">
        {/* Top Navigation */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Mobile menu button */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              {/* Page Title */}
              <div className="flex-1">
                <h1 className="text-lg font-semibold text-gray-900">
                  {getNavItems().find(item => isActiveLink(item.href))?.name || 'Dashboard'}
                </h1>
              </div>

              {/* Right side items */}
              <div className="flex items-center space-x-4">
                {/* Notifications */}
                <button className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                {/* User Menu */}
                <div className="flex items-center space-x-3">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-gray-900">{user.email}</p>
                    <p className="text-xs text-gray-500">{getRoleLabel()}</p>
                  </div>
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
