const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Task description is required'],
    },
    category: {
      type: String,
      enum: ['College', 'Internship', 'Project', 'Development', 'Testing', 'Documentation', 'Other'],
      default: 'Project',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned User is required'],
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned By Admin is required'],
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due Date is required'],
    },
    requirements: {
      type: String,
      default: '',
    },
    expectedOutput: {
      type: String,
      default: '',
    },
    attachment: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['ASSIGNED', 'IN_PROGRESS', 'AWAITING_REVIEW', 'COMPLETED', 'REJECTED', 'OVERDUE'],
      default: 'ASSIGNED',
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Task', taskSchema);
