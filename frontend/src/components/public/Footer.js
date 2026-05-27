import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Phone, MapPin, Twitter, Linkedin, Instagram, ChevronDown, ChevronUp } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [showMoreContacts, setShowMoreContacts] = useState(false);

  const quickLinks = [
    { name: 'Home', href: '/' },
    { name: 'About T&P', href: '/about' },
    { name: 'Process', href: '/process' },
    { name: 'Announcements', href: '/announcements' },
    { name: 'Contact', href: '/contact' },
  ];

  const departments = [
    'Computer Science & Engineering',
    'AI & Machine Learning',
    'Mechanical Engineering',
    'Electrical Engineering',
    'Electronics & Telecommunication',
    'MBA',
  ];

  const importantLinks = [
    { name: 'JIT College Website', href: 'https://www.jitnagpur.edu.in/', external: true },
  ];

  const socialLinks = [
    { icon: Twitter, href: 'https://x.com/JIT_Nagpur', label: 'Twitter' },
    { icon: Linkedin, href: 'https://www.linkedin.com/school/jhulelal-institute-of-technology-lonara/posts/?feedView=all', label: 'LinkedIn' },
    { icon: Instagram, href: 'https://www.instagram.com/jitnagpur/?hl=en', label: 'Instagram' },
    { icon: Phone, href: 'https://api.whatsapp.com/send/?phone=919881711785&text&type=phone_number&app_absent=0', label: 'WhatsApp' },
  ];

  // Main contacts (always visible)
  const mainContacts = [
    {
      icon: Phone,
      label: '9823253289',
      description: 'Placement'
    },
    {
      icon: Mail,
      label: 'placement@jitnagpur.edu.in',
      description: 'Placement Email'
    }
  ];

  // Additional contacts (shown when "more contacts" is clicked)
  const additionalContacts = [
    {
      icon: Phone,
      label: '8208639501 / 8208639771 / 9284747863',
      description: 'Admissions'
    },
    {
      icon: Phone,
      label: '9766962616',
      description: 'Online Exam'
    },
    {
      icon: Phone,
      label: '7972933935',
      description: 'Registrar'
    },
    {
      icon: Phone,
      label: '9860308808',
      description: 'Student/Scholarship'
    },
    {
      icon: Phone,
      label: '7304920512',
      description: 'Accounts'
    },
    {
      icon: Mail,
      label: 'registrar@jitnagpur.edu.in',
      description: 'Registrar Email'
    },
    {
      icon: Mail,
      label: 'studentsupport@jitnagpur.edu.in',
      description: 'Student Support Email'
    },
    {
      icon: Mail,
      label: 'accounts@jitnagpur.edu.in',
      description: 'Accounts Email'
    },
    {
      icon: Mail,
      label: 'verification@jitnagpur.edu.in',
      description: 'Verification Email'
    }
  ];

  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 bg-primary-600 rounded-lg">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Campus Connect</h3>
                <p className="text-xs text-gray-400">JIT Nagpur</p>
              </div>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">
              The official Training and Placement Portal of Jhulelal Institute of Technology, Nagpur. 
              Connecting talented students with leading organizations for successful careers.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary-600 transition-colors duration-200"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Departments */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Departments</h4>
            <ul className="space-y-2">
              {departments.map((dept) => (
                <li key={dept}>
                  <span className="text-gray-300">{dept}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
            
            {/* Address */}
            <div className="space-y-3 mb-4">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-primary-400 mt-1 flex-shrink-0" />
                <div className="text-gray-300">
                  <p>Kh.No.68/1/2/3/72, Off Koradi Road, Lonara</p>
                  <p>Nagpur - 441111</p>
                  <p>Maharashtra, India</p>
                </div>
              </div>
            </div>

            {/* Main Contacts */}
            <div className="space-y-3 mb-4">
              {mainContacts.map((contact, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <contact.icon className="w-5 h-5 text-primary-400 flex-shrink-0" />
                  <div>
                    <span className="text-gray-300 block">{contact.label}</span>
                    <span className="text-gray-500 text-xs">{contact.description}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Timing */}
            <div className="mb-4 p-3 bg-gray-800 rounded-lg">
              <p className="text-gray-300 text-sm">
                <span className="font-medium">Office Hours:</span> Mon–Fri: 9:00 AM – 5:00 PM
              </p>
            </div>

            {/* More Contacts Button */}
            <button
              onClick={() => setShowMoreContacts(!showMoreContacts)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors duration-200 text-sm font-medium"
            >
              <span>{showMoreContacts ? 'Show Less' : 'More Contacts'}</span>
              {showMoreContacts ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {/* Additional Contacts (Collapsible) */}
            <div className={`mt-4 space-y-3 overflow-hidden transition-all duration-300 ${
              showMoreContacts ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}>
              {additionalContacts.map((contact, index) => (
                <div key={index} className="flex items-center space-x-3 p-2 bg-gray-800 rounded-lg">
                  <contact.icon className="w-4 h-4 text-primary-400 flex-shrink-0" />
                  <div>
                    <span className="text-gray-300 text-sm block">{contact.label}</span>
                    <span className="text-gray-500 text-xs">{contact.description}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Important Links */}
            <div className="mt-6">
              <h5 className="font-medium mb-2">Important Links</h5>
              <ul className="space-y-1">
                {importantLinks.map((link) => (
                  <li key={link.name}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-300 hover:text-primary-400 transition-colors duration-200 text-sm"
                      >
                        {link.name}
                      </a>
                    ) : (
                      <Link
                        to={link.href}
                        className="text-gray-300 hover:text-primary-400 transition-colors duration-200 text-sm"
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="container py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm mb-4 md:mb-0">
              © {currentYear} Jhulelal Institute of Technology, Nagpur. All rights reserved.
            </div>
            <div className="flex items-center space-x-6 text-sm">
              <Link to="/privacy" className="text-gray-400 hover:text-primary-400 transition-colors duration-200">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-primary-400 transition-colors duration-200">
                Terms of Service
              </Link>
              <Link to="/help" className="text-gray-400 hover:text-primary-400 transition-colors duration-200">
                Help & Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
