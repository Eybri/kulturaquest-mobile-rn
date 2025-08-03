const express = require('express');
const router = express.Router();
const {
  getAllAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getMyAnnouncements
} = require('../controllers/AnnouncementController');

const { isAuthenticatedUser, optionalAuth } = require('../middlewares/authMiddleware'); 

// Public routes
router.get('/announcement/all', getAllAnnouncements);
router.get('/announcement/:id', getAnnouncementById);

// Protected routes
router.get('/announcements/me', isAuthenticatedUser, getMyAnnouncements);
router.post('/announcement/add', isAuthenticatedUser, createAnnouncement);
router.put('/announcement/:id', isAuthenticatedUser, updateAnnouncement);
router.delete('/announcement/destroy/:id', isAuthenticatedUser, deleteAnnouncement);

module.exports = router;
