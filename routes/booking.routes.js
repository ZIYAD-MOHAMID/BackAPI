const express = require('express');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// Protected routes
router.use(protect);

// TODO: Implement booking controller and add routes
// router.get('/', getBookings);
// router.post('/', createBooking);
// router.get('/:id', getBooking);
// router.put('/:id', updateBooking);
// router.delete('/:id', deleteBooking);

// Placeholder route
router.get('/', (req, res) => {
  res.json({ message: 'Booking routes - Coming soon!' });
});

module.exports = router;
