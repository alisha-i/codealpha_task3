import express from 'express';
import { getTasks, createTask, updateTask } from '../controllers/boardController.js';
import { getComments, addComment } from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Note: This file handles both board-related and task-related endpoints to simplify routing.
// For larger projects, these would be split up.

router.route('/:boardId/tasks').get(protect, getTasks).post(protect, createTask);

// Task routes (not tied to boardId in URL)
router.patch('/tasks/:id', protect, updateTask);
router.route('/tasks/:taskId/comments').get(protect, getComments).post(protect, addComment);

export default router;
