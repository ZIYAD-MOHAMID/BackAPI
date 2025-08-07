const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Payment must belong to a user'],
  },
  orderId: {
    type: String,
    required: [true, 'Order ID is required'],
    unique: true,
  },
  paymentIntentId: {
    type: String, // Stripe payment intent ID
    unique: true,
    sparse: true,
  },
  amount: {
    type: Number,
    required: [true, 'Payment amount is required'],
    min: [0, 'Amount cannot be negative'],
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    uppercase: true,
    default: 'USD',
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'succeeded', 'failed', 'canceled', 'refunded'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'bank_transfer', 'paypal', 'stripe', 'cash'],
    required: [true, 'Payment method is required'],
  },
  paymentProvider: {
    type: String,
    enum: ['stripe', 'paypal', 'manual'],
    default: 'stripe',
  },
  items: [{
    type: {
      type: String,
      enum: ['product', 'booking', 'subscription', 'service'],
      required: true,
    },
    itemId: {
      type: mongoose.Schema.ObjectId,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0, 'Unit price cannot be negative'],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Total price cannot be negative'],
    },
  }],
  billing: {
    firstName: {
      type: String,
      required: [true, 'Billing first name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Billing last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Billing email is required'],
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    },
    address: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
  },
  fees: {
    processingFee: {
      type: Number,
      default: 0,
    },
    applicationFee: {
      type: Number,
      default: 0,
    },
  },
  refunds: [{
    refundId: String,
    amount: {
      type: Number,
      required: true,
    },
    reason: String,
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed'],
      default: 'pending',
    },
    refundedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
  },
  receiptUrl: String,
  failureReason: String,
  processedAt: Date,
  refundedAt: Date,
  expiresAt: {
    type: Date,
    default: function() {
      return new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
    },
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for total refunded amount
paymentSchema.virtual('totalRefunded').get(function() {
  if (!this.refunds || this.refunds.length === 0) return 0;
  return this.refunds
    .filter(refund => refund.status === 'succeeded')
    .reduce((total, refund) => total + refund.amount, 0);
});

// Virtual for net amount (amount minus refunds)
paymentSchema.virtual('netAmount').get(function() {
  return this.amount - this.totalRefunded;
});

// Virtual for full billing name
paymentSchema.virtual('billing.fullName').get(function() {
  if (this.billing) {
    return `${this.billing.firstName} ${this.billing.lastName}`;
  }
  return '';
});

// Virtual to check if payment is expired
paymentSchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt < new Date();
});

// Pre-save middleware
paymentSchema.pre('save', function(next) {
  // Set processed timestamp when status changes to succeeded
  if (this.isModified('status') && this.status === 'succeeded' && !this.processedAt) {
    this.processedAt = new Date();
  }

  // Set refunded timestamp when status changes to refunded
  if (this.isModified('status') && this.status === 'refunded' && !this.refundedAt) {
    this.refundedAt = new Date();
  }

  // Calculate total fees
  this.fees.totalFees = (this.fees.processingFee || 0) + (this.fees.applicationFee || 0);

  next();
});

// Index for better performance
paymentSchema.index({ user: 1 });
paymentSchema.index({ orderId: 1 }, { unique: true });
paymentSchema.index({ paymentIntentId: 1 }, { unique: true, sparse: true });
paymentSchema.index({ status: 1 });
paymentSchema.index({ paymentMethod: 1 });
paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ processedAt: -1 });
paymentSchema.index({ expiresAt: 1 });

// Method to mark payment as succeeded
paymentSchema.methods.markAsSucceeded = function(paymentIntentId, receiptUrl) {
  this.status = 'succeeded';
  this.paymentIntentId = paymentIntentId;
  this.receiptUrl = receiptUrl;
  this.processedAt = new Date();
  return this.save();
};

// Method to mark payment as failed
paymentSchema.methods.markAsFailed = function(failureReason) {
  this.status = 'failed';
  this.failureReason = failureReason;
  return this.save();
};

// Method to add refund
paymentSchema.methods.addRefund = function(refundData) {
  this.refunds.push(refundData);
  
  // Check if fully refunded
  const totalRefunded = this.refunds
    .filter(r => r.status === 'succeeded')
    .reduce((total, r) => total + r.amount, 0);
  
  if (totalRefunded >= this.amount) {
    this.status = 'refunded';
    this.refundedAt = new Date();
  }
  
  return this.save();
};

// Static method to get payments by date range
paymentSchema.statics.getPaymentsByDateRange = function(startDate, endDate, userId) {
  const query = {
    createdAt: { $gte: startDate, $lte: endDate }
  };
  
  if (userId) {
    query.user = userId;
  }

  return this.find(query)
    .populate('user', 'username email firstName lastName')
    .sort({ createdAt: -1 });
};

// Static method to get revenue stats
paymentSchema.statics.getRevenueStats = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        status: 'succeeded',
        processedAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$amount' },
        totalTransactions: { $sum: 1 },
        averageTransaction: { $avg: '$amount' }
      }
    }
  ]);
};

// TTL index to automatically delete expired pending payments
paymentSchema.index({ expiresAt: 1 }, { 
  expireAfterSeconds: 0,
  partialFilterExpression: { status: 'pending' }
});

module.exports = mongoose.model('Payment', paymentSchema);
