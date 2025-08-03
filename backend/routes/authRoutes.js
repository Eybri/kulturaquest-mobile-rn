const express = require('express');
const router = express.Router();
const { register, login, updateProfile, changePassword, deleteProfileImage,
    getAllUsers, updateUser, deleteUser
} = require('../controllers/AuthController');
const { isAuthenticatedUser } = require('../middlewares/authMiddleware');
const upload = require('../utils/multer');

router.post('/register', register);
router.post('/login', login);

// FIXED: Use 'profile_image' to match the frontend field name
router.put('/upload/profile', upload.single('profile_image'), isAuthenticatedUser, updateProfile);
router.put('/change-password', isAuthenticatedUser, changePassword);
router.delete('/image', isAuthenticatedUser, deleteProfileImage);

// Admin routes
router.get('/users', isAuthenticatedUser, getAllUsers);
router.put('/users/:id', isAuthenticatedUser, updateUser);
router.delete('/users/:id', isAuthenticatedUser, deleteUser);

module.exports = router;