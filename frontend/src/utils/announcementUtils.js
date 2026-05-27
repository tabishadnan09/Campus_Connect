import api from '../api/axios';

export const getAnnouncementAttachmentUrl = (announcementId, index) =>
  `/api/announcements/${announcementId}/attachment/${index}`;

export const downloadAnnouncementAttachment = async (announcementId, index, filename) => {
  const response = await api.get(
    `/announcements/${announcementId}/attachment/${index}`,
    { responseType: 'blob' }
  );
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename || 'attachment');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const formatAnnouncementDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const getTypeStyles = (type) => {
  const map = {
    placement: 'bg-blue-100 text-blue-800 border-blue-200',
    training: 'bg-green-100 text-green-800 border-green-200',
    urgent: 'bg-red-100 text-red-800 border-red-200',
    academic: 'bg-purple-100 text-purple-800 border-purple-200',
    general: 'bg-gray-100 text-gray-800 border-gray-200'
  };
  return map[type] || map.general;
};

export const getPriorityStyles = (priority) => {
  const map = {
    high: 'border-red-200 bg-red-50',
    medium: 'border-amber-200 bg-amber-50',
    low: 'border-green-200 bg-green-50'
  };
  return map[priority] || 'border-gray-200 bg-gray-50';
};
