import User from '../models/User.js';
import Worker from '../models/Worker.js';
import generateToken from '../utils/generateToken.js';
import { notifyAdmins } from '../utils/notificationHelper.js';
import { sendEmail } from '../utils/emailService.js';
import { inferCityCoords } from '../utils/geoHelper.js';

const buildAuthPayload = async (user) => {
  let workerProfile = null;
  if (user.role === 'worker') {
    workerProfile = await Worker.findOne({ user: user._id }).populate('categories', 'name slug icon');
  }
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatar: user.avatar,
    location: user.location,
    isActive: user.isActive,
    isSuspended: user.isSuspended,
    workerProfile,
    token: generateToken(user._id, user.role)
  };
};

export const registerCustomer = async (req, res, next) => {
  try {
    const { name, email, password, phone, location } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      res.status(400);
      throw new Error('An account with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'customer',
      phone: phone || '',
      location: location || {}
    });

    await sendEmail({
      to: user.email,
      subject: 'Welcome to SkillLink!',
      text: `Hi ${user.name}, welcome to SkillLink. Start browsing verified skilled professionals today.`
    });

    res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      data: await buildAuthPayload(user)
    });
  } catch (error) {
    next(error);
  }
};

export const registerWorker = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      location,
      headline,
      bio,
      skills,
      categories,
      experienceYears,
      hourlyRate,
      primaryCity,
      serviceLocations,
      serviceRadiusKm
    } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      res.status(400);
      throw new Error('An account with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'worker',
      phone: phone || '',
      location: location || { city: primaryCity || '' }
    });

    const parsedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const parsedLocations = Array.isArray(serviceLocations)
      ? serviceLocations
      : typeof serviceLocations === 'string'
      ? serviceLocations.split(',').map((s) => s.trim()).filter(Boolean)
      : primaryCity
      ? [primaryCity]
      : [];

    await Worker.create({
      user: user._id,
      headline: headline || 'Skilled Service Professional',
      bio: bio || '',
      skills: parsedSkills,
      categories: Array.isArray(categories) ? categories : [],
      experienceYears: Number(experienceYears || 0),
      hourlyRate: Number(hourlyRate || 350),
      primaryCity: primaryCity || location?.city || '',
      geo: req.body.geo?.lat != null ? req.body.geo : inferCityCoords(primaryCity || location?.city),
      serviceLocations: parsedLocations,
      serviceRadiusKm: Number(serviceRadiusKm || 15)
    });

    await notifyAdmins({
      sender: user._id,
      type: 'verification',
      title: 'New Worker Registration',
      message: `${user.name} registered as a skilled worker and awaits verification.`,
      link: '/admin/verification',
      relatedId: user._id
    });

    await sendEmail({
      to: user.email,
      subject: 'Welcome to SkillLink Pro!',
      text: `Hi ${user.name}, your worker account has been created. Upload your verification documents to get verified.`
    });

    res.status(201).json({
      success: true,
      message: 'Worker registered successfully',
      data: await buildAuthPayload(user)
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password, expectedRole } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (expectedRole && user.role !== expectedRole) {
      res.status(403);
      throw new Error(`This portal is for ${expectedRole}s only. Please sign in through the ${user.role} login page.`);
    }

    if (user.isSuspended || !user.isActive) {
      res.status(403);
      throw new Error(
        user.suspensionReason
          ? `Account suspended: ${user.suspensionReason}`
          : 'Your account is suspended. Please contact administrator.'
      );
    }

    user.lastLogin = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Login successful',
      data: await buildAuthPayload(user)
    });
  } catch (error) {
    next(error);
  }
};

export const getUserProfile = async (req, res, next) => {
  try {
    let workerProfile = null;
    if (req.user.role === 'worker') {
      workerProfile = await Worker.findOne({ user: req.user._id }).populate('categories', 'name slug icon');
    }
    res.json({
      success: true,
      data: {
        ...req.user.toObject(),
        workerProfile
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, phone, location, currentPassword, newPassword } = req.body;
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (location) {
      let parsedLoc = location;
      if (typeof location === 'string') {
        try {
          parsedLoc = JSON.parse(location);
        } catch {
          parsedLoc = { address: location };
        }
      }
      user.location = { ...user.location?.toObject?.(), ...parsedLoc };
    }
    if (req.file) {
      user.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    if (newPassword) {
      if (!currentPassword) {
        res.status(400);
        throw new Error('Current password is required to set a new password');
      }
      const match = await user.comparePassword(currentPassword);
      if (!match) {
        res.status(400);
        throw new Error('Current password is incorrect');
      }
      if (newPassword.length < 6) {
        res.status(400);
        throw new Error('New password must be at least 6 characters');
      }
      user.password = newPassword;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: await buildAuthPayload(user)
    });
  } catch (error) {
    next(error);
  }
};
