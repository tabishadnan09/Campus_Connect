import React from 'react';
import { GraduationCap, Users, Building, Award, Target, BookOpen, User, Phone, Mail } from 'lucide-react';

const About = () => {
  const tnpCoordinators = [
    {
      name: 'Akhil Anjikar',
      designation: 'Computer Science & Engineering',
      image: '/api/placeholder/80/80',
      phone: '9823253289',
      email: 'akhil.anjikar@jitnagpur.edu.in'
    },
    {
      name: 'Bhushan Rajani',
      designation: 'Computer Science & Engineering',
      image: '/api/placeholder/80/80',
      phone: '9876543210',
      email: 'bhushan.rajani@jitnagpur.edu.in'
    },
    {
      name: 'Bhushan Deshmukh',
      designation: 'Mechanical Engineering',
      image: '/api/placeholder/80/80',
      phone: '9307177143',
      email: 'bhushan.deshmukh@jitnagpur.edu.in'
    },
    {
      name: 'Rahul Joge',
      designation: 'Electrical Engineering',
      image: '/api/placeholder/80/80',
      phone: '9860308808',
      email: 'rahul.joge@jitnagpur.edu.in'
    },
    {
      name: 'Jay Gedam',
      designation: 'Electronics & Telecommunication',
      image: '/api/placeholder/80/80',
      phone: '9766962616',
      email: 'jay.gedam@jitnagpur.edu.in'
    },
    {
      name: 'Vikram Dhongre',
      designation: 'Master of Business Administration',
      image: '/api/placeholder/80/80',
      phone: '7304920512',
      email: 'vikram.dhongre@jitnagpur.edu.in'
    }
  ];
  const features = [
    {
      icon: GraduationCap,
      title: 'Academic Excellence',
      description: 'JIT is committed to providing quality education with state-of-the-art infrastructure and experienced faculty.'
    },
    {
      icon: Users,
      title: 'Expert Faculty',
      description: 'Our team of qualified professors and industry experts ensure comprehensive learning and skill development.'
    },
    {
      icon: Building,
      title: 'Industry Partnerships',
      description: 'Strong collaborations with leading companies provide excellent placement opportunities for students.'
    },
    {
      icon: Award,
      title: 'Achievement Records',
      description: 'Consistent track record of academic excellence and outstanding placement results.'
    },
    {
      icon: Target,
      title: 'Career Guidance',
      description: 'Comprehensive training programs and career counseling to shape successful professionals.'
    },
    {
      icon: BookOpen,
      title: 'Research & Innovation',
      description: 'Promoting research culture and innovation among students and faculty members.'
    }
  ];

  const stats = [
    { number: '15+', label: 'Years of Excellence' },
    { number: '5000+', label: 'Alumni Network' },
    { number: '100+', label: 'Recruiting Companies' },
    { number: '85%', label: 'Placement Rate' }
  ];

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20">
        <div className="container">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              About Training & Placement Cell
            </h1>
            <p className="text-xl text-primary-100 max-w-3xl mx-auto">
              Jhulelal Institute of Technology's Training and Placement Cell is dedicated to 
              bridging the gap between academia and industry, ensuring successful career transitions for our students.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="bg-primary-50 rounded-xl p-8">
              <h2 className="text-3xl font-bold text-primary-900 mb-6">Our Mission</h2>
              <p className="text-lg text-primary-800 leading-relaxed">
                To empower students with comprehensive training, industry exposure, and career guidance, 
                enabling them to become competent professionals and responsible citizens who contribute 
                meaningfully to society and the global economy.
              </p>
            </div>
            <div className="bg-secondary-50 rounded-xl p-8">
              <h2 className="text-3xl font-bold text-secondary-900 mb-6">Our Vision</h2>
              <p className="text-lg text-secondary-800 leading-relaxed">
                To be a premier institution that nurtures innovation, excellence, and leadership, 
                producing graduates who are globally competitive and capable of addressing the 
                challenges of the modern world with integrity and creativity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Achievements</h2>
            <p className="text-xl text-gray-600">Numbers that speak for our commitment to excellence</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-primary-600 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What We Offer</h2>
            <p className="text-xl text-gray-600">Comprehensive support for student development and placement</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TnP Team */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Training & Placement Coordinators</h2>
            <p className="text-xl text-gray-600">Dedicated professionals committed to your success</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {tnpCoordinators.map((coordinator, index) => (
              <div key={index} className={`bg-white rounded-3xl p-6 text-center shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300 group relative overflow-hidden border ${'border-gray-200'} h-full min-h-[320px] flex flex-col`}>
                
                {/* Icon with Enhanced Design */}
                <div className="relative mb-4 flex-shrink-0">
                  <div className={`w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-2xl ring-4 ring-white ring-opacity-50`}>
                    <User className="w-10 h-10 text-white drop-shadow-lg" />
                  </div>
                </div>
                
                {/* Content Area */}
                <div className="flex-grow flex flex-col justify-between">
                  {/* Enhanced Typography */}
                  <h3 className={`text-lg font-bold bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text text-transparent mb-2 drop-shadow-lg`}>{coordinator.name}</h3>
                  <p className={`text-gray-600 font-semibold mb-3 text-sm drop-shadow`}>{coordinator.designation}</p>
                  
                  {/* Contact Information */}
                  <div className="flex flex-col items-center justify-center space-y-2 mt-auto">
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3 h-3 text-gray-600" />
                      <span className="text-gray-600 text-xs">{coordinator.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="w-3 h-3 text-gray-600" />
                      <span className="text-gray-600 text-xs">{coordinator.email}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20 bg-blue-800 text-white">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-6">Get in Touch</h2>
          <p className="text-xl text-blue-200 mb-8 max-w-2xl mx-auto">
            Have questions about placements or training? Our team is here to help you achieve your career goals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="mailto:tnp@jitnagpur.edu.in" className="btn-primary bg-white text-blue-800 hover:bg-gray-100">
              Email Us
            </a>
            <a href="tel:+917122250123" className="btn-outline border-white text-white hover:bg-white hover:text-blue-800">
              Call Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
