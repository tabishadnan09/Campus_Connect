import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  UserCheck,
  Download,
  FileText,
  BookOpen
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../contexts/AuthContext';
import TNPHeader from '../../components/tnp/TNPHeader';
import toast from 'react-hot-toast';
import { viewStudentDocument, downloadStudentDocument } from '../../utils/fileUtils';

const StudentApprovals = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProgram, setFilterProgram] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [counts, setCounts] = useState({ btech: 0, mba: 0, total: 0 });

  useEffect(() => {
    fetchPendingStudents();
  }, [filterProgram]);

  const fetchPendingStudents = async () => {
    try {
      setLoading(true);
      const params = filterProgram !== 'all' ? { program: filterProgram } : {};
      const response = await api.get('/tnp/students/pending', { params });
      const data = response.data.data;
      setStudents(data.pendingStudents || data.students || []);
      setCounts(data.counts || { btech: 0, mba: 0, total: 0 });
    } catch (error) {
      console.error('Error fetching pending students:', error);
      toast.error('Failed to load pending students');
      setStudents([]);
      setCounts({ btech: 0, mba: 0, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (studentId) => {
    if (!window.confirm('Are you sure you want to approve this student?')) return;

    setLoading(true);
    try {
      const response = await api.put(`/tnp/students/${studentId}/approve`);
      if (response.data.success) {
        const emailSent = response.data.data?.emailSent;
        if (emailSent) {
          toast.success(response.data.message || 'Student approved! Approval email has been sent.');
        } else {
          toast.error(
            response.data.message ||
              'Student approved, but approval email could not be delivered. Check server email configuration.'
          );
        }
        fetchPendingStudents();
      }
    } catch (error) {
      console.error('Error approving student:', error);
      toast.error(error.response?.data?.message || 'Error approving student');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (studentId) => {
    const reason = window.prompt('Enter rejection reason:');
    if (!reason || !reason.trim()) {
      toast.error('Rejection reason is required');
      return;
    }

    if (!window.confirm('Are you sure you want to reject this student?')) return;

    setLoading(true);
    try {
      const response = await api.put(`/tnp/students/${studentId}/reject`, { reason });
      if (response.data.success) {
        const emailSent = response.data.data?.emailSent;
        if (emailSent) {
          toast.success(response.data.message || 'Student rejected. Rejection email has been sent.');
        } else {
          toast.error(
            response.data.message ||
              'Student rejected, but rejection email could not be delivered. Check server email configuration.'
          );
        }
        fetchPendingStudents();
      }
    } catch (error) {
      console.error('Error rejecting student:', error);
      toast.error(error.response?.data?.message || 'Error rejecting student');
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter((studentItem) => {
    const studentData = studentItem.student || {};
    const userData = studentItem.user || {};
    const matchesSearch =
      studentData.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      userData.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentData.studentId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProgram =
      filterProgram === 'all' || studentData.program === filterProgram;
    return matchesSearch && matchesProgram;
  });

  if (loading && students.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <TNPHeader user={user} showPendingCount={true} pendingCount={counts.total} />

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <select
            value={filterProgram}
            onChange={(e) => setFilterProgram(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Programs ({counts.total})</option>
            <option value="btech">B.Tech ({counts.btech})</option>
            <option value="mba">MBA ({counts.mba})</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredStudents.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
            <UserCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No pending student approvals for your department</p>
          </div>
        ) : (
          filteredStudents.map((studentItem) => {
            const student = studentItem.student || {};
            const userData = studentItem.user || {};
            return (
              <div
                key={studentItem._id || userData._id}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {student.fullName || 'N/A'}
                        </h3>
                        <p className="text-sm text-gray-600">{userData.email || 'N/A'}</p>
                        <p className="text-xs text-gray-500">{student.studentId || 'N/A'}</p>
                      </div>
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">
                        {userData.status || 'pending'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <label className="text-xs font-medium text-gray-500">Program</label>
                        <p className="text-sm text-gray-900">
                          {student.program?.toUpperCase() || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-500">Branch/Year</label>
                        <p className="text-sm text-gray-900">
                          {student.branch || student.mbaYear || '-'}
                        </p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-500">CGPA</label>
                        <p className="text-sm text-gray-900">{student.currentCGPA || 'N/A'}</p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-500">Applied</label>
                        <p className="text-sm text-gray-900">
                          {userData.createdAt
                            ? new Date(userData.createdAt).toLocaleDateString()
                            : 'N/A'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6 text-sm text-gray-600">
                      <span>10th: {student.tenthPercentage || 'N/A'}%</span>
                      <span>12th: {student.twelfthPercentage || 'N/A'}%</span>
                      <span>Internship: {student.internshipDone ? 'Yes' : 'No'}</span>
                      {student.hasResume && (
                        <span className="text-green-600 font-medium">Resume uploaded</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => {
                        setSelectedStudent(studentItem);
                        setShowDetailsModal(true);
                      }}
                      className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleApprove(userData._id)}
                      className="p-2 text-green-600 hover:text-green-900 hover:bg-green-50 rounded-lg"
                      title="Approve"
                    >
                      <CheckCircle className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleReject(userData._id)}
                      className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg"
                      title="Reject"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showDetailsModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Student Details</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Personal Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Full Name</label>
                    <p className="text-gray-900">{selectedStudent?.student?.fullName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p className="text-gray-900">{selectedStudent?.user?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Student ID</label>
                    <p className="text-gray-900">{selectedStudent?.student?.studentId || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Mobile</label>
                    <p className="text-gray-900">{selectedStudent?.student?.mobileNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Program</label>
                    <p className="text-gray-900">
                      {selectedStudent?.student?.program?.toUpperCase() || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Branch</label>
                    <p className="text-gray-900">{selectedStudent?.student?.branch || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Academic Documents</h3>
                <div className="space-y-3">
                  {[
                    { key: 'tenthMarksheet', label: '10th Marksheet' },
                    { key: 'twelfthMarksheet', label: '12th Marksheet' },
                    { key: 'diplomaMarksheet', label: 'Diploma Marksheet' },
                    { key: 'resume', label: 'Resume', icon: BookOpen },
                    { key: 'internshipOfferLetter', label: 'Internship Document', icon: BookOpen }
                  ].map(({ key, label, icon: Icon = FileText }) => {
                    const path = selectedStudent?.student?.[key];
                    const studentId = selectedStudent?.student?._id;
                    if (!path && key === 'diplomaMarksheet') return null;
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <Icon className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{label}</p>
                            <p className="text-xs text-gray-500">{path ? 'Uploaded' : 'Not uploaded'}</p>
                          </div>
                        </div>
                        {path && studentId && (
                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => viewStudentDocument(studentId, key)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              title={`View ${label}`}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadStudentDocument(studentId, key)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                              title={`Download ${label}`}
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex space-x-3 pt-6">
                <button
                  onClick={() => {
                    handleApprove(selectedStudent?.user?._id);
                    setShowDetailsModal(false);
                  }}
                  className="flex-1 btn-primary"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve Student
                </button>
                <button
                  onClick={() => {
                    handleReject(selectedStudent?.user?._id);
                    setShowDetailsModal(false);
                  }}
                  className="flex-1 btn-secondary bg-red-600 text-white hover:bg-red-700"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentApprovals;
