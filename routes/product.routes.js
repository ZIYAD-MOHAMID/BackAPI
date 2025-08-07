const express = require('express');
const { protect, optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// Public routes
router.get('/', optionalAuth, (req, res) => {
  res.json({ message: 'Get all products - Coming soon!' });
});

router.get('/:id', optionalAuth, (req, res) => {
  res.json({ message: 'Get single product - Coming soon!' });
});

// Protected routes
router.use(protect);

// TODO: Implement product controller and add routes
// router.post('/', createProduct);
// router.put('/:id', updateProduct);
// router.delete('/:id', deleteProduct);

router.post('/', (req, res) => {
  res.json({ message: 'Create product - Coming soon!' });
});

module.exports = router;
