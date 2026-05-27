import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send,
  User,
  MessageSquare,
  Building,
  GraduationCap
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Message sent successfully! We will get back to you soon.');
      reset();
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: MapPin,
      title: 'Address',
      details: [
        'Kh.No.68/1/2/3/72, Off Koradi Road, Lonara,',
        'Nagpur - 441111',
        'Maharashtra, India'
      ]
    },
    {
      icon: Phone,
      title: 'Phone Numbers',
      details: [
        'Aditi Thakre: 8788876345',
        'Suzain David: 9307177143'
      ]
    },
    {
      icon: Mail,
      title: 'Email Addresses',
      details: [
        'placement@jitnagpur.edu.in',
        'registrar@jitnagpur.edu.in'
      ]
    },
    {
      icon: Clock,
      title: 'Office Hours',
      details: [
        'Monday - Friday: 9:00 AM - 5:00 PM',
        'Saturday: 9:00 AM - 2:00 PM',
        'Sunday: Closed'
      ]
    }
  ];

  const teamMembers = [
    {
      name: 'Dr. R. K. Jain',
      role: 'Training & Placement Officer',
      email: 'tnp@jitnagpur.edu.in',
      phone: '+91-712-2250123',
      image: '/api/placeholder/80/80'
    },
    {
      name: 'Prof. S. K. Singh',
      role: 'Senior Coordinator',
      email: 'sk.singh@jitnagpur.edu.in',
      phone: '+91-712-2250124',
      image: '/api/placeholder/80/80'
    },
    {
      name: 'Ms. P. R. Deshmukh',
      role: 'Placement Coordinator',
      email: 'pr.deshmukh@jitnagpur.edu.in',
      phone: '+91-712-2250125',
      image: '/api/placeholder/80/80'
    }
  ];

  const faqs = [
    {
      question: 'How do I register for campus placements?',
      answer: 'You can register by visiting the Campus Connect portal and filling out the registration form. After approval from the TnP cell, you can apply for placement drives.'
    },
    {
      question: 'What documents are required for placement?',
      answer: 'You need your updated resume, academic transcripts, ID proof, and passport size photographs. Some companies may require additional documents.'
    },
    {
      question: 'How can I prepare for campus interviews?',
      answer: 'Attend training sessions, practice technical skills, work on communication skills, and participate in mock interviews conducted by the TnP cell.'
    },
    {
      question: 'What is the placement process timeline?',
      answer: 'Placement drives typically start from August and continue through December. Pre-placement training begins in the previous semester.'
    }
  ];

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-16">
        <div className="container">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
            <p className="text-xl text-primary-100 max-w-3xl mx-auto">
              Get in touch with the Training and Placement Cell for any queries regarding 
              placements, training, or career guidance.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {contactInfo.map((info, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <info.icon className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{info.title}</h3>
                <div className="space-y-1">
                  {info.details.map((detail, idx) => (
                    <p key={idx} className="text-gray-600 text-sm">{detail}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form and Map */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Send us a Message</h2>
              
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <label className="form-label">
                    <User className="w-4 h-4 inline mr-2" />
                    Your Name *
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    className="form-input"
                    placeholder="Enter your full name"
                  />
                  {errors.name && <p className="form-error">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="form-label">
                    <Mail className="w-4 h-4 inline mr-2" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    className="form-input"
                    placeholder="your.email@example.com"
                  />
                  {errors.email && <p className="form-error">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="form-label">Subject *</label>
                  <input
                    type="text"
                    {...register('subject')}
                    className="form-input"
                    placeholder="What is your message about?"
                  />
                  {errors.subject && <p className="form-error">{errors.subject.message}</p>}
                </div>

                <div>
                  <label className="form-label">
                    <MessageSquare className="w-4 h-4 inline mr-2" />
                    Message *
                  </label>
                  <textarea
                    {...register('message')}
                    className="form-input"
                    rows="5"
                    placeholder="Tell us more about your query..."
                  ></textarea>
                  {errors.message && <p className="form-error">{errors.message.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner w-4 h-4 mr-2"></span>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Map and Location */}
            <div className="space-y-8">
              <div className="bg-white rounded-xl p-8 shadow-lg">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Our Location</h2>
                <div className="aspect-w-16 aspect-h-9 bg-gray-200 rounded-lg mb-4">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14871.437548798883!2d79.050248!3d21.247697!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd4ede6d9555555%3A0x602c02563c3d0c17!2sJhulelal+Institute+of+Technology!5e0!3m2!1sen!2sin!4v1707123456789"
                    className="w-full h-64 rounded-lg border-0"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Jhulelal Institute of Technology Location"
                  ></iframe>
                </div>
                
                {/* Complete Address */}
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Complete Address</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Jhulelal Institute of Technology,<br />
                    KH. NO. 68 & 72, Village Lonara, Off, Koradi Rd,<br />
                    Nagpur, Maharashtra 441111
                  </p>
                </div>
                
                
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
