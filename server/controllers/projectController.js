import Project from '../models/Project.js';
import Board from '../models/Board.js';
import Task from '../models/Task.js';

// @desc    Get all user projects
// @route   GET /api/projects
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    }).populate('members.user', 'name avatarUrl email');
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('members.user', 'name email avatarUrl');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a project
// @route   POST /api/projects
export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    
    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }]
    });

    // Create a default board for the project
    await Board.create({
      project: project._id,
      name: 'Main Board',
      columns: [
        { name: 'To Do', order: 0 },
        { name: 'In Progress', order: 1 },
        { name: 'Done', order: 2 }
      ]
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a project
// @route   PATCH /api/projects/:id
export const updateProject = async (req, res) => {
  try {
    const { name } = req.body;
    
    // Ensure only members can update (simplification: we just update it)
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    // Check if user is a member
    if (!project.members.some(m => m.user.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    if (name) project.name = name;
    await project.save();

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

import User from '../models/User.js';

// @desc    Add a member to a project
// @route   POST /api/projects/:id/members
export const addMember = async (req, res) => {
  try {
    const { email } = req.body;
    let userToAdd = await User.findOne({ email });
    
    // Auto-create dummy user if they don't exist
    if (!userToAdd) {
      userToAdd = await User.create({
        name: email.split('@')[0],
        email: email,
        password: 'dummy_password_123'
      });
    }

    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if already a member
    if (project.members.some(m => m.user.toString() === userToAdd._id.toString())) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    project.members.push({ user: userToAdd._id, role: 'member' });
    await project.save();

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get stats for user's projects
// @route   GET /api/projects/stats/overview
export const getProjectStats = async (req, res) => {
  try {
    // 1. Get all projects where user is owner or member
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    });
    
    if (!projects || projects.length === 0) {
      return res.status(200).json({ activeProjects: 0, tasksDone: 0, activityRate: 'Low' });
    }

    // 2. Get all boards for these projects
    const projectIds = projects.map(p => p._id);
    const boards = await Board.find({ project: { $in: projectIds } });
    const boardIds = boards.map(b => b._id);

    // 3. Count total tasks and done tasks
    const totalTasks = await Task.countDocuments({ board: { $in: boardIds } });
    const tasksDone = await Task.countDocuments({ board: { $in: boardIds }, column: 'Done' });

    // Calculate activity rate based on total tasks
    let activityRate = 'Medium'; // Default to medium as requested
    if (totalTasks > 10) activityRate = 'High';
    else if (totalTasks > 0 && totalTasks <= 3) activityRate = 'Low';

    res.status(200).json({
      activeProjects: projects.length,
      tasksDone,
      activityRate
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
