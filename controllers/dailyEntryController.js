const DailyEntry = require('../models/DailyEntry')
const FinancialProfile = require('../models/FinancialProfile')
const { calculateHealthScore } = require('../services/healthScore')

exports.getEntries = async (req, res) => {
  try {
    const { month, year } = req.query
    const now = new Date()
    const m = parseInt(month) || now.getMonth() + 1
    const y = parseInt(year) || now.getFullYear()

    const start = new Date(y, m - 1, 1)
    const end = new Date(y, m, 0, 23, 59, 59)

    const entries = await DailyEntry.find({ userId: req.user.id, date: { $gte: start, $lte: end } }).sort({ date: -1 })
    res.json(entries)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.addEntry = async (req, res) => {
  try {
    const { type, category, amount, note, date } = req.body
    const entry = await DailyEntry.create({ userId: req.user.id, type, category, amount, note, date: date || new Date() })

    const now = new Date(entry.date)
    const currentMonthEntries = await DailyEntry.find({
      userId: req.user.id,
      date: { $gte: new Date(now.getFullYear(), now.getMonth(), 1), $lte: new Date(now.getFullYear(), now.getMonth() + 1, 0) }
    })

    const profile = await FinancialProfile.findOne({ userId: req.user.id })
    const newScore = calculateHealthScore(profile?.monthlyData || [], currentMonthEntries)

    await FinancialProfile.findOneAndUpdate({ userId: req.user.id }, { $set: { healthScore: newScore } })

    res.status(201).json({ entry, healthScore: newScore })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.deleteEntry = async (req, res) => {
  try {
    await DailyEntry.findOneAndDelete({ _id: req.params.id, userId: req.user.id })
    res.json({ message: 'Entry deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
