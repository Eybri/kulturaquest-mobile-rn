const express = require('express');
const router = express.Router();
const {
  createPost,
  getAllPosts,
  addReply,
  deletePost
} = require('../controllers/DiscussionController');
const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/authmiddleware');

// Create a new post
router.post(
  '/',
  isAuthenticatedUser,
  authorizeRoles('student', 'teacher', 'admin'),
  createPost
);

// Get all posts
router.get(
  '/',
  isAuthenticatedUser,
  getAllPosts
);

// Add reply to post
router.post(
  '/:postId/replies',
  isAuthenticatedUser,
  authorizeRoles('student', 'teacher', 'admin'),
  addReply
);

// Delete post
router.delete(
  '/:postId',
  isAuthenticatedUser,
  deletePost
);

module.exports = router;