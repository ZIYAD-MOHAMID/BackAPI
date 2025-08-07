const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Blog title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters long'],
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  content: {
    type: String,
    required: [true, 'Blog content is required'],
  },
  excerpt: {
    type: String,
    maxlength: [500, 'Excerpt cannot be more than 500 characters long'],
  },
  featuredImage: {
    type: String,
    default: null,
  },
  author: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Blog must have an author'],
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
  }],
  category: {
    type: String,
    required: [true, 'Blog category is required'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
  publishedAt: {
    type: Date,
    default: null,
  },
  readTime: {
    type: Number, // in minutes
    default: 0,
  },
  views: {
    type: Number,
    default: 0,
  },
  likes: [{
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
  comments: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Comment',
  }],
  meta: {
    title: {
      type: String,
      maxlength: [60, 'Meta title cannot be more than 60 characters'],
    },
    description: {
      type: String,
      maxlength: [160, 'Meta description cannot be more than 160 characters'],
    },
    keywords: [String],
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  allowComments: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for like count
blogSchema.virtual('likeCount').get(function() {
  return this.likes ? this.likes.length : 0;
});

// Virtual for comment count
blogSchema.virtual('commentCount').get(function() {
  return this.comments ? this.comments.length : 0;
});

// Pre-save middleware to generate slug
blogSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .replace(/\s+/g, '-');
  }

  // Generate excerpt if not provided
  if (!this.excerpt && this.content) {
    this.excerpt = this.content.substring(0, 200) + '...';
  }

  // Calculate read time (average 200 words per minute)
  if (this.content) {
    const wordCount = this.content.split(' ').length;
    this.readTime = Math.ceil(wordCount / 200);
  }

  // Set publishedAt when status changes to published
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
    this.isPublished = true;
  }

  next();
});

// Index for better performance
blogSchema.index({ title: 'text', content: 'text' });
blogSchema.index({ author: 1 });
blogSchema.index({ status: 1 });
blogSchema.index({ category: 1 });
blogSchema.index({ tags: 1 });
blogSchema.index({ publishedAt: -1 });
blogSchema.index({ createdAt: -1 });
blogSchema.index({ slug: 1 }, { unique: true });

// Method to increment views
blogSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to toggle like
blogSchema.methods.toggleLike = function(userId) {
  const existingLike = this.likes.find(like => 
    like.user.toString() === userId.toString()
  );

  if (existingLike) {
    // Remove like
    this.likes = this.likes.filter(like => 
      like.user.toString() !== userId.toString()
    );
  } else {
    // Add like
    this.likes.push({ user: userId });
  }

  return this.save();
};

// Static method to get popular blogs
blogSchema.statics.getPopularBlogs = function(limit = 10) {
  return this.find({ status: 'published' })
    .sort({ views: -1, createdAt: -1 })
    .limit(limit)
    .populate('author', 'username firstName lastName avatar')
    .select('-content');
};

// Static method to get featured blogs
blogSchema.statics.getFeaturedBlogs = function(limit = 5) {
  return this.find({ status: 'published', isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('author', 'username firstName lastName avatar')
    .select('-content');
};

module.exports = mongoose.model('Blog', blogSchema);
