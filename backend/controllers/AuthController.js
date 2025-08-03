const bcrypt = require('bcrypt');
const User = require('../models/User');
const sendToken = require('../utils/sendToken');
const cloudinary = require('cloudinary').v2;
const upload = require('../utils/multer');
const fs = require('fs');

exports.register = async (req, res) => {
  try {
    const { first_name, last_name, email, password, birthday, role, profile_pic } = req.body;

    if (await User.findOne({ email })) {
      return res.status(400).json({ 
        success: false,
        error: 'Email already in use' 
      });
    }

    const user = await User.create({
      first_name,
      last_name,
      email,
      password,
      birthday: new Date(birthday),
      role,
      profile_pic: profile_pic || null
    });

    const { password: _, ...userData } = user.toObject();
    
    res.status(201).json({ 
      success: true,
      user: userData,
      message: 'Registration successful. Please log in.'
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || 'Registration failed' 
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if user exists
    const user = await User.findOne({ email }).select('+password +status');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // 2. Check if user is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        error: 'Your account is deactivated. Please contact support.',
      });
    }

    // 3. Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // 4. Generate JWT token
    const token = sendToken(user._id, user.role);
    // 5. Remove password from response
    const { password: _, ...userData } = user.toObject();

    // 6. Send token + user data
    res.status(200).json({
      success: true,
      token,
      user: userData,
      message: 'Login successful',
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Login failed',
    });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -resetPasswordToken -resetPasswordExpire');
    res.status(200).json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, status, deactivation_reason } = req.body;

    // Prevent admin from modifying themselves
    if (id === req.user.id) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot modify your own role/status' 
      });
    }

    const updateFields = {};
    if (role) updateFields.role = role;
    if (status) {
      updateFields.status = status;
      // Only update deactivation_reason if status is being set to deactivated
      if (status === 'deactivated' && deactivation_reason) {
        updateFields.deactivation_reason = deactivation_reason;
      } else if (status === 'active') {
        updateFields.deactivation_reason = ''; // Clear reason when reactivating
      }
    }

    const user = await User.findByIdAndUpdate(
      id,
      updateFields,
      { new: true, runValidators: true }
    ).select('-password -resetPasswordToken -resetPasswordExpire');

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete user (admin only)
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (id === req.user.id) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot delete your own account' 
      });
    }

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.status(200).json({ 
      success: true, 
      message: 'User deleted successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Helper function to extract Cloudinary public ID from URL
const extractPublicId = (url) => {
  if (!url) return null;
  const parts = url.split('/');
  const filename = parts[parts.length - 1];
  return filename.split('.')[0];
};

// FIXED: Update profile (with or without image)
exports.updateProfile = async (req, res) => {
  try {
    const { first_name, last_name, email, birthday } = req.body;
    const userId = req.user._id;

    console.log('Request body:', req.body);
    console.log('File received:', req.file);

    // Input validation
    if (!first_name || !first_name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'First name is required'
      });
    }

    if (!last_name || !last_name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Last name is required'
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid email address'
      });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email: email.trim(), _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'Email already in use'
        });
      }
    }

    // Handle profile image upload if present
    let profileImageUrl = user.profile_pic;
    
    // FIXED: Check for both profile_pic and profile_image field names
    if (req.file) {
      try {
        console.log('Processing file upload...');
        
        // Delete old image from Cloudinary if exists
        if (user.profile_pic) {
          const publicId = extractPublicId(user.profile_pic);
          if (publicId) {
            try {
              await cloudinary.uploader.destroy(`profile_images/${publicId}`);
              console.log('Old image deleted from Cloudinary');
            } catch (deleteError) {
              console.error('Error deleting old image:', deleteError);
              // Continue with upload even if deletion fails
            }
          }
        }

        // Upload new image to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'profile_images',
          width: 300,
          height: 300,
          crop: 'fill',
          quality: 'auto',
          format: 'jpg',
          public_id: `profile_${userId}_${Date.now()}` // Unique public ID
        });
        
        profileImageUrl = result.secure_url;
        console.log('New image uploaded to Cloudinary:', profileImageUrl);

        // Clean up temporary file
        try {
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
            console.log('Temporary file cleaned up');
          }
        } catch (cleanupError) {
          console.error('Error cleaning up temporary file:', cleanupError);
        }
        
      } catch (uploadError) {
        console.error('Error uploading image:', uploadError);
        
        // Clean up temporary file on error
        try {
          if (req.file && req.file.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
        } catch (cleanupError) {
          console.error('Error cleaning up temporary file after upload error:', cleanupError);
        }
        
        return res.status(500).json({
          success: false,
          error: 'Failed to upload profile image: ' + uploadError.message
        });
      }
    }

    // Parse birthday
    let parsedBirthday = user.birthday;
    if (birthday) {
      parsedBirthday = new Date(birthday);
      if (isNaN(parsedBirthday.getTime())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid birthday format'
        });
      }
    }

    // Update user fields
    const updateData = {
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      email: email.trim(),
      birthday: parsedBirthday,
      profile_pic: profileImageUrl,
      updated_at: new Date()
    };

    console.log('Updating user with data:', updateData);

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: 'Failed to update user'
      });
    }

    console.log('User updated successfully:', updatedUser);

    res.status(200).json({
      success: true,
      user: updatedUser,
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Error updating profile:', error);
    
    // Clean up temporary file on error
    try {
      if (req.file && req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    } catch (cleanupError) {
      console.error('Error cleaning up temporary file:', cleanupError);
    }
    
    // Handle specific validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        error: validationErrors.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update profile'
    });
  }
};

// Change password (separate endpoint for security)
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;
    const userId = req.user._id;

    // Validation
    if (!current_password || !new_password || !confirm_password) {
      return res.status(400).json({
        success: false,
        error: 'All password fields are required'
      });
    }

    if (new_password !== confirm_password) {
      return res.status(400).json({
        success: false,
        error: 'New password and confirm password do not match'
      });
    }

    if (new_password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters long'
      });
    }

    // Additional password strength validation
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(new_password)) {
      return res.status(400).json({
        success: false,
        error: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      });
    }

    // Check if new password is different from current password
    if (current_password === new_password) {
      return res.status(400).json({
        success: false,
        error: 'New password must be different from current password'
      });
    }

    // Find user with password field
    const user = await User.findById(userId).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(current_password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    // Hash and update new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(new_password, saltRounds);
    
    await User.findByIdAndUpdate(userId, {
      password: hashedPassword,
      updated_at: new Date()
    });

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to change password'
    });
  }
};

// Delete profile image
exports.deleteProfileImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Delete image from Cloudinary if exists
    if (user.profile_pic) {
      try {
        const publicId = extractPublicId(user.profile_pic);
        if (publicId) {
          await cloudinary.uploader.destroy(`profile_images/${publicId}`);
          console.log('Profile image deleted from Cloudinary');
        }
      } catch (deleteError) {
        console.error('Error deleting image from Cloudinary:', deleteError);
        // Continue with database update even if Cloudinary deletion fails
      }
    }

    // Remove image URL from user document
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { 
        profile_pic: null,
        updated_at: new Date()
      },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      user: updatedUser,
      message: 'Profile image deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting profile image:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete profile image'
    });
  }
};