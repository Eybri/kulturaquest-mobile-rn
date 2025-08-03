const ArtStory = require('../models/artStories');

// Create a new art story
exports.createArtStory = async (req, res) => {
  try {
    const { title, artist, context, story } = req.body;

    const artStory = await ArtStory.create({
      title,
      artist,
      context,
      story
    });

    res.status(201).json({
      success: true,
      artStory,
      message: 'Art story created successfully'
    });

  } catch (error) {
    console.error('Error creating art story:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create art story'
    });
  }
};

// Get all art stories
exports.getAllArtStories = async (req, res) => {
  try {
    const artStories = await ArtStory.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: artStories.length,
      artStories
    });

  } catch (error) {
    console.error('Error fetching art stories:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch art stories'
    });
  }
};

// Get single art story
exports.getArtStory = async (req, res) => {
  try {
    const artStory = await ArtStory.findById(req.params.id);
    
    if (!artStory) {
      return res.status(404).json({
        success: false,
        error: 'Art story not found'
      });
    }

    res.status(200).json({
      success: true,
      artStory
    });

  } catch (error) {
    console.error('Error fetching art story:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch art story'
    });
  }
};

// Update art story
exports.updateArtStory = async (req, res) => {
  try {
    const { title, artist, context, story } = req.body;
    const artStory = await ArtStory.findById(req.params.id);

    if (!artStory) {
      return res.status(404).json({
        success: false,
        error: 'Art story not found'
      });
    }

    const updatedArtStory = await ArtStory.findByIdAndUpdate(
      req.params.id,
      {
        title,
        artist,
        context,
        story
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      artStory: updatedArtStory,
      message: 'Art story updated successfully'
    });

  } catch (error) {
    console.error('Error updating art story:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update art story'
    });
  }
};

// Delete art story
exports.deleteArtStory = async (req, res) => {
  try {
    const artStory = await ArtStory.findById(req.params.id);

    if (!artStory) {
      return res.status(404).json({
        success: false,
        error: 'Art story not found'
      });
    }

    await artStory.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Art story deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting art story:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete art story'
    });
  }
};

// Get art stories by artist
exports.getArtStoriesByArtist = async (req, res) => {
  try {
    const { artist } = req.params;
    const artStories = await ArtStory.find({ 
      artist: { $regex: artist, $options: 'i' } 
    }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: artStories.length,
      artStories
    });

  } catch (error) {
    console.error('Error fetching art stories by artist:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch art stories by artist'
    });
  }
};