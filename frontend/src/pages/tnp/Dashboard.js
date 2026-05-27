import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  Briefcase, 
  TrendingUp, 
  Calendar,
  FileText,
  Award,
  Clock,
  Activity,
  Download,
  Eye,
  Search,
  AlertCircle,
  Brain,
  Cpu,
  GraduationCap
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import TNPHeader from '../../components/tnp/TNPHeader';
import { viewStudentDocument, downloadStudentDocument } from '../../utils/fileUtils';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    coordinator: {
      name: '',
      branch: '',
      department: '',
      email: ''
    },
    overview: {
      totalStudents: 0,
      placedStudents: 0,
      pendingApprovals: 0,
      placementRate: 0
    },
    drives: {
      total: 0,
      active: 0,
      completed: 0
    },
    monthlyApplications: 0,
    recentDrives: [],
    pendingStudents: []
  });
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchDashboardData();
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setStudentsLoading(true);
    try {
      const response = await axios.get('/api/tnp/students');
      setStudents(response.data.data.students);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setStudentsLoading(false);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/tnp/dashboard');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Conditional stat cards based on coordinator branch
  const isAIML = stats.coordinator.branch === 'AIML';
  
  const statCards = [
    {
      title: isAIML ? 'AIML Students' : 'Total Students',
      value: stats.overview.totalStudents,
      icon: isAIML ? Brain : Users,
      color: isAIML ? 'from-purple-500 to-purple-600' : 'from-blue-500 to-blue-600',
      link: '/dashboard/tnp/approvals',
      description: isAIML ? 'All AI & Machine Learning students' : `All ${stats.coordinator.branch} students`
    },
    {
      title: 'Placed Students',
      value: stats.overview.placedStudents,
      icon: Briefcase,
      color: isAIML ? 'from-green-500 to-green-600' : 'from-purple-500 to-purple-600',
      link: '/dashboard/tnp/placements',
      description: isAIML ? 'Successfully placed AIML students' : `Successfully placed ${stats.coordinator.branch} students`
    },
    {
      title: 'Pending Approvals',
      value: stats.overview.pendingApprovals,
      icon: Clock,
      color: 'from-yellow-500 to-yellow-600',
      link: '/dashboard/tnp/approvals',
      description: isAIML ? 'AIML students awaiting approval' : `${stats.coordinator.branch} students awaiting approval`
    },
    {
      title: 'Placement Rate',
      value: `${stats.overview.placementRate}%`,
      icon: TrendingUp,
      color: isAIML ? 'from-indigo-500 to-indigo-600' : 'from-indigo-500 to-indigo-600',
      link: '/dashboard/tnp/analytics',
      description: isAIML ? 'AIML placement rate' : `${stats.coordinator.branch} placement rate`
    },
    {
      title: 'Active Drives',
      value: stats.drives.active,
      icon: Calendar,
      color: isAIML ? 'from-blue-500 to-blue-600' : 'from-green-500 to-green-600',
      link: '/dashboard/tnp/drives',
      description: 'Currently active drives'
    },
    {
      title: 'Monthly Applications',
      value: stats.monthlyApplications,
      icon: FileText,
      color: isAIML ? 'from-orange-500 to-orange-600' : 'from-orange-500 to-orange-600',
      link: '/dashboard/tnp/applications',
      description: isAIML ? "This month's AIML applications" : `This month's ${stats.coordinator.branch} applications`
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'shortlisted': return 'text-green-600 bg-green-100';
      case 'under_review': return 'text-yellow-600 bg-yellow-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'applied': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleDownloadResume = (studentId, fileName) => {
    downloadStudentDocument(studentId, 'resume', fileName);
  };

  const handlePreviewResume = (studentId) => {
    viewStudentDocument(studentId, 'resume');
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.userId?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.studentId?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getDepartmentName = (branch) => {
    const departmentMap = {
      'AIML': 'Computer Science (AI & Machine Learning)',
      'CSE': 'Computer Science & Engineering',
      'ME': 'Mechanical Engineering',
      'EE': 'Electrical Engineering',
      'ETC': 'Electronics & Telecommunication',
      'MBA': 'Master of Business Administration'
    };
    return departmentMap[branch] || branch;
  };

  const getProfessionalMessage = (branch) => {
    const messageMap = {
      'AIML': 'Support student growth and streamline AI & ML placement activities.',
      'CSE': 'Manage student approvals and placement operations efficiently.',
      'ME': 'Guide mechanical engineering students toward successful careers.',
      'EE': 'Review profiles and guide future electrical engineering opportunities.',
      'ETC': 'Support electronics and telecommunication students in placements.',
      'MBA': 'Guide MBA students toward management career excellence.'
    };
    return messageMap[branch] || 'Manage student approvals and placement operations efficiently.';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-8 h-8"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* TNP Header */}
      <TNPHeader user={user} />

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-gray-50 to-gray-100 rounded-full -mr-10 -mt-10 opacity-50"></div>
            <div className="relative">
              <div className={`w-14 h-14 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
                <stat.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-gray-600 font-medium mb-2">{stat.title}</p>
              <p className="text-gray-400 text-sm">{stat.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Program Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center mb-6">
            {isAIML ? <Brain className="w-6 h-6 text-purple-600 mr-3" /> : <GraduationCap className="w-6 h-6 text-blue-600 mr-3" />}
            <h2 className="text-xl font-bold text-gray-900">Program Statistics</h2>
          </div>
          <div className="space-y-4">
            <div className={`flex items-center justify-between p-4 ${isAIML ? 'bg-purple-50' : 'bg-blue-50'} rounded-xl`}>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {isAIML ? 'AI & Machine Learning Students' : `${stats.coordinator.branch} Students`}
                </h3>
                <p className="text-sm text-gray-600">Total Students in Department</p>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-bold ${isAIML ? 'text-purple-600' : 'text-blue-600'}`}>{stats.overview.totalStudents}</div>
                <div className="text-sm text-gray-600">{stats.overview.placedStudents} placed</div>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl">
              <div>
                <h3 className="font-semibold text-gray-900">Pending Approvals</h3>
                <p className="text-sm text-gray-600">Students Awaiting Approval</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-purple-600">{stats.overview.pendingApprovals}</div>
                <div className="text-sm text-gray-600">Need approval</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center mb-6">
            <Award className="w-6 h-6 text-green-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Academic Performance</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="text-gray-700">Placement Rate</span>
              </div>
              <span className="font-bold text-green-600">{stats.overview.placementRate}%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                <span className="text-gray-700">Active Drives</span>
              </div>
              <span className="font-bold text-blue-600">{stats.drives.active}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
                <span className="text-gray-700">Monthly Applications</span>
              </div>
              <span className="font-bold text-purple-600">{stats.monthlyApplications}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button className="group p-6 bg-white rounded-xl hover:shadow-lg transition-all duration-300 text-left border border-gray-200">
            <UserCheck className="w-8 h-8 text-yellow-600 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-gray-900 mb-1">Approve Students</h3>
            <p className="text-sm text-gray-600">Review pending registrations</p>
          </button>
          <button className="group p-6 bg-white rounded-xl hover:shadow-lg transition-all duration-300 text-left border border-gray-200">
            <Briefcase className="w-8 h-8 text-green-600 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-gray-900 mb-1">Create Drive</h3>
            <p className="text-sm text-gray-600">Add new placement drive</p>
          </button>
          <button className="group p-6 bg-white rounded-xl hover:shadow-lg transition-all duration-300 text-left border border-gray-200">
            <FileText className="w-8 h-8 text-purple-600 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-gray-900 mb-1">Review Applications</h3>
            <p className="text-sm text-gray-600">Check student applications</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
            <TrendingUp className="w-6 h-6 text-blue-600 mb-2" />
            <h3 className="font-medium text-gray-900">Generate Reports</h3>
            <p className="text-sm text-gray-600">View placement statistics</p>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Students */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Pending Approvals</h2>
            <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View All
            </button>
          </div>
          
          {stats.pendingStudents.length === 0 ? (
            <div className="text-center py-8">
              <UserCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No pending approvals</p>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.pendingStudents.map((student) => (
                <div key={student._id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{student.student?.fullName || 'Unknown'}</p>
                    <p className="text-sm text-gray-600">{student.student?.studentId || 'N/A'}</p>
                    <p className="text-xs text-gray-500">
                      Registered: {new Date(student.user?.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Drives */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Drives</h2>
            <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View All
            </button>
          </div>
          
          {stats.recentDrives.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No recent drives</p>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.recentDrives.map((drive) => (
                <div key={drive._id} className="p-3 hover:bg-gray-50 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{drive.title}</p>
                      <p className="text-sm text-gray-600">{drive.company?.name}</p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(drive.createdAt).toLocaleDateString()}
                        </span>
                        <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                          {drive.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Placement Statistics */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {isAIML ? 'AIML Placement Statistics' : `${stats.coordinator.branch} Placement Statistics`}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">{stats.overview.placedStudents}</div>
            <p className="text-gray-600">Students Placed</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{stats.overview.placementRate}%</div>
            <p className="text-gray-600">Placement Rate</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">{stats.drives.active}</div>
            <p className="text-gray-600">Active Drives</p>
          </div>
        </div>
      </div>

      {/* Student Management Section */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-gray-900 mb-4 sm:mb-0">
              {isAIML ? 'AIML Student Management' : `${stats.coordinator.branch} Student Management`}
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder={isAIML ? "Search AIML students..." : "Search students..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {studentsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="spinner w-8 h-8"></div>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No {isAIML ? 'AIML' : stats.coordinator.branch} students found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Academic Info
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Resume Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Placement Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.map((student) => (
                  <tr key={student._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{student.fullName}</div>
                        <div className="text-sm text-gray-500">{student.userId?.email || 'N/A'}</div>
                        <div className="text-xs text-gray-400">{student.studentId}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        Year {student.currentYear}, Sem {student.currentSemester}
                      </div>
                      <div className="text-sm text-gray-500">
                        10th: {student.tenthPercentage}%
                      </div>
                      {student.twelfthPercentage && (
                        <div className="text-sm text-gray-500">
                          12th: {student.twelfthPercentage}%
                        </div>
                      )}
                      {student.diplomaPercentage && (
                        <div className="text-sm text-gray-500">
                          Diploma: {student.diplomaPercentage}%
                        </div>
                      )}
                      <div className="text-sm text-gray-500">
                        CGPA: {student.currentCGPA || 'N/A'}
                      </div>
                      <div className="text-xs text-gray-400">
                        {student.program?.toUpperCase()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {student.resume ? (
                        <div className="flex items-center">
                          <FileText className="w-4 h-4 text-green-500 mr-2" />
                          <span className="text-sm text-green-600 font-medium">Available</span>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <AlertCircle className="w-4 h-4 text-yellow-500 mr-2" />
                          <span className="text-sm text-yellow-600 font-medium">Not Uploaded</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {student.isPlaced ? (
                        <div className="text-sm">
                          <span className="text-green-600 font-medium">Placed</span>
                          <div className="text-xs text-gray-500">{student.placedCompany}</div>
                        </div>
                      ) : (
                        <span className="text-gray-500 text-sm">Not Placed</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {student.resume && (
                          <>
                            <button
                              onClick={() => handlePreviewResume(student._id)}
                              className="text-blue-600 hover:text-blue-900 flex items-center"
                              title="Preview Resume"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDownloadResume(student._id, `${student.fullName}_resume.pdf`)}
                              className="text-green-600 hover:text-green-900 flex items-center"
                              title="Download Resume"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          className="text-purple-600 hover:text-purple-900 flex items-center"
                          title="Approve/Review"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
