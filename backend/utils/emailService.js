const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  // Send approval email to student
  async sendStudentApprovalEmail(studentEmail, studentName) {
    const mailOptions = {
      from: `"Training and Placement Cell - JIT" <${process.env.EMAIL_USER}>`,
      to: studentEmail,
      subject: 'Profile Approved - Campus Connect',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">Campus Connect</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Jhulelal Institute of Technology, Nagpur</p>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Profile Approved! 🎉</h2>
            
            <p>Dear <strong>${studentName}</strong>,</p>
            
            <p>We are pleased to inform you that your profile has been approved by the Training and Placement Cell.</p>
            
            <p>You can now:</p>
            <ul style="color: #555; line-height: 1.6;">
              <li>Login to your student dashboard</li>
              <li>View and apply for placement drives</li>
              <li>Build and download your resume</li>
              <li>Track your application status</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/login" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                Login Now
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              If you have any questions, please contact the Training and Placement Cell.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              <strong>Training and Placement Cell</strong><br>
              Jhulelal Institute of Technology, Nagpur<br>
              Email: tnp@jitnagpur.edu.in
            </p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Approval email sent to ${studentEmail}`);
      return true;
    } catch (error) {
      console.error('Error sending approval email:', error);
      return false;
    }
  }

  // Send placement drive notification
  async sendPlacementDriveNotification(studentEmails, driveDetails) {
    const mailOptions = {
      from: `"Training and Placement Cell - JIT" <${process.env.EMAIL_USER}>`,
      to: studentEmails.join(', '),
      subject: `New Placement Drive: ${driveDetails.company.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">Campus Connect</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">New Placement Opportunity</p>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">${driveDetails.company.name} is Hiring!</h2>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p><strong>Position:</strong> ${driveDetails.jobDetails.designation}</p>
              <p><strong>Package:</strong> ₹${driveDetails.compensation.ctc.toLocaleString()} LPA</p>
              <p><strong>Location:</strong> ${driveDetails.jobDetails.workLocation.join(', ')}</p>
              <p><strong>Last Date to Apply:</strong> ${new Date(driveDetails.schedule.registrationDeadline).toLocaleDateString()}</p>
            </div>
            
            <p><strong>Job Description:</strong></p>
            <p style="color: #555; line-height: 1.6;">${driveDetails.jobDetails.jobDescription}</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/student/placement-drives" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                Apply Now
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              Don't miss this opportunity! Apply before the deadline.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              <strong>Training and Placement Cell</strong><br>
              Jhulelal Institute of Technology, Nagpur
            </p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Placement drive notification sent to ${studentEmails.length} students`);
      return true;
    } catch (error) {
      console.error('Error sending placement drive notification:', error);
      return false;
    }
  }

  // Send application status update
  async sendApplicationStatusEmail(studentEmail, studentName, status, companyName) {
    const statusConfig = {
      shortlisted: {
        subject: 'Application Shortlisted - Congratulations!',
        color: '#28a745',
        message: 'Your application has been shortlisted for the next round.'
      },
      rejected: {
        subject: 'Application Update',
        color: '#dc3545',
        message: 'Unfortunately, your application was not selected for this position.'
      },
      placed: {
        subject: 'Congratulations! You Have Been Placed!',
        color: '#28a745',
        message: 'Congratulations! You have been selected for the position.'
      }
    };

    const config = statusConfig[status] || statusConfig.applied;

    const mailOptions = {
      from: `"Training and Placement Cell - JIT" <${process.env.EMAIL_USER}>`,
      to: studentEmail,
      subject: `${config.subject} - ${companyName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">Campus Connect</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Application Status Update</p>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: ${config.color}; margin-top: 0;">${config.subject}</h2>
            
            <p>Dear <strong>${studentName}</strong>,</p>
            
            <p>${config.message}</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${config.color};">
              <p><strong>Company:</strong> ${companyName}</p>
              <p><strong>Status:</strong> <span style="color: ${config.color}; font-weight: bold;">${status.toUpperCase()}</span></p>
              <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/student/dashboard" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                View Dashboard
              </a>
            </div>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              <strong>Training and Placement Cell</strong><br>
              Jhulelal Institute of Technology, Nagpur
            </p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Application status email sent to ${studentEmail}`);
      return true;
    } catch (error) {
      console.error('Error sending application status email:', error);
      return false;
    }
  }

  // Send welcome email for new registration
  async sendWelcomeEmail(studentEmail, studentName) {
    const mailOptions = {
      from: `"Training and Placement Cell - JIT" <${process.env.EMAIL_USER}>`,
      to: studentEmail,
      subject: 'Welcome to Campus Connect - JIT',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">Campus Connect</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Welcome to JIT Training and Placement Portal</p>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Welcome, ${studentName}! 👋</h2>
            
            <p>Thank you for registering on Campus Connect, the official Training and Placement Portal of Jhulelal Institute of Technology, Nagpur.</p>
            
            <p>Your registration is currently under review by the Training and Placement Cell. You will receive an email notification once your profile is approved.</p>
            
            <h3 style="color: #667eea;">What happens next?</h3>
            <ol style="color: #555; line-height: 1.6;">
              <li>Your profile will be reviewed by the TnP Coordinator</li>
              <li>You'll receive an approval email once verified</li>
              <li>You can then login and access all placement opportunities</li>
            </ol>
            
            <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
              <p style="margin: 0; color: #856404;">
                <strong>Note:</strong> This process usually takes 1-2 business days.
              </p>
            </div>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              <strong>Training and Placement Cell</strong><br>
              Jhulelal Institute of Technology, Nagpur<br>
              Email: tnp@jitnagpur.edu.in
            </p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Welcome email sent to ${studentEmail}`);
      return true;
    } catch (error) {
      console.error('Error sending welcome email:', error);
      return false;
    }
  }
}

module.exports = new EmailService();
