import Worker from '../models/Worker.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Quotation from '../models/Quotation.js';
import Payment from '../models/Payment.js';
import Review from '../models/Review.js';
import { notifyAdmins } from '../utils/notificationHelper.js';
import { haversineDistanceKm, inferCityCoords } from '../utils/geoHelper.js';

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const discoverWorkers = async (req, res, next) => {
  try {
    const {
      search,
      skill,
      category,
      location,
      minExperience,
      availability,
      minRating,
      minRate,
      maxRate,
      lat,
      lng,
      maxDistanceKm,
      sort = 'rating',
      page = 1,
      limit = 12
    } = req.query;

    const query = { isVerified: true, verificationStatus: 'Approved' };

    if (category) query.categories = category;
    if (availability) query.availability = availability;
    if (minExperience) query.experienceYears = { $gte: Number(minExperience) };
    if (minRating) query.averageRating = { $gte: Number(minRating) };
    if (minRate || maxRate) {
      query.hourlyRate = {};
      if (minRate) query.hourlyRate.$gte = Number(minRate);
      if (maxRate) query.hourlyRate.$lte = Number(maxRate);
    }
    if (skill) {
      query.skills = { $regex: escapeRegex(skill.trim()), $options: 'i' };
    }
    if (location) {
      const locRegex = { $regex: escapeRegex(location.trim()), $options: 'i' };
      query.$or = [{ primaryCity: locRegex }, { serviceLocations: locRegex }];
    }

    // Fetch active worker users once and reuse for name search filtering
    const activeWorkerUsers = await User.find({ role: 'worker', isActive: true, isSuspended: false })
      .select('_id name')
      .lean();
    const activeIds = activeWorkerUsers.map((u) => u._id);
    query.user = { $in: activeIds };

    if (search) {
      const escaped = escapeRegex(search.trim());
      const sRegex = { $regex: escaped, $options: 'i' };
      const nameRegex = new RegExp(escaped, 'i');
      const matchedUserIds = activeWorkerUsers.filter((u) => nameRegex.test(u.name || '')).map((u) => u._id);
      const searchOr = [
        { headline: sRegex },
        { bio: sRegex },
        { skills: sRegex },
        { primaryCity: sRegex },
        ...(matchedUserIds.length ? [{ user: { $in: matchedUserIds } }] : [])
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchOr }];
        delete query.$or;
      } else {
        query.$or = searchOr;
      }
    }

    const sortMap = {
      rating: { averageRating: -1, completedJobsCount: -1 },
      most_booked: { completedJobsCount: -1, averageRating: -1 },
      newest: { createdAt: -1 },
      experience: { experienceYears: -1, averageRating: -1 },
      price_low: { hourlyRate: 1 },
      price_high: { hourlyRate: -1 }
    };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));

    const hasGeo = lat !== undefined && lng !== undefined && lat !== '' && lng !== '';

    if (hasGeo) {
      const allMatched = await Worker.find(query)
        .populate('user', 'name email phone avatar location')
        .populate('categories', 'name slug icon')
        .sort(sortMap[sort] || sortMap.rating)
        .lean();

      const userLat = Number(lat);
      const userLng = Number(lng);
      const maxKm = maxDistanceKm ? Number(maxDistanceKm) : null;

      let withDistance = allMatched.map((w) => {
        const wCoords = w.geo?.lat != null && w.geo?.lng != null ? w.geo : inferCityCoords(w.primaryCity);
        const distanceKm = wCoords ? haversineDistanceKm(userLat, userLng, wCoords.lat, wCoords.lng) : null;
        return {
          ...w,
          distanceKm
        };
      });

      if (maxKm && !Number.isNaN(maxKm)) {
        withDistance = withDistance.filter((w) => w.distanceKm !== null && w.distanceKm <= maxKm);
      }

      if (sort === 'nearest') {
        withDistance.sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999));
      }

      const total = withDistance.length;
      const paged = withDistance.slice((pageNum - 1) * limitNum, pageNum * limitNum);

      return res.json({
        success: true,
        data: paged,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum)
        }
      });
    }

    const [workers, total] = await Promise.all([
      Worker.find(query)
        .populate('user', 'name email phone avatar location')
        .populate('categories', 'name slug icon')
        .sort(sortMap[sort] || sortMap.rating)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Worker.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: workers,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkerById = async (req, res, next) => {
  try {
    const [worker, reviews] = await Promise.all([
      Worker.findById(req.params.id)
        .populate('user', 'name email phone avatar location isActive isSuspended createdAt')
        .populate('categories', 'name slug icon basePrice')
        .lean(),
      Review.find({ worker: req.params.id })
        .populate('customer', 'name avatar')
        .populate('booking', 'title category')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean()
    ]);

    if (!worker || !worker.user) {
      res.status(404);
      throw new Error('Worker profile not found');
    }

    res.json({
      success: true,
      data: {
        worker,
        reviews
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMyWorkerProfile = async (req, res, next) => {
  try {
    let worker = await Worker.findOne({ user: req.user._id })
      .populate('user', 'name email phone avatar location')
      .populate('categories', 'name slug icon');

    if (!worker) {
      worker = await Worker.create({ user: req.user._id });
      worker = await Worker.findById(worker._id)
        .populate('user', 'name email phone avatar location')
        .populate('categories', 'name slug icon');
    }

    res.json({ success: true, data: worker });
  } catch (error) {
    next(error);
  }
};

export const updateMyWorkerProfile = async (req, res, next) => {
  try {
    const worker = await Worker.findOne({ user: req.user._id });
    if (!worker) {
      res.status(404);
      throw new Error('Worker profile not found');
    }

    const {
      headline,
      bio,
      skills,
      categories,
      experienceYears,
      hourlyRate,
      primaryCity,
      geo,
      serviceLocations,
      serviceRadiusKm,
      availability,
      workingHours
    } = req.body;

    if (headline !== undefined) worker.headline = headline;
    if (bio !== undefined) worker.bio = bio;
    if (skills !== undefined) {
      worker.skills = Array.isArray(skills)
        ? skills
        : String(skills).split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (categories !== undefined) worker.categories = categories;
    if (experienceYears !== undefined) worker.experienceYears = Number(experienceYears);
    if (hourlyRate !== undefined) worker.hourlyRate = Number(hourlyRate);
    if (primaryCity !== undefined) worker.primaryCity = primaryCity.trim();
    if (geo && geo.lat !== undefined && geo.lng !== undefined) {
      worker.geo = {
        lat: geo.lat === null || geo.lat === '' ? null : Number(geo.lat),
        lng: geo.lng === null || geo.lng === '' ? null : Number(geo.lng)
      };
    } else if (primaryCity && (!worker.geo || worker.geo.lat === null)) {
      const inferred = inferCityCoords(primaryCity);
      if (inferred) worker.geo = inferred;
    }
    if (serviceLocations !== undefined) {
      worker.serviceLocations = Array.isArray(serviceLocations)
        ? serviceLocations
        : String(serviceLocations).split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (serviceRadiusKm !== undefined) worker.serviceRadiusKm = Number(serviceRadiusKm);
    if (availability !== undefined) worker.availability = availability;
    if (workingHours !== undefined) worker.workingHours = workingHours;

    await worker.save();
    const updated = await Worker.findById(worker._id)
      .populate('user', 'name email phone avatar location')
      .populate('categories', 'name slug icon');

    res.json({
      success: true,
      message: 'Worker profile updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

export const uploadVerificationDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please upload a verification document file (PNG, JPG, WEBP, or PDF)');
    }

    const worker = await Worker.findOne({ user: req.user._id });
    if (!worker) {
      res.status(404);
      throw new Error('Worker profile not found');
    }

    const { title, docType } = req.body;
    worker.documents.push({
      title: title || req.file.originalname,
      docType: docType || 'Government ID',
      fileUrl: `/uploads/documents/${req.file.filename}`,
      fileName: req.file.originalname,
      status: 'Pending'
    });

    if (worker.verificationStatus === 'Pending' || worker.verificationStatus === 'Rejected') {
      worker.verificationStatus = 'Under Review';
    }

    await worker.save();

    await notifyAdmins({
      sender: req.user._id,
      type: 'verification',
      title: 'Verification Document Submitted',
      message: `${req.user.name} uploaded "${title || req.file.originalname}" for verification.`,
      link: '/admin/verification',
      relatedId: worker._id
    });

    res.status(201).json({
      success: true,
      message: 'Verification document uploaded and submitted for admin review',
      data: worker
    });
  } catch (error) {
    next(error);
  }
};

export const deleteVerificationDocument = async (req, res, next) => {
  try {
    const worker = await Worker.findOne({ user: req.user._id });
    if (!worker) {
      res.status(404);
      throw new Error('Worker profile not found');
    }
    worker.documents = worker.documents.filter((d) => d._id.toString() !== req.params.docId);
    await worker.save();
    res.json({ success: true, message: 'Document removed', data: worker });
  } catch (error) {
    next(error);
  }
};

export const getWorkerDashboard = async (req, res, next) => {
  try {
    const worker = await Worker.findOne({ user: req.user._id }).populate('categories', 'name slug');
    if (!worker) {
      res.status(404);
      throw new Error('Worker profile not found');
    }

    const [
      totalQuotations,
      pendingQuotations,
      acceptedQuotations,
      activeJobs,
      completedJobs,
      recentJobRequests,
      paidPayments
    ] = await Promise.all([
      Quotation.countDocuments({ worker: worker._id }),
      Quotation.countDocuments({ worker: worker._id, status: { $in: ['Pending', 'Revision Requested'] } }),
      Quotation.countDocuments({ worker: worker._id, status: 'Accepted' }),
      Booking.countDocuments({ worker: worker._id, status: { $in: ['Confirmed', 'In Progress'] } }),
      Booking.countDocuments({ worker: worker._id, status: 'Completed' }),
      Booking.find({
        status: { $in: ['Pending', 'Quotation Received'] },
        ...(worker.categories.length ? { category: { $in: worker.categories.map((c) => c._id) } } : {})
      })
        .populate('category', 'name icon')
        .populate('customer', 'name location')
        .sort({ createdAt: -1 })
        .limit(6),
      Payment.find({ worker: worker._id, status: 'Completed' })
    ]);

    const calculatedEarnings = paidPayments.reduce((sum, p) => sum + Number(p.workerPayout || 0), 0);

    res.json({
      success: true,
      data: {
        worker,
        stats: {
          totalQuotations,
          pendingQuotations,
          acceptedQuotations,
          activeJobs,
          completedJobs,
          totalEarnings: Math.max(worker.totalEarnings || 0, calculatedEarnings),
          averageRating: worker.averageRating || 0,
          totalReviews: worker.totalReviews || 0
        },
        recentJobRequests
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAvailableJobs = async (req, res, next) => {
  try {
    const worker = await Worker.findOne({ user: req.user._id });
    if (!worker) {
      res.status(404);
      throw new Error('Worker profile not found');
    }

    const { category, city, search, matchMine, maxDistanceKm } = req.query;
    const query = {
      status: { $in: ['Pending', 'Quotation Received'] }
    };

    if (category) {
      query.category = category;
    } else if (matchMine === 'true' && worker.categories.length > 0) {
      query.category = { $in: worker.categories };
    }

    if (city) {
      query['serviceLocation.city'] = { $regex: escapeRegex(city.trim()), $options: 'i' };
    }

    if (search) {
      const r = { $regex: escapeRegex(search.trim()), $options: 'i' };
      query.$or = [{ title: r }, { description: r }, { 'serviceLocation.city': r }];
    }

    const jobs = await Booking.find(query)
      .populate('category', 'name slug icon')
      .populate('customer', 'name avatar location')
      .sort({ createdAt: -1 })
      .lean();

    // Attach whether this worker already quoted each job + GPS distance
    const myQuotes = await Quotation.find({
      worker: worker._id,
      booking: { $in: jobs.map((j) => j._id) }
    })
      .select('booking status totalAmount')
      .lean();

    const quoteMap = Object.fromEntries(myQuotes.map((q) => [q.booking.toString(), q]));
    const workerCoords =
      worker.geo?.lat != null && worker.geo?.lng != null ? worker.geo : inferCityCoords(worker.primaryCity);

    let enriched = jobs.map((job) => {
      const jobCoords =
        job.serviceLocation?.geo?.lat != null && job.serviceLocation?.geo?.lng != null
          ? job.serviceLocation.geo
          : inferCityCoords(job.serviceLocation?.city);
      const distanceKm =
        workerCoords && jobCoords ? haversineDistanceKm(workerCoords.lat, workerCoords.lng, jobCoords.lat, jobCoords.lng) : null;
      return {
        ...job,
        myQuotation: quoteMap[job._id.toString()] || null,
        distanceKm
      };
    });

    if (maxDistanceKm) {
      const maxKm = Number(maxDistanceKm);
      if (!Number.isNaN(maxKm)) {
        enriched = enriched.filter((j) => j.distanceKm === null || j.distanceKm <= maxKm);
      }
    }

    res.json({
      success: true,
      data: enriched,
      meta: {
        isVerified: worker.isVerified,
        verificationStatus: worker.verificationStatus
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkerEarnings = async (req, res, next) => {
  try {
    const worker = await Worker.findOne({ user: req.user._id });
    if (!worker) {
      res.status(404);
      throw new Error('Worker profile not found');
    }

    const payments = await Payment.find({ worker: worker._id })
      .populate('booking', 'bookingNumber title status')
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    const completed = payments.filter((p) => p.status === 'Completed');
    const totalEarnings = completed.reduce((acc, p) => acc + Number(p.workerPayout || 0), 0);
    const pendingPayouts = payments
      .filter((p) => p.status === 'Pending')
      .reduce((acc, p) => acc + Number(p.workerPayout || 0), 0);

    const monthlyMap = {};
    completed.forEach((p) => {
      const d = new Date(p.paidAt || p.createdAt);
      const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      monthlyMap[label] = (monthlyMap[label] || 0) + Number(p.workerPayout || 0);
    });

    const monthlySeries = Object.entries(monthlyMap).map(([month, earnings]) => ({ month, earnings }));

    res.json({
      success: true,
      data: {
        summary: {
          totalEarnings: Math.max(totalEarnings, worker.totalEarnings || 0),
          pendingPayouts,
          completedPaymentsCount: completed.length,
          completedJobsCount: worker.completedJobsCount || 0
        },
        monthlySeries,
        payments
      }
    });
  } catch (error) {
    next(error);
  }
};