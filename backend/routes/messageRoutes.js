import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { sendMessage, getMessages, getConversations } from '../controllers/messageController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Send a message
router.post('/send', sendMessage);

// Get all conversations (must come before /:userId to avoid matching empty string)
router.get('/', getConversations);

// Get messages with a specific user
router.get('/:userId', getMessages);

export default router;
