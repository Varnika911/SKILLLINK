import User from '../models/User.js';
import Worker from '../models/Worker.js';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Dispute from '../models/Dispute.js';
import ServiceCategory from '../models/ServiceCategory.js';
import Quotation from '../models/Quotation.js';
import { createNotification } from '../utils/notificationHelper.js';
import { sendEmail } from '../utils/emailService.js';

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalWorkers,
      verifiedWorkers,
      pendingVerifications,
      totalBookings,
      activeJobs,
      completedJobs,
      completedPayments,
      openDisputes,
      recentBookings,
      recentWorkers,
      bookingStatusAgg,
      categoryBookingAgg
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'worker' }),
      Worker.countDocuments({ isVerified: true }),
      Worker.countDocuments({ verificationStatus: { $in: ['Pending', 'Under Review'] } }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: ['Confirmed', 'In Progress'] } }),
      Booking.countDocuments({ status: 'Completed' }),
      Payment.find({ status: 'Completed' }).select('finalAmount platformFee createdAt'),
      Dispute.countDocuments({ status: { $in: ['Open', 'Under Investigation'] } }),
      Booking.find().populate('customer', 'name').populate('category', 'name').sort({ createdAt: -1 }).limit(5),
      Worker.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Booking.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'servicecategories',
            localField: '_id',
            foreignField: '_id',
            as: 'categoryInfo'
          }
        },
        { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
        { $project: { name: { $ifNull: ['$categoryInfo.name', 'Other'] }, count: 1 } }
      ])
    ]);

    const totalTransactionVolume = completedPayments.reduce((sum, p) => sum + Number(p.finalAmount || 0), 0);
    const totalPlatformRevenue = completedPayments.reduce((sum, p) => sum + Number(p.platformFee || 0), 0);

    const userStats = [
      { name: 'Customers', count: totalCustomers },
      { name: 'Verified Workers', count: verifiedWorkers },
      { name: 'Unverified Workers', count: Math.max(0, totalWorkers - verifiedWorkers) }
    ];

    const bookingStats = bookingStatusAgg.map((b) => ({ name: b._id, count: b.count }));
    const categoryStats = categoryBookingAgg.map((c) => ({ name: c.name, count: c.count }));

    const recentActivities = [
      ...recentBookings.map((b) => ({
        id: b._id,
        type: 'Booking',
        title: `${b.customer?.name || 'Customer'} requested ${b.category?.name || 'Service'}`,
        subtitle: b.title,
        status: b.status,
        time: b.createdAt
      })),
      ...recentWorkers.map((w) => ({
        id: w._id,
        type: 'Worker',
        title: `${w.user?.name || 'Worker'} profile (${w.verificationStatus})`,
        subtitle: w.headline,
        status: w.verificationStatus,
        time: w.createdAt
      }))
    ]
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 8);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalCustomers,
          totalWorkers,
          verifiedWorkers,
          unverifiedWorkers: Math.max(0, totalWorkers - verifiedWorkers),
          pendingVerifications,
          totalBookings,
          activeJobs,
          completedJobs,
          totalTransactions: completedPayments.length,
          totalTransactionVolume,
          totalPlatformRevenue,
          openDisputes
        },
        charts: {
          userStats,
          bookingStats,
          categoryStats
        },
        recentActivities
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const { role, search, status } = req.query;
    const query = {};
    if (role) query.role = role;
    if (status === 'suspended') query.isSuspended = true;
    if (status === 'active') query.isSuspended = false;
    if (search) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const r = { $regex: escaped, $options: 'i' };
      query.$or = [{ name: r }, { email: r }, { phone: r }, { 'location.city': r }];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    // Enrich worker info if role is worker
    const workerIds = users.filter((u) => u.role === 'worker').map((u) => u._id);
    const workerProfiles = await Worker.find({ user: { $in: workerIds } }).populate('categories', 'name');
    const wpMap = Object.fromEntries(workerProfiles.map((w) => [w.user.toString(), w]));

    const enriched = users.map((u) => ({
      ...u.toObject(),
      workerProfile: wpMap[u._id.toString()] || null
    }));

    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const { isSuspended, isActive, suspensionReason } = req.body;
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (user.role === 'admin') {
      res.status(400);
      throw new Error('Admin accounts cannot be suspended here');
    }

    if (isSuspended !== undefined) user.isSuspended = Boolean(isSuspended);
    if (isActive !== undefined) user.isActive = Boolean(isActive);
    if (suspensionReason !== undefined) user.suspensionReason = suspensionReason;

    await user.save();

    res.json({
      success: true,
      message: user.isSuspended ? 'Account suspended' : 'Account activated',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkerVerifications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { verificationStatus: status } : {};
    const workers = await Worker.find(query)
      .populate('user', 'name email phone avatar location isActive isSuspended createdAt')
      .populate('categories', 'name')
      .sort({ updatedAt: -1 });
    res.json({ success: true, data: workers });
  } catch (error) {
    next(error);
  }
};

export const verifyWorker = async (req, res, next) => {
  try {
    const { decision, notes } = req.body;
    const worker = await Worker.findById(req.params.id).populate('user', 'name email');
    if (!worker) {
      res.status(404);
      throw new Error('Worker not found');
    }

    if (decision === 'approve') {
      worker.verificationStatus = 'Approved';
      worker.isVerified = true;
      worker.verifiedAt = new Date();
      worker.verifiedBy = req.user._id;
      worker.verificationNotes = notes || 'Verified by SkillLink Admin';
      worker.documents.forEach((doc) => {
        doc.status = 'Verified';
      });
    } else if (decision === 'reject') {
      worker.verificationStatus = 'Rejected';
      worker.isVerified = false;
      worker.verificationNotes = notes || 'Documents did not meet verification criteria';
      worker.documents.forEach((doc) => {
        if (doc.status === 'Pending') doc.status = 'Rejected';
      });
    } else {
      res.status(400);
      throw new Error('Decision must be approve or reject');
    }

    await worker.save();

    await createNotification({
      recipient: worker.user._id,
      sender: req.user._id,
      type: 'verification',
      title: decision === 'approve' ? 'Profile Verified!' : 'Verification Update',
      message:
        decision === 'approve'
          ? 'Congratulations! Your SkillLink worker profile is now verified and live to customers.'
          : `Your verification request needs attention: ${worker.verificationNotes}`,
      link: '/worker/verification-status',
      relatedId: worker._id
    });

    await sendEmail({
      to: worker.user.email,
      subject: `SkillLink Verification ${decision === 'approve' ? 'Approved' : 'Update'}`,
      text: worker.verificationNotes
    });

    res.json({
      success: true,
      message: `Worker verification ${decision === 'approve' ? 'approved' : 'rejected'}`,
      data: worker
    });
  } catch (error) {
    next(error);
  }
};

export const getReportsAndAnalytics = async (req, res, next) => {
  try {
    const [categoriesCount, totalQuotations, acceptedQuotations, payments, bookings, workers] = await Promise.all([
      ServiceCategory.countDocuments({ isActive: true }),
      Quotation.countDocuments(),
      Quotation.countDocuments({ status: 'Accepted' }),
      Payment.find({ status: 'Completed' }).sort({ createdAt: 1 }),
      Booking.find().populate('category', 'name'),
      Worker.find().populate('user', 'name').sort({ totalEarnings: -1 }).limit(5)
    ]);

    const monthlyRevMap = {};
    payments.forEach((p) => {
      const m = new Date(p.paidAt || p.createdAt).toLocaleString('en-US', { month: 'short', year: '2-digit' });
      if (!monthlyRevMap[m]) monthlyRevMap[m] = { month: m, volume: 0, platformFee: 0 };
      monthlyRevMap[m].volume += Number(p.finalAmount || 0);
      monthlyRevMap[m].platformFee += Number(p.platformFee || 0);
    });

    const categoryDist = {};
    bookings.forEach((b) => {
      const n = b.category?.name || 'Other';
      categoryDist[n] = (categoryDist[n] || 0) + 1;
    });

    res.json({
      success: true,
      data: {
        kpis: {
          categoriesCount,
          totalQuotations,
          quotationConversionRate: totalQuotations > 0 ? Math.round((acceptedQuotations / totalQuotations) * 100) : 0,
          averageBookingValue:
            payments.length > 0
              ? Math.round(payments.reduce((s, p) => s + p.finalAmount, 0) / payments.length)
              : 0
        },
        revenueSeries: Object.values(monthlyRevMap),
        categoryDistribution: Object.entries(categoryDist).map(([name, value]) => ({ name, value })),
        topWorkers: workers
      }
    });
  } catch (error) {
    next(error);
  }
};
