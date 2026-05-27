import api from '../api/axios';
import toast from 'react-hot-toast';

const FIELD_LABELS = {
  resume: 'resume',
  tenthMarksheet: '10th-marksheet',
  twelfthMarksheet: '12th-marksheet',
  diplomaMarksheet: 'diploma-marksheet',
  internshipOfferLetter: 'internship-document'
};

/**
 * View student document in new tab (uses auth token via API)
 */
export const viewStudentDocument = async (studentId, field) => {
  if (!studentId || !field) {
    toast.error('Unable to open file');
    return;
  }

  try {
    const response = await api.get(`/files/student/${studentId}/${field}`, {
      responseType: 'blob'
    });

    const contentType = response.headers['content-type'] || 'application/pdf';
    const blob = new Blob([response.data], { type: contentType });
    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => window.URL.revokeObjectURL(url), 120000);
  } catch (error) {
    console.error('View file error:', error);
    toast.error(error.response?.data?.message || 'Failed to open file');
  }
};

/**
 * Download student document
 */
export const downloadStudentDocument = async (studentId, field, customFilename) => {
  if (!studentId || !field) {
    toast.error('Unable to download file');
    return;
  }

  try {
    const response = await api.get(`/files/student/${studentId}/${field}/download`, {
      responseType: 'blob'
    });

    const contentType = response.headers['content-type'] || 'application/octet-stream';
    const blob = new Blob([response.data], { type: contentType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = customFilename || `${FIELD_LABELS[field] || field}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download file error:', error);
    toast.error(error.response?.data?.message || 'Failed to download file');
  }
};
