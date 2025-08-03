const ArtGallery = require('../models/artGallery');
const ArtLike = require('../models/artLikes');
const ArtComment = require('../models/artComments');
const User = require('../models/User');
const cloudinary = require('cloudinary').v2;

// @desc    Upload artwork
// @route   POST /api/art-gallery
// @access  Private (students)
exports.uploadArtwork = async (req, res) => {
  try {
    // Upload image to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'kulturaquest/artworks',
      resource_type: 'auto'
    });

    const artwork = await ArtGallery.create({
      studentId: req.user.id,
      title: req.body.title,
      description: req.body.description,
      image: result.secure_url,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      data: artwork
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all artworks (admin) or approved artworks (students)
// @route   GET /api/art-gallery
// @access  Public

exports.getAllArtworks = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null; // Check if user is authenticated
    
    // Get all approved artworks
    const artworks = await ArtGallery.find({ status: 'approved' })
      .populate('studentId', 'first_name last_name profile_pic')
      .sort('-submittedAt');

    // If user is authenticated, check which artworks they've liked
    if (userId) {
      const userLikes = await ArtLike.find({ userId }).select('artId');
      const likedArtIds = userLikes.map(like => like.artId.toString());
      
      // Add isLiked field to each artwork
      const artworksWithLikeStatus = artworks.map(artwork => {
        const artworkObj = artwork.toObject();
        artworkObj.isLiked = likedArtIds.includes(artwork._id.toString());
        return artworkObj;
      });
      
      return res.status(200).json({
        success: true,
        count: artworksWithLikeStatus.length,
        data: artworksWithLikeStatus
      });
    }

    // If user is not authenticated, set isLiked to false for all artworks
    const artworksWithLikeStatus = artworks.map(artwork => {
      const artworkObj = artwork.toObject();
      artworkObj.isLiked = false;
      return artworkObj;
    });

    res.status(200).json({
      success: true,
      count: artworksWithLikeStatus.length,
      data: artworksWithLikeStatus
    });
  } catch (error) {
    console.error('Error fetching artworks:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};// @desc    Get single artwork
// @route   GET /api/art-gallery/:id
// @access  Public
exports.getArtwork = async (req, res) => {
  try {
    const artwork = await ArtGallery.findById(req.params.id)
      .populate('studentId', 'first_name last_name profile_pic');

    if (!artwork) {
      return res.status(404).json({
        success: false,
        error: 'Artwork not found'
      });
    }

    // Check if artwork is approved or user is admin/owner
    if (artwork.status !== 'approved' && 
        req.user.role !== 'admin' && 
        !artwork.studentId._id.equals(req.user.id)) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to view this artwork'
      });
    }

    res.status(200).json({
      success: true,
      data: artwork
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Update artwork status (admin only)
// @route   PUT /api/art-gallery/:id/status
// @access  Private (admin)
exports.updateArtworkStatus = async (req, res) => {
  try {
    // Check if user is admin or teacher
    if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update status'
      });
    }

    const { status } = req.body;
    
    // Validate status
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be pending, approved, or rejected'
      });
    }

    const artwork = await ArtGallery.findById(req.params.id);
    if (!artwork) {
      return res.status(404).json({
        success: false,
        error: 'Artwork not found'
      });
    }

    artwork.status = status;
    await artwork.save();


    res.status(200).json({
      success: true,
      data: artwork
    });
  } catch (error) {
    console.error('Error updating artwork status:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

exports.deleteArtwork = async (req, res) => {
  try {
    const artwork = await ArtGallery.findById(req.params.id);
    if (!artwork) {
      return res.status(404).json({
        success: false,
        error: 'Artwork not found'
      });
    }

    // Check if user is admin or owner
    if (req.user.role !== 'admin' && !artwork.studentId.equals(req.user.id)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this artwork'
      });
    }

    // Extract public ID from Cloudinary URL for deletion
    let publicId = null;
    if (artwork.image) {
      const urlParts = artwork.image.split('/');
      const filename = urlParts[urlParts.length - 1];
      publicId = filename.split('.')[0];
    }

    // Delete from Cloudinary if public ID exists
    if (publicId) {
      try {
        await cloudinary.uploader.destroy(`kulturaquest/artworks/${publicId}`);
      } catch (cloudinaryError) {
        console.error('Error deleting from Cloudinary:', cloudinaryError);
      }
    }

    // Delete artwork and associated likes/comments
    await Promise.all([
      ArtGallery.findByIdAndDelete(req.params.id),
      ArtLike.deleteMany({ artId: artwork._id }),
      ArtComment.deleteMany({ artId: artwork._id })
    ]);


    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Error deleting artwork:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};