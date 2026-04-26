const mongoose = require('mongoose')

const transactionSchema = new mongoose.Schema({
  date: Date,
  description: String,
  amount: Number,
  type: { type: String, enum: ['income', 'expense'] },
  category: String
}, { _id: false })

const monthlyDataSchema = new mongoose.Schema({
  month: Number,
  year: Number,
  income: { type: Number, default: 0 },
  expenses: { type: Number, default: 0 },
  transactions: [transactionSchema]
}, { _id: false })

const financialProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  monthlyData: [monthlyDataSchema],
  healthScore: { type: Number, default: 0, min: 0, max: 100 },
  warningCards: [{ title: String, description: String, severity: { type: String, enum: ['low', 'medium', 'high'] } }],
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true })

module.exports = mongoose.model('FinancialProfile', financialProfileSchema)
