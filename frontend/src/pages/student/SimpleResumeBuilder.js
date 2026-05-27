import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Award, 
  Plus,
  Trash2,
  Save,
  Download,
  Eye,
  FileText,
  Linkedin,
  Github,
  Target,
  Code,
  BookOpen,
  Trophy,
  Languages,
  Heart
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const SimpleResumeBuilder = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [resumeData, setResumeData] = useState(null);

  const { control, handleSubmit, reset, watch, setValue } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      address: '',
      careerObjective: '',
      education: [],
      skills: [],
      projects: [],
      experience: [],
      certifications: [],
      achievements: [],
      languages: [],
      hobbies: [],
      linkedin: '',
      github: ''
    }
  });

  useEffect(() => {
    fetchResumeData();
    // Auto-fill from user profile if available
    if (user) {
      setValue('fullName', user.name || '');
      setValue('email', user.email || '');
    }
  }, [user]);

  const fetchResumeData = async () => {
    try {
      const response = await api.get('/resume-builder');
      if (response.data.success && response.data.data.resumeData) {
        setResumeData(response.data.data.resumeData);
        reset(response.data.data.resumeData);
      }
    } catch (error) {
      console.error('Error fetching resume data:', error);
    }
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await api.put('/resume-builder', data);
      setResumeData(response.data.data.resumeData);
      toast.success('Resume saved successfully!');
    } catch (error) {
      console.error('Error saving resume:', error);
      toast.error('Failed to save resume');
    } finally {
      setIsLoading(false);
    }
  };

  const addArrayItem = (fieldName, item) => {
    const currentArray = watch(fieldName) || [];
    setValue(fieldName, [...currentArray, item]);
  };

  const removeArrayItem = (fieldName, index) => {
    const currentArray = watch(fieldName) || [];
    const newArray = currentArray.filter((_, i) => i !== index);
    setValue(fieldName, newArray);
  };

  const generatePDF = async () => {
    try {
      setIsLoading(true);
      
      // Show preview if not visible
      if (!showPreview) {
        setShowPreview(true);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      const { default: html2canvas } = await import('html2canvas');
      const { default: jsPDF } = await import('jspdf');
      
      const element = document.getElementById('resume-preview');
      if (!element) {
        toast.error('Please show preview first');
        return;
      }
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 190;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 10;
      
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft > 0) {
        position = -heightLeft + 10;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      const fileName = `${watch('fullName') || 'resume'}_resume.pdf`;
      pdf.save(fileName);
      toast.success('Resume downloaded successfully!');
      
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('PDF generation failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6 border">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Resume Builder</h1>
            <p className="text-gray-600 mt-1">Create your professional resume in minutes</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center"
            >
              <Eye className="w-4 h-4 mr-2" />
              {showPreview ? 'Edit' : 'Preview'}
            </button>
            <button
              onClick={generatePDF}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              {isLoading ? 'Generating...' : 'Download PDF'}
            </button>
          </div>
        </div>
      </div>

      {!showPreview ? (
        /* Form Section */
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Personal Information */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <Controller
                  name="fullName"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="John Doe"
                      required
                    />
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="email"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="john@example.com"
                      required
                    />
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
                <Controller
                  name="mobile"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="tel"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="9876543210"
                      required
                    />
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <Controller
                  name="address"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="123 Main St, City, State"
                    />
                  )}
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Career Objective</label>
              <Controller
                name="careerObjective"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Brief description of your career goals..."
                  />
                )}
              />
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Social Links (Optional)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
                <Controller
                  name="linkedin"
                  control={control}
                  render={({ field }) => (
                    <div className="relative">
                      <Linkedin className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        {...field}
                        type="url"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="linkedin.com/in/johndoe"
                      />
                    </div>
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">GitHub</label>
                <Controller
                  name="github"
                  control={control}
                  render={({ field }) => (
                    <div className="relative">
                      <Github className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        {...field}
                        type="url"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="github.com/johndoe"
                      />
                    </div>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Education */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <GraduationCap className="w-5 h-5 mr-2" />
                Education
              </h2>
              <button
                type="button"
                onClick={() => addArrayItem('education', {
                  institution: '',
                  degree: '',
                  branch: '',
                  year: '',
                  cgpa: ''
                })}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Education
              </button>
            </div>
            <div className="space-y-3">
              {watch('education')?.map((edu, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      placeholder="Institution"
                      value={edu.institution}
                      onChange={(e) => {
                        const education = watch('education') || [];
                        education[index].institution = e.target.value;
                        setValue('education', education);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      placeholder="Degree"
                      value={edu.degree}
                      onChange={(e) => {
                        const education = watch('education') || [];
                        education[index].degree = e.target.value;
                        setValue('education', education);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      placeholder="Branch/Specialization"
                      value={edu.branch}
                      onChange={(e) => {
                        const education = watch('education') || [];
                        education[index].branch = e.target.value;
                        setValue('education', education);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      placeholder="Year (e.g., 2021-2025)"
                      value={edu.year}
                      onChange={(e) => {
                        const education = watch('education') || [];
                        education[index].year = e.target.value;
                        setValue('education', education);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      placeholder="CGPA/Percentage"
                      value={edu.cgpa}
                      onChange={(e) => {
                        const education = watch('education') || [];
                        education[index].cgpa = e.target.value;
                        setValue('education', education);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeArrayItem('education', index)}
                    className="mt-2 text-red-600 hover:text-red-700 flex items-center text-sm"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Code className="w-5 h-5 mr-2" />
                Skills
              </h2>
              <button
                type="button"
                onClick={() => addArrayItem('skills', '')}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Skill
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {watch('skills')?.map((skill, index) => (
                <div key={index} className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                  <input
                    value={skill}
                    onChange={(e) => {
                      const skills = watch('skills') || [];
                      skills[index] = e.target.value;
                      setValue('skills', skills);
                    }}
                    className="bg-transparent border-none outline-none text-sm w-20"
                    placeholder="Skill"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('skills', index)}
                    className="ml-2 text-blue-600 hover:text-blue-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Projects
              </h2>
              <button
                type="button"
                onClick={() => addArrayItem('projects', {
                  title: '',
                  description: '',
                  technologies: []
                })}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Project
              </button>
            </div>
            <div className="space-y-3">
              {watch('projects')?.map((project, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <input
                    placeholder="Project Title"
                    value={project.title}
                    onChange={(e) => {
                      const projects = watch('projects') || [];
                      projects[index].title = e.target.value;
                      setValue('projects', projects);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-2"
                  />
                  <textarea
                    placeholder="Project Description"
                    value={project.description}
                    onChange={(e) => {
                      const projects = watch('projects') || [];
                      projects[index].description = e.target.value;
                      setValue('projects', projects);
                    }}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-2"
                  />
                  <input
                    placeholder="Technologies (comma-separated)"
                    value={project.technologies?.join(', ')}
                    onChange={(e) => {
                      const projects = watch('projects') || [];
                      projects[index].technologies = e.target.value.split(',').map(t => t.trim());
                      setValue('projects', projects);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('projects', index)}
                    className="mt-2 text-red-600 hover:text-red-700 flex items-center text-sm"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Briefcase className="w-5 h-5 mr-2" />
                Experience / Internship
              </h2>
              <button
                type="button"
                onClick={() => addArrayItem('experience', {
                  company: '',
                  role: '',
                  duration: '',
                  description: ''
                })}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Experience
              </button>
            </div>
            <div className="space-y-3">
              {watch('experience')?.map((exp, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      placeholder="Company"
                      value={exp.company}
                      onChange={(e) => {
                        const experience = watch('experience') || [];
                        experience[index].company = e.target.value;
                        setValue('experience', experience);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      placeholder="Role/Position"
                      value={exp.role}
                      onChange={(e) => {
                        const experience = watch('experience') || [];
                        experience[index].role = e.target.value;
                        setValue('experience', experience);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      placeholder="Duration (e.g., 3 months, Summer 2024)"
                      value={exp.duration}
                      onChange={(e) => {
                        const experience = watch('experience') || [];
                        experience[index].duration = e.target.value;
                        setValue('experience', experience);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <textarea
                    placeholder="Job Description"
                    value={exp.description}
                    onChange={(e) => {
                      const experience = watch('experience') || [];
                      experience[index].description = e.target.value;
                      setValue('experience', experience);
                    }}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mt-2"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('experience', index)}
                    className="mt-2 text-red-600 hover:text-red-700 flex items-center text-sm"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Award className="w-5 h-5 mr-2" />
                Certifications
              </h2>
              <button
                type="button"
                onClick={() => addArrayItem('certifications', '')}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Certification
              </button>
            </div>
            <div className="space-y-3">
              {watch('certifications')?.map((cert, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder="Enter certification name"
                    value={cert}
                    onChange={(e) => {
                      const certifications = watch('certifications') || [];
                      certifications[index] = e.target.value;
                      setValue('certifications', certifications);
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('certifications', index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Trophy className="w-5 h-5 mr-2" />
                Achievements
              </h2>
              <button
                type="button"
                onClick={() => addArrayItem('achievements', '')}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Achievement
              </button>
            </div>
            <div className="space-y-3">
              {watch('achievements')?.map((achievement, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder="Enter achievement"
                    value={achievement}
                    onChange={(e) => {
                      const achievements = watch('achievements') || [];
                      achievements[index] = e.target.value;
                      setValue('achievements', achievements);
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('achievements', index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Languages className="w-5 h-5 mr-2" />
                Languages
              </h2>
              <button
                type="button"
                onClick={() => addArrayItem('languages', '')}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Language
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {watch('languages')?.map((language, index) => (
                <div key={index} className="flex items-center bg-green-100 text-green-800 px-3 py-1 rounded-full">
                  <input
                    type="text"
                    value={language}
                    onChange={(e) => {
                      const languages = watch('languages') || [];
                      languages[index] = e.target.value;
                      setValue('languages', languages);
                    }}
                    className="bg-transparent border-none outline-none text-sm w-20"
                    placeholder="Language"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('languages', index)}
                    className="ml-2 text-green-600 hover:text-green-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Hobbies */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Heart className="w-5 h-5 mr-2" />
                Hobbies
              </h2>
              <button
                type="button"
                onClick={() => addArrayItem('hobbies', '')}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Hobby
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {watch('hobbies')?.map((hobby, index) => (
                <div key={index} className="flex items-center bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
                  <input
                    type="text"
                    value={hobby}
                    onChange={(e) => {
                      const hobbies = watch('hobbies') || [];
                      hobbies[index] = e.target.value;
                      setValue('hobbies', hobbies);
                    }}
                    className="bg-transparent border-none outline-none text-sm w-20"
                    placeholder="Hobby"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('hobbies', index)}
                    className="ml-2 text-purple-600 hover:text-purple-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center text-lg font-medium"
            >
              <Save className="w-5 h-5 mr-2" />
              {isLoading ? 'Saving...' : 'Save Resume'}
            </button>
          </div>
        </form>
      ) : (
        /* Preview Section */
        <div className="bg-white rounded-lg shadow-sm p-6 border">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Resume Preview</h2>
            <div className="text-sm text-gray-500">Professional Resume Format</div>
          </div>
          <div id="resume-preview" className="max-w-4xl mx-auto p-8 bg-white" style={{ fontFamily: 'Arial, sans-serif', lineHeight: '1.6' }}>
            {/* Resume Header */}
            <div className="text-center mb-6 pb-4 border-b-2 border-gray-300">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {watch('fullName') || 'Your Name'}
              </h1>
              <div className="text-gray-600 space-y-1">
                <p>{watch('email')} | {watch('mobile')}</p>
                {watch('address') && <p>{watch('address')}</p>}
                {(watch('linkedin') || watch('github')) && (
                  <p className="text-sm">
                    {watch('linkedin') && <span>LinkedIn: {watch('linkedin')}</span>}
                    {watch('linkedin') && watch('github') && <span> | </span>}
                    {watch('github') && <span>GitHub: {watch('github')}</span>}
                  </p>
                )}
              </div>
            </div>

            {/* Career Objective */}
            {watch('careerObjective') && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Career Objective
                </h2>
                <p className="text-gray-700">{watch('careerObjective')}</p>
              </div>
            )}

            {/* Education */}
            {watch('education') && watch('education').length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Education
                </h2>
                <div className="space-y-3">
                  {watch('education').map((edu, index) => (
                    <div key={index} className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-900">{edu.degree}</h3>
                        <p className="text-gray-700">{edu.institution}</p>
                        {edu.branch && <p className="text-gray-600">{edu.branch}</p>}
                      </div>
                      <div className="text-right text-gray-600">
                        <p>{edu.year}</p>
                        {edu.cgpa && <p className="text-sm">CGPA: {edu.cgpa}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            {watch('skills') && watch('skills').length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {watch('skills').map((skill, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {watch('projects') && watch('projects').length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Projects
                </h2>
                <div className="space-y-4">
                  {watch('projects').map((project, index) => (
                    <div key={index}>
                      <h3 className="font-semibold text-gray-900">{project.title}</h3>
                      <p className="text-gray-700 mt-1">{project.description}</p>
                      {project.technologies && project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {project.technologies.map((tech, techIndex) => (
                            <span key={techIndex} className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Experience */}
            {watch('experience') && watch('experience').length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Experience
                </h2>
                <div className="space-y-4">
                  {watch('experience').map((exp, index) => (
                    <div key={index}>
                      <h3 className="font-semibold text-gray-900">{exp.role} at {exp.company}</h3>
                      <p className="text-gray-600 text-sm">{exp.duration}</p>
                      {exp.description && (
                        <p className="text-gray-700 mt-1">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications */}
            {watch('certifications') && watch('certifications').length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Certifications
                </h2>
                <ul className="list-disc list-inside space-y-1">
                  {watch('certifications').map((cert, index) => (
                    <li key={index} className="text-gray-700">{cert}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Achievements */}
            {watch('achievements') && watch('achievements').length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Achievements
                </h2>
                <ul className="list-disc list-inside space-y-1">
                  {watch('achievements').map((achievement, index) => (
                    <li key={index} className="text-gray-700">{achievement}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Languages */}
            {watch('languages') && watch('languages').length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Languages
                </h2>
                <div className="flex flex-wrap gap-2">
                  {watch('languages').map((language, index) => (
                    <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded text-sm">
                      {language}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Hobbies */}
            {watch('hobbies') && watch('hobbies').length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                  Hobbies
                </h2>
                <div className="flex flex-wrap gap-2">
                  {watch('hobbies').map((hobby, index) => (
                    <span key={index} className="px-3 py-1 bg-purple-100 text-purple-800 rounded text-sm">
                      {hobby}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleResumeBuilder;
