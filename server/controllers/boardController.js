import Board from '../models/Board.js';
import Task from '../models/Task.js';

// @desc    Get boards for a project
// @route   GET /api/projects/:projectId/boards
export const getBoards = async (req, res) => {
  try {
    let boards = await Board.find({ project: req.params.projectId });
    
    // Auto-create a default board if none exists for backward compatibility
    if (boards.length === 0) {
      const newBoard = await Board.create({
        project: req.params.projectId,
        name: 'Main Board',
        columns: [
          { name: 'To Do', order: 0 },
          { name: 'In Progress', order: 1 },
          { name: 'Done', order: 2 }
        ]
      });
      boards = [newBoard];
    }
    
    res.status(200).json(boards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tasks for a board
// @route   GET /api/boards/:boardId/tasks
export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ board: req.params.boardId })
      .sort('order')
      .populate('assignees', 'name avatarUrl email');
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a task
// @route   POST /api/boards/:boardId/tasks
export const createTask = async (req, res) => {
  try {
    const { title, description, column, priority } = req.body;
    
    // Find highest order in the column
    const highestTask = await Task.findOne({ board: req.params.boardId, column }).sort('-order');
    const order = highestTask ? highestTask.order + 1000 : 1000;

    const task = await Task.create({
      board: req.params.boardId,
      column,
      title,
      description,
      priority,
      order
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task (used for drag and drop)
// @route   PATCH /api/tasks/:id
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
