import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import Worker from '../models/Worker.js';
import { createNotification } from '../utils/notificationHelper.js';

export const createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;
    if (!bookingId || !rating || !comment) {
      res.status(400);
      throw new Error('Booking, rating, and review comment are required');
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the booking customer can submit a review');
    }

    if (booking.status !== 'Completed') {
      res.status(400);
      throw new Error('Reviews can only be submitted for completed bookings');
    }

    if (!booking.worker || !booking.workerUser) {
      res.status(400);
      throw new Error('Booking has no assigned worker');
    }

    const existing = await Review.findOne({ booking: booking._id });
    if (existing) {
      res.status(400);
      throw new Error('You have already reviewed this booking');
    }

    const review = await Review.create({
      booking: booking._id,
      customer: req.user._id,
      worker: booking.worker,
      workerUser: booking.workerUser,
      rating: Number(rating),
      comment: comment.trim()
    });

    // Recalculate worker average rating
    const stats = await Review.aggregate([
      { $match: { worker: booking.worker } },
      {
        $group: {
          _id: '$worker',
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    if (stats.length > 0) {
      await Worker.findByIdAndUpdate(booking.worker, {
        averageRating: Number(stats[0].avgRating.toFixed(2)),
        totalReviews: stats[0].totalReviews
      });
    }

    await createNotification({
      recipient: booking.workerUser,
      sender: req.user._id,
      type: 'review',
      title: `New ${rating}★ Review Received`,
      message: `${req.user.name} left a review on "${booking.title}".`,
      link: '/worker/reviews',
      relatedId: review._id
    });

    const populated = await Review.findById(review._id)
      .populate('customer', 'name avatar')
      .populate('booking', 'bookingNumber title');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkerReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ worker: req.params.workerId })
      .populate('customer', 'name avatar')
      .populate('booking', 'title category')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};

export const getMyReviews = async (req, res, next) => {
  try {
    const query = req.user.role === 'worker' ? { workerUser: req.user._id } : { customer: req.user._id };
    const reviews = await Review.find(query)
      .populate('customer', 'name avatar')
      .populate('workerUser', 'name avatar')
      .populate('booking', 'bookingNumber title category')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};

export const replyToReview = async (req, res, next) => {
  try {
    const { workerReply } = req.body;
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }
    if (review.workerUser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to reply to this review');
    }
    review.workerReply = (workerReply || '').trim();
    await review.save();
    res.json({ success: true, message: 'Reply saved', data: review });
  } catch (error) {
    next(error);
  }
};
