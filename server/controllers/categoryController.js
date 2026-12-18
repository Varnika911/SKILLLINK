import ServiceCategory from '../models/ServiceCategory.js';

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const CATEGORY_CACHE_TTL_MS = 60_000;
let activeCache = { data: null, expiresAt: 0 };

const invalidateCategoryCache = () => {
  activeCache = { data: null, expiresAt: 0 };
};

export const getCategories = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    if (!includeInactive && activeCache.data && Date.now() < activeCache.expiresAt) {
      return res.json({ success: true, data: activeCache.data });
    }

    const filter = includeInactive ? {} : { isActive: true };
    const categories = await ServiceCategory.find(filter).sort({ name: 1 }).lean();

    if (!includeInactive) {
      activeCache = { data: categories, expiresAt: Date.now() + CATEGORY_CACHE_TTL_MS };
    }

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, basePrice, isActive } = req.body;
    if (!name || !name.trim()) {
      res.status(400);
      throw new Error('Category name is required');
    }
    const slug = toSlug(name);
    const exists = await ServiceCategory.findOne({ $or: [{ slug }, { name: name.trim() }] });
    if (exists) {
      res.status(400);
      throw new Error('A service category with this name already exists');
    }

    const category = await ServiceCategory.create({
      name: name.trim(),
      slug,
      description: description || '',
      icon: icon || 'Wrench',
      basePrice: Number(basePrice || 299),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      createdBy: req.user._id
    });

    invalidateCategoryCache();
    res.status(201).json({
      success: true,
      message: 'Service category created successfully',
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await ServiceCategory.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Service category not found');
    }

    const { name, description, icon, basePrice, isActive } = req.body;
    if (name && name.trim() !== category.name) {
      category.name = name.trim();
      category.slug = toSlug(name);
    }
    if (description !== undefined) category.description = description;
    if (icon) category.icon = icon;
    if (basePrice !== undefined) category.basePrice = Number(basePrice);
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();
    invalidateCategoryCache();
    res.json({
      success: true,
      message: 'Service category updated successfully',
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await ServiceCategory.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Service category not found');
    }
    await category.deleteOne();
    invalidateCategoryCache();
    res.json({
      success: true,
      message: 'Service category deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
