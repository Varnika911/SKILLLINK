import Notification from '../models/Notification.js';
import User from '../models/User.js';

export const createNotification = async ({
  recipient,
  sender = null,
  type = 'system',
  title,
  message,
  link = '',
  relatedId = null
}) => {
  try {
    if (!recipient) return null;
    return await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      link,
      relatedId
    });
  } catch (err) {
    console.error('Notification creation error:', err.message);
    return null;
  }
};

export const notifyAdmins = async ({ sender = null, type = 'system', title, message, link = '', relatedId = null }) => {
  try {
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    if (!admins.length) return [];
    const docs = admins.map((admin) => ({
      recipient: admin._id,
      sender,
      type,
      title,
      message,
      link,
      relatedId
    }));
    return await Notification.insertMany(docs);
  } catch (err) {
    console.error('Admin notification error:', err.message);
    return [];
  }
};
