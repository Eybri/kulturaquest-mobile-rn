const Announcement = require('../models/Announcement');

exports.getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .sort({ date_posted: -1 })
      .populate('posted_by', 'first_name last_name email');
    
    if (!announcements) {
      return res.status(404).json({ 
        success: false, 
        error: 'No announcements found' 
      });
    }

    res.status(200).json({ 
      success: true, 
      count: announcements.length,
      announcements 
    });

  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error',
      message: error.message // Include the actual error message
    });
  }
};

exports.getMyAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({ posted_by: req.user.id })
      .sort({ date_posted: -1 })
      .populate('posted_by', 'first_name last_name email');
    
    res.status(200).json({ 
      success: true, 
      announcements,
      count: announcements.length
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch your announcements',
      detailedError: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get single announcement
exports.getAnnouncementById = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('posted_by', 'first_name last_name email');
    if (!announcement) {
      return res.status(404).json({ success: false, error: 'Announcement not found' });
    }
    res.status(200).json({ success: true, announcement });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

// Create new announcement
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;
    const newAnnouncement = new Announcement({
      title,
      message,
      posted_by: req.user.id  // assumes user ID is injected by middleware
    });

    const saved = await newAnnouncement.save();
    res.status(201).json({ success: true, announcement: saved });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update an announcement
exports.updateAnnouncement = async (req, res) => {
  try {
    const updated = await Announcement.findByIdAndUpdate(
      req.params.id,
      { title: req.body.title, message: req.body.message },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Announcement not found' });
    }
    res.status(200).json({ success: true, announcement: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

// Delete an announcement
exports.deleteAnnouncement = async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Announcement not found' });
    }
    res.status(200).json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
