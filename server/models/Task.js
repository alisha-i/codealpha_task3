import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  board: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Board',
    required: true
  },
  column: {
    type: String, // using column _id or name string
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  assignees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  dueDate: {
    type: Date
  },
  order: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Task', taskSchema);
