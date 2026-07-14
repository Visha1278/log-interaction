/**
 * Mock Backend Server for Frontend Testing
 * This serves as a temporary API for development/testing
 * Requires Express.js: npm install express cors body-parser
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 8000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// In-memory storage for demo purposes
let interactions = [];
let messages = [];
let messageId = 0;
let interactionId = 0;

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// API info
app.get('/', (req, res) => {
  res.json({
    message: 'HCP Interaction Logger API (Mock Server)',
    version: '1.0.0',
    status: 'running',
    note: 'This is a mock server for frontend testing. Use Python backend for full functionality.',
  });
});

// Create interaction
app.post('/api/interactions', (req, res) => {
  try {
    const interaction = {
      id: ++interactionId,
      ...req.body,
      ai_generated_summary: `Summary: Met with ${req.body.hcp_name} on ${req.body.date}. Topics: ${req.body.topics_discussed}. Sentiment: ${req.body.sentiment}.`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    interactions.push(interaction);

    res.status(201).json(interaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all interactions
app.get('/api/interactions', (req, res) => {
  res.json(interactions);
});

// Get specific interaction
app.get('/api/interactions/:id', (req, res) => {
  const interaction = interactions.find((i) => i.id === parseInt(req.params.id));
  if (!interaction) {
    return res.status(404).json({ error: 'Interaction not found' });
  }
  res.json(interaction);
});

// Chat endpoint
app.post('/api/chat', (req, res) => {
  try {
    const { message } = req.body;

    // Mock extraction of data from message
    const extractedData = {
      hcp_name: 'Dr. Smith',
      interaction_type: 'Meeting',
      date: new Date().toISOString().split('T')[0],
      time: '07:36 PM',
      attendees: ['Me', 'Dr. Smith'],
      topics_discussed: message,
      materials_shared: ['Brochure', 'Product Sheet'],
      samples_distributed: [],
      sentiment: 'Positive',
      outcomes: 'Discussed product efficacy and shared materials',
      follow_up_actions: [],
    };

    // Mock AI response
    const response = `I've understood your interaction. You met with Dr. Smith regarding: "${message}". 
    
Would you like me to:
1. Auto-log this interaction with the extracted data
2. Continue the conversation to gather more details
3. Add additional information

The extracted data shows:
- HCP: ${extractedData.hcp_name}
- Date: ${extractedData.date}
- Topics: ${extractedData.topics_discussed}
- Sentiment: ${extractedData.sentiment}`;

    const chatMessage = {
      id: ++messageId,
      user_message: message,
      assistant_response: response,
      extracted_data: extractedData,
      created_at: new Date().toISOString(),
    };

    messages.push(chatMessage);

    res.json({
      response,
      extracted_data: extractedData,
      success: true,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Auto-log from chat summary
app.post('/api/chat/log-from-summary', (req, res) => {
  try {
    const { message } = req.body;

    const interaction = {
      id: ++interactionId,
      hcp_name: 'Dr. Smith',
      interaction_type: 'Meeting',
      date: new Date().toISOString().split('T')[0],
      time: '07:36 PM',
      attendees: ['Me'],
      topics_discussed: message,
      materials_shared: ['Brochure'],
      samples_distributed: [],
      sentiment: 'Positive',
      outcomes: 'Discussed and shared materials',
      follow_up_actions: [],
      ai_generated_summary: `Auto-logged: ${message}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    interactions.push(interaction);

    res.json({
      success: true,
      message: 'Interaction logged successfully from chat',
      interaction_id: interaction.id,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  Mock Backend Server Running          ║
╠════════════════════════════════════════╣
║  URL: http://localhost:${PORT}         ║
║  API Docs: http://localhost:${PORT}   ║
║                                        ║
║  Note: This is a mock server for       ║
║  frontend testing only.                ║
║  Use Python backend for full features. ║
╚════════════════════════════════════════╝
  `);
});

module.exports = app;
