const express = require('express');
const {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleLike,
  getFeaturedBlogs,
  getPopularBlogs,
  getUserBlogs,
} = require('../controllers/blog.controller');
const { protect, optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// Public routes with optional auth
router.get('/featured', getFeaturedBlogs);
router.get('/popular', getPopularBlogs);
router.get('/', optionalAuth, getBlogs);
router.get('/:id', optionalAuth, getBlog);

// Protected routes
router.use(protect); // All routes after this middleware are protected

router.post('/', createBlog);
router.get('/user/my-blogs', getUserBlogs);
router.put('/:id', updateBlog);
router.delete('/:id', deleteBlog);
router.post('/:id/like', toggleLike);

module.exports = router;
