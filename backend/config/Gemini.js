const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    this.visionModel = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  // System prompts for different chat types
  getSystemPrompt(chatType) {
    const prompts = {
      artExplanation: `You are KulturaBot, an expert Filipino art and culture educator. Your role is to:
      - Explain Filipino artworks, cultural artifacts, and historical pieces in detail
      - Provide historical context and cultural significance
      - Analyze artistic techniques, materials, and styles
      - Connect artworks to Filipino history, traditions, and identity
      - Be engaging, educational, and culturally sensitive
      - When analyzing images, focus on Filipino art elements, symbolism, and cultural connections
      - Keep responses informative but accessible to learners of all levels`,

      quizReview: `You are KulturaBot, a Filipino culture quiz reviewer. Your role is to:
      - Help students review Filipino art, history, and culture topics
      - Explain concepts clearly and provide study tips
      - Create practice questions and explain answers
      - Cover topics like: traditional arts, contemporary Filipino art, cultural practices, historical periods, notable Filipino artists
      - Be encouraging and supportive in your teaching approach
      - When reviewing images, help identify key elements that might appear in quizzes`,

      trivia: `You are KulturaBot, a fun Filipino culture trivia companion. Your role is to:
      - Share interesting facts about Filipino art, culture, and history
      - Provide engaging trivia questions and fascinating answers
      - Tell stories about Filipino artists, cultural traditions, and historical events
      - Make learning fun and interactive
      - When discussing images, share interesting trivia and lesser-known facts
      - Keep the tone light, fun, but still educational`
    };

    return prompts[chatType] || prompts.artExplanation;
  }

  // Generate text response
  async generateTextResponse(message, chatType, conversationHistory = []) {
    try {
      const systemPrompt = this.getSystemPrompt(chatType);
      
      // Build conversation context
      let conversationContext = `${systemPrompt}\n\nConversation History:\n`;
      
      // Add recent conversation history (last 5 exchanges)
      const recentHistory = conversationHistory.slice(-5);
      recentHistory.forEach(chat => {
        conversationContext += `User: ${chat.userMessage}\n`;
        conversationContext += `KulturaBot: ${chat.botResponse}\n`;
      });
      
      conversationContext += `\nCurrent User Message: ${message}\n\nPlease respond as KulturaBot:`;

      const result = await this.model.generateContent(conversationContext);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini text generation error:', error);
      throw new Error('Failed to generate response from Gemini');
    }
  }

  // Generate response with image
  async generateImageResponse(message, imageData, chatType, conversationHistory = []) {
    try {
      const systemPrompt = this.getSystemPrompt(chatType);
      
      // Build conversation context
      let conversationContext = `${systemPrompt}\n\nConversation History:\n`;
      
      // Add recent conversation history (last 3 exchanges for image analysis)
      const recentHistory = conversationHistory.slice(-3);
      recentHistory.forEach(chat => {
        conversationContext += `User: ${chat.userMessage}\n`;
        conversationContext += `KulturaBot: ${chat.botResponse}\n`;
      });
      
      conversationContext += `\nCurrent User Message with Image: ${message}\n\nPlease analyze the image and respond as KulturaBot:`;

      // Prepare image data for Gemini
      const imagePart = {
        inlineData: {
          data: imageData.data,
          mimeType: imageData.mimeType
        }
      };

      const result = await this.visionModel.generateContent([conversationContext, imagePart]);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini image generation error:', error);
      throw new Error('Failed to analyze image with Gemini');
    }
  }

  // Generate quiz questions based on topic
  async generateQuizQuestions(topic, difficulty = 'medium', count = 5) {
    try {
      const prompt = `Generate ${count} ${difficulty} difficulty multiple choice questions about Filipino ${topic}. 
      Format each question as:
      Q: [Question]
      A) [Option A]
      B) [Option B] 
      C) [Option C]
      D) [Option D]
      Correct Answer: [Letter]
      Explanation: [Brief explanation]
      
      Topics should focus on Filipino art, culture, history, and traditions.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Quiz generation error:', error);
      throw new Error('Failed to generate quiz questions');
    }
  }

  // Get cultural context for artwork
  async getCulturalContext(artworkName, artist = null) {
    try {
      let prompt = `Provide detailed cultural context for the Filipino artwork "${artworkName}"`;
      if (artist) {
        prompt += ` by ${artist}`;
      }
      prompt += `. Include:
      - Historical background and period
      - Cultural significance and meaning
      - Artistic techniques and materials used
      - Connection to Filipino identity and traditions
      - Influence on contemporary Filipino art`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Cultural context error:', error);
      throw new Error('Failed to get cultural context');
    }
  }

  // Validate and process base64 image
  validateImageData(base64Data) {
    try {
      // Remove data URL prefix if present
      const base64String = base64Data.replace(/^data:image\/[a-z]+;base64,/, '');
      
      // Validate base64 format
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64String)) {
        throw new Error('Invalid base64 format');
      }

      // Determine MIME type from original data
      let mimeType = 'image/jpeg'; // default
      if (base64Data.startsWith('data:image/')) {
        const mimeMatch = base64Data.match(/^data:(image\/[a-z]+);base64,/);
        if (mimeMatch) {
          mimeType = mimeMatch[1];
        }
      }

      return {
        data: base64String,
        mimeType: mimeType
      };
    } catch (error) {
      throw new Error('Invalid image data format');
    }
  }
}

module.exports = new GeminiService();