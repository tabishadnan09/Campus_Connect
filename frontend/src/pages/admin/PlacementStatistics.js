import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Building, 
  Calendar,
  BarChart3,
  Download
} from 'lucide-react';

const PlacementStatistics = () => {
  const [stats, setStats] = useState({
    totalStudents: 1200,
    placedStudents: 850,
    placementRate: 70.8,
    averagePackage: 8.5,
    highestPackage: 45,
    companiesVisited: 120
  });

  const branchStats = [
    { branch: 'CSE', total: 300, placed: 250, rate: 83.3 },
    { branch: 'AIML', total: 150, placed: 130, rate: 86.7 },
    { branch: 'ME', total: 200, placed: 120, rate: 60.0 },
    { branch: 'EE', total: 180, placed: 110, rate: 61.1 },
    { branch: 'ETC', total: 220, placed: 140, rate: 63.6 },
    { branch: 'MBA', total: 150, placed: 100, rate: 66.7 }
  ];

  const yearStats = [
    { year: '2020', placed: 680, rate: 65.2, avgPackage: 6.8 },
    { year: '2021', placed: 720, rate: 68.5, avgPackage: 7.2 },
    { year: '2022', placed: 780, rate: 71.3, avgPackage: 7.8 },
    { year: '2023', placed: 820, rate: 73.8, avgPackage: 8.2 },
    { year: '2024', placed: 850, rate: 70.8, avgPackage: 8.5 }
  ];

  const topCompanies = [
    { name: 'Microsoft', students: 45, package: 45 },
    { name: 'Amazon', students: 38, package: 42 },
    { name: 'Google', students: 32, package: 48 },
    { name: 'Meta', students: 28, package: 40 },
    { name: 'Apple', students: 25, package: 43 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Placement Statistics</h1>
          <p className="text-gray-600">Comprehensive placement analytics and insights</p>
        </div>
        <button className="btn-primary">
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.totalStudents}</h3>
          <p className="text-gray-600 text-sm">Total Students</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.placedStudents}</h3>
          <p className="text-gray-600 text-sm">Students Placed</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.placementRate}%</h3>
          <p className="text-gray-600 text-sm">Placement Rate</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.averagePackage}L</h3>
          <p className="text-gray-600 text-sm">Average Package</p>
        </div>
      </div>

      {/* Branch-wise Statistics */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Branch-wise Placement Statistics</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Branch
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Students
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Placed Students
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Placement Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Progress
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {branchStats.map((branch, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {branch.branch}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {branch.total}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {branch.placed}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      branch.rate >= 80 ? 'bg-green-100 text-green-800' :
                      branch.rate >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {branch.rate}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary-600 h-2 rounded-full" 
                        style={{ width: `${branch.rate}%` }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Year-wise Trends */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Year-wise Placement Trends</h2>
          <div className="space-y-4">
            {yearStats.map((year, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{year.year}</p>
                  <p className="text-sm text-gray-600">
                    {year.placed} students placed • {year.avgPackage}L avg package
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">{year.rate}%</p>
                  <p className="text-xs text-gray-500">placement rate</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Recruiters */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Recruiters</h2>
          <div className="space-y-4">
            {topCompanies.map((company, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Building className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{company.name}</p>
                    <p className="text-sm text-gray-600">{company.students} students</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">{company.package}L</p>
                  <p className="text-xs text-gray-500">highest package</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Key Insights */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Key Insights</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-semibold mb-2">📈 Growth Trend</h3>
            <p className="text-primary-100 text-sm">
              Placement rate has improved by 5.6% over the last 5 years
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">🎯 Top Performer</h3>
            <p className="text-primary-100 text-sm">
              AIML branch leads with 86.7% placement rate
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">💰 Package Growth</h3>
            <p className="text-primary-100 text-sm">
              Average package increased by 25% compared to last year
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlacementStatistics;
