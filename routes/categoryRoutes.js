import express from 'express';
import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryTree
} from '../controllers/categoryController.js';
import { verifyFirebaseToken } from '../middlewares/firebaseAuth.js';
import { requireAdmin } from '../middlewares/roleAuth.js';

const router = express.Router();

// Public endpoints
router.get('/', getCategories);
router.get('/tree', getCategoryTree);
router.get('/:id', getCategoryById);

// Admin-protected endpoints
router.post('/', verifyFirebaseToken, requireAdmin, createCategory);
router.put('/:id', verifyFirebaseToken, requireAdmin, updateCategory);
router.delete('/:id', verifyFirebaseToken, requireAdmin, deleteCategory);

export default router; 