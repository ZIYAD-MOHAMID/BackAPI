const Blog = require('../models/blog.model');
const User = require('../models/user.model');
const { asyncHandler } = require('../middleware/error.middleware');

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
const getBlogs = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    category,
    tags,
    author,
    search,
    status = 'published',
    sort = '-createdAt'
  } = req.query;

  // Build query
  const query = {};

  // Only show published blogs for public users
  if (req.user?.role !== 'admin') {
    query.status = 'published';
  } else if (status) {
    query.status = status;
  }

  if (category) {
    query.category = new RegExp(category, 'i');
  }

  if (tags) {
    const tagsArray = tags.split(',');
    query.tags = { $in: tagsArray };
  }

  if (author) {
    query.author = author;
  }

  if (search) {
    query.$text = { $search: search };
  }

  // Calculate pagination
  const skip = (page - 1) * limit;
  const total = await Blog.countDocuments(query);

  // Execute query
  const blogs = await Blog.find(query)
    .populate('author', 'username firstName lastName avatar')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .select('-content');

  res.status(200).json({
    success: true,
    data: {
      blogs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Get single blog
// @route   GET /api/blogs/:id
// @access  Public
const getBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id)
    .populate('author', 'username firstName lastName avatar bio');

  if (!blog) {
    return res.status(404).json({
      success: false,
      message: 'Blog not found',
    });
  }

  // Check if blog is published or user has access
  if (blog.status !== 'published' && 
      (!req.user || (req.user.id.toString() !== blog.author._id.toString() && req.user.role !== 'admin'))) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to access this blog',
    });
  }

  // Increment views (only for published blogs)
  if (blog.status === 'published') {
    await blog.incrementViews();
  }

  res.status(200).json({
    success: true,
    data: { blog },
  });
});

// @desc    Create new blog
// @route   POST /api/blogs
// @access  Private
const createBlog = asyncHandler(async (req, res) => {
  const {
    title,
    content,
    excerpt,
    featuredImage,
    tags,
    category,
    status = 'draft',
    meta,
    isFeatured = false,
    allowComments = true,
  } = req.body;

  // Validate required fields
  if (!title || !content || !category) {
    return res.status(400).json({
      success: false,
      message: 'Please provide title, content, and category',
    });
  }

  const blog = await Blog.create({
    title,
    content,
    excerpt,
    featuredImage,
    author: req.user.id,
    tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
    category,
    status,
    meta,
    isFeatured: req.user.role === 'admin' ? isFeatured : false,
    allowComments,
  });

  await blog.populate('author', 'username firstName lastName avatar');

  res.status(201).json({
    success: true,
    message: 'Blog created successfully',
    data: { blog },
  });
});

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private
const updateBlog = asyncHandler(async (req, res) => {
  let blog = await Blog.findById(req.params.id);

  if (!blog) {
    return res.status(404).json({
      success: false,
      message: 'Blog not found',
    });
  }

  // Check ownership or admin role
  if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this blog',
    });
  }

  const {
    title,
    content,
    excerpt,
    featuredImage,
    tags,
    category,
    status,
    meta,
    isFeatured,
    allowComments,
  } = req.body;

  const updateData = {};

  if (title) updateData.title = title;
  if (content) updateData.content = content;
  if (excerpt !== undefined) updateData.excerpt = excerpt;
  if (featuredImage !== undefined) updateData.featuredImage = featuredImage;
  if (tags) updateData.tags = tags.split(',').map(tag => tag.trim());
  if (category) updateData.category = category;
  if (status) updateData.status = status;
  if (meta) updateData.meta = meta;
  if (allowComments !== undefined) updateData.allowComments = allowComments;

  // Only admin can set featured
  if (req.user.role === 'admin' && isFeatured !== undefined) {
    updateData.isFeatured = isFeatured;
  }

  blog = await Blog.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('author', 'username firstName lastName avatar');

  res.status(200).json({
    success: true,
    message: 'Blog updated successfully',
    data: { blog },
  });
});

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private
const deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    return res.status(404).json({
      success: false,
      message: 'Blog not found',
    });
  }

  // Check ownership or admin role
  if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this blog',
    });
  }

  await Blog.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Blog deleted successfully',
  });
});

// @desc    Like/Unlike blog
// @route   POST /api/blogs/:id/like
// @access  Private
const toggleLike = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    return res.status(404).json({
      success: false,
      message: 'Blog not found',
    });
  }

  if (blog.status !== 'published') {
    return res.status(403).json({
      success: false,
      message: 'Cannot like unpublished blog',
    });
  }

  await blog.toggleLike(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Blog like status updated',
    data: {
      likeCount: blog.likes.length,
      isLiked: blog.likes.some(like => like.user.toString() === req.user.id),
    },
  });
});

// @desc    Get featured blogs
// @route   GET /api/blogs/featured
// @access  Public
const getFeaturedBlogs = asyncHandler(async (req, res) => {
  const { limit = 5 } = req.query;

  const blogs = await Blog.getFeaturedBlogs(parseInt(limit));

  res.status(200).json({
    success: true,
    data: { blogs },
  });
});

// @desc    Get popular blogs
// @route   GET /api/blogs/popular
// @access  Public
const getPopularBlogs = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const blogs = await Blog.getPopularBlogs(parseInt(limit));

  res.status(200).json({
    success: true,
    data: { blogs },
  });
});

// @desc    Get user's blogs
// @route   GET /api/blogs/my-blogs
// @access  Private
const getUserBlogs = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    sort = '-createdAt'
  } = req.query;

  const query = { author: req.user.id };

  if (status) {
    query.status = status;
  }

  const skip = (page - 1) * limit;
  const total = await Blog.countDocuments(query);

  const blogs = await Blog.find(query)
    .populate('author', 'username firstName lastName avatar')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    data: {
      blogs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

module.exports = {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleLike,
  getFeaturedBlogs,
  getPopularBlogs,
  getUserBlogs,
};
