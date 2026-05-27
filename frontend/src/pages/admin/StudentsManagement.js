import React, { useState, useEffect, useCallback } from 'react';
import { Users, Search, Eye, Clock, CheckCircle, BookOpen } from 'lucide-react';
import api from '../../api/axios';
import AdminStudentViewModal from '../../components/admin/AdminStudentViewModal';
import toast from 'react-hot-toast';

const StudentsManagement = () => {
  const [students, setStudents] = useState([]);
  const [counts, setCounts] = useState({ total: 0, btech: 0, mba: 0, pending: 0, approved: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBranch, setFilterBranch] = useState('all');
  const [filterProgram, setFilterProgram] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/students', { params: { all: true } });
      setStudents(response.data.data.students || []);
      setCounts(response.data.data.counts || {});
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
    const interval = setInterval(fetchStudents, 30000);
    return () => clearInterval(interval);
  }, [fetchStudents]);

  const getStudentEmail = (s) => s.email || s.userId?.email || '';
  const getIsApproved = (s) => s.isApproved ?? s.userId?.isApproved ?? false;
  const getApprovalStatus = (s) => s.approvalStatus || s.userId?.status || 'pending';

  const filteredStudents = students.filter((student) => {
    const email = getStudentEmail(student);
    const matchesSearch =
      student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.mobileNumber?.includes(searchTerm);
    const matchesBranch = filterBranch === 'all' || student.branch === filterBranch;
    const matchesProgram = filterProgram === 'all' || student.program === filterProgram;
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'approved' && getIsApproved(student)) ||
      (filterStatus === 'pending' && !getIsApproved(student) && getApprovalStatus(student) === 'pending') ||
      (filterStatus === 'rejected' && getApprovalStatus(student) === 'rejected') ||
      (filterStatus === 'placed' && student.isPlaced);

    return matchesSearch && matchesBranch && matchesProgram && matchesStatus;
  });

  const branches = [...new Set(students.map((s) => s.branch).filter(Boolean))];

  const getStatusBadge = (student) => {
    const status = getApprovalStatus(student);
    if (status === 'rejected') return 'bg-red-100 text-red-800';
    if (!getIsApproved(student)) return 'bg-yellow-100 text-yellow-800';
    if (student.isPlaced) return 'bg-green-100 text-green-800';
    return 'bg-blue-100 text-blue-800';
  };

  const getStatusText = (student) => {
    const status = getApprovalStatus(student);
    if (status === 'rejected') return 'Rejected';
    if (!getIsApproved(student)) return 'Pending Approval';
    if (student.isPlaced) return 'Placed';
    return 'Approved';
  };

  if (loading && students.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Registered Students</h1>
          <p className="text-gray-600">View-only access — approval is handled by TNP coordinators</p>
        </div>
        <button type="button" onClick={fetchStudents} className="btn-secondary text-sm">
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <Users className="w-8 h-8 text-blue-600 mb-2" />
          <h3 className="text-2xl font-bold text-gray-900">{counts.total ?? students.length}</h3>
          <p className="text-gray-600 text-sm">Total Students</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <CheckCircle className="w-8 h-8 text-green-600 mb-2" />
          <h3 className="text-2xl font-bold text-gray-900">{counts.approved ?? 0}</h3>
          <p className="text-gray-600 text-sm">Approved</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <Clock className="w-8 h-8 text-yellow-600 mb-2" />
          <h3 className="text-2xl font-bold text-gray-900">{counts.pending ?? 0}</h3>
          <p className="text-gray-600 text-sm">Pending Approval</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <BookOpen className="w-8 h-8 text-purple-600 mb-2" />
          <h3 className="text-2xl font-bold text-gray-900">
            B.Tech {counts.btech ?? 0} · MBA {counts.mba ?? 0}
          </h3>
          <p className="text-gray-600 text-sm">By Program</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email, student ID, mobile..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={filterProgram}
            onChange={(e) => setFilterProgram(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="all">All Programs</option>
            <option value="btech">B.Tech</option>
            <option value="mba">MBA</option>
          </select>
          <select
            value={filterBranch}
            onChange={(e) => setFilterBranch(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="all">All Branches</option>
            {branches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="placed">Placed</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Program</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Branch</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Year/Sem</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mobile</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Registered</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                    No students found
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{student.fullName}</div>
                      <div className="text-sm text-gray-500">{getStudentEmail(student)}</div>
                      <div className="text-xs text-gray-400">{student.studentId}</div>
                    </td>
                    <td className="px-6 py-4 text-sm uppercase">{student.program}</td>
                    <td className="px-6 py-4 text-sm">
                      {student.program === 'mba' ? `MBA Y${student.mbaYear || '-'}` : student.branch}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      Y{student.currentYear} / S{student.currentSemester}
                    </td>
                    <td className="px-6 py-4 text-sm">{student.mobileNumber || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(student)}`}
                      >
                        {getStatusText(student)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {student.registrationDate
                        ? new Date(student.registrationDate).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(student)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View full profile"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStudent && (
        <AdminStudentViewModal student={selectedStudent} onClose={() => setSelectedStudent(null)} />
      )}
    </div>
  );
};

export default StudentsManagement;
