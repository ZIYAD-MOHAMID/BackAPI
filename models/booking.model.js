const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Booking must belong to a user'],
  },
  service: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
  },
  serviceType: {
    type: String,
    enum: ['consultation', 'workshop', 'course', 'event', 'other'],
    required: [true, 'Service type is required'],
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
  },
  duration: {
    type: Number, // in minutes
    required: [true, 'Duration is required'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  currency: {
    type: String,
    default: 'USD',
    uppercase: true,
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
    default: 'pending',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  paymentId: {
    type: String,
    default: null,
  },
  contactInfo: {
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    },
    phone: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
  },
  location: {
    type: {
      type: String,
      enum: ['online', 'physical'],
      required: true,
    },
    address: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
    },
    meetingLink: {
      type: String,
      trim: true,
    },
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
  },
  reminderSent: {
    type: Boolean,
    default: false,
  },
  cancellationReason: {
    type: String,
    trim: true,
  },
  cancelledAt: {
    type: Date,
  },
  cancelledBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Virtual for booking duration in hours
bookingSchema.virtual('durationInHours').get(function() {
  return this.duration / 60;
});

// Virtual to check if booking is upcoming
bookingSchema.virtual('isUpcoming').get(function() {
  return this.startDate > new Date() && this.status === 'confirmed';
});

// Virtual to check if booking is today
bookingSchema.virtual('isToday').get(function() {
  const today = new Date();
  const bookingDate = new Date(this.startDate);
  return bookingDate.toDateString() === today.toDateString();
});

// Pre-save middleware
bookingSchema.pre('save', function(next) {
  // Calculate duration if not provided
  if (!this.duration && this.startDate && this.endDate) {
    const diffInMs = this.endDate - this.startDate;
    this.duration = Math.round(diffInMs / (1000 * 60)); // convert to minutes
  }

  // Validate end date is after start date
  if (this.endDate <= this.startDate) {
    return next(new Error('End date must be after start date'));
  }

  // Set cancellation timestamp
  if (this.isModified('status') && this.status === 'cancelled' && !this.cancelledAt) {
    this.cancelledAt = new Date();
  }

  next();
});

// Index for better performance
bookingSchema.index({ user: 1 });
bookingSchema.index({ startDate: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ paymentStatus: 1 });
bookingSchema.index({ serviceType: 1 });
bookingSchema.index({ createdAt: -1 });

// Method to cancel booking
bookingSchema.methods.cancelBooking = function(userId, reason) {
  this.status = 'cancelled';
  this.cancelledAt = new Date();
  this.cancelledBy = userId;
  if (reason) {
    this.cancellationReason = reason;
  }
  return this.save();
};

// Method to confirm booking
bookingSchema.methods.confirmBooking = function() {
  this.status = 'confirmed';
  return this.save();
};

// Method to mark as completed
bookingSchema.methods.completeBooking = function() {
  this.status = 'completed';
  return this.save();
};

// Static method to get upcoming bookings
bookingSchema.statics.getUpcomingBookings = function(userId) {
  return this.find({
    user: userId,
    startDate: { $gt: new Date() },
    status: { $in: ['pending', 'confirmed'] }
  }).sort({ startDate: 1 });
};

// Static method to get bookings for a date range
bookingSchema.statics.getBookingsByDateRange = function(startDate, endDate, userId) {
  const query = {
    startDate: { $gte: startDate, $lte: endDate }
  };
  
  if (userId) {
    query.user = userId;
  }

  return this.find(query).sort({ startDate: 1 });
};

module.exports = mongoose.model('Booking', bookingSchema);
