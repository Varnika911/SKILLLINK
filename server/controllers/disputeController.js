import Dispute from '../models/Dispute.js';
import Booking from '../models/Booking.js';
import { createNotification, notifyAdmins } from '../utils/notificationHelper.js';

export const createDispute = async (req, res, next) => {
  try {
    const { bookingId, category, description } = req.body;
    if (!bookingId || !category || !description) {
      res.status(400);
      throw new Error('Booking, dispute category, and description are required');
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isCustomer = booking.customer.toString() === req.user._id.toString();
    const isWorker = booking.workerUser && booking.workerUser.toString() === req.user._id.toString();
    if (!isCustomer && !isWorker) {
      res.status(403);
      throw new Error('Only booking participants can raise a dispute');
    }

    const evidenceFiles = (req.files || []).map((f) => ({
      fileName: f.originalname,
      fileUrl: `/uploads/disputes/${f.filename}`
    }));

    const againstUser = isCustomer ? booking.workerUser : booking.customer;

    const dispute = await Dispute.create({
      booking: booking._id,
      raisedBy: req.user._id,
      againstUser,
      category,
      description: description.trim(),
      evidenceFiles
    });

    if (booking.status !== 'Disputed') {
      booking.status = 'Disputed';
      booking.progressNotes.push({
        note: `Dispute raised: ${category}`,
        status: 'Disputed',
        updatedBy: req.user._id
      });
      await booking.save();
    }

    await notifyAdmins({
      sender: req.user._id,
      type: 'dispute',
      title: `New Dispute ${dispute.disputeNumber}`,
      message: `${req.user.name} raised a "${category}" dispute on booking ${booking.bookingNumber}.`,
      link: '/admin/disputes',
      relatedId: dispute._id
    });

    if (againstUser) {
      await createNotification({
        recipient: againstUser,
        sender: req.user._id,
        type: 'dispute',
        title: `Dispute Raised (${dispute.disputeNumber})`,
        message: `${req.user.name} raised a "${category}" dispute on booking ${booking.bookingNumber}.`,
        link: isCustomer ? '/worker/disputes' : '/customer/disputes',
        relatedId: dispute._id
      });
    }

    res.status(201).json({
      success: true,
      message: 'Dispute submitted successfully. Our resolution team will investigate.',
      data: dispute
    });
  } catch (error) {
    next(error);
  }
};

export const getDisputes = async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role !== 'admin') {
      query.$or = [{ raisedBy: req.user._id }, { againstUser: req.user._id }];
    }
    if (req.query.status) query.status = req.query.status;

    const disputes = await Dispute.find(query)
      .populate('booking', 'bookingNumber title status agreedPrice')
      .populate('raisedBy', 'name email role')
      .populate('againstUser', 'name email role')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: disputes });
  } catch (error) {
    next(error);
  }
};

export const updateDispute = async (req, res, next) => {
  try {
    const { status, resolutionNotes, restoreBookingStatus } = req.body;
    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) {
      res.status(404);
      throw new Error('Dispute not found');
    }

    if (status) dispute.status = status;
    if (resolutionNotes !== undefined) dispute.resolutionNotes = resolutionNotes;

    if (['Resolved', 'Closed'].includes(status)) {
      dispute.resolvedBy = req.user._id;
      dispute.resolvedAt = new Date();
      if (restoreBookingStatus) {
        await Booking.findByIdAndUpdate(dispute.booking, {
          $set: { status: restoreBookingStatus },
          $push: {
            progressNotes: {
              note: `Dispute ${status.toLowerCase()}: ${resolutionNotes || 'Resolved by admin'}`,
              status: restoreBookingStatus,
              updatedBy: req.user._id
            }
          }
        });
      }
    }

    await dispute.save();

    await createNotification({
      recipient: dispute.raisedBy,
      sender: req.user._id,
      type: 'dispute',
      title: `Dispute ${dispute.disputeNumber} Updated`,
      message: `Status changed to ${dispute.status}. ${resolutionNotes || ''}`,
      link: '/customer/disputes',
      relatedId: dispute._id
    });

    if (dispute.againstUser) {
      await createNotification({
        recipient: dispute.againstUser,
        sender: req.user._id,
        type: 'dispute',
        title: `Dispute ${dispute.disputeNumber} Updated`,
        message: `Status changed to ${dispute.status}. ${resolutionNotes || ''}`,
        link: '/worker/disputes',
        relatedId: dispute._id
      });
    }

    res.json({
      success: true,
      message: 'Dispute updated successfully',
      data: dispute
    });
  } catch (error) {
    next(error);
  }
};
