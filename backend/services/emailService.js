/**
 * emailService.js
 *
 * Single place for all outbound mail. Uses a lazily-created, reusable
 * Nodemailer transporter so process.env is read only after dotenv has loaded.
 *
 * Gmail setup required in .env:
 *   EMAIL_USER=your@gmail.com
 *   EMAIL_PASS=xxxx xxxx xxxx xxxx   ← 16-char Gmail App Password (not account password)
 *
 * To generate an App Password:
 *   Google Account → Security → 2-Step Verification → App Passwords
 *   Choose "Mail" + "Other (Campus Connect)" → copy the 16-char code
 */

const nodemailer = require('nodemailer');

// ─── Lazy transporter ────────────────────────────────────────────────────────

let _transporter = null;
let _transporterReady = false;

// Track if we are using the Ethereal fallback
let _usingEthereal = false;

const createEtherealTransporter = async () => {
  try {
    const testAccount = await nodemailer.createTestAccount();
    const t = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
      tls: { rejectUnauthorized: false }
    });
    _usingEthereal = true;
    console.log('📧 Using Ethereal preview email (Gmail credentials not valid).');
    console.log(`   Ethereal inbox: https://ethereal.email/login`);
    console.log(`   Ethereal user : ${testAccount.user}`);
    console.log(`   Ethereal pass : ${testAccount.pass}`);
    return t;
  } catch (err) {
    console.error('❌ Could not create Ethereal fallback transporter:', err.message);
    return null;
  }
};

const getTransporter = async () => {
  if (_transporter && _transporterReady) return _transporter;

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  // ── Try configured SMTP first ──────────────────────────────────────────────
  if (user && pass) {
    const transport = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587', 10),
      secure: process.env.EMAIL_PORT === '465',
      auth: { user, pass },
      tls: { rejectUnauthorized: false }
    });

    try {
      await transport.verify();
      console.log(`✅ Email service ready → real SMTP (${user})`);
      _usingEthereal = false;
      _transporter = transport;
      _transporterReady = true;
      return _transporter;
    } catch (err) {
      console.warn(`⚠️  SMTP verify failed for ${user}: ${err.message}`);
      console.warn('   → Falling back to Ethereal preview emails.');
      console.warn('   → To send real emails, set a valid Gmail App Password in backend/.env');
    }
  } else {
    console.warn('⚠️  EMAIL_USER or EMAIL_PASS not set – using Ethereal preview.');
  }

  // ── Fallback: Ethereal test account ───────────────────────────────────────
  const ethereal = await createEtherealTransporter();
  if (ethereal) {
    _transporter = ethereal;
    _transporterReady = true;
  }
  return _transporter;
};

// Reset cached transporter (useful if credentials change at runtime)
const resetTransporter = () => {
  _transporter = null;
  _transporterReady = false;
};

// ─── Generic send helper ──────────────────────────────────────────────────────

const sendMail = async (mailOptions) => {
  const transporter = await getTransporter();
  if (!transporter) {
    return { success: false, error: 'Email not configured – check EMAIL_USER and EMAIL_PASS in .env' };
  }

  const fromAddr = _usingEthereal
    ? '"Campus Connect – T&P Cell" <noreply@campusconnect.test>'
    : `"Campus Connect – T&P Cell" <${process.env.EMAIL_USER}>`;

  try {
    const info = await transporter.sendMail({
      from: fromAddr,
      ...mailOptions
    });

    if (_usingEthereal) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log(`📧 PREVIEW EMAIL (Ethereal) → ${mailOptions.to}`);
      console.log(`   Subject  : ${mailOptions.subject}`);
      console.log(`   Preview  : ${previewUrl}`);
      console.log(`   (Open the link above in browser to see the email)`);
      return { success: true, messageId: info.messageId, previewUrl };
    }

    console.log(`✅ Email sent → ${mailOptions.to} | MessageId: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`❌ Email send failed → ${mailOptions.to}:`, err.message);
    // If Ethereal also fails, reset so next call retries
    if (_usingEthereal) {
      _transporter = null;
      _transporterReady = false;
      _usingEthereal = false;
    }
    return { success: false, error: err.message };
  }
};

// ─── Shared HTML helpers ──────────────────────────────────────────────────────

const wrap = (bodyHtml, title = 'Campus Connect') => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:'Segoe UI',Tahoma,Verdana,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;padding:30px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0"
        style="background:#ffffff;border-radius:12px;overflow:hidden;
               box-shadow:0 4px 20px rgba(0,0,0,0.08);max-width:600px;width:100%;">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e3a8a 0%,#3b82f6 100%);
                     padding:32px 40px;text-align:center;">
            <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-0.5px;">
              Campus Connect
            </h1>
            <p style="margin:6px 0 0;color:#bfdbfe;font-size:14px;">
              Training &amp; Placement Cell
            </p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            ${bodyHtml}
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#1e293b;padding:24px 40px;text-align:center;">
            <p style="margin:0;color:#94a3b8;font-size:13px;line-height:1.6;">
              <strong style="color:#e2e8f0;">Campus Connect – Training &amp; Placement Portal</strong><br/>
              JIT College of Engineering, Nagpur<br/>
              ✉ tnp@jitnagpur.edu.in
            </p>
            <p style="margin:12px 0 0;color:#475569;font-size:12px;">
              © ${new Date().getFullYear()} Campus Connect. All rights reserved.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

// ─── Approval Email ───────────────────────────────────────────────────────────

const sendStudentApprovalEmail = async (studentEmail, studentName) => {
  const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login`;
  const name = studentName || 'Student';

  const body = `
    <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:20px 24px;
                border-radius:8px;margin-bottom:28px;">
      <h2 style="margin:0 0 8px;color:#15803d;font-size:22px;">
        ✅ Profile Approved!
      </h2>
      <p style="margin:0;color:#166534;font-size:15px;">
        Your Campus Connect registration has been verified.
      </p>
    </div>

    <p style="color:#374151;font-size:16px;line-height:1.7;margin:0 0 16px;">
      Dear <strong>${name}</strong>,
    </p>

    <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px;">
      Your profile has been <strong>approved successfully</strong> by the TNP Coordinator.
      You can now log in to the Campus Connect portal using your registered email and password.
    </p>

    <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 24px;">
      Once logged in, you can:
    </p>
    <ul style="color:#374151;font-size:15px;line-height:1.9;margin:0 0 28px;padding-left:20px;">
      <li>View and update your academic profile</li>
      <li>Browse active placement drives</li>
      <li>Apply to companies and track application status</li>
      <li>Download important documents and notices</li>
    </ul>

    <div style="text-align:center;margin:32px 0;">
      <a href="${loginUrl}"
        style="display:inline-block;background:linear-gradient(135deg,#1e3a8a,#3b82f6);
               color:#ffffff;text-decoration:none;padding:14px 40px;
               border-radius:50px;font-size:16px;font-weight:600;
               letter-spacing:0.3px;">
        Login to Campus Connect →
      </a>
    </div>

    <p style="color:#6b7280;font-size:14px;line-height:1.6;margin:24px 0 0;
              border-top:1px solid #e5e7eb;padding-top:20px;">
      If you did not register on Campus Connect, please ignore this email or contact
      <a href="mailto:tnp@jitnagpur.edu.in" style="color:#3b82f6;">tnp@jitnagpur.edu.in</a>.
    </p>`;

  return sendMail({
    to: studentEmail,
    subject: 'Profile Approved – Campus Connect',
    html: wrap(body, 'Profile Approved – Campus Connect')
  });
};

// ─── Rejection Email ──────────────────────────────────────────────────────────

const sendStudentRejectionEmail = async (studentEmail, studentName, reason) => {
  const name = studentName || 'Student';
  const reasonText = reason || 'Please contact the TNP Cell for details.';

  const body = `
    <div style="background:#fff7ed;border-left:4px solid #f97316;padding:20px 24px;
                border-radius:8px;margin-bottom:28px;">
      <h2 style="margin:0 0 8px;color:#c2410c;font-size:22px;">
        📋 Profile Update Required
      </h2>
      <p style="margin:0;color:#9a3412;font-size:15px;">
        Your registration could not be approved at this time.
      </p>
    </div>

    <p style="color:#374151;font-size:16px;line-height:1.7;margin:0 0 16px;">
      Dear <strong>${name}</strong>,
    </p>

    <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px;">
      Your profile verification was reviewed by the TNP Coordinator and could not be approved.
    </p>

    <div style="background:#fef3c7;border:1px solid #fcd34d;padding:16px 20px;
                border-radius:8px;margin:20px 0;">
      <p style="margin:0;font-size:15px;color:#92400e;">
        <strong>Reason:</strong> ${reasonText}
      </p>
    </div>

    <p style="color:#374151;font-size:15px;line-height:1.7;margin:16px 0;">
      Please review your submitted details and documents. You may contact the Training &amp;
      Placement Cell for guidance on the next steps.
    </p>

    <p style="color:#6b7280;font-size:14px;line-height:1.6;margin:24px 0 0;
              border-top:1px solid #e5e7eb;padding-top:20px;">
      For assistance, email us at
      <a href="mailto:tnp@jitnagpur.edu.in" style="color:#3b82f6;">tnp@jitnagpur.edu.in</a>.
    </p>`;

  return sendMail({
    to: studentEmail,
    subject: 'Profile Update – Campus Connect',
    html: wrap(body, 'Profile Update – Campus Connect')
  });
};

// ─── Placement Drive Notification ────────────────────────────────────────────

const sendPlacementDriveNotification = async (studentEmails, drive) => {
  if (!studentEmails || studentEmails.length === 0) return { success: true, sent: 0 };

  const company = drive?.company?.name || 'a company';
  const role = drive?.jobDetails?.designation || 'Software Engineer';
  const deadline = drive?.schedule?.registrationDeadline
    ? new Date(drive.schedule.registrationDeadline).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
      })
    : 'Soon';
  const ctc = drive?.compensation?.ctc
    ? `₹${(drive.compensation.ctc / 100000).toFixed(1)} LPA`
    : 'As per industry standards';

  const body = `
    <div style="background:#eff6ff;border-left:4px solid #3b82f6;padding:20px 24px;
                border-radius:8px;margin-bottom:28px;">
      <h2 style="margin:0 0 8px;color:#1d4ed8;font-size:22px;">
        🏢 New Placement Drive
      </h2>
      <p style="margin:0;color:#1e40af;font-size:15px;">
        ${company} is visiting campus – apply before the deadline!
      </p>
    </div>

    <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px;">
      A new placement opportunity has been posted on Campus Connect.
    </p>

    <table style="width:100%;border-collapse:collapse;margin:16px 0 24px;">
      <tr style="background:#f8fafc;">
        <td style="padding:10px 14px;color:#6b7280;font-size:14px;width:40%;border-bottom:1px solid #e2e8f0;">Company</td>
        <td style="padding:10px 14px;color:#111827;font-size:14px;font-weight:600;border-bottom:1px solid #e2e8f0;">${company}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;color:#6b7280;font-size:14px;border-bottom:1px solid #e2e8f0;">Role</td>
        <td style="padding:10px 14px;color:#111827;font-size:14px;font-weight:600;border-bottom:1px solid #e2e8f0;">${role}</td>
      </tr>
      <tr style="background:#f8fafc;">
        <td style="padding:10px 14px;color:#6b7280;font-size:14px;border-bottom:1px solid #e2e8f0;">CTC</td>
        <td style="padding:10px 14px;color:#111827;font-size:14px;font-weight:600;border-bottom:1px solid #e2e8f0;">${ctc}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;color:#6b7280;font-size:14px;">Registration Deadline</td>
        <td style="padding:10px 14px;color:#dc2626;font-size:14px;font-weight:600;">${deadline}</td>
      </tr>
    </table>

    <div style="text-align:center;margin:28px 0;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login"
        style="display:inline-block;background:linear-gradient(135deg,#1e3a8a,#3b82f6);
               color:#ffffff;text-decoration:none;padding:14px 40px;
               border-radius:50px;font-size:16px;font-weight:600;">
        Apply Now →
      </a>
    </div>`;

  let sent = 0;
  for (const email of studentEmails) {
    const result = await sendMail({
      to: email,
      subject: `New Placement Drive – ${company} | Campus Connect`,
      html: wrap(body, `Placement Drive – ${company}`)
    });
    if (result.success) sent++;
  }
  return { success: true, sent };
};

// ─── Application Status Email ─────────────────────────────────────────────────

const sendApplicationStatusEmail = async (studentEmail, studentName, status, companyName) => {
  const name = studentName || 'Student';
  const company = companyName || 'the company';

  const statusMap = {
    shortlisted: { emoji: '⭐', color: '#1d4ed8', bg: '#eff6ff', border: '#3b82f6', label: 'Shortlisted' },
    placed:      { emoji: '🎉', color: '#15803d', bg: '#f0fdf4', border: '#22c55e', label: 'Selected / Placed' },
    rejected:    { emoji: '📋', color: '#c2410c', bg: '#fff7ed', border: '#f97316', label: 'Not Selected' },
    applied:     { emoji: '✅', color: '#374151', bg: '#f9fafb', border: '#9ca3af', label: 'Application Received' }
  };

  const s = statusMap[status] || statusMap.applied;

  const body = `
    <div style="background:${s.bg};border-left:4px solid ${s.border};padding:20px 24px;
                border-radius:8px;margin-bottom:28px;">
      <h2 style="margin:0 0 8px;color:${s.color};font-size:22px;">
        ${s.emoji} Application Status Update
      </h2>
      <p style="margin:0;color:${s.color};font-size:15px;opacity:0.9;">
        Your application at ${company} has been updated.
      </p>
    </div>

    <p style="color:#374151;font-size:16px;line-height:1.7;margin:0 0 16px;">
      Dear <strong>${name}</strong>,
    </p>

    <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px;">
      Your application status for <strong>${company}</strong> has been updated to:
    </p>

    <div style="text-align:center;padding:20px;background:${s.bg};border-radius:8px;margin:20px 0;">
      <span style="font-size:28px;font-weight:700;color:${s.color};">
        ${s.emoji} ${s.label}
      </span>
    </div>

    ${status === 'placed'
      ? `<p style="color:#15803d;font-size:15px;font-weight:600;text-align:center;margin:16px 0;">
           Congratulations! 🎊 The placement cell will contact you with further details.
         </p>`
      : status === 'shortlisted'
      ? `<p style="color:#374151;font-size:15px;margin:16px 0;">
           You have been shortlisted. Watch for further communications about
           interview rounds and dates.
         </p>`
      : ''
    }

    <div style="text-align:center;margin:28px 0;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login"
        style="display:inline-block;background:linear-gradient(135deg,#1e3a8a,#3b82f6);
               color:#ffffff;text-decoration:none;padding:12px 36px;
               border-radius:50px;font-size:15px;font-weight:600;">
        View on Portal →
      </a>
    </div>`;

  return sendMail({
    to: studentEmail,
    subject: `Application Update: ${s.label} at ${company} – Campus Connect`,
    html: wrap(body, 'Application Status – Campus Connect')
  });
};

// ─── Exports ──────────────────────────────────────────────────────────────────

module.exports = {
  getTransporter,
  resetTransporter,
  sendStudentApprovalEmail,
  sendStudentRejectionEmail,
  sendPlacementDriveNotification,
  sendApplicationStatusEmail
};
