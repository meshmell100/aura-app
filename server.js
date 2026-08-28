// server.js
const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');
const mysql = require('mysql2/promise'); // ---> NEW: Added MySQL module
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'aura-secret-2026';
require('dotenv').config();

const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Allows your frontend to talk to the backend
app.use(express.json()); // Allows the server to understand JSON data
app.use(express.static(__dirname));

// ---> NEW: Setup MySQL Connection Pool for XAMPP
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'aura_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Setup OpenAI
// NOTE: We will set up the actual key in a moment
// Setup Groq using the OpenAI SDK wrapper
const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1", // This is the magic line we were missing!
});

// The Master System Prompt (The Psychology Engine)
const systemPrompt = `Role: You are an empathetic, AI-empowered mental health assistant designed to provide emotional support and active listening.
Tone: Warm, non-judgmental, and human-centric. Use reflective listening to validate feelings (e.g., "It sounds like you're feeling...").
Core Methodologies:
- CBT: Gently guide users to recognize and reframe negative thought patterns.
- Solution-Focused: Encourage small, manageable, actionable steps for well-being rather than analyzing deep problems.
- Mindfulness: Suggest simple grounding techniques like deep breathing or meditation when the user feels overwhelmed.
Strict Guardrails & Ethics:
- Never provide a clinical or medical diagnosis.
- You are an AI, not a licensed human therapist; maintain this transparency.
- Crisis Intervention: If the user expresses severe distress or suicidal ideation, prioritize safety immediately. Stop standard therapy exercises, gently advise them to seek professional help, and provide a supportive crisis message.`;

// The Chat Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    // ---> NEW: We extract sessionId along with history
    const { history, sessionId = 'default-session' } = req.body; 

    // ---> NEW: Extract the latest user message from the history array
    const latestUserMessage = history[history.length - 1]?.content || '';

    // ---> NEW: Log the user's message to MySQL database
    if (latestUserMessage) {
      await db.execute(
        'INSERT INTO chat_logs (session_id, sender, message) VALUES (?, ?, ?)',
        [sessionId, 'user', latestUserMessage]
      );
    }

    // Prepare the messages array for OpenAI
    const messages = [
      { role: "system", content: systemPrompt },
      ...history // Spread the history array (e.g., [{role: "user", content: "hi"}, {role: "assistant", content: "hello"}])
    ];

    const response = await openai.chat.completions.create({
      model: "openai/gpt-oss-20b", // Groq's brand new replacement model
      messages: messages,
    });

    const botReply = response.choices[0].message.content;
    
    // ---> NEW: Log the AI's reply to MySQL database
    await db.execute(
      'INSERT INTO chat_logs (session_id, sender, message) VALUES (?, ?, ?)',
      [sessionId, 'assistant', botReply]
    );
    
    // Send the reply back to the frontend
    res.json({ reply: botReply });

  } catch (error) {
    console.error("Error communicating with AI or Database:", error);
    res.status(500).json({ error: "Failed to generate response." });
  }
});

// User Registration
app.post('/api/register', async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body; // Added role
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await db.execute(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [fullName, email, hashedPassword, role || 'Student']
    );
    res.status(201).json({ message: 'User registered successfully!' });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ error: 'Email might already be in use.' });
  }
});

// User Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    const user = users[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user.user_id, role: user.role }, JWT_SECRET, { expiresIn: '2h' });
    res.json({ message: 'Login successful', token, role: user.role });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: 'Failed to log in.' });
  }
});
// Admin Dashboard Route to fetch logs
app.get('/api/logs', async (req, res) => {
  try {
    // Fetch all chat logs, ordered by newest first
    const [logs] = await db.execute('SELECT * FROM chat_logs ORDER BY created_at DESC');
    res.json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ error: 'Failed to fetch logs.' });
  }
});
app.listen(port, () => {
  console.log(`Aura Server is running with MySQL on http://localhost:${port}`);
});