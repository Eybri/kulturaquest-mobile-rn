const express = require('express');
const router = express.Router();
const {
  createArtStory,
  getAllArtStories,
  getArtStory,
  updateArtStory,
  deleteArtStory,
  getArtStoriesByArtist
} = require('../controllers/ArtStoryController');
const { isAuthenticatedUser, authorizeRoles, optionalAuth } = require('../middlewares/authMiddleware');

// Public routes
router.get('/art/all',optionalAuth, getAllArtStories);
router.get('/art-story/:id', getArtStory);
router.get('/art-stories/artist/:artist', getArtStoriesByArtist);

// Protected routes (require authentication)
router.post(
  '/art-story/add',
  isAuthenticatedUser,
  authorizeRoles('teacher', 'admin'),
  createArtStory
);

router.put(
  '/art-story/:id',
  isAuthenticatedUser,
  authorizeRoles('teacher', 'admin'),
  updateArtStory
);

router.delete(
  '/art-story/destroy/:id',
  isAuthenticatedUser,
  authorizeRoles('teacher', 'admin'),
  deleteArtStory
);

module.exports = router;