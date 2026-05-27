const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { normalizeStoredPath } = require('../utils/filePaths');

// Create uploads directory if it doesn't exist
const createUploadDir = (dir) => {
  const fullPath = path.join(__dirname, '..', 'uploads', dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
  return fullPath;
};

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/';
    
    // Determine upload path based on file type or field name
    if (file.fieldname === 'resume') {
      uploadPath += 'resumes/';
    } else if (file.fieldname === 'profileImage') {
      uploadPath += 'profiles/';
    } else if (file.fieldname === 'internshipOfferLetter' || file.fieldname === 'offerLetter') {
      uploadPath += 'offer-letters/';
    } else if (file.fieldname === 'tenthMarksheet' || file.fieldname === 'twelfthMarksheet' || file.fieldname === 'diplomaMarksheet') {
      uploadPath += 'marksheets/';
    } else if (file.fieldname === 'attachment' || file.fieldname === 'attachments') {
      uploadPath += 'attachments/';
    } else {
      uploadPath += 'documents/';
    }
    
    const fullPath = createUploadDir(uploadPath.replace('uploads/', ''));
    cb(null, fullPath);
  },
  filename: (req, file, cb) => {
    // Create unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = {
    'application/pdf': true,
    'application/msword': true,
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': true,
    'image/jpeg': true,
    'image/png': true,
    'image/jpg': true
  };

  // Check file type
  if (!allowedTypes[file.mimetype]) {
    return cb(new Error('Invalid file type. Only PDF, DOC, DOCX, JPEG, PNG files are allowed.'), false);
  }

  // Check file extension matches MIME type
  const allowedExtensions = {
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png']
  };

  const fileExtension = path.extname(file.originalname).toLowerCase();
  const allowedExtsForMime = allowedExtensions[file.mimetype] || [];

  if (!allowedExtsForMime.includes(fileExtension)) {
    return cb(new Error('File extension does not match file type.'), false);
  }

  // Check filename for suspicious characters
  const suspiciousChars = /[<>:"|?*\\]/;
  if (suspiciousChars.test(file.originalname)) {
    return cb(new Error('Filename contains invalid characters.'), false);
  }

  cb(null, true);
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
    files: 5 // Maximum 5 files at once
  }
});

// Single file upload middleware
const uploadSingle = (fieldName) => {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File size too large. Maximum size is 5MB.'
          });
        }
        return res.status(400).json({
          success: false,
          message: `Upload error: ${err.message}`
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      next();
    });
  };
};

// Multiple files upload middleware
const uploadMultiple = (fieldName, maxCount = 5) => {
  return (req, res, next) => {
    upload.array(fieldName, maxCount)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File size too large. Maximum size is 5MB.'
          });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            success: false,
            message: `Too many files. Maximum ${maxCount} files allowed.`
          });
        }
        return res.status(400).json({
          success: false,
          message: `Upload error: ${err.message}`
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      next();
    });
  };
};

// Helper function to delete uploaded file
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

// Multiple fields upload middleware for registration
const uploadRegistrationFields = (req, res, next) => {
  const fields = [
    { name: 'tenthMarksheet', maxCount: 1 },
    { name: 'twelfthMarksheet', maxCount: 1 },
    { name: 'diplomaMarksheet', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
    { name: 'internshipOfferLetter', maxCount: 1 }
  ];

  upload.fields(fields)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size too large. Maximum size is 5MB.'
        });
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({
          success: false,
          message: 'Unexpected file field.'
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    next();
  });
};

// Helper function to get file info
const getFileInfo = (file) => {
  if (!file) return null;
  
  return {
    filename: file.filename,
    originalName: file.originalname,
    path: file.path,
    size: file.size,
    mimeType: file.mimetype,
    url: `/${normalizeStoredPath(file.path)}`
  };
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  uploadRegistrationFields,
  deleteFile,
  getFileInfo
};
