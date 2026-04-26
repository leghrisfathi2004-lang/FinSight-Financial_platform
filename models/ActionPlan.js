const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  status: { type: String, enum: ['Not Started', 'In Progress', 'Achieved', 'Failed'], default: 'Not Started' }
}, { _id: true })

const weekSchema = new mongoose.Schema({
  weekNumber: Number,
  tasks: [taskSchema]
}, { _id: false })

const actionPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  weeks: [weekSchema]
}, { timestamps: true })

actionPlanSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true })

module.exports = mongoose.model('ActionPlan', actionPlanSchema)
