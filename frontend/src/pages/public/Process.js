import React from 'react';
import { 
  UserCheck, 
  FileText, 
  GraduationCap, 
  Award, 
  CheckCircle,
  Clock,
  Users,
  Building
} from 'lucide-react';

const Process = () => {
  const processSteps = [
    {
      number: 1,
      title: 'Registration',
      description: 'Students register on Campus Connect portal with complete academic and personal details.',
      icon: UserCheck,
      details: [
        'Fill registration form with accurate information',
        'Upload necessary documents',
        'Choose B.Tech or MBA stream',
        'Submit for TnP approval'
      ]
    },
    {
      number: 2,
      title: 'Profile Verification',
      description: 'TnP Coordinator reviews and approves student profiles.',
      icon: FileText,
      details: [
        'TnP team verifies submitted information',
        'Documents are validated',
        'Profile approval/rejection notification',
        'Approved students can access dashboard'
      ]
    },
    {
      number: 3,
      title: 'Training & Development',
      description: 'Comprehensive training programs to enhance employability skills.',
      icon: GraduationCap,
      details: [
        'Technical skill development',
        'Soft skills training',
        'Mock interviews and GD sessions',
        'Resume building workshops'
      ]
    },
    {
      number: 4,
      title: 'Placement Drives',
      description: 'Companies visit campus for recruitment drives.',
      icon: Building,
      details: [
        'Company presentations',
        'Eligibility criteria check',
        'Online assessments',
        'Technical and HR interviews'
      ]
    },
    {
      number: 5,
      title: 'Selection Process',
      description: 'Multiple rounds of evaluation to select the best candidates.',
      icon: Users,
      details: [
        'Aptitude tests',
        'Technical interviews',
        'Group discussions',
        'HR interviews'
      ]
    },
    {
      number: 6,
      title: 'Offer & Joining',
      description: 'Selected students receive offer letters and join their dream companies.',
      icon: Award,
      details: [
        'Offer letter distribution',
        'Salary negotiation support',
        'Joining formalities',
        'Alumni network integration'
      ]
    }
  ];

  const requirements = [
    {
      title: 'Academic Requirements',
      items: [
        'Minimum 60% in 10th and 12th',
        'No active backlogs',
        'Minimum CGPA as per company criteria',
        'Good academic record'
      ]
    },
    {
      title: 'Skill Requirements',
      items: [
        'Strong technical fundamentals',
        'Good communication skills',
        'Problem-solving ability',
        'Team collaboration skills'
      ]
    },
    {
      title: 'Documents Required',
      items: [
        'Updated Resume',
        'Academic transcripts',
        'ID proof',
        'Passport size photographs'
      ]
    }
  ];

  const timeline = [
    { phase: 'Pre-Placement', duration: 'Ongoing', activities: ['Training', 'Skill Development', 'Resume Building'] },
    { phase: 'Placement Season', duration: 'Aug - Dec', activities: ['Company Visits', 'Campus Drives', 'Interviews'] },
    { phase: 'Post-Placement', duration: 'Jan - May', activities: ['Offer Processing', 'Joining Formalities', 'Alumni Connect'] }
  ];

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20">
        <div className="container">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Placement Process
            </h1>
            <p className="text-xl text-primary-100 max-w-3xl mx-auto">
              A structured approach to ensure successful career transitions for our students
              through systematic training and placement activities.
            </p>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Placement Process</h2>
            <p className="text-xl text-gray-600">Step-by-step journey from registration to placement</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {processSteps.map((step, index) => (
              <div key={index} className="relative">
                <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-primary-500 hover:shadow-lg transition-all duration-300 h-full">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-xl font-bold text-primary-600">{step.number}</span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center mb-3">
                        <step.icon className="w-6 h-6 text-primary-600 mr-2" />
                        <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                      </div>
                      <p className="text-gray-600 mb-4">{step.description}</p>
                      <ul className="space-y-2">
                        {step.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start text-sm text-gray-500">
                            <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
                
                {/* Connection Line */}
                {index < processSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <div className="w-8 h-0.5 bg-primary-300"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Eligibility Requirements</h2>
            <p className="text-xl text-gray-600">What you need to participate in placement drives</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {requirements.map((req, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{req.title}</h3>
                <ul className="space-y-3">
                  {req.items.map((item, idx) => (
                    <li key={idx} className="flex items-start">
                      <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      <span className="text-gray-600">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Placement Timeline</h2>
            <p className="text-xl text-gray-600">Year-round placement activities</p>
          </div>
          
          <div className="space-y-6">
            {timeline.map((phase, index) => (
              <div key={index} className="flex items-center space-x-6">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                    <Clock className="w-8 h-8 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 bg-gray-50 rounded-xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3">
                    <h3 className="text-xl font-semibold text-gray-900">{phase.phase}</h3>
                    <span className="text-sm text-primary-600 font-medium">{phase.duration}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {phase.activities.map((activity, idx) => (
                      <span key={idx} className="px-3 py-1 bg-white rounded-full text-sm text-gray-600">
                        {activity}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guidelines */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Important Guidelines</h2>
            <p className="text-xl text-gray-600">Rules and regulations for smooth placement process</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Do's</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600">Keep your profile updated on Campus Connect</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600">Attend all training sessions regularly</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600">Maintain professional behavior during interviews</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600">Inform TnP cell about job offers immediately</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Don'ts</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                    <span className="text-xs text-red-600">×</span>
                  </div>
                  <span className="text-gray-600">Don't provide false information in resume</span>
                </li>
                <li className="flex items-start">
                  <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                    <span className="text-xs text-red-600">×</span>
                  </div>
                  <span className="text-gray-600">Don't miss scheduled interviews</span>
                </li>
                <li className="flex items-start">
                  <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                    <span className="text-xs text-red-600">×</span>
                  </div>
                  <span className="text-gray-600">Don't accept multiple job offers</span>
                </li>
                <li className="flex items-start">
                  <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                    <span className="text-xs text-red-600">×</span>
                  </div>
                  <span className="text-gray-600">Don't share confidential company information</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20 bg-blue-800 text-white">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Start Your Journey?</h2>
          <p className="text-xl text-blue-200 mb-8 max-w-2xl mx-auto">
            Register on Campus Connect and take the first step towards a successful career.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/register" className="btn-primary bg-white text-blue-800 hover:bg-blue-800 hover:text-white border-2 border-blue-800">
              Register Now
            </a>
            <a href="/contact" className="btn-outline border-white text-white hover:bg-white hover:text-blue-800">
              Contact TnP Cell
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Process;
