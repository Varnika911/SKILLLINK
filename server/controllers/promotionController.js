import Promotion from '../models/Promotion.js';

export const getPromotions = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const filter = isAdmin ? {} : { isActive: true, validUntil: { $gte: new Date() } };
    const promotions = await Promotion.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: promotions });
  } catch (error) {
    next(error);
  }
};

export const createPromotion = async (req, res, next) => {
  try {
    const { code, title, description, discountType, discountValue, maxDiscount, minOrderAmount, validUntil, usageLimit } = req.body;
    if (!code || !title || !discountValue || !validUntil) {
      res.status(400);
      throw new Error('Code, title, discount value, and validUntil date are required');
    }

    const promo = await Promotion.create({
      code: code.trim().toUpperCase(),
      title: title.trim(),
      description: description || '',
      discountType: discountType || 'percentage',
      discountValue: Number(discountValue),
      maxDiscount: Number(maxDiscount || 500),
      minOrderAmount: Number(minOrderAmount || 0),
      validUntil,
      usageLimit: Number(usageLimit || 100),
      createdBy: req.user._id
    });

    res.status(201).json({ success: true, message: 'Promotion created', data: promo });
  } catch (error) {
    next(error);
  }
};

export const updatePromotion = async (req, res, next) => {
  try {
    const allowedFields = [
      'title',
      'description',
      'discountType',
      'discountValue',
      'maxDiscount',
      'minOrderAmount',
      'validUntil',
      'usageLimit',
      'isActive'
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    const promo = await Promotion.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!promo) {
      res.status(404);
      throw new Error('Promotion not found');
    }
    res.json({ success: true, message: 'Promotion updated', data: promo });
  } catch (error) {
    next(error);
  }
};

export const deletePromotion = async (req, res, next) => {
  try {
    const promo = await Promotion.findByIdAndDelete(req.params.id);
    if (!promo) {
      res.status(404);
      throw new Error('Promotion not found');
    }
    res.json({ success: true, message: 'Promotion deleted' });
  } catch (error) {
    next(error);
  }
};
