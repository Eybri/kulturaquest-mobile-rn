const DiscussionForum = require('../models/discussionForum');
const User = require('../models/User');

// Create a new discussion post
exports.createPost = async (req, res) => {
  try {
    const { content } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const newPost = await DiscussionForum.create({
      user_id: user._id,
      name: `${user.first_name} ${user.last_name}`,
      role: user.role,
      content
    });

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post: newPost
    });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
};

// Get all discussion posts with replies
exports.getAllPosts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const posts = await DiscussionForum.find()
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalPosts = await DiscussionForum.countDocuments();

    res.status(200).json({
      success: true,
      posts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalPosts / limit),
        totalPosts
      }
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
};

// Add a reply to a post
exports.addReply = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const updatedPost = await DiscussionForum.findByIdAndUpdate(
      postId,
      {
        $push: {
          replies: {
            user_id: user._id,
            name: `${user.first_name} ${user.last_name}`,
            role: user.role,
            content
          }
        }
      },
      { new: true }
    );

    if (!updatedPost) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Reply added successfully',
      post: updatedPost
    });
  } catch (error) {
    console.error('Error adding reply:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
};

// Delete a post (admin/teacher only)
exports.deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const user = req.user;

    const post = await DiscussionForum.findById(postId);
    
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Only allow deletion if user is admin/teacher or the original poster
    if (user.role !== 'admin' && user.role !== 'teacher' && !post.user_id.equals(user._id)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to delete this post' 
      });
    }

    await DiscussionForum.findByIdAndDelete(postId);

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
};