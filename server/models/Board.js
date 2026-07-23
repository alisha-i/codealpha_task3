import mongoose from 'mongoose';

const columnSchema = new mongoose.Schema({
  name: { type: String, required: true },
  order: { type: Number, required: true }
});

const boardSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  columns: [columnSchema]
}, {
  timestamps: true
});

export default mongoose.model('Board', boardSchema);
