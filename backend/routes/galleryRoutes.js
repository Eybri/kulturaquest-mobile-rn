const express = require('express');
const router = express.Router();
const {
  getAllArtworks,
  getArtwork,
  uploadArtwork,
  updateArtworkStatus,
  deleteArtwork
} = require('../controllers/ArtGalleryController');
const {
  toggleLike,
  addComment,
  getComments
} = require('../controllers/ArtInteractionController');
const { isAuthenticatedUser, authorizeRoles, optionalAuth } = require('../middlewares/authMiddleware');

const upload = require('../utils/multer');

// Public routes
router.get('/all/artworks',optionalAuth, getAllArtworks);
router.get('/:id', getArtwork);
router.get('/:id/comments', getComments);

// Protected routes
router.post('/upload', 
  upload.single('image'), 
  isAuthenticatedUser, 
  authorizeRoles('student'),
  uploadArtwork
);
router.post('/:id/like', isAuthenticatedUser,  toggleLike);
router.post('/:id/comments',isAuthenticatedUser,  addComment);

// Admin routes
router.put('/:id/status', isAuthenticatedUser,  updateArtworkStatus);
router.delete('/artwork/destroy/:id',  isAuthenticatedUser, deleteArtwork);

module.exports = router;