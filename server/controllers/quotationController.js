import Quotation from '../models/Quotation.js';
import Booking from '../models/Booking.js';
import Worker from '../models/Worker.js';
import { createNotification } from '../utils/notificationHelper.js';

export const submitQuotation = async (req, res, next) => {
  try {
    const { bookingId, proposedPrice, additionalCharges, estimatedCompletionTime, workDescription, validUntil } = req.body;

    const worker = await Worker.findOne({ user: req.user._id });
    if (!worker) {
      res.status(404);
      throw new Error('Worker profile not found');
    }

    if (!worker.isVerified || worker.verificationStatus !== 'Approved') {
      res.status(403);
      throw new Error('Your profile must be approved by an administrator before submitting quotations. Please upload your verification documents.');
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Service request not found');
    }

    if (!['Pending', 'Quotation Received'].includes(booking.status)) {
      res.status(400);
      throw new Error('This booking is no longer accepting quotations');
    }

    if (!proposedPrice || !estimatedCompletionTime || !workDescription || !validUntil) {
      res.status(400);
      throw new Error('Proposed price, completion time, description, and validity date are required');
    }

    const existing = await Quotation.findOne({ booking: booking._id, worker: worker._id });
    if (existing) {
      res.status(400);
      throw new Error('You have already submitted a quotation for this job. You can update it from Manage Quotations.');
    }

    const quotation = await Quotation.create({
      booking: booking._id,
      worker: worker._id,
      workerUser: req.user._id,
      customer: booking.customer,
      proposedPrice: Number(proposedPrice),
      additionalCharges: Number(additionalCharges || 0),
      estimatedCompletionTime: estimatedCompletionTime.trim(),
      workDescription: workDescription.trim(),
      validUntil
    });

    if (booking.status === 'Pending') {
      booking.status = 'Quotation Received';
      booking.progressNotes.push({
        note: 'First quotation received from worker',
        status: 'Quotation Received',
        updatedBy: req.user._id
      });
      await booking.save();
    }

    await createNotification({
      recipient: booking.customer,
      sender: req.user._id,
      type: 'quotation',
      title: 'New Quotation Received',
      message: `${req.user.name} submitted a quotation of ₹${quotation.totalAmount} for "${booking.title}".`,
      link: `/customer/bookings/${booking._id}/quotations`,
      relatedId: quotation._id
    });

    res.status(201).json({
      success: true,
      message: 'Quotation submitted successfully',
      data: quotation
    });
  } catch (error) {
    next(error);
  }
};

export const updateQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) {
      res.status(404);
      throw new Error('Quotation not found');
    }

    if (quotation.workerUser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to edit this quotation');
    }

    if (!['Pending', 'Revision Requested'].includes(quotation.status)) {
      res.status(400);
      throw new Error('Only pending or revision-requested quotations can be updated');
    }

    const { proposedPrice, additionalCharges, estimatedCompletionTime, workDescription, validUntil } = req.body;
    if (proposedPrice !== undefined) quotation.proposedPrice = Number(proposedPrice);
    if (additionalCharges !== undefined) quotation.additionalCharges = Number(additionalCharges);
    if (estimatedCompletionTime) quotation.estimatedCompletionTime = estimatedCompletionTime.trim();
    if (workDescription) quotation.workDescription = workDescription.trim();
    if (validUntil) quotation.validUntil = validUntil;

    if (quotation.status === 'Revision Requested') {
      quotation.status = 'Pending';
      quotation.revisionCount += 1;
    }

    await quotation.save();

    await createNotification({
      recipient: quotation.customer,
      sender: req.user._id,
      type: 'quotation',
      title: 'Quotation Updated',
      message: `${req.user.name} updated their quotation to ₹${quotation.totalAmount}.`,
      link: `/customer/bookings/${quotation.booking}/quotations`,
      relatedId: quotation._id
    });

    res.json({
      success: true,
      message: 'Quotation updated successfully',
      data: quotation
    });
  } catch (error) {
    next(error);
  }
};

export const getMyQuotations = async (req, res, next) => {
  try {
    const quotations = await Quotation.find({ workerUser: req.user._id })
      .populate({
        path: 'booking',
        populate: [
          { path: 'category', select: 'name icon' },
          { path: 'customer', select: 'name location' }
        ]
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, data: quotations });
  } catch (error) {
    next(error);
  }
};

export const getBookingQuotations = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isCustomer = booking.customer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isCustomer && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view quotations for this booking');
    }

    const quotations = await Quotation.find({ booking: booking._id })
      .populate({
        path: 'worker',
        populate: { path: 'user', select: 'name avatar phone location' }
      })
      .sort({ totalAmount: 1, createdAt: -1 });

    res.json({ success: true, data: quotations });
  } catch (error) {
    next(error);
  }
};

export const respondToQuotation = async (req, res, next) => {
  try {
    const { decision, customerNote } = req.body;
    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      res.status(404);
      throw new Error('Quotation not found');
    }

    if (quotation.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to respond to this quotation');
    }

    const booking = await Booking.findById(quotation.booking);
    if (!booking) {
      res.status(404);
      throw new Error('Associated booking not found');
    }

    if (decision === 'accept') {
      // Prevent multiple conflicting accepted quotations for the same service request
      if (booking.acceptedQuotation || !['Pending', 'Quotation Received'].includes(booking.status)) {
        res.status(400);
        throw new Error('A quotation has already been accepted or the booking is already confirmed');
      }

      quotation.status = 'Accepted';
      await quotation.save();

      // Reject all other quotations on this booking
      const otherQuotes = await Quotation.find({
        booking: booking._id,
        _id: { $ne: quotation._id },
        status: { $in: ['Pending', 'Revision Requested'] }
      });

      await Quotation.updateMany(
        { booking: booking._id, _id: { $ne: quotation._id }, status: { $in: ['Pending', 'Revision Requested'] } },
        { $set: { status: 'Rejected' } }
      );

      booking.status = 'Confirmed';
      booking.worker = quotation.worker;
      booking.workerUser = quotation.workerUser;
      booking.acceptedQuotation = quotation._id;
      booking.agreedPrice = quotation.totalAmount;
      booking.progressNotes.push({
        note: `Quotation of ₹${quotation.totalAmount} accepted; booking confirmed`,
        status: 'Confirmed',
        updatedBy: req.user._id
      });
      await booking.save();

      await createNotification({
        recipient: quotation.workerUser,
        sender: req.user._id,
        type: 'quotation',
        title: 'Quotation Accepted!',
        message: `${req.user.name} accepted your ₹${quotation.totalAmount} quotation for "${booking.title}".`,
        link: '/worker/bookings',
        relatedId: booking._id
      });

      await Promise.all(
        otherQuotes.map((oq) =>
          createNotification({
            recipient: oq.workerUser,
            sender: req.user._id,
            type: 'quotation',
            title: 'Quotation Not Selected',
            message: `Another quotation was selected for "${booking.title}".`,
            link: '/worker/quotations',
            relatedId: oq._id
          })
        )
      );
    } else if (decision === 'reject') {
      quotation.status = 'Rejected';
      if (customerNote) quotation.customerNote = customerNote;
      await quotation.save();

      await createNotification({
        recipient: quotation.workerUser,
        sender: req.user._id,
        type: 'quotation',
        title: 'Quotation Rejected',
        message: `Your quotation for "${booking.title}" was declined.`,
        link: '/worker/quotations',
        relatedId: quotation._id
      });
    } else if (decision === 'request_revision') {
      quotation.status = 'Revision Requested';
      quotation.customerNote = customerNote || 'Customer requested a revised quotation';
      await quotation.save();

      await createNotification({
        recipient: quotation.workerUser,
        sender: req.user._id,
        type: 'quotation',
        title: 'Revision Requested',
        message: `${req.user.name} requested a revision on your quotation for "${booking.title}": "${quotation.customerNote}".`,
        link: '/worker/quotations',
        relatedId: quotation._id
      });
    } else {
      res.status(400);
      throw new Error('Decision must be accept, reject, or request_revision');
    }

    res.json({
      success: true,
      message: `Quotation ${decision === 'accept' ? 'accepted' : decision === 'reject' ? 'rejected' : 'revision requested'} successfully`,
      data: quotation
    });
  } catch (error) {
    next(error);
  }
};
