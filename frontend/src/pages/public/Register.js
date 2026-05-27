import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, GraduationCap, User, Mail, Phone, Calendar, Hash, BookOpen, CheckCircle, AlertCircle, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

// Validation schemas
const btechSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(100, 'Name too long'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm password is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  mobileNumber: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'),
  studentId: z.string().min(1, 'Student ID is required'),
  program: z.literal('btech'),
  branch: z.enum(['CSE', 'AIML', 'ME', 'EE', 'ETC'], {
    required_error: 'Branch is required'
  }),
  tenthPercentage: z.number().min(0).max(100, 'Percentage must be between 0 and 100'),
  twelfthPercentage: z.number().min(0).max(100, 'Percentage must be between 0 and 100').optional(),
  diplomaPercentage: z.number().min(0).max(100, 'Percentage must be between 0 and 100').optional(),
  currentYear: z.number().min(1).max(4, 'Year must be between 1 and 4'),
  currentSemester: z.number().min(1).max(8, 'Semester must be between 1 and 8'),
  internshipDone: z.boolean(),
  internshipOfferLetter: z.string().optional(),
  resume: z.any().optional(),
  // Marksheet uploads
  tenthMarksheet: z.any().refine((file) => file instanceof File, '10th marksheet is required'),
  twelfthMarksheet: z.any().optional(),
  diplomaMarksheet: z.any().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
}).refine((data) => data.twelfthPercentage || data.diplomaPercentage, {
  message: "Either 12th or Diploma percentage is required",
  path: ["twelfthPercentage"],
}).refine((data) => {
  // If 12th percentage is provided, 12th marksheet must be uploaded
  if (data.twelfthPercentage && !data.twelfthMarksheet) {
    return false;
  }
  // If diploma percentage is provided, diploma marksheet must be uploaded
  if (data.diplomaPercentage && !data.diplomaMarksheet) {
    return false;
  }
  return true;
}, {
  message: "Marksheet upload is required when percentage is provided",
  path: ["twelfthMarksheet"],
});

const mbaSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(100, 'Name too long'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm password is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  mobileNumber: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'),
  studentId: z.string().min(1, 'Student ID is required'),
  program: z.literal('mba'),
  mbaYear: z.enum(['1', '2'], { required_error: 'MBA year is required' }),
  tenthPercentage: z.number().min(0).max(100, 'Percentage must be between 0 and 100'),
  twelfthPercentage: z.number().min(0).max(100, 'Percentage must be between 0 and 100'),
  currentYear: z.number().min(1).max(2, 'Year must be between 1 and 2'),
  currentSemester: z.number().min(1).max(4, 'Semester must be between 1 and 4'),
  internshipDone: z.boolean(),
  internshipOfferLetter: z.string().optional(),
  resume: z.any().optional(),
  // Marksheet uploads for MBA
  tenthMarksheet: z.any().refine((file) => file instanceof File, '10th marksheet is required'),
  twelfthMarksheet: z.any().refine((file) => file instanceof File, '12th marksheet is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const branches = [
  { value: 'CSE', label: 'Computer Science & Engineering' },
  { value: 'AIML', label: 'Computer Science (AI & ML)' },
  { value: 'ME', label: 'Mechanical Engineering' },
  { value: 'EE', label: 'Electrical Engineering' },
  { value: 'ETC', label: 'Electronics & Telecommunication' },
];

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [program, setProgram] = useState('btech');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [autoSaveStatus, setAutoSaveStatus] = useState('');
  const [selectedResumeName, setSelectedResumeName] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState({
    tenthMarksheet: null,
    twelfthMarksheet: null,
    diplomaMarksheet: null,
    resume: null,
    internshipOfferLetter: null
  });
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const currentSchema = program === 'btech' ? btechSchema : mbaSchema;
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
    getValues,
  } = useForm({
    resolver: zodResolver(currentSchema),
    defaultValues: {
      program: 'btech',
      internshipDone: false,
    },
  });

  const watchedInternshipDone = watch('internshipDone');
  const watchedValues = watch();
  const watchedTwelfthPercentage = watch('twelfthPercentage');
  const watchedDiplomaPercentage = watch('diplomaPercentage');

  // File handling functions
  const handleFileChange = (fieldName, file) => {
    if (file) {
      setUploadedFiles(prev => ({
        ...prev,
        [fieldName]: file
      }));
      setValue(fieldName, file);
    }
  };

  const removeFile = (fieldName) => {
    setUploadedFiles(prev => ({
      ...prev,
      [fieldName]: null
    }));
    setValue(fieldName, null);
  };

  // Get file info for display
  const getFileInfo = (fieldName) => {
    const file = uploadedFiles[fieldName];
    if (!file) return null;
    
    return {
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      type: file.type
    };
  };

  // Auto-save functionality
  useEffect(() => {
    const timer = setTimeout(() => {
      const formData = getValues();
      if (formData.fullName || formData.email) {
        localStorage.setItem('registrationDraft', JSON.stringify(formData));
        setAutoSaveStatus('Draft saved');
        setTimeout(() => setAutoSaveStatus(''), 2000);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [watchedValues, getValues]);

  // Load draft on mount
  useEffect(() => {
    const draft = localStorage.getItem('registrationDraft');
    if (draft) {
      try {
        const draftData = JSON.parse(draft);
        Object.keys(draftData).forEach(key => {
          if (draftData[key]) {
            setValue(key, draftData[key]);
          }
        });
        if (draftData.program) {
          setProgram(draftData.program);
        }
      } catch (error) {
        console.error('Error loading draft:', error);
      }
    }
  }, [setValue]);

  // Calculate form progress
  const calculateProgress = () => {
    const requiredFields = program === 'btech' 
      ? ['fullName', 'email', 'password', 'confirmPassword', 'dateOfBirth', 'mobileNumber', 'studentId', 'branch', 'tenthPercentage', 'currentYear', 'currentSemester']
      : ['fullName', 'email', 'password', 'confirmPassword', 'dateOfBirth', 'mobileNumber', 'studentId', 'mbaYear', 'tenthPercentage', 'twelfthPercentage', 'currentYear', 'currentSemester'];
    
    const filledFields = requiredFields.filter(field => watchedValues[field]).length;
    return Math.round((filledFields / requiredFields.length) * 100);
  };

  const progress = calculateProgress();

  const onSubmit = async (data) => {
    setIsLoading(true);
    
    try {
      // Clear draft on successful submission
      localStorage.removeItem('registrationDraft');
      
      // Create FormData for file upload
      const formData = new FormData();
      
      formData.append('role', 'student');

      // Add all form fields except confirmPassword and files
      Object.keys(data).forEach(key => {
        if (key !== 'confirmPassword' && 
            key !== 'tenthMarksheet' && 
            key !== 'twelfthMarksheet' && 
            key !== 'diplomaMarksheet' && 
            key !== 'resume' && 
            key !== 'internshipOfferLetter') {
          if (typeof data[key] === 'object' && data[key] !== null) {
            formData.append(key, JSON.stringify(data[key]));
          } else {
            formData.append(key, data[key]);
          }
        }
      });
      
      // Add all file uploads
      if (data.tenthMarksheet && data.tenthMarksheet instanceof File) {
        formData.append('tenthMarksheet', data.tenthMarksheet);
      }
      if (data.twelfthMarksheet && data.twelfthMarksheet instanceof File) {
        formData.append('twelfthMarksheet', data.twelfthMarksheet);
      }
      if (data.diplomaMarksheet && data.diplomaMarksheet instanceof File) {
        formData.append('diplomaMarksheet', data.diplomaMarksheet);
      }
      if (data.resume && data.resume instanceof File) {
        formData.append('resume', data.resume);
      }
      if (data.internshipOfferLetter && data.internshipOfferLetter instanceof File) {
        formData.append('internshipOfferLetter', data.internshipOfferLetter);
      }
      
      const result = await registerUser(formData);
      
      if (result.success) {
        toast.success('Registration successful! Please wait for TNP approval email.');
        navigate('/login');
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container py-12">
        <div className="max-w-4xl mx-auto">
          {/* Enhanced Header with Progress */}
          <div className="text-center mb-10">
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform">
                <GraduationCap className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Student Registration
            </h1>
            <p className="text-xl text-gray-600 mb-4">
              Join Campus Connect and start your journey to a successful career
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Jhulelal Institute of Technology, Nagpur
            </p>
            
            {/* Progress Indicator */}
            <div className="max-w-md mx-auto">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Registration Progress</span>
                <span className="text-sm font-medium text-blue-600">{progress}% Complete</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              {autoSaveStatus && (
                <div className="flex items-center justify-center mt-2 text-green-600 text-sm">
                  <Save className="w-4 h-4 mr-1" />
                  {autoSaveStatus}
                </div>
              )}
            </div>
          </div>

          {/* Registration Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Enhanced Program Selection */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2 text-blue-600" />
                  Select Your Program
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <label className="relative group">
                    <input
                      type="radio"
                      value="btech"
                      checked={program === 'btech'}
                      onChange={(e) => {
                        setProgram(e.target.value);
                        reset();
                      }}
                      className="peer sr-only"
                    />
                    <div className="cursor-pointer rounded-xl border-2 border-gray-200 p-6 text-center transition-all duration-300 peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:shadow-lg group-hover:shadow-md transform hover:-translate-y-1">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-200 transition-colors">
                        <BookOpen className="w-6 h-6 text-blue-600" />
                      </div>
                      <span className="font-bold text-lg text-gray-900">B.Tech</span>
                      <p className="text-sm text-gray-600 mt-1">Engineering Programs</p>
                      {program === 'btech' && (
                        <div className="mt-3 flex items-center justify-center text-green-600">
                          <CheckCircle className="w-5 h-5 mr-1" />
                          Selected
                        </div>
                      )}
                    </div>
                  </label>
                  <label className="relative group">
                    <input
                      type="radio"
                      value="mba"
                      checked={program === 'mba'}
                      onChange={(e) => {
                        setProgram(e.target.value);
                        reset();
                      }}
                      className="peer sr-only"
                    />
                    <div className="cursor-pointer rounded-xl border-2 border-gray-200 p-6 text-center transition-all duration-300 peer-checked:border-purple-600 peer-checked:bg-purple-50 peer-checked:shadow-lg group-hover:shadow-md transform hover:-translate-y-1">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-purple-200 transition-colors">
                        <GraduationCap className="w-6 h-6 text-purple-600" />
                      </div>
                      <span className="font-bold text-lg text-gray-900">MBA</span>
                      <p className="text-sm text-gray-600 mt-1">Management Programs</p>
                      {program === 'mba' && (
                        <div className="mt-3 flex items-center justify-center text-green-600">
                          <CheckCircle className="w-5 h-5 mr-1" />
                          Selected
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              </div>

              {/* Enhanced Personal Information */}
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <User className="w-5 h-5 mr-2 text-blue-600" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label">
                      <User className="w-4 h-4 inline mr-2" />
                      Full Name *
                    </label>
                    <input
                      type="text"
                      {...register('fullName')}
                      className="form-input"
                      placeholder="Enter your full name"
                    />
                    {errors.fullName && <p className="form-error">{errors.fullName.message}</p>}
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
                    <label className="form-label">
                      <Calendar className="w-4 h-4 inline mr-2" />
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      {...register('dateOfBirth')}
                      className="form-input"
                    />
                    {errors.dateOfBirth && <p className="form-error">{errors.dateOfBirth.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">
                      <Phone className="w-4 h-4 inline mr-2" />
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      {...register('mobileNumber')}
                      className="form-input"
                      placeholder="9876543210"
                      maxLength={10}
                    />
                    {errors.mobileNumber && <p className="form-error">{errors.mobileNumber.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">
                      <Hash className="w-4 h-4 inline mr-2" />
                      Student ID *
                    </label>
                    <input
                      type="text"
                      {...register('studentId')}
                      className="form-input"
                      placeholder="JIT2024BT001"
                    />
                    {errors.studentId && <p className="form-error">{errors.studentId.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Password *</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        {...register('password')}
                        className="form-input pr-10"
                        placeholder="Enter password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && <p className="form-error">{errors.password.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Confirm Password *</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        {...register('confirmPassword')}
                        className="form-input pr-10"
                        placeholder="Confirm password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
                  </div>
                </div>
              </div>

              {/* Program-specific fields */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {program === 'btech' && (
                    <div>
                      <label className="form-label">Branch *</label>
                      <select {...register('branch')} className="form-input">
                        <option value="">Select Branch</option>
                        {branches.map((branch) => (
                          <option key={branch.value} value={branch.value}>
                            {branch.label}
                          </option>
                        ))}
                      </select>
                      {errors.branch && <p className="form-error">{errors.branch.message}</p>}
                    </div>
                  )}

                  {program === 'mba' && (
                    <div>
                      <label className="form-label">MBA Year *</label>
                      <select {...register('mbaYear')} className="form-input">
                        <option value="">Select Year</option>
                        <option value="1">1st Year</option>
                        <option value="2">2nd Year</option>
                      </select>
                      {errors.mbaYear && <p className="form-error">{errors.mbaYear.message}</p>}
                    </div>
                  )}

                  <div>
                    <label className="form-label">10th Percentage *</label>
                    <input
                      type="number"
                      step="0.1"
                      {...register('tenthPercentage', { valueAsNumber: true })}
                      className="form-input"
                      placeholder="85.5"
                    />
                    {errors.tenthPercentage && <p className="form-error">{errors.tenthPercentage.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">
                      12th Percentage {program === 'btech' ? '(Required if no Diploma)' : '(Required)'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      {...register('twelfthPercentage', { valueAsNumber: true })}
                      className="form-input"
                      placeholder="78.2"
                    />
                    {errors.twelfthPercentage && <p className="form-error">{errors.twelfthPercentage.message}</p>}
                  </div>

                  {program === 'btech' && (
                    <div>
                      <label className="form-label">Diploma Percentage (Required if no 12th)</label>
                      <input
                        type="number"
                        step="0.1"
                        {...register('diplomaPercentage', { valueAsNumber: true })}
                        className="form-input"
                        placeholder="85.5"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Provide this if you don't have 12th marks
                      </p>
                      {errors.diplomaPercentage && <p className="form-error">{errors.diplomaPercentage.message}</p>}
                    </div>
                  )}

                  <div>
                    <label className="form-label">Current Year *</label>
                    <input
                      type="number"
                      {...register('currentYear', { valueAsNumber: true })}
                      className="form-input"
                      placeholder={program === 'mba' ? '1-2' : '1-4'}
                      min={program === 'mba' ? 1 : 1}
                      max={program === 'mba' ? 2 : 4}
                    />
                    {errors.currentYear && <p className="form-error">{errors.currentYear.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Current Semester *</label>
                    <input
                      type="number"
                      {...register('currentSemester', { valueAsNumber: true })}
                      className="form-input"
                      placeholder={program === 'mba' ? '1-4' : '1-8'}
                      min={1}
                      max={program === 'mba' ? 4 : 8}
                    />
                    {errors.currentSemester && <p className="form-error">{errors.currentSemester.message}</p>}
                  </div>
                </div>
              </div>

              {/* Marksheet Uploads */}
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
                  Academic Documents Upload
                </h3>
                
                <div className="space-y-6">
                  {/* 10th Marksheet - Mandatory for both */}
                  <div>
                    <label className="form-label">
                      <BookOpen className="w-4 h-4 inline mr-2" />
                      10th Marksheet *
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        {...register('tenthMarksheet')}
                        onChange={(e) => handleFileChange('tenthMarksheet', e.target.files[0])}
                        className="hidden"
                        id="tenth-marksheet-upload"
                      />
                      <label 
                        htmlFor="tenth-marksheet-upload" 
                        className="cursor-pointer flex flex-col items-center space-y-2"
                      >
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="text-sm text-gray-600">
                          <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                        </div>
                        <div className="text-xs text-gray-500">
                          PDF, JPG, JPEG, PNG (Max 5MB)
                        </div>
                      </label>
                    </div>
                    {getFileInfo('tenthMarksheet') && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-green-700">
                            <BookOpen className="w-4 h-4 inline mr-2" />
                            <span className="font-medium">{getFileInfo('tenthMarksheet').name}</span>
                            <span className="ml-2 text-gray-500">({getFileInfo('tenthMarksheet').size})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile('tenthMarksheet')}
                            className="text-red-500 hover:text-red-700"
                          >
                            <AlertCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                    {errors.tenthMarksheet && <p className="form-error">{errors.tenthMarksheet.message}</p>}
                  </div>

                  {/* 12th Marksheet - Conditional */}
                  <div>
                    <label className="form-label">
                      <BookOpen className="w-4 h-4 inline mr-2" />
                      12th Marksheet {program === 'btech' ? '(Required if 12th percentage provided)' : '*'}
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        {...register('twelfthMarksheet')}
                        onChange={(e) => handleFileChange('twelfthMarksheet', e.target.files[0])}
                        className="hidden"
                        id="twelfth-marksheet-upload"
                      />
                      <label 
                        htmlFor="twelfth-marksheet-upload" 
                        className="cursor-pointer flex flex-col items-center space-y-2"
                      >
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="text-sm text-gray-600">
                          <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                        </div>
                        <div className="text-xs text-gray-500">
                          PDF, JPG, JPEG, PNG (Max 5MB)
                        </div>
                      </label>
                    </div>
                    {getFileInfo('twelfthMarksheet') && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-green-700">
                            <BookOpen className="w-4 h-4 inline mr-2" />
                            <span className="font-medium">{getFileInfo('twelfthMarksheet').name}</span>
                            <span className="ml-2 text-gray-500">({getFileInfo('twelfthMarksheet').size})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile('twelfthMarksheet')}
                            className="text-red-500 hover:text-red-700"
                          >
                            <AlertCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                    {errors.twelfthMarksheet && <p className="form-error">{errors.twelfthMarksheet.message}</p>}
                    {program === 'btech' && (
                      <p className="text-sm text-gray-500 mt-1">
                        {watchedTwelfthPercentage ? 'Required since 12th percentage is provided' : 'Optional unless 12th percentage is entered'}
                      </p>
                    )}
                  </div>

                  {/* Diploma Marksheet - B.Tech only */}
                  {program === 'btech' && (
                    <div>
                      <label className="form-label">
                        <BookOpen className="w-4 h-4 inline mr-2" />
                        Diploma Marksheet (Required if diploma percentage provided)
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          {...register('diplomaMarksheet')}
                          onChange={(e) => handleFileChange('diplomaMarksheet', e.target.files[0])}
                          className="hidden"
                          id="diploma-marksheet-upload"
                        />
                        <label 
                          htmlFor="diploma-marksheet-upload" 
                          className="cursor-pointer flex flex-col items-center space-y-2"
                        >
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                          </div>
                          <div className="text-sm text-gray-600">
                            <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                          </div>
                          <div className="text-xs text-gray-500">
                            PDF, JPG, JPEG, PNG (Max 5MB)
                          </div>
                        </label>
                      </div>
                      {getFileInfo('diplomaMarksheet') && (
                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-green-700">
                              <BookOpen className="w-4 h-4 inline mr-2" />
                              <span className="font-medium">{getFileInfo('diplomaMarksheet').name}</span>
                              <span className="ml-2 text-gray-500">({getFileInfo('diplomaMarksheet').size})</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFile('diplomaMarksheet')}
                              className="text-red-500 hover:text-red-700"
                            >
                              <AlertCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                      {errors.diplomaMarksheet && <p className="form-error">{errors.diplomaMarksheet.message}</p>}
                      <p className="text-sm text-gray-500 mt-1">
                        {watchedDiplomaPercentage ? 'Required since diploma percentage is provided' : 'Optional unless diploma percentage is entered'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Resume Upload */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Resume Upload</h3>
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
                  <div className="space-y-4">
                    <div>
                      <label className="form-label">
                        <BookOpen className="w-4 h-4 inline mr-2" />
                        Upload Your Resume (Optional)
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          {...register('resume')}
                          onChange={(e) => handleFileChange('resume', e.target.files[0])}
                          className="hidden"
                          id="resume-upload"
                        />
                        <label 
                          htmlFor="resume-upload" 
                          className="cursor-pointer flex flex-col items-center space-y-2"
                        >
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                          </div>
                          <div className="text-sm text-gray-600">
                            <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                          </div>
                          <div className="text-xs text-gray-500">
                            PDF, DOC, DOCX (Max 5MB)
                          </div>
                        </label>
                      </div>
                      {getFileInfo('resume') && (
                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-green-700">
                              <BookOpen className="w-4 h-4 inline mr-2" />
                              <span className="font-medium">{getFileInfo('resume').name}</span>
                              <span className="ml-2 text-gray-500">({getFileInfo('resume').size})</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFile('resume')}
                              className="text-red-500 hover:text-red-700"
                            >
                              <AlertCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                      <p className="text-sm text-gray-600 mt-2">
                        Upload your existing resume if you have one. You can also create a new resume using our Resume Builder after registration.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Internship Details */}
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
                  Internship Details (Optional)
                </h3>
                <div className="space-y-6">
                  <label className="flex items-center space-x-3 cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <input
                      type="checkbox"
                      {...register('internshipDone')}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-gray-700 font-medium">I have completed an internship</span>
                  </label>

                  {watchedInternshipDone && (
                    <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="form-label">Company Name</label>
                          <input
                            type="text"
                            {...register('internshipDetails.company')}
                            className="form-input"
                            placeholder="Company Name"
                          />
                        </div>
                        <div>
                          <label className="form-label">Internship Role</label>
                          <input
                            type="text"
                            {...register('internshipDetails.role')}
                            className="form-input"
                            placeholder="e.g., Software Developer Intern"
                          />
                        </div>
                        <div>
                          <label className="form-label">Duration</label>
                          <input
                            type="text"
                            {...register('internshipDetails.duration')}
                            className="form-input"
                            placeholder="e.g., 3 months, Jan-Mar 2024"
                          />
                        </div>
                        <div>
                          <label className="form-label">Stipend (Optional)</label>
                          <input
                            type="text"
                            {...register('internshipDetails.stipend')}
                            className="form-input"
                            placeholder="e.g., ₹10,000/month"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="form-label">
                          <BookOpen className="w-4 h-4 inline mr-2" />
                          Internship Offer Letter / Certificate
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            {...register('internshipOfferLetter')}
                            onChange={(e) => handleFileChange('internshipOfferLetter', e.target.files[0])}
                            className="hidden"
                            id="internship-offer-upload"
                          />
                          <label 
                            htmlFor="internship-offer-upload" 
                            className="cursor-pointer flex flex-col items-center space-y-2"
                          >
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <BookOpen className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="text-sm text-gray-600">
                              <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                            </div>
                            <div className="text-xs text-gray-500">
                              PDF, JPG, JPEG, PNG (Max 5MB)
                            </div>
                          </label>
                        </div>
                        {getFileInfo('internshipOfferLetter') && (
                          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="text-sm text-green-700">
                                <BookOpen className="w-4 h-4 inline mr-2" />
                                <span className="font-medium">{getFileInfo('internshipOfferLetter').name}</span>
                                <span className="ml-2 text-gray-500">({getFileInfo('internshipOfferLetter').size})</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFile('internshipOfferLetter')}
                                className="text-red-500 hover:text-red-700"
                              >
                                <AlertCircle className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                        <p className="text-sm text-gray-500 mt-1">
                          Upload your internship offer letter or completion certificate
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Enhanced Submit Button */}
              <div className="flex flex-col gap-6 pt-8">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
                  <div className="flex items-center mb-2 text-sm text-blue-700">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Upon registration, you'll receive an approval email from TnP Coordinator
                  </div>
                </div>
                
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <div className="spinner w-5 h-5 mr-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing Registration...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Complete Registration
                    </>
                  )}
                </button>
                
                <div className="text-center">
                  <Link 
                    to="/login" 
                    className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200 inline-flex items-center"
                  >
                    Already have an account? 
                    <span className="ml-1 underline">Sign in here</span>
                  </Link>
                </div>
              </div>
            </form>
          </div>

          {/* Enhanced Important Notes */}
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
            <h4 className="font-bold text-blue-900 mb-4 flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" />
              Important Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 text-blue-800 text-sm">
                <div className="flex items-start">
                  <CheckCircle className="w-4 h-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                  <span>All information must be accurate and verifiable</span>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="w-4 h-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                  <span>Registration requires TnP Coordinator approval</span>
                </div>
              </div>
              <div className="space-y-2 text-blue-800 text-sm">
                <div className="flex items-start">
                  <CheckCircle className="w-4 h-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                  <span>You'll receive approval email within 24-48 hours</span>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="w-4 h-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                  <span>Keep your student ID and documents ready</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
