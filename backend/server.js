// server.js - Complete Backend Server
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Interview Prep API is running!' });
});

// Generate MCQ Questions
app.post('/api/generate-mcqs', async (req, res) => {
  try {
    const { subject } = req.body;

    if (!subject) {
      return res.status(400).json({ error: 'Subject is required' });
    }

    const model = genAI.getGenerativeModel({ model: 'models/gemini-pro-latest' });

    const prompt = `You are an expert technical interviewer. Generate exactly 10 multiple choice questions about "${subject}" suitable for technical interviews.

Requirements:
- Questions should be practical and relevant to real-world scenarios
- Each question must have exactly 4 options
- Only one option should be correct
- Include a brief explanation for the correct answer
- Mix difficulty levels: 3 easy, 4 medium, 3 hard
- Focus on concepts, best practices, and problem-solving

Return ONLY a valid JSON array with this exact structure (no additional text, no markdown):
[
  {
    "id": 1,
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": 0,
    "explanation": "Brief explanation why this is correct"
  }
]

Subject: ${subject}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean up response - remove markdown code blocks if present
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // Parse JSON
    const questions = JSON.parse(text);

    // Validate structure
    if (!Array.isArray(questions) || questions.length !== 10) {
      throw new Error('Invalid response structure');
    }

    res.json({ success: true, questions });
  } catch (error) {
    console.error('Error generating MCQs:', error);
    res.status(500).json({ 
      error: 'Failed to generate questions', 
      message: error.message 
    });
  }
});

// Generate Study Material
app.post('/api/generate-study-material', async (req, res) => {
  try {
    const { subject } = req.body;

    if (!subject) {
      return res.status(400).json({ error: 'Subject is required' });
    }

    const model = genAI.getGenerativeModel({ model: 'models/gemini-pro-latest' });

    const prompt = `You are an expert technical educator. Create comprehensive study material about "${subject}" for technical interview preparation.

Generate exactly 5 important topics with detailed explanations that cover:
1. Core concepts and fundamentals
2. Key advantages and use cases


Return ONLY a valid JSON array with this exact structure (no additional text, no markdown):
[
  {
    "id": 1,
    "question": "Topic/Question title",
    "answer": "Detailed explanation with multiple paragraphs, bullet points using • symbol, numbered lists, and practical examples. Make it comprehensive and easy to understand."
  }
]

Subject: ${subject}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean up response
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // Parse JSON
    const studyMaterial = JSON.parse(text);

    // Validate structure
    if (!Array.isArray(studyMaterial) || studyMaterial.length !== 5) {
      throw new Error('Invalid response structure');
    }

    res.json({ success: true, studyMaterial });
  } catch (error) {
    console.error('Error generating study material:', error);
    res.status(500).json({ 
      error: 'Failed to generate study material', 
      message: error.message 
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📚 API Endpoints:`);
  console.log(`   POST /api/generate-mcqs`);
  console.log(`   POST /api/generate-study-material`);
});