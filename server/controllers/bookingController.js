import Booking from '../models/Booking.js';
import Worker from '../models/Worker.js';
import Quotation from '../models/Quotation.js';
import Notification from '../models/Notification.js';
import Review from '../models/Review.js';
import { createNotification } from '../utils/notificationHelper.js';
import { inferCityCoords } from '../utils/geoHelper.js';

const VALID_TRANSITIONS = {
  Pending: ['Quotation Received', 'Cancelled'],
  'Quotation Received': ['Confirmed', 'Cancelled'],
  Confirmed: ['In Progress', 'Cancelled', 'Disputed'],
  'In Progress': ['Completed', 'Disputed', 'Cancelled'],
  Completed: ['Disputed'],
  Cancelled: [],
  Disputed: ['Completed', 'Cancelled']
};

export const createBooking = async (req, res, next) => {
  try {
    const {
      category,
      title,
      description,
      serviceLocation,
      preferredDate,
      preferredTime,
      budget,
      additionalRequirements,
      targetWorker
    } = req.body;

    if (!category || !title || !description || !serviceLocation?.address || !serviceLocation?.city || !preferredDate || !preferredTime || budget === undefined) {
      res.status(400);
      throw new Error('Please provide all required service request fields');
    }

    const normalizedLocation = { ...serviceLocation };
    if (!normalizedLocation.geo || normalizedLocation.geo.lat == null || normalizedLocation.geo.lng == null) {
      const inferred = inferCityCoords(normalizedLocation.city);
      if (inferred) normalizedLocation.geo = inferred;
    }

    const booking = await Booking.create({
      customer: req.user._id,
      category,
      title: title.trim(),
      description: description.trim(),
      serviceLocation: normalizedLocation,
      preferredDate,
      preferredTime,
      budget: Number(budget),
      additionalRequirements: additionalRequirements || '',
      targetWorker: targetWorker || null,
      progressNotes: [
        {
          note: 'Service request submitted by customer',
          status: 'Pending',
          updatedBy: req.user._id
        }
      ]
    });

    // Notify relevant verified workers
    let workersToNotify = [];
    if (targetWorker) {
      const tw = await Worker.findById(targetWorker);
      if (tw) workersToNotify = [tw];
    } else {
      workersToNotify = await Worker.find({
        isVerified: true,
        categories: category,
        availability: { $ne: 'Offline' }
      }).limit(15);
    }

    await Promise.all(
      workersToNotify.map((w) =>
        createNotification({
          recipient: w.user,
          sender: req.user._id,
          type: 'booking',
          title: 'New Job Request Available',
          message: `${req.user.name} posted "${booking.title}" in ${booking.serviceLocation.city} (Budget: ₹${booking.budget}).`,
          link: `/worker/jobs/${booking._id}`,
          relatedId: booking._id
        })
      )
    );

    const populated = await Booking.findById(booking._id)
      .populate('category', 'name slug icon')
      .populate('customer', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Service request created successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerDashboard = async (req, res, next) => {
  try {
    const customerId = req.user._id;
    const [
      totalBookings,
      pendingBookings,
      activeBookings,
      completedBookings,
      recentBookings,
      recommendedWorkers,
      recentNotifications
    ] = await Promise.all([
      Booking.countDocuments({ customer: customerId }),
      Booking.countDocuments({ customer: customerId, status: { $in: ['Pending', 'Quotation Received'] } }),
      Booking.countDocuments({ customer: customerId, status: { $in: ['Confirmed', 'In Progress'] } }),
      Booking.countDocuments({ customer: customerId, status: 'Completed' }),
      Booking.find({ customer: customerId })
        .populate('category', 'name icon')
        .populate({
          path: 'worker',
          populate: { path: 'user', select: 'name avatar' }
        })
        .sort({ createdAt: -1 })
        .limit(5),
      Worker.find({ isVerified: true, availability: 'Available' })
        .populate('user', 'name avatar location')
        .populate('categories', 'name')
        .sort({ averageRating: -1, completedJobsCount: -1 })
        .limit(4),
      Notification.find({ recipient: customerId }).sort({ createdAt: -1 }).limit(5)
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalBookings,
          pendingBookings,
          activeBookings,
          completedBookings
        },
        recentBookings,
        recommendedWorkers,
        recentNotifications
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'worker') {
      const worker = await Worker.findOne({ user: req.user._id });
      if (!worker) {
        return res.json({ success: true, data: [] });
      }
      query.worker = worker._id;
    }

    if (status) {
      if (status.includes(',')) {
        query.status = { $in: status.split(',') };
      } else {
        query.status = status;
      }
    }

    const bookings = await Booking.find(query)
      .populate('category', 'name slug icon')
      .populate('customer', 'name email phone avatar location')
      .populate({
        path: 'worker',
        populate: { path: 'user', select: 'name email phone avatar' }
      })
      .populate('acceptedQuotation')
      .sort({ createdAt: -1 })
      .lean();

    // Attach quotation counts and review flags
    const bookingIds = bookings.map((b) => b._id);
    const [quoteCounts, reviews] = await Promise.all([
      Quotation.aggregate([
        { $match: { booking: { $in: bookingIds } } },
        { $group: { _id: '$booking', count: { $sum: 1 } } }
      ]),
      Review.find({ booking: { $in: bookingIds } }).select('booking').lean()
    ]);

    const countMap = Object.fromEntries(quoteCounts.map((q) => [q._id.toString(), q.count]));
    const reviewedSet = new Set(reviews.map((r) => r.booking.toString()));

    const enriched = bookings.map((b) => ({
      ...b,
      quotationsCount: countMap[b._id.toString()] || 0,
      hasReview: reviewedSet.has(b._id.toString())
    }));

    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('category', 'name slug icon basePrice')
      .populate('customer', 'name email phone avatar location')
      .populate({
        path: 'worker',
        populate: { path: 'user', select: 'name email phone avatar' }
      })
      .populate('acceptedQuotation');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    // Access check
    const isCustomer = booking.customer._id.toString() === req.user._id.toString();
    const isAssignedWorker = booking.workerUser && booking.workerUser.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isWorkerDiscoveringOpenJob =
      req.user.role === 'worker' && ['Pending', 'Quotation Received'].includes(booking.status);

    if (!isCustomer && !isAssignedWorker && !isAdmin && !isWorkerDiscoveringOpenJob) {
      res.status(403);
      throw new Error('Not authorized to view this booking');
    }

    const review = await Review.findOne({ booking: booking._id });

    res.json({
      success: true,
      data: {
        ...booking.toObject(),
        hasReview: Boolean(review),
        review
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { action, status, note, cancellationReason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isCustomer = booking.customer.toString() === req.user._id.toString();
    const isWorker = booking.workerUser && booking.workerUser.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isWorker && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to update this booking');
    }

    // Handle specialized workflow actions
    if (action === 'worker_accept') {
      if (!isWorker) {
        res.status(403);
        throw new Error('Only the assigned worker can accept the booking');
      }
      if (booking.status !== 'Confirmed') {
        res.status(400);
        throw new Error('Booking must be in Confirmed status');
      }
      booking.workerAccepted = true;
      booking.progressNotes.push({
        note: note || 'Worker accepted and confirmed schedule',
        status: 'Confirmed',
        updatedBy: req.user._id
      });
      await createNotification({
        recipient: booking.customer,
        sender: req.user._id,
        type: 'booking',
        title: 'Worker Accepted Booking',
        message: `${req.user.name} confirmed your booking "${booking.title}".`,
        link: `/customer/bookings/${booking._id}`,
        relatedId: booking._id
      });
    } else if (action === 'worker_reject') {
      if (!isWorker || booking.status !== 'Confirmed') {
        res.status(400);
        throw new Error('Cannot reject this booking');
      }
      booking.status = 'Pending';
      booking.worker = null;
      booking.workerUser = null;
      booking.acceptedQuotation = null;
      booking.agreedPrice = 0;
      booking.workerAccepted = false;
      booking.progressNotes.push({
        note: note || 'Assigned worker declined; booking reopened for quotations',
        status: 'Pending',
        updatedBy: req.user._id
      });
      await createNotification({
        recipient: booking.customer,
        sender: req.user._id,
        type: 'booking',
        title: 'Booking Reopened',
        message: `Assigned worker could not take "${booking.title}". Your request is open for new quotations.`,
        link: `/customer/bookings/${booking._id}`,
        relatedId: booking._id
      });
    } else if (action === 'progress_note') {
      if (!isWorker && !isAdmin) {
        res.status(403);
        throw new Error('Only the assigned worker can add progress updates');
      }
      if (!note) {
        res.status(400);
        throw new Error('Progress note is required');
      }
      booking.progressNotes.push({
        note,
        status: booking.status,
        updatedBy: req.user._id
      });
    } else if (action === 'confirm_completion') {
      if (!isCustomer) {
        res.status(403);
        throw new Error('Only the customer can confirm completion');
      }
      if (booking.status !== 'Completed') {
        res.status(400);
        throw new Error('Worker must mark the job as completed first');
      }
      booking.customerConfirmedCompletion = true;
      booking.progressNotes.push({
        note: note || 'Customer confirmed satisfactory completion',
        status: 'Completed',
        updatedBy: req.user._id
      });
    } else if (status) {
      const allowed = VALID_TRANSITIONS[booking.status] || [];
      if (!allowed.includes(status)) {
        res.status(400);
        throw new Error(`Invalid status transition from "${booking.status}" to "${status}"`);
      }

      if (status === 'In Progress') {
        if (!isWorker && !isAdmin) {
          res.status(403);
          throw new Error('Only the assigned worker can start the job');
        }
        booking.startedAt = new Date();
        booking.workerAccepted = true;
        await createNotification({
          recipient: booking.customer,
          sender: req.user._id,
          type: 'booking',
          title: 'Job Started',
          message: `${req.user.name} has started work on "${booking.title}".`,
          link: `/customer/bookings/${booking._id}`,
          relatedId: booking._id
        });
      }

      if (status === 'Completed') {
        if (!isWorker && !isAdmin) {
          res.status(403);
          throw new Error('Only the assigned worker or admin can mark the job completed');
        }
        booking.workerMarkedComplete = true;
        booking.completedAt = new Date();
        if (booking.worker) {
          await Worker.findByIdAndUpdate(booking.worker, { $inc: { completedJobsCount: 1 } });
        }
        await createNotification({
          recipient: booking.customer,
          sender: req.user._id,
          type: 'booking',
          title: 'Job Marked Completed',
          message: `${req.user.name} marked "${booking.title}" as completed. Confirm completion and complete payment.`,
          link: `/customer/bookings/${booking._id}`,
          relatedId: booking._id
        });
      }

      if (status === 'Cancelled') {
        if (!isCustomer && !isAdmin) {
          res.status(403);
          throw new Error('Only the customer or admin can cancel a booking');
        }
        booking.cancelledAt = new Date();
        booking.cancellationReason = cancellationReason || note || 'Cancelled by user';
        if (booking.workerUser) {
          await createNotification({
            recipient: booking.workerUser,
            sender: req.user._id,
            type: 'booking',
            title: 'Booking Cancelled',
            message: `Booking "${booking.title}" was cancelled.`,
            link: '/worker/bookings',
            relatedId: booking._id
          });
        }
      }

      booking.status = status;
      booking.progressNotes.push({
        note: note || `Status updated to ${status}`,
        status,
        updatedBy: req.user._id
      });
    } else {
      res.status(400);
      throw new Error('Please specify an action or valid status');
    }

    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate('category', 'name slug icon')
      .populate('customer', 'name email phone avatar')
      .populate({
        path: 'worker',
        populate: { path: 'user', select: 'name email phone avatar' }
      });

    res.json({
      success: true,
      message: 'Booking updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};
