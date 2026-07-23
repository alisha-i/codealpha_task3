import express from 'express';
import { getProjects, createProject, addMember, getProjectById, getProjectStats, updateProject } from '../controllers/projectController.js';
import { getBoards } from '../controllers/boardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/stats/overview').get(protect, getProjectStats);
router.route('/').get(protect, getProjects).post(protect, createProject);
router.route('/:id').get(protect, getProjectById).patch(protect, updateProject);
router.route('/:projectId/boards').get(protect, getBoards);
router.route('/:id/members').post(protect, addMember);

export default router;
