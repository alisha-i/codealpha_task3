import Comment from '../models/Comment.js';

// @desc    Get comments for a task
// @route   GET /api/tasks/:taskId/comments
export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId }).populate('author', 'name avatarUrl');
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a comment to a task
// @route   POST /api/tasks/:taskId/comments
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const comment = await Comment.create({
      task: req.params.taskId,
      author: req.user._id,
      text
    });
    
    // Populate author so frontend can show the name immediately
    const populatedComment = await comment.populate('author', 'name avatarUrl');
    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
