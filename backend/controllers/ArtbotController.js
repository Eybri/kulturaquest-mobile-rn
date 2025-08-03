const Chat = require('../models/Chat');
const geminiService = require('../config/Gemini');
const cloudinary = require('cloudinary').v2;
const upload = require('../utils/multer');
const sharp = require('sharp');


const processMessage = async (req, res) => {
  try {
    const { message, chatType = 'artExplanation' } = req.body;
    const userId = req.user.id;

    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'Message required' });
    }

    const validChatTypes = ['artExplanation', 'quizReview', 'trivia'];
    if (!validChatTypes.includes(chatType)) {
      return res.status(400).json({ success: false, message: 'Invalid chat type' });
    }

    const conversationHistory = await Chat.find({ user: userId, chatType })
      .sort({ createdAt: -1 }).limit(10).select('userMessage botResponse');

    let botResponse, imageUrl = null;

    if (req.file) {
      const result = await processImageMessage(message, req.file, chatType, conversationHistory);
      botResponse = result.response;
      imageUrl = result.imageUrl;
    } else {
      botResponse = await geminiService.generateTextResponse(message, chatType, conversationHistory.reverse());
    }

    const chatRecord = new Chat({
      user: userId, chatType, userMessage: message, botResponse, imageUrl,
      context: conversationHistory.slice(0, 3).map(chat => chat._id)
    });

    await chatRecord.save();

    res.status(200).json({
      success: true, response: botResponse, chatId: chatRecord._id,
      timestamp: chatRecord.createdAt, imageUrl
    });

  } catch (error) {
    console.error('Process message error:', error);
    res.status(500).json({ success: false, message: 'Failed to process message' });
  }
};

const processImageMessage = async (message, imageFile, chatType, conversationHistory) => {
  try {
    // Process image with Sharp
    const processedImage = await sharp(imageFile.buffer)
      .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { resource_type: 'image', folder: 'chatbot_images' },
        (error, result) => error ? reject(error) : resolve(result)
      ).end(processedImage);
    });

    // Convert to base64 for Gemini
    const base64Image = processedImage.toString('base64');
    const imageData = { data: base64Image, mimeType: 'image/jpeg' };

    // Generate response
    const response = await geminiService.generateImageResponse(
      message, imageData, chatType, conversationHistory.reverse()
    );

    return { response, imageUrl: uploadResult.secure_url };
  } catch (error) {
    console.error('Image processing error:', error);
    throw new Error('Failed to process image');
  }
};

const getChatHistory = async (req, res) => {
  try {
    const { chatType = 'artExplanation', page = 1, limit = 50 } = req.query;
    const userId = req.user.id;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const chatHistory = await Chat.find({ user: userId, chatType })
      .sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
      .select('userMessage botResponse imageUrl createdAt');

    const totalChats = await Chat.countDocuments({ user: userId, chatType });

    res.status(200).json({
      success: true,
      data: chatHistory.reverse(),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalChats / parseInt(limit)),
        totalChats, hasMore: skip + chatHistory.length < totalChats
      }
    });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch chat history' });
  }
};

const generateQuiz = async (req, res) => {
  try {
    const { topic, difficulty = 'medium', count = 5 } = req.body;
    const userId = req.user.id;

    if (!topic) {
      return res.status(400).json({ success: false, message: 'Topic required' });
    }

    const questions = await geminiService.generateQuizQuestions(topic, difficulty, count);
    
    const chatRecord = new Chat({
      user: userId, chatType: 'quizReview',
      userMessage: `Generate ${count} ${difficulty} questions about ${topic}`,
      botResponse: questions
    });
    await chatRecord.save();

    res.status(200).json({ success: true, questions, topic, difficulty, count });
  } catch (error) {
    console.error('Generate quiz error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate quiz' });
  }
};

const getCulturalContext = async (req, res) => {
  try {
    const { artworkName, artist } = req.body;
    const userId = req.user.id;

    if (!artworkName) {
      return res.status(400).json({ success: false, message: 'Artwork name required' });
    }

    const context = await geminiService.getCulturalContext(artworkName, artist);
    
    const chatRecord = new Chat({
      user: userId, chatType: 'artExplanation',
      userMessage: `Tell me about ${artworkName}${artist ? ` by ${artist}` : ''}`,
      botResponse: context
    });
    await chatRecord.save();

    res.status(200).json({ success: true, context, artworkName, artist });
  } catch (error) {
    console.error('Cultural context error:', error);
    res.status(500).json({ success: false, message: 'Failed to get cultural context' });
  }
};

const clearChatHistory = async (req, res) => {
  try {
    const { chatType } = req.body;
    const userId = req.user.id;

    let deleteQuery = { user: userId };
    if (chatType) {
      const validChatTypes = ['artExplanation', 'quizReview', 'trivia'];
      if (!validChatTypes.includes(chatType)) {
        return res.status(400).json({ success: false, message: 'Invalid chat type' });
      }
      deleteQuery.chatType = chatType;
    }

    const result = await Chat.deleteMany(deleteQuery);
    res.status(200).json({
      success: true, message: `Cleared ${result.deletedCount} messages`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Clear chat history error:', error);
    res.status(500).json({ success: false, message: 'Failed to clear chat history' });
  }
};

module.exports = { processMessage, getChatHistory, generateQuiz, getCulturalContext, clearChatHistory, upload };