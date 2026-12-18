import Message from '../models/Message.js';
import Booking from '../models/Booking.js';
import { createNotification } from '../utils/notificationHelper.js';

const verifyBookingParticipant = async (bookingId, userId) => {
  const booking = await Booking.findById(bookingId)
    .populate('customer', 'name avatar role')
    .populate('workerUser', 'name avatar role');

  if (!booking) {
    return { error: 'Booking not found', status: 404 };
  }
  if (!booking.workerUser) {
    return { error: 'Messaging is available once a worker is assigned to this booking', status: 400 };
  }

  const isCustomer = booking.customer._id.toString() === userId.toString();
  const isWorker = booking.workerUser._id.toString() === userId.toString();
  if (!isCustomer && !isWorker) {
    return { error: 'Not authorized to access messages for this booking', status: 403 };
  }

  const otherUser = isCustomer ? booking.workerUser : booking.customer;
  return { booking, otherUser, isCustomer };
};

export const getConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const bookings = await Booking.find({
      workerUser: { $ne: null },
      $or: [{ customer: userId }, { workerUser: userId }]
    })
      .populate('customer', 'name avatar email')
      .populate('workerUser', 'name avatar email')
      .populate('category', 'name')
      .sort({ updatedAt: -1 });

    const conversations = await Promise.all(
      bookings.map(async (b) => {
        const [lastMessage, unreadCount] = await Promise.all([
          Message.findOne({ booking: b._id }).sort({ createdAt: -1 }),
          Message.countDocuments({ booking: b._id, recipient: userId, isRead: false })
        ]);

        const isCustomer = b.customer._id.toString() === userId.toString();
        return {
          bookingId: b._id,
          bookingNumber: b.bookingNumber,
          title: b.title,
          status: b.status,
          category: b.category?.name,
          participant: isCustomer ? b.workerUser : b.customer,
          lastMessage,
          unreadCount
        };
      })
    );

    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
};

export const getBookingMessages = async (req, res, next) => {
  try {
    const check = await verifyBookingParticipant(req.params.bookingId, req.user._id);
    if (check.error) {
      res.status(check.status);
      throw new Error(check.error);
    }

    await Message.updateMany(
      { booking: req.params.bookingId, recipient: req.user._id, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );

    const messages = await Message.find({ booking: req.params.bookingId })
      .populate('sender', 'name avatar role')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      data: {
        booking: {
          _id: check.booking._id,
          bookingNumber: check.booking.bookingNumber,
          title: check.booking.title,
          status: check.booking.status
        },
        participant: check.otherUser,
        messages
      }
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      res.status(400);
      throw new Error('Message content cannot be empty');
    }

    const check = await verifyBookingParticipant(req.params.bookingId, req.user._id);
    if (check.error) {
      res.status(check.status);
      throw new Error(check.error);
    }

    const message = await Message.create({
      booking: check.booking._id,
      sender: req.user._id,
      recipient: check.otherUser._id,
      content: content.trim()
    });

    const populated = await Message.findById(message._id).populate('sender', 'name avatar role');

    const targetLink =
      check.otherUser.role === 'worker'
        ? `/worker/messages?bookingId=${check.booking._id}`
        : `/customer/messages?bookingId=${check.booking._id}`;

    await createNotification({
      recipient: check.otherUser._id,
      sender: req.user._id,
      type: 'message',
      title: `New message from ${req.user.name}`,
      message: content.trim().slice(0, 80),
      link: targetLink,
      relatedId: check.booking._id
    });

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};
