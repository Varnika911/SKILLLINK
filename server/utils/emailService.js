import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const mailer = getTransporter();
    if (!mailer) {
      if (process.env.NODE_ENV !== 'test') {
        console.log(`[Email Dev Preview] To: ${to} | Subject: ${subject}`);
      }
      return { delivered: false, mode: 'console-preview' };
    }

    const info = await mailer.sendMail({
      from: process.env.SMTP_FROM || 'SkillLink <noreply@skilllink.local>',
      to,
      subject,
      text: text || subject,
      html: html || `<p>${text || subject}</p>`
    });

    return { delivered: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email delivery error:', err.message);
    return { delivered: false, error: err.message };
  }
};
