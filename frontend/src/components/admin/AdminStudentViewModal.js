import React from 'react';
import { XCircle, Eye, Download, FileText, BookOpen } from 'lucide-react';
import { viewStudentDocument, downloadStudentDocument } from '../../utils/fileUtils';

const DOCUMENT_ITEMS = [
  { key: 'tenthMarksheet', label: '10th Marksheet' },
  { key: 'twelfthMarksheet', label: '12th Marksheet' },
  { key: 'diplomaMarksheet', label: 'Diploma Marksheet', btechOnly: true },
  { key: 'resume', label: 'Resume', icon: BookOpen },
  { key: 'internshipOfferLetter', label: 'Internship Offer Letter' }
];

const display = (v, suffix = '') => {
  if (v === undefined || v === null || v === '') return 'N/A';
  return `${v}${suffix}`;
};

const AdminStudentViewModal = ({ student, onClose }) => {
  if (!student) return null;

  const studentId = student._id;
  const approvalLabel =
    student.approvalStatus === 'approved'
      ? 'Approved'
      : student.approvalStatus === 'rejected'
      ? 'Rejected'
      : 'Pending';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Student Details (View Only)</h2>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Full Name</label>
                <p className="text-gray-900">{display(student.fullName)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900">{display(student.email || student.userId?.email)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Mobile Number</label>
                <p className="text-gray-900">{display(student.mobileNumber)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Student ID</label>
                <p className="text-gray-900">{display(student.studentId)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Course Type</label>
                <p className="text-gray-900">
                  {student.courseType || (student.program === 'mba' ? 'MBA' : 'B.Tech')}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Branch / Department</label>
                <p className="text-gray-900">
                  {student.program === 'mba'
                    ? `MBA (Year ${student.mbaYear || 'N/A'})`
                    : display(student.branch)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Year / Semester</label>
                <p className="text-gray-900">
                  Year {display(student.currentYear)} · Sem {display(student.currentSemester)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Registration Date</label>
                <p className="text-gray-900">
                  {student.registrationDate
                    ? new Date(student.registrationDate).toLocaleDateString()
                    : student.createdAt
                    ? new Date(student.createdAt).toLocaleDateString()
                    : 'N/A'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Approval Status</label>
                <p className="text-gray-900">{approvalLabel}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Academic Details</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">10th %</p>
                <p className="font-bold text-blue-600">{display(student.tenthPercentage, '%')}</p>
              </div>
              {student.twelfthPercentage != null && (
                <div className="bg-green-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">12th %</p>
                  <p className="font-bold text-green-600">{display(student.twelfthPercentage, '%')}</p>
                </div>
              )}
              {student.diplomaPercentage != null && (
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Diploma %</p>
                  <p className="font-bold text-purple-600">{display(student.diplomaPercentage, '%')}</p>
                </div>
              )}
              <div className="bg-orange-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">CGPA</p>
                <p className="font-bold text-orange-600">{display(student.currentCGPA)}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-gray-700">
              Internship:{' '}
              {student.internshipDone
                ? student.internshipDetails?.company
                  ? `Yes — ${student.internshipDetails.company}`
                  : 'Yes'
                : 'No'}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Uploaded Documents</h3>
            <div className="space-y-3">
              {DOCUMENT_ITEMS.map(({ key, label, btechOnly, icon: Icon = FileText }) => {
                if (btechOnly && student.program !== 'btech') return null;
                const uploaded = !!student[key];
                if (!uploaded && key === 'diplomaMarksheet') return null;

                return (
                  <div
                    key={key}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100"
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
                          className="flex items-center px-3 py-1.5 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 text-sm"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadStudentDocument(studentId, key)}
                          className="flex items-center px-3 py-1.5 text-green-600 border border-green-200 rounded-lg hover:bg-green-50 text-sm"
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
        </div>

        <div className="border-t border-gray-200 px-6 py-4">
          <button type="button" onClick={onClose} className="w-full btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminStudentViewModal;
