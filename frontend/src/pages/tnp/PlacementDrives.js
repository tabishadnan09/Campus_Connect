import React from 'react';
import { Briefcase, Calendar, Users, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import TNPHeader from '../../components/tnp/TNPHeader';

const PlacementDrives = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* TNP Header */}
      <TNPHeader user={user} />
      
      <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Coming Soon</h3>
        <p className="text-gray-600">Placement drives management feature will be available soon.</p>
      </div>
    </div>
  );
};

export default PlacementDrives;
