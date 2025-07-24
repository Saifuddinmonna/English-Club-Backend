import Category from '../models/Category.js';

// Create a new category
export const createCategory = async (req, res) => {
  try {
    const category = new Category(req.body);
    console.log("server createCategory from categoryController ",category);
    await category.save();
    // If parent is set, add this category to parent's children
    if (category.parent) {
      await Category.findByIdAndUpdate(category.parent, { $addToSet: { children: category._id } });
    }
    res.status(201).json({ success: true, data: category });
    console.log("server createCategory after save from categoryController ",res.status(201).json({ success: true, data: category }));
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all categories (optionally filter by type/status)
export const getCategories = async (req, res) => {
  try {
    const filter = {};
    console.log("server getCategories from categoryController ",req.query);
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;
    const categories = await Category.find(filter).sort({ order: 1, name: 1 });
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get a single category by ID (with children populated)
export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).populate('children');
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });
    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update a category
export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });
    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete a category (and remove from parent's children)
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });
    // Remove from parent's children
    if (category.parent) {
      await Category.findByIdAndUpdate(category.parent, { $pull: { children: category._id } });
    }
    // Optionally: delete all children recursively (not implemented here)
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get category tree (nested structure)
export const getCategoryTree = async (req, res) => {
  try {
    const buildTree = (categories, parent = null) => {
      return categories
        .filter(cat => String(cat.parent) === String(parent))
        .map(cat => ({
          ...cat._doc,
          children: buildTree(categories, cat._id)
        }));
    };
    const allCategories = await Category.find().lean();
    const tree = buildTree(allCategories);
    res.json({ success: true, data: tree });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}; 