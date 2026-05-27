import React, { useState, useEffect } from 'react';
import {
  User,
  Briefcase,
  FileText,
  Calendar,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  BookOpen,
  Award,
  Download,
  Eye,
  Upload,
  Edit,
  Mail,
  Phone,
  Hash,
  GraduationCap,
  Building2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import { viewStudentDocument, downloadStudentDocument } from '../../utils/fileUtils';
import toast from 'react-hot-toast';
import AnnouncementCard from '../../components/announcements/AnnouncementCard';

const DOCUMENT_ITEMS = [
  { key: 'tenthMarksheet', label: '10th Marksheet' },
  { key: 'twelfthMarksheet', label: '12th Marksheet' },
  { key: 'diplomaMarksheet', label: 'Diploma Marksheet', btechOnly: true },
  { key: 'resume', label: 'Resume', icon: BookOpen },
  { key: 'internshipOfferLetter', label: 'Internship Offer Letter' }
];

const display = (value, suffix = '') => {
  if (value === undefined || value === null || value === '') return 'N/A';
  return `${value}${suffix}`;
};

const Dashboard = () => {
  const { user: authUser, student: authStudent, updateStudentProfile, loadUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState({});
  const [stats, setStats] = useState({
    profileCompletion: 0,
    appliedDrives: 0,
    shortlistedApplications: 0,
    placedStatus: false
  });
  const [loading, setLoading] = useState(true);
  const [recentApplications, setRecentApplications] = useState([]);
  const [availableDrives, setAvailableDrives] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [resumeInfo, setResumeInfo] = useState({ hasResume: false, filename: null });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/dashboard/student');
      const data = response.data.data;

      setProfile(data.profile);
      setUser(data.user);
      setDocuments(data.documents || {});
      setStats(data.stats);
      setRecentApplications(data.recentApplications || []);
      setAvailableDrives(data.availableDrives || []);
      setAnnouncements(data.announcements || []);

      if (data.profile) {
        updateStudentProfile(data.profile);
      }

      setResumeInfo({
        hasResume: !!data.profile?.resume,
        filename: data.profile?.resume ? data.profile.resume.split('/').pop() : null
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (authStudent) setProfile(authStudent);
      if (authUser) setUser(authUser);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const studentId = profile?._id || authStudent?._id;

  const handleDownloadResume = () => {
    if (studentId) downloadStudentDocument(studentId, 'resume', resumeInfo.filename || 'resume.pdf');
  };

  const handlePreviewResume = () => {
    if (studentId) viewStudentDocument(studentId, 'resume');
  };

  const handleUploadResume = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('resume', file);

    api
      .post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      .then(() => {
        toast.success('Resume uploaded successfully!');
        fetchDashboardData();
        loadUser();
      })
      .catch((error) => {
        console.error('Error uploading resume:', error);
        toast.error('Failed to upload resume');
      });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'shortlisted':
        return 'text-green-600 bg-green-100';
      case 'under_review':
        return 'text-yellow-600 bg-yellow-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      case 'applied':
        return 'text-blue-600 bg-blue-100';
      case 'approved':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'medium':
        return 'border-yellow-200 bg-yellow-50';
      case 'low':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const approvalStatus = user?.isApproved
    ? 'Approved'
    : user?.status === 'rejected'
    ? 'Rejected'
    : 'Pending Approval';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
        <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Student profile not found. Please contact the TNP office.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl p-6">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {profile.fullName}!</h1>
        <p className="text-primary-100">
          Your placement dashboard — track applications and manage your profile.
        </p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <User className="w-5 h-5 mr-2 text-primary-600" />
            My Profile
          </h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-start space-x-3">
              <User className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Full Name</p>
                <p className="text-gray-900 font-medium">{display(profile.fullName)}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Email</p>
                <p className="text-gray-900 font-medium">{display(user?.email)}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Mobile Number</p>
                <p className="text-gray-900 font-medium">{display(profile.mobileNumber)}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Hash className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Student ID</p>
                <p className="text-gray-900 font-medium">{display(profile.studentId)}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <GraduationCap className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Course Type</p>
                <p className="text-gray-900 font-medium">
                  {profile.courseType || (profile.program === 'mba' ? 'MBA' : 'B.Tech')}
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Building2 className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Branch / Department</p>
                <p className="text-gray-900 font-medium">
                  {profile.program === 'mba' ? `MBA (Year ${profile.mbaYear || 'N/A'})` : display(profile.branch)}
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Year / Semester</p>
                <p className="text-gray-900 font-medium">
                  Year {display(profile.currentYear)} · Sem {display(profile.currentSemester)}
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Approval Status</p>
                <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user?.status || 'approved')}`}>
                  {approvalStatus}
                </span>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Registration Status</p>
                <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user?.status)}`}>
                  {(user?.status || 'pending').charAt(0).toUpperCase() + (user?.status || 'pending').slice(1)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Details */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <BookOpen className="w-5 h-5 mr-2 text-primary-600" />
          Academic Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">10th Percentage</p>
            <p className="text-2xl font-bold text-blue-600">{display(profile.tenthPercentage, '%')}</p>
          </div>
          {profile.twelfthPercentage != null && (
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">12th Percentage</p>
              <p className="text-2xl font-bold text-green-600">{display(profile.twelfthPercentage, '%')}</p>
            </div>
          )}
          {profile.diplomaPercentage != null && (
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Diploma Percentage</p>
              <p className="text-2xl font-bold text-purple-600">{display(profile.diplomaPercentage, '%')}</p>
            </div>
          )}
          <div className="bg-orange-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Current CGPA</p>
            <p className="text-2xl font-bold text-orange-600">{display(profile.currentCGPA)}</p>
          </div>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium text-gray-700 mb-1">Internship</p>
          <p className="text-gray-900">
            {profile.internshipDone
              ? profile.internshipDetails?.company
                ? `Completed at ${profile.internshipDetails.company}`
                : 'Completed'
              : 'Not completed'}
          </p>
        </div>
      </div>

      {/* Uploaded Documents */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FileText className="w-5 h-5 mr-2 text-primary-600" />
          Uploaded Documents
        </h2>
        <div className="space-y-3">
          {DOCUMENT_ITEMS.map(({ key, label, btechOnly, icon: Icon = FileText }) => {
            if (btechOnly && profile.program !== 'btech') return null;
            const uploaded = documents[key]?.uploaded || !!profile[key];
            if (!uploaded && key === 'diplomaMarksheet') return null;

            return (
              <div
                key={key}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{label}</p>
                    <p className="text-xs text-gray-500">{uploaded ? 'Uploaded' : 'Not uploaded'}</p>
                  </div>
                </div>
                {uploaded && studentId ? (
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => viewStudentDocument(studentId, key)}
                      className="flex items-center px-3 py-2 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 text-sm"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadStudentDocument(studentId, key)}
                      className="flex items-center px-3 py-2 text-green-600 border border-green-200 rounded-lg hover:bg-green-50 text-sm"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-gray-400">—</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Profile Completion Alert */}
      {stats.profileCompletion < 100 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-yellow-600 mr-3" />
            <div className="flex-1">
              <p className="text-yellow-800 font-medium">Complete your profile</p>
              <p className="text-yellow-600 text-sm">
                Your profile is {stats.profileCompletion}% complete.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-blue-600">{stats.profileCompletion}%</span>
          </div>
          <h3 className="text-gray-900 font-medium">Profile Completion</h3>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-green-600">{stats.appliedDrives}</span>
          </div>
          <h3 className="text-gray-900 font-medium">Applications</h3>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-yellow-600">{stats.shortlistedApplications}</span>
          </div>
          <h3 className="text-gray-900 font-medium">Shortlisted</h3>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              {stats.placedStatus ? (
                <Award className="w-6 h-6 text-white" />
              ) : (
                <TrendingUp className="w-6 h-6 text-white" />
              )}
            </div>
            <span className="text-2xl font-bold text-purple-600">
              {stats.placedStatus ? 'Placed' : 'Active'}
            </span>
          </div>
          <h3 className="text-gray-900 font-medium">Placement Status</h3>
        </div>
      </div>

      {/* Resume Management */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Resume Management</h2>
          <div className="flex flex-wrap items-center gap-2">
            {resumeInfo.hasResume && (
              <>
                <button
                  type="button"
                  onClick={handlePreviewResume}
                  className="flex items-center px-3 py-2 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={handleDownloadResume}
                  className="flex items-center px-3 py-2 text-green-600 border border-green-300 rounded-lg hover:bg-green-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => navigate('/dashboard/student/resume-builder')}
              className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Edit className="w-4 h-4 mr-2" />
              {resumeInfo.hasResume ? 'Edit Resume' : 'Create Resume'}
            </button>
          </div>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <input
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={handleUploadResume}
            className="hidden"
            id="resume-upload"
          />
          <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center space-y-2">
            <Upload className="w-8 h-8 text-gray-400" />
            <span className="text-sm text-gray-600">
              <span className="font-medium text-blue-600">Upload</span> updated resume (PDF, DOC, images — max 5MB)
            </span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Applications</h2>
          {recentApplications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p>No applications yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentApplications.map((application, index) => (
                <div key={application._id || index} className="p-3 hover:bg-gray-50 rounded-lg">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                    {application.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Available Drives</h2>
          {availableDrives.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p>No active drives</p>
            </div>
          ) : (
            <div className="space-y-4">
              {availableDrives.map((drive, index) => (
                <div key={drive.id || index} className="p-3 hover:bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-900">{drive.companyName}</p>
                  <p className="text-sm text-gray-600">{drive.position}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Announcements</h2>
          <button
            type="button"
            onClick={() => navigate('/student/announcements')}
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            View all
          </button>
        </div>
        {announcements.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No announcements yet. Check back for updates.</p>
        ) : (
          <div className="space-y-4">
            {announcements.slice(0, 5).map((announcement, index) => (
              <AnnouncementCard
                key={announcement._id}
                announcement={announcement}
                isLatest={index === 0}
                compact
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
