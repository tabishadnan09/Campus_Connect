import React from 'react';
import { GraduationCap } from 'lucide-react';

const TNPHeader = ({ user, showPendingCount = false, pendingCount = 0 }) => {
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

  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl">
      <div className="flex items-center mb-4">
        <GraduationCap className="w-12 h-12 mr-4" />
        <div className="flex-1">
          <h1 className="text-4xl font-bold mb-2">
            Welcome, {user?.name || 'Coordinator'}
          </h1>
          <p className="text-blue-100 text-xl font-semibold mb-1">
            Department: {getDepartmentName(user?.branch)}
          </p>
          <p className="text-blue-200 text-base mt-2">
            {getProfessionalMessage(user?.branch)}
          </p>
          <p className="text-blue-300 text-sm mt-3 opacity-90">
            {user?.email}
          </p>
        </div>
      </div>
      {showPendingCount && (
        <div className="flex items-center space-x-2 mt-4">
          <div className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm font-medium">
            {pendingCount} Pending Approvals
          </div>
        </div>
      )}
    </div>
  );
};

export default TNPHeader;
