/**
 * config/email.js
 *
 * Thin wrapper kept for backward-compatibility.
 * All real logic lives in services/emailService.js.
 */

const emailService = require('../services/emailService');

const createTransporter = emailService.getTransporter;

const sendApprovalEmail = (studentEmail, studentName) =>
  emailService.sendStudentApprovalEmail(studentEmail, studentName);

const sendRejectionEmail = (studentEmail, studentName, reason) =>
  emailService.sendStudentRejectionEmail(studentEmail, studentName, reason);

const sendResetPasswordEmail = async (studentEmail, studentName, resetUrl) => {
  const { sendMail } = require('../services/emailService');
  const name = studentName || 'Student';
  const html = `
  <!DOCTYPE html>
  <html><body style="font-family:sans-serif;background:#f0f4f8;padding:30px;">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;
              box-shadow:0 4px 20px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e3a8a,#3b82f6);padding:32px;text-align:center;">
      <h1 style="margin:0;color:#fff;font-size:24px;">Campus Connect</h1>
      <p style="margin:6px 0 0;color:#bfdbfe;font-size:14px;">Password Reset Request</p>
    </div>
    <div style="padding:36px 40px;">
      <p style="color:#374151;font-size:16px;">Dear <strong>${name}</strong>,</p>
      <p style="color:#374151;font-size:15px;line-height:1.7;">
        We received a request to reset your Campus Connect password.<br/>
        This link expires in <strong>10 minutes</strong>.
      </p>
      <div style="text-align:center;margin:28px 0;">
        <a href="${resetUrl}"
          style="display:inline-block;background:linear-gradient(135deg,#dc2626,#ef4444);
                 color:#fff;text-decoration:none;padding:14px 40px;border-radius:50px;
                 font-size:16px;font-weight:600;">
          Reset My Password
        </a>
      </div>
      <p style="color:#9ca3af;font-size:13px;">
        If you didn't request this, you can safely ignore this email.
      </p>
    </div>
    <div style="background:#1e293b;padding:20px;text-align:center;">
      <p style="margin:0;color:#94a3b8;font-size:13px;">
        Campus Connect – Training &amp; Placement Cell<br/>
        JIT College of Engineering, Nagpur
      </p>
    </div>
  </div>
  </body></html>`;

  // Use the internal sendMail from emailService
  const { getTransporter } = require('../services/emailService');
  const transporter = await getTransporter();
  if (!transporter) return { success: false, error: 'Email not configured' };
  try {
    const info = await transporter.sendMail({
      from: `"Campus Connect – T&P Cell" <${process.env.EMAIL_USER}>`,
      to: studentEmail,
      subject: 'Reset Your Campus Connect Password',
      html
    });
    console.log(`✅ Password reset email sent to ${studentEmail} | ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`❌ Password reset email failed for ${studentEmail}:`, err.message);
    return { success: false, error: err.message };
  }
};

const testEmailConfig = async () => {
  const t = await emailService.getTransporter();
  if (!t) return false;
  try {
    await t.verify();
    console.log('✅ Email server is ready');
    return true;
  } catch (err) {
    console.error('❌ Email config error:', err.message);
    return false;
  }
};

module.exports = {
  createTransporter,
  sendApprovalEmail,
  sendRejectionEmail,
  sendResetPasswordEmail,
  testEmailConfig
};
