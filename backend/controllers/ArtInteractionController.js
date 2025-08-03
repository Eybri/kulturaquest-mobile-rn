const ArtLike = require('../models/artLikes');
const ArtComment = require('../models/artComments');
const ArtGallery = require('../models/artGallery');
const Filter = require('bad-words');
const filter = new Filter();

// Configure the filter if needed (optional)
filter.addWords('some', 'additional', 'words', 'to', 'filter');

// @desc    Like/unlike artwork
// @route   POST /api/art-gallery/:id/like
// @access  Private
exports.toggleLike = async (req, res) => {
  try {
    const artId = req.params.id;
    const userId = req.user.id;

    // Check if artwork exists and is approved
    const artwork = await ArtGallery.findOne({
      _id: artId,
      status: 'approved'
    });
    
    if (!artwork) {
      return res.status(404).json({
        success: false,
        error: 'Artwork not found or not approved'
      });
    }

    // Check if already liked
    const existingLike = await ArtLike.findOne({ artId, userId });
    
    if (existingLike) {
      // Unlike - remove the like
      await Promise.all([
        ArtLike.deleteOne({ artId, userId }),
        ArtGallery.findByIdAndUpdate(artId, { $inc: { likesCount: -1 } })
      ]);
      
      // Get updated artwork
      const updatedArtwork = await ArtGallery.findById(artId);
      
      return res.status(200).json({
        success: true,
        data: { 
          liked: false, 
          likesCount: updatedArtwork.likesCount 
        }
      });
    }

    // Like - add the like
    await Promise.all([
      ArtLike.create({ artId, userId }),
      ArtGallery.findByIdAndUpdate(artId, { $inc: { likesCount: 1 } })
    ]);

    // Get updated artwork
    const updatedArtwork = await ArtGallery.findById(artId);

    res.status(200).json({
      success: true,
      data: { 
        liked: true, 
        likesCount: updatedArtwork.likesCount 
      }
    });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Add comment
// @route   POST /api/art-gallery/:id/comments
// @access  Private
exports.addComment = async (req, res) => {
  try {
    const artId = req.params.id;
    const userId = req.user.id;
    const { text } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Comment text is required'
      });
    }

    // Clean the text using bad-words filter
    const cleanedText = filter.clean(text.trim());

    // Check if artwork exists and is approved
    const artwork = await ArtGallery.findOne({
      _id: artId,
      status: 'approved'
    });
    
    if (!artwork) {
      return res.status(404).json({
        success: false,
        error: 'Artwork not found or not approved'
      });
    }

    // Create comment with cleaned text
    const comment = await ArtComment.create({
      artId,
      userId,
      text: cleanedText
    });

    // Update comments count
    await ArtGallery.findByIdAndUpdate(artId, { $inc: { commentsCount: 1 } });

    // Populate user details
    await comment.populate('userId', 'first_name last_name profile_pic');

    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get comments for artwork
// @route   GET /api/art-gallery/:id/comments
// @access  Public
exports.getComments = async (req, res) => {
  try {
    const comments = await ArtComment.find({ artId: req.params.id })
      .populate('userId', 'first_name last_name profile_pic')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};