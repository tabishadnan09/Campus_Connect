import React from 'react';
import { Bell, Calendar, Download, Paperclip, Tag } from 'lucide-react';
import {
  downloadAnnouncementAttachment,
  formatAnnouncementDate,
  getPriorityStyles,
  getTypeStyles
} from '../../utils/announcementUtils';

const AnnouncementCard = ({
  announcement,
  isLatest = false,
  compact = false,
  onDownloadAttachment
}) => {
  const handleDownload = (index, attachment) => {
    const name = attachment.originalName || attachment.filename || 'attachment';
    if (onDownloadAttachment) {
      onDownloadAttachment(announcement._id, index, name);
    } else {
      downloadAnnouncementAttachment(announcement._id, index, name);
    }
  };

  return (
    <article
      className={`rounded-xl border shadow-sm transition-shadow hover:shadow-md ${
        isLatest ? 'ring-2 ring-primary-500 border-primary-200' : 'border-gray-200'
      } ${getPriorityStyles(announcement.priority)}`}
    >
      <div className={compact ? 'p-4' : 'p-6'}>
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className={`p-2 rounded-lg shrink-0 ${getTypeStyles(announcement.type)}`}>
              <Bell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={`font-semibold text-gray-900 ${compact ? 'text-base' : 'text-lg'}`}>
                  {announcement.title}
                </h3>
                {isLatest && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-primary-600 text-white">
                    Latest
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatAnnouncementDate(announcement.createdAt)}
                </span>
                {announcement.createdBy?.email && (
                  <span>By {announcement.createdBy.name || announcement.createdBy.email}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getTypeStyles(announcement.type)}`}>
              <Tag className="w-3 h-3 mr-1" />
              {announcement.type}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-white border border-gray-200 text-gray-700 capitalize">
              {announcement.priority} priority
            </span>
          </div>
        </div>

        <p className={`text-gray-700 whitespace-pre-wrap ${compact ? 'text-sm line-clamp-3' : ''}`}>
          {announcement.description}
        </p>

        {announcement.attachments?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {announcement.attachments.map((attachment, index) => (
              <button
                key={`${announcement._id}-att-${index}`}
                type="button"
                onClick={() => handleDownload(index, attachment)}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-primary-700 bg-white border border-primary-200 rounded-lg hover:bg-primary-50"
              >
                <Paperclip className="w-4 h-4" />
                {attachment.originalName || attachment.filename || 'Download attachment'}
                <Download className="w-4 h-4" />
              </button>
            ))}
          </div>
        )}

        {announcement.expiryDate && (
          <p className="mt-3 text-xs text-gray-500">
            Valid until {formatAnnouncementDate(announcement.expiryDate)}
          </p>
        )}
      </div>
    </article>
  );
};

export default AnnouncementCard;
