const express = require('express');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// Protected routes
router.use(protect);

// TODO: Implement payment controller and add routes
// router.post('/create-intent', createPaymentIntent);
// router.post('/confirm', confirmPayment);
// router.get('/', getPayments);
// router.get('/:id', getPayment);
// router.post('/:id/refund', refundPayment);

router.get('/', (req, res) => {
  res.json({ message: 'Payment routes - Coming soon!' });
});

module.exports = router;
