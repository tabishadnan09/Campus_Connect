import React, { useState, useEffect } from 'react';
import {
  User,
  Edit,
  Save,
  X,
  Mail,
  Phone,
  Hash,
  GraduationCap,
  FileText,
  BookOpen,
  Eye,
  Download,
  AlertCircle
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../contexts/AuthContext';
import { viewStudentDocument, downloadStudentDocument } from '../../utils/fileUtils';
import toast from 'react-hot-toast';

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

const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

const Profile = () => {
  const { updateStudentProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/students/profile');
      const { user: userData, student } = response.data.data;

      setUser(userData);
      setProfile(student);
      setEditData(mapStudentToEdit(student));
      if (student) updateStudentProfile(student);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const mapStudentToEdit = (student) => ({
    fullName: student?.fullName || '',
    mobileNumber: student?.mobileNumber || '',
    currentYear: student?.currentYear ?? '',
    currentSemester: student?.currentSemester ?? '',
    currentCGPA: student?.currentCGPA ?? '',
    tenthPercentage: student?.tenthPercentage ?? '',
    twelfthPercentage: student?.twelfthPercentage ?? '',
    diplomaPercentage: student?.diplomaPercentage ?? '',
    internshipDone: student?.internshipDone ?? false,
    skills: student?.skills || [],
    projects: student?.projects || []
  });

  const handleEdit = () => {
    setEditData(mapStudentToEdit(profile));
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        fullName: editData.fullName,
        mobileNumber: editData.mobileNumber,
        currentCGPA: editData.currentCGPA !== '' ? Number(editData.currentCGPA) : undefined,
        tenthPercentage: editData.tenthPercentage !== '' ? Number(editData.tenthPercentage) : undefined,
        twelfthPercentage: editData.twelfthPercentage !== '' ? Number(editData.twelfthPercentage) : undefined,
        internshipDone: editData.internshipDone,
        skills: editData.skills,
        projects: editData.projects
      };

      const response = await api.put('/students/profile', payload);
      const updated = response.data.data;
      setProfile(updated);
      setEditData(mapStudentToEdit(updated));
      updateStudentProfile(updated);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    setEditData(mapStudentToEdit(profile));
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'text-green-600 bg-green-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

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
        <p className="text-gray-500">Profile not found. Please contact the TNP office.</p>
      </div>
    );
  }

  const studentId = profile._id;
  const approvalLabel = user?.isApproved
    ? 'Approved'
    : user?.status === 'rejected'
    ? 'Rejected'
    : 'Pending Approval';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600">Your registered information from Campus Connect</p>
        </div>
        <div className="flex items-center space-x-2">
          {isEditing ? (
            <>
              <button type="button" onClick={handleSave} className="btn-primary">
                <Save className="w-4 h-4 mr-2" />
                Save
              </button>
              <button type="button" onClick={handleCancel} className="btn-secondary">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </button>
            </>
          ) : (
            <button type="button" onClick={handleEdit} className="btn-primary">
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Profile Overview */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex flex-wrap items-center gap-6 mb-6">
          <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center">
            <User className="w-12 h-12 text-primary-600" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{profile.fullName}</h2>
            <p className="text-gray-600 flex items-center mt-1">
              <Mail className="w-4 h-4 mr-1" />
              {user?.email}
            </p>
            <p className="text-sm text-gray-500 flex items-center mt-1">
              <Hash className="w-4 h-4 mr-1" />
              {profile.studentId}
            </p>
            <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user?.status)}`}>
              {approvalLabel}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center bg-blue-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-primary-600">{display(profile.currentCGPA)}</div>
            <p className="text-gray-600 text-sm">Current CGPA</p>
          </div>
          <div className="text-center bg-green-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600">{display(profile.tenthPercentage, '%')}</div>
            <p className="text-gray-600 text-sm">10th %</p>
          </div>
          {profile.twelfthPercentage != null && (
            <div className="text-center bg-indigo-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-indigo-600">{display(profile.twelfthPercentage, '%')}</div>
              <p className="text-gray-600 text-sm">12th %</p>
            </div>
          )}
          <div className="text-center bg-purple-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-purple-600">
              Y{profile.currentYear} · S{profile.currentSemester}
            </div>
            <p className="text-gray-600 text-sm">Year / Sem</p>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="form-label">Full Name</label>
            <input
              type="text"
              value={isEditing ? editData.fullName : profile.fullName}
              onChange={(e) => handleInputChange('fullName', e.target.value)}
              disabled={!isEditing}
              className="form-input"
            />
          </div>
          <div>
            <label className="form-label">Email Address</label>
            <input type="email" value={user?.email || ''} disabled className="form-input bg-gray-50" />
          </div>
          <div>
            <label className="form-label">Mobile Number</label>
            <input
              type="tel"
              value={isEditing ? editData.mobileNumber : profile.mobileNumber}
              onChange={(e) => handleInputChange('mobileNumber', e.target.value)}
              disabled={!isEditing}
              className="form-input"
            />
          </div>
          <div>
            <label className="form-label">Date of Birth</label>
            <input
              type="date"
              value={formatDate(profile.dateOfBirth)}
              disabled
              className="form-input bg-gray-50"
            />
          </div>
        </div>
      </div>

      {/* Academic Information */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <GraduationCap className="w-5 h-5 mr-2 text-primary-600" />
          Academic Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="form-label">Student ID</label>
            <input type="text" value={profile.studentId} disabled className="form-input bg-gray-50" />
          </div>
          <div>
            <label className="form-label">Course Type</label>
            <input
              type="text"
              value={profile.courseType || (profile.program === 'mba' ? 'MBA' : 'B.Tech')}
              disabled
              className="form-input bg-gray-50"
            />
          </div>
          <div>
            <label className="form-label">Branch / Department</label>
            <input
              type="text"
              value={profile.program === 'mba' ? `MBA (Year ${profile.mbaYear || 'N/A'})` : profile.branch || 'N/A'}
              disabled
              className="form-input bg-gray-50"
            />
          </div>
          <div>
            <label className="form-label">Current Year</label>
            <input type="text" value={profile.currentYear} disabled className="form-input bg-gray-50" />
          </div>
          <div>
            <label className="form-label">Current Semester</label>
            <input type="text" value={profile.currentSemester} disabled className="form-input bg-gray-50" />
          </div>
          <div>
            <label className="form-label">Current CGPA</label>
            <input
              type="number"
              step="0.01"
              value={isEditing ? editData.currentCGPA : profile.currentCGPA ?? ''}
              onChange={(e) => handleInputChange('currentCGPA', e.target.value)}
              disabled={!isEditing}
              className="form-input"
            />
          </div>
          <div>
            <label className="form-label">10th Percentage</label>
            <input
              type="number"
              step="0.1"
              value={isEditing ? editData.tenthPercentage : profile.tenthPercentage ?? ''}
              onChange={(e) => handleInputChange('tenthPercentage', e.target.value)}
              disabled={!isEditing}
              className="form-input"
            />
          </div>
          <div>
            <label className="form-label">12th Percentage</label>
            <input
              type="number"
              step="0.1"
              value={isEditing ? editData.twelfthPercentage : profile.twelfthPercentage ?? ''}
              onChange={(e) => handleInputChange('twelfthPercentage', e.target.value)}
              disabled={!isEditing}
              className="form-input"
            />
          </div>
          {profile.diplomaPercentage != null && (
            <div>
              <label className="form-label">Diploma Percentage</label>
              <input
                type="text"
                value={profile.diplomaPercentage}
                disabled
                className="form-input bg-gray-50"
              />
            </div>
          )}
          <div>
            <label className="form-label">Internship Completed</label>
            <select
              value={isEditing ? String(editData.internshipDone) : String(profile.internshipDone)}
              onChange={(e) => handleInputChange('internshipDone', e.target.value === 'true')}
              disabled={!isEditing}
              className="form-input"
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
          <div>
            <label className="form-label">Registration Status</label>
            <input
              type="text"
              value={(user?.status || 'pending').charAt(0).toUpperCase() + (user?.status || 'pending').slice(1)}
              disabled
              className="form-input bg-gray-50"
            />
          </div>
        </div>
      </div>

      {/* Uploaded Documents */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FileText className="w-5 h-5 mr-2 text-primary-600" />
          Uploaded Documents
        </h3>
        <div className="space-y-3">
          {DOCUMENT_ITEMS.map(({ key, label, btechOnly, icon: Icon = FileText }) => {
            if (btechOnly && profile.program !== 'btech') return null;
            const uploaded = !!profile[key];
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
                {uploaded ? (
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
                  <span className="text-xs text-gray-400">Not uploaded</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Skills */}
      {profile.skills && profile.skills.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill, index) => (
              <span key={index} className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {profile.projects && profile.projects.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Projects</h3>
          <div className="space-y-4">
            {profile.projects.map((project, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">{project.title}</h4>
                <p className="text-gray-600 mb-2">{project.description}</p>
                {project.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
