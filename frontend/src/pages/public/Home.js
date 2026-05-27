import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Building, 
  TrendingUp, 
  Award, 
  BookOpen, 
  Briefcase, 
  Target,
  ArrowRight,
  CheckCircle,
  Play,
  GraduationCap,
  Clock
} from 'lucide-react';
import axios from 'axios';
import TopRecruiters from '../../components/public/TopRecruiters';

const Home = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    placedStudents: 0,
    placementRate: 0,
    companies: 0
  });
  const [announcements, setAnnouncements] = useState([]);
  
  // Countable stats state
  const [countableStats, setCountableStats] = useState({
    studentsPlaced: 0,
    companies: 0,
    placementRate: 0
  });

  // Counting animation effect
  useEffect(() => {
    const targetStats = {
      studentsPlaced: 3500,
      companies: 300,
      placementRate: 95
    };

    const duration = 2000; // 2 seconds
    const steps = 60;
    const increment = {
      studentsPlaced: targetStats.studentsPlaced / steps,
      companies: targetStats.companies / steps,
      placementRate: targetStats.placementRate / steps
    };

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      setCountableStats({
        studentsPlaced: Math.min(Math.floor(increment.studentsPlaced * currentStep), targetStats.studentsPlaced),
        companies: Math.min(Math.floor(increment.companies * currentStep), targetStats.companies),
        placementRate: Math.min(Math.floor(increment.placementRate * currentStep), targetStats.placementRate)
      });

      if (currentStep >= steps) {
        clearInterval(timer);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchStats();
    fetchAnnouncements();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/placements/statistics');
      setStats(response.data.data.overview);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const response = await axios.get('/api/announcements?limit=3');
      setAnnouncements(response.data.data.announcements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
  };

  const features = [
    {
      icon: GraduationCap,
      title: 'Student Registration',
      description: 'Easy registration process for B.Tech and MBA students with profile management.',
      color: 'bg-blue-500'
    },
    {
      icon: Building,
      title: 'Company Partnerships',
      description: 'Strong collaborations with leading companies for campus recruitment.',
      color: 'bg-green-500'
    },
    {
      icon: TrendingUp,
      title: 'Career Development',
      description: 'Comprehensive training programs to enhance employability skills.',
      color: 'bg-purple-500'
    },
    {
      icon: Award,
      title: 'Placement Success',
      description: 'Excellent placement record with top packages and renowned companies.',
      color: 'bg-orange-500'
    }
  ];

  const processSteps = [
    {
      number: '1',
      title: 'Registration',
      description: 'Students register with complete academic and personal details.'
    },
    {
      number: '2',
      title: 'Profile Verification',
      description: 'TnP cell verifies and approves student profiles.'
    },
    {
      number: '3',
      title: 'Training',
      description: 'Students undergo skill development and training programs.'
    },
    {
      number: '4',
      title: 'Placement Drives',
      description: 'Participate in campus recruitment drives.'
    },
    {
      number: '5',
      title: 'Selection',
      description: 'Clear interview rounds and get selected.'
    },
    {
      number: '6',
      title: 'Offer',
      description: 'Receive placement offers and join dream companies.'
    }
  ];

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="container relative py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                  Welcome to
                  <span className="text-yellow-400"> Campus Connect</span>
                </h1>
                <p className="text-xl text-primary-100">
                  Training and Placement Portal
                </p>
                <p className="text-lg text-primary-200">
                  Jhulelal Institute of Technology, Nagpur
                </p>
              </div>
              
              <p className="text-lg text-primary-100 leading-relaxed">
                Your gateway to successful career opportunities. Connect with top companies, 
                enhance your skills, and build a bright future with JIT's comprehensive 
                training and placement support.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="btn-primary bg-white text-primary-600 hover:bg-gray-100">
                  Get Started
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
                <Link to="/about" className="btn-outline border-white text-white hover:bg-white hover:text-primary-600">
                  Learn More
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 transform hover:scale-105 transition-transform duration-300">
                  <Users className="w-8 h-8 text-yellow-400 mb-3" />
                  <h3 className="text-2xl font-bold">{countableStats.studentsPlaced}+</h3>
                  <p className="text-primary-200">Students Placed</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 transform hover:scale-105 transition-transform duration-300">
                  <Building className="w-8 h-8 text-yellow-400 mb-3" />
                  <h3 className="text-2xl font-bold">{countableStats.companies}+</h3>
                  <p className="text-primary-200">Companies</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 transform hover:scale-105 transition-transform duration-300">
                  <TrendingUp className="w-8 h-8 text-yellow-400 mb-3" />
                  <h3 className="text-2xl font-bold">{countableStats.placementRate}%</h3>
                  <p className="text-primary-200">Placement Rate</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Campus Connect?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We provide comprehensive placement support with modern tools and personalized guidance
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg card-hover">
                <div className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Placement Process
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple and transparent process from registration to placement
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {processSteps.map((step, index) => (
              <div key={index} className="relative">
                <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-6 h-full">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                      {step.number}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                      <p className="text-gray-600">{step.description}</p>
                    </div>
                  </div>
                  {index < processSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                      <ArrowRight className="w-6 h-6 text-primary-400" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements Section */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Latest Announcements</h2>
              <p className="text-gray-600">Stay updated with important notices and opportunities</p>
            </div>
            <Link to="/announcements" className="btn-primary">
              View All
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {announcements.map((announcement) => (
              <div key={announcement._id} className="bg-white rounded-xl p-6 shadow-lg card-hover">
                <div className="flex items-start justify-between mb-4">
                  <span className={`badge ${
                    announcement.priority === 'high' ? 'badge-error' :
                    announcement.priority === 'medium' ? 'badge-warning' : 'badge-info'
                  }`}>
                    {announcement.priority}
                  </span>
                  <Clock className="w-4 h-4 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{announcement.title}</h3>
                <p className="text-gray-600 mb-4 line-clamp-3">{announcement.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                  <Link to={`/announcements/${announcement._id}`} className="text-primary-600 hover:text-primary-700">
                    Read More
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Recruiters Section */}
      <TopRecruiters />

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234F46E5' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>
        
        <div className="container relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
            Ready to Start Your Career Journey?
          </h2>
          <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto leading-relaxed">
            Join thousands of students who have successfully launched their careers through Campus Connect
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register" 
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
            >
              Register Now
            </Link>
            <Link 
              to="/contact" 
              className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-xl shadow-lg border border-gray-200 hover:border-blue-300 hover:text-blue-600 hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
