const mongoose = require('mongoose')

const dailyEntrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true, default: Date.now },
  type: { type: String, enum: ['income', 'expense'], required: true },
  category: { type: String, required: true },
  amount: { type: Number, required: true, min: 0 },
  note: { type: String, default: '' }
}, { timestamps: true })

dailyEntrySchema.index({ userId: 1, date: -1 })

module.exports = mongoose.model('DailyEntry', dailyEntrySchema)
